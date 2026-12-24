(() => {
"use strict";
const E=window.AA_LIVE_ENGINE,app=document.getElementById("app"),status=document.getElementById("status"),cfg=window.AA_LIVE_CONFIG||{};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const enc=encodeURIComponent, QS=new URLSearchParams(location.hash.slice(1));
let room=QS.get("room"),token=QS.get("token"),snap=null,selected=null,usePower=false,note="",timerSeconds=90,offset=0,signature="",polling=false,busy=false,pollId=null,epoch=0;
const validId=s=>typeof s==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
let mode="unconfigured",endpoint="",headers={"Content-Type":"application/json"};
try{
 if(cfg.url&&cfg.key){
  const u=new URL(cfg.url);if(u.protocol!=="https:"||!u.hostname.endsWith(".supabase.co"))throw Error("Use your Supabase HTTPS Project URL.");
  const key=String(cfg.key);
  if(key.startsWith("sb_secret_"))throw Error("Never put a secret key in the website configuration.");
  if(!key.startsWith("sb_publishable_")){
   const role=JSON.parse(atob(key.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).role;
   if(role!=="anon")throw Error("Only a publishable or legacy anon key may be used.");
   headers.Authorization="Bearer "+key;
  }
  headers.apikey=key;endpoint=u.origin+"/rest/v1/rpc/aa_live_rpc";mode="cloud";
 }else if(location.protocol==="http:"){endpoint=location.origin+"/api/live";mode="lan";}
}catch(e){status.textContent="Configuration error: "+e.message;}
if(mode==="lan"){
 // Old Arena pages remain on GitHub; the local server hosts just this multiplayer mode.
 const arena=document.querySelector("header .back"),seal=document.querySelector("header .seal");
 if(arena){arena.href="https://zephyr921.github.io/abyssal-archive/arena.html";arena.target="_blank";arena.rel="noopener noreferrer";}
 if(seal){seal.href="https://zephyr921.github.io/abyssal-archive/";seal.target="_blank";seal.rel="noopener noreferrer";}
}
function err(e){status.textContent=String(e?.message||e);}
async function api(op,data={}){
 if(mode==="unconfigured")throw Error("Live setup is not configured yet. Use the included local server or configure Supabase.");
 let res;
 try{res=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify({p_op:op,p_data:data}),cache:"no-store",referrerPolicy:"no-referrer",signal:typeof AbortSignal.timeout==="function"?AbortSignal.timeout(12000):undefined});}
 catch(e){throw Error("Cannot reach the live server. Check the Wi-Fi or database connection and retry.");}
 let json;try{json=await res.json();}catch{throw Error("The live server is not responding. Check setup instructions.");}
 if(!res.ok)throw Error(json.message||"Live request failed.");
 return json;
}
function panel(title,body,c=""){return '<section class="panel '+c+'">'+(title?'<h2>'+esc(title)+'</h2>':"")+body+"</section>";}
function btn(label,act,c="",disabled=false){return '<button type="button" data-act="'+esc(act)+'" class="'+c+'"'+(disabled?" disabled":"")+'>'+esc(label)+'</button>';}
function linkFor(t){
 const url=mode==="lan"&&snap?.base?snap.base:location.origin+location.pathname;
 return url+"#room="+enc(room)+"&token="+enc(t);
}
function left(){return snap?.deadline?Math.max(0,Math.ceil((Date.parse(snap.deadline)-Date.now()-offset)/1000)):0;}
function timerText(){const sec=left();return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");}
function readyBoth(){return !!(snap?.ready?.i&&snap?.ready?.r);}
function clock(){
 for(const el of document.querySelectorAll("#timer, #timer-compact")){el.textContent=snap?.phase==="open"?timerText():"—";el.parentElement.classList.toggle("urgent",snap?.phase==="open"&&left()<=15);}
 const resolve=document.querySelector('[data-act="resolve"]');if(resolve)resolve.disabled=busy||!(readyBoth()||left()===0);
 const submit=document.querySelector('[data-act="submit"]');if(submit)submit.disabled=busy||!selected||left()===0||!!snap?.own;
 const expired=document.getElementById("deadline-message");if(expired&&snap?.phase==="open"&&left()===0&&!snap?.own)expired.textContent="Time is up. Wait for the teacher to resolve the round.";
}
function setup(){
 document.body.classList.remove("projector");
 const cases=E.scenarios.map((c,i)=>'<article class="card"><label><input type="radio" name="case" value="'+esc(c.id)+'"'+(i===0?" checked":"")+'> <strong>'+esc(c.title)+'</strong></label><p class="muted">'+esc(c.genre)+' · '+esc(c.level)+'</p><p>'+esc(c.brief)+'</p></article>').join("");
 const text=mode==="cloud"?"Cloud connection configured. Enter the teacher creation code from the SQL setup.":mode==="lan"?"Local Wi-Fi mode. Enter the teacher creation code printed in the server terminal.":"Live multiplayer requires one-time setup. Open the included setup guide. For today, launch the local Wi-Fi server; for GitHub Pages, configure Supabase.";
 app.innerHTML=panel("Host a match",'<p>'+esc(text)+'</p><form id="host-form"><div class="grid2">'+cases+'</div><div class="grid2"><label>Investigator team name<input name="i" maxlength="40" placeholder="Investigators"></label><label>Rival team name<input name="r" maxlength="40" placeholder="Rivals"></label></div><div class="grid2"><label>Teacher creation code<input type="password" name="code" required autocomplete="off" maxlength="100" placeholder="Private code"></label><label>Decision timer<select name="seconds"><option value="60">60 seconds</option><option value="90" selected>90 seconds</option><option value="120">120 seconds</option><option value="180">3 minutes</option><option value="240">4 minutes</option></select></label></div><button type="submit"'+(mode==="unconfigured"?" disabled":"")+'>Create room</button></form>','accent')+
 panel("How to play",'<ol><li>Open the public display in a separate projected tab. Show each QR privately to its intended team.</li><li>Each team uses one phone, discusses in English and locks one decision per round before the timer ends. One special ability is available for the match.</li><li>The teacher resolves both simultaneous moves. A new event and the public progress appear; each team receives its own private information.</li><li>After five rounds, reveal the culprit, verdict and complete timeline.</li></ol><p class="muted">Investigators need the correct culprit, at least 4 case strength, one independent clue, and mission progress below 8. Rivals win if mission progress reaches 8 or if investigators accuse wrongly. Correct accusation with an insufficient supporting case is a draw. At most two distinct exclusion clues are available.</p>');
}
function stats(v){
 return '<div class="stats"><div class="stat"><small>ROUND</small><strong>'+v.round+' / 5</strong></div><div class="stat"><small>CASE STRENGTH</small><strong>'+v.strength+' / 10</strong><progress class="case" value="'+v.strength+'" max="10"></progress></div><div class="stat"><small>MISSION PROGRESS</small><strong>'+v.escape+' / 10</strong><progress class="escape" value="'+v.escape+'" max="10"></progress></div><div class="stat timer"><small>DECISION TIME</small><strong id="timer">'+(snap.phase==="open"?timerText():"—")+'</strong></div></div>';
}
function readiness(v){
 return '<div class="ready-list">'+["i","r"].map(r=>'<span class="ready '+(snap.ready[r]||snap.joined[r]&&snap.phase==="lobby"?"yes":"")+'">'+esc(v.names[r])+': '+(snap.phase==="lobby"?(snap.joined[r]?"Connected":"Waiting for QR join"):snap.phase==="open"?(snap.ready[r]?"Decision locked":"Deciding"):"Round ended")+'</span>').join("")+'</div>';
}
function story(v){
 return panel(v.scene.title,'<p class="scene-story">'+esc(v.scene.story)+'</p>'+(v.event?'<div class="story event"><h3>'+esc(v.event.title)+'</h3><p>'+esc(v.event.text)+'</p></div>':"")+(v.publicUpdate?'<div class="story"><h3>What changed</h3><p>'+esc(v.publicUpdate)+'</p></div>':"")+(v.rumor?'<div class="story rumor"><h3>Unconfirmed public claim</h3><p>'+esc(v.rumor)+'</p></div>':"")+'<p class="question"><strong>Discuss:</strong> '+esc(v.scene.question)+'</p>');
}
function timeline(v){
 return panel("Final reveal",'<p class="winner">'+esc(v.outcome.winner)+'</p><p>'+esc(v.outcome.explanation)+'</p><div class="grid2"><article class="card"><span class="kicker">Actual culprit</span><h3>'+esc(v.outcome.actual)+'</h3></article><article class="card"><span class="kicker">Final accusation</span><h3>'+esc(v.outcome.accused)+'</h3></article></div><p class="muted">Discuss the reasoning, not just the result.</p>','accent')+
 panel("Complete timeline",'<div class="timeline">'+v.timeline.map(t=>'<article><p class="eyebrow">ROUND '+t.round+' · '+esc(t.event)+'</p><h3>'+esc(t.scene)+'</h3><div class="moves"><div><span>'+esc(v.names.i)+'</span><strong>'+esc(t.investigator)+'</strong>'+(t.iPower?'<p class="good">Special ability used</p>':"")+'</div><div><span>'+esc(v.names.r)+'</span><strong>'+esc(t.rival)+'</strong>'+(t.rPower?'<p class="good">Special ability used</p>':"")+'</div></div><p>'+esc(t.publicUpdate)+'</p>'+(t.countered?'<p class="good">Counter successful</p>':"")+t.clues.map(c=>'<div class="clue"><strong>'+esc(c.title)+'</strong><p>'+esc(c.body)+'</p><small>'+esc(c.source)+'</small></div>').join("")+(t.rumor?'<p class="red">Unconfirmed rumor: '+esc(t.rumor)+'</p>':"")+(t.teacherNote?'<p><strong>Teacher note:</strong> '+esc(t.teacherNote)+'</p>':"")+'</article>').join("")+'</div>');
}
function invites(v){
 return panel("Private invitations",'<p class="muted">Show each QR to its team only. Do not project this dashboard. The links grant access to the matching role.</p><div class="grid2">'+["i","r"].map(r=>'<article class="card invite"><h3 class="'+(r==="i"?"blue":"red")+'">'+esc(v.names[r])+'</h3><canvas data-qr="'+r+'" aria-label="QR code for '+esc(v.names[r])+'"></canvas><div class="toolbar"><button type="button" data-act="copy-'+r+'" class="secondary">Copy join link</button><a class="button secondary" href="'+esc(linkFor(snap.invites[r]))+'" target="_blank" rel="noopener noreferrer">Open team tab</a></div><p class="url">'+esc(linkFor(snap.invites[r]))+'</p></article>').join("")+'</div><p class="muted">One decision per team. Links may be reopened to resume, but share only with the intended team.</p>');
}
function drawQR(){
 document.querySelectorAll("[data-qr]").forEach(canvas=>{try{
  const matrix=window.AA_QR(linkFor(snap.invites[canvas.dataset.qr])),n=matrix.length,scale=Math.max(3,Math.floor(280/(n+8))),width=(n+8)*scale;
  canvas.width=canvas.height=width;const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,width,width);ctx.fillStyle="#000";
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(matrix[y][x])ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale);
 }catch(e){canvas.replaceWith(document.createTextNode("QR unavailable. Use the join link below."));}});
}
function host(v){
 const s=snap.host,phase=snap.phase;
 const toolbar='<div class="statusline"><div><span class="tag">TEACHER DASHBOARD</span> <span class="tag">'+esc(mode==="cloud"?"CLOUD ROOM":"LOCAL WI-FI ROOM")+'</span></div><a class="button secondary" href="'+esc(linkFor(snap.invites.public))+'" target="_blank" rel="noopener noreferrer">Open projector view</a></div>';
 let controls="";
 if(phase==="lobby"||phase==="review"){
 controls='<div class="grid2"><label>Decision timer<select id="timer-seconds">'+[60,90,120,180,240].map(n=>'<option value="'+n+'"'+(n===timerSeconds?" selected":"")+'>'+n+' seconds</option>').join("")+'</select></label><div><p class="muted">'+(phase==="lobby"?"Wait for both teams to connect, then start the first round.":"Discuss the outcome publicly before opening the next round.")+'</p>'+btn(phase==="lobby"?"Start round 1":"Open round "+(s.round+1),"open")+'</div></div>';
 }else if(phase==="open"){
 controls='<p class="muted">Resolve when both teams commit, or when the timer expires. A missing decision counts as a pass.</p><label>Teacher note for the timeline (optional)<textarea id="teacher-note" maxlength="1000" rows="2" placeholder="Record interesting English discussion or decisions.">'+esc(note)+'</textarea></label>'+btn("Resolve simultaneous decisions","resolve","",!(readyBoth()||left()===0));
 }else controls=btn("Export full match JSON","export");
 const secret=s.phase==="finished"?"":'<details><summary>Teacher-only game information</summary><p class="secret">Actual faction: '+esc(E.scenarios.find(c=>c.id===s.caseId).suspects[s.culprit])+'</p><p>Investigator decision: '+esc(snap.submissions.i?E.roundOptions(s,"i").find(a=>a.id===snap.submissions.i.id)?.label||snap.submissions.i.id:"Not committed")+'</p><p>Rival decision: '+esc(snap.submissions.r?E.roundOptions(s,"r").find(a=>a.id===snap.submissions.r.id)?.label||snap.submissions.r.id:"Not committed")+'</p></details>';
 const qr=phase==="lobby"?invites(v):'<details class="panel"><summary>Reconnect teams / view private invitations</summary>'+invites(v)+'</details>';
 app.innerHTML=toolbar+'<h2>'+esc(v.title)+'</h2>'+stats(v)+readiness(v)+panel("Match controls",controls)+
 (phase==="finished"?timeline(v):story(v)+panel("Moderator information",secret))+(phase==="finished"?"":qr)+panel("",btn("Close room","close","danger")+' <small class="muted">Closes all invitations. Export before closing.</small>');
 drawQR();
}
function team(v){
 const r=snap.role,phase=snap.phase;
 let content=(phase==="open"?'<div class="live-strip"><strong>ROUND '+v.round+' / 5</strong><span id="timer-compact">'+timerText()+'</span><span>'+ (snap.own?"LOCKED":"CHOOSE ONE")+'</span></div>':"")+'<div class="statusline"><span class="tag '+(r==="i"?"blue":"red")+'">PRIVATE · '+esc(v.names[r])+'</span><span class="tag">ROUND '+v.round+'</span></div><h2>'+esc(v.title)+'</h2>'+stats(v)+readiness(v);
 if(phase==="finished"){app.innerHTML=content+timeline(v);return;}
 content+=panel("Your assignment",'<p>'+esc(v.objective)+'</p>'+(v.secret?'<p class="secret">'+esc(v.secret)+'</p>':""));
 let dossier="";
 if(r==="i"){
  dossier='<div id="private-evidence">'+panel("Suspects & private evidence",'<div class="grid3">'+v.suspects.map(s=>'<article class="card"><strong>'+esc(s.label)+'</strong><p class="muted">'+esc(s.trait)+'</p></article>').join("")+'</div>'+(v.clues.length?v.clues.map(c=>'<article class="clue"><strong>'+esc(c.title)+'</strong><p>'+esc(c.body)+'</p><small>'+esc(c.source)+' · Round '+c.round+'</small></article>').join(""):'<p class="muted">No independent clues yet.</p>'))+'</div>';
  if(phase==="open")content+='<p><button type="button" class="secondary" data-act="evidence-jump">Review your private evidence ('+v.clues.length+'/2)</button></p>';
 }
 content+=story(v);
 if(phase==="open"){
  if(snap.own){const option=v.options.find(o=>o.id===snap.own.id);content+=panel("Decision locked",'<p class="committed">'+esc(option?.label||"Decision submitted")+(snap.own.power?" + special ability":"")+'</p><p>Wait for the other team and discuss your reasoning in English.</p>');}
  else content+=panel("Choose one action",'<p id="deadline-message" class="muted">'+(left()===0?"Time is up. Wait for the teacher to resolve the round.":"Discuss as a team. Once committed, a decision cannot be changed.")+'</p><div class="options">'+v.options.map(o=>'<button type="button" class="option '+(selected===o.id?"selected":"")+'" data-act="choose:'+esc(o.id)+'"'+(left()===0?" disabled":"")+'><strong>'+esc(o.label)+'</strong><small>'+esc(o.desc)+'</small></button>').join("")+'</div>'+(v.powerAvailable?'<label class="power"><input type="checkbox" id="use-power"'+(usePower?" checked":"")+'> Use one-time ability: '+esc(v.powerLabel)+'</label>':'<p class="muted">One-time ability already spent.</p>')+btn("Lock team decision","submit","",!selected||left()===0),'accent');
 }else if(phase==="review")content+=panel("Your round result",'<div class="committed">'+esc(v.feedback)+'</div><p class="muted">Discuss the public outcome while the teacher prepares the next event.</p>');
 else content+=panel("Ready to play",'<p class="committed">Connected. Waiting for the teacher to start.</p><p>Read your assignment and agree on a strategy.</p>');
 app.innerHTML=content+dossier;
}
function projector(v){
 document.body.classList.add("projector");
 app.innerHTML='<p class="eyebrow">PUBLIC DISPLAY · NO PRIVATE INFORMATION</p><h2>'+esc(v.title)+'</h2>'+stats(v)+readiness(v)+(snap.phase==="finished"?timeline(v):story(v))+(snap.phase==="lobby"?panel("Get ready",'<p class="scene-story">Join your team using the private QR invitation from your teacher.</p>'):"");
}
function render(){
 if(!snap){setup();return;}
 document.body.classList.toggle("projector",snap.role==="public");
 if(snap.role==="host")host(snap.view);else if(snap.role==="public")projector(snap.view);else team(snap.view);clock();
}
async function refresh(force=false){
 if(!validId(room)||!validId(token)||polling&&!force)return;
 if(!force&&busy)return;
 const ticket=++epoch;polling=true;
 try{
  const data=await api("read",{room,token});
  if(ticket!==epoch)return;
  const serverTime=Date.parse(data.server_now);if(Number.isFinite(serverTime))offset=serverTime-Date.now();
  const key=JSON.stringify({...data,server_now:null});
  if(!snap||snap.round!==data.round||snap.phase!==data.phase){selected=null;usePower=false;if(data.phase!=="open")note="";}
  snap=data;status.textContent="";
  if(force||signature!==key){signature=key;render();}
  else clock();
 }catch(e){if(ticket===epoch)err(e);}finally{if(ticket===epoch)polling=false;}
}
async function command(op,payload){
 if(busy)return;busy=true;epoch++;polling=false;status.textContent="";
 try{
  await api(op,{room,token,...payload});
  if(op==="close"){history.replaceState(null,"",location.pathname);room=token=null;snap=null;signature="";clearInterval(pollId);setup();return;}
  await refresh(true);
 }catch(e){err(e);await refresh(true);err(e);}finally{busy=false;clock();}
}
function startPolling(){clearInterval(pollId);refresh(true);pollId=setInterval(()=>refresh(),1800);}
function download(){
 if(snap?.role!=="host"||snap.phase!=="finished")return;
 const s=snap.host,blob=new Blob([JSON.stringify({format:"abyssal-pursuit-live-06",caseTitle:snap.view.title,...s},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="pursuit-live-"+s.caseId+"-"+new Date().toISOString().slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
app.addEventListener("input",e=>{if(e.target.id==="teacher-note")note=e.target.value;});
app.addEventListener("change",e=>{if(e.target.id==="use-power")usePower=e.target.checked;if(e.target.id==="timer-seconds")timerSeconds=Number(e.target.value);});
app.addEventListener("submit",async e=>{
 e.preventDefault();if(e.target.id!=="host-form"||busy)return;
 const f=new FormData(e.target);busy=true;
 const submit=e.target.querySelector('button[type=submit]');submit.disabled=true;submit.textContent="Creating room…";
 try{
  timerSeconds=Number(f.get("seconds"));
  const state=E.newGame(f.get("case"),{i:f.get("i"),r:f.get("r")});
  const result=await api("create",{code:f.get("code"),packet:E.packet(state)});
  room=result.room;token=result.token;history.replaceState(null,"",location.pathname+"#room="+enc(room)+"&token="+enc(token));snap=null;signature="";busy=false;startPolling();
 }catch(e){err(e);submit.disabled=false;submit.textContent="Create room";}finally{busy=false;}
});
app.addEventListener("click",async e=>{
 const b=e.target.closest("[data-act]");if(!b||b.disabled||busy)return;
 const act=b.dataset.act;
 if(act==="evidence-jump"){e.preventDefault();document.getElementById("private-evidence")?.scrollIntoView({behavior:"smooth"});return;}
 if(act.startsWith("choose:")&&["i","r"].includes(snap?.role)&&snap.phase==="open"&&!snap.own&&left()>0){selected=act.slice(7);render();}
 else if(act==="submit"&&selected&&!snap.own&&left()>0){
  const label=snap.view.options.find(o=>o.id===selected)?.label;if(!confirm("Lock this choice for your team?\n"+label+(usePower?" + special ability":"")))return;
  await command("submit",{round:snap.round,id:selected,power:usePower});
 }else if(act==="open"&&snap?.role==="host"){
  if(snap.phase==="lobby"&&!snap.joined.i&&!snap.joined.r&&!confirm("Neither team has connected. Start anyway?"))return;
  if(snap.phase==="lobby"&&snap.joined.i!==snap.joined.r&&!confirm("One team has not connected. Start anyway?"))return;
  await command("open",{packet:E.packet(E.openNext(snap.host)),seconds:timerSeconds});
 }else if(act==="resolve"&&snap?.role==="host"){
  await command("resolve",{expected:snap.submissions,packet:E.packet(E.resolve(snap.host,snap.submissions,note))});
 }else if(act.startsWith("copy-")&&snap?.role==="host"){
  const r=act.slice(5);
  const url=linkFor(snap.invites[r]);
  try{await navigator.clipboard.writeText(url);b.textContent="Copied";}catch{prompt("Copy this private join link:",url);}
 }else if(act==="export")download();
 else if(act==="close"&&snap?.role==="host"&&confirm("Close this room for all teams? Export the match first if you need the result."))await command("close",{});
});
setInterval(clock,250);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&room&&token)refresh();});
if(validId(room)&&validId(token)){app.innerHTML=panel("Connecting to the live room",'<p>Waiting for the server…</p><a href="live.html">Return to room setup</a>');startPolling();}
else{if(room||token)status.textContent="Invalid invitation. Ask the teacher for a new QR code.";setup();}
})();
