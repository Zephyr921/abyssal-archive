// Original classroom simulations, fictional characters and events.
const arenaCases = [
{
 id:'vanishing-masterpiece', title:'The Vanishing Masterpiece', level:'Initiate', english:'A2+', credits:4,
 tagline:'A painting is missing. Find out what happened before the exhibition opens.',
 briefing:'The doors of a small art gallery will open this evening. The famous painting The Golden Tide is missing from its frame. A security guard believes a visitor took it. A gallery worker says the painting was moved, but cannot remember its new location. You are the investigation team. You have a short time to find reliable information and decide what the gallery should do.',
 glossary:[['exhibition','a public show of art'],['frame','the object around a painting'],['receipt','a record that something was received']],
 clues:[
  {id:'guard',name:'Interview the security guard',cost:1,text:'The guard saw a visitor carrying a large flat bag. He did not see a painting inside it. He remembers the visitor asking for the gift shop.',weight:3,support:['verify','secure']},
  {id:'worker',name:'Speak to the gallery worker',cost:1,text:'The worker heard the manager tell someone to move artwork away from a room with a leaking pipe. The title of the artwork was not mentioned.',weight:5,support:['verify','secure']},
  {id:'register',name:'Read the artwork movement register',cost:1,text:'A note from this morning says “GT-17 — temporary storage.” The note is signed by the art technician. The painting’s original inventory code is GT-17.',weight:5,support:['verify','secure']},
  {id:'gift',name:'Check the gift shop receipt',cost:1,text:'The visitor bought a large poster in a flat bag. A receipt records the purchase. It does not prove what happened to the original painting.',weight:5,support:['verify','secure']},
  {id:'storage',name:'Inspect temporary storage with a staff member',cost:2,requires:['register'],text:'A protected artwork has the code GT-17 on its storage tag. Its condition and identity still need to be checked with the gallery records before display.',weight:5,support:['verify','secure']},
  {id:'rumor',name:'Read comments from visitors online',cost:1,text:'Several comments say “a thief in a black coat was seen.” They repeat the same unconfirmed story; nobody provides an independent observation.',weight:0,support:[]},
  {id:'observation',name:'Detail scan',text:'An older photograph shows the artwork’s inventory number and a small blue mark on its frame. These details offer a way to verify its identity.',weight:5,support:['verify','secure']},
  {id:'deduction',name:'Independent movement check',text:'The technician confirms the temporary transfer was authorized. The inventory code is the relevant link, not the size of a visitor’s bag.',weight:5,support:['verify','secure']},
  {id:'preserved',name:'Protected evidence',text:'Staff agree to keep records and storage tags unchanged while you check the inventory. The exhibition team can prepare the rest of the gallery.',weight:5,support:['verify','secure']},
  {id:'confronted',name:'Visitor complaint',text:'The visitor feels unfairly accused and shows their poster receipt. Staff lose time dealing with the complaint, but the painting remains unresolved.',weight:3,support:['verify','secure']},
  {id:'delayed',name:'Changing storage conditions',text:'A worker begins arranging temporary storage for several artworks. The original order of the items may no longer be reliable.',weight:3,support:['verify','secure']}
 ],
 prompt:'Guests will arrive soon. What is your first action?',
 interventions:[
  {id:'accuse',label:'Tell the visitor that the painting was stolen and demand an explanation.',points:0,grant:'confronted',cost:1,feedback:'The visitor’s appearance and bag were not proof of wrongdoing.'},
  {id:'preserve',label:'Ask staff to preserve records, keep the artwork safe and investigate the transfer.',points:20,grant:'preserved',feedback:'You protected the evidence and left room for different explanations.'},
  {id:'delay',label:'Wait for the manager to return without asking anyone to preserve the records.',points:8,grant:'delayed',feedback:'Avoiding an accusation was sensible, but delay made the evidence less reliable.'}
 ],
 finalPrompt:'What should the gallery do about the missing painting?',
 decisions:[
  {id:'blame',label:'Publish a notice saying the visitor is responsible for the missing artwork.',points:0,outcome:'The gallery makes an unsupported accusation and still has not verified the painting’s location.',feedback:'A large bag is not enough to prove what was inside it.'},
  {id:'verify',label:'Confirm the artwork’s inventory number and condition, document the transfer, and display it only after verification.',points:40,outcome:'The gallery protects the artwork and can resolve the discrepancy without unfairly blaming a visitor.',feedback:'Your plan separates identity, location and responsibility.'},
  {id:'replace',label:'Put a similar painting in the frame and tell guests nothing about the missing one.',points:8,outcome:'Guests see an artwork, but the gallery still cannot account for the original.',feedback:'Replacing a display does not resolve an inventory discrepancy.'},
  {id:'secure',label:'Use the independent movement check to reconcile the register, storage tag and photograph before reopening the display.',points:40,requires:'deduction',outcome:'The gallery receives a precise verification plan.',feedback:'The extra source helps connect the original artwork to its authorized transfer.'}
 ],
 skills:[{id:'observation',name:'Observation',price:2,grant:'observation',description:'Reveal a detail that can help verify identity.'},{id:'deduction',name:'Deduction',price:3,prereq:'observation',grant:'deduction',description:'Unlock an independent movement check and an extra recommendation.'},{id:'composure',name:'Composure',price:2,extra:1,description:'Gain one extra inquiry credit.'}],
 reflection:'What happened, what evidence supports your conclusion, and what should the gallery do next? What are you still unsure about?'
},
{
 id:'intergalactic-incident',title:'The Intergalactic Incident',level:'Adept',english:'A2–B1+',credits:5,
 tagline:'A confused alien ambassador arrives on Earth, demanding tacos. Save the diplomatic meeting.',
 briefing:'An alien ambassador named Zorb arrives at a world food festival. A translation machine displays: “GIVE US YOUR MOST VALUABLE RESOURCE: TACOS. YOUR ROUND OBJECTS MUST BE OFFERED.” Zorb is holding a glowing plate and making loud beeping sounds. A nervous organizer thinks the message is a threat. The festival cooks are worried that all their food will be taken. You must figure out what Zorb wants and make a peaceful agreement before the festival begins.',
 glossary:[['ambassador','a person who represents a place or group'],['translation','changing a message into another language'],['offer','something someone gives or suggests']],
 clues:[
  {id:'translator',name:'Check the translation machine',cost:1,text:'The machine uses a small dictionary. It translates the same alien word as “give,” “share” or “offer,” depending on the sentence. It may have interpreted a polite request as a command.',weight:5,support:['share','protocol']},
  {id:'gesture',name:'Ask Zorb to explain the glowing plate',cost:1,text:'Zorb uses pictures: a family sitting around a table, a taco, then Earth and another planet exchanging gifts. Zorb points at an empty plate and smiles.',weight:5,support:['share','protocol']},
  {id:'cook',name:'Interview the festival cooks',cost:1,text:'The cooks have enough ingredients to offer one small tasting portion to each visitor. They cannot prepare unlimited tacos, and they need to ask about unfamiliar ingredients first.',weight:5,support:['share','protocol']},
  {id:'sound',name:'Ask the sound technician about the beeping',cost:1,text:'A recording shows the beeping stops when Zorb touches the glowing plate. The sounds also appear in a recording of Zorb greeting a child. The sounds alone do not show hostility.',weight:4,support:['share','protocol']},
  {id:'menu',name:'Translate Zorb’s full pictorial menu',cost:2,requires:['gesture'],text:'The menu shows a single tasting plate offered in exchange for a small packet of alien seeds. It includes a symbol that means “please ask before trying.”',weight:5,support:['share','protocol']},
  {id:'social',name:'Read the festival’s viral posts',cost:1,text:'A post claims Zorb is building a giant taco museum and will confiscate every tortilla. It was written by an anonymous account and contains no evidence.',weight:0,support:[]},
  {id:'observation',name:'Observe the alien’s gift ceremony',text:'Zorb offers the glowing plate to the cook rather than taking food. Another drawing shows visitors offering small gifts in both directions.',weight:5,support:['share','protocol']},
  {id:'deduction',name:'Confirm the cultural meaning',text:'A bilingual guide identifies the request as an invitation to exchange a small local dish, not a demand for an unlimited supply. The parties can check dietary suitability before agreeing.',weight:5,support:['share','protocol']},
  {id:'calm',name:'Clarification conversation',text:'Zorb puts down the plate and asks, using pictures, “One taste? Friends?” The cooks say a small portion is possible if ingredients are agreed.',weight:5,support:['share','protocol']},
  {id:'supply',name:'Unexpected food order',text:'The cooks believe they must prepare hundreds of tacos and stop serving everyone else. Zorb looks confused by the enormous stack of plates.',weight:3,support:['share','protocol']},
  {id:'offended',name:'Misunderstood greeting',text:'Zorb interprets the organizer’s angry gesture as a refusal to welcome guests. A translator must now explain the misunderstanding.',weight:3,support:['share','protocol']}
 ],
 prompt:'How do you respond to Zorb’s request?',
 interventions:[
  {id:'order',label:'Tell the cooks to stop all other work and make as many tacos as possible.',points:5,grant:'supply',cost:1,feedback:'You responded before clarifying the quantity or meaning of the request.'},
  {id:'clarify',label:'Welcome Zorb, ask for clarification, and discuss what the cooks can safely offer.',points:20,grant:'calm',feedback:'You reduced tension and negotiated using actual information.'},
  {id:'reject',label:'Tell Zorb to leave because the translated message sounds like a threat.',points:0,grant:'offended',feedback:'You treated an uncertain translation as established hostile intent.'}
 ],
 finalPrompt:'What agreement should the festival organizers make?',
 decisions:[
  {id:'unlimited',label:'Promise to supply unlimited tacos to the alien delegation.',points:5,outcome:'The festival cannot meet the promise, and the cooks are unhappy.',feedback:'An agreement must respect practical limits.'},
  {id:'share',label:'Confirm the meaning and ingredients, agree on one tasting plate and a voluntary cultural exchange.',points:40,outcome:'Zorb happily shares a gift, the cooks keep serving visitors, and Earth celebrates its first interplanetary taco tasting.',feedback:'You resolved ambiguity, respected constraints and built cooperation.'},
  {id:'ban',label:'Cancel the festival and refuse all future contact because aliens are unpredictable.',points:0,outcome:'The misunderstanding remains unresolved and the festival closes.',feedback:'Uncertainty alone does not justify treating visitors as dangerous.'},
  {id:'protocol',label:'Use the confirmed gift ceremony to create a clear, limited exchange agreement with both parties.',points:40,requires:'deduction',outcome:'Earth and Zorb agree to a friendly food-exchange protocol.',feedback:'The verified cultural meaning makes the agreement more precise.'}
 ],
 skills:[{id:'observation',name:'Cultural perception',price:2,grant:'observation',description:'Reveal an additional observation about the ceremony.'},{id:'deduction',name:'Negotiation',price:3,prereq:'observation',grant:'deduction',description:'Unlock an independent interpretation and a special agreement.'},{id:'composure',name:'Composure',price:2,extra:1,description:'Gain one extra inquiry credit.'}],
 reflection:'What did Zorb probably want, and why? Explain the misunderstanding and propose an agreement that is fair to both sides.'
},
{
 id:'midnight-paradox',title:'The Midnight Paradox',level:'Expert',english:'B1+',credits:6,
 tagline:'Two hotel witnesses describe an impossible timeline. Reconstruct the sequence before drawing a conclusion.',
 briefing:'At the old Meridian Hotel, a guest reports that a sealed envelope vanished from the reception desk just before midnight. The receptionist says the envelope was sent to room 204 after midnight, and another guest insists that room 204’s occupant was already outside when the handover happened. A hallway clock appears to support that claim. The hotel owner wants a clear report, not an accusation. Your investigation team must compare sources, correct the timeline and decide what can actually be established.',
 glossary:[['timeline','events in time order'],['timestamp','a recorded time'],['handover','passing something to another person'],['discrepancy','a difference between records']],
 clues:[
  {id:'clock',name:'Compare the hallway clock with the reception clock',cost:1,text:'At the same moment, the reception system reads 12:15 a.m. The hallway clock reads 12:05 a.m. The hallway clock is ten minutes slow.',weight:5,support:['reconstruct','audit']},
  {id:'witness',name:'Interview the guest who watched the hallway',cost:1,text:'The guest saw the room 204 occupant walk toward the exit when the hallway clock read 11:58 p.m. They did not follow the occupant or see what happened outside.',weight:5,support:['reconstruct','audit']},
  {id:'delivery',name:'Read the reception handover record',cost:1,text:'The hotel system records an employee taking an envelope to room 204 at 12:04 a.m. The entry says “delivered to room,” not “received by the guest.”',weight:5,support:['reconstruct','audit']},
  {id:'caller',name:'Interview the guest who reported the envelope missing',cost:1,text:'The guest last saw the envelope at 11:50 p.m. and returned to the reception desk at 12:06 a.m. They guessed it vanished before midnight but did not observe the removal.',weight:4,support:['reconstruct','audit']},
  {id:'desk',name:'Check the authorized delivery instructions',cost:2,requires:['delivery'],text:'The envelope was marked for delivery to room 204. The desk clerk initialed the instruction. There is no independent confirmation that the intended recipient actually received it.',weight:5,support:['reconstruct','audit']},
  {id:'rumor',name:'Read a dramatic message from another guest',cost:1,text:'The message says a person with a dark coat stole something at midnight. Its author heard that story from the guest who reported the missing envelope.',weight:0,support:[]},
  {id:'observation',name:'Clock maintenance record',text:'The hallway clock was reported slow earlier in the evening. The reception system uses a separate clock, which was checked by the desk supervisor.',weight:5,support:['reconstruct','audit']},
  {id:'deduction',name:'Aligned timeline',text:'Correcting the hallway clock places the reported exit at 12:08 a.m., after the recorded 12:04 delivery. The sequence is possible, but delivery still does not establish receipt.',weight:5,support:['reconstruct','audit']},
  {id:'protected',name:'Preserved records',text:'The owner keeps the clock readings, handover record and original statements unchanged, and offers to contact the room occupant neutrally.',weight:5,support:['reconstruct','audit']},
  {id:'pressure',name:'Confrontation',text:'The occupant says nobody handed them an envelope personally. The receptionist points out that the record only says delivered to the room. The conversation becomes defensive.',weight:3,support:['reconstruct','audit']},
  {id:'assume',name:'Premature closure',text:'A worker points out that a delivery entry does not establish who received the envelope. The owner cannot yet close the report responsibly.',weight:3,support:['reconstruct','audit']}
 ],
 prompt:'What should the hotel do before closing its report?',
 interventions:[
  {id:'confront',label:'Confront the room occupant and accuse them of lying about the time.',points:0,grant:'pressure',cost:1,feedback:'The apparent timeline conflict was not enough to establish dishonesty.'},
  {id:'preserve',label:'Preserve the original records, compare the clocks and contact the occupant without accusing anyone.',points:20,grant:'protected',feedback:'You kept the sources intact and separated verification from blame.'},
  {id:'close',label:'Close the incident because reception recorded a delivery.',points:8,grant:'assume',feedback:'The delivery record is useful but does not prove receipt.'}
 ],
 finalPrompt:'What is the most defensible conclusion?',
 decisions:[
  {id:'lie',label:'The occupant must be lying because the hallway clock says they left before the delivery.',points:0,outcome:'The report relies on incompatible clocks and makes an unsupported accusation.',feedback:'Time sources must be compared before interpreting their apparent contradiction.'},
  {id:'reconstruct',label:'Correct the clock discrepancy, reconstruct the sequence and verify receipt separately; do not claim theft or confirmed receipt without evidence.',points:40,outcome:'The hotel produces a fair timeline report and a plan to verify the envelope’s receipt.',feedback:'This distinguishes chronology, authorization, delivery and receipt.'},
  {id:'safe',label:'The envelope was definitely received because the delivery record says it reached the room.',points:12,outcome:'The record is useful but the report overstates what it proves.',feedback:'Delivery and receipt are separate facts.'},
  {id:'audit',label:'Use the aligned timeline and preserved records to verify delivery and receipt independently.',points:40,requires:'deduction',outcome:'The owner receives a precise follow-up plan with corrected time references.',feedback:'The extra check resolves the apparent timing paradox while preserving uncertainty about receipt.'}
 ],
 skills:[{id:'observation',name:'Perception',price:2,grant:'observation',description:'Unlock an independent clock-maintenance record.'},{id:'deduction',name:'Temporal deduction',price:3,prereq:'observation',grant:'deduction',description:'Reveal a corrected timeline and unlock an additional conclusion.'},{id:'composure',name:'Composure',price:2,extra:1,description:'Gain one extra inquiry credit.'}],
 reflection:'Explain the timeline in your own words. Which sources are reliable, how do you explain the apparent contradiction, and what remains uncertain?'
}
];
