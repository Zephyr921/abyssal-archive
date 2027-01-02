/* Original educational explanations, examples and review prompts. Source links
   distinguish primary research from reviews/textbooks. The first 7 case IDs and
   titles are preserved; the original field-guide.js remains untouched. */
(() => {
"use strict";
const source=(name,url)=>[name,url];
const guide=(essentials,examples,mechanism,evidence,limits,quickTask,master,recall)=>({essentials,examples,mechanism,evidence,limits,quickTask,master,recall});
const first=[
guide(
 ["Metacognition is knowing how well your own thinking is working, not simply thinking more.","Calibration compares stated confidence with actual accuracy; discrimination asks whether confidence is higher on correct than incorrect judgments.","Confirmation bias is selective search or interpretation in favor of an existing belief."],
 ["You answer ten questions and assign 80% confidence to each. If eight are correct, the average is well calibrated for this small set; you still may not know which answers are wrong.","You think a trainee caused a missing sample. Write down what you actually observed, then seek evidence that could support a different explanation before deciding."],
 "Separate performance (was the answer right?), confidence (how certain were you?), and monitoring (does confidence reliably track correctness?). A confidence judgment can guide whether to gather more evidence, delegate, or stop. Deliberately recording your prediction before a result prevents hindsight from quietly rewriting your reasoning.",
 "Fleming and Lau's 2014 methodological review explains why accuracy, confidence bias and metacognitive sensitivity are different measurements. It discusses techniques that estimate how well trial-by-trial confidence distinguishes correct and incorrect responses. Nickerson's review examines how people favor confirming information in several contexts. These are reviews, not one experimental treatment proving that a particular exercise increases intelligence.",
 "A ten-question example is too small to establish someone's general ability; difficulty, feedback and context matter. High confidence is not always wrong, and low confidence is not proof of accuracy. Do not infer another person's thoughts from confidence alone.",
 "Explain the three concepts in your own words, then describe one real decision, a competing explanation and one piece of evidence that could change your mind.",
 ["Compare confidence bias with metacognitive sensitivity in Fleming and Lau. What could two equally accurate participants do differently?","Design a small calibration log with predictions, confidence bins and outcomes. How would sample size and task difficulty affect your interpretation?"],
 [["How is calibration different from accuracy?","Accuracy is the proportion correct; calibration is the agreement between reported probabilities and observed frequencies."],["What is disconfirming evidence?","An observation or source that challenges a prediction or favored explanation."],["Can two people with equal accuracy have different metacognition?","Yes. They may differ in confidence bias or in how well confidence distinguishes their correct from incorrect judgments."]]
),
guide(
 ["A hypothesis should predict an observable outcome that could challenge it.","A fair comparison controls relevant differences; random assignment reduces systematic imbalance.","Association alone does not establish which variable caused the other."],
 ["Compare seedlings receiving different light durations while keeping water, substrate and temperature comparable. Record height at a prespecified time.","A class using an app scores higher than another class. They may already have had stronger English before the app was introduced; compare initial levels and similar teaching conditions."],
 "Start with a question and competing explanations. Operationalize the variables, decide what outcome would count against your claim, choose a comparison, collect observations consistently and revisit the prediction. Random assignment improves the balance of known and unknown influences on average; blinding helps limit expectation effects.",
 "OpenStax describes scientific reasoning and controlled comparisons as an introductory framework. It is a textbook rather than an individual experiment. The seedling and classroom examples are hypothetical designs, not published results.",
 "Randomization does not guarantee perfect balance in a small sample. Measurement error, attrition and poor controls can obscure a result. A nonsignificant finding is not automatically evidence that no effect exists.",
 "Write one testable hypothesis, an outcome, a comparison condition and one observation that would make you revise it.",
 ["Trace the difference between induction and deduction in the textbook.","List two confounders and a design adjustment; explain what a replication would contribute."],
 [["What makes a hypothesis falsifiable?","It predicts something observable that could conflict with the claim."],["Why use a comparison group?","It helps estimate what would occur without the factor being tested."],["Why might correlation fail to show causation?","A third factor, reverse causation, or chance can account for an observed association."]]
),
guide(
 ["A base rate is the probability before seeing a test or signal.","Sensitivity is the share of true cases flagged; specificity is the share of noncases not flagged.","Predictive value asks what fraction of flagged cases truly belong to the target group."],
 ["In 1,000 hypothetical items with 1% defective, 90% sensitivity flags 9 of 10 defects. At 90% specificity, 99 of the 990 good items are flagged. Only 9 of 108 alerts are real defects: about 8.3%.","If 100 of 1,000 items were defective with the same rates, there would be 90 true alerts and 90 false alerts. Now half the alerts would be real."],
 "Split a population into actual positive and actual negative cases before applying test rates. Divide true positives by all positives to obtain positive predictive value. In probability notation, P(D|+) = P(+|D)P(D) / P(+). Changing P(D) changes the interpretation even if conditional test properties stay fixed.",
 "The cited review on sensitivity, specificity and predictive values explains the distinct denominators and the role of prevalence. The numerical calculations here are teaching examples with assumed rates, not estimates from that research.",
 "A classifier's sensitivity and specificity can also vary across populations and thresholds. The numbers should not be applied to a real medical diagnosis or operational decision without relevant data and validation.",
 "Recreate the 1,000-item example, then explain why 90% sensitivity does not mean 90% of alerts are correct.",
 ["Calculate the result if the defect rate is 5% and specificity is 98%, keeping sensitivity 90%.","Explain how changing a threshold trades false alerts against missed cases; identify the cost of each."],
 [["What denominator is used for positive predictive value?","All positive test results, true positives plus false positives."],["At 1% prevalence, how many false positives arise among 990 good items at 90% specificity?","99."],["Why can two populations have different predictive values with identical test characteristics?","Their baseline rates may differ."]]
),
guide(
 ["Attention and memory are selective and reconstructive.","An independent source is one that does not merely repeat the first source.","Preserve accounts before comparing them, and distinguish direct observations from inferences."],
 ["Two coworkers both say a sample was removed. One saw an empty shelf; the other only heard the first coworker's story. That is one independent observation, not two.","A visitor recalls a blue jacket after being asked about a blue jacket. Check the original statement and time-stamped records rather than treating the later detail as independent corroboration."],
 "Observation begins with sensory input and attention. Later recall can be changed by interference, suggestion or feedback. A good investigation identifies the origin of each claim, compares contemporaneous records and considers rival explanations. A contradiction can arise from limited viewing or memory rather than dishonesty.",
 "The National Research Council's 2014 consensus report reviews vision, memory and eyewitness identification research. Chapter 4 describes limits in perception and memory; the report does not imply every witness is unreliable. The lab examples are fictional applications.",
 "Confidence can be informative when collected under suitable conditions; avoid treating all testimony as worthless. Records can contain errors too. Ask how independent and accurate each source is before weighting it.",
 "Create two conflicting witness accounts about a missing lab item. Mark one observation, one inference and one neutral verification step.",
 ["Compare encoding, retention and retrieval as possible origins of a discrepancy.","Design a neutral question that avoids introducing an unobserved detail; explain how to preserve the initial account."],
 [["Why are repeated rumors not independent evidence?","They trace to the same information origin."],["What is one way a question can alter a later account?","It can introduce a suggested detail or assumption."],["Does a discrepancy establish lying?","No; perception, timing, interpretation or memory can differ."]]
),
guide(
 ["A primary source is evidence from the period or event under study; a secondary account interprets it.","Distinguish long-term conditions from immediate triggers.","Ask whose perspective is missing and whether the evidence supports the claimed causal link."],
 ["A newspaper advertisement for a printing business is evidence of what it offered, not direct proof of all readers' experiences.","For a school's growth, local demand may be a long-term condition while a new branch is an immediate event. Neither alone explains every consequence."],
 "Construct a timeline, but do not confuse order with explanation. Compare documents produced by different people, assess their purpose and context, and look for a mechanism linking each proposed cause to the outcome. A historian can test interpretations by looking for contrary evidence and comparisons.",
 "The Library of Congress's primary-source guide is an instructional resource explaining how original documents and objects can be analyzed and contextualized. The examples here are prompts for historical reasoning, not claims drawn from a specific archival study.",
 "Primary does not mean unbiased; secondary does not mean inaccurate. Surviving sources may disproportionately represent groups able to create or preserve records. Avoid projecting today's assumptions onto earlier contexts.",
 "Choose a historical development and identify a likely long-term condition, immediate trigger, and source you would consult to test the explanation.",
 ["Find one actual primary document and one scholarly secondary account about your chosen event.","Explain the limits of a counterfactual: which assumptions change if you remove one proposed cause?"],
 [["Is a diary automatically accurate because it is primary?","No. It represents a perspective and may be mistaken or selective."],["What is a trigger?","A more immediate event that helps set a development in motion."],["What separates a timeline from a causal explanation?","Evidence and a plausible account of how earlier conditions produced or influenced the outcome."]]
),
guide(
 ["A position is what someone requests; an interest is why it matters.","Clarify needs before generating options; assess options against fair criteria.","A workable agreement may involve real tradeoffs or may not be possible."],
 ["Two teachers request the same room. One needs quiet for an assessment and the other needs a projector. Separate these needs to consider alternative rooms or times.","A student wants an extension; the teacher needs fair deadlines. A short, clearly justified extension with consistent criteria may address both interests, if policy allows."],
 "Begin by separating factual constraints from assumptions about motives. Use open questions and restate the other person's concern to check understanding. Generate several options before evaluating them. Compare possible agreements with realistic alternatives and communicate tradeoffs without pressuring someone into consent.",
 "Harvard's Program on Negotiation describes a mutual-gains process that clarifies interests, creates options and assesses them against agreed standards. This is practitioner guidance rather than a controlled study showing a universal success rate.",
 "A negotiation can involve unequal power, limited resources and incompatible needs. Listening does not require agreement. Do not assume someone has a hidden motive you can accurately deduce, or that cooperation always produces a win-win outcome.",
 "Take one realistic workplace disagreement. Describe each party's stated position, possible interest, one clarifying question and a fair option.",
 ["Compare the value of a possible deal with each side's best realistic alternative.","Role-play two neutral questions and a fair compromise; identify a circumstance where no agreement is preferable."],
 [["What is the difference between a position and an interest?","A position states a requested outcome; an interest is the need or reason underlying it."],["Why generate options before judging them?","It avoids locking the discussion onto the first solution."],["Must every negotiation end in agreement?","No. Legitimate constraints or conflicting interests may make no agreement preferable."]]
),
guide(
 ["Retrieval practice requires recalling something without looking at it.","Ease of reading is not the same as being able to remember later.","Spacing recall attempts and checking errors can support durable learning."],
 ["After reading about calibration, close the source and explain it aloud before looking again.","Teach two comparable vocabulary sets for equal time: reread one, recall the other from prompts, then check both two days later."],
 "A review session can strengthen familiarity with the page, whereas a recall attempt checks whether you can retrieve the idea without the cues present while reading. Give corrective feedback after attempts so errors do not become the only remembered answer. Distribute attempts across later sessions rather than using one marathon session.",
 "Roediger and Karpicke (2006) compared repeated study with free-recall tests using prose passages and assessed retention after short and longer delays. Restudying helped on an immediate assessment, while earlier retrieval helped on delayed assessments in those experiments. The later health-science education review discusses ways to apply testing as learning, not just grading.",
 "The effects depend on the materials, quality of retrieval questions, feedback, and delay. A learning activity requiring application may need practice beyond memorizing facts. A single tiny classroom comparison cannot establish a universal effect.",
 "Explain retrieval versus rereading, apply the idea to your own Zephyr routine, and propose a two-day follow-up check.",
 ["Compare immediate and delayed results in the 2006 paper; why would confidence alone be a misleading outcome?","Design a counterbalanced classroom comparison controlling time, topic familiarity and test difficulty."],
 [["What makes retrieval practice different from rereading?","You attempt to recover information from memory rather than receiving it again."],["What did the delayed tests in the cited prose experiments favor?","Earlier retrieval practice, relative to repeated study."],["Why include corrective feedback?","It helps identify and correct incorrect or incomplete recall."]]
)
];
const base=lessons.map((l,i)=>({...l,guide:first[i]}));
base[0].sources=[source("Fleming & Lau (2014) — How to measure metacognition (methodological review)","https://pmc.ncbi.nlm.nih.gov/articles/PMC4097944/"),source("Nickerson (1998) — Confirmation Bias (review PDF, UC San Diego)","https://psy.ucsd.edu/~mckenzie/nickersonConfirmationBias.pdf")];
base[1].sources=[source("OpenStax Biology 2e — The Science of Biology (textbook)","https://openstax.org/books/biology-2e/pages/1-1-the-science-of-biology")];
base[2].sources=[source("Foundational Statistical Principles: Sensitivity, Specificity and Predictive Values (review)","https://pubmed.ncbi.nlm.nih.gov/34065637/"),source("OpenStax Introductory Statistics — probability terminology","https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology")];
base[4].sources=[source("Library of Congress — Getting Started with Primary Sources (instructional guide)","https://www.loc.gov/programs/teachers/getting-started-with-primary-sources/")];
base[6].sources=[source("Roediger & Karpicke (2006) — Test-enhanced learning (primary study)","https://pubmed.ncbi.nlm.nih.gov/16507066/"),source("Using Testing as a Learning Tool (review)","https://pmc.ncbi.nlm.nih.gov/articles/PMC6920642/")];

const next=(subject,title,brief,task,hint,sources,g)=>({subject,title,brief,task,hint,sources,guide:g});
const extended=[
next("Systems biology","The Feedback Loop",
"Systems respond to changes in ways that can stabilize or amplify them. A feedback loop links a change to a later response that affects the original variable. Mapping the loop helps explain both biological regulation and organizational problems.",
"Map a negative and positive feedback loop. Identify the signal, response, direction, and possible delay.",
"Ask whether the response reduces or amplifies the original change, not whether it feels good or bad.",
[source("OpenStax Biology 2e — Homeostasis (textbook)","https://openstax.org/books/biology-2e/pages/33-3-homeostasis")],
guide(["Negative feedback counteracts a deviation; positive feedback amplifies it.","A loop needs a sensed variable and a response that feeds back into it.","Delay can lead to overshoot or oscillation."],
["A thermostat detects temperatures below a set point and turns on heating; the rise in temperature reduces the original deviation.","If confusion in a class causes students to disengage, fewer questions may leave more confusion unresolved: a reinforcing loop."],
"Trace cause-and-effect arrows around the full cycle. Label each relationship as increasing or decreasing. Ask what regulates the response, where the signal comes from, and how quickly it reaches the effector. A response can have beneficial or harmful consequences depending on the context.",
"OpenStax's section on homeostasis explains regulated ranges and contrasting feedback mechanisms. The classroom loop is a hypothetical analogy, not a demonstrated model of every class.",
"Biological loops often interact. A diagram is a simplified model and does not show every pathway or prove the direction of causality.",
"Draw or describe one balancing loop and one reinforcing loop from biology or your workplace.",
["Identify a delay and predict the outcome of increasing feedback strength.","Explain how two connected loops might have an unexpected consequence."],
[["What makes feedback negative?","The response opposes the initial deviation."],["What makes feedback positive?","The response reinforces the original change."],["Why can delay matter?","The response may arrive after the variable has already changed, causing overshoot."]])
),
next("Philosophical reasoning","The Shape of an Argument",
"An argument provides reasons for a conclusion. Deductive validity concerns structure; inductive support concerns probability. Abductive reasoning selects a plausible explanation among alternatives.",
"Classify three arguments and evaluate their premises. Construct a rival explanation for one conclusion.",
"Ask whether true premises could coexist with a false conclusion.",
[source("OpenStax Introduction to Philosophy — Types of Inferences (textbook)","https://openstax.org/books/introduction-philosophy/pages/5-4-types-of-inferences")],
guide(["Valid deduction preserves truth if its premises are true.","Sound deduction is valid and has true premises.","Induction and abduction provide defeasible support rather than certainty."],
["All registered attendees have passes; Carlos is registered; therefore Carlos has a pass. The form is valid, but real premises still require checking.","A room is wet. A spilled drink explains it, but a leak also could. Compare observations predicted by each explanation."],
"Write the conclusion separately from its supporting premises. Check whether the conclusion follows structurally, then assess the premises with evidence. When the reasoning is inductive or abductive, ask how strongly alternatives are ruled out.",
"OpenStax distinguishes deductive, inductive and abductive inferences and discusses explanatory virtues. The examples are original hypothetical arguments, not empirical findings.",
"Logical validity does not make a false premise true. The most convenient explanation is not necessarily correct; examine testable predictions.",
"Describe one valid deduction, one inductive generalization and one rival explanation.",
["Construct a formally valid but unsound argument.","Separate simplicity, explanatory scope and independent evidence when comparing hypotheses."],
[["What is soundness?","Validity plus true premises."],["Does induction guarantee its conclusion?","No; it supports the conclusion probabilistically."],["What is abduction?","Reasoning toward a plausible explanation of observations."]])
),
next("Cognitive psychology","The Attention Filter",
"Perception is not a camera recording. Attention prioritizes a small portion of available information, and expectations influence interpretation. Failing to notice an event is not proof that it did not occur.",
"Design a safe observation exercise with competing attention demands and discuss how to measure omissions.",
"Distinguish not seeing a detail from seeing it and forgetting it.",
[source("OpenStax Psychology 2e — Sensation and perception summary (textbook)","https://openstax.org/books/psychology-2e/pages/5-summary"),source("OpenStax Psychology 2e — Problems with Memory (textbook)","https://openstax.org/books/psychology-2e/pages/8-3-problems-with-memory")],
guide(["Sensation detects stimulation; perception organizes and interprets it.","Selective attention prioritizes information related to a task.","An omission can arise during attention, encoding or recall."],
["While counting passes in a sports video, you may miss an unrelated event in the scene.","A teacher monitoring pronunciation may miss a student's hesitation about the instructions; another observation task could reveal it."],
"Limited processing resources mean that the current goal changes which cues receive priority. Prior knowledge can help recognize patterns but can also bias interpretation. Alternating observation goals or independently reviewing a record can help reveal what a first pass missed.",
"OpenStax's chapters introduce sensory thresholds, selective attention and encoding failure. These are textbook explanations of research concepts, not a finding about your personal attention capacity.",
"An everyday observation exercise is informal and cannot diagnose attention disorders or intelligence. Context, task difficulty and prior familiarity affect results.",
"Describe one situation where the task could cause a missed detail, and a practical method for checking it.",
["Design a comparison between focused and divided attention with equivalent tasks.","Distinguish attentional omission from a false recollection in your measurement."],
[["What is selective attention?","Prioritizing some inputs or tasks over others."],["Does missing an event prove it didn't happen?","No; it may have gone unnoticed."],["How can an independent review help?","A different observer or focus can identify omissions or challenge the initial interpretation."]])
),
next("Molecular biology","The Silent Gene",
"Cells with the same inherited genome can have different functions because gene expression varies. Regulation affects whether, when and how much RNA or protein is produced, and how products are processed or used.",
"Compare two regulation stages and propose how to distinguish a change in RNA abundance from a change in protein abundance.",
"Do not equate gene presence with gene activity.",
[source("OpenStax Biology 2e — Regulation of Gene Expression (textbook)","https://openstax.org/books/biology-2e/pages/16-1-regulation-of-gene-expression")],
guide(["DNA sequence is not the same as expression.","Regulation can occur at transcriptional, RNA-processing, translational and protein levels.","Measuring RNA alone does not establish protein function."],
["A root cell and a leaf cell may share most of their genome but express different sets of genes.","If RNA abundance is unchanged while measured protein abundance rises, consider translation or protein stability rather than assuming transcription increased."],
"Follow the sequence DNA to RNA to protein, noting where regulation may enter. An environmental signal can influence transcription factors, RNA stability or translation. Choose measurements appropriate to the proposed mechanism; abundance and activity are distinct.",
"The OpenStax chapter maps regulation in prokaryotic and eukaryotic cells and several control stages. It provides a conceptual framework; the examples are hypothetical and not measurements from a specific experiment.",
"Different organisms and cell types use different mechanisms. A correlation between RNA and protein cannot alone establish which regulatory step changed.",
"Explain gene presence versus expression and give one possible reason RNA and protein measurements may differ.",
["Compare two regulatory levels in prokaryotes and eukaryotes.","Sketch a conceptual comparison of RNA abundance, protein abundance and activity; state what each would and would not establish."],
[["Can cells sharing a genome have different expression profiles?","Yes; regulation changes what is expressed and when."],["Does more mRNA always mean more active protein?","No; translation, degradation and modification can alter the relationship."],["Why measure multiple levels?","They can help distinguish competing regulatory explanations."]])
),
next("Social psychology","The Attribution Error",
"People explain behavior through personal traits or situational conditions. A quick conclusion about someone's character can overlook constraints, incentives or missing context.",
"Analyze one behavior through a dispositional and a situational explanation. Propose a respectful question that could clarify the situation.",
"Describe the behavior before labeling the person.",
[source("OpenStax Psychology 2e — What Is Social Psychology? (textbook)","https://openstax.org/books/psychology-2e/pages/12-1-what-is-social-psychology")],
guide(["Dispositional attribution explains behavior through personal characteristics.","Situational attribution considers environmental or contextual factors.","The fundamental attribution error is overemphasizing internal explanations for others' behavior in some contexts."],
["A teacher arrives late. Calling them irresponsible ignores possible transport disruptions; look for patterns and ask what happened.","A learner is quiet during a club. They may be shy, confused, nervous, tired or simply waiting for a turn."],
"First state the observable action without interpreting motive. Next list plausible personal and situational explanations. Consider repeated patterns and context, then ask a neutral clarifying question. Use the answer as information, not as proof of every possible explanation.",
"OpenStax summarizes attribution research and discusses the tendency to underweight situational causes. The examples illustrate possible explanations; they are not claims about particular teachers or students.",
"Culture, context and relationships influence attribution. Some behavior really reflects stable habits; considering situations does not excuse harm or eliminate accountability.",
"Choose a behavior you observed and describe two plausible alternative explanations, plus a respectful way to learn more.",
["Compare actor-observer interpretations and how context might affect them.","Separate accountability for an action from certainty about the person's motive."],
[["What is a situational attribution?","An explanation based on contextual conditions or constraints."],["Why consider both types of attribution?","The same behavior may have multiple plausible causes."],["Does understanding context mean ignoring harm?","No; accountability and causal interpretation are distinct."]])
),
next("Biochemistry","The Catalytic Gate",
"Enzymes accelerate reactions by lowering the activation-energy barrier. Their activity depends on molecular interactions and conditions; more catalyst does not change the reaction's equilibrium.",
"Explain catalysis, substrate binding and one factor affecting enzyme activity. Compare a hypothetical rate change with an equilibrium change.",
"Distinguish the speed of reaching equilibrium from the equilibrium itself.",
[source("OpenStax Biology 2e — Enzymes (textbook)","https://openstax.org/books/biology-2e/pages/6-5-enzymes")],
guide(["Catalysts lower the activation barrier rather than changing the overall free-energy difference.","The active site enables interactions with substrate molecules.","Temperature, pH, substrates and inhibitors can alter observed reaction rates."],
["An enzyme can help a reaction reach equilibrium faster without changing the equilibrium proportions.","A hypothetical rate that falls after a large pH shift may reflect altered binding, molecular structure or another affected step."],
"Imagine a reaction-energy diagram: the enzyme creates a lower-energy route between the same initial and final states. Reaction rate depends on how frequently productive interactions occur. Varying substrate concentration may yield saturation as available active sites become occupied.",
"OpenStax explains enzymes as biological catalysts and describes multiple regulatory influences. The rate examples are conceptual; they are not laboratory results or protocol instructions.",
"Simple saturation models do not describe all enzymes. Do not infer molecular mechanism from one rate measurement; several processes could produce a similar effect.",
"Explain why faster catalysis is not the same as changing equilibrium, then identify a factor that might change activity.",
["Compare a hypothetical competitive inhibitor with one that changes catalytic capacity.","Sketch a qualitative energy profile; distinguish activation energy from overall free-energy change."],
[["What does an enzyme lower?","The activation-energy barrier."],["Does a catalyst change equilibrium?","No; it affects the rate of reaching equilibrium."],["Why can observed activity fall with a condition change?","Binding, structure, reaction steps or other influences may change."]])
),
next("Ethics and philosophy","The Deliberate Response",
"Stoic ethics concerns living well through judgment, virtue and action rather than relying entirely on external outcomes. A useful practical question is which actions are within your agency and which outcomes depend partly on others or chance.",
"Analyze a setback using agency, judgment and responsibility. Compare the Stoic framing with a possible limitation.",
"Distinguish choosing a response from controlling everything that happens.",
[source("Stanford Encyclopedia of Philosophy — Stoicism, section on Ethics (scholarly reference)","https://plato.stanford.edu/entries/stoicism/")],
guide(["Classical Stoicism treats virtue and rational action as central to flourishing.","An outcome can matter without being fully controllable.","A considered response is different from suppressing emotion or accepting injustice."],
["A schedule changes unexpectedly. You cannot guarantee the original arrangement, but you can communicate, prioritize and find alternatives.","A student rejects feedback. You can improve how you convey it and respect the student's agency, but you cannot determine their reaction."],
"Separate the event, interpretation, relevant values and available actions. Ask what a fair and responsible response would be, including whether to seek help or change the environment. Reflection can reveal how assumptions influence emotion and choices, without demanding that you feel nothing.",
"The Stanford Encyclopedia surveys classical Stoic ethics, its account of flourishing and the role of virtue. This is philosophical scholarship rather than a clinical intervention study. The reflection examples are contemporary applications.",
"Ancient Stoic philosophy is broader than modern slogans about control. Its ideas are not a substitute for responding to systemic problems, receiving support or treating a medical condition.",
"Describe a recent challenge, one factor outside your control, one action within your agency, and a value that should guide that action.",
["Compare Stoic virtue with a competing account of what makes a good life.","Consider whether focusing on agency could neglect a social constraint; propose a constructive action."],
[["What is one difference between an action and an outcome?","You can choose many actions, while outcomes also depend on other factors."],["Does Stoicism require having no emotions?","No; thoughtful judgment and virtue are not simply emotional suppression."],["Can constructive action include seeking change?","Yes; acceptance of limited control does not forbid acting on injustice or seeking support."]])
)
];
window.AA_ORACLE_CONTENT=[...base,...extended];
})();
