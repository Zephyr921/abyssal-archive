// Authored research briefs and gameplay data; no external scripts or API required.
const lessons = [
{
subject:"Metacognition", title:"The Unreliable Mind",
brief:"Metacognition is the ability to monitor and evaluate your own thinking. Confidence is useful information, but it is not a guarantee of accuracy: you may feel certain about a mistaken inference or hesitate over a correct answer. Calibration asks whether your stated certainty matches your actual success over repeated judgments. Confirmation bias can make you seek or interpret evidence in favor of a belief you already hold. One practical countermeasure is to record your initial prediction and confidence, deliberately look for contrary evidence, and revise the prediction when warranted.",
task:"Define metacognition, calibration and confirmation bias. Describe a real decision, distinguish observations from inferences, and explain what evidence would change your mind. Record your confidence before and after researching.",
sources:[["How to measure metacognition — Fleming & Lau (2014), PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC4097944/"],["Confirmation Bias: A Ubiquitous Phenomenon in Many Guises — Nickerson (1998), UC San Diego-hosted paper","https://pages.ucsd.edu/~mckenzie/nickersonConfirmationBias.pdf"]],
video:["Introduction to Cognitive Bias — Crash Course","https://www.youtube.com/watch?v=d2r7Bk1NlgU"],
hint:"Imagine two people who both answer eight of ten questions correctly, but one claims certainty on every answer. How would their calibration differ?"
},
{
subject:"Scientific reasoning",title:"The Falsifiable Claim",
brief:"Scientific reasoning turns explanations into predictions that can be tested against observations. A useful hypothesis specifies a result that could count against it. A controlled experiment changes a factor of interest while seeking to keep other relevant conditions comparable; random allocation and blinding can help reduce bias where feasible. Observational studies are also valuable, but association alone cannot establish causation. Replication and converging evidence can strengthen an explanation, while a single experiment rarely settles every possible alternative.",
task:"Compare a falsifiable hypothesis with a claim that cannot be tested. Design a simple experiment, naming the independent variable, outcome, control and one confounder. State the result that would make you reconsider the hypothesis.",
sources:[["The Science of Biology — OpenStax","https://openstax.org/books/biology-ap-courses-2e/pages/1-1-the-science-of-biology"]],
video:["Psychological Research — Crash Course","https://www.youtube.com/watch?v=hFV71QPvX2I"],
hint:"Consider two otherwise identical groups of seedlings exposed to different light conditions. What else might affect growth?"
},
{
subject:"Probability",title:"The Base Rate",
brief:"The probability of a hypothesis before seeing new evidence matters when interpreting a signal. Sensitivity and specificity describe how a classification test behaves among cases with and without the target condition. They do not directly state the chance that a positive result is correct. For a rare event, even a low false-positive rate can create many more false alerts than expected. Bayes' rule provides a disciplined way to update a prior probability using new evidence. Natural frequencies, such as counts out of 1,000, can make this relationship more intuitive.",
task:"For a hypothetical screening classifier, assume 1% of 1,000 items are defective, sensitivity is 90%, and specificity is 90%. Calculate true positives, false positives and the percentage of flagged items actually defective. Explain one practical nonmedical application.",
sources:[["Foundational Statistical Principles in Medical Research — PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC8156826/"]],
video:["The medical test paradox, and redesigning Bayes' rule — 3Blue1Brown","https://www.youtube.com/watch?v=lG4VkPoG3ko"],
hint:"Draw separate boxes for defective and nondefective items before applying each rate. A 90% true-negative rate is not a 90% probability that an alert is correct."
},
{
subject:"Evidence analysis",title:"The Conflicting Witnesses",
brief:"Observation is shaped by attention, viewing conditions, prior expectations and the way memories are later retrieved. A sincerely confident witness can still be mistaken; confidence may be informative under some controlled conditions, but later feedback and repeated questioning can distort it. Independent corroboration matters because several accounts derived from the same rumor are not several independent observations. An investigator should preserve original statements, compare details, note gaps, and look for records that could distinguish competing explanations rather than simply reward the most confident storyteller.",
task:"Invent two conflicting reports of a missing laboratory sample. Identify direct observations, secondhand claims and uncertain details. Propose three independent checks and explain how their results would change your conclusion.",
sources:[["Identifying the Culprit: Assessing Eyewitness Identification — National Academies","https://www.nationalacademies.org/read/18891/chapter/6"]],
video:["Remembering and Forgetting — Crash Course Psychology","https://www.youtube.com/watch?v=HVWbrNls-Kw"],
hint:"Ask whether the two witnesses actually observed separate events or whether one is repeating what the other told them."
},
{
subject:"History",title:"The Archive of Causes",
brief:"Historical explanation is more than arranging events chronologically. Long-term structures, such as institutions, economic conditions and social tensions, can interact with shorter-term decisions and immediate triggers. Primary sources provide evidence from the period being studied; secondary sources interpret earlier evidence from a later perspective. Neither is automatically reliable. Ask who produced a source, for what audience, in what context and with what limitations. Comparing perspectives and testing counterexamples helps you distinguish a plausible causal explanation from a neat but oversimplified story.",
task:"Choose a historical development (for example, the emergence of the printing press). Compare one primary source with a secondary account. Identify a long-term condition, a trigger, and one alternative explanation. Distinguish evidence from interpretation.",
sources:[["Getting Started with Primary Sources — Library of Congress","https://www.loc.gov/programs/teachers/getting-started-with-primary-sources/"],["What Is Historical Thinking? — TeachingHistory.org","https://teachinghistory.org/page/what-is-historical-thinking/"]],
video:["Primary vs. Secondary Sources — Minnesota Historical Society","https://www.youtube.com/watch?v=TgU1BcDStK0"],
hint:"Would the event still have been possible without the supposed immediate trigger? What evidence supports your answer?"
},
{
subject:"Social judgment",title:"The Negotiation Table",
brief:"People often negotiate by stating positions: the outcome they say they want. Interests are the needs, concerns or constraints underlying those positions. Two apparently incompatible requests may become compatible when their underlying interests are understood. Interest-based negotiation starts with clarification rather than mind-reading, generates multiple options, and evaluates them using mutually acceptable criteria. Not every conflict has a win-win outcome; recognizing genuine tradeoffs and respecting consent and boundaries are part of sound judgment.",
task:"Analyze a disagreement about two teachers needing the same classroom. Distinguish positions from interests, formulate questions for both parties, propose two options, and explain the tradeoffs of each.",
sources:[["How to Create Value at the Negotiation Table — Harvard Program on Negotiation","https://www.pon.harvard.edu/daily/negotiation-skills-daily/crafting-joint-gains-in-negotiation/"]],
video:["The Harvard Principles of Negotiation — EPM (independent explainer)","https://www.youtube.com/watch?v=9UpkaF8PINI"],
hint:"One teacher might need quiet while the other needs equipment. Ask what each genuinely needs before assuming the room itself is the only solution."
},
{
subject:"Memory",title:"The Retrieval Experiment",
brief:"Retrieval practice means trying to recall information rather than only reviewing it. Repeated reading can create familiarity that feels like mastery, whereas recalling from memory reveals gaps in understanding. Research generally finds retrieval practice improves delayed retention relative to restudying, although the task, feedback and learning conditions matter. Spacing recall attempts over time can further support retention. A useful experiment compares equivalent material under different study schedules and checks recall after a delay, not only immediately after studying.",
task:"Choose two comparable short sets of unfamiliar facts. Design a fair comparison of restudying and retrieval practice. Keep study time equal, define a delayed test and predict the result before running it. Explain how you would control for familiarity and difficulty.",
sources:[["Using Testing as a Learning Tool — PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC6920642/"]],
video:["How We Make Memories — Crash Course Psychology","https://www.youtube.com/watch?v=bSycdIx-C48"],
hint:"Use the same length of study session and the same delay before the final test; distinguish recognition from free recall."
}
];
const perks = [
["Experimental scaffold","Write a hypothesis in if–then form. Name the manipulated factor, measured outcome, comparison condition, and observation that would challenge it."],
["Quantity check","Convert quantities to shared units, estimate the order of magnitude, and check whether your calculated answer is plausible before relying on it."],
["Socratic lens","Define the central claim. Identify an unstated assumption, an opposing view, and a counterexample that would put the claim under pressure."],
["Systems map","Trace inputs, processes, outputs and feedback. Identify an environmental condition that could change the relationship."],
["Frequency grid","Express the problem as counts out of 100 or 1,000. Split the population by true condition first, then by signal or result."],
["Context window","Create a timeline of conditions before the event, immediate decisions, and later consequences. Mark which claims have contemporary evidence."],
["Control blueprint","List competing explanations, then design a comparison that changes one key factor while holding the others as constant as possible."],
["Uncertainty audit","Identify the sample, variation, likely biases and uncertainty; ask whether the evidence supports the size of the claimed effect."],
["Ethical matrix","List stakeholders and compare benefits, harms, consent and fairness. Identify the strongest objection to your preferred decision."],
["Feedback analysis","Map reinforcing and balancing loops. Predict how an intervention might produce an unintended delayed consequence."],
["Model builder","Choose variables, propose a simple relationship and list assumptions. Test an extreme value and compare the result with reality."],
["Comparative lens","Compare two similar historical contexts with different outcomes. Ask which differences could explain the divergence."],
["Synthesis grid","Group sources by finding, method, limitations and agreement. Distinguish a genuine consensus from repeated citation of one claim."],
["Sensitivity analysis","Change one key numerical assumption at a time. Find the range in which your conclusion changes."],
["Bridge disciplines","Explain the same problem from two disciplines. Identify one mechanism both accounts share and one difference worth testing."],
["Inference ledger","Create three columns: established observations, inferences, and unknowns. Assign every major claim to one column before concluding."],
["Second look","Examine the least obvious detail or neglected context; ask what is missing rather than just examining what is present."],
["Memory probe","Close the source and retrieve three key points from memory, then reopen it and mark any omission or distortion."],
["Clue matrix","Create a row for each clue, its source, reliability, competing explanation and next verification step."],
["Pattern break","List examples that fit the pattern and a possible exception. Ask whether a different rule could explain both."],
["Encoding scaffold","Explain a new idea through a diagram, concrete example and analogy. Note where the analogy stops being accurate."],
["Evidence ladder","Rank evidence by directness, independence, relevance and reliability. Reconsider a claim if its support is weak."],
["Outlier inspection","Identify the detail that fits your current explanation least. Generate at least two reasons it might be there."],
["Delayed recall","Without rereading, write three claims from an earlier Repository entry, then compare them against your original notes."],
["Rival hypotheses","Generate two explanations that predict different observations. Choose one check whose result would help discriminate between them."],
["Situation scan","Identify actors, constraints, available evidence, time sensitivity and unknowns. Choose the most consequential missing fact."],
["Independent check","Trace each source to its origin. Count independently obtained evidence separately from repeated reports."],
["Reconstruction","Build a sequence of events using only supported observations. Mark each uncertain link and propose an alternative sequence."],
["Signal filter","Ask what false alarms and missed signals would cost. Define a threshold for acting and evidence that would justify moving it."],
["Case synthesis","Write a leading explanation, its best rival, strongest supporting and conflicting evidence, and one decisive follow-up inquiry."],
["Decision pause","Separate the immediate feeling from the decision. State the objective, identify what needs attention now, and choose a deliberate next step."],
["Interest scan","Identify what each person explicitly asked for. Generate possible underlying needs, then formulate neutral questions to confirm them."],
["Bias audit","Record your preferred conclusion, the strongest contrary evidence, an alternative explanation and what would change your mind."],
["Decision map","List three possible actions, their likely consequences, and one important uncertainty for each. Compare reversible and irreversible choices."],
["Option generator","Separate interests from stated demands. Generate three possibilities before evaluating them against fair, agreed criteria."],
["Confidence check","Write a probability or confidence rating for a specific prediction. Explain its evidence; reduce or increase it when you find contrary information."],
["Risk register","Compare possible consequences by likelihood and impact, identify uncertainties, and propose a low-cost safeguard."],
["Perspective shift","Restate the issue as another stakeholder might describe it. Identify assumptions and verify them with a respectful question."],
["Disconfirmation search","Seek the strongest credible source that disagrees with your view. Explain why it does or does not change the conclusion."],
["Contingency map","List best, expected and worst plausible outcomes. Define the observable signal that would cause you to switch plans."],
["Conflict map","Separate shared goals from disputed issues, identify boundaries, and propose a process for addressing unresolved differences."],
["Decision revision","Name your original assumption, the new evidence and the revised decision. Specify what remains unchanged and why."],
["Tradeoff synthesis","Compare candidate strategies against objectives, costs, ethics and uncertainty. Explain the opportunity cost of the preferred strategy."],
["Diplomatic bridge","Write a neutral statement of both parties' positions, a shared objective, and a small agreement that requires no unsupported trust."],
["Reflection protocol","Audit an earlier decision against its actual outcome. Separate reasoning quality from luck and identify one specific improvement."]
];
const legends = [
{id:"axiom",name:"The Axiom",branch:"Scholar",requires:[0,1],ability:"Counterfactual engine",tool:"Build a miniature test of your favored claim: write its prediction, a rival prediction, and a single observable result that would favor one over the other. Specify what you would conclude under either outcome.",questions:[
["A plant grows faster after fertilizer is applied, but it also receives more sunlight. Which conclusion is justified?",["Fertilizer caused all the growth.","The effect cannot be isolated without addressing sunlight.","Sunlight caused all the growth."],1],
["Which prediction is falsifiable?",["The treatment always works, even when it appears not to.","There is an invisible cause that cannot be detected in any way.","Plants with treatment will gain at least 10% more mass than controls under defined conditions."],2],
["A signal flags 9 defective and 99 nondefective items. What fraction of alerts are correct?",["9/108","9/99","90%"],0]
]},
{id:"lens",name:"The Clairvoyant Lens",branch:"Detective",requires:[15,16],ability:"Hidden contradiction",tool:"Compare each evidence item with the current leading hypothesis. Identify one contradiction or gap, trace it to its original source, and design a check that could resolve it.",questions:[
["Two accounts repeat the same original rumor. How many independent sources does that establish?",["Two independent sources.","At most one underlying source.","None can ever be useful."],1],
["A witness claims a package disappeared. Which is an observation rather than an inference?",["The package was stolen.","A coworker must have taken it.","The shelf was empty when I arrived."],2],
["A confident witness's account conflicts with a reliable time-stamped record. What is your best next step?",["Check both sources, timing and possible alternative explanations.","Discard the record solely because the witness is confident.","Assume the witness is deliberately lying."],0]
]},
{id:"navigator",name:"The Navigator",branch:"Strategist",requires:[30,32],ability:"Decision rehearsal",tool:"Before committing, rehearse your decision against a credible new fact, an opposing stakeholder perspective, and a failed assumption. Define a concrete trigger for revising the plan.",questions:[
["A colleague demands the afternoon room. What is the best first move?",["Assume they want control.","Ask what requirements make that time or space important.","Offer a compromise without knowing the constraints."],1],
["You strongly believe a plan will work. New credible evidence contradicts a key assumption. What should you do?",["Ignore it to remain consistent.","Change nothing until every uncertainty is resolved.","Reassess your confidence and compare revised options."],2],
["Two choices achieve the same goal, but one can be reversed cheaply under uncertainty. Which principle is relevant?",["Reversibility may reduce the cost of a wrong assumption.","Irreversibility always proves commitment.","Choose the more expensive one."],0]
]}
];
