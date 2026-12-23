(() => {
"use strict";
const cases=window.PURSUIT_CASES, root=document.getElementById("pursuit-root"), notice=document.getElementById("notice");
const KEY="abyssal-pursuit-052-v1", MAX_ROUNDS=5, GOAL=8;
const dims=["group","place","method"], dimName={group:"Responsible group",place:"Object location",method:"Cover story"}, listKey={group:"groups",place:"places",method:"methods"};
let state=null, open=false, category=null, chosenCase=cases[0].id, storageOK=true;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const C=()=>cases.find(c=>c.id===state.caseId);
const role=()=>state.phase==="saboteur"?"saboteur":"investigator";
const who=r=>r==="saboteur"?state.teams.saboteur:state.teams.investigator;
const flat=()=>C().sources.flatMap(s=>s.clues.map(([id,label,dim,body])=>({id,label,dim,body,source:s.id,sourceTitle:s.title})));
const truth=d=>C()[listKey[d]][state.truth[d]];
const template=t=>t.replace(/\{(group|place|method)\}/g,(_,d)=>truth(d));
const rand=n=>Math.floor(Math.random()*n);
const count=(kind)=>state.timeline.filter(x=>x.kind===kind).length;
const inRound=kind=>state.timeline.some(x=>x.round===state.round&&x.kind===kind);
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}notice.textContent=storageOK?"":"Local saving is unavailable. Keep this tab open until you export your result.";}
function restore(){try{const raw=localStorage.getItem(KEY);if(raw){const s=JSON.parse(raw);if(s?.version===1&&cases.some(c=>c.id===s.caseId)&&["saboteur","investigator","public","verdict","reveal","finished"].includes(s.phase)&&Array.isArray(s.timeline)&&Array.isArray(s.evidence)&&Array.isArray(s.plants)&&s.teams&&s.truth&&s.round>=1&&s.round<=5)state=s;}}catch{storageOK=false;}}
function record(actor,kind,title,detail,change=""){state.timeline.push({round:state.round,actor,kind,title,detail,change,escape:state.escape});}
function start(caseId,investigator,saboteur){
 state={version:1,caseId,teams:{investigator:investigator||"Investigators",saboteur:saboteur||"Saboteurs"},truth:{group:rand(3),place:rand(3),method:rand(3)},round:1,phase:"saboteur",credits:3,escape:0,blocked:[],plants:[],evidence:[],rumors:[],timeline:[],verdict:null,created:new Date().toISOString()};
 record("moderator","start","Case opened","The hidden case was randomized; both teams received their objectives.");lock();
}
function lock(){open=false;category=null;save();render(true);}
function changePhase(phase){state.phase=phase;state.credits=(phase==="investigator"||phase==="saboteur")?3:0;lock();}
function action(id){if(!open||!["investigator","saboteur"].includes(state.phase))return;
 const options=actions().flatMap(g=>g.options), a=options.find(x=>x.id===id);
 if(!a||a.cost>state.credits||a.disabled)return;
 state.credits-=a.cost;
 a.run();save();render(false);
}
function evidence(id){return state.evidence.find(e=>e.id===id);}
function authentic(clue,verified=false){
 let e=evidence(clue.id);
 if(!e){e={id:clue.id,title:clue.label,source:clue.source,sourceTitle:clue.sourceTitle,dimension:clue.dim,body:template(clue.body),verified,kind:"authentic"};state.evidence.push(e);}
 else if(verified)e.verified=true;
 return e;
}
function activePlant(id){return state.plants.find(p=>p.target===id&&!p.seen);}
function available(dim){return flat().filter(c=>c.dim===dim&&!evidence(c.id)&&!state.plants.some(p=>p.target===c.id));}
function collect(clue){
 const p=activePlant(clue.id);
 if(p){p.seen=true;state.evidence.push({id:p.id,title:"Unconfirmed lead · "+clue.label,source:clue.source,sourceTitle:clue.sourceTitle,dimension:clue.dim,body:p.body,verified:false,kind:"decoy",target:clue.id});record("investigator","collect-decoy",clue.label,"A planted lead was encountered: "+p.body,"1 credit; authentic clue still available through verification.");}
 else{const e=authentic(clue);record("investigator","collect",clue.label,e.body,"1 credit; clue added (not yet verified).");}
}
function verify(e){
 if(e.kind==="decoy"){e.verified=true;e.refuted=true;const found=authentic(flat().find(c=>c.id===e.target),true);record("investigator","verify-decoy","Refute planted lead",e.body+" → Verified correction: "+found.body,"1 credit; decoy exposed and genuine clue verified.");}
 else{e.verified=true;record("investigator","verify","Verify "+e.title,e.body,"1 credit; source authenticated.");}
}
function advance(amount,label,cost,kind,trace){
 const old=state.escape;state.escape=Math.min(10,old+amount);let detail="Escape progress advanced from "+old+" to "+state.escape+".";
 if(trace){const c=flat().find(x=>!evidence(x.id));if(c){const e=authentic(c);detail+=" An authentic trace was exposed: "+e.body;}}
 record("saboteur",kind,label,detail,cost+" credit"+(cost===1?"":"s")+"; "+(state.escape-old)+" escape progress.");
}
function actions(){
 if(state.phase==="investigator"){
  const sourceGroups=C().sources.map(s=>({id:s.id,title:s.title,desc:s.desc,options:s.clues.map(([id,label])=>{
   const cl=flat().find(x=>x.id===id), held=evidence(id), intercepted=state.plants.some(p=>p.target===id&&p.seen&&!p.refuted);
   return {id:"collect-"+id,label,desc:held?"Already collected.":intercepted?"A disputed lead is in your dossier. Verify it to recover this source.":state.blocked.includes(s.id)?"This channel is unavailable this round.":"Inspect one source. The result may need verification.",cost:1,disabled:!!held||intercepted||state.blocked.includes(s.id),run:()=>collect(cl)};
  })}));
  const ver=state.evidence.filter(e=>!e.verified).map(e=>({id:"verify-"+e.id,label:"Verify: "+e.title,desc:"Authenticate this source or expose a false lead.",cost:1,run:()=>{verify(e);const p=state.plants.find(p=>p.id===e.id);if(p)p.refuted=true;}}));
  const guards=[
   {id:"hold",label:C().guardLabels[0],desc:"Reduce escape progress by 1. Once per round (shared with other containment choices).",cost:1,amount:1},
   {id:"review",label:C().guardLabels[1],desc:"Reduce escape progress by 2. Costs more, but may stop a strong escape attempt.",cost:2,amount:2},
   {id:"secure",label:C().guardLabels[2],desc:"Reduce escape progress by 1 and open one blocked source channel this round.",cost:2,amount:1,unblock:true}
  ].map(g=>({...g,disabled:inRound("contain")||(!state.escape&&(!g.unblock||!state.blocked.length)),run:()=>{const old=state.escape;state.escape=Math.max(0,old-g.amount);const reopened=g.unblock?state.blocked.shift():null;record("investigator","contain",g.label,"Escape progress reduced from "+old+" to "+state.escape+(reopened?". Reopened "+reopened+" channel.":"."),g.cost+" credit(s).");}}));
  return [...sourceGroups,{id:"verify",title:"Verify evidence",desc:"Assess the credibility of collected leads.",options:ver},{id:"contain",title:"Contain the escape",desc:"Trade investigation time for containment.",options:guards}];
 }
 const distort=dims.map((d,i)=>({id:"plant-"+d,label:["Mislead about the responsible group","Mislead about the location","Mislead about the cover story"][i],desc:"Plant one false lead in an unexamined source. Only 3 total per match; maximum 1 per round.",cost:1,disabled:count("plant")>=3||inRound("plant")||!available(d).length,run:()=>{
  const targets=available(d), cl=targets[rand(targets.length)], wrong=(state.truth[d]+1+rand(2))%3, body=["An unconfirmed account blames ","An unconfirmed account locates the object in ","An unconfirmed account describes the cover story as "][i]+C()[listKey[d]][wrong]+".";
  const p={id:"decoy-"+state.plants.length,target:cl.id,body,seen:false,refuted:false};state.plants.push(p);record("saboteur","plant","Plant a false "+d+" lead",body+" Target: "+cl.label+".","1 credit; the investigators can verify the source.");
 }}));
 const disrupt=C().sources.map((s,i)=>({id:"delay-"+s.id,label:"Delay "+s.title.toLowerCase(),desc:"Make this entire source channel unavailable to investigators this round. Once per round; 3 total per match.",cost:1,disabled:inRound("delay")||count("delay")>=3,run:()=>{state.blocked.push(s.id);record("saboteur","delay","Delay "+s.title,C().flavor[i],"1 credit; channel closed for this round.");}}));
 const advances=[
 {id:"quiet",label:C().advanceLabels[0],desc:"+1 escape. No authentic trace exposed.",cost:1,amount:1,trace:false},
 {id:"risk",label:C().advanceLabels[1],desc:"+2 escape, but an uncollected genuine clue may be exposed automatically.",cost:1,amount:2,trace:true},
 {id:"push",label:C().advanceLabels[2],desc:"+3 escape; exposes a genuine clue. Limited to two uses per match.",cost:2,amount:3,trace:true}
 ].map(a=>({...a,disabled:inRound("advance")||state.escape>=10||(a.id==="push"&&count("push-used")>=2),run:()=>{advance(a.amount,a.label,a.cost,"advance",a.trace);if(a.id==="push")record("saboteur","push-used","High-risk escape used","One of the two high-risk actions was spent.");}}));
 const narrative=dims.map((d,i)=>({id:"rumor-"+d,label:["Spread a group rumor","Spread a location rumor","Spread a cover-story rumor"][i],desc:"Place a false public claim on the next discussion board. Once per round; it is explicitly unconfirmed.",cost:1,disabled:inRound("rumor"),run:()=>{
  const wrong=(state.truth[d]+1+rand(2))%3;
  const body=C().rumor[i]+" Claim: "+C()[listKey[d]][wrong]+".";
  state.rumors.push({round:state.round,text:body});record("saboteur","rumor","Spread a public rumor",body,"1 credit; other team can challenge this claim during discussion.");
 }}));
 return [{id:"distort",title:"Plant a false lead",desc:"Mislead the other team without changing the truth.",options:distort},{id:"disrupt",title:"Disrupt a source",desc:"Delay an entire branch of the investigation.",options:disrupt},{id:"advance",title:"Advance the escape",desc:"Choose one escape action per round, with different levels of risk.",options:advances},{id:"narrative",title:"Shape the public story",desc:"Create a claim to defend in the discussion.",options:narrative}];
}
function turnEnd(){
 if(!open||!["saboteur","investigator"].includes(state.phase))return;
 record(role(),"end",who(role())+" ended their turn",state.credits+" unused action credit(s).");
 if(state.phase==="saboteur")changePhase("investigator");else changePhase("public");
}
function discussionEnd(){if(state.phase!=="public")return;const note=document.getElementById("discussion-note")?.value.trim();
 record("moderator","discussion","Public discussion",note||"Discussion completed; no teacher note.");
 if(state.round===MAX_ROUNDS)changePhase("verdict");else{state.round++;state.blocked=[];changePhase("saboteur");}}
