/* Original fictional classroom scenes. All chase, deception and containment effects are abstract game mechanics. */
(function(g){
const I=(id,label,desc,tag,casePoints,escape=0,clue=false)=>({id,label,desc,tag,casePoints,escape,clue});
const R=(id,label,desc,tag,casePoints,escape,rumor=false)=>({id,label,desc,tag,casePoints,escape,rumor});
const scenes=[
{
 id:"museum", title:"The Midnight Heist", genre:"Mystery · Museum gala",level:"A2–B1+",
 brief:"At the Meridian Museum's gala, the Eye of Atlantis disappears. Three fictional guest societies are under suspicion. The investigators must uncover the accomplices before they complete their game-world escape. The thieves must protect their secret identity and finish their objective.",
 roles:{i:"Investigators",r:"Thieves"}, target:"the Eye of Atlantis",
 suspects:["Velvet Society","Clockwork Circle","Lantern Guild"],
 suspectTraits:["Hosts a themed masquerade event","Hosts a charity auction","Hosts an evening lecture"],
 clueText:[
  "{excluded} was presenting its own scheduled event when the disputed exhibit was accessible. The signed attendance statement independently clears that society.",
  "An authenticated curatorial record connects the incident to a different guest society. It rules out {excluded}."
 ],
 scenes:[
 {title:"The opening alarm",story:"The gala is interrupted by the announcement of a missing artifact. Guests demand answers and rumors begin circulating.",question:"What should we do first? Why?",
  i:[I("host","Interview the gala host","Pursue a credible lead; counters a confident false story.","talk",1,0,true),I("files","Compare the catalogue cards","Gain a distinct clue; counters fabricated claims.","check",1,0,true),I("hold","Request a temporary game hold","Reduce escape progress, but learn little about the culprit.","contain",0,-2),I("crowd","Reassure the guests","Protect confidence and case strength from a distraction.","protect",2,0)],
  r:[R("alibi","Offer a persuasive alibi","Advance slightly and challenge the interview.","bluff",-1,1,true),R("note","Plant a contradictory note","Reduce case strength unless investigators check it.","decoy",-2,1,true),R("rush","Rush the game escape meter","Fast progress, but a genuine lead can be exposed.","rush",0,2),R("gossip","Create gala chaos","Distract witnesses and weaken the case.","pressure",-2,1)]},
 {title:"A broken account",story:"A witness changes their story during a disagreement. An unexpected announcement gives both teams an opening.",question:"Who is trustworthy? Challenge a claim, not a person.",
  i:[I("witness","Ask the witness to explain the contradiction","A new independent lead; counters a false alibi.","talk",1,0,true),I("mark","Cross-check the time-stamped statement","Confirm an independent exclusion; counters a decoy.","check",1,0,true),I("pause","Call for a short fictional exhibit pause","Spend the round slowing the escape.","contain",1,-2),I("mediation","Mediate the argument","Protect the integrity of the group discussion.","protect",2,0)],
  r:[R("reassure","Defend a suspicious witness","Try to turn scrutiny into a public rumor.","bluff",-1,1,true),R("alternate","Introduce an alternative explanation","Create a conflicting claim; risks being challenged.","decoy",-2,1,true),R("advance","Push the escape clock","Advance rapidly; may expose a genuine lead.","rush",0,2),R("interruption","Demand a distraction vote","Erode confidence in the investigation.","pressure",-2,1)]},
 {title:"The unexpected interruption",story:"The museum announces a fictional emergency rehearsal. Some guests insist it is relevant; others say it is a coincidence.",question:"Choose between the new event and your previous theory.",
  i:[I("question","Question a neutral event actor","Seek an independent lead through conversation.","talk",1,0,true),I("program","Authenticate the rehearsal programme","Check the story against a written source.","check",2,0,true),I("hold-event","Pause the game escape route","Reduce the opposing team's progress.","contain",0,-2),I("protect-event","Organize a calm discussion","Prevent exaggeration from weakening your case.","protect",2,0)],
  r:[R("rehearsal","Claim the rehearsal explains everything","Introduce a persuasive but uncertain story.","bluff",-1,1,true),R("conflict","Challenge the programme's reliability","Try to undermine the evidence.","decoy",-2,1,true),R("gamble","Risk a rapid escape advance","Make progress at the cost of potential exposure.","rush",0,2),R("panic","Encourage a fictional public panic","Force the investigators to spend attention on reassurance.","pressure",-2,1)]},
 {title:"The closing bell",story:"The final gallery bell approaches. A new message offers a last opportunity to investigate or contain the escape.",question:"Which goal matters most at this point?",
  i:[I("final-talk","Ask one last independent witness","Recover missing information, if there is any.","talk",1,0,true),I("final-check","Authenticate the final message","Find a remaining distinct clue or strengthen the case.","check",2,0,true),I("final-hold","Use the last fictional containment token","Reduce escape progress by three.","contain",0,-3),I("final-protect","Defend the case in a public briefing","Strengthen the case against a disruption.","protect",2,0)],
  r:[R("last-alibi","Make a final appeal to the guests","Create a last disputed explanation.","bluff",-1,1,true),R("last-note","Challenge the final message","Weaken the case if the claim goes unchecked.","decoy",-2,1,true),R("last-rush","Attempt a bold escape advance","Gain two progress, risking another lead.","rush",0,2),R("last-chaos","Interrupt the public briefing","Apply final pressure to the case.","pressure",-2,1)]}
 ],
 finalStory:"The closing bell sounds. The investigators must name the responsible society. The thieves choose one final move.",
 finalR:[R("final-bluff","Defend your cover story","Gain one escape and challenge the case.","bluff",-1,1,true),R("final-decoy","Dispute the final conclusion","Try to weaken the case.","decoy",-2,1,true),R("final-rush","Push for escape","Gain two escape progress.","rush",0,2),R("final-pressure","Create a last fictional distraction","Weaken the case, advance once.","pressure",-2,1)]
},
{
 id:"hotel",title:"The Last Guest",genre:"Undercover mystery · Hotel gala",level:"A2–B1+",
 brief:"At an exclusive charity gala in the Grand Meridian Hotel, a confidential briefcase disappears. Three fictional guest delegations are suspected. An undercover investigation team must identify the infiltrators; the infiltrators must protect their cover and complete their secret game-world mission before the gala ends.",
 roles:{i:"Undercover investigators",r:"Infiltrators"},target:"the confidential briefcase",
 suspects:["Silver Delegation","Cedar Delegation","Marble Delegation"],
 suspectTraits:["Representatives of a research foundation","Representatives of an art foundation","Representatives of a charity committee"],
 clueText:[
  "The independent gala organizer confirms that {excluded} was attending a recorded presentation during the disputed incident.",
  "A signed conference review independently excludes {excluded} from the incident. The investigators can eliminate this delegation."
 ],
 scenes:[
 {title:"The missing briefcase",story:"A confidential briefcase vanishes just before a charity presentation. A hotel guest insists they saw something—but their account is incomplete.",question:"How do you establish what actually happened?",
  i:[I("concierge","Interview the concierge","Seek a neutral account; counters a false story.","talk",1,0,true),I("schedule","Review the conference schedule","Cross-check a distinct source; counters a misleading report.","check",1,0,true),I("hold","Request a fictional event hold","Slow the infiltrators' mission progress.","contain",0,-2),I("calm","Reassure concerned guests","Strengthen the case against public pressure.","protect",2,0)],
  r:[R("guest","Offer a confident guest account","Advance and circulate a contested story.","bluff",-1,1,true),R("schedule","Dispute the schedule","Introduce a conflicting report.","decoy",-2,1,true),R("rush","Advance the secret mission meter","Gain progress, risking exposure of evidence.","rush",0,2),R("drama","Create a dramatic disagreement","Distract the investigation through social pressure.","pressure",-2,1)]},
 {title:"The disputed invitation",story:"A receptionist discovers an invitation that does not match an earlier account. The investigation must decide whether to focus on a person or an independent record.",question:"Can an unreliable witness still provide useful information?",
  i:[I("guest-question","Ask a guest to explain the discrepancy","Seek an independent clue through questioning.","talk",1,0,true),I("verify-list","Authenticate the invitation list","Find a new source that may exclude a suspect.","check",1,0,true),I("hold","Ask for a short mission pause","Slow mission progress instead of investigating.","contain",1,-2),I("support","Support a neutral discussion","Build confidence and resist a distraction.","protect",2,0)],
  r:[R("alibi","Defend a guest's disputed invitation","Make a persuasive but unverified claim.","bluff",-1,1,true),R("rumor","Suggest a contradictory invitation story","Undermine the reliability of the case.","decoy",-2,1,true),R("rush","Push mission progress","Gain two progress, with a risk of exposure.","rush",0,2),R("pressure","Demand a public explanation","Put pressure on the investigators.","pressure",-2,1)]},
 {title:"The surprise announcement",story:"The gala presenter suddenly announces a fictional change to the programme. The guests react with confusion, and an independent observer offers to help.",question:"Which new information matters, and which might be a distraction?",
  i:[I("observer","Question the independent observer","Seek a remaining distinct lead.","talk",1,0,true),I("programme","Authenticate the announcement","Cross-check the programme; resist a false claim.","check",2,0,true),I("pause","Use the fictional event hold","Slow the mission by two.","contain",0,-2),I("brief","Give a neutral public briefing","Protect the case and keep the discussion focused.","protect",2,0)],
  r:[R("explain","Offer an alternative explanation","Try to shift the discussion toward a fictional claim.","bluff",-1,1,true),R("challenge","Dispute the announcement","Undermine case strength if not challenged.","decoy",-2,1,true),R("rush","Accelerate the mission","Gain two progress; may leave an authentic clue.","rush",0,2),R("interrupt","Interrupt the briefing","Use fictional social pressure to weaken the case.","pressure",-2,1)]},
 {title:"The final reception",story:"The event is almost over. An authenticated message has arrived, but pursuing it means giving up the last chance to slow the opposing team.",question:"Which matters more now: evidence or containment?",
  i:[I("final-talk","Ask the last independent guest","Seek missing evidence or strengthen the case.","talk",1,0,true),I("final-check","Authenticate the message","Cross-check a remaining lead or strengthen the case.","check",2,0,true),I("final-hold","Spend the last mission-hold token","Reduce mission progress by three.","contain",0,-3),I("final-brief","Explain your strongest evidence publicly","Protect case strength.","protect",2,0)],
  r:[R("cover","Defend your cover to the guests","Advance once and challenge case strength.","bluff",-1,1,true),R("challenge","Dispute the message","Reduce case strength if unchallenged.","decoy",-2,1,true),R("rush","Gamble on rapid progress","Gain two progress, risking exposure.","rush",0,2),R("pressure","Challenge the public briefing","Apply pressure and advance once.","pressure",-2,1)]}
 ],
 finalStory:"The charity gala is ending. The investigators must identify the infiltrating delegation; the rival team chooses its last gambit.",
 finalR:[R("final-bluff","Defend the delegation's cover","Gain one mission progress and challenge the case.","bluff",-1,1,true),R("final-decoy","Dispute the final evidence","Try to weaken case strength.","decoy",-2,1,true),R("final-rush","Advance the mission","Gain two mission progress.","rush",0,2),R("final-pressure","Demand one final public explanation","Apply pressure and advance once.","pressure",-2,1)]
}
];
g.AA_LIVE_CASES=scenes;if(typeof module!=="undefined")module.exports=scenes;
})(typeof window!=="undefined"?window:globalThis);
