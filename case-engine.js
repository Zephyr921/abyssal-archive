/* Genesis 0.72 — original hotel deduction game. The teacher dashboard runs
   this deterministic turn engine; Supabase authenticates and queues actions. */
(function(g){
"use strict";
const M=g.AA_CASE_MAP||(typeof require==="function"?require("./case-map.js"):null);
const clone=x=>JSON.parse(JSON.stringify(x));
const suspects=[
 ["archivist","The Archivist","You were looking for a misplaced guest register and did not want to admit it."],
 ["curator","The Curator","You privately complained about the hotel's newest exhibition."],
 ["pianist","The Pianist","You missed part of the gala while rehearsing a surprise performance."],
 ["architect","The Architect","You were curious about a sealed restoration proposal."],
 ["columnist","The Columnist","You were preparing a story about the gala without telling your editor."],
 ["patron","The Patron","You hoped to surprise the guests with a donation announcement."],
 ["photographer","The Photographer","You misplaced a roll of photographs earlier in the evening."],
 ["steward","The Steward","You accidentally mixed up two guest invitations."],
 ["designer","The Designer","You were embarrassed about a damaged decorative display."],
 ["antiquarian","The Antiquarian","You arranged a private meeting about a disputed catalogue entry."],
 ["singer","The Singer","You were asked to perform at the gala, but you secretly canceled a rehearsal to meet a friend."],
 ["musician","The Musician","You borrowed an instrument case without asking and were worried the owner would notice."],
 ["actor","The Actor","You were practicing a dramatic scene in an empty part of the hotel and missed the main announcement."],
 ["dj","The DJ","You accidentally played an unfinished track during the soundcheck and tried to hide the mistake."],
 ["chef","The Chef","You quietly changed the gala menu because an ingredient had not arrived."],
 ["doctor","The Doctor","You stepped away from the reception to take a confidential work call."],
 ["journalist","The Journalist","You were interviewing a guest for an article you had not yet announced."],
 ["athlete","The Athlete","You left the reception early to keep up with your training schedule."],
 ["contentcreator","The Content Creator","You recorded a video without permission and were deciding whether to delete it."],
 ["hotelmanager","The Hotel Manager","You received a complaint about the event and wanted to resolve it discreetly."],
 ["securityguard","The Security Guard","You forgot to return a misplaced staff key to the front desk and were embarrassed."],
 ["teacher","The Teacher","You were preparing a surprise presentation for your students and kept it secret."],
 ["eventplanner","The Event Planner","You discovered a mistake in the guest list and tried to correct it before anyone noticed."],
 ["developer","The Software Developer","You were troubleshooting a broken registration screen instead of attending the gala."],

].map(([id,name,secret])=>({id,name,secret}));
// Keep legacy character IDs and secrets intact for saved matches. Modern is the default
// for new matches; mixed rosters include both familiar and classic professions.
const modernIds=new Set(["pianist","architect","photographer","designer","singer","musician","actor","dj","chef","doctor","journalist","athlete","contentcreator","hotelmanager","securityguard","teacher","eventplanner","developer"]);
const weapons=[
 ["bookend","Marble bookend"],["statuette","Bronze statuette"],["award","Glass award"],["opener","Silver letter opener"],
 ["trophy","Wooden trophy"],["vase","Ceramic vase"],["clock","Desk clock"],["ledger","Heavy ledger"],
 ["decanter","Crystal decanter"],["umbrella","Antique umbrella"],["mallet","Display mallet"],["frame","Decorative frame"]
].map(([id,name])=>({id,name}));
const colors=["#78C6E3","#E5AD73","#BA9AD9","#90CDA6","#F09CB7","#E6D07D","#8AB1EE","#D7DCE3"];
const COST={move:1,stairs:2,search:4,trade:2,note:2,safe:3,accuse:4};
const title="The Meridian Incident";
const brief="During a private gala at the Grand Meridian Hotel, a fictional guest is found dead. Identify the responsible character, the room of the incident and the object involved. All characters are investigators, even if one will turn out to be responsible. The guilty character does not receive a special warning. This is a non-graphic fictional mystery.";
const need=(condition,message)=>{if(!condition)throw Error(message);};
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const text=(v,max=240)=>String(v??"").trim().slice(0,max);
const shuffle=(items,rng=Math.random)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.min(i,Math.floor(rng()*(i+1)));[a[i],a[j]]=[a[j],a[i]];}return a;};
const choose=(items,rng=Math.random)=>items[Math.min(items.length-1,Math.floor(rng()*items.length))];
const label=(cat,id)=>({suspect:suspects,room:M.rooms,weapon:weapons}[cat]||[]).find(x=>x.id===id)?.name||"Unknown";
const caps={suspect:"Suspect",room:"Location",weapon:"Weapon"};
function draft(suspectCount=6,weaponCount=8,rng=Math.random,rosterStyle="modern"){
 need(int(suspectCount,4,8)&&int(weaponCount,6,8),"Invalid roster size.");
 const pool=rosterStyle==="mixed"?suspects:suspects.filter(s=>modernIds.has(s.id));
 return {suspects:shuffle(pool,rng).slice(0,suspectCount).map(x=>x.id),weapons:shuffle(weapons,rng).slice(0,weaponCount).map(x=>x.id)};
}
function newGame(config={},rng=Math.random){
 const d=config.roster||draft(Number(config.suspectCount||6),Number(config.weaponCount||8),rng,config.rosterStyle);
 need(Array.isArray(d.suspects)&&int(d.suspects.length,4,8)&&new Set(d.suspects).size===d.suspects.length&&d.suspects.every(id=>suspects.some(s=>s.id===id)),"Invalid suspect roster.");
 need(Array.isArray(d.weapons)&&int(d.weapons.length,6,8)&&new Set(d.weapons).size===d.weapons.length&&d.weapons.every(id=>weapons.some(w=>w.id===id)),"Invalid weapon roster.");
 const ap=Number(config.ap??16);need(int(ap,10,20),"Choose 10–20 action points.");
 const solution=config.manual?clone(config.solution):{suspect:choose(d.suspects,rng),room:choose(M.rooms,rng).id,weapon:choose(d.weapons,rng)};
 need(solution&&d.suspects.includes(solution.suspect)&&M.rooms.some(r=>r.id===solution.room)&&d.weapons.includes(solution.weapon),"Select a valid solution.");
 return {version:1,caseTitle:title,config:{ap,mode:config.mode==="online"?"online":"inperson",finishOnSolve:config.finishOnSolve!==false,roster:clone(d)},solution,phase:"lobby",round:0,players:[],clues:{},roomClues:{},hints:[],notes:[],trades:[],chat:[],gmChat:[],timeline:[],winners:[],tribunal:null,tribunalResult:null,finishReason:"",nextTrade:1,created:new Date().toISOString()};
}
const player=(s,id)=>s.players.find(p=>p.id===id);
const name=(s,id)=>player(s,id)?.nickname||"Game Master";
const byCharacter=p=>suspects.find(x=>x.id===p.character);
const currentRoom=p=>M.roomAt(p.x,p.y);
const sameRoom=(a,b)=>!!(a&&b&&currentRoom(a)&&currentRoom(a).id===currentRoom(b)?.id);
const publicPosition=(s,p)=>s.phase==="tribunal"?M.startTiles[p.seat]:[p.x,p.y];
const positions=s=>s.players.map(p=>{const [x,y]=publicPosition(s,p);return [x,y];});
function record(s,type,actor,message,opts={}){
 const no= s.timeline.length+1;
 const e={no,round:s.round,type,actor:actor||null,who:name(s,actor),text:message,publicText:opts.publicText??message,revealText:opts.revealText??message,positions:positions(s)};
 if(opts.path)e.path=clone(opts.path);if(opts.chatPrivate)e.revealText="Private conversation with the Game Master (contents withheld).";
 s.timeline.push(e);return e;
}
function syncMembers(s,members){
 if(s.phase!=="lobby")return false;
 let changed=false;
 for(const m of members||[]){
  if(player(s,m.id))continue;
  need(s.players.length<s.config.roster.suspects.length,"Room is full.");
  const seat=s.players.length,[x,y]=M.startTiles[seat];
  s.players.push({id:m.id,seat,nickname:text(m.nickname,32)||"Investigator "+(seat+1),character:null,x,y,ap:0,done:false,solved:false,clues:[],searched:[],fragments:[],code:null,codeRooms:[],accusations:0,redeemed:false,feedback:null,messagesThisRound:0});
  record(s,"join",m.id,name(s,m.id)+" joined the room.");changed=true;
 }
 return changed;
}
function clueFor(cat,id,index){
 const nm=label(cat,id);
 const templates={
 suspect:[`An independent attendance record clears ${nm} of involvement in the incident.`,`A corroborated guest statement excludes ${nm} as the responsible character.`,`The authenticated evening register rules out ${nm} as the culprit.`],
 room:[`A verified inspection confirms the incident did not occur in the ${nm}.`,`The hotel's authenticated event record excludes the ${nm} as the incident location.`,`Independent records establish that the ${nm} was not the scene.`],
 weapon:[`The verified inventory establishes that the ${nm.toLowerCase()} was not the object involved.`,`An authenticated evidence review excludes the ${nm.toLowerCase()} from the incident.`,`A reliable exhibit record rules out the ${nm.toLowerCase()} as the object used.`]
 };
 return {id:cat+":"+id,category:cat,excludes:id,title:({suspect:"Corroborated account",room:"Verified location record",weapon:"Authenticated object record"})[cat],body:templates[cat][index%3]};
}
function prepare(s,rng=Math.random){
 need(s.phase==="lobby","The match already started.");need(s.players.length>=4&&s.players.length<=8,"Connect at least four players (maximum eight).");
 const roster=shuffle(s.config.roster.suspects,rng),pool=[];
 for(const cat of ["suspect","room","weapon"]){
  const ids=cat==="suspect"?s.config.roster.suspects:cat==="room"?M.rooms.map(r=>r.id):s.config.roster.weapons;
  ids.filter(id=>id!==s.solution[cat]).forEach((id,i)=>pool.push(clueFor(cat,id,i)));
 }
 const all=shuffle(pool,rng);s.clues=Object.fromEntries(all.map(c=>[c.id,c]));
 const usedCodes=new Set();
 s.players.forEach((p,i)=>{
  p.character=roster[i];p.clues=[all[i].id];p.ap=s.config.ap;p.done=false;p.solved=false;
  let n=Math.floor(rng()*10000);while(usedCodes.has(n))n=(n+1)%10000;usedCodes.add(n);
  p.code=String(n).padStart(4,"0");
  p.codeRooms=shuffle(M.rooms.filter(r=>r.id!=="lobby").map(r=>r.id),rng).slice(0,2);
 });
 const remaining=all.slice(s.players.length),roomOrder=shuffle(M.rooms.map(r=>r.id),rng);
 s.roomClues=Object.fromEntries(roomOrder.map(id=>[id,[]]));
 remaining.forEach((c,i)=>s.roomClues[roomOrder[i%roomOrder.length]].push(c.id));
 need(Object.values(s.roomClues).every(a=>a.length>=1),"Not enough unique room clues.");
 // Five distinct real facts, prioritizing otherwise private starting evidence.
 const hintPool=[...all.slice(0,s.players.length),...shuffle(remaining,rng)].slice(0,5);
 s.hints=hintPool.map((c,i)=>({id:"hint-"+(i+1),title:["A Forgotten Witness","An Independent Record","An Object Reconsidered","A Verified Connection","The Archivist's Last Intervention"][i],clue:c.id,released:false}));
 s.round=1;s.phase="active";record(s,"start",null,"Investigation opened. Each character received one private clue and a personal secret.");
 return s;
}
function expireTrades(s){
 const pending=s.trades.filter(t=>t.status==="pending");
 for(const t of pending){t.status="expired";record(s,"trade-expired",t.from,"An unanswered evidence exchange expired at the end of the round.");}
}
function finish(s,reason){
 if(s.phase==="finished")return;
 if(s.phase==="lobby")throw Error("Start the match first.");
 if(s.tribunal){s.tribunal=null;}
 expireTrades(s);s.phase="finished";s.finishReason=reason;
 record(s,"finish",null,"Investigation closed. The hidden solution and replay are now public.");
}
function nextRound(s,forced=false){
 need(s.phase==="active","Resolve the Tribunal before advancing.");
 if(s.players.every(p=>p.solved)){finish(s,"All investigators solved the case.");return;}
 expireTrades(s);s.round++;
 for(const p of s.players){p.ap=p.solved?0:s.config.ap;p.done=!!p.solved;p.messagesThisRound=0;}
 record(s,"round",null,(forced?"Game Master advanced":"Everyone completed")+" the round. Round "+s.round+" begins.");
}
function maybeAdvance(s){if(s.phase==="active"&&s.players.length&&s.players.every(p=>p.done||p.solved))nextRound(s);}
function active(s,p,cost=0){
 need(s.phase==="active","The investigation is paused or has ended.");
 need(!p.solved&&!p.done,"Your turn is finished. Wait for the next round.");
 need(p.ap>=cost,"Not enough action points.");
}
function spend(s,p,cost){p.ap-=cost;need(p.ap>=0,"Not enough action points.");if(p.ap===0)p.done=true;}
function addClue(p,id){if(p.clues.includes(id))return false;p.clues.push(id);return true;}
function getClue(s,id){const c=s.clues[id];need(c,"Unknown evidence.");return c;}
function clueNames(s,ids){return ids.map(id=>s.clues[id]?.body).filter(Boolean).join(" ");}
function move(s,p,data){
 active(s,p,1);need(Array.isArray(data.to)&&data.to.length===2&&M.inBounds(...data.to),"Select a valid tile.");
 const path=M.route([p.x,p.y],data.to,data.useStairs!==false);
 need(path&&path.cost>0,"Choose a different reachable square.");need(p.ap>=path.cost,"Not enough AP for that route.");
 const [fromX,fromY]=[p.x,p.y];[p.x,p.y]=path.to;spend(s,p,path.cost);
 record(s,"move",p.id,p.nickname+" moved "+path.steps.length+" step(s) to "+(currentRoom(p)?.name||"the corridor")+" for "+path.cost+" AP"+(path.shortcuts?" using a staircase.":"."),
 {path:{from:[fromX,fromY],steps:path.steps.map(e=>({x:e.x,y:e.y,kind:e.kind,cost:e.cost})),to:path.to,seat:p.seat}});
 return "Moved for "+path.cost+" AP.";
}
function search(s,p){
 active(s,p,COST.search);const r=currentRoom(p);need(r,"Enter a room to investigate.");need(!p.searched.includes(r.id),"You already investigated this room.");
 p.searched.push(r.id);const fresh=(s.roomClues[r.id]||[]).filter(id=>addClue(p,id));const parts=[];
 p.codeRooms.forEach((id,i)=>{if(id===r.id&&!p.fragments.includes(i)){p.fragments.push(i);parts.push(i+1);}});
 spend(s,p,COST.search);
 record(s,"search",p.id,p.nickname+" investigated "+r.name+". "+(fresh.length?clueNames(s,fresh):"The room's evidence was already in the dossier.")+(parts.length?" Recovery fragment "+parts.join(", ")+" discovered.":""),
 {publicText:p.nickname+" investigated "+r.name+".",revealText:p.nickname+" investigated "+r.name+". "+(fresh.length?clueNames(s,fresh):"No new evidence.")+(parts.length?" Found a personal recovery fragment.":"")});
 return "Investigation complete: "+fresh.length+" new clue(s)"+(parts.length?", recovery fragment found.":".");
}
function note(s,p,data){
 active(s,p,COST.note);const r=currentRoom(p);need(r,"Leave suspicions inside a room.");const message=text(data.text);need(message.length>=3,"Write a suspicion first.");
 need(s.notes.length<240,"The rumor board is full for this match.");
 const n={id:s.notes.length+1,room:r.id,author:p.id,by:p.nickname,character:byCharacter(p)?.name,round:s.round,text:message};s.notes.push(n);spend(s,p,COST.note);
 record(s,"rumor",p.id,p.nickname+" left an unverified rumor in "+r.name+": "+message,{publicText:p.nickname+" left a suspicion note in "+r.name+"."});
 return "Your unverified suspicion was posted in "+r.name+".";
}
function trade(s,p,data){
 active(s,p,COST.trade);const other=player(s,data.target);need(other&&other.id!==p.id&&!other.solved&&sameRoom(p,other),"Choose another active character in the same room.");
 const kind=data.kind==="offer"?"offer":"request",message=text(data.message);
 if(s.config.mode==="online")need(message.length>=4,"Write an English message about your evidence exchange.");
 else need(data.spoken===true,"Discuss the exchange in English before confirming.");
 need(!s.trades.some(t=>t.status==="pending"&&t.from===p.id&&t.to===other.id),"An exchange with this character is already pending.");
 let clue=null;
 if(kind==="offer"){need(p.clues.includes(data.clue),"You can only offer evidence in your dossier.");need(!other.clues.includes(data.clue),"The recipient already has that evidence.");clue=data.clue;}
 const t={id:s.nextTrade++,from:p.id,to:other.id,kind,clue,message:message||"Spoken English discussion confirmed.",status:"pending",round:s.round,room:currentRoom(p).id,reply:""};
 s.trades.push(t);spend(s,p,COST.trade);
 record(s,"trade-request",p.id,p.nickname+" "+(kind==="offer"?"offered evidence to ":"requested evidence from ")+other.nickname+". Message: "+t.message,{publicText:p.nickname+" initiated an evidence exchange with "+other.nickname+".",revealText:p.nickname+" initiated an evidence exchange with "+other.nickname+"."});
 return "Evidence exchange sent.";
}
function respondTrade(s,p,data){
 need(s.phase==="active","Wait for the Tribunal to finish.");const t=s.trades.find(t=>t.id===data.trade&&t.to===p.id&&t.status==="pending");need(t,"This exchange is no longer pending.");
 const other=player(s,t.from);
 if(data.accept!==true){
  t.status="declined";t.reply=text(data.reply);record(s,"trade-decline",p.id,p.nickname+" declined an evidence exchange from "+name(s,t.from)+".");return "Exchange declined.";
 }
 need(sameRoom(p,other)&&!other.solved&&!p.solved,"Both characters must still be in the same room.");
 if(s.config.mode==="online")need(text(data.reply).length>=3,"Respond in English before confirming.");
 else need(data.spoken===true,"Confirm the spoken English exchange.");
 const clue=t.kind==="offer"?t.clue:data.clue,source=t.kind==="offer"?other:p,target=t.kind==="offer"?p:other;
 need(source.clues.includes(clue),"Choose evidence the source actually has.");
 need(addClue(target,clue),"That evidence is already in the recipient's dossier. Choose a different clue or decline.");
 t.status="accepted";t.clue=clue;t.reply=text(data.reply)||"Spoken English confirmed.";
 record(s,"trade",p.id,source.nickname+" shared verified evidence with "+target.nickname+": "+getClue(s,clue).body+" Reply: "+t.reply,
 {publicText:source.nickname+" shared verified evidence with "+target.nickname+".",revealText:source.nickname+" shared verified evidence with "+target.nickname+": "+getClue(s,clue).body});
 return "Verified evidence transferred.";
}
function redeem(s,p,data){
 active(s,p,COST.safe);need(currentRoom(p)?.id==="lobby","Return to the lobby safe.");need(p.accusations===1&&!p.redeemed,"The safe is only available after your first incorrect accusation.");
 need(p.fragments.length===2,"Discover both personal code fragments first.");need(String(data.code)===p.code,"Incorrect combination. Consult your two fragments.");
 p.redeemed=true;spend(s,p,COST.safe);record(s,"redemption",p.id,p.nickname+" unlocked the Redemption Safe and recovered one final accusation.");
 return "Accusation privilege restored. One attempt remains.";
}
function accuse(s,p,data){
 active(s,p,COST.accuse);need(currentRoom(p)?.id==="lobby","Return to the lobby to summon the Tribunal.");
 need(p.accusations<(p.redeemed?2:1),"You have no remaining final accusations.");
 const theory={suspect:data.suspect,room:data.room,weapon:data.weapon};
 need(s.config.roster.suspects.includes(theory.suspect)&&M.rooms.some(r=>r.id===theory.room)&&s.config.roster.weapons.includes(theory.weapon),"Choose all three valid possibilities.");
 spend(s,p,COST.accuse);p.accusations++;s.phase="tribunal";s.tribunal={by:p.id,theory,round:s.round};s.tribunalResult=null;
 const desc=label("suspect",theory.suspect)+" · "+label("room",theory.room)+" · "+label("weapon",theory.weapon);
 record(s,"tribunal",p.id,p.nickname+" summoned the Tribunal: "+desc+".",{publicText:p.nickname+" summoned the Tribunal.",revealText:p.nickname+" summoned the Tribunal: "+desc+"."});
 return "Tribunal summoned. Everyone temporarily gathers in the lobby.";
}
function verdict(s){
 need(s.phase==="tribunal"&&s.tribunal,"No Tribunal is pending.");
 const t=s.tribunal,p=player(s,t.by);const correct=["suspect","room","weapon"].every(k=>s.solution[k]===t.theory[k]);
 s.phase="active";s.tribunal=null;
 if(correct){
  p.solved=true;p.done=true;p.ap=0;s.winners.push({id:p.id,nickname:p.nickname,character:p.character,round:s.round,rank:s.winners.length+1});
  record(s,"verdict",p.id,p.nickname+" submitted the correct accusation.",{publicText:s.config.finishOnSolve?p.nickname+" solved the case.":"The Tribunal has concluded. The investigation continues."});
  p.feedback={ok:true,text:"Correct accusation. You solved the case.",seq:null};
  s.tribunalResult={by:p.id,correct,publicText:s.config.finishOnSolve?p.nickname+" solved the case.":"The Tribunal concluded. Continue investigating."};
  if(s.config.finishOnSolve||s.players.every(x=>x.solved))finish(s,s.config.finishOnSolve?"First correct accusation.":"All investigators solved the case.");
 }else{
  p.feedback={ok:false,text:p.redeemed?"Incorrect accusation. Both attempts are spent.":"Incorrect accusation. Find your two recovery fragments and unlock the lobby safe.",seq:null};
  s.tribunalResult={by:p.id,correct:false,publicText:"The accusation was incorrect. The investigation resumes."};
  record(s,"verdict",p.id,p.nickname+" submitted an incorrect accusation. No partial correctness was disclosed.");
 }
 if(s.phase==="active")maybeAdvance(s);
}
function sendChat(s,p,data,host=false){
 need(["lobby","active","tribunal"].includes(s.phase),"Chat closes when the match ends.");
 const message=text(data.text);need(message.length>=1,"Write a message first.");
 const channel=data.channel==="gm"?"gm":"global";
 if(!host){need(p.messagesThisRound<20,"Chat limit reached for this round.");p.messagesThisRound++;}
 if(channel==="gm"){
  const target=host?player(s,data.target):p;need(target,"Choose a player for a private message.");need(s.gmChat.length<400,"Private chat limit reached.");
  s.gmChat.push({round:s.round,player:target.id,from:host?"Game Master":p.nickname,text:message});
  record(s,"private-chat",host?null:p.id,(host?"Game Master":p.nickname)+" privately messaged "+(host?target.nickname:"the Game Master")+": "+message,{publicText:"Private Game Master conversation.",chatPrivate:true});
 }else{
  need(s.chat.length<600,"Global chat limit reached.");
  s.chat.push({round:s.round,from:host?"Game Master":p.nickname,host,text:message,type:host?"announcement":"chat"});
  record(s,host?"announcement":"chat",host?null:p.id,(host?"Game Master":p.nickname)+": "+message);
 }
 return "Message sent.";
}
function releaseHint(s,id){
 need(s.phase==="active","Release hints during the investigation.");const h=s.hints.find(h=>h.id===id&&!h.released);need(h,"This intervention has already been released.");
 h.released=true;const c=getClue(s,h.clue);for(const p of s.players)addClue(p,c.id);
 s.chat.push({round:s.round,from:"Archivist",host:true,type:"hint",text:h.title+": "+c.body});
 record(s,"hint",null,"Archivist intervention: "+h.title+". "+c.body);
}
function playerCommand(s,id,op,data={}){
 const p=player(s,id);need(p,"Player not registered yet.");
 let result;
 switch(op){
 case "move":result=move(s,p,data);break;
 case "search":result=search(s,p);break;
 case "note":result=note(s,p,data);break;
 case "trade":result=trade(s,p,data);break;
 case "trade-response":result=respondTrade(s,p,data);break;
 case "redeem":result=redeem(s,p,data);break;
 case "accuse":result=accuse(s,p,data);break;
 case "done":active(s,p);p.done=true;record(s,"done",p.id,p.nickname+" ended their turn with "+p.ap+" AP remaining.");result="Turn finished.";break;
 case "chat":return sendChat(s,p,data);
 default:throw Error("Unknown player action.");
 }
 maybeAdvance(s);return result;
}
function hostCommand(s,op,data={},rng=Math.random){
 switch(op){
 case "start":prepare(s,rng);break;
 case "advance":nextRound(s,true);break;
 case "verdict":verdict(s);break;
 case "hint":releaseHint(s,data.id);break;
 case "chat":sendChat(s,null,data,true);break;
 case "finish":need(s.phase!=="tribunal","Resolve the Tribunal before closing the investigation.");finish(s,"Game Master ended the investigation.");break;
 default:throw Error("Unknown moderator action.");
 }
}
function applyBatch(original,members,queue,moderator=null,rng=Math.random){
 let s=clone(original);let changed=syncMembers(s,members),acks=[],hostError=null;
 for(const entry of queue||[]){
  const p=player(s,entry.player);let next=clone(s),result;
  try{
   need(p,"Wait for registration.");
   // Every game action includes the round visible when it was submitted. Chat/response are free and not stale except trade validation.
   if(!["chat","trade-response"].includes(entry.op))need(entry.data?.round===s.round,"That round has already ended.");
   result=playerCommand(next,entry.player,entry.op,entry.data||{});
   const np=player(next,entry.player);np.feedback={ok:true,text:result,seq:entry.seq};s=next;
  }catch(err){if(p)p.feedback={ok:false,text:err.message||"Action rejected.",seq:entry.seq};}
  acks.push(entry.seq);changed=true;
 }
 if(moderator){
  let next=clone(s);try{hostCommand(next,moderator.op,moderator.data||{},rng);s=next;changed=true;}catch(err){hostError=err.message;}
 }
 if(s.timeline.length>=1500&&s.phase==="active"){finish(s,"Match activity limit reached.");changed=true;}
 return {state:s,changed,acks,hostError};
}
function pubPlayer(s,p){
 const [x,y]=publicPosition(s,p);
 return {id:p.id,seat:p.seat,nickname:p.nickname,character:byCharacter(p)?.name||null,characterId:p.character,color:colors[p.seat],x,y,ap:p.ap,done:p.done,solved:p.solved};
}
function publicTimeline(s){return s.timeline.map(e=>({no:e.no,round:e.round,type:e.type,actor:e.actor,who:e.who,text:e.revealText,positions:e.positions,...(e.path?{path:e.path}:{})}));}
function packet(s){
 const c=s.config,finished=s.phase==="finished",tr=s.tribunal;
 const common={title,brief,phase:s.phase,round:s.round,config:{ap:c.ap,mode:c.mode,finishOnSolve:c.finishOnSolve},suspects:c.roster.suspects.map(id=>({id,name:label("suspect",id)})),rooms:M.rooms.map(r=>({id:r.id,name:r.name})),weapons:c.roster.weapons.map(id=>({id,name:label("weapon",id)})),
 players:s.players.map(p=>pubPlayer(s,p)),npc:c.roster.suspects.filter(id=>!s.players.some(p=>p.character===id)).map(id=>({id,name:label("suspect",id)})),chat:s.chat.slice(-80),recent:s.timeline.slice(-8).map(e=>({no:e.no,round:e.round,text:e.publicText})),
 tribunal:tr?{by:tr.by,who:name(s,tr.by),theory:c.finishOnSolve?clone(tr.theory):null}:null,tribunalResult:s.tribunalResult?{publicText:s.tribunalResult.publicText}:null};
 if(finished){common.solution=clone(s.solution);common.winners=clone(s.winners);common.finishReason=s.finishReason;common.timeline=publicTimeline(s);common.characterSecrets=s.players.map(p=>({nickname:p.nickname,character:byCharacter(p)?.name,secret:byCharacter(p)?.secret}));}
 const views={};
 for(const p of s.players){
  const room=currentRoom(p),current=room?.id||null;
  const visibleTrades=s.trades.filter(t=>t.from===p.id||t.to===p.id).slice(-30).map(t=>({id:t.id,from:t.from,to:t.to,fromName:name(s,t.from),toName:name(s,t.to),kind:t.kind,status:t.status,message:t.message,reply:t.reply,round:t.round,
    // An offered clue is not revealed to its recipient until they accept it.
    clue:(t.from===p.id||t.status==="accepted")&&t.clue?s.clues[t.clue]||null:null}));
  views[p.id]={id:p.id,secret:byCharacter(p)?.secret||null,clues:p.clues.map(id=>s.clues[id]),searched:[...p.searched],fragments:p.fragments.map(i=>({index:i,part:p.code.slice(i*2,i*2+2)})),accusations:p.accusations,remaining:(p.redeemed?2:1)-p.accusations,redeemed:p.redeemed,feedback:p.feedback,
   notes:s.phase==="active"&&current?s.notes.filter(n=>n.room===current):[],trades:visibleTrades,gmChat:s.gmChat.filter(m=>m.player===p.id).slice(-60)};
 }
 return {phase:s.phase,host:clone(s),public:common,views};
}
function exportMatch(s){need(s.phase==="finished","Finish the match first.");return {format:"abyssal-case-files-07",title,config:clone(s.config),solution:clone(s.solution),players:s.players.map(p=>({seat:p.seat,nickname:p.nickname,character:p.character,clues:p.clues,accusations:p.accusations,redeemed:p.redeemed,solved:p.solved})),winners:clone(s.winners),clues:clone(s.clues),roomClues:clone(s.roomClues),timeline:clone(s.timeline),finished:s.finishReason};}
const api={M,suspects,weapons,colors,COST,title,brief,label,draft,newGame,syncMembers,prepare,playerCommand,hostCommand,applyBatch,packet,exportMatch,publicTimeline,clone};
g.AA_CASE_ENGINE=api;if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
