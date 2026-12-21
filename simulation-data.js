// Original fictional scenarios. All evidence and scores are authored for this game.
const simulationCases = [
{
 id:'silent-lab', title:'The Silent Laboratory', difficulty:'Initiate', focus:'Scientific reasoning • evidence analysis',
 summary:'A research sample has disappeared during a handover. Establish what actually happened before a colleague is blamed.',
 briefing:'You arrive at a university plant-science laboratory. A tray containing a nonhazardous batch of seedlings cannot be found on its assigned shelf. The inventory marks it as present. A confident lab assistant says a trainee removed it; another witness remembers the tray being transferred but cannot identify the destination. A report is due soon. Your role is to protect the integrity of the research, establish what can be verified and recommend a proportionate response.',
 credits:4,
 evidence:[
  {id:'inventory',name:'Inspect inventory and tray identifier',cost:1,text:'Inventory entry PL-27 is recorded as present. The entry was made before the afternoon handover, and the inventory has no record of later shelf changes.',quality:5,support:['reconcile','controlled']},
  {id:'witness',name:'Interview the second witness',cost:1,text:'The witness saw two covered trays travel toward the growth room. They could not read the identifiers and do not know who moved them.',quality:4,support:['reconcile','controlled']},
  {id:'assistant',name:'Question the confident assistant',cost:1,text:'The assistant did not personally see the trainee remove PL-27. Their conclusion came from another student who saw the trainee carrying a similar tray.',quality:5,support:['reconcile','controlled']},
  {id:'handover',name:'Review the handover sheet',cost:1,text:'An unsigned notation says two trays were moved for uniform light exposure. The listed identifiers are incomplete, so it cannot establish that PL-27 was among them.',quality:5,support:['reconcile','controlled']},
  {id:'lookalike',name:'Inspect the two trays in the growth room',cost:2,requires:['handover'],text:'Both trays have indistinguishable seedlings. One has a partial handwritten label that could match PL-27, but no unique identifier remains readable.',quality:5,support:['reconcile','controlled']},
  {id:'rumor',name:'Ask the student group what they heard',cost:1,text:'Several students repeat the same claim that the trainee lost the tray. None saw the removal. All accounts trace back to the assistant.',quality:1,support:[]},
  {id:'comparison',name:'Experimental comparison record',text:'A retained reference photograph shows PL-27 and a neighboring tray had different label layouts. A photograph is useful but not enough to establish identity without the original identifier or a reliable chain of custody.',quality:5,support:['reconcile','controlled']},
  {id:'audit',name:'Independent audit trail',text:'The inventory software records an automated status import before the handover, not a manual confirmation of the shelf location. The apparent contradiction is explained without attributing misconduct.',quality:5,support:['reconcile','controlled']},
  {id:'counterfactual',name:'Counterfactual verification',text:'A separate transfer log confirms that a staff member moved two trays, but their IDs were entered only after the transfer. The most useful remaining test is to reconcile physical identifiers against independent photographs and records.',quality:5,support:['reconcile','controlled']},
  {id:'careful',name:'Preserved handover evidence',text:'The supervisor isolates both candidate trays and retains the original records. Neither sample is relabeled. There is still insufficient evidence to attribute responsibility.',quality:5,support:['reconcile','controlled']},
  {id:'delay',name:'Unprotected records',text:'By the time someone checks the growth room, an unrelated routine relocation has occurred. You can still reconstruct the handover, but the original shelf arrangement is no longer reliable.',quality:3,support:['reconcile','controlled']},
  {id:'accusation',name:'Reaction to the accusation',text:'The trainee disputes the allegation and says they were moving a different tray. The conversation has become adversarial; the confident assistant admits they did not observe the alleged removal.',quality:3,support:['reconcile','controlled']}
 ],
 interventionPrompt:'What will you do before the report deadline?',
 interventions:[
  {id:'blame',label:'Record the trainee as responsible and ask them to replace the missing sample.',points:0,grant:'accusation',cost:1,feedback:'The accusation exceeded the evidence and made neutral fact-finding harder.'},
  {id:'preserve',label:'Preserve the records and candidate trays while documenting the discrepancy neutrally.',points:20,grant:'careful',cost:0,feedback:'Preserving the original evidence protects the research and avoids premature attribution.'},
  {id:'wait',label:'Wait for the next inventory cycle without changing the record or alerting the supervisor.',points:8,grant:'delay',cost:0,feedback:'Waiting avoided an unsupported accusation, but allowed relevant context to disappear.'}
 ],
 responsePrompt:'Given the evidence now available, what should the final report recommend?',
 responses:[
  {id:'assign',label:'Identify the trainee as the probable cause and resume using the candidate tray.',points:0,outcome:'The report claims responsibility and sample identity without sufficient evidence. The supervisor must reopen the incident.',feedback:'Confident repetition is not independent corroboration, and identity should not be guessed.'},
  {id:'reconcile',label:'Document the unresolved identity, reconcile physical identifiers and independent records, and use only verified samples.',points:40,outcome:'The report protects the dataset and supports a fair investigation. A verified identity can be restored later without inventing certainty.',feedback:'This distinguishes a missing location from missing identity and avoids blaming a person without independent support.'},
  {id:'discard',label:'Discard both candidate trays to eliminate uncertainty and close the incident without documenting it.',points:12,outcome:'The immediate discrepancy is removed, but research material and useful evidence are lost without justification.',feedback:'Precaution is reasonable; irreversible disposal and missing documentation are not proportionate here.'},
  {id:'controlled',label:'Use the counterfactual verification plan, quarantine ambiguous labels and specify evidence that would confirm or refute each identity.',points:40,requiresSkill:'l:axiom',outcome:'The supervisor accepts a structured verification plan while keeping the dataset protected.',feedback:'The legendary route turns competing explanations into a practical discriminating check.'}
 ],
 perks:[
  {key:'s:0',label:'Scientific Method · compare reference records',grant:'comparison'},
  {key:'s:15',label:'Deduction · trace the inventory discrepancy',grant:'audit'},
  {key:'s:30',label:'Composure · gain one inquiry credit',credits:1},
  {key:'l:axiom',label:'The Axiom · unlock a counterfactual verification route',grant:'counterfactual'}
 ],
 reflection:'Explain your leading hypothesis and its strongest rival. Describe which observations changed your conclusion, what remains unresolved, and what you would do differently in a real lab.'
},
{
 id:'negotiator', title:'The Negotiator', difficulty:'Adept',focus:'Social judgment • strategy',
 summary:'Two teachers need the same classroom at the same time. Resolve the conflict without treating assumptions as facts.',
 briefing:'At a language academy, two teachers have requested the only quiet multimedia room for a 60-minute session. Marisol says she cannot move her speaking assessment. Daniel says his group needs the projector. Reception has asked you, the academic coordinator, to resolve this quickly without compromising either student group. Both teachers are frustrated, and a third stakeholder has requested that the corridor remain quiet. You have limited time for inquiries before committing to a plan.',
 credits:4,
 evidence:[
  {id:'marisol',name:'Clarify Marisol’s requirements privately',cost:1,text:'Marisol needs a genuinely quiet environment and 20 minutes of uninterrupted recorded speaking per subgroup. The specific room is convenient, not an assessment requirement.',quality:5,support:['split','rehearse']},
  {id:'daniel',name:'Clarify Daniel’s requirements privately',cost:1,text:'Daniel needs video playback and subtitles for his first 25 minutes; group discussion can happen without a projector. His students have no fixed seating requirement.',quality:5,support:['split','rehearse']},
  {id:'equipment',name:'Check equipment with reception',cost:1,text:'A portable screen and speaker are available. A staff member can help install them, provided the arrangement is agreed before class begins.',quality:5,support:['split','rehearse']},
  {id:'availability',name:'Check room and corridor availability',cost:1,text:'A small quiet room can take one speaking subgroup at a time. The adjacent larger classroom is free for Daniel’s group, but its door needs to remain shut during playback.',quality:5,support:['split','rehearse']},
  {id:'student',name:'Ask about student accessibility and constraints',cost:2,requires:['marisol','daniel'],text:'One student needs written instructions before speaking, and another cannot stay late. A staggered plan must preserve full assessment time and end on schedule.',quality:5,support:['split','rehearse']},
  {id:'gossip',name:'Ask colleagues which teacher usually gets priority',cost:1,text:'Several colleagues express preferences for one teacher, but none know the actual requirements of the two scheduled activities.',quality:1,support:[]},
  {id:'interests',name:'Structured interests map',text:'Both teachers share a concern for student learning, but their constraints differ: acoustic quality versus audiovisual equipment. Neither has a demonstrated need for exclusive access to the multimedia room.',quality:5,support:['split','rehearse']},
  {id:'alternative',name:'Feasibility walkthrough',text:'A short equipment test confirms the portable setup can display captions clearly. A dry run suggests staggered speaking groups can complete the assessment on time.',quality:5,support:['split','rehearse']},
  {id:'scenario',name:'Contingency rehearsal',text:'If the portable equipment fails, the first 25 minutes can occur in the multimedia room while speaking starts in the quiet room. The alternative requires explicit agreement on transitions and noise.',quality:5,support:['split','rehearse']},
  {id:'joint',name:'Joint planning response',text:'Both teachers agree to compare practical options when their requirements are acknowledged. They ask for a clear timetable and backup plan.',quality:5,support:['split','rehearse']},
  {id:'priority',name:'Priority dispute',text:'Marisol challenges the allocation and asks reception to postpone her assessment. The disagreement escalates because the criteria were never clarified.',quality:3,support:['split','rehearse']},
  {id:'splitinitial',name:'Arbitrary compromise response',text:'The 30-minute division does not account for setup or uninterrupted assessment. Both teachers point out gaps that need to be corrected.',quality:3,support:['split','rehearse']}
 ],
 interventionPrompt:'How do you intervene while time is limited?',
 interventions:[
  {id:'priority',label:'Assign the room to the teacher who requested it first and tell the other to adapt.',points:3,grant:'priority',cost:1,feedback:'A consistent rule can help, but first-come priority ignored important activity requirements.'},
  {id:'half',label:'Divide the room into two equal 30-minute periods before checking practical constraints.',points:8,grant:'splitinitial',cost:0,feedback:'Equal time is not necessarily equitable when setup and assessment requirements differ.'},
  {id:'joint',label:'Bring both teachers into a short structured discussion of requirements and viable options.',points:20,grant:'joint',cost:0,feedback:'Clarifying interests before deciding makes a durable arrangement more likely.'}
 ],
 responsePrompt:'Which recommendation best protects both activities and their participants?',
 responses:[
  {id:'split',label:'Agree on staggered speaking groups, portable equipment, quiet-room arrangements and a timed backup with both teachers.',points:40,outcome:'The teachers receive a concrete, coordinated plan. The assessment and listening activity can proceed with clear responsibilities.',feedback:'The proposal meets underlying interests, respects constraints and explicitly checks feasibility.'},
  {id:'one',label:'Cancel one activity and prioritize whichever teacher has the larger class.',points:5,outcome:'Students lose scheduled practice unnecessarily, and the conflict is deferred rather than resolved.',feedback:'Group size alone does not establish which activity is more constrained.'},
  {id:'equal',label:'Require both teachers to share the multimedia room simultaneously without specific accommodations.',points:10,outcome:'Playback interferes with the speaking assessment. The nominal compromise creates practical problems.',feedback:'Sharing space is not a solution if the activities physically conflict.'},
  {id:'rehearse',label:'Use a rehearsed primary arrangement and agreed contingency trigger; verify the plan with both teachers and reception.',points:40,requiresSkill:'l:navigator',outcome:'The stakeholders agree to the schedule and a tested recovery plan. Responsibilities and decision triggers are explicit.',feedback:'The legendary route adds contingency rehearsal and transparent coordination.'}
 ],
 perks:[
  {key:'s:31',label:'Social Insight · map actual interests',grant:'interests'},
  {key:'s:16',label:'Perception · inspect the alternative room setup',grant:'alternative'},
  {key:'s:30',label:'Composure · gain one inquiry credit',credits:1},
  {key:'s:34',label:'Negotiation · gain one inquiry credit',credits:1},
  {key:'l:navigator',label:'The Navigator · unlock contingency rehearsal',grant:'scenario'}
 ],
 reflection:'Explain what each stakeholder actually needed. Compare your initial assumptions with the evidence, justify your selected arrangement, and identify a condition that would make you revise it.'
},
{
 id:'false-signal',title:'The False Signal',difficulty:'Expert',focus:'Probability • critical reasoning',
 summary:'A sudden decline in recorded student attendance may represent a serious problem — or a misleading measurement.',
 briefing:'A weekly attendance dashboard at a fictional school reports that 38% of students missed their scheduled sessions, up from 12% last week. Several staff members are worried that a curriculum change has damaged engagement. Administration needs a recommendation before making changes. You have a limited opportunity to examine the system, compare independent records and investigate competing explanations.',
 credits:4,
 evidence:[
  {id:'denominator',name:'Check the definition and denominator',cost:1,text:'This week’s dashboard counts booked sessions, including some duplicate reservations after rescheduling. Last week’s report counted only unique confirmed sessions.',quality:5,support:['validate','triangulate']},
  {id:'logs',name:'Inspect an independent attendance register',cost:1,text:'A sample of 30 unique confirmed sessions from one day shows 4 absences, close to the earlier rate. It is only a sample and does not establish the full-week rate.',quality:5,support:['validate','triangulate']},
  {id:'sync',name:'Review software change records',cost:1,text:'The attendance integration recently changed how rescheduled sessions are imported. Duplicate reservation identifiers are not automatically reconciled.',quality:5,support:['validate','triangulate']},
  {id:'feedback',name:'Review student and teacher feedback',cost:1,text:'Several students dislike the curriculum change, while others report no problem. Feedback is voluntary and not representative of the entire school.',quality:4,support:['validate','triangulate']},
  {id:'matched',name:'Build a matched sample of sessions',cost:2,requires:['denominator'],text:'Matching booking IDs against sign-in records in a 50-session subset yields a smaller discrepancy than the dashboard. The subset does not rule out a genuine attendance change elsewhere.',quality:5,support:['validate','triangulate']},
  {id:'viral',name:'Read an alarming message circulating among staff',cost:1,text:'The message repeats the 38% figure and attributes it to dissatisfaction. It contains no original data or independent comparison.',quality:1,support:[]},
  {id:'frequency',name:'Frequency table',text:'In a 100-booking example, duplicates can increase both apparent session count and reported absences even when the number of unique students who attended stays unchanged. Comparable definitions matter.',quality:5,support:['validate','triangulate']},
  {id:'sourcepath',name:'Source dependency trace',text:'The dashboard, automated report and staff message all depend on the same import. They are repetitions of one measurement, not independent confirmation.',quality:5,support:['validate','triangulate']},
  {id:'hidden',name:'Hidden contradiction',text:'For several rescheduled bookings, the new report stores both the original and replacement slot; the original is marked absent even though the replacement was attended. The size of this artifact across the whole week remains unknown.',quality:5,support:['validate','triangulate']},
  {id:'auditfirst',name:'Protected review window',text:'Administration agrees to delay broad changes until a matched record audit is completed. A temporary notice identifies the measurement limitation without claiming attendance is unchanged.',quality:5,support:['validate','triangulate']},
  {id:'rollback',name:'Reaction to a premature rollback',text:'Staff prepare to reverse the new curriculum. A data analyst then reports possible duplicate bookings, creating uncertainty about the rationale for the rollback.',quality:3,support:['validate','triangulate']},
  {id:'dismiss',name:'Reaction to dismissing the alert',text:'The integration may be faulty, but a teacher reports several unexplained absences. You still need to distinguish a real change from measurement error.',quality:3,support:['validate','triangulate']}
 ],
 interventionPrompt:'How do you respond to the alert before deciding the cause?',
 interventions:[
  {id:'rollback',label:'Immediately withdraw the new curriculum because the dashboard indicates a sharp decline.',points:0,grant:'rollback',cost:1,feedback:'A large measured change does not establish causation, especially when measurement definitions changed.'},
  {id:'dismiss',label:'Ignore the report on the assumption that software errors explain every absence.',points:5,grant:'dismiss',cost:0,feedback:'Measurement errors are a hypothesis, not evidence that all attendance problems are imaginary.'},
  {id:'audit',label:'Flag the report as provisional and initiate an independent, matched-record audit before broad changes.',points:20,grant:'auditfirst',cost:0,feedback:'This treats the signal seriously while avoiding overconfident interpretation.'}
 ],
 responsePrompt:'What should administration do next?',
 responses:[
  {id:'normal',label:'Announce the attendance rate is definitely normal because the small independent sample is close to last week.',points:12,outcome:'The sample is encouraging, but the announcement overstates what a small subset can establish.',feedback:'A sample cannot establish the full-population rate without an appropriate design and uncertainty analysis.'},
  {id:'cause',label:'Announce the curriculum caused the reported decline and use the original dashboard value as proof.',points:0,outcome:'A causal claim rests on potentially inconsistent measurement and risks prompting unnecessary changes.',feedback:'The claimed cause is not isolated from other explanations.'},
  {id:'validate',label:'Recompute attendance using consistent definitions, compare independent records, and investigate genuine absences before changing policy.',points:40,outcome:'Administration retains the current program provisionally while undertaking a clear validation process and targeted follow-up.',feedback:'The recommendation distinguishes a measurement artifact from an unresolved behavioral change.'},
  {id:'triangulate',label:'Use the independent-source trace to design a triangulated audit, including matched booking IDs and a representative check for actual absences.',points:40,requiresSkill:'l:lens',outcome:'The analyst receives a precise audit plan that can separate duplicate bookings from genuine absence patterns.',feedback:'The legendary route explicitly tests the source dependency and residual real-world uncertainty.'}
 ],
 perks:[
  {key:'s:1',label:'Numeracy · build a frequency table',grant:'frequency'},
  {key:'s:15',label:'Deduction · trace dependent sources',grant:'sourcepath'},
  {key:'s:32',label:'Metacognition · gain one inquiry credit',credits:1},
  {key:'s:4',label:'Probability · gain one inquiry credit',credits:1},
  {key:'l:lens',label:'The Clairvoyant Lens · expose a hidden contradiction',grant:'hidden'}
 ],
 reflection:'Explain the competing explanations for the alert. Identify the strongest independent evidence, what evidence is still missing, and how you would report uncertainty to administration without overstating your conclusion.'
}
];
