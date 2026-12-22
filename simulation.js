// Simulation Chamber engine. It shares the existing Zephyr state and daily skill charges.
let simJustFinished=false;
function initSimulation(){
  s.sim=s.sim||{active:null,history:[]};
  s.sim.history=s.sim.history||[];s.sim.guestHistory=s.sim.guestHistory||[];s.sim.practiceHistory=s.sim.practiceHistory||[];
  allSimHistory().forEach(h=>{if(!h.runId){h.runId=uniqueRunId();h.mode='legacy';h.familiarity='unknown';h.legacy=true;h.actions=[]}});
  const r=s.sim.active;
  if(r&&!r.runId){r.runId=uniqueRunId();r.mode='zephyr';r.familiarity='unknown';r.legacy=true;r.actions=[]}
}
function simCase(id){return simulationCases.find(c=>c.id===id)}
function simEvidence(c,id){return c.evidence.find(e=>e.id===id)}
function simRun(){return s.sim.active}
function simCount(text){return String(text||'').trim().split(/\s+/).filter(Boolean).length}
function simDate(value){return new Date(value*86400000).toISOString().slice(0,10)}
function simStart(id,mode='zephyr',familiarity='unknown',alias=''){
  if(simRun()||!simCase(id)||!['zephyr','blind','training','guest','sandbox'].includes(mode)||!Object.hasOwn(exposureLabels,familiarity))return false;
  // Guest and practice actions never spend actual points or daily charges.
  if(personalMode(mode))decay();
  const c=simCase(id);s.sim.active={runId:uniqueRunId(),caseId:id,mode,familiarity,alias:String(alias).trim().slice(0,40),stage:'investigate',credits:c.credits,evidence:[],abilities:[],intervention:null,response:null,citations:[],confidence:50,reflection:'',started:day(),actions:[]};
  if(mode==='sandbox')s.sim.active.sandbox={points:12,owned:[],all:false};
  save();render();return true;
}
function simTick(){const r=simRun();if(r?.mode==='zephyr'||r?.mode==='blind')decay()}
function simLog(r,type,id){r.actions=r.actions||[];r.actions.push({type,id,credits:r.credits})}
function sandboxTargets(c){
  const ids=new Set(),visit=id=>{if(ids.has(id))return;ids.add(id);skills[id].pre.forEach(visit)};
  c.perks.forEach(p=>{if(p.key.startsWith('s:'))visit(Number(p.key.slice(2)));else legends.find(l=>'l:'+l.id===p.key)?.requires.forEach(visit)});
  return [...ids].sort((a,b)=>skills[a].tier-skills[b].tier||a-b)
}
function sandboxBuy(id){
  const r=simRun(),k=skills[id];if(!r||r.mode!=='sandbox'||!simIsInquiryStage(r)||r.sandbox.all||!k||!sandboxTargets(simCase(r.caseId)).includes(id)||r.sandbox.owned.includes(id)||r.sandbox.points<k.cost||!k.pre.every(x=>r.sandbox.owned.includes(x)))return false;
  r.sandbox.points-=k.cost;r.sandbox.owned.push(id);simLog(r,'sandbox purchase',k.name);save();render();return true;
}
function sandboxAll(){
  const r=simRun();if(!r||r.mode!=='sandbox'||!simIsInquiryStage(r))return false;r.sandbox.all=true;simLog(r,'sandbox preset','All case abilities');save();render();return true
}
function simIsInquiryStage(r){return !!r&&['investigate','respond'].includes(r.stage)}
function simAddEvidence(r,id){if(id&&!r.evidence.includes(id))r.evidence.push(id)}
function simCanInvestigate(c,r,e){
  return simIsInquiryStage(r)&&Number.isInteger(e.cost)&&e.cost>0&&!r.evidence.includes(e.id)&&r.credits>=e.cost&&(e.requires||[]).every(id=>r.evidence.includes(id));
}
function simInvestigate(id){
  simTick();const r=simRun();if(!r)return false;const c=simCase(r.caseId),e=simEvidence(c,id);
  if(!e||!simCanInvestigate(c,r,e)){render();return false}
  r.credits-=e.cost;simAddEvidence(r,id);simLog(r,'inquiry',e.name);save();render();return true;
}
function simAbilityName(key){
  if(key.startsWith('s:'))return skills[Number(key.slice(2))]?.name||'Skill';
  return legends.find(l=>'l:'+l.id===key)?.name||'Legendary ability';
}
function simHasAbility(key,r=simRun()){
  if(!r||['blind','guest'].includes(r.mode))return false;
  if(r.mode==='sandbox'){
    if(r.sandbox.all)return true;
    return key.startsWith('s:')?r.sandbox.owned.includes(Number(key.slice(2))):legends.some(l=>'l:'+l.id===key&&l.requires.every(id=>r.sandbox.owned.includes(id)));
  }
  return key.startsWith('s:')?s.owned.includes(Number(key.slice(2))):legends.some(l=>'l:'+l.id===key&&legendActive(l));
}
function simCanUse(c,r,p){
  return simIsInquiryStage(r)&&simHasAbility(p.key,r)&&!(r.mode==='zephyr'&&used(p.key))&&!r.abilities.includes(p.key)&&(!p.grant||!r.evidence.includes(p.grant));
}
function simUse(key){
  simTick();const r=simRun();if(!r)return false;const c=simCase(r.caseId),p=c.perks.find(x=>x.key===key);
  if(!p||!simCanUse(c,r,p)){render();return false}
  r.abilities.push(key);r.credits+=p.credits||0;simAddEvidence(r,p.grant);simLog(r,'ability',simAbilityName(key));
  if(r.mode==='zephyr')s.uses[key]={day:day(),name:simAbilityName(key),tool:p.label,context:'simulation'};
  save();render();return true;
}
function simIntervene(id){
  simTick();const r=simRun();if(!r||r.stage!=='investigate'||r.evidence.length<2){render();return false}
  const c=simCase(r.caseId),choice=c.interventions.find(o=>o.id===id);if(!choice){render();return false}
  r.intervention=id;r.credits=Math.max(0,r.credits-(choice.cost||0));simAddEvidence(r,choice.grant);r.stage='respond';simLog(r,'intervention',choice.label);save();render();return true;
}
function simResponse(id){
  simTick();const r=simRun();if(!r||r.stage!=='respond'){render();return false}
  const choice=simCase(r.caseId).responses.find(o=>o.id===id);
  if(!choice||(choice.requiresSkill&&!r.abilities.includes(choice.requiresSkill))){render();return false}
  r.response=id;r.stage='debrief';simLog(r,'decision',choice.label);save();render();return true;
}
function simCite(id,checked){
  const r=simRun();if(!r||r.stage!=='debrief'||!r.evidence.includes(id))return false;
  if(checked&&!r.citations.includes(id)){if(r.citations.length>=2)return false;r.citations.push(id)}
  else if(!checked)r.citations=r.citations.filter(x=>x!==id);
  save();return true;
}
function simScore(c,r){
  const first=c.interventions.find(o=>o.id===r.intervention),last=c.responses.find(o=>o.id===r.response);
  const inquiry=Math.min(20,r.evidence.reduce((n,id)=>n+(simEvidence(c,id)?.quality||0),0));
  const citation=10*r.citations.filter(id=>simEvidence(c,id)?.support.includes(last.id)).length;
  return {inquiry,intervention:first.points,judgment:last.points,citation,total:inquiry+first.points+last.points+citation};
}
function simFinish(){
  simTick();const r=simRun();if(!r||r.stage!=='debrief'||r.citations.length!==2||new Set(r.citations).size!==2||!r.citations.every(id=>r.evidence.includes(id))||simCount(r.reflection)<150){render();return false}
  const c=simCase(r.caseId),score=simScore(c,r),first=c.interventions.find(o=>o.id===r.intervention),last=c.responses.find(o=>o.id===r.response);
  const h={runId:r.runId,caseId:c.id,title:c.title,day:day(),mode:r.mode,familiarity:r.familiarity,alias:r.alias||'',legacy:!!r.legacy,score,bonus:0,confidence:r.confidence,reflection:r.reflection.trim(),intervention:first.label,response:last.label,feedback:[first.feedback,last.feedback],outcome:last.outcome,abilities:r.abilities.map(simAbilityName),actions:r.actions||[],evidence:r.evidence.map(id=>({name:simEvidence(c,id).name,text:simEvidence(c,id).text,cited:r.citations.includes(id),supports:r.citations.includes(id)&&simEvidence(c,id).support.includes(last.id)}))};
  const bucket=r.mode==='guest'?'guestHistory':['training','sandbox'].includes(r.mode)?'practiceHistory':'history';
  s.sim[bucket].push(h);s.sim.latest=h.runId;s.sim.active=null;simJustFinished=true;save();render();return true;
}