function submitVerdict(){
 if(!open||state.phase!=="verdict")return;
 const form=document.getElementById("verdict-form"), vals=new FormData(form);
 const guess=Object.fromEntries(dims.map(d=>[d,Number(vals.get(d))]));
 if(dims.some(d=>vals.get(d)===null||vals.get(d)===""||!Number.isInteger(guess[d])||guess[d]<0||guess[d]>2)){alert("Select a conclusion for every category.");return;}
 const cited=vals.getAll("cite"), text=String(vals.get("reason")||"").trim();
 const valid=state.evidence.filter(e=>cited.includes(e.id)&&e.kind==="authentic"&&e.verified);
 const distinct=new Set(valid.map(e=>e.dimension));
 const correct=dims.filter(d=>guess[d]===state.truth[d]).length;
 const solved=correct===3&&distinct.size>=2, escaped=state.escape>=GOAL;
 const outcome=solved?(escaped?"Saboteurs win · truth uncovered, escape achieved":"Investigators win · case solved and escape stopped"):(escaped?"Saboteurs win · escape achieved":"Draw · escape stopped, case unresolved");
 state.verdict={guess,cited,reason:text,correct,confirmedDimensions:[...distinct],solved,escaped,outcome};
 record("investigator","verdict","Final accusation submitted",dims.map(d=>dimName[d]+": "+C()[listKey[d]][guess[d]]).join(" · ")+". "+correct+"/3 correct; "+distinct.size+" distinct verified evidence categories. "+(text?"Reasoning: "+text:""),"Escape: "+state.escape+"/10.");
 changePhase("reveal");
}
function button(label,act,cls="",disabled=false){return '<button type="button" data-act="'+esc(act)+'" class="'+cls+'"'+(disabled?" disabled":"")+'>'+esc(label)+'</button>';}
function section(title,body,cls=""){return '<section class="'+cls+'"><h2>'+esc(title)+'</h2>'+body+'</section>';}
function setup(){
 return section("Choose a scenario",'<div class="case-grid">'+cases.map(c=>'<article class="case-select '+(chosenCase===c.id?'selected':'')+'"><p class="eyebrow">'+esc(c.setting)+' · '+esc(c.level)+'</p><h3>'+esc(c.title)+'</h3><p>'+esc(c.brief)+'</p>'+button(chosenCase===c.id?"Selected":"Select case","case:"+c.id,"secondary")+'</article>').join("")+'</div>')+
 section("Set up the teams",'<form id="setup-form"><div class="two"><label>Investigator team name<input name="investigator" maxlength="45" placeholder="Investigators"></label><label>Saboteur team name<input name="saboteur" maxlength="45" placeholder="Saboteurs"></label></div><p class="muted">One teacher-controlled laptop. Do not mirror the screen during private turns. Use nicknames, not personal details.</p><button type="submit">Start the match</button></form>')+
 section("How to play",'<ol><li>Each round, the saboteurs act first, then investigators. Each gets 3 action credits; unused credits expire.</li><li>Choose an action category, then a specific action. Choices have different costs, limits and consequences. Mask the screen and pass the device after each turn.</li><li>Both teams discuss the public prompt in English. Saboteurs may invent fictional alibis, but cannot edit the actual evidence. Never show a private dossier.</li><li>After round five, investigators secretly submit three conclusions and cite at least two authentic verified clues from different categories. The team must also stop escape progress from reaching '+GOAL+'/10.</li><li>Outcome: a solved case with escape stopped wins for investigators; reaching '+GOAL+' escape progress wins for saboteurs even if the truth is uncovered. If neither side meets its goal, the result is a draw. A shared chronological timeline reveals every action after the final decision.</li></ol><p class="muted">All game content is fictional. Privacy is pass-and-play only, not password security. Match data stays in this browser until exported.</p>');
}
function scoreboard(privateRole){
 return '<div class="statusbar"><div><span class="muted">ROUND</span><strong>'+state.round+' / '+MAX_ROUNDS+'</strong></div><div><span class="muted">TEAM</span><strong>'+esc(who(privateRole))+'</strong></div><div><span class="muted">ACTION CREDITS</span><strong>'+state.credits+' / 3</strong></div><div><span class="muted">ESCAPE PROGRESS</span><strong>'+state.escape+' / 10</strong><progress max="10" value="'+state.escape+'"></progress><small>Escape at '+GOAL+'</small></div></div>';
}
function publicBoard(){
 const rs=state.rumors.filter(r=>r.round===state.round);
 return section("Round "+state.round+" · Public discussion",'<p class="muted">Safe to show both teams. No private evidence or actions appear here.</p><div class="callout"><h3>English discussion prompt</h3><p>'+esc(C().publicPrompts[state.round-1])+'</p></div><h3>Public claims</h3>'+(rs.length?rs.map(r=>'<p class="rumor"><strong>Unconfirmed claim:</strong> '+esc(r.text)+'</p>').join(""):'<p>No new public claims this round.</p>')+'<p class="muted">Suggested: give both sides 60–90 seconds to ask and answer questions. Reasons matter more than guessing.</p><label>Teacher discussion note (optional)<textarea id="discussion-note" maxlength="1200" rows="3" placeholder="Record a question, claim or contradiction for the final timeline."></textarea></label>'+button(state.round===MAX_ROUNDS?"Prepare private final verdict":"Next round","discuss-end")+'<p class="muted">Turn away from the shared screen before advancing.</p>');
}
function shield(){
 let next=state.phase==="saboteur"?who("saboteur"):state.phase==="investigator"||state.phase==="verdict"?who("investigator"):"Both teams";
 return section(state.phase==="reveal"?"Ready for the final reveal":"Private handoff",'<div class="shield"><div class="lock-symbol" aria-hidden="true">'+(state.phase==="reveal"?"◇":"▣")+'</div><p class="eyebrow">'+esc(C().title)+' · ROUND '+state.round+'</p><h3>'+esc(next)+'</h3><p>'+(state.phase==="reveal"?"The verdict is locked. Invite both teams to watch the complete reveal.":"Hide or disconnect the projector. Only the named team should be able to see the laptop before continuing.")+'</p>'+button(state.phase==="reveal"?"Reveal outcome and timeline":"Show private "+(state.phase==="verdict"?"verdict":"team screen"),"unlock")+'</div>','shield-panel');
}
function dossier(){
 if(!state.evidence.length)return '<p class="muted">No evidence collected yet. Review a source to begin.</p>';
 return '<div class="dossier">'+state.evidence.map(e=>'<article class="clue '+(e.refuted?"refuted":e.verified?"verified":"")+'"><div class="clue-top"><strong>'+esc(e.title)+'</strong><span class="tag">'+(e.refuted?"Refuted":e.verified?"Verified":"Unconfirmed")+'</span></div><p>'+esc(e.body)+'</p><small class="muted">'+esc(e.sourceTitle)+'</small></article>').join("")+'</div>';
}
function privateTurn(){
 const r=role(), groups=actions(), g=groups.find(g=>g.id===category), last=[...state.timeline].reverse().find(x=>x.actor===r&&x.round===state.round&&!["end","push-used"].includes(x.kind));
 const own=r==="saboteur"?
 section("Your secret plan",'<div class="truth-grid">'+dims.map(d=>'<div><small>'+dimName[d]+'</small><strong>'+esc(truth(d))+'</strong></div>').join("")+'</div><p>Reach at least '+GOAL+'/10 escape progress by the end of round five. Protect the secret plan. Your opponents can verify all genuine evidence.</p><p class="muted">False leads used: '+count("plant")+'/3 · Delays: '+count("delay")+'/3 · High-risk escape actions: '+count("push-used")+'/2</p>'):
 section("Your evidence dossier",'<p class="muted">Collect authentic evidence and verify it. Unconfirmed leads can be wrong. Cite two verified clues from different categories for a valid solution.</p>'+dossier());
 const options=g?'<div class="action-detail"><div class="section-head"><div><h3>'+esc(g.title)+'</h3><p class="muted">'+esc(g.desc)+'</p></div>'+button("All action categories","categories","secondary")+'</div>'+(g.options.length?g.options.map(a=>'<button type="button" data-act="action:'+esc(a.id)+'" class="action-option"'+(a.disabled||a.cost>state.credits?' disabled':'')+'><span><strong>'+esc(a.label)+'</strong><small>'+esc(a.desc)+'</small></span><span class="cost">'+a.cost+' credit'+(a.cost===1?'':'s')+'</span></button>').join(""):'<p class="muted">No options currently available. Collect more leads first.</p>')+'</div>':'<div class="action-grid">'+groups.map(x=>'<button type="button" class="category" data-act="category:'+esc(x.id)+'"><strong>'+esc(x.title)+'</strong><small>'+esc(x.desc)+'</small><span>'+x.options.filter(a=>!a.disabled&&a.cost<=state.credits).length+' available / '+x.options.length+' options →</span></button>').join("")+'</div>';
 const history=state.timeline.filter(x=>x.actor===r&&!["end","push-used"].includes(x.kind));
 const historyPanel=history.length?'<details class="own-history"><summary>Review your team’s previous actions ('+history.length+')</summary>'+history.map(x=>'<article><strong>Round '+x.round+' · '+esc(x.title)+'</strong><p>'+esc(x.detail)+'</p></article>').join("")+'</details>':'';
 return '<div class="private-label">PRIVATE · '+esc(C().roles[r])+' only '+button("Hide screen","hide","secondary")+'</div>'+scoreboard(r)+own+section("Choose your action",state.credits?options:'<p>All action credits spent. End your turn when your team is ready.</p>')+(last?'<div class="callout"><strong>Last action: '+esc(last.title)+'</strong><p>'+esc(last.detail)+'</p><small>'+esc(last.change)+'</small></div>':'')+historyPanel+'<div class="bottom-actions">'+button(state.credits?"End turn · "+state.credits+" unused credits":"End turn","end-turn")+'</div>';
}
function verdictScreen(){
 return '<div class="private-label">PRIVATE · '+esc(who("investigator"))+' only '+button("Hide screen","hide","secondary")+'</div>'+section("Final verdict",'<p>No more action credits. Give your team’s final conclusions; at least two verified, authentic clues from different categories must support them.</p><form id="verdict-form">'+dims.map(d=>'<label>'+dimName[d]+'<select name="'+d+'" required><option value="">Choose…</option>'+C()[listKey[d]].map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join("")+'</select></label>').join("")+'<fieldset><legend>Evidence citations</legend>'+(state.evidence.length?state.evidence.map(e=>'<label class="cite"><input type="checkbox" name="cite" value="'+esc(e.id)+'"'+(!e.verified||e.refuted?' disabled':'')+'><span><strong>'+esc(e.title)+'</strong> · '+(e.refuted?"refuted":e.verified?"verified":"unconfirmed")+'<small>'+esc(e.body)+'</small></span></label>').join(""):'<p>No clues available to cite.</p>')+'</fieldset><label>Explain your conclusion in English (optional, for teacher feedback)<textarea name="reason" maxlength="2500" rows="5" placeholder="We believe that… because…"></textarea></label><p class="muted">The result uses the three selections, verified citations and escape progress. The written explanation is saved, not automatically language-graded.</p><button type="submit">Lock final verdict</button></form>')+section("Review your evidence",dossier());
}
function finished(){
 const v=state.verdict, citations=state.evidence.filter(e=>v.cited.includes(e.id));
 return section("Final outcome",'<h3 class="winner">'+esc(v.outcome)+'</h3><div class="statusbar"><div><span class="muted">CORRECT CONCLUSIONS</span><strong>'+v.correct+'/3</strong></div><div><span class="muted">VERIFIED CATEGORIES CITED</span><strong>'+v.confirmedDimensions.length+'/2 required</strong></div><div><span class="muted">ESCAPE</span><strong>'+state.escape+'/10</strong><progress value="'+state.escape+'" max="10"></progress></div></div><p>'+esc(who("investigator"))+' vs '+esc(who("saboteur"))+'</p><h3>What really happened</h3><p>'+esc(truth("group"))+' was responsible. The '+esc(C().target)+' was in '+esc(truth("place"))+'. Their cover story was '+esc(truth("method"))+'.</p><div class="truth-grid">'+dims.map(d=>'<div><small>'+dimName[d]+'</small><strong>'+esc(truth(d))+'</strong><p class="'+(v.guess[d]===state.truth[d]?"good":"bad")+'">Your answer: '+esc(C()[listKey[d]][v.guess[d]])+'</p></div>').join("")+'</div><h3>Investigator reasoning</h3><p class="preserve">'+esc(v.reason||"No written explanation submitted.")+'</p><h3>Evidence cited</h3>'+(citations.length?citations.map(e=>'<p class="clue"><strong>'+esc(e.title)+'</strong> · '+esc(e.body)+'</p>').join(""):'<p>No citations submitted.</p>')+'<p class="muted">This is a game outcome, not a measure of intelligence or English proficiency.</p>')+
 section("The complete timeline",'<p>Every committed action from both teams, in order. Compare what the investigators knew with what the saboteurs were doing behind the scenes.</p><div class="timeline">'+Array.from({length:MAX_ROUNDS},(_,i)=>'<div class="round"><h3>Round '+(i+1)+'</h3>'+state.timeline.filter(x=>x.round===i+1).map(x=>'<article class="event '+x.actor+'"><div class="event-meta"><span>'+esc(x.actor==="moderator"?"Moderator":who(x.actor))+'</span><span>Escape '+x.escape+'/10</span></div><strong>'+esc(x.title)+'</strong><p class="preserve">'+esc(x.detail)+'</p>'+(x.change?'<small>'+esc(x.change)+'</small>':'')+'</article>').join("")+'</div>').join("")+'</div>')+
 section("After-action review",'<ul><li>Which decision had the biggest impact, and why?</li><li>Which clue was trustworthy? Which was misleading?</li><li>What would your team do differently next time?</li></ul><div class="bottom-actions">'+button("Export full match JSON","export")+button("Play another match","reset","secondary")+'<a href="arena.html">Return to Arena</a></div>');
}
function render(scroll=false){
 document.getElementById("subtitle").textContent=state?C().title+" · "+C().setting:"Two teams. One truth. Five rounds to uncover it.";
 root.innerHTML=!state?setup():state.phase==="finished"?finished():state.phase==="public"?publicBoard():!open?shield():state.phase==="verdict"?verdictScreen():privateTurn();
 if(state&&state.phase!=="finished")root.insertAdjacentHTML("beforeend",'<div class="utility">'+button("Abandon match","reset","secondary")+'</div>');
 if(scroll)window.scrollTo({top:0,behavior:"instant"});
}
function exportResult(){
 if(state?.phase!=="finished")return;
 const blob=new Blob([JSON.stringify({format:"abyssal-pursuit-052",caseTitle:C().title,...state},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="pursuit-"+state.caseId+"-"+state.created.slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
root.addEventListener("click",e=>{
 const b=e.target.closest("[data-act]");if(!b||b.disabled)return; const a=b.dataset.act;
 if(a.startsWith("case:")&&!state){const inputs=root.querySelector("form");const i=inputs?.elements.investigator.value||"",s=inputs?.elements.saboteur.value||"";chosenCase=a.slice(5);render();root.querySelector("form").elements.investigator.value=i;root.querySelector("form").elements.saboteur.value=s;}
 else if(a==="unlock"&&state){if(state.phase==="reveal"){state.phase="finished";save();render(true);}else if(["saboteur","investigator","verdict"].includes(state.phase)){open=true;category=null;render(true);}}
 else if(a==="hide"&&state)lock();
 else if(a==="categories"&&open){category=null;render();}
 else if(a.startsWith("category:")&&open){category=a.slice(9);render();}
 else if(a.startsWith("action:"))action(a.slice(7));
 else if(a==="end-turn")turnEnd();
 else if(a==="discuss-end")discussionEnd();
 else if(a==="export")exportResult();
 else if(a==="reset"&&state&&confirm(state.phase==="finished"?"Start a new match? Export the old result first if you want to keep it.":"Abandon this match? All current match progress will be lost.")){state=null;open=false;category=null;save();render(true);}
});
root.addEventListener("submit",e=>{e.preventDefault();if(e.target.id==="setup-form"&&!state){const f=new FormData(e.target);start(chosenCase,String(f.get("investigator")||"").trim(),String(f.get("saboteur")||"").trim());}else if(e.target.id==="verdict-form")submitVerdict();});
window.addEventListener("pagehide",()=>{open=false;category=null;});
window.addEventListener("pageshow",e=>{if(e.persisted){open=false;category=null;render();}});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&open&&state&&state.phase!=="finished"){open=false;category=null;render();}});
restore();notice.textContent=storageOK?"":"Local saving is unavailable. Keep this tab open until you export your result.";render();
})();
