(function(g){
"use strict";
const DATA=g.AA_LIVE_CASES || (typeof require==="function"?require("./live-data.js"):[]);
const copy=o=>JSON.parse(JSON.stringify(o)), clamp=n=>Math.max(0,Math.min(10,n));
const scenario=s=>DATA.find(c=>c.id===s.caseId);
const name=(s,role)=>s.names[role]||scenario(s).roles[role];
const current=s=>s.round===5?null:scenario(s).scenes[s.round-1];
const PASS={id:"pass",label:"No decision submitted",tag:"pass",casePoints:0,escape:0};
const counter={talk:"bluff",check:"decoy",contain:"rush",protect:"pressure"};
function newGame(id,names={},random=Math.random){
 const c=DATA.find(x=>x.id===id);if(!c)throw Error("Unknown scenario");
 const culprit=Math.min(2,Math.floor(random()*3)),wrong=[0,1,2].filter(n=>n!==culprit);
 if(random()<.5)wrong.reverse();
 return {version:1,caseId:id,names:{i:String(names.i||c.roles.i).slice(0,40),r:String(names.r||c.roles.r).slice(0,40)},culprit,wrong,round:0,phase:"lobby",strength:1,escape:0,clues:[],power:{i:true,r:true},timeline:[],event:null,privateFeedback:{i:"",r:""},publicUpdate:"",rumor:"",outcome:null};
}
function openNext(original){
 const s=copy(original);if(!["lobby","review"].includes(s.phase)||s.round>=5)throw Error("Cannot open another round.");
 s.round++;s.phase="open";s.privateFeedback={i:"",r:""};s.publicUpdate="";s.rumor="";
 const last=s.timeline.at(-1);
 if(s.round===1)s.event={kind:"opening",title:"The incident begins",text:"You have one simultaneous decision this round. Discuss before you commit."};
 else if(s.round===5)s.event={kind:"final",title:"The final decision",text:"The investigators must commit to a suspect. Both teams can still use any unspent special ability."};
 else if(s.round===3)s.event={kind:"negotiation",title:"An unexpected offer",text:"Both teams may independently accept a fictional exchange: information for time. It succeeds only if both choose the deal."};
 else if(s.escape>=5)s.event={kind:"chase",title:"Time is running out",text:"The opposition is making rapid progress. Containment actions are one point stronger this round."};
 else if(last?.countered)s.event={kind:"cooperation",title:"A witness steps forward",text:"A successful response encourages a neutral participant to speak. Interview actions gain one extra case point."};
 else if(last?.rTag==="pressure"||last?.rTag==="bluff")s.event={kind:"dispute",title:"A public dispute erupts",text:"Concerned guests demand answers. Reassurance and public briefing actions gain one extra case point."};
 else if(last?.rTag==="decoy")s.event={kind:"contradiction",title:"Conflicting reports",text:"A new contradiction appears in the public story. Record checks are one point stronger this round."};
 else s.event={kind:"opening",title:"A quiet opening",text:"The teams have a chance to reconsider their strategy. Your next decision will change the balance."};
 return s;
}
function roundOptions(s,role){
 if(s.phase!=="open")return [];
 const c=scenario(s);
 if(s.round===5){
  if(role==="r")return c.finalR.map(copy);
  return c.suspects.map((label,i)=>({id:"accuse-"+i,label:"Accuse "+label,desc:c.suspectTraits[i]+". Select only if your evidence supports it.",tag:"accuse",casePoints:0,escape:-1,suspect:i}));
 }
 let options=current(s)[role].map(copy);
 // The encounter can change the available moves, not just their numerical rewards.
 if(s.round===3){
  if(role==="i")options[3]={id:"deal",label:"Offer a negotiated exchange",desc:"If both teams agree, gain a genuine clue and 2 case strength, but rivals gain 2 mission progress. If rejected, lose the opportunity.",tag:"deal",casePoints:0,escape:0};
  else options[3]={id:"deal",label:"Accept an information-for-time exchange",desc:"If investigators also agree, concede an authentic clue for 2 mission progress. If they refuse, gain nothing.",tag:"deal",casePoints:0,escape:0};
 }else if(s.round===4){
  if(role==="r")options[2]={id:"final-gamble",label:"Make a desperate final gamble",desc:"Gain 3 mission progress if not contained, but strengthen the case and risk exposing an independent clue.",tag:"rush",casePoints:1,escape:3};
 }else if(s.round===2&&role==="i"){
  if(s.event.kind==="cooperation")options[3]={id:"follow-witness",label:"Follow the new witness's account",desc:"Gain an independent lead and case strength, but give the rival team more time.",tag:"talk",casePoints:2,escape:1,clue:true};
  else if(s.event.kind==="dispute")options[3]={id:"public-qna",label:"Host a spontaneous public Q&A",desc:"Build case strength and neutralize a pressure tactic; no new suspect exclusion.",tag:"protect",casePoints:3,escape:0};
  else if(s.event.kind==="contradiction")options[3]={id:"challenge-claim",label:"Challenge a specific disputed claim",desc:"Strong case-building move that exposes a decoy without repeating a clue.",tag:"check",casePoints:3,escape:0};
  else if(s.event.kind==="chase")options[3]={id:"emergency-hold",label:"Spend your evidence time on an emergency hold",desc:"Slow mission progress by three, at the cost of one case point.",tag:"contain",casePoints:-1,escape:-3};
 }
 return options.map(o=>{
  const a=copy(o);
  if(role==="i"){
   if(s.event.kind==="chase"&&a.tag==="contain"){a.escape--;a.desc+=" Event bonus: one extra containment point.";}
   if(s.event.kind==="cooperation"&&a.tag==="talk"||s.event.kind==="dispute"&&a.tag==="protect"||s.event.kind==="contradiction"&&a.tag==="check"){a.casePoints++;a.desc+=" Event bonus: one extra case point.";}
  }
  return a;
 });
}
function getAction(s,role,selection){
 if(!selection)return PASS;
 return roundOptions(s,role).find(o=>o.id===selection.id)||PASS;
}
function resolve(original,submissions={},teacherNote=""){
 const s=copy(original);if(s.phase!=="open")throw Error("No round is open.");
 const c=scenario(s),i=getAction(s,"i",submissions.i),r=getAction(s,"r",submissions.r);
 const iPower=i.id!=="pass"&&s.power.i&&submissions.i?.power===true;
 const rPower=r.id!=="pass"&&s.power.r&&submissions.r?.power===true;
 if(iPower)s.power.i=false;if(rPower)s.power.r=false;
 const matched=counter[i.tag]===r.tag&&i.id!=="pass"&&r.id!=="pass";
 const starting={strength:s.strength,escape:s.escape};
 let caseDelta=i.casePoints+(matched?0:r.casePoints)+(matched?1:0)+(iPower?1:0);
 let escapeDelta=i.escape+r.escape-(matched?1:0)+(rPower?1:0);
 const grants=[];
 const negotiated=i.tag==="deal"&&r.tag==="deal";
 if(negotiated){caseDelta+=2;escapeDelta+=2;}
 else if(i.tag==="deal")caseDelta-=1;
 else if(r.tag==="deal")caseDelta+=1;
 // Independent exclusion facts; each is yielded once. Further research builds case rather than echoing facts.
 function discover(reason){
   if(s.clues.length>=2){caseDelta++;return;}
   const excluded=c.suspects[s.wrong[s.clues.length]];
   const title=s.clues.length===0?"Independent witness record":"Authenticated supporting record";
   const clue={title,body:c.clueText[s.clues.length].replace("{excluded}",excluded),source:reason,round:s.round};
   s.clues.push(clue);grants.push(clue);
 }
 if(negotiated)discover("Mutually accepted information-for-time exchange");
 else if(i.clue)discover("Investigator action: "+i.label);
 // A high-risk rush exposes a clue only if not stopped, and a power can expose one.
 if(r.tag==="rush"&&!matched&&s.round<5&&r.id!=="pass"&&!i.clue)discover("An authentic trace exposed by a risky rival move");
 if(iPower&&s.round<5&&!i.clue)discover("Investigator special ability");
 if(rPower&&s.round<5&&!i.clue&&!iPower&&r.tag!=="rush")discover("An authentic trace exposed by a rival special ability");
 if(i.id==="pass")caseDelta-=1;
 const correct=s.round===5&&i.suspect===s.culprit;
 if(s.round===5&&correct)caseDelta+=2;
 s.strength=clamp(s.strength+caseDelta);s.escape=clamp(s.escape+escapeDelta);
 s.rumor=r.rumor&&!matched?"An unnamed participant insists the established account is misleading. This is an unconfirmed claim, not evidence.":"";
 const display=negotiated?"Both sides accepted a fictional exchange: information was shared in return for more mission time.":i.tag==="deal"||r.tag==="deal"?"An unexpected offer was made, but the two teams did not agree.":matched?"A timely response neutralized the opposing move.":r.id==="pass"?"The rival team made no move before the deadline.":i.id==="pass"?"The investigation stalled when no decision was submitted.":escapeDelta>0?"The opposing team gained momentum while the investigation continued.":escapeDelta<0?"The investigation slowed the opposing team's progress.":"Both sides held their ground.";
 s.publicUpdate=display+" Case strength "+starting.strength+" → "+s.strength+"; mission progress "+starting.escape+" → "+s.escape+".";
 s.privateFeedback.i=i.label+". "+(negotiated?"The rival team accepted the exchange. ":i.tag==="deal"?"The rival team declined the exchange. ":"")+(matched?"Your approach countered the opposing move. ":"")+(grants.length?grants.length+" new independent clue(s) added.":i.clue?"No new exclusion remains; your research strengthened the case.":"No new clue from this move.");
 s.privateFeedback.r=r.label+". "+(negotiated?"The investigators accepted the exchange. ":r.tag==="deal"?"The investigators declined the exchange. ":"")+(matched?"The investigators countered your move.":"Your move resolved.")+(rPower?" Your special ability was spent.":"")+(grants.length&&r.tag==="rush"?" A genuine clue may have escaped your control.":"");
 s.timeline.push({round:s.round,event:s.event.title,scene:s.round===5?"Final confrontation":current(s).title,investigator:i.label,rival:r.label,iPower,rPower,iTag:i.tag,rTag:r.tag,countered:matched,negotiated,caseBefore:starting.strength,caseAfter:s.strength,escapeBefore:starting.escape,escapeAfter:s.escape,clues:grants,rumor:s.rumor,publicUpdate:s.publicUpdate,teacherNote:String(teacherNote||"").slice(0,1000)});
 if(s.round===5){
  const solved=correct&&s.strength>=4&&s.clues.length>=1,escaped=s.escape>=8;
  s.outcome={correct,solved,escaped,accused:i.suspect===undefined?"No accusation":c.suspects[i.suspect],actual:c.suspects[s.culprit],winner:escaped?c.roles.r+" win · mission achieved":solved?c.roles.i+" win · case solved and mission stopped":!correct?c.roles.r+" win · wrong or missing accusation":"Draw · correct accusation, insufficient supporting case",explanation:escaped?"The mission meter reached 8 or more.":solved?"The correct suspect was identified with at least 4 case strength and an independent clue, and the mission was stopped.":!correct?"The investigators did not identify the hidden culprit.":"The culprit was identified, but the investigators lacked 4 case strength or an independent clue."};
  s.phase="finished";
 }else s.phase="review";
 return s;
}
function packet(s){
 const c=scenario(s),scene=s.round===0?{title:"Lobby",story:c.brief,question:"Introduce your team and discuss your objective."}:s.round===5?{title:"Final confrontation",story:c.finalStory,question:"Defend your conclusion in English."}:current(s);
 const common={title:c.title,genre:c.genre,brief:c.brief,round:s.round,phase:s.phase,names:s.names,roles:c.roles,strength:s.strength,escape:s.escape,scene:{title:scene.title,story:scene.story,question:scene.question},event:s.event,publicUpdate:s.publicUpdate,rumor:s.rumor};
 if(s.phase==="finished"){common.outcome=s.outcome;common.timeline=s.timeline;common.clues=s.clues;}
 const roleViews={};
 for(const role of ["i","r"]){
  roleViews[role]={...copy(common),role,objective:role==="i"?"Identify the hidden culprit, reach at least 4 case strength and collect at least one independent clue. Keep mission progress below 8.":"Protect your secret identity and reach 8 mission progress, or cause a wrong accusation.",secret:role==="r"?"Your hidden faction is "+c.suspects[s.culprit]+".":null,
   suspects:role==="i"?c.suspects.map((label,index)=>({label,trait:c.suspectTraits[index]})):[],
   clues:role==="i"?copy(s.clues):[],feedback:s.privateFeedback[role],powerAvailable:s.power[role],
   powerLabel:role==="i"?"Double-check (+1 case; may expose a distinct clue before the finale)":"High-risk gambit (+1 mission; may expose a distinct clue before the finale)",
   options:roundOptions(s,role).map(o=>({id:o.id,label:o.label,desc:o.desc}))};
 }
 return {round:s.round,phase:s.phase,host:copy(s),public:common,i:roleViews.i,r:roleViews.r};
}
const api={newGame,openNext,resolve,packet,roundOptions,scenarios:DATA};
g.AA_LIVE_ENGINE=api;if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
