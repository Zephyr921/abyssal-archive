// Arena is a standalone classroom application. This is its only storage key.
const ARENA_KEY='abyssal-arena-051-v1';
const modes={guest:'Guest',team:'Team',sandbox:'Sandbox'};
const $=id=>document.getElementById(id);
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function button(label,action,disabled=false,cls=''){const b=el('button',label,cls);b.type='button';b.disabled=disabled;b.onclick=action;return b}
function countWords(text){return String(text||'').trim().split(/\s+/).filter(Boolean).length}
function uniqueId(){return typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function readState(){
  try{const value=JSON.parse(localStorage.getItem(ARENA_KEY));if(value?.version===1&&Array.isArray(value.results))return value}catch{}
  return {version:1,active:null,results:[]}
}
let state=readState(),storageError='',latestId=null,chooser=null;
function save(){try{localStorage.setItem(ARENA_KEY,JSON.stringify(state));storageError=''}catch{storageError='Your browser could not save locally. Export your finished results before closing.'}$('arena-warning').textContent=storageError}
function findCase(id){return arenaCases.find(c=>c.id===id)}
function activeCase(){return findCase(state.active?.caseId)}
function clue(c,id){return c.clues.find(e=>e.id===id)}
function inquiryStage(r){return r&&['investigate','respond'].includes(r.stage)}
function grant(r,id){if(id&&!r.evidence.includes(id))r.evidence.push(id)}
function log(r,type,label){r.actions.push({type,label,credits:r.credits})}
function startCase(id,mode,name){
  const c=findCase(id);if(state.active||!c||!Object.hasOwn(modes,mode))return false;
  name=String(name||'').trim().slice(0,40);if(mode==='team'&&!name)return false;
  state.active={id:uniqueId(),caseId:id,mode,name:name||'Guest',stage:'investigate',credits:c.credits,evidence:[],actions:[],intervention:null,decision:null,citations:[],confidence:50,reflection:'',started:new Date().toISOString(),sandbox:mode==='sandbox'?{points:12,owned:[],used:[],all:false}:null};
  chooser=null;latestId=null;save();render();return true
}
function canInquiry(r,e){return inquiryStage(r)&&e&&Number.isInteger(e.cost)&&e.cost>0&&r.credits>=e.cost&&!r.evidence.includes(e.id)&&(e.requires||[]).every(id=>r.evidence.includes(id))}
function investigate(id){
  const r=state.active,c=activeCase(),e=c&&clue(c,id);if(!canInquiry(r,e))return false;
  r.credits-=e.cost;grant(r,id);log(r,'inquiry',e.name);save();render();return true
}
function buySkill(id){
  const r=state.active,c=activeCase(),s=c?.skills.find(x=>x.id===id),b=r?.sandbox;
  if(!inquiryStage(r)||!b||b.all||!s||b.owned.includes(id)||b.points<s.price||(s.prereq&&!b.owned.includes(s.prereq)))return false;
  b.points-=s.price;b.owned.push(id);log(r,'purchase',s.name);save();render();return true
}
function enableAll(){const r=state.active;if(!inquiryStage(r)||!r.sandbox||r.sandbox.all)return false;r.sandbox.all=true;log(r,'preset','All sandbox skills');save();render();return true}
function canSkill(r,s){const b=r?.sandbox;return inquiryStage(r)&&b&&(b.all||b.owned.includes(s.id))&&!b.used.includes(s.id)&&(!s.grant||!r.evidence.includes(s.grant))}
function useSkill(id){
  const r=state.active,c=activeCase(),s=c?.skills.find(x=>x.id===id);
  if(!s||!canSkill(r,s))return false;
  r.sandbox.used.push(id);r.credits+=s.extra||0;grant(r,s.grant);log(r,'ability',s.name);save();render();return true
}
function intervene(id){
  const r=state.active,c=activeCase(),o=c?.interventions.find(x=>x.id===id);
  if(!r||r.stage!=='investigate'||r.evidence.length<2||!o)return false;
  r.intervention=id;r.credits=Math.max(0,r.credits-(o.cost||0));grant(r,o.grant);r.stage='respond';log(r,'intervention',o.label);save();render();return true
}
function decide(id){
  const r=state.active,c=activeCase(),o=c?.decisions.find(x=>x.id===id);
  if(!r||r.stage!=='respond'||!o||(o.requires&&!r.sandbox?.used.includes(o.requires)))return false;
  r.decision=id;r.stage='debrief';log(r,'decision',o.label);save();render();return true
}
function cite(id,checked){
  const r=state.active;if(!r||r.stage!=='debrief'||!r.evidence.includes(id))return false;
  if(checked&&!r.citations.includes(id)){if(r.citations.length>=2)return false;r.citations.push(id)}
  else if(!checked)r.citations=r.citations.filter(x=>x!==id);
  save();return true
}
function scoreCase(c,r){
  const first=c.interventions.find(x=>x.id===r.intervention),final=c.decisions.find(x=>x.id===r.decision);
  const evidence=Math.min(20,r.evidence.reduce((n,id)=>n+(clue(c,id)?.weight||0),0)),citation=10*r.citations.filter(id=>clue(c,id)?.support.includes(final.id)).length;
  return {evidence,intervention:first.points,judgment:final.points,citation,total:evidence+first.points+final.points+citation}
}
function finish(){
  const r=state.active,c=activeCase();
  if(!c||!r||r.stage!=='debrief'||countWords(r.reflection)<50||r.citations.length!==2||new Set(r.citations).size!==2||!r.citations.every(id=>r.evidence.includes(id)))return false;
  const first=c.interventions.find(o=>o.id===r.intervention),final=c.decisions.find(o=>o.id===r.decision);if(!first||!final)return false;
  const result={id:r.id,caseId:c.id,title:c.title,mode:r.mode,name:r.name,completed:new Date().toISOString(),score:scoreCase(c,r),confidence:r.confidence,reflection:r.reflection.trim(),intervention:first.label,decision:final.label,outcome:final.outcome,feedback:[first.feedback,final.feedback],clues:r.evidence.map(id=>({name:clue(c,id).name,text:clue(c,id).text,cited:r.citations.includes(id)})),actions:r.actions};
  state.results.push(result);state.active=null;latestId=result.id;save();render();return true
}
function abandon(){
  if(!state.active||!window.confirm('Abandon this run? Its unfinished work will be lost. Completed results will stay.'))return false;
  state.active=null;chooser=null;latestId=null;save();render();return true
}
function downloadJSON(obj,name){const u=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'})),a=el('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function grade(n){return n>=90?'Distinguished':n>=80?'Proficient':n>=60?'Developing':'Needs review'}
function exportOne(h){downloadJSON({format:'abyssal-arena-result-v1',result:h},'arena-'+h.caseId+'-'+h.id+'.json')}
function resultCard(h,full){
  const card=el('article',undefined,'result-card');
  card.append(el('h3',h.title+' — '+h.name),el('p',modes[h.mode]+' · '+h.completed.slice(0,10),'muted'),el('p',h.score.total+'/100 · '+grade(h.score.total),'arena-score'));
  const metrics=el('div',undefined,'arena-rubric');
  for(const [label,key,max] of [['Evidence review','evidence',20],['Initial intervention','intervention',20],['Final judgment','judgment',40],['Cited evidence','citation',20]]){
    const box=el('div',undefined,'metric'),bar=el('progress');bar.max=max;bar.value=h.score[key];box.append(el('strong',label+' · '+h.score[key]+'/'+max),bar);metrics.append(box)
  }
  card.append(metrics,el('h4','Your outcome'),el('p',h.outcome),el('h4','Debrief'),...h.feedback.map(t=>el('p',t)),el('p','Confidence: '+h.confidence+'%. This is a game score, not an intelligence or language-proficiency test. Your written reflection still needs teacher feedback.','muted'));
  if(full){
    card.append(el('h4','Initial action'),el('p',h.intervention),el('h4','Final decision'),el('p',h.decision),el('h4','Selected evidence'));
    if(!h.clues.filter(e=>e.cited).length)card.append(el('p','No cited evidence recorded.','muted'));
    h.clues.filter(e=>e.cited).forEach(e=>card.append(el('strong',e.name),el('p',e.text)));
    card.append(el('h4','Reflection'),el('pre',h.reflection))
  }
  card.append(button('Export this result',()=>exportOne(h),false,'subtle'));
  return card
}
function renderResults(){
  const root=$('arena-results');root.replaceChildren();
  if(!state.results.length)root.append(el('p','No completed cases on this device yet.','muted'));
  else [...state.results].reverse().forEach(h=>{
    const d=el('details',undefined,'arena-log');d.append(el('summary',h.title+' · '+h.name+' · '+h.score.total+'/100'),resultCard(h,true));root.append(d)
  });
  $('arena-export').disabled=!state.results.length;$('arena-clear').disabled=!state.results.length
}
function setup(c,mode,target){
  target.replaceChildren();const panel=el('div',undefined,'setup-panel');
  panel.append(el('h3',c.title+' · '+modes[mode]),el('p',mode==='team'?'Choose one device for your group. Discuss each decision together before selecting it.':mode==='sandbox'?'Practice with temporary points and skills. Sandbox results are labeled separately.':'Investigate on your own, without abilities.'));
  const label=el('label',mode==='team'?'Team name':'Nickname (optional)'),input=el('input');input.id='participant-name';input.maxLength=40;input.placeholder=mode==='team'?'e.g. The Detectives':'Use a fictional nickname';label.htmlFor=input.id;
  const error=el('p','','warning');error.setAttribute('role','status');
  const go=button('Start investigation',()=>{if(!startCase(c.id,mode,input.value))error.textContent='Enter a team name to begin.'});
  input.onkeydown=e=>{if(e.key==='Enter')go.click()};
  panel.append(label,input,error,go,button('Cancel',()=>{chooser=null;target.replaceChildren()},false,'subtle'));target.append(panel)
}
function chooseMode(c,mode){
  chooser={caseId:c.id,mode};render();$('arena-setup').scrollIntoView({block:'nearest'})
}
function renderMenu(root){
  root.append(el('h2','Choose a case'),el('p','Each case is independent. Guest and Team start without abilities. Experiment with Sandbox using the brass lightning bolt.','muted'));
  const grid=el('div',undefined,'arena-grid');
  arenaCases.forEach((c,i)=>{
    const card=el('article',undefined,'case-card'),bolt=button('⚡︎',()=>chooseMode(c,'sandbox'),false,'arena-bolt');
    bolt.title='Sandbox';bolt.setAttribute('aria-label','Open Sandbox for '+c.title);
    card.append(bolt,el('p','CASE '+String(i+1).padStart(3,'0')+' · '+c.level,'eyebrow'),el('h3',c.title),el('p',c.english+' English · '+c.credits+' inquiry credits','muted'),el('p',c.tagline));
    const actions=el('div',undefined,'arena-actions');
    actions.append(button('Guest',()=>chooseMode(c,'guest')),button('Team',()=>chooseMode(c,'team'),false,'subtle'),button('Sandbox',()=>chooseMode(c,'sandbox'),false,'subtle'));
    card.append(actions);grid.append(card)
  });
  const target=el('div',undefined,'setup-slot');target.id='arena-setup';root.append(grid,target);
  if(chooser)setup(findCase(chooser.caseId),chooser.mode,target);
  if(latestId){const h=state.results.find(x=>x.id===latestId);if(h){root.append(el('h2','Latest verdict'),resultCard(h,false),button('Hide verdict',()=>{latestId=null;render()},false,'subtle'))}}
}
function renderSandbox(r,c,root){
  const b=r.sandbox,panel=el('div',undefined,'game-panel sandbox');
  panel.append(el('h3','Sandbox loadout'),el('p','Virtual points: '+b.points+'/12 · These points never affect Project Zephyr. A purchased ability may be used once per run.','muted'));
  if(!b.all){
    c.skills.forEach(s=>{
      const owned=b.owned.includes(s.id),required=s.prereq&&c.skills.find(x=>x.id===s.prereq);
      const row=el('div',undefined,'skill-row');
      row.append(el('p',s.description+(required?' Requires '+required.name+'.':''),'muted'),button(owned?'Purchased · '+s.name:s.name+' · '+s.price+' points',()=>buySkill(s.id),owned||s.price>b.points||(required&&!b.owned.includes(required.id)),'subtle'));panel.append(row)
    });
    panel.append(button('Enable all abilities (demo)',enableAll,false,'subtle'))
  }else panel.append(el('p','All abilities enabled for this run.','arena-score'));
  const tools=el('div',undefined,'arena-actions');c.skills.forEach(s=>tools.append(button((b.used.includes(s.id)?'Used · ':'Use · ')+s.name,()=>useSkill(s.id),!canSkill(r,s),'subtle')));panel.append(tools);root.append(panel)
}
function renderEvidence(c,r,root){
  const panel=el('div',undefined,'game-panel');panel.append(el('h3','Evidence dossier'));
  if(!r.evidence.length)panel.append(el('p','No clues collected.','muted'));
  r.evidence.forEach((id,i)=>{const e=clue(c,id),item=el('article',undefined,'evidence');item.append(el('strong','E'+String(i+1).padStart(2,'0')+' · '+e.name),el('p',e.text));panel.append(item)});root.append(panel)
}
function renderDebrief(c,r,root){
  const panel=el('div',undefined,'game-panel');panel.append(el('h3','Explain your decision'),el('p','Final decision: '+c.decisions.find(o=>o.id===r.decision).label),el('p','Choose exactly two clues that support your decision. Then write at least 50 words in English. Your teacher can review the reflection after the game.'));
  const list=el('div',undefined,'citation-list'),status=el('p',undefined,'muted'),boxes=[];
  r.evidence.forEach(id=>{
    const label=el('label',undefined,'citation'),cb=el('input');cb.type='checkbox';cb.checked=r.citations.includes(id);cb.onchange=()=>{if(!cite(id,cb.checked))cb.checked=r.citations.includes(id);update()};boxes.push(cb);label.append(cb,document.createTextNode(clue(c,id).name));list.append(label)
  });
  const clabel=el('label','Confidence: '+r.confidence+'%'),range=el('input');range.type='range';range.min=0;range.max=100;range.step=5;range.value=r.confidence;range.id='arena-confidence';clabel.htmlFor=range.id;
  const noteLabel=el('label','Reflection'),notes=el('textarea');notes.id='arena-reflection';noteLabel.htmlFor=notes.id;notes.placeholder=c.reflection;notes.value=r.reflection;
  const words=el('p',undefined,'muted'),finishBtn=button('Archive and reveal verdict',finish,true);
  function update(){status.textContent=r.citations.length+'/2 evidence items selected';boxes.forEach(b=>b.disabled=!b.checked&&r.citations.length>=2);words.textContent=countWords(r.reflection)+'/50 words';finishBtn.disabled=r.citations.length!==2||countWords(r.reflection)<50}
  range.oninput=()=>{r.confidence=Number(range.value);clabel.textContent='Confidence: '+r.confidence+'%';save()};
  notes.oninput=()=>{r.reflection=notes.value;save();update()};
  panel.append(list,status,clabel,range,noteLabel,el('p',c.reflection,'muted'),notes,words,finishBtn);root.append(panel);update()
}
function renderRun(root,r,c){
  const head=el('div',undefined,'run-heading'),text=el('div');text.append(el('p',modes[r.mode]+' · '+r.name,'eyebrow'),el('h2',c.title));
  const credits=el('div',undefined,'credit-badge');credits.append(el('strong',String(r.credits)),el('span','Inquiry credits'));head.append(text,credits);root.append(head);
  const step=el('div',undefined,'stepper');['investigate','respond','debrief'].forEach((st,i)=>step.append(el('span',['1 · Investigate','2 · Adapt','3 · Debrief'][i],r.stage===st?'current':'')));root.append(step);
  root.append(el('p',c.briefing));
  const glossary=el('details',undefined,'arena-log');glossary.append(el('summary','Vocabulary help'));const ul=el('ul');c.glossary.forEach(([word,def])=>ul.append(el('li',word+': '+def)));glossary.append(ul);root.append(glossary);
  if(r.intervention){const o=c.interventions.find(x=>x.id===r.intervention);const consequence=el('div',undefined,'consequence');consequence.append(el('h3','What happened after your intervention'),el('p',o.label),el('p',clue(c,o.grant).text));root.append(consequence)}
  if(inquiryStage(r)){
    const p=el('div',undefined,'game-panel');p.append(el('h3','Choose your inquiries'),el('p','Spend credits carefully. Each action can reveal evidence, a distraction or information that needs another check.','muted'));
    c.clues.filter(e=>e.cost).forEach(e=>{
      const got=r.evidence.includes(e.id),missing=(e.requires||[]).filter(id=>!r.evidence.includes(id)),row=el('div',undefined,'inquiry');
      row.append(button(got?'Collected · '+e.name:e.name+' · '+e.cost+' credit'+(e.cost===1?'':'s'),()=>investigate(e.id),!canInquiry(r,e),'subtle'));
      if(missing.length)row.append(el('small','Requires: '+missing.map(id=>clue(c,id).name).join(', '),'muted'));p.append(row)
    });root.append(p);
    if(r.sandbox)renderSandbox(r,c,root)
  }
  renderEvidence(c,r,root);
  if(r.stage==='investigate'){
    const p=el('div',undefined,'game-panel');p.append(el('h3',c.prompt),el('p','Collect at least two clues before choosing. The intervention changes what happens next.','muted'));c.interventions.forEach(o=>p.append(button(o.label,()=>intervene(o.id),r.evidence.length<2,'subtle')));root.append(p)
  }else if(r.stage==='respond'){
    const p=el('div',undefined,'game-panel');p.append(el('h3',c.finalPrompt),el('p','Use remaining credits if needed. Your final decision cannot be changed after you submit it.','muted'));
    c.decisions.filter(o=>!o.requires||r.sandbox?.used.includes(o.requires)).forEach(o=>p.append(button(o.label,()=>decide(o.id),false,'subtle')));root.append(p)
  }else if(r.stage==='debrief')renderDebrief(c,r,root);
  root.append(button('Abandon current run',abandon,false,'subtle'))
}
function render(){
  const root=$('arena-root');root.replaceChildren();const r=state.active,c=activeCase();
  if(r&&c)renderRun(root,r,c);
  else if(r)root.append(el('p','This saved case cannot be loaded. Abandon the run to return to the cases.'),button('Abandon run',abandon));
  else renderMenu(root);
  renderResults();$('arena-warning').textContent=storageError
}
$('arena-export').onclick=()=>downloadJSON({format:'abyssal-arena-results-v1',results:state.results},'arena-results.json');
$('arena-clear').onclick=()=>{if(state.results.length&&window.confirm('Clear all completed Arena results on this browser? Export them first if needed. Your active run and Project Zephyr are unchanged.')){state.results=[];latestId=null;save();render()}};
render();
