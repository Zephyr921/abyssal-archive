const $=id=>document.getElementById(id), key='abyssal-genesis-v1';
const day=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
const branches=[['Scholar','#75b8cf',['Scientific Method','Numeracy','Philosophical Inquiry','Biological Systems','Probability','Historical Context','Experimental Design','Statistical Inference','Ethical Reasoning','Systems Biology','Mathematical Modeling','Comparative History','Research Synthesis','Quantitative Mastery','Interdisciplinary Insight']],['Detective','#c5a46d',['Deduction','Perception','Recall','Investigator','Pattern Recognition','Memory Encoding','Evidence Evaluation','Anomaly Detection','Delayed Recall','Hypothesis Testing','Situational Awareness','Source Triangulation','Case Reconstruction','Signal Detection','Master Investigator']],['Strategist','#b197d1',['Composure','Social Insight','Metacognition','Strategist','Negotiation','Calibration','Risk Assessment','Perspective Taking','Bias Correction','Contingency Planning','Conflict Resolution','Adaptive Judgment','Strategic Synthesis','Diplomacy','Reflective Mastery']]];
const skills=branches.flatMap(([branch,color,names],b)=>names.map((name,i)=>({id:b*15+i,name,branch,tier:Math.floor(i/3)+1,cost:Math.floor(i/3)+2,pre:i<3?[]:[b*15+i-3]})));
// Preserve legacy skill costs and prerequisites for migrated purchases.
skills[18].pre=[16];
const legacy=[15,16,30,33,18,31], oldCosts=[2,2,2,3,3,3];
let s;try{s=JSON.parse(localStorage.getItem(key))}catch{};s=s||{points:0,owned:[],entries:[],lost:0,start:day(),processed:day()-1};
if(s.version!==2){s.paid={};s.owned=s.owned.map(i=>{const id=legacy[i];s.paid[id]=oldCosts[i];return id});s.entries.forEach(e=>{e.title=e.title||lessons[0].title});s.version=2;}
s.paid=s.paid||{};let selected=0;
// The existing storage key and v2 skill identifiers are unchanged.
s.uses=s.uses||{};s.earnedLegends=s.earnedLegends||[];s.attempts=s.attempts||{};s.draft=s.draft||null;
const oracle=window.AA_ORACLE;oracle.init(s);
initSimulation();
let trialOpen=null, displayedDay=day();
const reqDays=[0,2,5,10,20];
const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el};
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch(e){$('status').textContent='Local storage failed. Export a backup before leaving.'}}
function decay(){
  const today=day();let last=s.entries.length?s.entries.at(-1).day:s.start-1;
  // Count only fully elapsed dates; never charge the active day.
  for(let d=s.processed+1;d<today;d++){
    if(s.entries.some(e=>e.day===d)){last=d;continue}
    if(d-last>=2){
      while(s.points<2&&s.owned.length){let id=s.owned.pop();s.points+=s.paid[id]??skills[id].cost;delete s.paid[id]}
      const loss=Math.min(s.points,2);s.points-=loss;s.lost+=loss;
    }
  }
  s.processed=Math.max(s.processed,today-1);save()
}
function eligible(k){return k.pre.every(id=>s.owned.includes(id))&&s.entries.length>=reqDays[k.tier-1]}
function todayEntry(){return s.entries.find(e=>e.day===day())}
function independentLesson(i){return {subject:"Independent research",title:"Open Investigation "+String(i+1).padStart(3,'0'),brief:"Choose a new question beyond the initial curriculum. Begin with a credible source and formulate a testable or researchable question. Distinguish what your sources establish from your own interpretation. Use an earlier investigation as a connection and return to the Archive with a conclusion and a question you still cannot answer.",task:"State your chosen topic and question, use at least one credible source, compare an alternative explanation, and document an application and limitation. Include the source title and URL in your notes.",sources:[["PubMed — scientific and biomedical literature","https://pubmed.ncbi.nlm.nih.gov/"],["OpenStax — open textbooks","https://openstax.org/subjects"],["Library of Congress — collections","https://www.loc.gov/collections/"]],hint:"Pick a question narrow enough to investigate today. Write what evidence would change your position before searching."}}
function lesson(){
  const complete=todayEntry(),i=s.entries.length-(complete?1:0),before=s.oracle.active;
  const l=oracle.resolve(s,i,complete,()=>independentLesson(i));
  if(before!==s.oracle.active)save();
  return l;
}
function renderInvestigation(){
  const today=todayEntry(),i=s.entries.length-(today?1:0),l=lesson();
  $('case-label').textContent='CASE '+String(i+1).padStart(3,'0')+' / '+l.subject;
  $('case-title').textContent=l.title;$('case-brief').textContent=l.brief;
  $('case-task').textContent=oracle.taskFor(l,today?.depth||s.oracle.depth);
  const sources=$('research');
  sources.replaceChildren(make('h3','Research library'),make('p','Prepared explanations are available above. Consult the original references when you want more depth; videos are optional.','muted'));
  const list=make('ul');[...l.sources,...(l.video?[l.video]:[])].forEach(([name,url])=>{const li=make('li'),a=make('a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);list.append(li)});sources.append(list);
  oracle.render($('oracle'),$('echoes'),{state:s,lesson:l,index:i,today:day(),completed:today,onSave:save,onRender:renderInvestigation,hasNotes:()=>Boolean($('notes').value.trim()||s.draft?.text?.trim())});
}
function used(id){return s.uses[id]?.day===day()}
function legendActive(l){return s.earnedLegends.includes(l.id)&&l.requires.every(id=>s.owned.includes(id))}
function canTrial(l){return !s.earnedLegends.includes(l.id)&&s.entries.length>=3&&l.requires.every(id=>s.owned.includes(id))&&s.attempts[l.id]!==day()}
function abilityText(id){
  if(id.startsWith('l:')){const l=legends.find(x=>x.id===id.slice(2));return [l.ability,l.tool+' Case-specific starting clue: '+lesson().hint]}
  const i=Number(id.slice(2));return perks[i]
}
function activate(id){
  decay();
  const allowed=id.startsWith('l:')?legends.some(l=>'l:'+l.id===id&&legendActive(l)):s.owned.includes(Number(id.slice(2)));
  if(!allowed||todayEntry()||used(id)){render();return}
  const [name,tool]=abilityText(id);
  // Store revealed guidance for this day so a refresh never consumes another charge.
  s.uses[id]={day:day(),name,tool};save();render();
  $('daily-abilities').scrollIntoView({block:'nearest'});
}
function abilityButton(id,name){
  const b=make('button',used(id)?name+' · Used':name+' · Use');
  b.disabled=used(id)||!!todayEntry();b.onclick=()=>activate(id);return b;
}
function renderAbilities(){
  const el=$('daily-abilities');el.replaceChildren(make('h3','Research abilities'),make('p','Each active ability can be used once per calendar day, in research or in the Simulation Chamber. Research guidance remains here for the rest of the day.','muted'));
  const controls=make('div',undefined,'ability-list');
  s.owned.forEach(i=>controls.append(abilityButton('s:'+i,perks[i][0])));
  legends.filter(legendActive).forEach(l=>controls.append(abilityButton('l:'+l.id,l.ability)));
  if(!controls.children.length)controls.append(make('p','Unlock a skill to gain your first research tool.','muted'));
  el.append(controls);
  Object.values(s.uses).filter(x=>x.day===day()&&x.context!=='simulation').forEach(x=>{const box=make('div',undefined,'ability-result');box.append(make('strong',x.name),make('p',x.tool));el.append(box)});
}
function detail(){
  const k=skills[selected],owned=s.owned.includes(k.id),el=$('skill-detail');
  el.replaceChildren(make('h3',k.name+' · Tier '+k.tier),make('p',k.branch+' · '+k.cost+' points · '+reqDays[k.tier-1]+' archived investigations. Prerequisite: '+(k.pre.map(i=>skills[i].name).join(', ')||'None')+'.'),make('p','Ability: '+perks[k.id][0]+' (one use per day).'));
  const b=make('button',owned?'Acquired':'Unlock skill');b.disabled=owned||!eligible(k)||s.points<k.cost;
  b.onclick=()=>{decay();if(!s.owned.includes(k.id)&&eligible(k)&&s.points>=k.cost){s.points-=k.cost;s.owned.push(k.id);s.paid[k.id]=k.cost;save()}render()};
  el.append(b);if(owned)el.append(abilityButton('s:'+k.id,'Activate '+perks[k.id][0]));
  const simActions=simulationCases.flatMap(c=>c.perks.filter(p=>p.key==='s:'+k.id).map(p=>c.title+': '+p.label));
  if(simActions.length)el.append(make('p','Simulation actions: '+simActions.join(' · '),'muted'));
}
function renderLegends(){
  const root=$('legends');root.replaceChildren();
  legends.forEach(l=>{
    const earned=s.earnedLegends.includes(l.id),active=legendActive(l),card=make('div',undefined,'tile legend-card');
    card.append(make('h3',l.name),make('p',l.branch+' · '+l.ability),make('p',earned?(active?'Earned · Active':'Earned · Dormant until prerequisites are regained'):'Requires '+l.requires.map(i=>skills[i].name).join(' + ')+' and 3 investigations.','muted'));
    const simActions=simulationCases.flatMap(c=>c.perks.filter(p=>p.key==='l:'+l.id).map(p=>c.title+': '+p.label));
    if(simActions.length)card.append(make('p','Simulation: '+simActions.join(' · '),'muted'));
    if(earned&&active)card.append(abilityButton('l:'+l.id,'Activate'));
    else if(!earned){const b=make('button',s.attempts[l.id]===day()?'Retry tomorrow':'Begin trial');b.disabled=!canTrial(l);b.onclick=()=>{decay();if(canTrial(l)){trialOpen=l.id;renderTrial()}else render()};card.append(b)}
    root.append(card)
  });
}
function renderTrial(){
  const el=$('trial');el.replaceChildren();if(!trialOpen)return;
  const l=legends.find(x=>x.id===trialOpen);if(!l||!canTrial(l)){trialOpen=null;return}
  const form=make('form');form.append(make('h3',l.name+' · Trial'),make('p','Answer all three questions correctly in one attempt. A failed attempt can be retried tomorrow. Trials do not award daily participation or skill points.'));
  l.questions.forEach(([question,options],i)=>{const f=make('fieldset');f.append(make('legend',question));options.forEach((opt,j)=>{const label=make('label'),r=make('input');r.type='radio';r.name='q'+i;r.value=j;r.required=true;label.append(r,document.createTextNode(opt));f.append(label)});form.append(f)});
  const submit=make('button','Submit trial');submit.type='submit';const cancel=make('button','Cancel');cancel.type='button';cancel.onclick=()=>{trialOpen=null;renderTrial()};form.append(submit,cancel);
  form.onsubmit=e=>{
    e.preventDefault();decay();if(!canTrial(l)){trialOpen=null;render();return}
    const answers=new FormData(form);if(l.questions.some((_,i)=>answers.get('q'+i)===null))return;
    const score=l.questions.reduce((n,q,i)=>n+(Number(answers.get('q'+i))===q[2]?1:0),0);
    s.attempts[l.id]=day();if(score===l.questions.length)s.earnedLegends.push(l.id);
    save();trialOpen=null;render();el.append(make('p',score===l.questions.length?'Trial passed. Legendary ability earned: '+l.ability+'.':'Trial result: '+score+'/3. Review the concepts and return tomorrow.','ability-result'));
  };el.append(form);
}
function render(){
  $('points').textContent=s.points;$('days').textContent=s.entries.length;$('lost').textContent=s.lost;
  $('mastery').textContent=s.owned.length+' / 45 skills acquired · '+s.earnedLegends.length+' / 3 legendary abilities earned';
  const tree=$('tree');tree.replaceChildren();
  branches.forEach(([name,color],bi)=>{
    const branch=make('div',undefined,'branch');branch.style.setProperty('--accent',color);branch.append(make('h3','The '+name));
    for(let t=0;t<5;t++){
      const row=make('div',undefined,'tier');branch.append(make('div',['INITIATE','APPRENTICE','ADEPT','EXPERT','MASTER'][t],'tier-label'));
      skills.slice(bi*15+t*3,bi*15+t*3+3).forEach(k=>{const b=make('button',k.name,'node '+(s.owned.includes(k.id)?'acquired':eligible(k)?'ready':'locked')+(selected===k.id?' selected':''));b.append(make('span',s.owned.includes(k.id)?'Acquired':k.cost+' pts'));b.onclick=()=>{selected=k.id;detail();tree.querySelectorAll('.selected').forEach(n=>n.classList.remove('selected'));b.classList.add('selected')};row.append(b)});branch.append(row);
    }tree.append(branch)
  });
  detail();renderLegends();renderTrial();renderAbilities();
  const entries=$('entries');entries.replaceChildren();
  for(const e of [...s.entries].reverse())entries.append(make('h3',new Date(e.day*86400000).toISOString().slice(0,10)+' · '+e.title+(oracle.validDepth(e.depth)?' · '+e.depth[0].toUpperCase()+e.depth.slice(1):'')),make('pre',e.notes));
  const today=todayEntry();renderInvestigation();
  $('notes').readOnly=!!today;
  if(today)$('notes').value=today.notes;
  $('status').textContent=today?'Investigation archived. Return tomorrow for your next case.':'';
  updateCount();
  renderSimulation();renderSimulationArchive();renderDossier();renderForbidden();
}
function words(){return $('notes').value.trim().split(/\s+/).filter(Boolean).length}
function updateCount(){$('count').textContent=words()+' / 150 words';$('submit').disabled=!!todayEntry()||words()<150}
function refreshDay(){
  if(displayedDay!==day()){displayedDay=day();trialOpen=null;$('notes').value=s.draft?.index===s.entries.length?s.draft.text:'';decay();render()}
}
$('notes').addEventListener('input',()=>{refreshDay();if(todayEntry())return;s.draft={index:s.entries.length,text:$('notes').value};save();updateCount()});
$('submit').onclick=()=>{
  refreshDay();decay();if(words()<150||todayEntry())return;
  const l=lesson();s.entries.push({day:day(),title:l.title,notes:$('notes').value.trim(),lesson:l,depth:s.oracle.depth,abilities:Object.keys(s.uses).filter(id=>used(id)&&s.uses[id].context!=='simulation')});
  s.points+=2;s.draft=null;s.oracle.active=null;save();render()
};
$('export').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));let a=make('a');a.href=u;a.download='zephyr-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
bindFileControls();
window.addEventListener('focus',refreshDay);document.addEventListener('visibilitychange',refreshDay);setInterval(refreshDay,30000);
decay();if(s.draft?.index===s.entries.length)$('notes').value=s.draft.text;render();
// Sync public content without interrupting a draft or changing the current lesson.
oracle.fetchCurriculum(renderInvestigation);