function simAbandon(){
  if(!simRun())return;
  if(!window.confirm(simRun().mode==='zephyr'?'Abandon this simulation? Your investigation progress will be discarded, and spent personal ability charges will not be refunded.':'Abandon this run? Its progress will be discarded; personal points and charges are unchanged.'))return;
  s.sim.active=null;save();render();
}
function simButton(label,action,disabled=false,secondary=false){
  const b=make('button',label,secondary?'sim-secondary':undefined);b.type='button';b.disabled=disabled;b.onclick=action;return b;
}
function simGrade(score){return score>=90?'Distinguished':score>=80?'Proficient':score>=60?'Developing':'Needs review'}
function simHistoryCard(h,full){
  const card=make('article',undefined,'tile sim-result');
  card.append(make('h3',h.title+' · '+simDate(h.day)),make('p',(simModes[h.mode]||'Unclassified')+' · '+exposureLabels[h.familiarity]+(h.alias?' · '+h.alias:''),'muted'),make('p','Gameplay: '+h.score.total+'/100 · '+(h.review?'Final '+reviewCombined(h).toFixed(1)+'/100':h.legacy?'Legacy score':'Pending Examiner review')+' · '+(h.bonus?'+'+h.bonus+' skill point'+(h.bonus===1?'':'s')+' earned':personalMode(h.mode)&&!h.legacy&&!h.review?'Reward pending':'No skill points awarded'),'sim-score'));
  const rubric=make('div',undefined,'sim-rubric');
  for(const [label,value,max] of [['Evidence review',h.score.inquiry,20],['Intervention',h.score.intervention,20],['Final judgment',h.score.judgment,40],['Evidence citation',h.score.citation,20]]){
    const row=make('div',undefined,'sim-meter');row.append(make('span',label+' '+value+'/'+max));const bar=make('progress');bar.value=value;bar.max=max;row.append(bar);rubric.append(row);
  }
  card.append(rubric,make('h4','Your outcome'),make('p',h.outcome),make('h4','Debrief'),...h.feedback.map(t=>make('p',t)),make('p','Self-reported confidence: '+h.confidence+'%. This is not an IQ score or a validated cognitive measure.','muted'));
  if(full){
    card.append(make('h4','Initial action'),make('p',h.intervention),make('h4','Final decision'),make('p',h.response));
    if(h.abilities.length)card.append(make('p','Abilities used: '+h.abilities.join(', ')));
    card.append(make('h4','Evidence cited'));
    h.evidence.filter(e=>e.cited).forEach(e=>card.append(make('strong',e.name),make('p',e.text),make('p',e.supports?'Supports your selected recommendation.':'Does not justify the selected recommendation on its own.','muted')));
    card.append(make('h4','Reflection'),make('pre',h.reflection))
  }
  if(h.mode==='legacy'&&!h.review){
    card.append(make('p','Existing 0.4 run: classify its owner before exporting for review. Historical points are preserved.','muted'),simButton('Classify as my run',()=>reclassifyLegacy(h,'zephyr'),false,true),simButton('Move to guest logs',()=>reclassifyLegacy(h,'guest'),false,true));
  }else examinerPanel(h,card);
  return card;
}
function renderSimulationArchive(){
  const root=$('sim-archive');if(!root)return;
  root.replaceChildren(make('h3','Simulation case logs'));
  for(const [label,history] of [['Personal & unclassified runs',s.sim.history],['Guest runs',s.sim.guestHistory],['Practice & sandbox runs',s.sim.practiceHistory]]){
    const section=make('div',undefined,'sim-log-group');section.append(make('h4',label+' · '+history.length));
    if(!history.length)section.append(make('p','No archived runs.','muted'));
    [...history].reverse().forEach(h=>{const entry=make('details',undefined,'sim-log');entry.append(make('summary',simDate(h.day)+' · '+h.title+' · '+(h.review?'Final '+reviewCombined(h).toFixed(1):'Gameplay '+h.score.total)+'/100'),simHistoryCard(h,true));section.append(entry)});
    root.append(section)
  }
}
function simModeChooser(c,guest,target){
  target.replaceChildren(make('h3',guest?'Guest terminal':'Assessment conditions'),make('p',guest?'Guest mode uses no abilities. Sandbox tests temporary abilities. Neither changes your personal progression.':'Choose how to enter this case. Blind Assessment disables every ability; Zephyr uses your actual acquired skills. Training uses your acquired skills without spending real charges or earning rewards.','muted'));
  const form=make('div',undefined,'mode-form');
  const exposure=make('select');exposure.setAttribute('aria-label','Prior exposure');
  for(const [id,name] of Object.entries(exposureLabels)){if(id==='unknown')continue;const o=make('option',name);o.value=id;exposure.append(o)}
  const previousPersonal=!guest&&s.sim.history.some(h=>h.caseId===c.id&&personalMode(h.mode));
  if(previousPersonal){exposure.value='replay';exposure.disabled=true}else{const empty=make('option','Choose familiarity…');empty.value='';exposure.append(empty);exposure.value=''}
  const alias=make('input');alias.placeholder='Optional guest alias';alias.maxLength=40;
  form.append(make('label','Prior familiarity (self-reported)'),exposure);
  if(guest)form.append(make('label','Alias (optional)'),alias);
  const warning=make('p','','muted');const start=mode=>{if(!exposure.value){warning.textContent='Select prior familiarity before entering.';return}if(simStart(c.id,mode,exposure.value,guest?alias.value:''))target.replaceChildren()};
  for(const mode of guest?['guest','sandbox']:['blind','zephyr','training'])form.append(simButton('Enter '+simModes[mode],()=>start(mode),false,true));
  form.append(warning,simButton('Cancel',()=>target.replaceChildren(),false,true));target.append(form);
}
function simSandboxPanel(c,r,root){
  const panel=make('div',undefined,'sim-panel sandbox-panel');panel.append(make('h3','Sandbox loadout'),make('p','Virtual points: '+r.sandbox.points+' / 12. Actual skill costs and prerequisite links apply; investigation and trial gates are waived only here. The all-abilities preset is free and irreversible for this run.','muted'));
  if(!r.sandbox.all){
    sandboxTargets(c).forEach(id=>{const k=skills[id],owned=r.sandbox.owned.includes(id);panel.append(simButton(owned?'Acquired · '+k.name:k.name+' · '+k.cost+' virtual points'+(k.pre.length?' · requires '+k.pre.map(i=>skills[i].name).join(', '):''),()=>sandboxBuy(id),owned||r.sandbox.points<k.cost||!k.pre.every(i=>r.sandbox.owned.includes(i)),true))});
    panel.append(simButton('Enable all case abilities (demo)',sandboxAll,false,true))
  }else panel.append(make('p','All case abilities enabled. Virtual purchases are disabled.','sim-score'));
  root.append(panel)
}
function simRenderEvidence(c,r,root){
  const log=make('div',undefined,'sim-panel');log.append(make('h3','Evidence dossier'));
  if(!r.evidence.length)log.append(make('p','No evidence collected yet.','muted'));
  r.evidence.forEach((id,i)=>{const e=simEvidence(c,id),article=make('article',undefined,'sim-clue');article.append(make('strong','E'+String(i+1).padStart(2,'0')+' · '+e.name),make('p',e.text));log.append(article)});
  root.append(log);
}
function simRenderDebrief(c,r,root){
  const panel=make('div',undefined,'sim-panel');panel.append(make('h3','Case debrief'),make('p','Final recommendation: '+c.responses.find(o=>o.id===r.response).label),make('p','Select exactly two pieces of evidence that support your decision. Your decision is already locked; the outcome and score will be revealed after archiving.'));
  const choices=make('div',undefined,'sim-citations'),selection=make('p',r.citations.length+'/2 selected','muted');
  const labelConfidence=make('label','Confidence in your recommendation: '+r.confidence+'%'),slider=make('input');slider.type='range';slider.min=0;slider.max=100;slider.step=5;slider.value=r.confidence;slider.id='sim-confidence';labelConfidence.htmlFor=slider.id;
  const notesLabel=make('label','Reflection (minimum 150 words)'),notes=make('textarea');notes.id='sim-reflection';notesLabel.htmlFor=notes.id;notes.value=r.reflection;notes.placeholder=c.reflection;
  const count=make('p',simCount(r.reflection)+'/150 words','muted');
  const finish=simButton('Archive simulation and reveal outcome',()=>simFinish(),true);
  const boxes=[];
  function update(){
    selection.textContent=r.citations.length+'/2 selected';
    boxes.forEach(b=>{b.disabled=!b.checked&&r.citations.length>=2});
    count.textContent=simCount(r.reflection)+'/150 words';finish.disabled=r.citations.length!==2||simCount(r.reflection)<150;
  }
  r.evidence.forEach(id=>{
    const e=simEvidence(c,id),label=make('label',undefined,'sim-cite'),box=make('input');box.type='checkbox';box.checked=r.citations.includes(id);
    box.onchange=()=>{if(!simCite(id,box.checked))box.checked=r.citations.includes(id);update()};
    boxes.push(box);label.append(box,document.createTextNode(e.name));choices.append(label)
  });
  slider.oninput=()=>{r.confidence=Number(slider.value);labelConfidence.textContent='Confidence in your recommendation: '+r.confidence+'%';save()};
  notes.oninput=()=>{r.reflection=notes.value;save();update()};
  panel.append(choices,selection,labelConfidence,slider,notesLabel,make('p',c.reflection,'muted'),notes,count,finish);
  root.append(panel);update();
}
function renderSimulation(){
  const root=$('sim-root');if(!root)return;root.replaceChildren();
  const r=simRun();
  if(!r){
    const personal=s.sim.history.filter(h=>personalMode(h.mode)),stats=make('p','Personal runs: '+personal.length+' · Guest runs: '+s.sim.guestHistory.length+' · Practice runs: '+s.sim.practiceHistory.length,'muted');root.append(stats);
    const grid=make('div',undefined,'sim-grid'),chooser=make('div',undefined,'sim-chooser');
    simulationCases.forEach((c,i)=>{
      const runs=personal.filter(h=>h.caseId===c.id),reviewed=runs.filter(h=>h.review),best=reviewed.length?Math.max(...reviewed.map(h=>reviewCombined(h))):null,card=make('article',undefined,'tile sim-case');
      const bolt=simButton('⚡︎',()=>{simModeChooser(c,true,chooser);chooser.scrollIntoView({block:'nearest'})},false,true);bolt.className='guest-bolt';bolt.title='Guest / Sandbox';bolt.setAttribute('aria-label','Guest or sandbox mode for '+c.title);
      card.append(bolt,make('p','CASE '+String(i+1).padStart(3,'0')+' · '+c.difficulty,'eyebrow'),make('h3',c.title),make('p',c.focus,'muted'),make('p',c.summary),make('p',best!==null?'Best final verdict: '+best.toFixed(1)+'/100':runs.length?'Review pending':'Not yet completed','muted'),simButton(runs.length?'Replay case':'Enter case',()=>{simModeChooser(c,false,chooser);chooser.scrollIntoView({block:'nearest'})}));
      grid.append(card)
    });
    root.append(grid,chooser);
    const latest=allSimHistory().find(h=>h.runId===s.sim.latest);
    if(latest){const details=make('details',undefined,'sim-log');details.append(make('summary','Latest debrief · '+latest.title+' · '+simModes[latest.mode]),simHistoryCard(latest,false));details.open=simJustFinished;simJustFinished=false;root.append(details)}
    return
  }
  const c=simCase(r.caseId);if(!c){root.append(make('p','This saved simulation is unavailable. Abandon it to choose another case.'),simButton('Abandon simulation',simAbandon));return}
  const header=make('div',undefined,'sim-heading');header.append(make('div',c.title,'sim-case-title'),make('strong',r.credits+' inquiry credits remaining','sim-credits'));root.append(header);
  root.append(make('p',r.stage==='investigate'?'Stage 1 of 3 — Investigation':r.stage==='respond'?'Stage 2 of 3 — Adaptation':'Stage 3 of 3 — Debrief','eyebrow'),make('p',c.briefing),make('p',simModes[r.mode]+' · '+exposureLabels[r.familiarity]+' · Your run saves locally.','muted'));
  if(r.intervention){const initial=c.interventions.find(o=>o.id===r.intervention);root.append(make('h3','Initial intervention'),make('p',initial.label),make('p',simEvidence(c,initial.grant).text,'ability-result'))}
  if(simIsInquiryStage(r)){
    const tools=make('div',undefined,'sim-panel');tools.append(make('h3','Inquiry options'),make('p','Spend credits to collect evidence. Some inquiries require earlier evidence. Keep enough evidence to support your recommendation.','muted'));
    c.evidence.filter(e=>e.cost).forEach(e=>{
      const got=r.evidence.includes(e.id),missing=(e.requires||[]).filter(id=>!r.evidence.includes(id));const line=make('div',undefined,'sim-action');
      const label=got?'Collected · '+e.name:e.name+' · '+e.cost+' credit'+(e.cost===1?'':'s');
      line.append(simButton(label,()=>simInvestigate(e.id),!simCanInvestigate(c,r,e),true));if(missing.length)line.append(make('small','Requires: '+missing.map(id=>simEvidence(c,id).name).join(', '),'muted'));
      tools.append(line)
    });
    root.append(tools);
    if(r.mode==='sandbox')simSandboxPanel(c,r,root);
    if(!['blind','guest'].includes(r.mode)){
    const perksPanel=make('div',undefined,'sim-panel');perksPanel.append(make('h3','Skill-dependent abilities'),make('p',r.mode==='zephyr'?'Ability charges are shared with daily investigations; each option is one use per run.':'Practice charges are separate from personal progression and reset each run.','muted'));
    c.perks.forEach(p=>{
      const usedHere=r.abilities.includes(p.key),owned=simHasAbility(p.key);const reason=usedHere?' — activated':!owned?' — unlock '+simAbilityName(p.key):r.mode==='zephyr'&&used(p.key)?' — daily charge spent':'';
      perksPanel.append(simButton(p.label+reason,()=>simUse(p.key),!simCanUse(c,r,p),true))
    });root.append(perksPanel);
    }else root.append(make('p','All abilities disabled for this assessment.','muted'));
  }
  simRenderEvidence(c,r,root);
  if(r.stage==='investigate'){
    const panel=make('div',undefined,'sim-panel');panel.append(make('h3',c.interventionPrompt),make('p','Gather at least two clues first. Your intervention is irreversible and determines what new evidence arrives.','muted'));
    c.interventions.forEach(o=>panel.append(simButton(o.label,()=>simIntervene(o.id),r.evidence.length<2,true)));root.append(panel)
  }else if(r.stage==='respond'){
    const panel=make('div',undefined,'sim-panel');panel.append(make('h3',c.responsePrompt),make('p','You can spend any remaining inquiry credits before committing.','muted'));
    c.responses.forEach(o=>{if(!o.requiresSkill||r.abilities.includes(o.requiresSkill))panel.append(simButton(o.label,()=>simResponse(o.id),false,true))});root.append(panel)
  }else if(r.stage==='debrief'){simRenderDebrief(c,r,root)}
  root.append(simButton('Abandon current run',simAbandon,false,true));
}
