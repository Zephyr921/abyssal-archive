(() => {
"use strict";
const E=window.AA_CASE_ENGINE,M=E.M,app=document.getElementById("app"),status=document.getElementById("status"),cfg=window.AA_LIVE_CONFIG||{};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const enc=encodeURIComponent,hash=new URLSearchParams(location.hash.slice(1)),uuid=s=>typeof s==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
let room=hash.get("room"),token=hash.get("token"),snap=null,pollId=null,working=false,actionBusy=false,pending=false,pendingClear=null,signature="",screen="map",target=null,useStairs=true,replayIndex=0,playId=null,localBook={marks:{},notes:""},bookKey="",lastRound=null;
let formDraft={},setup={suspectCount:6,weaponCount:8,rosterStyle:"modern",ap:16,mode:"inperson",manual:false,finishOnSolve:true,code:"",roster:E.draft(6,8),solution:null};
let endpoint="",headers={"Content-Type":"application/json"},configError="";
try{
 const u=new URL(cfg.url),key=String(cfg.key||"");if(u.protocol!=="https:"||!u.hostname.endsWith(".supabase.co")||!key)throw Error("The existing 0.6 live-config.js must contain your Supabase Project URL and publishable key.");
 if(key.startsWith("sb_secret_"))throw Error("Do not use a secret key in the website.");
 if(!key.startsWith("sb_publishable_")){const role=JSON.parse(atob(key.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).role;if(role!=="anon")throw Error("Use a publishable or legacy anon key.");headers.Authorization="Bearer "+key;}
 headers.apikey=key;endpoint=u.origin+"/rest/v1/rpc/aa_case_rpc";
}catch(e){configError=e.message;}
async function api(op,data={}){
 if(!endpoint)throw Error(configError||"Supabase is not configured.");
 let r;try{r=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify({p_op:op,p_data:data}),cache:"no-store",referrerPolicy:"no-referrer",signal:typeof AbortSignal.timeout==="function"?AbortSignal.timeout(18000):undefined});}catch{throw Error("Cannot reach Supabase. Check your internet connection and try again.");}
 let j;try{j=await r.json();}catch{throw Error("The live server returned an unreadable response.");}
 if(!r.ok){if(r.status===404||j.code==="PGRST202")throw Error("The Case Files database function is missing. Run case-files-setup.sql in the same Supabase project first.");throw Error(j.message||"Request failed.");}return j;
}
function error(e){status.textContent=String(e?.message||e);}
function panel(title,body,extra=""){return '<section class="panel '+extra+'">'+(title?'<h2>'+esc(title)+'</h2>':"")+body+'</section>';}
// Icons supplement existing text labels. No action keys, costs or handlers change.
const controlIcons=Object.freeze({
 "tab:map":"▦","tab:dossier":"📁","tab:chat":"💬","move":"➜","search":"🔍","done":"✓",
 "note":"✎","trade":"⇄","redeem":"🔐","accuse":"⚖","hint":"💡",
 "replay-prev":"◀","replay-next":"▶","replay-play":"▶","export":"↓","global-send":"➤","gm-send":"➤"
});
function icon(symbol){return '<span class="cf-icon" aria-hidden="true">'+symbol+'</span>';}
function controlIcon(action,label){
 const symbol=action==="replay-play"&&label==="Pause"?"Ⅱ":controlIcons[action]||(action.startsWith("hint:")?controlIcons.hint:null);
 return symbol?icon(symbol):"";
}
function btn(label,action,cls="",disabled=false,more=""){return '<button type="button" data-act="'+esc(action)+'" class="'+cls+'"'+(disabled?" disabled":"")+more+'>'+controlIcon(action,label)+esc(label)+'</button>';}
function input(name,placeholder="",type="text",max=240){return '<input id="d-'+esc(name)+'" data-draft="'+esc(name)+'" type="'+type+'" maxlength="'+max+'" placeholder="'+esc(placeholder)+'" value="'+esc(formDraft[name]||"")+'">';}
function area(name,placeholder="",max=240){return '<textarea id="d-'+esc(name)+'" data-draft="'+esc(name)+'" maxlength="'+max+'" rows="2" placeholder="'+esc(placeholder)+'">'+esc(formDraft[name]||"")+'</textarea>';}
function select(name,options,placeholder="Choose…",selected=formDraft[name]||""){
 return '<select id="d-'+esc(name)+'" data-draft="'+esc(name)+'"><option value="">'+esc(placeholder)+'</option>'+options.map(o=>'<option value="'+esc(o.id)+'"'+(String(selected)===String(o.id)?" selected":"")+'>'+esc(o.name)+'</option>').join("")+'</select>';
}
function link(t){return location.origin+location.pathname+"#room="+enc(room)+"&token="+enc(t);}
function setSession(r,t){room=r;token=t;snap=null;signature="";pending=false;target=null;history.replaceState(null,"",location.pathname+"#room="+enc(r)+"&token="+enc(t));}
const mine=()=>snap?.view?.players?.find(p=>p.id===snap.player);
const priv=()=>snap?.private;
const canAct=cost=>snap?.phase==="active"&&mine()&&!mine().done&&!mine().solved&&mine().ap>=cost&&!pending;
const posName=p=>M.roomAt(p.x,p.y)?.name||"Corridor";
const who=id=>snap?.view?.players?.find(p=>p.id===id);
function loadBook(){
 if(!snap?.player)return;const key="abyssal-case-book-07:"+room+":"+snap.player;if(key===bookKey)return;bookKey=key;localBook={marks:{},notes:""};
 try{const b=JSON.parse(localStorage.getItem(key)||"null");if(b&&typeof b.notes==="string"&&b.marks)localBook=b;}catch{}
}
function saveBook(){try{localStorage.setItem(bookKey,JSON.stringify(localBook));}catch{}}
function syncFrom(d){
 const old=snap;snap={...(snap||{}),...d};if(d.role==="player"){
   pending=!!d.pending;loadBook();
   if(pendingClear&&!pending&&snap.private?.feedback?.seq===pendingClear.seq){
    if(snap.private.feedback.ok)for(const k of pendingClear.fields)delete formDraft[k];
    pendingClear=null;
   }
 }
 if(old?.phase!==snap.phase||lastRound!==snap.view?.round){target=null;if(snap.phase==="active"&&old?.phase==="lobby")screen="map";lastRound=snap.view?.round;}
 if(mine()&&target&&mine().x===target[0]&&mine().y===target[1])target=null;
 if(old?.phase!=="finished"&&snap.phase==="finished"){replayIndex=0;stopReplay();}
}
async function getRead(force=false){
 const payload={room,token};if(!force&&snap)payload.revision=snap.revision;
 const d=await api("read",payload);syncFrom(d);return d;
}
async function commitBatch(mod=null){
 const batch=E.applyBatch(snap.host,snap.members,snap.queue,mod);
 if(batch.changed)await api("commit",{room,token,revision:snap.revision,members:snap.members,acks:batch.acks,packet:E.packet(batch.state)});
 return batch.hostError;
}
function maybeRender(force=false){
 const key=JSON.stringify([snap?.role,snap?.revision,snap?.members,snap?.pending,snap?.phase,screen,target,useStairs]);
 if(force||key!==signature){signature=key;render();}
}
async function refresh(force=false){
 if(working||actionBusy||!uuid(room)||!uuid(token))return;working=true;
 try{
  await getRead(force);
  // The teacher is the trusted game master. Drain the server queue in order,
  // using a revision/acknowledgement CAS so simultaneous actions cannot overwrite each other.
  if(snap.role==="host"&&snap.host&&(snap.queue?.length||snap.host.players.length!==snap.members.length)){
   await commitBatch(null);await getRead(true);
  }
  status.textContent="";maybeRender(force);
 }catch(e){error(e);if(!snap)app.innerHTML=panel("Connecting to the investigation",'<p>Ask the Game Master to check the invitation or try reloading.</p><a href="case-files.html">Return to host setup</a>');}
 finally{working=false;}
}
function beginPoll(){clearInterval(pollId);refresh(true);pollId=setInterval(()=>refresh(),1400);}
async function waitForPoll(){for(let i=0;working&&i<100;i++)await new Promise(r=>setTimeout(r,30));if(working)throw Error("The connection is busy. Please try again.");}
async function hostAction(op,data={}){
 if(actionBusy||snap?.role!=="host")return false;actionBusy=true;let acquired=false;status.textContent="";
 try{
  await waitForPoll();working=true;acquired=true;
  await getRead(true);const msg=await commitBatch({op,data});await getRead(true);maybeRender(true);if(msg){error(msg);return false;}return true;
 }catch(e){error(e);return false;}finally{if(acquired)working=false;actionBusy=false;}
}
async function command(op,data={},clear=[]){
 if(actionBusy||pending||snap?.role!=="player")return;actionBusy=true;let acquired=false;const round=snap.view?.round||0;status.textContent="";
 try{
  await waitForPoll();working=true;acquired=true;pending=true;maybeRender(true);
  const res=await api("command",{room,token,op,data:{...data,round}});pendingClear={seq:res.seq,fields:clear};
  await getRead(true);maybeRender(true);
 }catch(e){pending=false;error(e);maybeRender(true);}finally{if(acquired)working=false;actionBusy=false;}
}
function hostSetup(){
 document.body.classList.remove("projector");
 const d=setup.roster,ss=d.suspects.map(id=>({id,name:E.label("suspect",id)})),ww=d.weapons.map(id=>({id,name:E.label("weapon",id)}));
 const num=(key,low,high)=>'<select data-setup="'+key+'">'+Array.from({length:high-low+1},(_,i)=>i+low).map(n=>'<option '+(n===setup[key]?"selected":"")+'>'+n+'</option>').join("")+'</select>';
 const manual=setup.manual?'<div class="grid3"><label>Correct suspect<select data-setup="solution-suspect">'+ss.map(x=>'<option value="'+x.id+'"'+(setup.solution?.suspect===x.id?" selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></label><label>Actual room<select data-setup="solution-room">'+M.rooms.map(x=>'<option value="'+x.id+'"'+(setup.solution?.room===x.id?" selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></label><label>Actual weapon<select data-setup="solution-weapon">'+ww.map(x=>'<option value="'+x.id+'"'+(setup.solution?.weapon===x.id?" selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></label></div>':'<p class="muted">The game selects the true suspect, room and weapon privately.</p>';
 app.innerHTML=panel("Host The Meridian Incident",'<p>'+esc(E.brief)+'</p>'+(configError?'<p class="warning">'+esc(configError)+'</p>':"")+'<form id="create-form"><div class="grid3"><label>Suspects (maximum players)'+num("suspectCount",4,8)+'</label><label>Possible weapons'+num("weaponCount",6,8)+'</label><label>Action points per round'+num("ap",10,20)+'</label></div><div class="grid2 mobile-single"><label>Communication mode<select data-setup="mode"><option value="inperson"'+(setup.mode==="inperson"?" selected":"")+'>In person — speak English</option><option value="online"'+(setup.mode==="online"?" selected":"")+'>Online — written English</option></select></label><label>Match end<select data-setup="finishOnSolve"><option value="true"'+(setup.finishOnSolve?" selected":"")+'>First correct accusation ends the match</option><option value="false"'+(!setup.finishOnSolve?" selected":"")+'>Continue investigating until Game Master finishes</option></select></label></div><label>Character pool<select data-setup="rosterStyle"><option value="modern"'+(setup.rosterStyle==="modern"?" selected":"")+'>Modern roles — familiar professions</option><option value="mixed"'+(setup.rosterStyle==="mixed"?" selected":"")+'>Mixed roles — modern and classic</option></select></label><div class="grid2 mobile-single"><article class="card"><h3>Suspect roster</h3><p>'+ss.map(x=>esc(x.name)).join(" · ")+'</p></article><article class="card"><h3>Weapon roster</h3><p>'+ww.map(x=>esc(x.name)).join(" · ")+'</p></article></div><div class="toolbar">'+btn("Shuffle roster","shuffle","secondary")+'</div><label>Solution generation<select data-setup="manual"><option value="false"'+(!setup.manual?" selected":"")+'>Random solution</option><option value="true"'+(setup.manual?" selected":"")+'>Game Master chooses</option></select></label>'+manual+'<label>Existing teacher creation code<input id="teacher-code" data-setup="code" type="password" autocomplete="off" maxlength="100" required value="'+esc(setup.code)+'"></label><button type="submit"'+(!endpoint?" disabled":"")+'>Create investigation</button></form>','accent')+
 panel("How to play",'<ol><li>Scan one shared QR to register a private character. Four to eight players; unused suspects become NPCs.</li><li>Move one square per AP, investigate rooms, share clues and leave rumors.</li><li>End your turn; the next round begins once everyone finishes.</li><li>Return to the lobby to summon the Tribunal. One attempt, plus one recovery through your personal safe code.</li></ol><p class="muted">Keep the Game Master dashboard open. It processes the securely queued student actions. Use the separate projector view for the class.</p>');
}
function newManual(){setup.solution={suspect:setup.roster.suspects[0],room:M.rooms[0].id,weapon:setup.roster.weapons[0]};}
function joinScreen(){
 const full=snap.members.length>=snap.capacity,started=snap.phase!=="lobby";
 app.innerHTML=panel("Join the investigation",'<p>'+snap.members.length+' / '+snap.capacity+' players registered. Use a nickname; your private character is assigned when the teacher starts.</p>'+((full||started)?'<p class="warning">'+(started?"This match already started. Reopen your personal invitation to reconnect.":"This match is full.")+'</p>':'<form id="join-form"><label>Nickname<input name="nickname" id="nickname" data-draft="join-nickname" maxlength="32" required autocomplete="off" placeholder="Your investigator nickname" value="'+esc(formDraft["join-nickname"]||"")+'"></label><button type="submit">Join match</button></form>')+'<p class="muted">Keep your personal page/link private after joining.</p>','accent');
}
// Draw each doorway from the exact room-edge crossing in the original map.
// The map engine, walkable tiles and stair destinations have not changed.
function mapHtml(v,{interactive=false,preview=null,highlight=null,frame=null}={}){
 const ps=frame?v.players.filter(p=>frame.positions[p.seat]).map(p=>({...p,x:frame.positions[p.seat][0],y:frame.positions[p.seat][1]})):v.players;
 const path=preview?.steps||frame?.path?.steps||[],tileSet=new Set(path.map(x=>x.x+":"+x.y));
 const tiles=[],directions=[["north",0,-1],["east",1,0],["south",0,1],["west",-1,0]];
 for(let y=0;y<M.H;y++)for(let x=0;x<M.W;x++){
  const r=M.roomAt(x,y),stair=M.stairs.find(s=>s.a[0]===x&&s.a[1]===y||s.b[0]===x&&s.b[1]===y);
  const openings=directions.filter(([side,dx,dy])=>r?.doors.some(([a,b,c,d])=>a===x&&b===y&&c===x+dx&&d===y+dy)).map(([side])=>side);
  const walls=directions.map(([side,dx,dy])=>{
   if(M.passable(x,y,x+dx,y+dy))return "1px solid #8da8b72b";
   // Room walls are drawn on the room side. Corridor-side borders are kept thin
   // so rooms read as architectural outlines instead of doubled heavy lines.
   return r||!M.inBounds(x+dx,y+dy)?"2px solid #a29172":"1px solid #202b31";
  });
  const isTarget=highlight&&highlight[0]===x&&highlight[1]===y;
  const pawns=ps.filter(p=>p.x===x&&p.y===y).map(p=>'<span class="pawn '+(p.id===snap?.player?"mine":"")+'" style="background:'+esc(p.color)+'" title="'+esc(p.nickname)+'">'+(p.seat+1)+'</span>').join("");
  const doorMarks=openings.map(side=>'<span class="map-door door-'+side+'" data-door="'+side+'" aria-hidden="true"></span>').join("");
  const style='--floor-color:'+(r?r.color:"#14252e")+';border-top:'+walls[0]+';border-right:'+walls[1]+';border-bottom:'+walls[2]+';border-left:'+walls[3];
  const cls='tile '+(interactive?"":"readonly ")+(r?"room-tile room-"+r.id+" ":"corridor-tile ")+(r&&r.y===y?"room-top ":"")+(stair?"stair ":"")+(tileSet.has(x+":"+y)?"path ":"")+(isTarget?"target":"");
  const detail=(r?.name||"Corridor")+" · "+(x+1)+","+(y+1)+(stair?" · Stair "+stair.id:"")+(openings.length?" · Door: "+openings.join(", "):"");
  const attr=' class="'+cls+'" style="'+style+'"'+(stair?' data-stair="'+stair.id+'"':"")+' title="'+esc(detail)+'"';
  tiles.push(interactive?'<button type="button" data-act="tile:'+x+','+y+'"'+attr+' aria-label="'+esc(detail)+'">'+doorMarks+pawns+'</button>':'<div'+attr+'>'+doorMarks+pawns+'</div>');
 }
 const labels=M.rooms.map(r=>'<span class="map-label" style="left:'+((r.x+.14)/M.W*100)+'%;top:'+((r.y+.10)/M.H*100)+'%;width:'+((r.w-.28)/M.W*100)+'%"><span>'+esc(r.name)+(interactive&&snap?.private?.searched?.includes(r.id)?' <b class="map-searched" title="Investigated">✓</b>':"")+'</span></span>').join("");
 return '<div class="map-wrap"><div class="hotel-map">'+tiles.join("")+'</div>'+labels+'</div><div class="keylist map-key"><span><i class="door-key" aria-hidden="true"></i> Door / entrance</span><span><i class="wall-key" aria-hidden="true"></i> Wall</span><span><i class="swatch stair-key" aria-hidden="true"></i> Stairs A/B · 2 AP</span>'+(interactive?'<span><i class="swatch route-key" aria-hidden="true"></i> Planned route</span>':"")+'</div>';
}
function roster(v){
 return '<div class="roster">'+v.players.map(p=>'<div class="roster-row"><i class="swatch" style="background:'+esc(p.color)+'"></i><div><strong>'+esc((p.seat+1)+". "+p.nickname)+'</strong><small>'+esc((p.character||"Waiting for role")+" · "+posName(p))+'</small></div><span class="tag '+(p.done?"good":"")+'">'+(v.phase==="replay"?"On board":p.solved?"Solved":v.phase==="lobby"?"Joined":p.done?"Done":p.ap+" AP")+'</span></div>').join("")+'</div>';
}
function stats(v,p=null){
 const n=v.players.filter(p=>p.done||p.solved).length;
 return '<div class="stats"><div class="stat"><small>ROUND</small><strong>'+v.round+'</strong></div><div class="stat"><small>'+(p?"YOUR ACTION POINTS":"PLAYERS DONE")+'</small><strong>'+(p?p.ap+" / "+v.config.ap:n+" / "+v.players.length)+'</strong>'+(p?'<div class="apbar"><span style="width:'+Math.max(0,p.ap/v.config.ap*100)+'%"></span></div>':"")+'</div><div class="stat"><small>'+(p?"YOUR LOCATION":"STATUS")+'</small><strong>'+esc(p?posName(p):v.phase==="lobby"?"Registration":v.phase==="tribunal"?"Tribunal":v.phase==="finished"?"Closed":"Investigating")+'</strong></div></div>';
}
function invite(snap){
 const url=link(snap.invites.join);
 return panel("Player joining QR",'<div class="invite"><canvas id="qr" aria-label="Scan to join the investigation"></canvas><div class="toolbar" style="justify-content:center">'+btn("Copy joining link","copy-join","secondary")+'<a class="button secondary" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open player join page</a></div><p class="invite-url">'+esc(url)+'</p></div><p class="muted">Everyone scans this same QR. Each student then receives an individual private session. Never share the teacher link.</p>');
}
function drawQR(){const canvas=document.getElementById("qr");if(!canvas)return;try{const mat=window.AA_QR(link(snap.invites.join)),n=mat.length,scale=Math.max(3,Math.floor(270/(n+8))),size=(n+8)*scale;canvas.width=canvas.height=size;const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,size,size);ctx.fillStyle="#000";for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(mat[y][x])ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale);}catch{canvas.replaceWith(document.createTextNode("QR unavailable; copy the joining link instead."));}}
function logRows(entries){return '<div class="loglist">'+(entries.length?[...entries].reverse().map(t=>'<div class="logrow"><small>Round '+t.round+' · '+esc(t.type||"Activity")+'</small>'+esc(t.text)+'</div>').join(""):'<p class="muted">No activity yet.</p>')+'</div>';}
function theoryText(t){return t?["suspect","room","weapon"].map(k=>'<article class="card"><small class="muted">'+({suspect:"SUSPECT",room:"LOCATION",weapon:"WEAPON"})[k]+'</small><h3>'+esc(E.label(k,t[k]))+'</h3></article>').join(""):"";}
function tribunal(v,host=false){
 if(v.phase!=="tribunal")return v.tribunalResult?'<div class="feedback">'+esc(v.tribunalResult.publicText)+'</div>':"";
 const t=v.tribunal,detail=host?snap.host.tribunal?.theory:t?.theory;
 return panel("The Tribunal",'<p class="winner">'+esc(t?.who||"An investigator")+' has summoned everyone.</p><p>The investigation is paused. Everyone assembles in the lobby; their previous positions are preserved.</p>'+(detail?'<div class="grid3">'+theoryText(detail)+'</div>':'<p class="muted">The accusation is kept private in continue-playing mode.</p>')+(host?btn("Resolve complete accusation","resolve"):'<p>Wait for the Game Master to resolve the accusation.</p>'),'accent');
}
function chatMessages(messages){return '<div class="chatlist">'+(messages.length?messages.map(m=>'<article class="chatmsg '+(m.host?"host ":"")+(m.type==="hint"?"hintmsg":"")+'"><strong>'+esc(m.from)+'</strong> <small class="muted">R'+m.round+'</small><p>'+esc(m.text)+'</p></article>').join(""):'<p class="muted">No messages yet.</p>')+'</div>';}
function chatPanel(v,host=false){
 const gm=host?snap.host.gmChat.slice(-70).map(m=>({...m,from:m.from+" → "+(m.from==="Game Master"?who(m.player)?.nickname||"Player":"Game Master")})):priv()?.gmChat||[];
 return panel("Global chat",chatMessages(v.chat)+'<label>Message'+area("global-message",host?"Public announcement to everyone":"Discuss in English")+'</label>'+btn(host?"Send announcement":"Send message","global-send","",!host&&pending))+
 panel("Private Game Master messages",chatMessages(gm)+(host?'<label>Recipient'+select("gm-target",v.players.map(p=>({id:p.id,name:p.nickname})),"Choose player")+'</label>':"")+'<label>Private message'+area("gm-message","Private message to "+(host?"selected player":"Game Master"))+'</label>'+btn("Send privately","gm-send","secondary",!host&&pending)+'<p class="muted">Private Game Master messages are not included in the public replay.</p>');
}
function hostView(v){
 const s=snap.host,phase=snap.phase;
 const top='<div class="spaced"><span class="tag">GAME MASTER · PRIVATE</span><a class="button secondary" href="'+esc(link(snap.invites.public))+'" target="_blank" rel="noopener noreferrer">Open public projector</a></div><h2>'+esc(v.title)+'</h2>';
 if(phase==="finished"){
  app.innerHTML=top+stats(v)+replay(v)+panel("Match archive",btn("Export full match JSON","export")+' '+btn("Close room","close","danger")+'<p class="muted">Export before closing; closing ends all invitations.</p>');return;
 }
 const controls=phase==="lobby"?'<p>At least four players must register. Unused suspects become NPCs.</p>'+btn("Start investigation","start","",snap.members.length<4||s.players.length!==snap.members.length):phase==="active"?'<p>Rounds renew when all investigators end their turns. Only force a round if a student is inactive.</p><div class="toolbar">'+btn("Force next round","advance","secondary")+' '+btn("Finish & reveal","finish","danger")+'</div>':"";
 const hintPanel=phase==="active"?panel("Archivist's interventions",s.hints.map(h=>'<article class="hint"><div class="spaced"><h3>'+esc(h.title)+'</h3><span class="tag '+(h.released?"good":"")+'">'+(h.released?"Released":"Private preview")+'</span></div><p>'+esc(s.clues[h.clue].body)+'</p>'+btn(h.released?"Released":"Release public clue","hint:"+h.id,"secondary",h.released)+'</article>').join("")):"";
 const secret=panel("Private solution",'<details><summary>Reveal the actual solution to the Game Master</summary><div class="grid3">'+theoryText(s.solution)+'</div><p class="muted">Do not project this screen.</p></details>');
 app.innerHTML=top+stats(v)+tribunal(v,true)+panel("Room controls",controls||'<p>Resolve the Tribunal above.</p>')+
 (phase==="lobby"?invite(snap):"")+'<div class="split"><div>'+panel("Hotel map",mapHtml(v))+secret+hintPanel+chatPanel(v,true)+'</div><div>'+panel("Players ("+v.players.length+"/"+snap.capacity+")",roster(v)+(phase!=="lobby"&&v.npc.length?'<p class="muted">NPC suspects: '+v.npc.map(x=>esc(x.name)).join(", ")+'</p>':""))+panel("Live activity",logRows(s.timeline.slice(-35)))+(phase!=="lobby"?'<details class="panel"><summary>Joining link / projector</summary>'+invite(snap)+'</details>':"")+panel("",btn("Close room","close","danger")+'<p class="muted">Closes all sessions. Finish and export first if you need the match record.</p>')+'</div></div>';
 drawQR();
}
function evidencePanel(v,p,secret){
 const groups=[["suspect","Suspects",v.suspects],["room","Locations",v.rooms],["weapon","Weapons",v.weapons]];
 const board=groups.map(([cat,title,items])=>'<section class="card"><h3>'+title+'</h3><div class="deduction">'+items.map(x=>{const k=cat+":"+x.id,mark=localBook.marks[k]||0;return '<button class="mark '+(mark===1?"elim":mark===2?"suspect":"")+'" data-act="mark:'+esc(k)+'" type="button"><span class="mark-icon">'+(mark===1?"✕":mark===2?"✓":"○")+'</span>'+esc(x.name)+'</button>';}).join("")+'</div></section>').join("");
 return panel("Private dossier",'<p class="muted">Verified evidence is supplied by the game. Player rumors and secrets are not guaranteed alibis.</p>'+secret.clues.map(c=>'<article class="clue"><span class="tag good">VERIFIED</span><h3>'+esc(c.title)+'</h3><p>'+esc(c.body)+'</p></article>').join("")+(!secret.clues.length?'<p>No verified evidence yet.</p>':""))+
 panel("Deduction board",'<p class="muted">Tap a possibility to cycle Unknown → Eliminated → Suspected. Your marks do not spend AP.</p><div class="grid3">'+board+'</div>')+
 panel("Private notepad",'<textarea id="personal-notes" placeholder="Record your theories and observations…" maxlength="10000" rows="7">'+esc(localBook.notes)+'</textarea><p class="muted">Saved on this browser. Your personal notes are not sent to the Game Master.</p>');
}
function exchangeRequests(v,p,secret){
 const pendingTrades=secret.trades.filter(t=>t.status==="pending"&&t.to===p.id);
 return pendingTrades.map(t=>{
  const choices=secret.clues.map(c=>({id:c.id,name:c.body}));
  return panel("Evidence exchange from "+t.fromName,'<p>'+esc(t.kind==="offer"?"This character offers a verified clue.":"This character is asking for one of your verified clues.")+'</p><div class="note">'+esc(t.message)+'</div>'+(t.kind==="request"?'<label>Clue to share'+select("reply-clue-"+t.id,choices,"Select a clue")+'</label>':"")+(v.config.mode==="online"?'<label>English reply'+input("reply-"+t.id,"I can share this because…")+'</label>':'<label><input type="checkbox" data-check="spoken-"+t.id '+(formDraft["spoken-"+t.id]?"checked":"")+'> We discussed this exchange in English.</label>')+'<div class="toolbar">'+btn("Accept exchange","trade-accept:"+t.id,"",pending||v.phase!=="active")+btn("Decline","trade-decline:"+t.id,"secondary",pending||v.phase!=="active")+'</div>','accent');
 }).join("");
}
function roomActions(v,p,secret){
 const r=M.roomAt(p.x,p.y),local=r?v.players.filter(q=>q.id!==p.id&&!q.solved&&M.roomAt(q.x,q.y)?.id===r.id):[];
 if(!r)return panel("Corridor",'<p>Enter a room to investigate, leave a note or exchange evidence.</p>');
 const searched=secret.searched.includes(r.id),rumors=secret.notes.length?secret.notes.map(n=>'<article class="note"><span class="tag">UNVERIFIED · R'+n.round+'</span><p>'+esc(n.text)+'</p><small>'+esc(n.by)+" · "+esc(n.character)+'</small></article>').join(""):'<p class="muted">No suspicion notes in this room yet.</p>';
 let actions=btn(searched?"Already investigated":"Investigate · 4 AP","search","",searched||!canAct(E.COST.search))+
 '<details class="section-gap"><summary>'+icon("✎")+'Room suspicion notes ('+secret.notes.length+')</summary>'+rumors+'<label>Leave an unverified suspicion'+area("rumor","I suspect…")+'</label>'+btn("Leave note · 2 AP","note","secondary",!canAct(E.COST.note))+'</details>';
 if(local.length)actions+='<details class="section-gap"><summary>'+icon("⇄")+'Evidence exchange · 2 AP</summary><label>Nearby character'+select("trade-target",local.map(q=>({id:q.id,name:q.nickname+" · "+q.character})),"Choose player")+'</label><label>Exchange type<select data-draft="trade-kind" id="d-trade-kind"><option value="request"'+(formDraft["trade-kind"]!=="offer"?" selected":"")+'>Request a clue</option><option value="offer"'+(formDraft["trade-kind"]==="offer"?" selected":"")+'>Offer one of my clues</option></select></label>'+(formDraft["trade-kind"]==="offer"?'<label>Clue to offer'+select("trade-clue",secret.clues.map(c=>({id:c.id,name:c.body})))+'</label>':"")+(v.config.mode==="online"?'<label>English message'+area("trade-message","Could you tell me what you found?")+'</label>':'<label><input type="checkbox" data-check="trade-spoken" '+(formDraft["trade-spoken"]?"checked":"")+'> I discussed this exchange in English.</label>')+btn("Send exchange · 2 AP","trade","secondary",!canAct(E.COST.trade))+'</details>';
 else actions+='<p class="muted">No other active characters in this room. Meet someone to exchange evidence.</p>';
 return panel(r.name,actions);
}
function lobbyActions(v,p,secret){
 if(M.roomAt(p.x,p.y)?.id!=="lobby")return "";
 const codeParts=[0,1].map(i=>secret.fragments.find(f=>f.index===i)?.part||"??");
 const safe='<details class="section-gap"><summary>'+icon("🔐")+'Redemption Safe · 3 AP</summary><p>Personal recovery fragments: <strong>'+codeParts.join(" – ")+'</strong></p><p class="muted">'+(secret.redeemed?"Your recovery attempt has already been used.":secret.accusations===0?"Available after an incorrect final accusation. Investigate rooms to discover your two fragments.":"Collect both fragments, then enter your four-digit combination.")+'</p><label>Combination'+input("safe-code","0000","text",4)+'</label>'+btn("Unlock safe · 3 AP","redeem","secondary",!canAct(E.COST.safe)||secret.accusations!==1||secret.redeemed||secret.fragments.length!==2)+'</details>';
 const acc=secret.remaining>0?'<details class="section-gap"><summary>'+icon("⚖")+'Summon the Tribunal · 4 AP</summary><p>Everyone gathers in the lobby. You have '+secret.remaining+' accusation attempt(s) available. A wrong accusation does not reveal which parts were correct.</p><label>Suspect'+select("accuse-suspect",v.suspects)+'</label><label>Incident location'+select("accuse-room",v.rooms)+'</label><label>Weapon'+select("accuse-weapon",v.weapons)+'</label>'+btn("Summon final accusation · 4 AP","accuse","danger",!canAct(E.COST.accuse))+'</details>':'<p class="muted">No final accusations available. '+(secret.redeemed?"Both attempts are used.":"Recover your accusation with the safe.")+'</p>';
 return panel("Lobby — Tribunal & safe",safe+acc);
}
function playerMap(v,p,secret){
 const path=target?M.route([p.x,p.y],target,useStairs):null;
 const movement=panel("Hotel map",mapHtml(v,{interactive:v.phase==="active"&&!p.done&&!p.solved,preview:path,highlight:target})+
 '<p class="muted">Tap a destination square. The highlighted route shows the AP cost; confirm to move. Walls require doorways.</p><div class="spaced"><label><input type="checkbox" id="use-stairs" '+(useStairs?"checked":"")+'> Allow stairs in route</label><strong>'+ (path?path.cost+" AP"+(path.shortcuts?" · "+path.shortcuts+" staircase(s)":""):"Choose a square")+'</strong></div>'+btn("Confirm movement","move","",!path||path.cost===0||!canAct(path.cost))+
 (p.done?'<p class="feedback">Your turn is complete. Review your dossier and discuss while others finish.</p>':'<div class="toolbar">'+btn("End my turn","done","secondary",!canAct(0))+'</div>'));
 const tradeHistory=secret.trades.length?panel("Your evidence exchanges",'<details><summary>View '+secret.trades.length+' exchange(s)</summary>'+[...secret.trades].reverse().map(t=>'<div class="logrow"><strong>'+esc(t.fromName)+" → "+esc(t.toName)+'</strong> · '+esc(t.status)+'<p>'+esc(t.message)+'</p>'+(t.clue?'<p class="good">'+esc(t.clue.body)+'</p>':"")+'</div>').join("")+'</details>'):"";
 return exchangeRequests(v,p,secret)+movement+(v.phase==="active"&&!p.solved?roomActions(v,p,secret)+lobbyActions(v,p,secret):"")+tradeHistory;
}
function playerView(v){
 const p=mine(),secret=priv();
 if(!p||!secret){app.innerHTML=panel("Registered",'<p>Waiting for the Game Master to register your private dossier. Keep this page open.</p>');return;}
 const top='<div class="spaced"><span class="tag">PRIVATE · '+esc(p.nickname)+'</span><span class="tag">'+esc(v.config.mode==="online"?"ONLINE ENGLISH":"IN-PERSON ENGLISH")+'</span></div><h2>'+esc(p.character||v.title)+'</h2>'+stats(v,p);
 if(v.phase==="finished"){app.innerHTML=top+replay(v);return;}
 if(v.phase==="lobby"){app.innerHTML=top+panel("Ready to investigate",'<p>Waiting for the Game Master to assign characters and start. Keep your personal invitation private.</p>')+chatPanel(v);return;}
 const privateCard='<details class="panel"><summary>Your private character secret</summary><p class="secret">'+esc(secret.secret)+'</p><p class="muted">This secret is character background, not verified evidence. You do not know whether your character is guilty.</p></details>';
 const fb=secret.feedback?'<div class="feedback '+(!secret.feedback.ok?"bad":"")+'">'+esc(secret.feedback.text)+'</div>':"";
 const tabs='<div class="player-tabs">'+[["map","Map"],["dossier","Dossier ("+secret.clues.length+")"],["chat","Chat"]].map(([k,label])=>btn(label,"tab:"+k,screen===k?"on":"secondary")).join("")+'</div>';
 const pendingExchanges=secret.trades.filter(t=>t.status==="pending"&&t.to===p.id).length;
 const alertExchange=screen!=="map"&&pendingExchanges&&v.phase==="active"?'<div class="feedback">'+pendingExchanges+' evidence exchange(s) awaiting your response. '+btn("Go to map","tab:map","secondary")+'</div>':"";
 const body=v.phase==="tribunal"?tribunal(v)+panel("Everyone is temporarily in the lobby",mapHtml(v)):(screen==="map"?playerMap(v,p,secret):screen==="dossier"?evidencePanel(v,p,secret):chatPanel(v));
 app.innerHTML=top+(pending?'<div class="feedback">Action sent. Waiting for the Game Master…</div>':"")+fb+(p.solved?'<div class="feedback good">You solved the case. Keep the answer private while others continue.</div>':"")+privateCard+tabs+alertExchange+body;
}
function projector(v){
 document.body.classList.add("projector");
 app.innerHTML='<p class="eyebrow">PUBLIC PROJECTOR · NO PRIVATE EVIDENCE</p><h2>'+esc(v.title)+'</h2>'+stats(v)+(v.phase==="finished"?replay(v):tribunal(v)+
 '<div class="split"><div>'+panel("Grand Meridian Hotel",mapHtml(v))+'</div><div>'+panel("Investigators",roster(v))+(v.phase==="lobby"?panel("Join the match",'<p>Scan the player QR on the Game Master dashboard.</p>'):"")+panel("Public activity",logRows(v.recent))+panel("Announcements & discussion",chatMessages(v.chat.slice(-12)))+'</div></div>');
}
function stopReplay(){clearInterval(playId);playId=null;}
function replay(v){
 const logs=v.timeline||[];replayIndex=Math.max(0,Math.min(logs.length-1,replayIndex));const event=logs[replayIndex];
 const winners=v.winners||[];
 return panel("Case closed",'<p class="winner">'+(winners.length?esc(winners[0].nickname)+" solved the case!":"Investigation concluded")+'</p><p>'+esc(v.finishReason)+'</p><div class="grid3">'+theoryText(v.solution)+'</div>'+(winners.length?'<p><strong>Solvers:</strong> '+winners.map(w=>esc(w.rank+". "+w.nickname+" (round "+w.round+")")).join(" · ")+'</p>':"")+'<details><summary>Reveal fictional character secrets</summary>'+v.characterSecrets.map(c=>'<p><strong>'+esc(c.nickname)+" · "+esc(c.character)+'</strong><br>'+esc(c.secret)+'</p>').join("")+'</details>','accent')+
 panel("Post-game replay",'<p class="muted">Step through every recorded action. The board displays where each character was at that moment. Movement routes are highlighted; Tribunal snapshots gather players in the lobby.</p><div id="replay-board">'+(event?mapHtml(v,{frame:event}):mapHtml(v))+'</div><div class="replay-controls">'+btn("Previous","replay-prev","secondary",replayIndex===0)+btn(playId?"Pause":"Play","replay-play")+btn("Next","replay-next","secondary",replayIndex>=logs.length-1)+'</div><label>Event '+(logs.length?replayIndex+1:0)+' of '+logs.length+'<input type="range" id="replay-slider" min="0" max="'+Math.max(0,logs.length-1)+'" value="'+replayIndex+'"></label><div class="card replay-info">'+(event?'<small class="muted">Round '+event.round+" · "+esc(event.type)+'</small><p>'+esc(event.text)+'</p>':'<p>No recorded events.</p>')+'</div><details class="section-gap"><summary>Complete event timeline ('+logs.length+')</summary><div class="replay-list">'+logs.map((e,i)=>'<button type="button" data-act="replay-go:'+i+'" class="'+(i===replayIndex?"current":"")+'">R'+e.round+' · '+esc(e.text)+'</button>').join("")+'</div></details>'+roster({...v,phase:"replay",players:event?v.players.filter(p=>event.positions[p.seat]).map(p=>({...p,x:event.positions[p.seat][0],y:event.positions[p.seat][1]})):v.players}));
}
function render(){
 const focus=document.activeElement,focusId=focus?.id,start=focus?.selectionStart,end=focus?.selectionEnd;
 const opened=[...app.querySelectorAll("details[open]")].map(d=>d.querySelector("summary")?.textContent).filter(Boolean);
 document.body.classList.toggle("projector",snap?.role==="public");
 if(!snap)hostSetup();else if(snap.role==="join")joinScreen();else if(!snap.view)app.innerHTML=panel("Connecting","<p>Waiting for the Game Master…</p>");else if(snap.role==="host")hostView(snap.view);else if(snap.role==="player")playerView(snap.view);else projector(snap.view);
 for(const d of app.querySelectorAll("details"))if(opened.includes(d.querySelector("summary")?.textContent))d.open=true;
 if(focusId){const el=document.getElementById(focusId);if(el){try{el.focus({preventScroll:true});if(typeof start==="number")el.setSelectionRange(start,end);}catch{}}}
}
function resetToSetup(){stopReplay();clearInterval(pollId);room=token=null;snap=null;pending=false;signature="";history.replaceState(null,"",location.pathname);hostSetup();}
function download(){if(snap?.role!=="host"||snap.phase!=="finished")return;const blob=new Blob([JSON.stringify(E.exportMatch(snap.host),null,2)],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="case-files-meridian-"+new Date().toISOString().slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);}
function advanceReplay(n){if(!snap?.view?.timeline)return;replayIndex=Math.max(0,Math.min(snap.view.timeline.length-1,n));if(replayIndex>=snap.view.timeline.length-1)stopReplay();render();}
app.addEventListener("input",e=>{
 const t=e.target;if(t.id==="personal-notes"){localBook.notes=t.value;saveBook();}
 if(t.dataset.draft)formDraft[t.dataset.draft]=t.value;
 if(t.dataset.setup==="code")setup.code=t.value;
 if(t.id==="replay-slider"){stopReplay();advanceReplay(Number(t.value));}
});
app.addEventListener("change",e=>{
 const t=e.target;if(t.id==="use-stairs"){useStairs=t.checked;render();return;}
 if(t.dataset.check)formDraft[t.dataset.check]=t.checked;
 if(t.dataset.draft){formDraft[t.dataset.draft]=t.value;if(t.dataset.draft==="trade-kind")render();}
 const k=t.dataset.setup;
 if(!k||k==="code")return;
 if(k.startsWith("solution-")){setup.solution[k.slice(9)]=t.value;return;}
 if(["suspectCount","weaponCount","ap"].includes(k)){setup[k]=Number(t.value);if(k!=="ap"){setup.roster=E.draft(setup.suspectCount,setup.weaponCount,Math.random,setup.rosterStyle);newManual();}}
 else if(k==="rosterStyle"){setup.rosterStyle=t.value==="mixed"?"mixed":"modern";setup.roster=E.draft(setup.suspectCount,setup.weaponCount,Math.random,setup.rosterStyle);newManual();}
 else if(k==="manual"){setup.manual=t.value==="true";if(!setup.solution)newManual();}
 else if(k==="finishOnSolve")setup.finishOnSolve=t.value==="true";else if(k==="mode")setup.mode=t.value;
 render();
});
app.addEventListener("submit",async e=>{
 e.preventDefault();if(working)return;
 if(e.target.id==="create-form"){
  working=true;const b=e.target.querySelector('button[type=submit]');b.disabled=true;b.textContent="Creating…";
  try{if(setup.manual&&!setup.solution)newManual();const s=E.newGame(setup);const d=await api("create",{code:setup.code,capacity:setup.suspectCount,packet:E.packet(s)});setup.code="";setSession(d.room,d.token);working=false;beginPoll();}catch(err){error(err);b.disabled=false;b.textContent="Create investigation";}finally{working=false;}
 }else if(e.target.id==="join-form"){
  working=true;const f=new FormData(e.target),b=e.target.querySelector('button[type=submit]');b.disabled=true;
  try{const d=await api("join",{room,token,nickname:f.get("nickname")});setSession(d.room,d.token);working=false;beginPoll();}catch(err){error(err);b.disabled=false;}finally{working=false;}
 }
});
app.addEventListener("click",async e=>{
 const b=e.target.closest("[data-act]");if(!b||b.disabled)return;const a=b.dataset.act;
 if(a==="shuffle"&&!snap){setup.roster=E.draft(setup.suspectCount,setup.weaponCount,Math.random,setup.rosterStyle);newManual();render();return;}
 if(a.startsWith("tab:")){screen=a.slice(4);render();return;}
 if(a.startsWith("mark:")){const k=a.slice(5);localBook.marks[k]=((localBook.marks[k]||0)+1)%3;saveBook();render();return;}
 if(a.startsWith("tile:")&&snap?.role==="player"){target=a.slice(5).split(",").map(Number);render();return;}
 if(a==="replay-prev"){stopReplay();advanceReplay(replayIndex-1);return;}
 if(a==="replay-next"){stopReplay();advanceReplay(replayIndex+1);return;}
 if(a.startsWith("replay-go:")){stopReplay();advanceReplay(Number(a.slice(10)));return;}
 if(a==="replay-play"){if(playId){stopReplay();render();}else{if(replayIndex>=snap.view.timeline.length-1)replayIndex=0;playId=setInterval(()=>advanceReplay(replayIndex+1),950);render();}return;}
 if(a==="copy-join"){try{await navigator.clipboard.writeText(link(snap.invites.join));b.textContent="Copied";}catch{prompt("Copy the public joining link",link(snap.invites.join));}return;}
 if(a==="export"){download();return;}
 if(snap?.role==="host"){
  if(a==="start")await hostAction("start");
  else if(a==="advance"&&confirm("Advance the round now? Unspent AP and pending evidence exchanges will expire."))await hostAction("advance");
  else if(a==="resolve")await hostAction("verdict");
  else if(a.startsWith("hint:")&&confirm("Release this authentic clue to everyone?"))await hostAction("hint",{id:a.slice(5)});
  else if(a==="finish"&&confirm("End the investigation and reveal the solution and replay?"))await hostAction("finish");
  else if(a==="global-send"){const t=formDraft["global-message"];if(t&&await hostAction("chat",{channel:"global",text:t})){delete formDraft["global-message"];render();}}
  else if(a==="gm-send"){const t=formDraft["gm-message"];if(t&&await hostAction("chat",{channel:"gm",text:t,target:formDraft["gm-target"]})){delete formDraft["gm-message"];render();}}
  else if(a==="close"&&!working&&confirm("Close the room for all devices? Export a finished match first.")){working=true;try{await api("close",{room,token});resetToSetup();}catch(err){error(err);}finally{working=false;}}
  return;
 }
 if(snap?.role!=="player")return;
 if(a==="move"&&target)await command("move",{to:target,useStairs});
 else if(a==="search")await command("search");
 else if(a==="done"&&confirm("Finish this turn? Unspent AP expire when everyone is done."))await command("done");
 else if(a==="note")await command("note",{text:formDraft.rumor},["rumor"]);
 else if(a==="trade")await command("trade",{target:formDraft["trade-target"],kind:formDraft["trade-kind"]||"request",clue:formDraft["trade-clue"],message:formDraft["trade-message"],spoken:!!formDraft["trade-spoken"]},["trade-message","trade-spoken"]);
 else if(a.startsWith("trade-accept:")||a.startsWith("trade-decline:")){const n=Number(a.split(":")[1]);await command("trade-response",{trade:n,accept:a.startsWith("trade-accept"),clue:formDraft["reply-clue-"+n],reply:formDraft["reply-"+n],spoken:!!formDraft["spoken-"+n]},["reply-"+n,"spoken-"+n]);}
 else if(a==="redeem")await command("redeem",{code:formDraft["safe-code"]},["safe-code"]);
 else if(a==="accuse"){
  const d={suspect:formDraft["accuse-suspect"],room:formDraft["accuse-room"],weapon:formDraft["accuse-weapon"]};
  if(!d.suspect||!d.room||!d.weapon){error("Choose all three possibilities.");return;}
  if(confirm("Summon everyone to the Tribunal? This commits one final accusation."))await command("accuse",d);
 }else if(a==="global-send")await command("chat",{channel:"global",text:formDraft["global-message"]},["global-message"]);
 else if(a==="gm-send")await command("chat",{channel:"gm",text:formDraft["gm-message"]},["gm-message"]);
});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&room&&token)refresh();});
if(uuid(room)&&uuid(token)){app.innerHTML=panel("Connecting to the investigation",'<p>Waiting for Supabase…</p>');beginPoll();}else{if(room||token)error("Invalid invitation. Ask the Game Master for a new QR link.");hostSetup();}
})();
