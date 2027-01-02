// Backup restore is deliberately replace-only: no automatic merging or silent overwrites.
function validateBackup(value){
  const fail=msg=>{throw Error('Invalid backup: '+msg)};
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const int=(x,min=0,max=1000000)=>Number.isInteger(x)&&x>=min&&x<=max;
  const date=x=>int(x,10000,day()+2);
  const txt=(x,max=100000)=>typeof x==='string'&&x.length<=max;
  const list=(x,fn,max=5000)=>Array.isArray(x)&&x.length<=max&&x.every(fn);
  const uniq=x=>new Set(x).size===x.length;
  const skillKey=x=>typeof x==='string'&&(skills.some(k=>'s:'+k.id===x)||legends.some(l=>'l:'+l.id===x));
  const legacyVersion=value?.version===undefined||value?.version===1;
  if(!obj(value)||(!legacyVersion&&value.version!==2)||!int(value.points)||!int(value.lost)||!date(value.start)||!date(value.processed)||value.processed<value.start-1)fail('invalid version or progression fields.');
  if(!list(value.owned,x=>int(x,0,legacyVersion?5:44),45)||!uniq(value.owned))fail('invalid skill list.');
  if(!legacyVersion&&value.paid!==undefined&&(!obj(value.paid)||!Object.entries(value.paid).every(([k,v])=>/^\d+$/.test(k)&&int(Number(k),0,44)&&int(v,1,6))))fail('invalid skill purchase costs.');
  const safeLinkSet=x=>list(x,y=>Array.isArray(y)&&y.length===2&&txt(y[0],1000)&&txt(y[1],2000)&&/^https?:\/\//i.test(y[1]),100);
  const lessonOK=x=>obj(x)&&['subject','title','brief','task','hint'].every(k=>txt(x[k]))&&safeLinkSet(x.sources)&&(x.video===undefined||safeLinkSet([x.video]))&&(!x.guide||window.AA_ORACLE.validLesson(x));
  if(!list(value.entries,e=>obj(e)&&date(e.day)&&txt(e.notes)&&(!e.title||txt(e.title,1000))&&(!e.lesson||lessonOK(e.lesson))&&(!e.abilities||list(e.abilities,skillKey,50))&&(e.depth===undefined||window.AA_ORACLE.validDepth(e.depth)))||!uniq(value.entries.map(e=>e.day))||value.entries.some((e,i)=>i&&e.day<=value.entries[i-1].day))fail('invalid investigation notes or dates.');
  if(value.uses!==undefined&&(!obj(value.uses)||!Object.entries(value.uses).every(([k,v])=>skillKey(k)&&obj(v)&&date(v.day)&&txt(v.name,1000)&&txt(v.tool))))fail('invalid daily charges.');
  if(value.earnedLegends!==undefined&&(!list(value.earnedLegends,x=>legends.some(l=>l.id===x),3)||!uniq(value.earnedLegends)))fail('invalid legendary ability list.');
  if(value.attempts!==undefined&&(!obj(value.attempts)||!Object.entries(value.attempts).every(([k,v])=>legends.some(l=>l.id===k)&&date(v))))fail('invalid trial records.');
  if(value.draft!=null&&(!obj(value.draft)||!int(value.draft.index)||!txt(value.draft.text)))fail('invalid draft.');
  if(value.oracle!==undefined&&!window.AA_ORACLE.validState(value.oracle))fail('invalid Oracle study state.');
  if(value.sim!=null){
    if(!obj(value.sim)||!Array.isArray(value.sim.history))fail('invalid simulation archive.');
    const scoreOK=x=>obj(x)&&int(x.inquiry,0,20)&&int(x.intervention,0,20)&&int(x.judgment,0,40)&&int(x.citation,0,20)&&x.total===x.inquiry+x.intervention+x.judgment+x.citation;
    const actionOK=x=>obj(x)&&txt(x.type,1000)&&txt(x.id,5000)&&int(x.credits,0,30);
    const historyOK=h=>{
      if(!obj(h)||!simCase(h.caseId)||!txt(h.title,1000)||!date(h.day)||!scoreOK(h.score)||!int(h.bonus,0,2)||!int(h.confidence,0,100)||!txt(h.reflection)||!txt(h.intervention)||!txt(h.response)||!txt(h.outcome)||!list(h.feedback,x=>txt(x),20)||!list(h.abilities,x=>txt(x,1000),50)||!list(h.evidence,e=>obj(e)&&txt(e.name,1000)&&txt(e.text)&&typeof e.cited==='boolean'&&typeof e.supports==='boolean',100))return false;
      if(h.runId!==undefined&&(!txt(h.runId,100)||!h.runId||!Object.hasOwn(simModes,h.mode)||!Object.hasOwn(exposureLabels,h.familiarity)))return false;
      if(h.actions!==undefined&&!list(h.actions,actionOK,500))return false;
      if(h.alias!==undefined&&!txt(h.alias,40))return false;
      if(h.review){try{validateReviewShape(h.review);if(h.review.runId!==h.runId||h.review.caseId!==h.caseId||reviewFingerprint(h)!==h.review.fingerprint)return false}catch{return false}}
      return true
    };
    const histories=[value.sim.history,value.sim.guestHistory||[],value.sim.practiceHistory||[]];
    if(!histories.every(x=>list(x,historyOK)))fail('invalid case logs or examiner reviews.');
    const ids=histories.flat().filter(h=>h.runId).map(h=>h.runId);
    if(!uniq(ids))fail('duplicate simulation identifiers.');
    const r=value.sim.active;
    if(r!=null){
      const c=simCase(r.caseId);
      if(!obj(r)||!c||!['investigate','respond','debrief'].includes(r.stage)||!int(r.credits,0,30)||!date(r.started)||!list(r.evidence,id=>c.evidence.some(e=>e.id===id),100)||!uniq(r.evidence)||!list(r.abilities,id=>c.perks.some(p=>p.key===id),50)||!uniq(r.abilities)||!list(r.citations,id=>r.evidence.includes(id),2)||!uniq(r.citations)||!int(r.confidence,0,100)||!txt(r.reflection))fail('invalid active simulation.');
      if(r.stage!=='investigate'&&!c.interventions.some(o=>o.id===r.intervention))fail('missing intervention.');
      if(r.stage==='debrief'&&!c.responses.some(o=>o.id===r.response&&(!o.requiresSkill||r.abilities.includes(o.requiresSkill))))fail('missing final decision.');
      if(r.runId!==undefined&&(!txt(r.runId,100)||ids.includes(r.runId)||!Object.hasOwn(simModes,r.mode)||r.mode==='legacy'||!Object.hasOwn(exposureLabels,r.familiarity)))fail('invalid active run ID.');
      if(r.actions!==undefined&&!list(r.actions,actionOK,500))fail('invalid active actions.');
      if(r.mode==='sandbox'&&(!obj(r.sandbox)||!int(r.sandbox.points,0,12)||!list(r.sandbox.owned,id=>int(id,0,44),45)||!uniq(r.sandbox.owned)||typeof r.sandbox.all!=='boolean'))fail('invalid sandbox loadout.');
    }
  }
  return value;
}
async function readLocalJSON(file,max=8*1024*1024){
  if(!file||file.size>max)throw Error('Select a valid JSON file no larger than '+Math.round(max/1024/1024)+' MB.');
  try{return JSON.parse(await file.text())}catch{throw Error('This file is not readable JSON.')}
}
function restoreBackupObject(raw){
  validateBackup(raw);
  if(!window.confirm('Restore this backup by replacing all current local progress, investigations, trials and simulations? Export your existing backup first if you want to keep it. This cannot be undone in this app.'))return false;
  // Commit atomically before replacing the live page. Old versions migrate on reload.
  localStorage.setItem(key,JSON.stringify(raw));window.location.reload();return true
}
function bindFileControls(){
  const reviewFile=$('review-file'),reviewStatus=$('review-status'),backupFile=$('backup-file'),backupStatus=$('backup-status');
  $('review-import').onclick=()=>reviewFile.click();
  reviewFile.onchange=async()=>{try{const file=reviewFile.files?.[0];if(file)reviewStatus.textContent=importExaminer(await readLocalJSON(file,2*1024*1024))}catch(e){reviewStatus.textContent=e.message}finally{reviewFile.value=''}};
  $('backup-import').onclick=()=>backupFile.click();
  backupFile.onchange=async()=>{try{const f=backupFile.files?.[0];if(f&&!restoreBackupObject(await readLocalJSON(f)))backupStatus.textContent='Restore canceled. Current progress unchanged.'}catch(e){backupStatus.textContent=e.message}finally{backupFile.value=''}};
}
