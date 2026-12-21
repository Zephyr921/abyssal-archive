// Simulation Chamber engine. It shares the existing Zephyr state and daily skill charges.
function initSimulation(){
  s.sim=s.sim||{active:null,history:[]};
  s.sim.history=s.sim.history||[];
}
function simCase(id){return simulationCases.find(c=>c.id===id)}
function simEvidence(c,id){return c.evidence.find(e=>e.id===id)}
function simRun(){return s.sim.active}
function simCount(text){return String(text||'').trim().split(/\s+/).filter(Boolean).length}
function simDate(value){return new Date(value*86400000).toISOString().slice(0,10)}
function simStart(id){
  decay();if(simRun()||!simCase(id)){render();return false}
  const c=simCase(id);s.sim.active={caseId:id,stage:'investigate',credits:c.credits,evidence:[],abilities:[],intervention:null,response:null,citations:[],confidence:50,reflection:'',started:day()};
  save();render();return true;
}
function simIsInquiryStage(r){return !!r&&['investigate','respond'].includes(r.stage)}
function simAddEvidence(r,id){if(id&&!r.evidence.includes(id))r.evidence.push(id)}
function simCanInvestigate(c,r,e){
  return simIsInquiryStage(r)&&Number.isInteger(e.cost)&&e.cost>0&&!r.evidence.includes(e.id)&&r.credits>=e.cost&&(e.requires||[]).every(id=>r.evidence.includes(id));
}
function simInvestigate(id){
  decay();const r=simRun();if(!r)return false;const c=simCase(r.caseId),e=simEvidence(c,id);
  if(!e||!simCanInvestigate(c,r,e)){render();return false}
  r.credits-=e.cost;simAddEvidence(r,id);save();render();return true;
}
function simAbilityName(key){
  if(key.startsWith('s:'))return skills[Number(key.slice(2))]?.name||'Skill';
  return legends.find(l=>'l:'+l.id===key)?.name||'Legendary ability';
}
function simHasAbility(key){
  return key.startsWith('s:')?s.owned.includes(Number(key.slice(2))):legends.some(l=>'l:'+l.id===key&&legendActive(l));
}
function simCanUse(c,r,p){
  return simIsInquiryStage(r)&&simHasAbility(p.key)&&!used(p.key)&&!r.abilities.includes(p.key)&&(!p.grant||!r.evidence.includes(p.grant));
}
function simUse(key){
  decay();const r=simRun();if(!r)return false;const c=simCase(r.caseId),p=c.perks.find(x=>x.key===key);
  if(!p||!simCanUse(c,r,p)){render();return false}
  r.abilities.push(key);r.credits+=p.credits||0;simAddEvidence(r,p.grant);
  s.uses[key]={day:day(),name:simAbilityName(key),tool:p.label,context:'simulation'};
  save();render();return true;
}
function simIntervene(id){
  decay();const r=simRun();if(!r||r.stage!=='investigate'||r.evidence.length<2){render();return false}
  const c=simCase(r.caseId),choice=c.interventions.find(o=>o.id===id);if(!choice){render();return false}
  r.intervention=id;r.credits=Math.max(0,r.credits-(choice.cost||0));simAddEvidence(r,choice.grant);r.stage='respond';save();render();return true;
}
function simResponse(id){
  decay();const r=simRun();if(!r||r.stage!=='respond'){render();return false}
  const choice=simCase(r.caseId).responses.find(o=>o.id===id);
  if(!choice||(choice.requiresSkill&&!r.abilities.includes(choice.requiresSkill))){render();return false}
  r.response=id;r.stage='debrief';save();render();return true;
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
  decay();const r=simRun();if(!r||r.stage!=='debrief'||r.citations.length!==2||new Set(r.citations).size!==2||!r.citations.every(id=>r.evidence.includes(id))||simCount(r.reflection)<150){render();return false}
  const c=simCase(r.caseId),score=simScore(c,r),first=c.interventions.find(o=>o.id===r.intervention),last=c.responses.find(o=>o.id===r.response);
  const bonus=score.total>=80&&!s.sim.history.some(h=>h.caseId===c.id&&h.bonus===1)?1:0;
  const h={caseId:c.id,title:c.title,day:day(),score,bonus,confidence:r.confidence,reflection:r.reflection.trim(),intervention:first.label,response:last.label,feedback:[first.feedback,last.feedback],outcome:last.outcome,abilities:r.abilities.map(simAbilityName),evidence:r.evidence.map(id=>({name:simEvidence(c,id).name,text:simEvidence(c,id).text,cited:r.citations.includes(id),supports:r.citations.includes(id)&&simEvidence(c,id).support.includes(last.id)}))};
  s.sim.history.push(h);s.points+=bonus;s.sim.active=null;save();render();return true;
}
function simAbandon(){
  if(!simRun())return;
  if(!window.confirm('Abandon this simulation? Your investigation progress will be discarded, and spent ability charges will not be refunded.'))return;
  s.sim.active=null;save();render();
}
function simButton(label,action,disabled=false,secondary=false){
  const b=make('button',label,secondary?'sim-secondary':undefined);b.type='button';b.disabled=disabled;b.onclick=action;return b;
}
function simGrade(score){return score>=90?'Distinguished':score>=80?'Proficient':score>=60?'Developing':'Needs review'}
function simHistoryCard(h,full){
  const card=make('article',undefined,'tile sim-result');
  card.append(make('h3',h.title+' · '+simDate(h.day)),make('p',h.score.total+'/100 · '+simGrade(h.score.total)+' · '+(h.bonus?'+1 skill point earned':'No skill point awarded'),'sim-score'));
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
  return card;
}
function renderSimulationArchive(){
  const root=$('sim-archive');if(!root)return;
  root.replaceChildren(make('h3','Simulation case logs'));
  if(!s.sim.history.length){root.append(make('p','Finished simulations and reflections appear here.','muted'));return}
  [...s.sim.history].reverse().forEach(h=>{
    const entry=make('details',undefined,'sim-log');entry.append(make('summary',simDate(h.day)+' · '+h.title+' · '+h.score.total+'/100'),simHistoryCard(h,true));root.append(entry)
  });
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
    const stats=make('p','Completed runs: '+s.sim.history.length+' · Distinct cases: '+new Set(s.sim.history.map(h=>h.caseId)).size+'/'+simulationCases.length,'muted');root.append(stats);
    const grid=make('div',undefined,'sim-grid');
    simulationCases.forEach((c,i)=>{
      const runs=s.sim.history.filter(h=>h.caseId===c.id),best=runs.length?Math.max(...runs.map(h=>h.score.total)):null,card=make('article',undefined,'tile sim-case');
      card.append(make('p','CASE '+String(i+1).padStart(3,'0')+' · '+c.difficulty,'eyebrow'),make('h3',c.title),make('p',c.focus,'muted'),make('p',c.summary),make('p',best===null?'Not yet completed':'Best score: '+best+'/100','muted'),simButton(runs.length?'Replay case':'Enter case',()=>simStart(c.id)));
      grid.append(card)
    });
    root.append(grid);
    if(s.sim.history.length){root.append(make('h3','Latest debrief'),simHistoryCard(s.sim.history.at(-1),false))}
    return
  }
  const c=simCase(r.caseId);if(!c){root.append(make('p','This saved simulation is unavailable. Abandon it to choose another case.'),simButton('Abandon simulation',simAbandon));return}
  const header=make('div',undefined,'sim-heading');header.append(make('div',c.title,'sim-case-title'),make('strong',r.credits+' inquiry credits remaining','sim-credits'));root.append(header);
  root.append(make('p',r.stage==='investigate'?'Stage 1 of 3 — Investigation':r.stage==='respond'?'Stage 2 of 3 — Adaptation':'Stage 3 of 3 — Debrief','eyebrow'),make('p',c.briefing),make('p','Your run saves automatically on this device.','muted'));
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
    const perksPanel=make('div',undefined,'sim-panel');perksPanel.append(make('h3','Skill-dependent abilities'),make('p','Ability charges are shared with your daily investigation. Each can be used once per calendar day; each option can be activated only once per run.','muted'));
    c.perks.forEach(p=>{
      const usedHere=r.abilities.includes(p.key),owned=simHasAbility(p.key);const reason=usedHere?' — activated':!owned?' — unlock '+simAbilityName(p.key):used(p.key)?' — daily charge spent':'';
      perksPanel.append(simButton(p.label+reason,()=>simUse(p.key),!simCanUse(c,r,p),true))
    });root.append(perksPanel);
  }
  simRenderEvidence(c,r,root);
  if(r.stage==='investigate'){
    const panel=make('div',undefined,'sim-panel');panel.append(make('h3',c.interventionPrompt),make('p','Gather at least two clues first. Your intervention is irreversible and determines what new evidence arrives.','muted'));
    c.interventions.forEach(o=>panel.append(simButton(o.label,()=>simIntervene(o.id),r.evidence.length<2,true)));root.append(panel)
  }else if(r.stage==='respond'){
    const panel=make('div',undefined,'sim-panel');panel.append(make('h3',c.responsePrompt),make('p','You can spend any remaining inquiry credits before committing.','muted'));
    c.responses.forEach(o=>{const locked=o.requiresSkill&&!r.abilities.includes(o.requiresSkill);panel.append(simButton(o.label+(locked?' — requires '+simAbilityName(o.requiresSkill)+' activation':''),()=>simResponse(o.id),!!locked,true))});root.append(panel)
  }else if(r.stage==='debrief'){simRenderDebrief(c,r,root)}
  root.append(simButton('Abandon current run',simAbandon,false,true));
}
