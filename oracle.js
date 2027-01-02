/* Oracle — a public, read-only curriculum feed plus local study tools.
   No AI API call, note uploads, teacher code, or account secrets. */
(() => {
"use strict";
const cacheKey="abyssal-oracle-curriculum-v1";
const depths={initiate:{name:"Initiate",time:"5–10 min",detail:"Essentials + two examples"},adept:{name:"Adept",time:"15–25 min",detail:"Mechanisms, evidence and limitations"},master:{name:"Master",time:"30–60+ min",detail:"Critical reading and synthesis"}};
const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
const str=(x,max=12000)=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
const arr=(x,min,max,fn)=>Array.isArray(x)&&x.length>=min&&x.length<=max&&x.every(fn);
const paired=x=>Array.isArray(x)&&x.length===2&&x.every(y=>str(y,2000));
const link=x=>{if(!paired(x))return false;try{const u=new URL(x[1]);return u.protocol==="https:"&&!u.username&&!u.password}catch{return false}};
const guideOK=g=>isObj(g)&&arr(g.essentials,2,8,x=>str(x,1500))&&arr(g.examples,2,5,x=>str(x,2500))&&["mechanism","evidence","limits","quickTask"].every(k=>str(g[k]))&&arr(g.master,1,6,x=>str(x,2500))&&arr(g.recall,3,6,paired);
function validLesson(l,requireGuide=true){
 return isObj(l)&&["subject","title","brief","task","hint"].every(k=>str(l[k]))&&arr(l.sources,1,12,link)&&(!l.video||link(l.video))&&(!requireGuide||guideOK(l.guide))&&(!l.guide||guideOK(l.guide));
}
function cleanLesson(l){
 if(!validLesson(l))return null;
 const {subject,title,brief,task,hint,sources,video,guide:g}=l;
 const {essentials,examples,mechanism,evidence,limits,quickTask,master,recall}=g;
 return JSON.parse(JSON.stringify({subject,title,brief,task,hint,sources,video,guide:{essentials,examples,mechanism,evidence,limits,quickTask,master,recall}}));
}
const content=window.AA_ORACLE_CONTENT||[];
const parseRows=rows=>{
 if(!Array.isArray(rows))return [];
 const seen=new Set(),out=[];
 for(const r of rows){
  if(!isObj(r)||!Number.isInteger(r.sequence)||r.sequence<1||r.sequence>1000||seen.has(r.sequence))continue;
  const lesson=cleanLesson(r.lesson);if(!lesson)continue;
  seen.add(r.sequence);out.push({sequence:r.sequence,lesson});
 }
 return out.sort((a,b)=>a.sequence-b.sequence);
};
let cache={rows:[],synced:null};
try{const v=JSON.parse(localStorage.getItem(cacheKey)||"null");if(isObj(v)&&Array.isArray(v.rows))cache={rows:parseRows(v.rows),synced:typeof v.synced==="string"?v.synced:null}}catch{}
let syncStatus="",busy=false;
const codeDay=d=>Number.isInteger(d)&&d>=10000&&d<=100000;
const validDepth=d=>Object.hasOwn(depths,d);
function validState(o){
 return isObj(o)&&validDepth(o.depth)&&
 (o.active===null||(isObj(o.active)&&Number.isInteger(o.active.index)&&o.active.index>=0&&["bundled","synced","independent"].includes(o.active.origin)&&validLesson(o.active.lesson)))&&
 isObj(o.echoes)&&Object.entries(o.echoes).every(([k,v])=>/^\d+$/.test(k)&&codeDay(Number(k))&&isObj(v)&&Number.isInteger(v.level)&&v.level>=0&&v.level<=5&&codeDay(v.due)&&codeDay(v.last))&&
 (o.lastEchoDay===null||codeDay(o.lastEchoDay));
}
function init(state){
 if(!validState(state.oracle))state.oracle={depth:"initiate",active:null,echoes:{},lastEchoDay:null};
}
function generic(l){
 if(l.guide)return l;
 return {...l,guide:{
 essentials:["Define a narrow question that can be investigated today.","Separate claims supported by sources from your interpretation.","Apply one idea to a real situation and acknowledge uncertainty."],
 examples:["For a science topic, choose a specific mechanism and ask which observation would support it.","For a history or social topic, compare two plausible explanations and ask what evidence distinguishes them."],
 mechanism:"Identify the central claim, its assumptions, an observable consequence and an alternative explanation. Connect the claim to something you already understand.",
 evidence:"This is an independent investigation. The linked libraries are starting points rather than a preselected study. Choose at least one credible source before claiming specific research findings.",
 limits:"Do not treat an AI explanation as verified literature. Check the source, its methods and whether it actually supports the claim.",
 quickTask:"Choose a narrow question, explain one supported concept in your own words and connect it to a practical example.",
 master:["Compare at least two independent sources and identify an unresolved question.","Explain which evidence would change your current interpretation."],
 recall:[["What was your central question?","Review your archived notes for your own specific question."],["What source supported your main claim?","Name the source and check that it supports the claim."],["What is one remaining limitation?","Compare your answer with the limitation you recorded."]]
 }};
}
function candidate(index,fallback){
 const remote=cache.rows.find(r=>r.sequence===index+1);
 if(remote)return {index,origin:"synced",lesson:remote.lesson};
 if(content[index])return {index,origin:"bundled",lesson:content[index]};
 return {index,origin:"independent",lesson:generic(fallback())};
}
function resolve(state,index,completed,fallback){
 init(state);
 if(completed){
  if(completed.lesson){if(validLesson(completed.lesson,false))return generic(completed.lesson);return candidate(index,fallback).lesson}
  // Older archives of the original first seven had no lesson snapshot.
  // Never retroactively replace a completed lesson with a new remote record.
  if(content[index]&&content[index].title===completed.title)return content[index];
  return generic({...fallback(),title:completed.title||fallback().title});
 }
 if(state.oracle.active?.index!==index||!validLesson(state.oracle.active.lesson))state.oracle.active=JSON.parse(JSON.stringify(candidate(index,fallback)));
 return state.oracle.active.lesson;
}
function taskFor(l,depth){
 if(depth==="initiate")return l.guide.quickTask;
 return l.task;
}
function promptFor(l,depth){
 const d=depths[validDepth(depth)?depth:"initiate"];
 const instructions={initiate:"Give a brief intuitive explanation, define 3 key concepts, provide two concrete examples and one key limitation. Keep core reading to roughly 5–10 minutes.",adept:"Organize the explanation into mechanisms, study or reference methods, findings, concrete examples, application and limitations. Aim for 15–25 minutes.",master:"Compare research methods and competing explanations where evidence is available. Discuss design, sample, measures, interpretation, uncertainty and limitations, and provide a critical-reading plan. Aim for 30–60+ minutes."}[validDepth(depth)?depth:"initiate"];
 return [
 "Act as an interdisciplinary research mentor for Project Zephyr. I have a biotechnology engineering background and work in academic coordination. Teach clearly in English.",
 "Investigation: "+l.title+" | Subject: "+l.subject+" | Depth: "+d.name+" ("+d.time+")",
 "Goal: "+taskFor(l,depth),
 "Prepared context (verify the evidence): "+l.brief,
 "Prepared source interpretation (verify against the originals): "+l.guide.evidence,
 ...(depth==="master"?["Critical-reading questions: "+l.guide.master.join(" | ")]:[]),
 "Reference list:\n"+l.sources.map(([n,u])=>"- "+n+": "+u).join("\n"),
 instructions,
 "Use these references where accessible. Distinguish peer-reviewed primary studies, reviews, textbooks and practitioner guidance. If you cannot access the full text, say so explicitly, summarize only what you can verify, and distinguish general background from paper-specific findings. Do not invent study samples, numerical results, quotations, URLs or citations. Label hypothetical examples as examples. Cite the matching source for important factual claims; do not substitute a new citation without saying so.",
 "Use practical examples relevant to laboratory work, teaching, or everyday decisions when appropriate. Finish with three active-recall questions (answers separately) and one reflection prompt. Do not write my mandatory repository notes or evaluate my intelligence."
 ].join("\n\n");
}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function button(text,fn,cls){const b=el("button",text,cls);b.type="button";b.onclick=fn;return b}
function list(items){const ul=el("ul");items.forEach(t=>ul.append(el("li",t)));return ul}
function section(title,text){const n=el("div",undefined,"oracle-segment");n.append(el("h4",title));if(Array.isArray(text))n.append(list(text));else n.append(el("p",text));return n}
function copyPrompt(text,box,status){
 const fallback=()=>{try{box.focus();box.select();if(typeof document.execCommand==="function"&&document.execCommand("copy")){status.textContent="Prompt copied. Open your chosen assistant and paste it.";return}}catch{}status.textContent="Select and copy the prompt manually."};
 if(typeof navigator!=="undefined"&&navigator.clipboard?.writeText){navigator.clipboard.writeText(text).then(()=>{status.textContent="Prompt copied. Open your chosen assistant and paste it."},fallback)}else fallback();
}
function echoCandidate(state,today){
 if(state.oracle.lastEchoDay===today)return null;
 const due=state.entries.map((entry,index)=>({entry,index,record:state.oracle.echoes[entry.day],due:state.oracle.echoes[entry.day]?.due??entry.day+1})).filter(x=>x.entry.day<today&&x.due<=today).sort((a,b)=>a.due-b.due||a.entry.day-b.entry.day);
 return due[0]||null;
}
function completeEcho(state,entryDay,today,recalled){
 const cur=echoCandidate(state,today);
 if(!cur||cur.entry.day!==entryDay)return false;
 const old=state.oracle.echoes[entryDay]?.level||0,level=recalled?Math.min(old+1,5):0,intervals=[1,3,7,14,30,30];
 state.oracle.echoes[entryDay]={level,due:today+intervals[level],last:today};state.oracle.lastEchoDay=today;return true;
}
function renderEcho(root,state,today,onSave,onRender){
 root.replaceChildren(el("h3","Echoes"),el("p","An optional 2-minute recall from an earlier investigation. No points or penalties.","muted"));
 if(state.oracle.lastEchoDay===today){root.append(el("p","Review recorded. Return tomorrow for another Echo.","oracle-status"));return}
 const current=echoCandidate(state,today);
 if(!current){root.append(el("p",state.entries.length?"No earlier investigation is due today.":"Archive your first investigation to unlock spaced recall.","muted"));return}
 const {entry,index,record}=current;
 const lesson=entry.lesson&&validLesson(entry.lesson)?entry.lesson:content[index]?.title===entry.title?content[index]:null;
 const questions=lesson?.guide?.recall||[["Explain the main idea of "+entry.title+" without looking.","Compare your explanation with the original notes below."]];
 const [q,a]=questions[(record?.level||0)%questions.length];
 root.append(el("h4",entry.title),el("p",q),el("p","Try answering aloud or in your head first.","muted"));
 const reveal=el("details");reveal.append(el("summary","Reveal answer & original notes"),el("p",a),el("pre",entry.notes));
 const actions=el("div",undefined,"oracle-actions");actions.append(button("Recalled it",()=>{if(completeEcho(state,entry.day,today,true)){onSave();onRender()}}),button("Review again tomorrow",()=>{if(completeEcho(state,entry.day,today,false)){onSave();onRender()}},"oracle-secondary"));
 reveal.append(actions);root.append(reveal);
}
function render(root,echoRoot,{state,lesson:l,index,today,completed,onSave,onRender,hasNotes}){
 init(state);
 const wasOpen={};for(const cls of ["oracle-sync","oracle-assistant","oracle-recall"])wasOpen[cls]=!!root.querySelector?.("."+cls)?.open;
 const depth=completed&&validDepth(completed.depth)?completed.depth:state.oracle.depth,g=l.guide;
 const d=depths[depth];
 root.replaceChildren(el("h3","The Oracle"),el("p","Choose the depth that fits your time today. Every depth keeps the same 150-word archive requirement.","muted"));
 const options=el("div",undefined,"oracle-depths");
 Object.entries(depths).forEach(([k,v])=>{
  const b=button("",()=>{if(completed)return;state.oracle.depth=k;onSave();onRender()},"oracle-depth"+(k===depth?" selected":""));b.append(el("strong",v.name),el("span",v.time),el("small",v.detail));b.setAttribute("aria-pressed",String(k===depth));b.disabled=!!completed;options.append(b);
 });root.append(options);
 const body=el("div",undefined,"oracle-study");
 body.append(section("Essentials",g.essentials),section("Worked examples",g.examples));
 if(depth!=="initiate")body.append(section("How it works",g.mechanism),section("What the sources establish",g.evidence),section("Limitations & uncertainty",g.limits));
 else {const detail=el("details",undefined,"oracle-segment");detail.append(el("summary","Evidence and limitations (optional)"),el("p",g.evidence),el("p",g.limits));body.append(detail)}
 if(depth==="master")body.append(section("Critical-reading challenge",g.master),el("p","Use the original sources in the Research library below when available. Record any access or evidence limitations.","muted"));
 root.append(body);
 const recall=el("details",undefined,"oracle-recall");recall.append(el("summary","Quick recall check (3 questions)"));
 g.recall.slice(0,3).forEach(([q,a],n)=>{const qd=el("details",undefined,"oracle-question");qd.append(el("summary",(n+1)+". "+q),el("p",a));recall.append(qd)});recall.open=wasOpen["oracle-recall"];root.append(recall);
 const assist=el("details",undefined,"oracle-assistant");assist.append(el("summary","Ask an AI research mentor"),el("p","Copy the source-aware prompt, then paste it into your chosen assistant. Nothing is sent automatically; your notes and progress stay local.","muted"));
 const prompt=promptFor(l,depth),box=el("textarea");box.value=prompt;box.readOnly=true;box.rows=6;box.setAttribute("aria-label","Research mentor prompt");
 const actions=el("div",undefined,"oracle-actions"),status=el("p","","oracle-status");status.setAttribute("role","status");actions.append(button("Copy research prompt",()=>copyPrompt(prompt,box,status)));
 [["Open ChatGPT","https://chatgpt.com/"],["Open Gemini","https://gemini.google.com/"],["Open DeepSeek","https://chat.deepseek.com/"]].forEach(([n,u])=>{const a=el("a",n,"oracle-link");a.href=u;a.target="_blank";a.rel="noopener noreferrer";actions.append(a)});
 assist.append(box,actions,status);assist.open=wasOpen["oracle-assistant"];root.append(assist);
 const sync=el("details",undefined,"oracle-sync");sync.append(el("summary","Curriculum library"),el("p","Local pack: "+content.length+" prepared investigations. Online content is read-only; repository notes are never uploaded.","muted"));
 const count=cache.rows.length,source=completed?"Archived lesson":state.oracle.active?.origin==="synced"?"Online library":state.oracle.active?.origin==="independent"?"Independent research":"Local pack";
 sync.append(el("p","Current source: "+source+(count?" · "+count+" valid online lesson(s) cached":"")+".","oracle-status"),el("p",syncStatus||"Online sync is optional; the local lessons work without it.","muted"));
 const sb=button(busy?"Syncing…":"Sync curriculum",()=>fetchCurriculum(()=>onRender()),"oracle-secondary");sb.disabled=busy;sync.append(sb);
 const remote=cache.rows.find(r=>r.sequence===index+1);
 if(!completed&&remote&&JSON.stringify(remote.lesson)!==JSON.stringify(cleanLesson(state.oracle.active?.lesson))){
  const switchButton=button("Use synced version of this lesson",()=>{if(hasNotes()){sync.append(el("p","The draft now contains notes. The investigation was not replaced.","muted"));return}state.oracle.active={index,origin:"synced",lesson:JSON.parse(JSON.stringify(remote.lesson))};onSave();onRender()},"oracle-secondary");
  switchButton.disabled=hasNotes();sync.append(switchButton,el("p",switchButton.disabled?"Your current draft protects this investigation from being replaced.":"Optional: replace the current unstarted lesson with the synced version.","muted"));
 }
 // Authoring is intentionally done in the user's assistant, not on the public database.
 const usedSequences=new Set([...content.map((_,i)=>i+1),...cache.rows.map(r=>r.sequence)]);
 const start=Math.max(...usedSequences,0)+1;
 if(start<=1000){
  const author=el("details",undefined,"oracle-author");author.append(el("summary","Prepare the next week of lessons"));
  const authorPrompt=[
   "Create "+Math.min(7,1001-start)+" new daily investigations for my Project Zephyr, starting at curriculum sequence "+start+". Topics should be varied (psychology, science, math, history, philosophy, and workplace judgment).",
   "First verify my actual latest published sequence in Supabase; the website's suggested starting number is based on its local cache. Do not overwrite an existing row or include private data.",
   "Write original concise educational content grounded in verifiable credible sources. Differentiate research studies, reviews and textbooks. Cite actual URLs, don't invent methods/results, label hypothetical examples. Use English.",
   "Output a PostgreSQL INSERT into public.zephyr_curriculum (sequence, lesson, published) VALUES (..., $lesson$JSON$lesson$::jsonb, true) for each new sequence, with ON CONFLICT (sequence) DO NOTHING. Use a dollar tag absent from the JSON. Do not issue DELETE, UPDATE, DROP or modify any other table.",
   "Each lesson JSON must contain: subject, title, brief, task, hint (strings); sources (1–12 [title, HTTPS URL] pairs); optional video [title, HTTPS URL]; guide object with essentials (2–8 strings), examples (2–5 strings), mechanism, evidence, limits, quickTask (strings), master (1–6 strings), recall (3–6 [question, answer] pairs). Each study depth should use the same 150-word personal reflection gate. Don't write my reflections.",
   "Provide a readable list of the new titles and sources before the SQL. Ask for my previous curriculum titles if needed to avoid duplication."
  ].join("\n\n");
  const ab=el("textarea");ab.value=authorPrompt;ab.readOnly=true;ab.rows=5;ab.setAttribute("aria-label","Curriculum authoring prompt");
  const as=el("p","","oracle-status");as.setAttribute("role","status");
  author.append(el("p","Copy this prompt into your preferred AI, review its proposed sources and SQL, run the approved INSERT in Supabase SQL Editor, then sync here.","muted"),ab,button("Copy weekly authoring prompt",()=>copyPrompt(authorPrompt,ab,as)),as);sync.append(author);
 }
 sync.open=wasOpen["oracle-sync"];root.append(sync);
 renderEcho(echoRoot,state,today,onSave,onRender);
}
async function fetchCurriculum(onDone=()=>{}){
 if(busy)return false;
 const cfg=window.AA_LIVE_CONFIG||{};let url,key,headers;
 try{
  const u=new URL(cfg.url);key=String(cfg.key||"");
  if(u.protocol!=="https:"||!u.hostname.endsWith(".supabase.co")||u.username||u.password||!key)throw Error();
  if(key.startsWith("sb_publishable_"))headers={apikey:key};
  else {const token=JSON.parse(atob(key.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));if(token.role!=="anon")throw Error();headers={apikey:key,Authorization:"Bearer "+key}}
  url=u.origin+"/rest/v1/zephyr_curriculum?select=sequence,lesson&published=eq.true&order=sequence.asc&limit=1000";
 }catch{syncStatus="No configured publishable Supabase connection. Local curriculum is available.";onDone();return false}
 if(typeof fetch!=="function"){syncStatus="Online sync is unavailable. Local curriculum is available.";onDone();return false}
 busy=true;syncStatus="Syncing the public curriculum…";onDone();
 try{
  const res=await fetch(url,{method:"GET",headers,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:typeof AbortSignal!=="undefined"&&typeof AbortSignal.timeout==="function"?AbortSignal.timeout(12000):undefined});
  if(!res.ok)throw Error("Unavailable");
  const json=await res.json();if(!Array.isArray(json)||json.length>1000)throw Error("Invalid response");
  const rows=parseRows(json);if(json.length&&rows.length===0)throw Error("No valid lessons");
  cache={rows,synced:new Date().toISOString()};try{localStorage.setItem(cacheKey,JSON.stringify(cache))}catch{}
  syncStatus="Synced "+rows.length+" published lesson(s)."+(rows.length<json.length?" Invalid rows skipped: "+(json.length-rows.length)+".":"")+" Current drafts are protected.";
  return true;
 }catch{syncStatus="Online curriculum unavailable. Using bundled or previously cached lessons. Run the optional Oracle setup SQL if not installed.";return false}
 finally{busy=false;onDone()}
}
window.AA_ORACLE={init,resolve,taskFor,promptFor,render,fetchCurriculum,validLesson,validState,validDepth,echoCandidate,completeEcho,content};
})();
