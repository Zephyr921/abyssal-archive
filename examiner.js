// Local-only external review workflow. No model/API or external data transfer.
const examinerCriteria=[
 ['problem','Understanding the central problem'],
 ['evidence','Interpretation of evidence'],
 ['accuracy','Conceptual accuracy'],
 ['logic','Logical coherence'],
 ['justification','Justification of decisions'],
 ['uncertainty','Recognition of uncertainty and alternatives']
];
const simModes={zephyr:'Zephyr',blind:'Blind Assessment',training:'Training',guest:'Guest',sandbox:'Sandbox',legacy:'Unclassified 0.4'};
const exposureLabels={blind:'Unfamiliar / blind',partial:'Partially familiar',replay:'Replay / studied',unknown:'Unspecified'};
function uniqueRunId(){return typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)}
function allSimHistory(){return [...s.sim.history,...s.sim.guestHistory,...s.sim.practiceHistory]}
function personalMode(mode){return mode==='zephyr'||mode==='blind'}
function reviewCombined(h,review=h.review){return review?Math.round((0.7*h.score.total+review.scores.reduce((n,x)=>n+x.points,0))*10)/10:null}
function examGrade(value){return value>=95?'Exceptional':value>=90?'Distinguished':value>=80?'Proficient':value>=60?'Developing':'Needs review'}
function reviewAward(h,value){
  if(h.legacy||!personalMode(h.mode)||value<80||allSimHistory().some(x=>x.caseId===h.caseId&&x.bonus>0))return 0;
  return value>=95?2:1;
}
function reviewPayload(h){
  const c=simCase(h.caseId);
  return {runId:h.runId,caseId:h.caseId,title:h.title,date:simDate(h.day),mode:h.mode,familiarity:h.familiarity,
    briefing:c?.briefing||'',goals:c?.reflection||'',gameplay:h.score,confidence:h.confidence,
    intervention:h.intervention,response:h.response,evidence:h.evidence.map(e=>({name:e.name,text:e.text,cited:e.cited})),
    abilities:h.abilities,reflection:h.reflection,actions:h.actions||[],gameFeedback:h.feedback,outcome:h.outcome};
}
// Non-secret content checksum for matching feedback to the exact exported report. Not authentication.
function reviewFingerprint(h){
  const raw=JSON.stringify(reviewPayload(h));let hash=2166136261;
  for(let i=0;i<raw.length;i++){hash^=raw.charCodeAt(i);hash=Math.imul(hash,16777619)}
  return (hash>>>0).toString(16).padStart(8,'0');
}
function reviewPacket(h){
  return {format:'zephyr-examiner-request-v1',fingerprint:reviewFingerprint(h),case:reviewPayload(h),rubric:{
    scale:'0 absent or fundamentally wrong; 1 very weak; 2 limited; 3 adequate; 4 strong; 5 excellent. Judge reasoning relative to revealed evidence and the scenario. Do not penalize spelling or require specialized knowledge beyond the evidence. Avoid revealing uncollected clues or an optimal route.',
    criteria:examinerCriteria.map(([id,label])=>({id,label,max:5})),
    instructions:'Assess the reflection independently of the gameplay score. Consider alignment with the selected decisions and whether the investigator explicitly revised assumptions; distinguish demonstrated reasoning from inferred intent. Return only a JSON object using the response template. Give a concise evidence-based rationale per criterion and feedback on consistency/adaptability. Do not invent details. Preserve the runId, caseId, and fingerprint exactly.',
    responseTemplate:{format:'zephyr-examiner-review-v1',runId:h.runId,caseId:h.caseId,fingerprint:reviewFingerprint(h),scores:examinerCriteria.map(([id])=>({id,points:0,reason:''})),consistency:'',adaptability:'',strengths:[],improvements:[]}
  }};
}
function downloadJSON(obj,name){
  const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'})),a=make('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportExaminer(h){downloadJSON(reviewPacket(h),'zephyr-review-'+h.caseId+'-'+h.runId+'.json')}
function textWithin(x,max=5000){return typeof x==='string'&&x.length<=max}
function validateReviewShape(input){
  if(!input||input.format!=='zephyr-examiner-review-v1'||!textWithin(input.runId,100)||!textWithin(input.caseId,100)||!textWithin(input.fingerprint,20))throw Error('Not a valid Examiner review file.');
  if(!Array.isArray(input.scores)||input.scores.length!==6)throw Error('The review must contain all six criteria.');
  const ids=new Set();
  for(const x of input.scores){if(!x||!examinerCriteria.some(([id])=>id===x.id)||ids.has(x.id)||!Number.isInteger(x.points)||x.points<0||x.points>5||!textWithin(x.reason)||!x.reason.trim())throw Error('Invalid or missing score/rationale. Each criterion requires an integer from 0 to 5.');ids.add(x.id)}
  if(!textWithin(input.consistency)||!input.consistency.trim()||!textWithin(input.adaptability)||!input.adaptability.trim())throw Error('Consistency and adaptability feedback are required.');
  for(const k of ['strengths','improvements'])if(!Array.isArray(input[k])||input[k].length>12||!input[k].every(x=>textWithin(x,1500)))throw Error('Invalid feedback list.');
  return {format:input.format,runId:input.runId,caseId:input.caseId,fingerprint:input.fingerprint,scores:examinerCriteria.map(([id])=>({...input.scores.find(x=>x.id===id)})).map(({id,points,reason})=>({id,points,reason})),consistency:input.consistency,adaptability:input.adaptability,strengths:input.strengths,improvements:input.improvements};
}
function importExaminer(input){
  const review=validateReviewShape(input),h=allSimHistory().find(x=>x.runId===review.runId);
  if(!h||h.caseId!==review.caseId||reviewFingerprint(h)!==review.fingerprint)throw Error('This review does not match the exact local case report. Restore the originating backup or export the case again.');
  if(h.review)throw Error('This report already has a review. Duplicate import is not allowed.');
  // Apply decay only after validating the import, then grant once per eligible case.
  decay();
  const score=reviewCombined(h,review);h.review={...review,reviewed:day()};const award=reviewAward(h,score);
  h.bonus=(h.bonus||0)+award;s.points+=award;save();render();
  return 'Review imported · '+score.toFixed(1)+'/100 · '+(award?'+'+award+' skill point'+(award===1?'':'s'):'No new skill points');
}
function examinerPanel(h,card){
  const p=make('div',undefined,'exam-panel');
  p.append(make('h4','Written reasoning · Examiner'));
  if(h.review){
    const total=h.review.scores.reduce((n,x)=>n+x.points,0);
    p.append(make('p',total+'/30 · Combined verdict '+reviewCombined(h).toFixed(1)+'/100 · '+examGrade(reviewCombined(h)),'sim-score'));
    h.review.scores.forEach(x=>{const row=make('div',undefined,'exam-criterion');row.append(make('strong',examinerCriteria.find(([id])=>id===x.id)[1]+' · '+x.points+'/5'),make('p',x.reason));p.append(row)});
    p.append(make('h4','Decision consistency'),make('p',h.review.consistency),make('h4','Adaptability'),make('p',h.review.adaptability));
    for(const [key,label] of [['strengths','Strengths'],['improvements','Next improvements']])if(h.review[key].length){const ul=make('ul');h.review[key].forEach(t=>ul.append(make('li',t)));p.append(make('h4',label),ul)}
  }else p.append(make('p','Pending external review. Gameplay is provisional; the written report is not automatically graded.','muted'));
  p.append(simButton('Export for Examiner Review',()=>exportExaminer(h),false,true));card.append(p)
}
function reclassifyLegacy(h,mode){
  if(h.mode!=='legacy'||!['guest','zephyr'].includes(mode)||h.review)return;
  if(!window.confirm('Classify this existing run as '+simModes[mode]+'? Historical skill points remain unchanged.'))return;
  h.mode=mode;h.familiarity='unknown';
  if(mode==='guest'){s.sim.history=s.sim.history.filter(x=>x.runId!==h.runId);s.sim.guestHistory.push(h)}
  save();render();
}
function renderDossier(){
  const root=$('dossier');if(!root)return;
  const runs=s.sim.history.filter(h=>personalMode(h.mode)&&h.review),n=runs.length;
  const blind=runs.filter(h=>h.mode==='blind'&&h.familiarity==='blind').length;
  root.replaceChildren(make('h2','Cognitive Dossier'),make('p','Reviewed personal simulations: '+n+' / 5 before trend summaries · '+blind+' self-reported blind, unassisted run'+(blind===1?'':'s')+'.','muted'));
  const count=make('progress');count.value=Math.min(n,5);count.max=5;root.append(count);
  if(n<5){root.append(make('p','Keep completing and reviewing personal cases. Guest, sandbox and training runs never contribute to this profile. No cognitive conclusions are drawn yet.','muted'));return}
  const bestDistinct=new Set(runs.map(h=>h.caseId)).size;
  root.append(make('p','Observed averages across '+n+' reviewed personal runs and '+bestDistinct+' distinct cases. Replays and familiar attempts can inflate performance; these are descriptive game metrics, not a validated cognitive assessment.','muted'));
  const grid=make('div',undefined,'sim-rubric');
  for(const [id,label] of examinerCriteria){const avg=runs.reduce((sum,h)=>sum+h.review.scores.find(x=>x.id===id).points,0)/n;const row=make('div',undefined,'sim-meter');row.append(make('span',label+' · '+avg.toFixed(1)+'/5'));const bar=make('progress');bar.value=avg;bar.max=5;row.append(bar);grid.append(row)}
  root.append(grid,make('p','Mean combined verdict: '+(runs.reduce((sum,h)=>sum+reviewCombined(h),0)/n).toFixed(1)+'/100','sim-score'));
}
function renderForbidden(){
  const root=$('forbidden');if(!root)return;
  const n=new Set(s.entries.filter(e=>simCount(e.notes)>=150).map(e=>e.day)).size;
  root.replaceChildren(make('h3','The Forbidden Archives'),make('p',n>=5?'Access granted · Legendary division unlocked':'Locked · '+n+'/5 completed daily investigations','sim-score'));
  const bar=make('progress');bar.max=5;bar.value=Math.min(n,5);root.append(bar,make('p',n>=5?'The division is accessible. Legendary scenarios will arrive in a future update; your access is retained.':'Complete five qualifying daily investigations to unlock this division. Simulations and sandbox runs do not count.','muted'));
}
