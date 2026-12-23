/* Original fictional classroom scenarios. All clues and sabotage are game mechanics. */
window.PURSUIT_CASES = [
{
 id:"heist", title:"The Midnight Heist", level:"A2–B1+", setting:"Museum mystery", target:"The Eye of Atlantis",
 brief:"At the Meridian Museum's midnight gala, the fictional Eye of Atlantis has vanished. Three guest groups had access to the exhibition. The investigators must identify the responsible group, the object's present hiding place and the story behind its disappearance. The thieves know the truth and want to leave before the closing bell.",
 roles:{investigator:"Museum investigators",saboteur:"The thieves"}, groups:["The Velvet Society","The Clockwork Circle","The Lantern Guild"],
 places:["The Moon Gallery","The Ocean Gallery","The Sculpture Court"], methods:["A staged exhibition mix-up","A fictional replica swap","A staged emergency rehearsal"],
 sources:[
 {id:"witness",title:"Interview witnesses",desc:"Ask people what they remember.",clues:[
 ["w1","Question the gala host","group","The host's signed invitation list connects {group} to the disputed exhibition appointment."],
 ["w2","Question the gallery guide","place","The guide's contemporaneous inventory note records a mysterious exhibit parcel in {place}."],
 ["w3","Question the event actor","method","The actor's rehearsal notes independently describe {method} as the cover story."]]},
 {id:"records",title:"Review records",desc:"Compare written accounts.",clues:[
 ["r1","Review the guest register","group","The independent event register identifies {group} as the group linked to the disputed exhibit."],
 ["r2","Review the exhibit index","place","The exhibit index records the object's current fictional holding location as {place}."],
 ["r3","Review the event programme","method","The revised official programme explicitly records {method}."]]},
 {id:"search",title:"Inspect the exhibition",desc:"Examine fictional exhibit game cards.",clues:[
 ["s1","Examine the group badge card","group","The authenticated badge card belongs to {group}; it is linked to the missing object's exhibit number."],
 ["s2","Examine the gallery marker","place","The object's unique catalogue marker matches the display card for {place}."],
 ["s3","Examine the exhibit description","method","The original description and the current display card reveal {method}."]]}
 ],
 publicPrompts:["What was the last thing your character remembers about the gala?","Which account sounds reliable, and why?","Challenge one statement without accusing anyone personally.","What is the difference between a fact and a suspicion?","What evidence would change your conclusion?"],
 rumor:["A fictional guest claims a rival group was involved.","An anonymous museum note names a different gallery.","A contradictory exhibit story begins circulating."],
 guardLabels:["Hold the closing bell","Request a museum-wide review","Secure the fictional exit token"],
 advanceLabels:["Advance quietly","Risk a dramatic distraction","Push the escape clock"],
 flavor:["A noisy gala crowd interrupts testimony.","A display announcement confuses the guests.","The fictional closing bell is rescheduled."]
},
{
 id:"signal", title:"The Last Transmission",level:"A2–B1+",setting:"Absurd space mystery",target:"The ship's Navigation Pineapple",
 brief:"The research ship S.S. Waffle has a problem: its Navigation Pineapple is missing, and the ship is drifting toward a suspicious planet made of cheese. Three alien delegations are aboard. The investigators must identify the infiltrators, find the pineapple and discover their fictional cover story. The aliens are trying to redirect the ship and escape to their home world before the final transmission.",
 roles:{investigator:"Ship investigators",saboteur:"Alien infiltrators"},groups:["The Galactic Pigeons","The Cosmic Toads","The Disguised Toasters"],
 places:["The Zero-Gravity Cafeteria","The Disco Observation Deck","The Interstellar Laundry"],methods:["A fake birthday drill","A fictional karaoke emergency","A staged pineapple festival"],
 sources:[
 {id:"witness",title:"Interview the crew",desc:"Question unreliable and reliable witnesses.",clues:[
 ["w1","Question Captain Waffle","group","Captain Waffle's signed crew diary identifies {group} as the delegation assigned to the disputed pineapple ceremony."],
 ["w2","Question the cafeteria robot","place","The robot's recorded announcement locates the strange pineapple parcel in {place}."],
 ["w3","Question the space DJ","method","The DJ's performance notes describe {method} as the cover story."]]},
 {id:"records",title:"Review ship records",desc:"Compare the official messages.",clues:[
 ["r1","Review the delegation list","group","The independent mission register connects {group} to the pineapple's disputed appointment."],
 ["r2","Review the cargo manifest","place","The authenticated cargo manifest records the pineapple in {place}."],
 ["r3","Review the broadcast schedule","method","The recorded ship schedule specifically identifies {method}."]]},
 {id:"search",title:"Inspect ship compartments",desc:"Examine the fictional ship's clue cards.",clues:[
 ["s1","Inspect the alien badge card","group","A verified badge card linked to the pineapple's mission number belongs to {group}."],
 ["s2","Inspect the glowing fruit marker","place","The pineapple's matching hologram marker names {place}."],
 ["s3","Inspect the party hologram","method","The original hologram and its caption reveal {method}."]]}
 ],
 publicPrompts:["What does your alien or crew character claim to have seen?","Which statement sounds suspicious, and why?","Ask the other team to explain a contradiction.","What information is still missing?","Defend a conclusion without relying on a rumor."],
 rumor:["A suspicious space pigeon blames a different delegation.","A talking mop reports a different compartment.","A karaoke broadcast gives a contradictory cover story."],
 guardLabels:["Pause the fictional launch clock","Request a shipwide crew review","Secure the final transmission token"],
 advanceLabels:["Advance the launch clock","Risk a dramatic space disco","Push the jump meter"],
 flavor:["A zero-gravity food fight interrupts testimony.","The ship announces a mandatory dance break.","A talking toaster requests a ceremonial recess."]
}
];
