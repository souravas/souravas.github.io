---
title: The Book of Why
author: Judea Pearl and Dana Mackenzie
year: 2018
summary: Data alone can't answer "why". Draw a causal diagram to see what to control for, what an action would do and what might have been.
---

# The book in brief

*Judea Pearl and Dana Mackenzie, The Book of Why: The New Science of Cause and Effect (2018). A chapter-by-chapter summary of the whole book, from the Preface to Chapter 10. The arrangement of the advice in "In practice" and "Putting it into practice" is this note's own; everything else in it is from the book, except the passages marked "Later research" and "Fact check". Those are not from the book. They were added to this note in December 2026, in the Introduction and Chapters 1 and 3 to 10. "Later research" is evidence mostly newer than the book. "Fact check" marks a place where the book differs from its source, or leaves out evidence that disagrees. They cover the clearest cases, not every claim.*

We ask "why?" all day long. Did the drug work? Was it the advertising or the tax cut? Would he be alive if he had not smoked? Yet for most of the twentieth century, Judea Pearl argues, science had no language for such questions. Statistics, which was born from a question about causes, told its students that correlation is not causation and stopped there. It never said what causation is, or how to tell when you have found it. Researchers thought in terms of causes and wrote in terms of "associations", and some questions that mattered a great deal, such as whether smoking causes cancer, took years longer to settle than they needed to.

The book's central claim is that **data alone can never answer a causal question**, however many data there are. You also need a model of how the world produced the data. Pearl's model is a simple one: a **causal diagram**, with a dot for each quantity and an arrow wherever one thing directly affects another. Once you have drawn your assumptions, clear rules tell you which things to control for and which to leave alone, whether your question can be answered from the data you have, and, if so, how to calculate the answer. Pearl calls this change the **Causal Revolution**.

Its main image is the **Ladder of Causation**. On the first rung we *see*: what does one thing tell us about another? On the second we *do*: what happens if we act? On the third we *imagine*: what would have happened if things had been different? Each rung needs more than the one below, and no pile of data from a lower rung will lift you to a higher one. Pearl places today's machine learning on the bottom rung, beside the owl, and people on all three.

Pearl is a computer scientist at UCLA who won the 2011 Turing Award. He first made his name with Bayesian networks, a way for machines to reason with probabilities, and then concluded that probability was not enough. The book mixes three things: the ideas themselves; the history, which has heroes (Sewall Wright and his guinea pigs, Barbara Burks, John Snow) and villains (Karl Pearson, R. A. Fisher); and his hopes for machines that understand cause and effect. It draws on his own research and on that of his students, and on famous cases such as smoking, cholera, cholesterol, admissions at Berkeley and climate change. He is a partisan and says so. Mackenzie, a mathematician turned writer, supplies much of the storytelling.

After reading it you should be able to say which rung a question is on, draw a diagram of your assumptions, spot a confounder, a mediator and a collider, and know which of them to control for. You should be able to explain why a randomized trial works and what to do when you can't run one, see through puzzles such as Monty Hall and Simpson's paradox, and tell a necessary cause from a sufficient one. You should also be much harder to fool with a statistic.

## The big ideas

- **Data are dumb about causes.** They say what goes with what, never why. You need a model of the process that produced them (Introduction, Chapters 1 and 10).
- **There are three kinds of question: seeing, doing and imagining.** Know which one you are asking, because an answer to one is not an answer to the next (Chapter 1).
- **Seeing is not doing.** `P(Y | X)` is what you find when you observe X. `P(Y | do(X))` is what you get when you make X happen. Most mistakes about causes confuse the two (Introduction, Chapters 1 and 4).
- **Draw your assumptions.** A diagram of dots and arrows makes them visible, so that they can be argued over, tested and used. A missing arrow is the strongest claim of all (Chapters 1, 2 and 8).
- **Three patterns explain most correlations.** A chain (a mechanism), a fork (a common cause) and a collider (a common effect). Controlling for the middle of the first two breaks the link. Controlling for a collider *creates* one (Chapter 3).
- **Don't control for everything.** Block every back-door path and leave the rest. Controlling for a mediator hides the effect, and controlling for a collider invents one (Chapter 4).
- **Randomized trials work because they imitate the do-operator.** They cut every arrow into the treatment. They are one good way to learn about causes, but not the only one (Chapter 4).
- **Ask how strong a hidden factor would have to be.** This is how the "smoking gene" was ruled out as the explanation for lung cancer (Chapter 5).
- **Paradoxes come from causal minds meeting statistical data.** The same table can support opposite conclusions, and only the story behind it can say which is right (Chapter 6).
- **You can sometimes find an effect without measuring the confounder.** Go in by the front door through a shielded mechanism, or use an instrument, which is something like a coin toss that nature has thrown for you (Chapter 7).
- **"What if?" has a method.** Work out what is special about this case, change one thing, and run the model again (Chapter 8).
- **Necessary and sufficient causes answer different questions.** Would it have happened without this? Would this be enough to make it happen? Blame needs both (Chapter 8).
- **Ask how a cause works, not only whether.** The navy lost its cure for scurvy because it had the mechanism wrong (Chapter 9).
- **Understanding causes is what machines lack.** Pearl thinks they can acquire it, and that it would let them explain themselves, reflect and act morally (Chapters 1 and 10).

## How the book is organized

| Section | What it answers |
|---|---|
| Preface | Why write about causality for everyone? |
| Introduction: Mind over Data | Why had science no language for "why", and what does one look like? |
| 1. The Ladder of Causation | What levels of understanding are there, and who can reach each one? |
| 2. From Buccaneers to Guinea Pigs | How did statistics come to ban causes, and who resisted? |
| 3. From Evidence to Causes | How do we reason from effects back to causes, and why isn't probability enough? |
| 4. Confounding and Deconfounding | What should you control for, and why do randomized trials work? |
| 5. The Smoke-Filled Debate | How was it settled that smoking causes cancer, and why did it take so long? |
| 6. Paradoxes Galore! | Why do Monty Hall, Simpson's and Lord's paradoxes fool us? |
| 7. Beyond Adjustment | How can you predict the effect of an action without doing it? |
| 8. Counterfactuals | How can you reason about what would have happened, in law, life and climate? |
| 9. Mediation | How does a cause work, and how much of it goes through each path? |
| 10. Big Data, AI and the Big Questions | Can data or machines understand causes, have free will and be moral? |
| Putting it into practice | The book's methods as a routine and a set of checks |
| Key terms | What each term means |
| The whole book on one page | Each chapter in a sentence or two |

# Preface

Pearl explains why he is writing for the general public after decades of writing equations for specialists, and what he hopes to give the reader.

## From transformation to revolution

In the preface to his technical book *Causality* (2000), Pearl made a claim that friends advised him to soften. He said that causality had gone from a mysterious idea to a mathematical object with clear meaning and sound logic, so that practical questions once thought metaphysical or unmanageable could now be solved with elementary mathematics. In short, causality had been mathematized. Looking back, he thinks he was too cautious. What he had called a transformation turned out to be a **Causal Revolution**, his name for the shift that has changed how many sciences think about cause and effect, and that is now spreading into education and applied work.

## Three aims

The book has three missions:

1. **To explain the ideas** of the Causal Revolution without mathematics, and how they affect our lives and our future.
2. **To tell the stories** of scientists, successful and not, who faced critical cause-and-effect questions.
3. **To take the revolution back to where it began, in artificial intelligence.** Pearl wants to describe how robots could be built that speak our own language of cause and effect. Such robots could explain why things happened, why they acted as they did and why nature works one way and not another. They could also teach us about ourselves: how our minds deal with cause and effect, credit and regret, intent and responsibility.

Writing for a general reader was new to him. Having to guess the reader's background, questions and reactions sharpened his own understanding, he says, more than all the equations that came before.

(The book is written in Pearl's voice, in the first person, though Mackenzie, a mathematician turned science writer, is its co-author.)

## In practice

- Try explaining your own field without its symbols. Pearl found that it taught him more than another round of equations.
- As you read, keep the three aims apart: the ideas (what the tools are), the history (why they took so long), and the AI question (whether a machine could use them).

# Introduction: Mind over Data

Why has science had no language for the simplest question of all, "Why?", and what does a language for it look like? Pearl's answer is that science, and statistics above all, banned talk of causes for most of a century. A new science of **causal inference** (the study of how to express cause-and-effect questions precisely, and how to answer them by combining knowledge with data) now gives us that language. His one-line message is that you are smarter than your data, because people grasp cause and effect and data never will.

## Questions science could not ask

Tens of thousands of years ago, people began to see that some things cause others, and that changing the first can change the second. Pearl says no other species grasps this as we do, and that organized societies and technology grew out of it. He treats the human brain as the most advanced tool ever made for handling cause and effect. If we understood its logic, we could build an "artificial scientist" that explains, experiments and learns.

The new science takes on questions that sound simple:

- How well does a treatment prevent a disease?
- Did the new tax law raise our sales, or was it our advertising?
- How much of the cost of health care is due to obesity?
- Can hiring records prove that an employer discriminates by sex?
- I am about to quit my job. Should I?

Each contains a causal word such as "prevent", "cause", "due to", "policy" or "should". We use such words every day, yet until very recently science had no way to write these questions down, let alone answer them.

## Why equations cannot say "cause"

Pearl blames a gap in vocabulary. Take a barometer. Its reading B follows the air pressure P, and we can write `B = kP`. But algebra lets us turn that around as `P = B/k` or `B − kP = 0`, and all three say the same thing. Nothing in the equation says that the pressure moves the barometer and not the other way round. If we cannot write down even that, we have no hope of writing down that a rooster's crow does not make the sun rise.

Why did nobody fix this? Partly because tools are made when they are needed, and we are so good at reasoning about switches and ice cream that we saw no need. Pearl gives parallels. Probability theory arrived only when gamblers invented complicated games (Pascal, Fermat and Huygens in the 1650s). Life tables came when insurers needed to price annuities (Halley and de Moivre). The theory of errors came when astronomers needed accurate predictions (Bernoulli, Laplace and Gauss).

## The prohibition

The irony is that the need for a theory of causes appeared just as statistics was being born. Francis Galton and Karl Pearson founded modern statistics by asking a causal question about heredity. They failed to answer it, and instead of asking why, they declared such questions out of bounds and built a science without causes. The geneticist **Sewall Wright** was the shining exception. In the 1920s he invented path analysis, the direct ancestor of the book's methods, but it was neglected for decades.

Pearl calls the long period in which causal words were practically forbidden the **Prohibition era**. When you forbid speech, he argues, you also forbid thought, and you stifle methods and tools. Every statistics student learns to chant that correlation is not causation, which is true. But the textbooks never say what causation *is*. Students may only say that two things are "related" or "associated". (An endnote allows one possible exception: a randomized controlled trial.)

> **Later research.** Other specialists tell this history less harshly. A [2020 review](https://arxiv.org/abs/2003.11635) by the statisticians Peter Aronow and Fredrik Sävje calls Pearl one of the giants of the field and the book important, but its history selective and narrow, with rivals brought on mainly to be proved wrong. They also think that the book is too hopeful. The hard part, above all in the social sciences, is not working out what a diagram implies but agreeing on a diagram in the first place.

The heritage of this era is today's faith in Big Data. Pearl insists that **data are profoundly dumb**. Data can tell you that people who took a medicine recovered faster than people who didn't. They cannot tell you why. Perhaps those who took it were richer, and would have got well at the same speed on nothing at all.

Things have changed in the past three decades. A century ago, asking whether smoking causes ill health would have been called unscientific. Even twenty years ago, asking a statistician whether the aspirin stopped my headache was, in a colleague's words, a topic for a cocktail party. Today such questions are asked routinely and answered mathematically.

## Two languages: diagrams and the do-operator

The **calculus of causation** has two languages:

- **Causal diagrams** express what we know. A causal diagram is a picture of dots and arrows. The dots are **variables** (quantities of interest). An arrow from one to another means that the second "listens" to the first. If you can use a map of one-way streets, you can use a causal diagram. Economists may prefer equations, and some statisticians prefer a list of assumptions. What matters is that the model describes the process that *generates* the data.
- **A symbolic language of queries** expresses what we want to know. If D is a drug and L is lifespan, then `P(L | do(D))` is the probability that a typical patient would live L years if *made* to take the drug.

The **do-operator** marks an intervention as opposed to an observation. Compare two expressions:

| Expression | Meaning | What it tells you |
|---|---|---|
| `P(L \| D)` | the chance of lifespan L among patients we *see* taking the drug | Mixes the effect of the drug with whatever made those patients take it |
| `P(L \| do(D))` | the chance of lifespan L if patients are *made* to take the drug | The effect of the drug itself |

If only dying patients chose the drug, the first number would make a good drug look deadly. Making everyone take it, or go without, whatever their condition, washes out such differences.

Everything in the book rests on this gap between **seeing and doing**. Seeing a barometer fall raises the chance of a storm. Pushing the needle down does not. A world that knew only the first kind of expression would be a strange one. Patients would avoid doctors so as to be less likely to be ill, and cities would fire their firefighters to have fewer fires. Doctors would recommend a drug to men and to women, but not to patients whose sex they did not know (a paradox explained in Chapter 6). One of the revolution's greatest achievements is to predict the effect of an intervention without carrying it out.

## Counterfactuals

A **counterfactual** is a question about what would have happened if something had been different. Joe took the drug and died a month later. Did the drug kill him? To answer, we must imagine Joe about to take it and changing his mind. Classical statistics cannot even ask this. Causal inference can both write it and, in many cases, answer it with an algorithm.

Counterfactuals sound unscientific, since no observation can confirm them. Yet our judgments about them are reliable and shared. We all agree that if the rooster had been silent this morning, the sun would still have risen. That is because counterfactuals are not whims. They come from the structure of our model of the world, and two people with the same causal model will agree on every counterfactual. They are also the building blocks of moral behavior: reflecting on what we did and what we might have done is the basis of free will and responsibility.

## Why a computer scientist cares

Pearl came to this from artificial intelligence, and it shapes the book in two ways. First, the test of understanding in AI is whether you can explain the thing to a robot, so he is obsessed with notation, vocabulary and grammar. Without words for a question nobody can ask it, let alone answer it. Second, in the late 1980s he came to see machines' lack of causal understanding as perhaps the biggest obstacle to human-level intelligence. He believes strong AI is achievable and need not be feared, precisely because causal reasoning will let machines reflect on their mistakes, act as moral beings and talk with us about their intentions.

## A blueprint: the causal inference engine

Pearl offers a flowchart of a **causal inference engine**. It is a design for a future AI, and also a guide to how causal analysis works today. It takes in three things (assumptions, a query and data) and gives out three (a yes or no, an estimand and an estimate). Its nine numbered boxes:

1. **Knowledge.** Everything the reasoner has learned from experience, education and culture. It is drawn with a dashed outline because it stays implicit in the mind.
2. **Assumptions.** The part of that knowledge that the researcher makes explicit.
3. **Causal model.** The assumptions put into a usable form. Pearl prefers diagrams because they are transparent. For drawing them, causation has a simple definition: X causes Y when Y "listens" to X, which means that Y takes its value partly from what X says.
4. **Testable implications.** The pattern of arrows usually implies patterns in the data. For example, if no path connects D and L, the two should be independent. If the data disagree, revise the model.
5. **Query.** The scientific question, written in causal vocabulary, such as `P(L | do(D))`.
6. **Estimand.** From the Latin for "that which is to be estimated": a recipe for calculating the answer from the kind of data we have. Before producing it, the engine asks whether the query *can* be answered under this model. If both D and L depend on some Z that we cannot measure, no amount of data will help, and collecting it is a waste of time. Go back to boxes 2 and 3 to add knowledge or a simplifying assumption, at the risk of being wrong.
7. **Data.** The ingredients for the recipe.
8. **Statistical estimation.** Data are a finite sample, so chance errors remain. Statistics is good at handling these.
9. **Estimate.** The final answer, such as "the drug increases the lifespan of these patients by 30 percent, plus or minus 20 percent". The answer adds to knowledge (box 1), and a surprise may lead you to improve the model (box 3).

Two features stand out. First, **data come last**: only after the model, the query and the estimand are settled. In traditional statistics the query and the estimand are the same thing, so no causal knowledge is needed. This is why some statisticians find it hard to accept that some knowledge lies outside the data. Many AI researchers likewise hope, usually silently, to skip the model and let the data guide them.

Second, the engine is **adaptable**. The recipe depends only on the structure of the model, so it works on any data that fit the same structure. Someone who learned to predict drug results purely from one hospital's data must start again in a hospital across town, where diet, hygiene and work habits differ. Someone who understood how the drug worked could take the same recipe and apply it to the new data. Fitting a function to data is all a deep-learning program can do, Pearl says.

## What is coming

Pearl previews the chapters. The most useful point for later is philosophical. In 1748 David Hume defined a cause as an object followed by another, where all similar objects are followed by similar ones, "or, in other words", where without the first the second would never have existed. The philosopher **David Lewis** pointed out that these are two definitions and not one: *regularity* (B regularly follows A) and *counterfactual* (no A, no B). Most thinkers used the first. Lewis argued that the second is closer to how we think: a cause is something that makes a difference.

## In practice

- Before you look at data, write down the causal question in words like "prevent", "make" or "because of", then ask what model of the world you are assuming.
- Ask of any comparison: did we *see* these people do it, or did we *make* them do it?
- Check whether your question can be answered at all before you collect more data. If an unmeasured factor drives both cause and effect, more data will not help.
- State your assumptions where others can see them. The rest of your knowledge stays hidden in your head.
- When a prediction is moved to a new place or time, ask whether it rests on an understanding of the process or only on a pattern in the old data.

# 1. The Ladder of Causation

What must a mind be able to do to understand causes? Pearl argues that there are three distinct levels of ability (seeing, doing and imagining), which he arranges as the rungs of a ladder. Each level can answer questions that the one below cannot, and no quantity of data from a lower rung will lift you to a higher one.

## What Adam and Eve got right

Pearl first read the story of Eden at six or seven. Rereading it in the 1990s, while writing *Causality*, he noticed something new. God asks Adam and Eve *what* they have done. Both answer with *why*: the woman gave me the fruit, the serpent deceived me. God asked for facts and got explanations, and both of them expected the explanations to change how their actions looked.

He draws three lessons. Early in our evolution we realized that the world is made not only of dry facts but of facts held together by a web of causes. Most of what we know is explanation and not fact, so intelligent machines should be built around explanations too. And we did not drift from handling data to explaining it. We made a leap, and it needed a push from outside, just as a machine given only raw data will never arrive at an explanation.

The fossil record shows a similar unexplained leap. Humans evolved from apelike ancestors over five or six million years. Then, in roughly the last 50,000 years, came what is called the Cognitive Revolution or the Great Leap Forward, when we began to change our surroundings and our own abilities far faster. Eagles took millions of years to evolve superb eyesight and never made a telescope. Humans did so within centuries. Pearl calls this the "super-evolutionary speedup". The historian Yuval Harari, in *Sapiens*, credits our ability to imagine things that do not exist, which let large groups cooperate. For Pearl the link with causes is plain: it is useless to ask for the cause of something unless you can imagine its consequences. You cannot say Eve caused you to eat the apple unless you can picture a world in which she did not hand it to you.

## The mammoth hunt: a mental model

This new imagination made planning possible. To plan a mammoth hunt, a tribe has to decide how many hunters to bring and which way to approach, by imagining and comparing the results. That needs a mental model of reality. Pearl's first causal diagram has arrows running from the number of hunters, the size of the mammoth, the weather, the terrain, the direction of attack and "other factors" into one dot: the chances of success. No cause guarantees anything. Each one shifts the probability.

The model has a feature that matters for everything that follows, **modularity**: you can change one part without touching the rest. To consider nine hunters instead of eight, the tribe changes that one item and works out the chances again.

## The three rungs

Pearl defines the rungs by the *questions* each can answer. He borrows this approach from Alan Turing, who classified thinking systems by the queries they could handle, because it avoids endless arguments about what causality "is". The **Ladder of Causation** looks like this:

| Rung | Activity | Typical question | Examples | Who is there |
|---|---|---|---|---|
| 1. **Association** | Seeing, observing | What if I *see* …? How would seeing X change my belief in Y? | What does a symptom tell me about a disease? What does a survey tell us about the election? | Most animals, and today's learning machines |
| 2. **Intervention** | Doing | What if I *do* …? How can I make Y happen? | If I take aspirin, will my headache go? What if we ban cigarettes? | Tool users who plan rather than imitate; babies who experiment |
| 3. **Counterfactuals** | Imagining, looking back, understanding | What if I *had done* …? Why? | Was it the aspirin that stopped my headache? Would Kennedy be alive if Oswald had not killed him? What if I had not smoked for the last two years? | Humans |

### Rung one: association

This is prediction from passive observation. An owl works out where a rat will be a moment from now. A Go program learns from millions of games which moves go with winning. A shop asks how likely a customer who bought toothpaste is to buy dental floss too. The answer is a **conditional probability**, written `P(floss | toothpaste)`: the probability of floss, given that you *see* toothpaste. Correlation and regression belong here. Statistics alone cannot say whether toothpaste or floss is the cause, and for prediction it may not matter. The owl hunts well without knowing why the rat goes from A to B.

Pearl puts today's learning machines, deep learning included, on this rung beside the owl. Their successes are remarkable. But what they have shown, he argues, is that some tasks we thought were hard are not. They fit a function to data, as a statistician fits a line to points, only with many more layers. A driverless car will not work out for itself that a pedestrian holding a bottle of whiskey may react differently to a horn. Someone has to program that in. He quotes Gary Marcus on a field full of tiny discoveries but far from human thinking, and Adnan Darwiche, whose paper asks whether we have human-level intelligence or animal-like abilities. The machines have impressive abilities but no intelligence, because they have no model of reality.

### Rung two: intervention

What happens to floss sales if we *double the price* of toothpaste? This is `P(floss | do(toothpaste))`. It cannot be read from past sales. When the price was high before, there was some reason, such as a shortage that raised prices in every shop. Now you will raise it whatever the market is doing, and customers can go next door. Seeing smoke tells you one thing about fire; making smoke tells you another.

The direct way to answer is to experiment, as companies like Facebook do all the time. Less well known, even in Silicon Valley, is that a good enough causal model lets you answer rung-two questions with rung-one data and no experiment. "How?" is a cousin of the same question: we have too much toothpaste in the warehouse, so what price will clear it?

### Rung three: counterfactuals

My headache has gone, but why? Was it the aspirin, the food, or the good news? To answer you must go back, change history and ask what would have happened without the aspirin. No experiment can un-treat someone already treated. Counterfactuals have an awkward relation with data, because data are facts and counterfactuals contradict facts. In the shop, the top-rung question is whether a customer who *did* buy toothpaste would still have bought it at twice the price.

Science has always used counterfactuals. Hooke's law says that if the weight on this spring had been double, its extension would have been double too. We treat every one of these possible worlds as known, though only one exists. The rewards are large. Knowing why a blunder happened lets us correct it, knowing why a treatment worked for some and not others can lead to a new cure, and asking "what if" lets us learn from history. Pearl quotes Democritus, who would rather find one cause than be king of Persia.

His emblem for this rung is the **Lion Man** of Stadel Cave in Germany, a mammoth tusk carved about 40,000 years ago into a creature half man and half lion. Earlier people had made tools, beads, flutes and carvings of real animals. This was pure imagination, and the ancestor of every theory and invention, since each had to exist in someone's mind first. Within 10,000 years nearly all other hominids were extinct.

> **Later research.** The Lion Man is no longer the oldest known image of an imaginary creature. A cave painting in Sulawesi, Indonesia, shows several figures that seem to be [part human and part animal](https://pubmed.ncbi.nlm.nih.gov/31827284/), hunting pigs and small wild cattle. In 2024 it was [redated to about 50,000 years ago](https://pubmed.ncbi.nlm.nih.gov/38961284/), and a nearby scene with human-like figures to at least 51,200. That moves the date and place of the first evidence, not Pearl's point about imagination.

An endnote adds that rung three is also where causality applies to individuals. "What would have happened to Mr. Smith if he had been vaccinated?" cannot be answered from rung two, and it is the basis of personalized medicine.

## The mini-Turing test

In 1950 Turing proposed that a machine could be called thinking if a person exchanging typed messages with it could not tell it from a human. He expected that within fifty years a program would fool an average judge 30 percent of the time after five minutes. He was somewhat off. As of 2015, in twenty-five years of the Loebner Prize competition, no program had fooled all the judges or even half of them.

> **Later research.** Programs can now pass a test like Turing's. In a [2025 experiment](https://arxiv.org/abs/2503.23674), not yet peer-reviewed when posted, people chatted for five minutes with a person and a program at the same time and guessed which was which. GPT-4.5, told to play a humanlike character, was taken for the human 73 percent of the time, more often than the real people were. That is Turing's imitation game. It is not Pearl's test of causal reasoning, which the note in Chapter 10 covers.

Turing also suggested building a child's mind and teaching it. He thought a child's brain was like a blank notebook, which was wrong, since it is rich in built-in mechanisms. But Pearl thinks he was on to something: we will not get humanlike intelligence without childlike intelligence, and mastering causes is a key part of that.

Pearl sets a smaller goal, the **mini-Turing test**. Take a simple story, encode it in a machine in any way you like, and see whether the machine answers causal questions about it as a person would. It is "mini" because it covers only causal reasoning, and because the machine is given the story and doesn't have to learn it. Representation comes first and acquisition second: without somewhere to store knowledge, you cannot learn it. Passing this test, he says, has been his life's work.

Could a machine cheat by storing a list of all the answers? This is John Searle's **Chinese Room** objection. Pearl replies that cheating is impossible. With only ten yes-or-no variables there are about 30 million possible questions, and with a few more the list would need more entries than there are atoms in the universe. The mind must therefore hold a compact representation and a procedure for getting answers out of it. He believes that representation is a causal diagram, and says no other model is known to pass the test.

## The firing squad: one story, three kinds of question

A court orders an execution (CO). The order goes to a captain (C), who signals two soldiers, A and B. They are obedient, expert shots, and if either fires the prisoner dies (D). The diagram is CO → C, then C → A and C → B, then A → D and B → D. Each variable is true or false.

- **Association.** The prisoner is dead. Was the court order given? Trace the arrows and the answer is yes. Soldier A fired. Did B? Yes, because A fires only on the signal, which B also got. This holds although A does not *cause* B to fire.
- **Intervention.** What if A decides to fire without waiting for the signal? By ordinary logic this is a contradiction, because A fires only on command. So the computer must be taught to break the rules: when you make an event happen, *remove all the arrows pointing into it* and set it by hand. Erase the arrow from C to A, set A to true, and the prisoner dies. But we no longer conclude that B fired. If we *see* A shoot, B shot too. If we *make* A shoot, B probably did not. This erasing is what Pearl calls graph **surgery**.
- **Counterfactual.** The prisoner is dead, so we know that the order was given and both soldiers fired. What if A had decided not to? Keep the history as it was, cut the arrow into A and set A to false. B still fires, and the prisoner is still dead. This may be one reason that firing squads exist: each shooter can tell himself that the man would have died anyway.

Big Data would not have helped. A reporter recording executions day after day would see only two cases: all five variables true, or all five false. Nothing in those records tells you what happens if you persuade A not to shoot.

## The vaccination debate: probabilities behind the arrows

Real questions involve uncertainty. When the smallpox vaccine first came to Europe, data showed more people dying from inoculation than from smallpox, and some wanted it banned. Pearl shows with invented numbers how that can happen while the vaccine saves lives.

> **Fact check.** The book gives no source for this, and the best-known figures from that debate point the other way. In London in the 1720s James Jurin collected reports on people inoculated with smallpox itself. By [his figures](https://www.jameslindlibrary.org/articles/james-jurin-and-the-avoidance-of-bias-in-collecting-and-assessing-evidence-on-the-effects-of-variolation/) at most 1 in 91 of them died, while about 1 in 6 of those who caught smallpox naturally did, and smallpox caused about 1 in 14 of all deaths in the city. The invented numbers that follow still make a fair point: when nearly everyone is protected, more people can die of the protection than of the disease.

Of 1 million children, 99 percent are vaccinated.

| | Children | Bad event | Deaths |
|---|---|---|---|
| Vaccinated | 990,000 | 1 in 100 has a reaction: 9,900 | 1 reaction in 100 is fatal: **99** |
| Not vaccinated | 10,000 | 1 in 50 gets smallpox: 200 | 1 case in 5 is fatal: **40** |

The vaccine kills more children than the disease does. But ask the counterfactual: what if nobody had been vaccinated? Then 20,000 children would have caught smallpox and 4,000 would have died. Compared with the 139 who did, that is 3,861 more. The diagram has two paths from vaccination to death, one through reaction and one through smallpox.

The lesson is that behind each arrow lies a rule or probability saying how Y responds to X. Sometimes we know it and more often we estimate it from data. The surprise of the Causal Revolution is how often we can leave these details blank, since the *shape* of the diagram alone tells us how to estimate the answer.

The same routine worked in all the examples: turn the story into a diagram, listen to the question, do the matching surgery, and calculate from the changed model. Nothing about a diagram is magic. It works because, in drawing it, we asked who could directly cause what. Reverse the arrow between vaccination and smallpox and you would get the same associations in the data, but conclude that smallpox affects vaccination.

Pearl concludes that cause is more basic than probability. We learn it before language or mathematics; he cites research that three-year-olds already understand the whole ladder. It is also more **robust**. If a safer vaccine arrives and hygiene improves, every probability changes, but the diagram stays the same, and so does the recipe for the answer. That, he guesses, is why human intuition is organized around causes.

> **Later research.** Three may be too young for the top rung. In a [2019 study](https://pubmed.ncbi.nlm.nih.gov/30414500/) children were asked what would have happened if one of two blocks had not been put on a machine. Five-year-olds were nearly perfect and four-year-olds did better than chance, but three-year-olds did not. Other researchers, using [harder questions](https://pubmed.ncbi.nlm.nih.gov/23219156/), found that some children do not fully manage it before 12. Children do reason about causes early, but the last rung seems to come later.

## Why probability cannot define cause

Philosophers from Hume and Mill to Reichenbach, Suppes and Cartwright have tried to say what a cause is. A popular idea is **probability raising**: X causes Y if X raises the probability of Y. This fits everyday talk, as when we say that reckless driving causes accidents. But philosophers wrote it as `P(Y | X) > P(Y)`, which says only that *seeing* X makes Y more likely. That may be because Y causes X, or because something else, Z, causes both. Ice-cream sales "raise the probability" of crime because both go up in hot weather.

They tried to repair it by holding "background factors" constant. Compare only days at ninety degrees, and ice cream and crime are no longer linked. But which factors belong in the background? Nobody could say in general, because **confounding** (a common cause that mixes up a comparison) is itself a causal idea. In 1983 **Nancy Cartwright** proposed including any factor that is "causally relevant". That was progress, but it gave up on defining cause by probability alone.

Pearl's rescue is the do-operator: X causes Y if `P(Y | do(X)) > P(Y)`. This belongs to rung two. He himself refuses to *define* causation. A definition would have to reduce it to something on a lower rung, which cannot work. Geometry does not define "point" and "line" either, yet it answers every question about them from axioms. (An endnote says the undefined primitive here is "listening to", shown by an arrow.) He warns that economists are still making the old mistake under names like "Granger causality".

He then confesses to the same error. In the early 1980s he thought that uncertainty was the main thing missing from AI and that probability was the way to handle it. He developed **Bayesian networks**, which compute how likely some facts are given others. In a 1988 book he described causation as merely an efficient way to talk about relevance. The words embarrass him now, because relevance belongs to rung one. Two small twists were needed to lift the networks up the ladder: surgery on the graph in 1991, for interventions, and a further step in 1994, for counterfactuals. Probabilities, he sums up, describe our beliefs about a world standing still. Causality says how those probabilities change when the world changes, whether by action or by imagination.

## In practice

- Put every question on the ladder before you try to answer it. Is it about what you would see, what would happen if you acted, or what would have happened?
- Do not use a rung-one answer (a correlation or a prediction) to settle a rung-two decision. Past high prices do not show what *your* price rise will do.
- To think through an action, draw the diagram, erase the arrows into the thing you are setting, and follow the arrows out of it.
- To ask "was it because of X?", keep everything that really happened, change only X, and see whether the result changes.
- When a safety measure seems to do more harm than the danger, ask what would have happened without it.
- Use words like "listens to". Who listens to whom is often easier to agree on than what causes what.

# 2. From Buccaneers to Guinea Pigs: The Genesis of Causal Inference

How did statistics, which began with a question about causes, come to ban the word? And who first defied the ban? This chapter tells of Francis Galton, who went looking for a cause and found correlation; of Karl Pearson, who made correlation into a creed; and of Sewall Wright, who drew the first causal diagram to explain the coats of guinea pigs.

## Galton's machine

On February 9, 1877, **Francis Galton**, a gentleman scientist and Charles Darwin's cousin, gave a Friday evening lecture on heredity at the Royal Institution in London. He showed the audience a board with rows of pins, now called a **Galton board** (it is the game Plinko on *The Price Is Right*). Balls dropped at the top bounce left or right at each pin and collect in slots at the bottom. One ball is unpredictable. A thousand balls always pile up in a bell-shaped curve, because each path is a sum of many random left-or-right choices, and by Laplace's **central limit theorem** (1810) such sums follow the normal distribution.

Human heights follow the same curve. So Galton took the board as a causal model of heredity: we inherit our height as a ball inherits its position. But this raises a puzzle. Add more rows, to stand for more generations, and the curve gets wider and wider. Human heights do not spread out. There were no nine-foot people a century ago and there are none now. What holds the population steady?

Galton had been puzzling over this for eight years, since his book *Hereditary Genius*. He had traced the pedigrees of 605 "eminent" Englishmen to show that genius runs in families, and found that their fathers and sons were somewhat less eminent, and their grandparents and grandchildren less eminent again. (Pearl points out the flaws. How do you define eminence? And isn't privilege a likelier cause than talent?)

## Regression to the mean

With height, which is easier to measure, the pattern was clear. The sons of tall men are taller than average, but not as tall as their fathers. The sons of short men are shorter than average, but not as short. Galton called this "regression toward mediocrity". We call it **regression to the mean**, and it is everywhere. Students who do best on one test do well on the next, but not as well. Baseball's Rookie of the Year often has a "sophomore slump".

In 1877 Galton believed that it needed a cause. He added sloping chutes to his board, which pushed the balls back toward the middle between one generation and the next, and showed in triumph that they exactly canceled the spread. He thought this was a physical law, like a spring returning to its natural length.

He was wrong, and people still make the same mistake. Commentators explain the sophomore slump by overconfidence, or by opponents who have learned the player's weaknesses. They may be right, but no such cause is needed. Daniel Kahneman's formula explains it: success is talent plus luck, and *great* success is a little more talent and a lot more luck. The luck does not repeat.

By 1889 Galton had seen this himself, through two discoveries. First, tall men have long forearms, but not as far above average as their height. Neither causes the other. He called such things "co-related", later "correlated". Second, regression also works backward in time. Fathers of tall sons are taller than average but shorter than their sons. Since a son's height cannot cause his father's, regression cannot be a causal process.

How can tall fathers have shorter sons while tall sons have shorter fathers? Because these are two different groups. Take all fathers of six feet (72 inches): their sons average about 71 inches. Now take all sons of 71 inches: their fathers are a different set of men, a few over six feet and many under it, and they average about 70.3 inches. On a scatter plot of fathers against sons, the first group is a vertical slice through the cloud of dots and the second is a horizontal slice.

If you mark the best prediction for each slice, the marks fall on a straight line, the **regression line**. Its slope, once the scales are adjusted, tells you how well one quantity predicts the other: 1 for perfect prediction, 0 for no better than a guess. The slope is the same whichever you predict from the other, so it says nothing about cause and effect. Galton's disciple Karl Pearson turned it into the **correlation coefficient**, still the first number any statistician computes. It was the first objective measure of how two things are related, whether one causes the other, both share a cause, or neither.

## Where Galton's model went wrong

Galton set out to find causes and discovered a relation that ignores them. Having no biological explanation for the chutes, he dropped the question of the stable population. The historian Stephen Stigler calls it a supreme irony that an attempt to put Darwin into mathematics ended with the heart of Darwin's work thrown away.

With a causal diagram, Pearl can see the mistake at once. In Galton's board, each generation's *result* passes to the next, luck and all: Success 0 → Success 1 → Success 2, with new luck added each time. So luck piles up and the curve widens. That may suit wealth or eminence. For height, only the genes pass on: Talent 0 → Talent 1 → Talent 2, and each generation's result depends on its own talent and its own luck, which dies with it. In this second model nothing spreads and no chutes are needed. All that remains is to explain why the genes stay stable, and G. H. Hardy and Wilhelm Weinberg did that in 1908 (the **Hardy-Weinberg equilibrium**), using Mendel's causal theory of inheritance. Galton could not have known of Mendel, whose work of 1866 lay forgotten until 1900.

Pearl admits that he is judging the past by what we know now, which historians mock as **Whig history**. Here he does it with pride. Without a causal lens, he says, historians celebrate the birth of correlation and don't notice what died: causation.

## Pearson: the zealot

**Karl Pearson** said that reading Galton made him feel like a buccaneer of Drake's day. He took Galton to mean that there was something broader than causation, namely correlation, and that causation was only its extreme case (a coefficient of 1 or −1). With this idea, mathematics could enter psychology, medicine and sociology.

Pearson went much further than Galton. Galton had shown that one phenomenon needed no causal explanation. Pearson removed causation from science altogether. In *The Grammar of Science* (1892) he wrote that causation is only the experience that a sequence has recurred, and that science cannot show it to be necessary. Everything we can say about two things can be put in a table of counts. In other words, data are all there is. Only the bottom rung of the ladder exists.

Why this leap? Pearson was a **positivist**: he believed that what we call the universe is made by our minds, and that science only describes what is in them. A cause outside the mind could then have no meaning. He once compared force as the cause of motion to a tree-god as the cause of growth. His biographer Ted Porter describes a man who called himself an enthusiast, or zealot. He changed his name from Carl to Karl out of love for Germany, offered to translate Marx's *Das Kapital*, and founded a club to discuss the position of women. When he found correlation, he found his cause. He founded the journal *Biometrika* in 1901 and a laboratory at University College London that was the world's center of statistics for two decades. He demanded loyalty and drove out dissenters. George Udny Yule, an early assistant, wrote after Pearson's death of his desire for domination, and of how hard it was to stay friends with him after disagreeing.

## Cracks in the edifice

Even Pearson could not do without causes. He wrote about **spurious correlation**, an idea that makes no sense without them. Some correlations are silly. Countries that eat more chocolate per person win more Nobel Prizes, presumably because rich Western countries do more of both. But that is a causal explanation. Pearson had to say that real correlations show an "organic relationship", and Pearl asks what that could be other than causation under another name.

He and Yule collected several kinds:

- **Confounding.** A common cause, as in the chocolate example.
- **Trends in time.** Yule found a correlation of 0.95 between England's death rate and the share of marriages held in the Church of England. Both were simply falling over the same years.
- **Mixed populations.** In 1899 Pearson measured 806 male and 340 female skulls from the Paris Catacombs. Within each sex, length and breadth were hardly related. Combined, the correlation was 0.197, which looks significant. A short skull was more likely to be a woman's, and so to be narrow as well.

The last is a case of Simpson's paradox (Chapter 6). Pearson wrote that it must come as a shock to people who treat every correlation as cause and effect. Pearl calls it a missed opportunity. Pearson told his followers only that an "artificial" mixture is bad, never how to know when to combine the data and when to split them. Sometimes the combined data are the right ones.

Yule broke ranks, but only a little. In 1899 he asked whether "out-relief" (welfare given at home and not in the poorhouse) increased poverty. Districts that gave more of it were poorer. He suspected that they had more old people, compared districts with the same share of old people, and found that the link remained. So he wrote that the poverty was "due to" out-relief, and then added a footnote saying that "due to" should strictly be read as "associated with". Pearl says that generations of scientists have followed him: they *think* "due to" and *say* "associated with".

## Sewall Wright and the guinea pigs

**Sewall Wright** came to Harvard in 1912 from a tiny college in Illinois, in a graduating class of seven. In 1915 the US Department of Agriculture hired him to look after its guinea pigs and sort out twenty years of messy records. There he met a puzzle. Mendel's genetics predicted that after generations of brother-sister mating a trait would become fixed. Yet even the most inbred families still varied from mostly white to mostly colored. Wright suspected that "developmental factors" in the womb were at work, and he was right.

To measure them he drew a picture. Letters stood for heredity (H), development (D) and environment (E), with arrows from each cause to its effects, from the parents down to two offspring. Beside each arrow he put a small letter, a **path coefficient**, for the strength of that effect. Then he found a rule: to predict the correlation between two things, trace the paths that connect them and multiply the coefficients along the way. This was the first bridge between causes and probabilities, between rung two and rung one. And it could be crossed in the other direction. Starting from the correlations in the data, he could solve the equations for the hidden causal strengths. The slogan that correlation does not imply causation now had to give way to "*some* correlations do imply causation".

His result: in a randomly bred population, 42 percent of the variation in coat pattern came from heredity and 58 percent from development. In a highly inbred family the figures were 3 percent and 92 percent. Twenty generations of inbreeding had removed the genetic variation and left the developmental factors.

Published in 1920, this was the first causal diagram ever printed. Pearl draws out two points about reading such a diagram:

- **A missing arrow says more than an arrow does.** Leaving one out claims that the effect is exactly zero. Drawing one in says only that there may be an effect, of unknown size.
- **Path coefficients** were read at the time as the share of variation explained. The modern reading is the result of an imagined intervention on the cause. In Wright's simple models the two agree.

## Niles attacks, Wright does not blink

In 1921 Henry Niles, a student of a student of Pearson, published a savage reply. Contrasting cause and correlation was unjustified, he said, because causation is just perfect correlation. He denied that a simple diagram could truly represent how variables act on each other. He then misapplied Wright's rules, got wrong answers and declared the method worthless.

Pearl uses Wright's defense to answer objections that he still hears:

- **"You don't know all the relationships."** Then use the diagram to explore. Suppose certain arrows, work out the correlations they predict, and compare them with the data. Herbert Simon rediscovered this use in 1953.
- **"Isn't it circular? You assume what you want to prove."** No. Wright put in mild, obvious, qualitative assumptions (the young do not influence their parents' coats) and got out a number that nobody could have guessed: 42 percent. Getting the non-obvious out of the obvious is a triumph.
- **"You can't discover causes this way."** Wright never said that he could. Finding causes from scratch is **causal discovery**, which is much harder. His aim, and the book's, is to combine what we already know about causes with data in order to answer useful questions. But you cannot get causal conclusions without *some* causal assumptions.

Pearl admires Wright's courage. He was a self-taught mathematician facing the entire statistical establishment, with no theorem and no authority to quote. Pearl compares him with a child who says that 3 + 4 = 7 when the whole class and the teacher say 8, and to Galileo, who according to legend muttered "And yet it moves" after being forced to recant.

## How fast does a guinea pig grow before birth?

Wright's 1921 paper has a lovely example. You cannot weigh a pup in the womb. But pups born one day later weigh on average 5.66 grams more. So do they grow at 5.66 grams a day?

No. Pups that are born later usually have fewer littermates, so they have been growing faster all along. The diagram: litter size L affects both the growth rate Q and the length of gestation P, and both Q and P affect birth weight X. Two paths link P and X. One is the direct effect, P → X, with coefficient p. The other is the bias, P ← L → Q → X. The size of the bias is the product of the coefficients along that path. So:

`p + (l × l′ × q) = 5.66 grams per day`

Q cannot be measured. But Wright could write each of the three measured correlations (P with X, L with X, L with P) in terms of the coefficients, which gave three equations to solve. The answer was p = 3.34 grams per day.

Two lessons follow. First, causal analysis measures a process in the real world, not a pattern in the data. The pups really do grow 3.34 grams a day, while 5.66 has no biological meaning. Second, you may need the *whole* diagram to work out a single arrow.

## Sixty years of neglect

Wright's method should have swept through science. Almost nobody used it for forty years apart from Wright and animal breeders. Pearl offers several reasons:

- **It cannot be "canned".** The geneticist James Crow said that path analysis doesn't suit ready-made programs, because the user must have a hypothesis and draw a diagram. Scientists prefer routine calculation.
- **The oracle was hostile.** R. A. Fisher, who ruled statistics after Pearson, defined it in 1925 as the study of methods for the *reduction of data*. He also regarded Wright as an enemy over evolution, and never said a kind word about path analysis.
- **Later users betrayed it.** In the 1960s Otis Duncan, Hubert Blalock and the economist Arthur Goldberger rediscovered it. Sociologists renamed it **structural equation modeling** (SEM), but after a computer package called LISREL appeared around 1970, it turned into a rote method. By the late 1980s some leaders of the field denied that it had anything to do with causes. Economists kept the algebra as "simultaneous equation models" and dropped the diagrams, so they had no way to mark which equations were causal.

In 1983, past ninety, Wright had to defend his method once more, against the Stanford mathematician Samuel Karlin. Karlin complained that it assumed straight-line relationships, which was fair, and a general nonlinear theory came three years later from Thomas Verma, a student in Pearl's lab. But his main advice was a "model-free approach": explore the data with displays and indices. Wright answered that this meant abandoning the goal. You cannot compare the importance of causes without a model. Pearl would say the same to today's Big Data enthusiasts.

## Objective or subjective?

Statistics has prized objectivity since the founding of the Statistical Society of London in 1834, whose charter put data ahead of opinion. Causal analysis asks for something else: you must commit yourself to a diagram that expresses what you, or better, the experts in your field, believe about the process. Pearl argues that a little well-judged subjectivity teaches us more about the world than objectivity ever could by itself. As Wright said, drawing a path diagram is not an exercise in statistics but one in genetics, economics or psychology.

One branch of statistics has made peace with subjectivity. **Bayesian statistics** combines a prior belief with new evidence to give a revised belief. If a coin lands heads nine times out of ten, a purist would bet nine to one on heads. A Bayesian asks where the coin came from, a grocer's till or a gambler. Many statisticians objected, but Bayesian methods won by working (in weather forecasting and in tracking submarines), and because the influence of the prior usually fades as data grow.

This did not help causation, for two reasons. Bayesians still speak the language of probability, while causal assumptions need another language. And the subjective part of a causal model need *not* fade with more data: two people with different diagrams can look at the same data forever and never agree. In one crucial sense, though, causal inference is fully objective. Once two people agree on the assumptions, it gives the same reading of any new evidence.

## In practice

- When an extreme result is followed by a more ordinary one, suspect luck before you look for a cause. That goes for star performers, for bad quarters and for "cures" given at the worst moment.
- If you write "associated with" but mean "due to", say so, and then defend the causal claim openly.
- When two groups are mixed, check whether a correlation is simply the difference between the groups.
- Treat every arrow you leave *out* of a diagram as your strongest claim, and check those first.
- Ask what else changes along with the thing you are measuring. Extra days in the womb came with fewer littermates.
- Do not be put off by the charge of subjectivity. Put your assumptions in a diagram, where others can argue with them.

# 3. From Evidence to Causes: Reverend Bayes Meets Mr. Holmes

How can we, or a machine, reason backward from evidence to its cause? Pearl's first answer was the **Bayesian network**, a tool that he named in 1985 and helped to develop. This chapter explains Bayes's rule, the networks built on it, and why they were a step toward causal reasoning without being causal reasoning themselves.

## Sherlock Holmes and the crash of Flight 17

Deduction goes from a hypothesis to a conclusion. Induction goes the other way, from evidence to a hypothesis, and it is far more mysterious. It kept Sherlock Holmes in business. AI has made progress in automating it.

On July 17, 2014, Malaysia Airlines Flight 17 was shot down over eastern Ukraine and all 298 people on board died. The Netherlands Forensic Institute had to identify the remains. The bodies were badly burned, many were stored in formaldehyde, which breaks down DNA, and experts could reach the site only now and then. There was no earlier DNA record of the victims, who were not criminals. So the scientists had to rely on partial matches with relatives. A program called **Bonaparte**, from Radboud University, used Bayesian networks to combine the DNA of several family members. By December 2014, 294 victims had been identified, and by 2016 only two had left no trace.

Bayesian networks also sit inside speech recognition, spam filters, weather forecasts, oil prospecting, the approval of medical devices, the ranking of Xbox players and cell phones. A causal diagram is simply a Bayesian network whose arrows are all causal: each one says that this may directly affect that.

## Reverend Bayes's question

Thomas Bayes (1702–1761) was a Presbyterian minister with a passion for mathematics. In 1748 David Hume had argued that eyewitness testimony could never prove a miracle, since fallible evidence cannot overrule a law of nature such as "dead people stay dead". This raised a natural question: what evidence, and how much of it, *should* persuade us of something improbable? Bayes's essay was published after his death by his friend Richard Price, who thought it could help to argue for God as the cause of the world's order. It is remembered for something else. It showed that you can work out the probability of a cause from its effect.

Going from cause to effect is a **forward probability**, and it is easy. If a ball is shot at random on a table L feet long, the chance that it stops within x feet of the end is x/L. Going from effect to cause was called **inverse probability**, and it is hard. If the ball stopped one foot from the end, how long is the table? Fifty feet is likelier than a hundred, but how much likelier? Our minds run from cause to effect. If we see Bobby throw a ball at a window, we can predict the broken glass. If we see broken glass, we need far more information to say what broke it.

## Bayes's rule, in a teahouse

Suppose two-thirds of a teahouse's customers order tea, and half of the tea drinkers also order scones. Then one-third order both: 1/2 × 2/3. Now count the other way. Five-twelfths order scones, and four-fifths of those order tea: 4/5 × 5/12 is also one-third. The same quantity has been worked out in two ways, so the two must be equal:

`P(S | T) × P(T) = P(T | S) × P(S)`

This is **Bayes's rule**. If you know a conditional probability in the direction that is easy to judge, along with the two basic rates, you can calculate it in the hard direction. It is also a rule for updating beliefs. When a customer walks in, the **prior probability** that they want tea is 2/3. Once they order scones, it rises to 4/5.

Why have people argued over something so simple for 250 years?

- **A philosophical objection.** Who says that beliefs should behave like proportions? "Given that I know T" may not mean the same as "among the cases where T happened". Bayes's rule is really a claim about how beliefs *should* change. One consequence is that the more surprising the evidence, the more strongly it supports a hypothesis that explains it. That suited Bayes and Price in their quarrel with Hume.
- **A practical objection.** You need a prior. How likely are different lengths of table before you see the ball? People with different experience will differ. Some call this subjectivity a defect. Others call it an advantage, because it lets us combine experience with data openly.

## The mammogram

The best use of Bayes's rule is where intuition fails. Suppose a forty-year-old woman has a positive mammogram. How likely is it that she has breast cancer?

- The forward probability is the **sensitivity** of the test, the chance of a positive result if you have the disease: 73 percent at her age.
- The **false positive rate**, the chance of a positive result without the disease, is about 12 percent.
- The prior, her chance of getting breast cancer in the next year, is about 1 in 700.

Pearl multiplies the prior by a **likelihood ratio**, which he defines as how much likelier a positive test is in people with the disease than in the general population. About 12.1 percent of all women test positive, so the ratio is 73/12.1, or about 6. The updated chance is 6 × 1/700, or about 1 in 116: *less than 1 percent*.

A chart in the book shows why. Of 3,000 women, 4 have cancer and 3 of them test positive. But 360 of the 2,996 healthy women also test positive. So only 3 in 363 positive tests mean cancer. Our shock comes from confusing the forward probability with the inverse one. This partly explains the outcry in 2009, when the US Preventive Services Task Force advised against annual mammograms for women at forty.

> **Later research.** The official advice has changed. In 2024 the same task force began to [recommend a mammogram every two years](https://pubmed.ncbi.nlm.nih.gov/38687503/) for all women aged 40 to 74 at average risk, judging that the overall benefit is moderate. The arithmetic here still matters, since most positive results at 40 are false alarms, but it is a reason to expect a second test and not a reason to skip the first.

The answer depends on who you are. If a gene puts a woman's chance at 1 in 20 for the next year, a positive test raises it to almost one in three, says Pearl. That is why, he adds, the task force went on recommending annual mammograms for women at high risk. The forward probability is a property of the disease and the machine, so it stays much the same for everyone, which is why doctors talk in those terms. The inverse probability depends on the person.

> **Fact check.** The right figure is about 24 percent, not almost one in three, and the authors have [corrected it](https://bayes.cs.ucla.edu/WHY/errata-pages-PearlMackenzie_BookofWhy_Final.pdf). Multiplying by 6 works only when the disease is rare, because the share of all women who test positive changes with the prior. The method that always works uses odds: divide the 73 percent by the 12 percent false positive rate, which gives about 6, and multiply the *odds* by it. Odds of 1 to 19 become 6 to 19. Also, the 2009 statement [did not cover](https://uspreventiveservicestaskforce.org/uspstf/recommendation/breast-cancer-screening-2009) women with a known high-risk gene at all.

Pearl sees Bayes's rule as a distillation of the scientific method: form a hypothesis, deduce a consequence that can be tested, collect evidence, and update your belief. Textbooks pretend that evidence simply confirms or refutes. Bayes's rule handles the real case, in which all evidence is uncertain.

## From rules to networks

In the late 1970s AI was stuck. Its **expert systems** stored knowledge as firm rules: Socrates is a man, all men are mortal, so Socrates is mortal. Real knowledge is full of exceptions. Several schemes for handling uncertainty were tried: Lotfi Zadeh's *fuzzy logic*, Glen Shafer's *belief functions* and Edward Feigenbaum's *certainty factors*. They shared a flaw, which was that they modeled the expert and not the world. A system with the two rules "if fire, then smoke" and "if smoke, then fire" could get caught in a runaway build-up of belief. Probability would have worked, but it needed impossibly large tables.

In 1982 Pearl proposed keeping probability and repairing the computation. Let each variable interact with only a few neighbors. The idea came from a 1976 article by David Rumelhart on how children read. Groups of neurons at different levels (strokes, letters, words, grammar, meaning) pass messages up and down at the same time. A smudged word might be FHP, FAR, CAR or FAT, until the higher levels point out that it follows "THE" and that the last sentence mentioned a Volkswagen. It must be CAR.

What would the messages be? After months of work Pearl saw it. Going down, from parent to child, they are conditional probabilities, as in the teahouse. Going up, from child to parent, they are likelihood ratios, as with the mammogram. Each node keeps updating its belief from its neighbors' messages. This is **belief propagation**. By the end of the 1980s Pearl and others had shown that the network settles on the right answer.

## Three junctions

With two nodes there is one arrow. With three nodes there are two arrows, which makes a **junction**. Every network, however large, is built from three kinds. They are the most useful idea in the chapter:

| Junction | Shape | Example | What happens when you hold B fixed |
|---|---|---|---|
| **Chain** | A → B → C | Fire → Smoke → Alarm | A and C, once linked, become independent |
| **Fork** | A ← B → C | Shoe size ← Age of child → Reading ability | A and C, once linked, become independent |
| **Collider** | A → B ← C | Talent → Celebrity ← Beauty | A and C, once independent, become *linked* |

- **Chain.** B is a **mediator**, the mechanism that carries the effect. A "fire alarm" is really a smoke alarm. Suck the smoke away and it will not ring, however big the fire. So B **screens off** A from C: once you know there is smoke, learning about the fire tells you nothing more about the alarm. Looking only at the cases where there was smoke is called **conditioning** on smoke, and fire and alarm are then **conditionally independent**. This gives a mind permission to ignore things. Even three-year-olds grasp it.
- **Fork.** B is a **confounder**, or common cause. Children with bigger shoes read better, but buying bigger shoes won't help. Both come with age. Look only at seven-year-olds and the link disappears.
- **Collider.** This one works the other way round. In the whole population, talent and beauty are unrelated, but either can make someone a celebrity. Look only at celebrities and they become negatively related. If one is a poor actor, looks must explain the fame. This is **collider bias**, or the **explain-away effect**. It is purely a product of looking only at the famous.

These rules hold for each junction in isolation; if other paths connect the variables, they count as well. Pearl calls the three junctions gifts from the gods, because each leaves a pattern in the data that can be used to test a model. The full key is **d-separation**, a rule that says which patterns to expect for any diagram (Chapter 7).

## Where is my bag?

A diagram is an engine, and its fuel is the **conditional probability table**: for each node, the probability of each state given the states of its parents. A node with no parents needs only a prior.

An example from Stefan Conrady and Lionel Jouffe. You land in Zanzibar after a tight connection in Aachen and wait for your suitcase. Two things cause it to appear: that it was on the plane, and that time has passed. Suppose there is a 50 percent chance that it made the plane, and that all the bags come out at a steady rate over ten minutes. You have waited and it hasn't come. How likely is it that it was on the plane?

| Minutes waited | Chance that the bag was on the plane |
|---|---|
| 0 | 50% |
| 1 | 47% |
| 5 | 33% |
| 10 | 0% |

Hope falls slowly at first and then fast. In the first half of the wait you should give up only a third of your hope. Pearl calls it the curve of abandoning hope, and most people expect a straight line.

Even this tiny network needs a table with 22 combinations of parents. A node with ten parents of ten states each would need ten billion rows. So real networks are kept **sparse**, with only the most important links.

## Two networks at work

**Bonaparte** turns a family tree into a network. A DNA test shows a person's two versions of a gene but not which came from which parent, so those are hidden nodes, to be inferred. The relatives' DNA goes in, and beliefs update throughout the tree. A second cousin can help, and each identification helps the next. Ordinary formulas work only for one close relative at a time. Pearl draws out the advantages. Updating is automatic and fast. The network responds as a whole, like living tissue. And it is *transparent*: you can follow every step, which you cannot do with the black boxes of most machine learning. The final decision still rests with people, who add physical evidence and intuition.

**Cell phones.** Radio signals arrive with errors, so messages carry redundancy. The simplest scheme sends each bit three times: if 101 arrives, 111 was probably sent. That triples every message. Decoding is again a matter of inferring a cause (what was sent) from evidence (what arrived). In 1993 Claude Berrou, a French engineer, found a nearly perfect scheme, the **turbo code**. It encodes the message twice, once plain and once scrambled, and lets the two decoders keep passing their guesses to each other. Five years later David MacKay noticed that Berrou had rediscovered belief propagation. So had Robert Gallager of MIT in 1960, long before any chip could run it. Pearl says that 3G phones used Berrou's codes and 4G phones Gallager's. The results are longer battery life and calls that hold farther from the tower.

> **Fact check.** The generations are off by one. 4G phones still used turbo codes for data. It was 5G that [replaced them](https://www.cambridge.org/core/product/CF52C26874AF5E00883E00B6E1F907C7/core-reader) with codes of Gallager's kind, called LDPC codes.

## Why Bayesian networks are not enough

Bayesian networks matter to the rest of the book because they are what connects a causal diagram to data. Everything true of them stays true when the arrows are causal. But there are two big differences.

**Building.** In a Bayesian network, an arrow says only that we know a certain conditional probability. In a causal diagram we ask of each variable, "Whom does it listen to?" Drawing an arrow from A to C predicts that C would change if we could **wiggle** A and nothing else.

**Using.** A Bayesian network answers only rung-one questions. It cannot tell a chain from a fork, because A → B → C, A ← B → C and A ← B ← C all leave the same trace in the data: A and C are independent once B is known. So two things follow:

- Causal assumptions are not whims. If the data show that A and C are *not* independent given B, the chain is wrong and must be repaired or thrown out.
- But some models can never be told apart by data, however large the data set. In a chain, wiggling A changes C. In a fork, it does nothing. Data alone cannot say which world you are in.

That frustrated Pearl in 1988 and pushed him up the ladder. The payoff is that, given a causal diagram, a smart choice of what to condition on can *imitate* wiggling without anyone touching anything. In the fork, conditioning on B gives the same result (no link between A and C) that an experiment on A would give.

Winning acceptance for Bayesian networks in AI, he says, was a luxury cruise compared with the fight for causal diagrams in statistics. Statisticians allow causal talk in only one case, the randomized controlled trial. So that comes next.

## In practice

- When you get a positive test or an alarming sign, ask for three numbers: how often it appears in people with the problem, how often it appears in people without it, and how common the problem is in people like you.
- Never swap the two directions. "Most people with the disease test positive" does not mean that most people who test positive have the disease.
- When two things are linked, ask which of the three junctions could explain it: a chain, a fork, or a collider you created by choosing whom to look at.
- Be suspicious of patterns found only among the successful, the famous, the hospitalized or the hired. Selecting on an outcome can create a link between its causes.
- When waiting for something with a fixed end, don't give up too early. Hope should fall slowly at first.
- If two stories predict exactly the same data, more data won't settle it. You need an experiment or outside knowledge.

# 4. Confounding and Deconfounding: Or, Slaying the Lurking Variable

When we compare people who got a treatment with people who didn't, how can we be sure that the treatment made the difference? Randomizing is one answer. Pearl explains why it works, and then shows that it isn't the only answer. With a causal diagram, working out what to control for becomes a puzzle as easy as tracing paths through a maze.

## Daniel's experiment

In the Bible, Nebuchadnezzar's captives are to be trained for his court and fed royal meat and wine. Daniel, for religious reasons, wants vegetables. The overseer Ashpenaz is afraid: if the king sees them looking worse than the others, it will cost him his head. Daniel proposes a trial. Feed four of us only vegetables for ten days, feed another group the king's food, and then compare. The four look healthier and win a place at court.

Pearl calls it strikingly modern. It has a **control group**, a similar group without the treatment, which stands in for something we can never see: what would have happened to Daniel on the other diet. It is better than copying a friend's diet, which assumes that you resemble your friend in every way that matters. And it is **prospective**: the groups were chosen in advance. Twenty happy customers in a TV advertisement were chosen because they had already succeeded, and for each of them there may be ten who failed.

Daniel missed one thing. Suppose he and his friends were healthier to begin with? Then their good looks after ten days might have nothing to do with vegetables.

## What confounding is

**Confounding bias** arises when some variable influences both who gets the treatment and how things turn out. It is a **lurking third variable**. In a diagram it is easy to spot: Z has arrows to both X and Y. The word once meant "mixing", which fits, because the true effect of X on Y gets mixed with the false link created by the fork X ← Z → Y.

If you can measure Z, you can undo the damage. Suppose it is age. Compare the treated and untreated within each age group, then average the results, weighting each group by its share of the population. This is called **adjusting for** Z or **controlling for** Z.

Pearl says that statisticians both overrate and underrate this step:

- **They overrate it** by controlling for everything they can measure. He quotes the writer Ezra Klein, who mocks lists of controls that run from income to a fondness for Coke or Pepsi. The longer the list, the stronger the study *seems*. But sometimes you end up controlling for the very thing you are trying to measure.
- **They underrate it** by refusing to call the result causal even when the controls were chosen correctly. If your diagram shows which variables are enough, and you have measured and adjusted for them, then what you have is the causal effect, and you may say so. All you must be ready to do is defend the diagram.

He also shifts attention from confounders to **deconfounders**. Confounders cause the problem and deconfounders cure it, and they need not be the same variables. With enough deconfounders, you may not need to look at the confounders at all.

## Walking and living longer

A 1998 study in the *New England Journal of Medicine* followed 707 retired men in Hawaii for twelve years, all fit enough to walk. Among those who walked less than a mile a day, 43 percent died. Among those who walked more than two miles, 21.5 percent did. Perhaps the walkers were younger? Adjusted for age, the figures were 41 and 24 percent. The researchers also adjusted for physical condition, drinking, diet and more.

Then, in Pearl's telling, they lost their nerve. They wrote that the effect of *deliberately* walking farther could not be addressed in their study. Pearl thinks such caution is overdone. Why adjust for all those things, if not to get at the causal effect? If we believe that they caught all the important confounders, we must also believe that deliberate walking prolongs life, at least in Japanese men. This is **provisional causality**: a causal conclusion that depends on stated assumptions. It is valuable because it says exactly what doubt remains (some unlisted confounder), and where the next study should look.

> **Later research.** Trials suggest that the researchers' caution was wise. In a [Norwegian trial](https://pubmed.ncbi.nlm.nih.gov/33028588/) of 1,567 people in their seventies, five years of supervised exercise did not lower deaths compared with ordinary advice to be active, though that comparison group was already quite active. A [2021 review](https://pubmed.ncbi.nlm.nih.gov/34242442/) of randomized trials with about 50,000 older or chronically ill people also found no fewer deaths. People who are already unwell walk less, and that is hard to adjust away. None of this shows that exercise is useless. The same review found that, together with a better diet, it helps people at risk of diabetes to avoid it.

## Why randomized trials work

The **randomized controlled trial** (RCT) is the work of R. A. Fisher. His daughter, Joan Fisher Box, described experiments as the skillful interrogation of Nature. Nature answers exactly the question you put, and not the one you had in mind. If you spread one fertilizer on half a field and another on the other half, Nature will report the difference between the fertilizers mixed with the differences in soil, drainage and everything else.

At first Fisher tried careful layouts, such as the **Latin square**, a grid in which each fertilizer meets each type of soil and plant. But no layout can foresee everything. Around 1923 or 1924 he saw that the only design Nature could not defeat was a *random* one. His colleagues were horrified to see him assign plots by drawing cards. But Pearl agrees with him: it is better to ask the right question and get a rough answer than to be sure about the wrong one.

Three diagrams explain why it works:

1. **The ordinary world.** Soil fertility, texture, drainage, microflora and "other" factors all point both to the farmer's choice of fertilizer and to the yield. Everything is confounded.
2. **The world we want to know about.** Every plot gets Fertilizer 1, whatever its soil. All the arrows into Fertilizer are erased. This is `do(fertilizer = 1)`.
3. **The randomized world.** Fertilizer listens only to a card. The old arrows into it are gone, and no arrow runs from the card to the yield, because plants cannot read cards.

In the randomized world, seeing and doing are the same. **Randomization simulates the do-operator.** There is nothing mystical about it. It fails if the experimenter uses judgment in choosing, or if the subjects know which card they drew. People can read cards, which is why trials on people are **double-blind**: neither patients nor researchers know who got what. Randomizing also lets the researcher calculate the uncertainty, which the historian Stephen Stigler thinks was Fisher's main reason for it.

So the RCT gets its authority from something deeper. The effect, `do(X)`, is a fact of nature. The trial is just a gauge for reading it, as a thermometer is for temperature. And there are other ways to read it, such as measuring and adjusting for the right variables. The RCT keeps one great advantage: it cuts *every* incoming arrow, even from causes you don't know about. Pearl compares it to a tightrope walker's safety net, recommended when you can have it.

Often you cannot. It may be impossible (you cannot assign people to be obese) or unethical (to smoke for ten years), or the volunteers may not resemble the people you care about. Observational studies have their own advantage. They watch people in their natural habitat.

## A century of bad definitions

In 1986 Sander Greenland and Jamie Robins pointed out that epidemiologists could not agree on what confounding meant. With the do-operator it is simple. Confounding is anything that makes what we see, `P(Y | X)`, differ from what we want to know, `P(Y | do(X))`. Without the do-operator you cannot say what you want, so you cannot say what is distorting it. Confounding is not a statistical idea at all. It belongs on rung two.

Pearl looks at the substitutes that people used:

- **"Correlated with both X and Y."** Wrong, as the games below show.
- **"See whether adjusting changes the answer."** In this approach (known as noncollapsibility), you try with and without the variable. If the result changes, it was a confounder and you trust the adjusted figure. This has misled people for a century.
- **The classic three-part test.** Z is a confounder if (1) it is associated with X, (2) it is associated with Y among the untreated, and (3) it does not lie on the causal path from X to Y. Pearl compares it to a canoe with only three leaks. The first two parts are neither necessary nor sufficient.

Two mistakes the test invites:

- **Controlling for a mediator.** If X → Z → Y, then Z is *how* X works. Hold it fixed and the effect vanishes, and you conclude wrongly that X does nothing.
- **Controlling for a stand-in for a mediator.** If X → M → Y and M → Z, controlling for Z partly blocks the effect. The harm is less, but it is still harm.

David Cox came close to the truth in 1958. He said to control for Z only if you had a strong prior reason to believe that X did not affect it. That is a causal assumption, and Pearl admires him for allowing a swig of moonshine in the middle of Prohibition.

Greenland and Robins proposed **exchangeability**, using counterfactuals. Take a flu vaccine. Imagine that each person wears a sticker on the forehead with one of four types:

| Type | Flu if vaccinated? | Flu if not vaccinated? |
|---|---|---|
| Doomed | Yes | Yes |
| Causative | Yes | No |
| Preventive | No | Yes |
| Immune | No | No |

Two groups are comparable if the percentages of the four types are the same in both. They may differ in any other way. This showed that the old definitions were wrong. But nobody wears a sticker, so it could not be used in practice.

## The back-door criterion

Think of a diagram as a set of pipes carrying information. It flows both ways along the arrows, and the noncausal flow is what confounds. Four rules govern the flow:

1. In a **chain**, A → B → C, controlling for B stops the flow.
2. In a **fork**, A ← B → C, controlling for B stops the flow.
3. In a **collider**, A → B ← C, the flow is already stopped, and controlling for B *starts* it.
4. Controlling for a **descendant** (an effect, or a stand-in) of a variable is like partly controlling for the variable itself. A descendant of a mediator partly closes the pipe, and a descendant of a collider partly opens it.

A long path is blocked if it is blocked at any single junction.

A **back-door path** is a path between X and Y whose first arrow points *into* X. Block all of them and nothing confounds X and Y. The variables you control for must not be descendants of X on a causal path, or you will block part of the effect you want. This is the **back-door criterion**.

Controlling for everything you can measure is therefore a mistake, since some of those variables are colliders. In the path A ← B ← C → D ← E → F → G ← H → I → J, the colliders D and G already block the path. Do nothing and all is well. Control for D and G and you open it.

## Five games

Try each one before you read the answer. The question is always the same: what must you control for to find the effect of X on Y?

| Game | Diagram | Answer |
|---|---|---|
| 1 | X → A → Y, and A → B | Nothing. No arrow enters X. B passes the classic three-part test, but controlling for it partly blocks the effect. |
| 2 | X ← A → B ← D → E → Y, with X → E and B → C | Nothing. The only back-door path is blocked at the collider B. Controlling for B, or for its effect C, would open it. You could close it again with A or D. |
| 3 | B → X and B → Y, with X → Y; both B and X → A | Control for B. If B can't be measured, only an experiment will do. Using A as a stand-in removes part of the bias and adds a new one, since A is a collider. |
| 4 | X ← A → B ← C → Y | Nothing. B is a collider. This is **M-bias**, named for its shape. B becomes a confounder only when you control for it. |
| 5 | Game 4, plus B → X and X → Y | Control for C alone, or for B together with A. B alone closes one path and opens another. |

These are real problems. Games 1 to 3 come from a 1993 paper by Clarice Weinberg on smoking and miscarriage. In Game 1, A is an abnormality caused by smoking, and B is a history of miscarriages. It is very tempting to adjust for past miscarriages. But they are effects of the same abnormality, so doing so would hide part of the harm smoking does.

Many statisticians laughed at Game 4 as unlikely to occur in practice. Pearl offers an example. Seat-belt use (B) causes neither smoking (X) nor lung disease (Y). But it reflects both attitudes to social norms (A), which affect smoking, and attitudes to health (C), which affect lung disease. In 2006 a tobacco lawsuit put seat-belt use first among the things to control for. A leading statistician once wrote that refusing to control for something you have measured is unscientific. Pearl says he is simply wrong.

> **Fact check.** M-bias is real, but it is usually small. A [2012 simulation](https://pubmed.ncbi.nlm.nih.gov/23100247/) of 178 realistic situations found that it shifted the answer by only 2 to 5 percent, unless the hidden links were extremely strong. Failing to adjust for a variable that was *also* a true confounder did more damage, often over 20 percent. So if you can't tell which kind of variable you have, adjusting is often the smaller risk.

Games 4 and 5 come from a 2014 paper by Andrew Forbes and colleagues on smoking and adult asthma. There X is smoking, Y adult asthma, A parental smoking, B childhood asthma and C an unmeasurable predisposition to asthma. The full model adds parental asthma (D), chronic bronchitis (E), sex (F) and social and economic status (G). Since C cannot be measured, the right set is A, B, E, F and G; D is not needed. Smoking turned out to have a small effect that was not statistically significant, and it shrank after adjustment. Pearl still holds up the paper as a model of how to question Nature.

He regards this complete solution of confounding as one of the high points of the Causal Revolution. Sometimes you can remove confounding even when the right variables cannot be measured; that comes in Chapter 7.

## In practice

- Before you control for anything, draw the diagram. Then ask of each candidate whether it is a common cause (control for it), a step on the way from cause to effect (leave it) or a common effect (leave it).
- Read "we controlled for…" lists critically. A longer list is not a better study, and one collider or mediator can spoil it.
- For any comparison, find the paths that enter X from behind. Block each once, and stop.
- Do not dismiss a study because it is observational. Ask what would have to be missing from it for the conclusion to be wrong.
- Do not accept a claim just because the study was randomized. Ask whether people knew what they were getting, and whether they resemble you.
- Judge a diet, a course or a fund by everyone who tried it, not by those selected to tell you about it.

# 5. The Smoke-Filled Debate: Clearing the Air

How did scientists come to agree that smoking causes lung cancer, when they could not run a trial and had no agreed meaning for the word "cause"? They got it right in the end. Pearl argues that it took longer than it should have, and that they left no reliable method behind for the next question.

## A family divided

Jacob Yerushalmy, a biostatistician at Berkeley, denied until his death that smoking caused cancer. Within his own family, Abe Lilienfeld, an epidemiologist at Johns Hopkins, was among the loudest voices saying that it did. Abe's son, Yerushalmy's nephew, remembered the two of them arguing through clouds of tobacco smoke, for both were smokers.

Earlier medical detectives had easier problems. James Lind found that citrus prevented scurvy and John Snow that foul water caused cholera, and in each case there turned out to be one cause for one disease, necessary and sufficient. Smoking was different. Many smokers never get lung cancer, and some people who never smoked do.

A randomized trial was impossible, since nobody can be assigned to smoke for thirty years. So skeptics such as Yerushalmy and R. A. Fisher could always say that the link was spurious. Perhaps a "smoking gene" made people crave cigarettes *and* get cancer. They left the other side to prove that no such confounder existed, which is nearly impossible.

## An epidemic made by people

In 1902 cigarettes were 2 percent of the American tobacco market. By 1952, thanks to machines and advertising, they were 81 percent of a much bigger one. Lung cancer had been a disease that most doctors saw once in a career, if ever. It quadrupled between 1900 and 1950, and by 1960 it was the commonest cancer in men. On a graph, the curve of lung cancer deaths copies the curve of smoking about thirty years later. But trends over time are weak evidence, because much else had changed. Richard Doll, who would help to solve the problem, later said that at the time he would have bet on car exhaust or the tarring of roads.

### Doll and Hill's first study

In 1948 Doll and Austin Bradford Hill began a **case-control study**. They compared 649 lung cancer patients with a control group (healthy volunteers, says Pearl) and asked both about their past. The interviewers, he says, were not told who had cancer. All but two of the 649 had smoked. The odds against that happening by chance were 1.5 million to 1. Nineteen more such studies agreed.

> **Fact check.** [Doll and Hill's own paper](https://csts.ua.edu/files/2019/01/1950-09-30-BMJ-Smoking-Carcinoma-of-the-Lung-Doll-Hill.pdf) describes it differently. The control group was not made up of healthy volunteers but of patients with other diseases, mostly in the same hospitals. And the interviewers did usually know who had cancer. The authors had hoped to hide it, but the site of the cancer was known in all but 61 of 1,732 cases. They checked for bias by looking at patients wrongly believed to have lung cancer, whose smoking turned out to resemble that of the other patients. The conclusion stands.

Such studies are better than time trends but have real weaknesses:

- They are **retrospective**. They look back from the disease, and give the chance that a cancer patient smoked, when what people want to know is the chance that a smoker gets cancer.
- **Recall bias.** Patients know that they are ill, which may color their memories.
- **Selection bias.** Patients in a hospital are not like the whole population.

Fisher said that repeating a biased study nineteen times proves nothing, and Pearl agrees.

### Looking forward

So in 1951 Doll and Hill started a **prospective** study. They sent questionnaires to 60,000 British doctors and followed them. Within five years, heavy smokers were dying of lung cancer at 24 times the rate of nonsmokers. In an American Cancer Society study smokers died of it 29 times as often, and heavy smokers 90 times. Those who quit halved their risk. More smoking meant more cancer, a **dose-response effect**.

Still the skeptics held out. Smokers choose to smoke, so they may differ in temperament or genes. This was called the **constitutional hypothesis**, and it was almost impossible to test at the time. (Genes linked to lung cancer were found after the human genome was sequenced, so Fisher was right in a very limited way.)

## Cornfield's inequality

In 1959 Jerome Cornfield, writing with Lilienfeld and others, answered Fisher on his own ground. Cornfield had studied history, taught himself much of his statistics, and quit a habit of two and a half packs a day when he saw the data.

His argument is simple. Suppose that smokers have nine times the risk of lung cancer, and that a hidden gene explains *all* of it. Then the gene must be at least nine times as common in smokers as in nonsmokers. If 11 percent of nonsmokers have it, 99 percent of smokers must. If 12 percent of nonsmokers have it, it becomes mathematically impossible. No gene could be so tightly tied to something as complicated as the choice to smoke. This is **Cornfield's inequality**.

Pearl sees in it the beginning of **sensitivity analysis**. You don't assume that there is no hidden confounder. You ask how strong it would have to be to explain what you see, and then judge whether that is plausible.

Some complained that the evidence was "only statistical", with no laboratory proof. Pearl notes that by that standard sailors would have gone on dying of scurvy until the 1930s, when vitamin C was discovered. Laboratory evidence did come, too: tar painted on rats caused cancer, and smoke was found to contain benzopyrenes, known carcinogens.

## The tobacco companies

By the end of the 1950s nearly all the experts were convinced. So were the industry's own scientists. In 1953 Claude Teague, a chemist at R. J. Reynolds, told his bosses in writing that tobacco was an important factor in causing lung cancer. This stayed secret until lawsuits and whistle-blowers in the 1990s. In public, the companies published a "Frank Statement" in January 1954 to say that their products were not harmful. They set up a research committee that never got around to the central question, and paid consulting fees to genuine skeptics, including Fisher and Yerushalmy. Pearl calls it science's first encounter with **organized denialism**.

Fisher's part saddens him. Skepticism is a statistician's job, but there is reasonable and unreasonable skepticism. Fisher seized on one odd result, that cancer patients less often said they inhaled, and suggested mockingly that inhaling might be good for you. No later study found the effect. Pearl doubts that money corrupted him, since his own obstinacy was enough.

The public stayed confused, and so did doctors: in a 1960 poll, only a third accepted that smoking was one of the main causes of lung cancer, and 43 percent smoked themselves. Pearl puts part of the blame on Fisher's methods, which treat the scientist as someone who begins with no knowledge at all. That is an ignorance that deniers were glad to use.

## The 1964 report and Hill's criteria

US Surgeon General Luther Terry appointed a committee: five smokers and five nonsmokers, two of them suggested by the industry, and nobody who had taken a public position. The statistician was William Cochran. In 1964 they declared that cigarette smoking is causally related to lung cancer in men. (An endnote explains that the evidence for women was weaker then, because women had smoked much less.)

They wrote that statistics cannot *prove* cause, and that judging cause needs several criteria, none of them enough alone. They listed five. In 1965 Hill, who was not on the committee, added four more and published a list of nine that became known as **Hill's criteria**. He called them only "viewpoints", none of them required. Pearl finds a counterexample to each of the committee's five:

| Criterion | Meaning | Pearl's objection |
|---|---|---|
| Consistency | Many studies in different populations agree | Thirty studies that ignore the same confounder are all wrong together |
| Strength | The link is strong, and more exposure means more disease | Shoe size and reading ability are strongly linked too |
| Specificity | One agent, one effect | Smoking causes many diseases, which does not weaken the case that it causes one |
| Temporal order | Cause comes before effect | The rooster crows before the sunrise |
| Coherence | It fits biology, laboratory evidence and trends | Accepted theories have often been overturned |

They describe well how a field comes to accept a cause. They do not say how to weigh the evidence, so each scientist is left to decide by gut feeling, and guts can be wrong, particularly when the scientist is addicted to the thing being studied. Louis Fieser, a chemist on the committee who smoked four packs a day, kept smoking throughout. Within a year he had lung cancer. He wrote that his own case seemed to him more convincing than any statistics.

As public health, the report was a landmark. Warnings appeared on packs within two years, and broadcast advertising was banned in 1971. American adults who smoke fell from a peak of 45 percent in 1965 to 19.3 percent in 2010. As a guide to finding causes, Pearl calls it a modest success.

> **Later research.** The fall has gone on. In 2024, [9.9 percent](https://www.cdc.gov/nchs/data/hestat/hestat115.htm) of American adults smoked cigarettes, about half the 2010 figure.

## The birth-weight paradox

In the mid-1960s Yerushalmy found something strange in his data on more than 15,000 children in the San Francisco area. Babies of smokers were lighter, by about seven ounces, and light babies die far more often (more than twenty times as often, in a national study). So smoking should kill babies. Yet among *low-birth-weight* babies, those of smoking mothers survived *better*. Did smoking protect them? Yerushalmy, more careful than Fisher, said only that the finding raised doubts that smoking interfered with the growth of the fetus. This **birth-weight paradox** went without a satisfactory explanation until 2006.

The answer is a collider. There are at least two causes of low birth weight: a mother who smokes, and something much worse, such as a serious birth defect. If a small baby's mother smokes, that explains the size, so a defect is less likely. If she does not, the baby is small for some other reason, and probably a worse one.

The path is Smoking → Birth Weight ← Birth Defect → Mortality. In the whole population the collider blocks it. Look *only* at low-birth-weight babies, and you open it. The false link is so strong that it hides the real harm and makes smoking look helpful. Researchers argued for forty years because they lacked the diagram.

This one was noticed because it was absurd. How many colliders go unnoticed because their result seems reasonable?

## Science and culture

The epidemiologist Allen Wilcox asks an awkward question: how do we know that low birth weight causes death at all? Perhaps other causes, such as birth defects, produce both. Pearl's answer is that the paradox is explained either way, since the collider remains even if the arrow from birth weight to mortality is removed.

But the question has a political side. The same paradox appears with race. In the United States, black mothers have more underweight babies and more infant deaths, yet their underweight babies survive better than those of white mothers. Campaigners for racial justice had used birth weight as a stand-in for infant mortality, partly because it is easier to measure, and assumed that improving one would improve the other. When Wilcox suggested in the 1970s that low birth weight might not itself be a cause, he was called a racist, and he did not publish until 2001. One commentator then warned that a well-meaning scientist can end up helping a social order he hates.

Pearl compares this to the objections to Galileo, which also came from real concern for social order. Society adapts to new findings by adjusting, he argues, and not by hiding them. First separate the science from the culture. Causal diagrams help us to be dispassionate even when it is hard.

## In practice

- When somebody says that a hidden factor could explain a strong link, ask *how strong* it would have to be, and whether anything known is that strong.
- Repeating a study does not cure its bias. Look for a different kind of study that agrees.
- Turn backward statistics around. "Most patients did X" is not the same as "most who do X become patients".
- When looking only at a troubled group (small babies, sick patients, failing firms) makes something harmful look good, suspect a collider.
- Treat checklists for causation as useful prompts and not as proof.
- Notice who gains from doubt. Demanding certainty can be a way of putting off action.
- Watch for stand-in measures. Improving the stand-in may not improve the thing you care about.

# 6. Paradoxes Galore!

Why do some puzzles about probability feel impossible even after we have seen the proof? Because our minds run on causes, Pearl argues, while data run on proportions. When we apply the rules of one to the other, we get a paradox. Like optical illusions, these puzzles show how the mind works. For each one he gives the solution and also explains *why it fools us*, which he thinks a real solution must do.

## Monty Hall: a correlation without a cause

In September 1990 a reader wrote to Marilyn vos Savant's column in *Parade* magazine. You are on a game show with three doors. Behind one is a car, and behind the others are goats. You pick Door 1. The host, who knows what is behind them all, opens Door 3 and shows a goat. Should you switch to Door 2? She said yes: staying wins one time in three, and switching wins two times in three. More than 10,000 letters arrived, most of them saying she was wrong, and many from people with doctorates.

She was right. Suppose you always pick Door 1:

| The car is behind | If you switch | If you stay |
|---|---|---|
| Door 1 | Lose | Win |
| Door 2 | Win | Lose |
| Door 3 | Win | Lose |

People resist because it seems to need telepathy. How could the producers have put the car where you *didn't* choose?

The key is the process that produced the data, which means the rules of the game. Pearl invents a second show, *Let's Fake a Deal*. Here the host opens one of the other two doors at random, and might reveal the car. Suppose he opens Door 3 and there happens to be a goat. You see exactly what you saw before. But now there are six equally likely cases, only two of them fit what you saw, and switching wins in one of the two. The chance is one-half. So under those rules the critics would be right. **The way we obtain information matters as much as the information itself.**

A diagram shows why. In the real game two arrows point at the door opened, one from your choice and one from the car's location, since the host must avoid both. The door opened is a *collider*. Once you see it, you have conditioned on it, and your choice becomes linked to the car's location, though neither causes the other and nothing causes both. In the fake game the host ignores the car, so one arrow is missing and no link appears.

There is a Bayesian reading too. A hypothesis that survives a test which could have killed it becomes more likely. The host could have opened Door 2 but didn't. He could never have opened Door 1, so its survival proves nothing, and it stays at one-third.

Even the great mathematician Paul Erdős did not believe it until he saw a computer simulation. The statistician Persi Diaconis said that our brains are not wired for probability. Pearl adds that they *are* wired for causes. When two things are correlated we expect a reason. If a car behind us takes all our turns, it is following us, or it is going to the same place. A **causeless correlation** offends us.

## Berkson's paradox: patients in a hospital

In 1946 Joseph Berkson of the Mayo Clinic pointed out that two unrelated diseases can look related among hospital patients. Suppose that neither is bad enough to put you in the hospital, but both together are. Then nearly everyone in the hospital who has one will have the other. Hospitalization is a collider, and studying only patients conditions on it. (Here the false link is positive, because both are needed. In earlier examples either one was enough, and the link was negative.)

Epidemiologists were still doubtful in 1979, when David Sackett gave some evidence. In the general population about 7.5 percent of people have a bone disease, whether or not they have a respiratory disease. Among people who had been in the hospital, it was 25 percent of those with a respiratory disease (5 of 20) but 7.6 percent of those without. He admitted that confounding could not be ruled out.

> **Later research.** The Covid-19 pandemic gave a large-scale example. Early studies drew on people who had been tested, admitted to a hospital or had volunteered. A [2020 analysis](https://pubmed.ncbi.nlm.nih.gov/33184277/) found that the people tested in one big British study were unusual in many ways, from their genes to their habits, and warned that apparent risk factors for the disease could be nothing more than collider bias.

You can make a collider with two coins. Toss them together 100 times, but write down the result only when at least one is heads. You will have about 75 entries, and in your list, whenever one coin is tails the other is heads. The coins did not communicate. You threw out the tails-tails cases.

This contradicts the philosopher Hans Reichenbach's **common cause principle**, that there is no correlation without causation: either X causes Y, or something causes both. He forgot colliders, which arise from how observations are *selected*. His mistake is everyone's. We are hungry for explanations, and an illusion we made ourselves is a disappointing answer. Often we don't know we have made it, because the selection is done for us, as by the host or by the choice of a convenient hospital.

Jordan Ellenberg's example: do the attractive people you date seem to be jerks? You will date someone who is attractive and mean, or nice and plain, or both attractive and nice. You will never date someone plain and mean. So among the people you date, looks and niceness go in opposite directions. In the population at large, plain people may be just as mean. You just never meet them.

## Simpson's paradox: the drug that is bad for everyone and good for people

A doctor reads about Drug D. It seems to raise the risk of a heart attack for men, and also for women, and yet to lower it for people in general. Pearl calls this a BBG drug: bad, bad, good. The invented data come from 60 people who chose to take the drug and 60 who chose not to:

| | No drug: heart attacks | Drug: heart attacks |
|---|---|---|
| Women | 1 of 20 (5%) | 3 of 40 (7.5%) |
| Men | 12 of 40 (30%) | 8 of 20 (40%) |
| Everyone | 13 of 60 (22%) | 11 of 60 (18%) |

Edward Simpson drew attention to this in 1951, and statisticians have argued about it ever since. Pearl separates two things.

**Simpson's reversal** is only arithmetic. Each part can point one way and the whole the other way, when the groups differ in size. There is a real example from baseball. David Justice had a better batting average than Derek Jeter in 1995 (.253 to .250), 1996 (.321 to .314) and 1997 (.329 to .291). Over the three years together, Jeter's was better (.300 to .298). Jeter batted only 48 times in his poor year and Justice 411 times in his. Surprising, but there is nothing to argue about once you see that an average depends on the weights.

**Simpson's paradox** is a clash of convictions. The numbers say "bad, bad, good", and yet we know that a drug cannot be bad for men and for women but good for people. That instinct is right. No such drug can exist.

Leonard Savage expressed the instinct in 1954 as the **sure-thing principle**. A businessman would buy a property if the Democrat were going to win, and would buy it if the Republican were going to win, so he should buy it now. Pearl shows that this needs a condition that Savage left out. If buying could *change the result of the election*, all bets are off. The corrected principle: an action that makes an outcome more likely whether or not C happens also makes it more likely when we don't know about C, *provided that the action does not change the probability of C*. That is a causal condition, and proving the principle takes the do-operator.

A drug doesn't change anyone's sex. So one of the three claims must be false. Which one? Nothing in the table can tell you.

### Same numbers, opposite answers

**The gender story.** Women preferred the drug and men avoided it, and men have more heart attacks. So sex affects both the choice of drug and the outcome. It is a confounder, and we must split the data. Average the two sexes equally (as in the population): 17.5 percent without the drug and 23.75 percent with it. The drug is bad for women, bad for men and bad for people.

**The blood pressure story.** Now take exactly the same numbers for Drug B, which works by lowering blood pressure. Replace "women" with "low blood pressure *after treatment*" and "men" with "high blood pressure". Twice as many people on the drug ended up in the low group (40 against 20), which is just what the drug is meant to do. Blood pressure is a *mediator*. Splitting by it would switch off the way the drug works. Here the combined figures are right, and Drug B is good.

So no rule such as "always split" or "always combine" can work. The decision depends on the story behind the data. Simpson himself gave two stories with one set of numbers in 1951, but offered only common sense for choosing between them. In 1981 Dennis Lindley and Melvin Novick considered using the language of causes and declined, because the idea did not seem well defined. Lindley told Pearl in 2009 that he would not have written that if he had had Pearl's book.

Some suggest a shortcut based on time: split by things that come before the treatment, and not by things that come after. It usually works, but M-bias (Chapter 4) is an exception, so check the diagram.

### In the real world

- **Kidney stones.** Open surgery did better than endoscopic surgery for small stones and for large ones, yet worse overall. Large stones, which are harder to treat, were more often given open surgery.
- **Smoking and survival.** In a study of thyroid disease, 76 percent of the smokers were alive after twenty years and only 69 percent of the nonsmokers. But the nonsmokers did better in six of seven age groups, and in the seventh the difference was tiny. The smokers were younger on average, perhaps because older smokers had already died.

Pearl warns against methods that merely hide the reversal. It is a symptom, a useful warning that at least one of your trends is not causal. The disease is confounding.

## In pictures

Plot weekly hours of exercise against cholesterol. Within each age group the line slopes down, so exercise seems to help. Put all the ages together and it slopes up, so exercise seems to hurt. Older people in this population exercise more and have higher cholesterol. Age is a confounder, so believe the separate lines.

## Lord's paradox: two statisticians and a school diet

In 1967 Frederic Lord imagined a school that weighs its pupils in September and again in June, to see whether its food affects boys and girls differently. Two statisticians disagree.

- The first sees that the average weight of the girls did not change, nor that of the boys. So there is no difference between the sexes.
- The second compares boys and girls who *started at the same weight*. In every such group the boys end up heavier. So boys gain more.

Both are plainly right about the numbers. Lord despaired and concluded that such questions cannot be answered rigorously. Pearl disagrees and draws the diagram: sex affects starting weight, and both affect final weight. Starting weight is a *mediator* between sex and weight gain, not a confounder. There is no back door to block, so the first statistician is right. The second adjusted out of habit. The trap is to think that the overall gain must be the average of the gains in each group. It isn't when the "treatment" (sex) changes how many people fall into each group.

Lord's story had another flaw, which is that it had no second diet to compare with. Howard Wainer and Lisa Brown repaired this in 2006. Now there are two dining halls with two diets, and heavier students tend to eat in hall B. The picture of the data is the same. But starting weight now affects which diet you get, so it is a *confounder*, and the second statistician is right.

The lesson is the same as Simpson's. The same data can need opposite treatment. If you look only at the data, that is a deep mystery. If you look at the diagram, there is no paradox.

## In practice

- Ask how you came to have this information. Who chose what you would see, and what could you have been shown instead?
- When a surprising pattern shows up in a selected group (patients, dates, survivors, published studies), try the two-coin test: which cases were thrown away?
- When a total and its parts disagree, do not choose by rule. Ask whether the thing you split by is a cause of the treatment (split) or a result of it (don't).
- Be careful with "allowing for" a starting point. Whether you should depends on whether the starting point influenced the treatment.
- Check the sure-thing principle before you use it: could your action change the very circumstances you are reasoning about?
- When you find a reversal, treat it as an alarm and look for the confounder.

# 7. Beyond Adjustment: The Conquest of Mount Intervention

How can we predict the effect of an action we have not taken, using data in which nobody took it on purpose? This chapter gives the routes up "Mount Intervention": the back door, the front door, instrumental variables, and a general method, the **do-calculus**, which finds a route whenever there is one and proves it when there is none.

## The back-door adjustment

This is the route most researchers know. If you have measured enough variables to block every back-door path (Chapter 4), then:

1. Split the population into groups by those variables.
2. Find the effect of X on Y within each group.
3. Average the effects, weighting each group by its share of the population you care about (half and half for the two sexes, or two-thirds and one-third if that is the mix).

`P(Y | do(X)) = Σz P(Y | X, Z = z) × P(Z = z)`

The **back-door criterion** tells you *which* variables to use. The **adjustment formula** does the work. Without the criterion, there is no guarantee that any adjustment makes sense.

With many variables, or with numbers such as income, the groups multiply until most are empty. Statisticians call this the **curse of dimensionality**, and they get around it by fitting a smooth function to fill the gaps. The commonest is a straight line. Fit a flat plane, Y = aX + bZ + c, and the coefficient *a* is the trend of Y on X already adjusted for Z. A computer does it in no time.

This convenience misled generations into thinking that an adjusted regression coefficient is causal in itself. It isn't. A **regression coefficient**, adjusted or not, is only a trend in the data. It equals a causal effect only when a believable diagram says that Z blocks the back doors. The straight-line form also adds an assumption: it cannot represent an effect of X that varies with the level of Z.

## The front door

What if the confounder cannot be measured? Pearl's favorite trick works by going in at the front.

Return to Fisher's smoking gene. Suppose that researchers had measured the tar in people's lungs. The assumed diagram is Smoking → Tar → Cancer, with a hidden gene pointing to both smoking and cancer. Two assumptions matter: the gene does *not* affect tar directly, and smoking causes cancer *only* through tar. The back door through the gene cannot be blocked. But we can take the effect in two steps:

1. **Smoking → Tar.** The only back-door path runs into a collider at Cancer, so it is already blocked. What we see is the effect.
2. **Tar → Cancer.** The back door runs through smoking and the gene, and controlling for smoking blocks it.

Now combine the two steps: how much smoking raises the chance of tar, and how much tar raises the chance of cancer. This is the **front-door adjustment**. For readers of formulas, with X for smoking, Z for tar and Y for cancer:

`P(Y | do(X)) = Σz P(Z = z | X) × Σx P(Y | X = x, Z = z) × P(X = x)`

The gene does not appear in it anywhere. We have removed the effect of something that we could not see and that might not exist. Fisher's generation would have called it a miracle.

Is the example realistic? The statistician David Freedman objected on three grounds. A smoking gene might also affect how lungs clear tar, smoking might cause cancer in other ways, such as inflammation, and tar in a living person can't be measured well. Pearl accepts all three. The point is that you should look for **shielded mediators**. When X's effect on Y is confounded by something you cannot measure, but passes through a mediator that the confounder does *not* touch, you can still find the effect.

A real test came from Adam Glynn and Konstantin Kashin in 2014. A US job-training program of the 1980s had both a randomized trial and a group who chose for themselves. The path is Signed Up → Showed Up → Earnings, with Motivation, unmeasured, as the confounder. Motivation probably affects showing up as well, so the shield leaks. They tried the front door anyway. The usual back-door adjustment, for age, race and site, missed the trial's answer by hundreds or thousands of dollars. The front-door estimates came close, for men within the trial's margin of error and for women almost exactly. Pearl expects that the method may one day be a serious competitor to randomized trials, since it handles confounders you can't even name while watching people in their natural habitat.

> **Later research.** The front door has not become a rival to randomized trials. In [later corrections](https://bayes.cs.ucla.edu/WHY/errata-pages-PearlMackenzie_BookofWhy_Final.pdf) the authors themselves changed "serious competitor" to "useful alternative". The economist Guido Imbens, in a [2020 review](https://arxiv.org/abs/1907.07271), knew of no study in economics that openly relied on it, because a mechanism that no hidden factor touches is so hard to find. He adds that Glynn and Kashin themselves say its assumptions do not hold for job training. The mathematics is not in dispute.

## The do-calculus

The two doors work because we can turn an expression containing `do` into one that contains only what we can see. Is there a general way to tell when that is possible? Pearl took his inspiration from Greek geometry, in which a few axioms license each step of a proof. He found three rules:

1. **Ignore an irrelevant observation.** If W tells us nothing more about Y once we know Z, drop it. Once you know about the smoke, news of the fire adds nothing about the alarm.
2. **Swap doing for seeing.** If Z blocks all the back-door paths from X to Y, then given Z, `do(X)` can be replaced by plain X. After proper deconfounding, the correlation that remains is causal.
3. **Drop an action that does nothing.** If no causal path leads from X to Y, then `P(Y | do(X)) = P(Y)`.

So Rule 1 adds or removes observations, Rule 2 swaps an intervention for an observation, and Rule 3 adds or removes interventions. The diagram says when each is allowed. The book shows the front-door formula worked out from them in seven lines. In 1993 Pearl offered $100 at a Berkeley seminar to anyone who could derive that formula. When two economists did it in 2015 with standard tools, it took them eight pages.

Two questions remained. Are three rules enough? In 2006 two groups proved independently that they are: Yiming Huang and Marco Valtorta, and Pearl's student Ilya Shpitser. This is called **completeness**. If the rules cannot remove the `do`, nothing can, and you must run an experiment or make more assumptions. And can we *find* the steps, and not merely check them? Yes: Shpitser, building on Jin Tian's work, found an efficient algorithm.

The calculus also does things that adjustment cannot:

- **Surrogate experiments.** You can't directly set someone's cholesterol, but you can set their diet. Elias Bareinboim found the rule in 2012 for when an experiment on one thing answers a question about another.
- **Transportability** (or external validity). When can a result found in one place be used in another? In 2015 Bareinboim and Pearl gave a complete answer, provided you can express your assumptions about both places in diagrams.
- **Treatment in stages.** Doctors treating AIDS adjust the second treatment to the patient's response to the first. The statisticians Nanny Wermuth and David Cox wrote three papers on this and could solve only the straight-line case. Pearl did it in three lines.
- **New puzzles.** Bareinboim sent Pearl a small diagram with four measured variables and two hidden ones (W → Z → X → Y, with one hidden cause of both W and X and another of both W and Y). Neither door opens it. Pearl was stuck until he tried the calculus.

## Many hands

Pearl gives credit to the people behind the work. Thomas Verma came to him at sixteen and proved the **d-separation** property (that blocked paths tell you which variables will be independent in the data), thinking it was a homework exercise. Dan Geiger showed that the property could not be improved. Jin Tian came through a chance conversation in a swimming pool locker room. Shpitser finished the job in the hard period after Pearl's son Daniel was murdered by terrorists, when Pearl was setting up a foundation in his memory. The idea of representing an action by *deleting arrows* came from Peter Spirtes, and before him from the economists Robert Strotz and Herman Wold (1960) and Trygve Haavelmo (1943), who changed equations instead of diagrams. Pearl quotes the Talmud on learning most of all from one's students.

## Instrumental variables: Dr. Snow's water

The third route is an experiment that nature has already run.

In 1853 and 1854 cholera struck London. The accepted theory blamed **miasma**, or bad air. The physician **John Snow** suspected water. The famous story is of the Broad Street pump, whose handle he had removed after tracing dozens of deaths to it. That did little to stop the epidemic. The more important story is less known.

Two companies supplied much of London. The Southwark and Vauxhall Company took its water from the Thames below the city's sewers. The Lambeth Company had moved its intake upstream. Districts supplied by Southwark had eight times the death rate. But a believer in miasma could say that the air was worse there. Then Snow noticed that in some districts the two companies' pipes ran down the same streets, serving rich and poor, large houses and small, without distinction. In those districts too, Southwark's customers died far more often. Three hundred thousand people had been divided into two groups without choosing and mostly without knowing.

The diagram is Water Company → Water Purity → Cholera, with miasma and poverty as confounders of the last two. The water company is an **instrumental variable**. It must pass three tests:

1. It is not affected by the confounders. (There is no arrow between miasma and the company.)
2. It affects the cause you care about. (The company determines the purity.)
3. It affects the outcome *only* through that cause. (The companies did not deliver cholera some other way.)

In a straight-line model there is then a simple trick. Call the instrument Z, the cause X and the outcome Y. The trend of X on Z gives the first link, *a*. The trend of Y on Z gives the whole chain, *a × b*. Divide the second by the first and you have *b*, the effect of X on Y, without measuring the confounder.

Snow concluded that moving Southwark's intake would have saved more than 1,000 lives. He printed his pamphlet at his own expense, and it sold 56 copies. Epidemiologists now treat it as a founding document.

The first deliberate use of the method after Sewall Wright's own work was by his father. In 1928 **Philip Wright**, an economist, studied how the supply of flaxseed responds to its price. Price and supply affect each other, so he used the yield per acre, which affects supply but has nothing to do with demand. Some historians thought that Sewall must have written the appendix, but an analysis of the style shows that it was Philip's.

## When people don't take their medicine

Instrumental variables also repair imperfect trials. In the trial of the cholesterol drug **cholestyramine** (1973 to 1984), many men assigned the drug did not take it. This is **noncompliance**, and those men may differ from the rest. But the *assignment* was random, so it can serve as an instrument for actually taking the drug. Here everything is yes or no, so no straight line will do. Another assumption helps, **monotonicity**: here, that nobody who was refused the drug got hold of it.

| Outcome | Assigned placebo | Assigned drug |
|---|---|---|
| Didn't take the drug, no improvement | 91.9% | 31.5% |
| Took the drug, no improvement | 0% | 13.9% |
| Didn't take the drug, improved | 8.1% | 7.3% |
| Took the drug, improved | 0% | 47.3% |

- **Worst case:** none of the noncompliers would have improved on the drug. Then 47.3 − 8.1 = 39.2 percent benefit.
- **Best case:** all of them would have. Add 31.5 and 7.3, which gives 78.0 percent.

The truth lies somewhere between. The range is wide, but it shows that the drug lowers cholesterol. An exact figure is possible for those who take the drug if and only if they are assigned it, called the **Local Average Treatment Effect**.

## Genes as instruments: good and bad cholesterol

**Mendelian randomization** uses a gene as the instrument, because genes are dealt out at random at conception. Suppose that a gene raises HDL ("good" cholesterol) and does nothing to LDL ("bad" cholesterol). If HDL protects the heart, people with the gene should have fewer heart attacks. People don't know which version they have, so it cannot change how they live.

A large study in 2012 led by Sekar Kathiresan found *no* benefit from genes that raise HDL. LDL was another matter: lowering it by 34 mg/dl would cut the risk of a heart attack by about 50 percent. So lowering LDL looks wise, and raising HDL looks useless.

There is a caveat. People with the lucky gene have had low LDL *all their lives*. A statin works only from the day you start taking it. At sixty, your arteries have already had sixty years of damage, so the study probably overstates what the drugs can do for you. Always ask whether the thing you are changing is the same as the thing the study changed.

> **Later research.** Trials of drugs bear out both halves. Across 26 [statin trials](https://pubmed.ncbi.nlm.nih.gov/21067804/), lowering LDL by 39 mg/dl cut major heart attacks, strokes and artery procedures by about a fifth over some five years. The [second 2012 study](https://pubmed.ncbi.nlm.nih.gov/23083789/) put the effect of the same drop over a lifetime at about 55 percent. As for HDL, a drug that [doubled it](https://pubmed.ncbi.nlm.nih.gov/28847206/) in a trial of 30,000 patients prevented only about 9 percent of major coronary events, and since it lowered the harmful kinds of cholesterol too, even that can't be credited to HDL.

Instrumental variables can give a range where the do-calculus gives up, but they need an extra assumption such as straight lines or monotonicity. The do-calculus assumes nothing about the form of the relationships. Pearl's former student Carlos Brito has shown how diagrams help find instruments that nobody would have noticed, and how an imperfect instrument can sometimes be repaired by controlling for the right things.

## In practice

- Look for the back door first. If you can measure enough to close it, adjust and stop.
- If you can't, look for the *way* the cause works. A step in the middle that the hidden factor doesn't touch opens the front door.
- If that fails, look for something close to a coin toss that pushes people toward the cause and does nothing else: a lottery, a boundary, a rule change, a waiting list, a gene.
- Give any instrument all three tests, and argue the third one hardest: does it affect the outcome in any other way?
- Don't read a regression coefficient as an effect unless someone can show you the diagram behind it.
- When people drop out or don't comply, work out the best and worst cases. A range that excludes zero may be enough to act on.
- Before you use a result from elsewhere, list what differs between the two places and ask which differences matter to the mechanism.

# 8. Counterfactuals: Mining Worlds That Could Have Been

It is one thing to say that smoking causes cancer. It is another to say that Uncle Joe, a smoker for thirty years, would still be alive if he had never started. Nobody can observe that other Joe. This chapter climbs to the top rung. It shows how to reason about single cases, turns such reasoning into a three-step recipe, and applies it to the law and to climate change.

Responsibility, blame, regret and credit are the currency of a causal mind, and none of them makes sense unless we can compare what happened with what would have happened. Pearl calls this our gift, and sometimes our curse. Other creatures see what is. We can see what might have been.

## From Thucydides to David Lewis

People have always thought this way.

- **Thucydides**, describing a tsunami in 426 BC, gave a natural mechanism (the earthquake drives back the sea, which returns with double force) and not the anger of a god. He added that without an earthquake he did not see how it could have happened. That is a **but-for** or **necessary** cause.
- **Abraham** haggles with God over Sodom. Would you spare it for fifty good people? Forty-five? Ten? Pearl reads this not as an attempt to change God's mind but as a scientist's attempt to learn the rule: how much wickedness is *sufficient* for destruction? We would call it a dose-response curve.
- **Aristotle** classified causes (material, formal, efficient and final) but never used counterfactuals.
- **David Hume** gave two different definitions. In 1739 he said that we call flame the cause of heat because we have always seen them together. This is **regularity**, which stays on the bottom rung and would make the rooster cause the sunrise. In 1748 he added a counterfactual one: if the first object had not been, the second would never have existed. He joined the two with "in other words", but they are not the same.
- **David Lewis**, in 1973, urged philosophers to take the second definition at face value. "Joe's headache would have gone if he had taken aspirin" means that in the possible world *most like ours* in which he takes it, the headache goes. (Not one in which he takes it and then bangs his head on the bathroom door.)

Critics mocked Lewis for believing that other worlds really exist, including some with talking donkeys. Pearl says that this misses the point. What needs explaining is that people make such judgments quickly and *agree* on them. They agree because they share a mental model of how the world works. The closest world is the one that needs the least change to that model, and this is just what deleting arrows does. Structural models also explain how a brain can handle countless possible worlds: it stores one compact model and changes it as needed.

## Potential outcomes

In 1974 the statistician **Donald Rubin** broke the silence of his field by writing counterfactuals down as if they were ordinary quantities. A **potential outcome** is the value that Y *would* take for a particular person if X were set to x. (Jerzy Neyman had used the idea in a Polish thesis in 1923, which nobody translated until 1990. When Neyman raised it before Fisher in London in 1935, Fisher sneered that he had hoped to hear about a subject the speaker knew. A few days later Neyman found his wooden models thrown around the department, and he and Egon Pearson blamed Fisher.) Pearl says that Rubin's contribution cannot be overstated. Their quarrel is about method.

Take a firm's pay records. EX is years of experience. ED is education (0 for high school, 1 for a college degree, 2 for a graduate degree).

| Employee | EX | ED | Salary with ED = 0 | with ED = 1 | with ED = 2 |
|---|---|---|---|---|---|
| Alice | 6 | 0 | $81,000 | ? | ? |
| Bert | 9 | 1 | ? | $92,500 | ? |
| Caroline | 9 | 2 | ? | ? | $97,000 |

What would Alice earn with a college degree? We see only one outcome per person. Paul Holland called this the **fundamental problem of causal inference**. Many researchers therefore treat causal questions as a problem of *missing data*, and fill in the question marks:

- **Matching.** Find two people who are alike in everything else. Bert and Caroline have the same experience, so give each the other's salary where it is missing.
- **Regression.** Fit a line to everyone: salary = $65,000 + $2,500 per year of experience + $5,000 per degree. That gives Alice $85,000 with a degree.

Both are wrong here. The table does not say whether education affects experience. It does, because years spent studying are years not spent working. If Caroline had stopped at a college degree, she would have *more* experience than Bert. So matching people on experience makes them *un*matched on potential salary. Pearl says that the two estimates the method treats as equal should differ by $5,000. Experience is a mediator, not a confounder, and nothing in the table can tell you so.

> **Fact check.** The gap is $9,500, not $5,000, and it is Caroline who comes out ahead. The authors have [corrected this](https://bayes.cs.ucla.edu/WHY/errata-pages-PearlMackenzie_BookofWhy_Final.pdf). You can check it with the three-step recipe below: with one degree Caroline would have 13 years of experience and earn $102,000, against Bert's $92,500.

## The three-step recipe

Pearl's alternative is the **structural causal model** (SCM): a diagram, plus a function for each variable saying how it responds to its causes, plus a term U for everything personal that we cannot see (Alice may be a friend of the company's president). Here:

- Salary = $65,000 + $2,500 × EX + $5,000 × ED + U(salary)
- EX = 10 − 4 × ED + U(experience)

The first line looks just like the regression, but it means something different. A regression can be run in any direction. A **structural equation** is a commitment: salary listens to education and experience, and *not* the reverse. For Alice:

1. **Abduction.** Use the facts to work out what is special about her. She has 6 years where the average is 10, so U(experience) is −4. She earns $1,000 more than expected, so U(salary) is $1,000.
2. **Action.** Set her education to 1, and erase any arrows into it.
3. **Prediction.** Recalculate. Her experience would be 10 − 4 − 4 = 2 years. Her salary would be $65,000 + $5,000 + $5,000 + $1,000 = **$76,000**.

So a degree would have cost her money, at least at this point. The answer depends on strong assumptions, but they are out in the open. If the exact functions are not known, you may get only a range or a probability. Pearl sums the recipe up as the **first law of causal inference**: a potential outcome is what you get by calculating Y in the model with the arrows into X deleted.

## Seeing your assumptions

Rubin's followers work without diagrams, which Rubin has said do not help. They rely on three assumptions:

1. **SUTVA** (the stable unit treatment value assumption). My response to a treatment doesn't depend on whether you get it. This is fine for headaches and false for epidemics.
2. **Consistency.** Someone who took aspirin and recovered would also have recovered if given it in an experiment.
3. **Ignorability.** Within each group defined by Z, who got the treatment is independent of how they *would* respond.

The third carries all the weight, and Pearl has never met anyone who could say, in words that a biologist or economist would use, how to judge whether it is true. You are asked to guess at the very thing you want to find out. With a diagram it takes a glance: Z must block every back-door path and contain no descendant of X. Experience fails the second test. Pearl borrowed this example from a *Harvard Law Review* article whose author did use matching.

A diagram can also be **tested**. If it says that two things should be independent given a third, and the data disagree, the model is wrong. A list of ignorability assumptions offers no such check, he says.

> **Later research.** This quarrel has two sides. The [2021 Nobel Prize in economics](https://www.nobelprize.org/prizes/economic-sciences/2021/summary/) went partly to Joshua Angrist and Guido Imbens for work on cause and effect done largely with potential outcomes. Imbens's [2020 review](https://arxiv.org/abs/1907.07271) recommends this book and calls the two approaches complementary. Diagrams are better for complicated webs of variables, he says. Potential outcomes make some assumptions easier to state, such as monotonicity, and connect more directly to the design of studies.

Pearl then examines himself. What gives an SCM its power over counterfactuals is the **response function** at each node, which says that Y is *determined* by its causes and U. In 1991 this felt like heresy after years of preaching probability. In a way he was restoring the original meaning of the structural equations of Haavelmo and Duncan. Users had confused them with regressions to the point that when David Freedman asked eleven experts in 1988 how to represent an intervention in one, none could say. SCMs also allow what straight-line models can't: thresholds, curves, and causes that strengthen or weaken one another.

An endnote gives a neat test of the three rungs. In the late 1990s Pearl put a supply-and-demand puzzle to hundreds of economists and students. What demand do you expect if the price is *seen* to be p0? What if it is *set* to p0? And given that it is p0 now, what would demand be if we set it to p1? Everyone could answer the first, one distinguished professor answered the second, and nobody answered the third.

## Counterfactuals in court

Lawyers have long used **but-for causation**: the harm would not have occurred but for the defendant's act. Joe blocks a fire exit with furniture, and Judy dies because she can't get out. Joe did not light the fire, but he is responsible.

Pearl gives this a number, the **probability of necessity (PN)**: *given* that the exit was blocked and Judy died, how likely is it that she would have lived if it had been clear? Hindsight matters. That she died tells us something about how strong the fire was. This is why the question belongs on rung three, and he says it can be proved that no expression with `do` alone captures it. He suggests reading "preponderance of evidence" in civil law as a PN above 50 percent, and "beyond reasonable doubt" as some much higher figure.

But-for causes can lead to injustice. A man shoots at a victim and misses. The victim runs away and is killed by a falling piano. But for the shot he would be alive, yet it was not murder. The law handles this with the vague idea of **proximate cause**. Pearl proposes the **probability of sufficiency (PS)**: in a world with no shot and no death, how likely is it that a shot would lead to a death under a piano? Almost nil.

| | Asks | Example |
|---|---|---|
| **Necessary cause (PN)** | It happened. Would it have happened without this? | Oxygen, for a house fire |
| **Sufficient cause (PS)** | It didn't happen. Would this be enough to make it happen? | Either soldier, for the prisoner's death |

In the firing squad, each soldier's shot is sufficient (PS = 1), but neither is necessary (PN = 0).

Why do we blame a match and not the oxygen, when both were necessary? Oxygen is normal, and matches are not. A struck match has high PN *and* high PS. Oxygen has high PN and low PS. Kahneman and Tversky found in 1982 that when people imagine undoing a bad event, they tend to undo something rare, or something they did themselves. A robot that explained a fire by saying "there was oxygen" would soon lose its owner's trust. Pearl thinks that the law too should attend to sufficiency, because it reflects what a person should have foreseen.

## Did climate change cause this heat wave?

In August 2003 Europe had its worst heat wave in five centuries, and France counted nearly 15,000 deaths. For years the standard answer was that no single event could be blamed on global warming. The physicist Myles Allen proposed the **fraction of attributable risk (FAR)**: compare the chance of such an event with and without greenhouse gases. If it doubles, half the risk is due to them. If it triples, two-thirds is.

Pearl shows that FAR equals the probability of necessity under two mild assumptions: no confounding (the gases come from us), and that greenhouse gases never *prevent* heat waves. Since there is only one Earth, the counterfactual world comes from computer simulation. In 2004 Allen and Peter Stott wrote that it was very likely that over half the risk of such a summer was attributable to human influence, meaning a 90 percent chance that the FAR was above one-half. Pearl finds the wording impenetrable. He would say it plainly: our emissions were very probably a *necessary cause* of this heat wave. That, he thinks, is a sentence you would still remember tomorrow and could pass on to a neighbor.

Alexis Hannart calculated both measures for 2003:

- **PN was 0.9.** Without greenhouse gases, the heat wave would very probably not have happened. This is about *attribution*.
- **PS was 0.0072.** Nobody could have predicted it for that particular year. But over 200 years, the chance that climate change is enough to produce another one as bad rises to 80 percent, even at today's levels of gas. This is about *policy*: prepare.

> **Later research.** The odds have risen quickly. A [2015 study](https://ideas.repec.org/a/nat/natcli/v5y2015i1d10.1038_nclimate2468.html) by Stott and colleagues found that very hot European summers, expected about twice a century in the early 2000s, could now be expected about twice a decade.

The difference may explain why two studies of Russia's 2010 heat wave disagreed, one blaming natural variation and the other climate change. They were probably answering different questions.

Can the simulations be trusted? Pearl thinks them far more credible than the straight-line models common in other sciences, since they rest on a century of physics. His one caveat is that they have never been tested prospectively over a century, so they could contain errors we don't know about.

> **Later research.** Older models have now been tested against what happened next. A [2020 study](https://www.giss.nasa.gov/pubs/abs/ha08910q.html) compared the forecasts of global temperature in models published between 1970 and 2007 with the warming that followed. Most got it about right, especially once the actual amounts of greenhouse gases were put in. That covers up to about five decades and the global average. It is not a test over a century, or of single heat waves.

## What else counterfactuals can do

- **The effect of treatment on the treated (ETT).** An average effect assumes that everyone gets the treatment. But what if those who sign up are the ones it helps least? ETT asks how the people who got it would have done without it. Shpitser has worked out when it can be calculated.
- **Mediation.** If smoking causes cancer *only* through tar, then tar-free cigarettes such as e-cigarettes would solve the problem. If it works in other ways as well, they might not. Pearl says the question was unresolved when he wrote. Separating direct effects from indirect ones turned out to be a counterfactual question, which was one of the biggest surprises of his career, and it gets its own chapter.

## In practice

- To ask what *would* have happened to one person, use the three steps: work out what is special about them, change one thing, and run the story forward again.
- When you match people to compare them, check that you are not matching on something the choice itself changed. (Same experience, different degrees.)
- When assigning blame, ask both questions. Would it have happened anyway? And could a sensible person have expected this act to lead to it?
- When you explain an event, name the unusual condition and not the ordinary one.
- Separate "did this cause that event?" from "should we prepare for more of them?" The first is necessity and the second is sufficiency over time.
- State your assumptions in words that people in the field can argue with. If nobody can say what an assumption means, nobody can say whether it is true.

# 9. Mediation: The Search for a Mechanism

"Why?" has two meanings. One asks for the cause of an effect: why did Grandfather have a heart attack? The other asks *how* a known cause does its work: why do oranges prevent scurvy? This chapter is about the second. It explains how to split an effect into the part that passes through a **mediator** (the indirect effect) and the part that doesn't (the direct effect), and why it took a century to define them.

Mechanisms matter because they tell you what to do when circumstances change. If you run out of oranges and know that vitamin C is what works, you look for another source of it. If you don't know, you might try bananas. Doctors ask whether a drug works only through the patient's belief in it (the placebo effect). Courts ask whether women were paid less because of their sex or because of a mediator such as qualifications.

Pearl got this wrong at first. He thought that indirect effects had no real meaning. He found that they can be defined, but only on the third rung.

## Scurvy: the wrong mediator

Scurvy killed an estimated two million sailors between 1500 and 1800. In 1747 James Lind showed that citrus fruit prevented it, and by the early 1800s the British navy was free of it. History books usually stop there. But it came back, on polar expeditions in 1875 and 1894 and on Robert Falcon Scott's journeys to Antarctica in 1903 and 1911. Scott's doctor in 1903, Reginald Koettlitz, blamed tainted meat and called the benefit of lime juice a delusion. In 1911 Scott took carefully inspected dried meat and no citrus. All five men who reached the Pole died, two of them of an illness that was most likely scurvy, Pearl says.

How was the lesson lost? Nobody had known *why* citrus worked. Doctors assumed that it was the acid: Citrus → Acidity → Scurvy. If so, any acid would do. So the navy replaced lemons with cheaper West Indian limes, just as acidic but with a quarter of the vitamin C, and then heated the juice to "purify" it, which may have destroyed the rest. When men taking lime juice fell ill in 1875, the theory of citrus collapsed. (Those who ate fresh meat stayed well, since fresh meat contains some vitamin C.) The real path, Citrus → Vitamin C → Scurvy, was not known until around 1930, when Albert Szent-Györgyi isolated the vitamin.

## Barbara Burks

The first person known to draw a mediator in a diagram was **Barbara Burks**, a Stanford graduate student, in 1926. She may have invented path diagrams independently of Wright. Her adviser, Lewis Terman, believed that intelligence was inherited, at a time when eugenics was respectable.

Burks asked how much of a child's intelligence comes directly from the parents (nature) and how much through the family's social status (nurture). She visited 204 families with foster children, who get the nurture but not the nature, and 105 families without, and gave everyone IQ tests. By Pearl's account she found that only about 35 percent of the variation in IQ was inherited, so that parents 15 points above average would typically have children 5 points above. He says that her figures have held up well.

> **Fact check.** Burks concluded nearly the opposite. In her [1928 study](https://www.gwern.net/doc/genetics/heritable/1928-burks-2.pdf) about a third of the variation in children's IQ went with the *parents' own* IQ. But parents pass on only half their genes each, so she put the total share due to heredity at 75 to 80 percent, and that due to the home at about 17. Modern [twin studies](https://pubmed.ncbi.nlm.nih.gov/19488046/) give a figure that rises with age, from about 41 percent at nine to 66 percent at seventeen. Such numbers describe differences within the group studied, not how far a better home could help a child. Her warning about what to control for is not affected.

She then attacked the standard method, which was to hold social status constant. The status is partly *caused* by the parents' intelligence, so controlling for it removes part of the effect. Worse, other unmeasured causes (X) affect both social status and the child's intelligence. So social status is a collider, Parental Intelligence → Social Status ← X, and controlling for it creates a false link. Hers was one of the first general warnings against controlling for a collider. She called her first paper "On the Inadequacy of the Partial and Multiple Correlation Technique". Terman remarked that she rubbed people the wrong way by defending her ideas more aggressively than many male teachers liked.

She never got a professorship. In 1943, aged forty and severely depressed, she took her own life. Her paper prompted a reply from Wright, which reached a student named Otis Duncan in a lecture in 1946, and it was Duncan who helped to revive path analysis in the 1960s.

## The Berkeley admissions puzzle

In 1973 an associate dean at Berkeley, Eugene Hammel, saw that 44 percent of men who applied to graduate school were admitted but only 35 percent of women. He looked for the guilty department and found that, department after department, the decisions slightly favored *women*. The statistician Peter Bickel recognized a form of Simpson's paradox. Women applied more to departments in the humanities and social sciences, which had more applicants and fewer places. Men applied more to fields such as engineering, which had more money and more places. In 1975 the two concluded that the campus did not discriminate against women.

Were they right to split the data by department? Department is a *mediator* between sex and admission, and Chapter 4 said not to control for mediators. But here the question is different. A US court defined discrimination in 1996 (*Carson v. Bethlehem Steel*) as asking whether the employer would have done the same had the person been of a different race, sex or age *and everything else had been the same*. That is a **direct effect**: we want to close every other path. So splitting was right, provided nothing else is going on.

William Kruskal wrote to Bickel that something else might be. Suppose the applicants' home state affects both where they apply and whether they are accepted. He invented two departments that take only in-state men and out-of-state women. That is blatant discrimination, and yet it produced exactly Bickel's figures. Kruskal despaired of ever knowing which variables to control for.

The diagram, which is the same as Burks's, settles it. Splitting by department closes the indirect path, Sex → Department → Outcome. But department is also a collider, Sex → Department ← State of Residence, so splitting *opens* a false path. You must control for both. In Kruskal's example, the verdict goes from bias against women (no controls), to bias against men (controlling for department), to bias against women (controlling for both).

Pearl calls the error the **Mediation Fallacy**: *conditioning* on a mediator when you should *hold it constant*. The first means looking at people who chose the same department. The second means imagining that everyone was sent to the same department. They agree only when nothing confounds the mediator and the outcome. Fisher made this mistake in 1936, and it is still common.

He also praises Bickel for separating two words. **Bias** is a pattern of association, which may vanish when you slice the data another way. **Discrimination** is causal, a decision influenced by sex when sex is irrelevant, and it does not depend on how you slice.

What happened at Berkeley? Nothing. No lawsuit came. Pearl notes that the Supreme Court later upheld affirmative action in another University of California case. Pearl's wife had objected at once that a school cannot discriminate if each of its departments is fair. She was right. For direct effects, he says, local fairness everywhere implies global fairness.

> **Later research.** The law has changed. In June 2023 the Supreme Court [held](https://www.supremecourt.gov/opinions/22pdf/20-1199_hgdj.pdf) that the race-conscious admissions programs at Harvard and the University of North Carolina violated the Constitution. In 1978 the Court had allowed race to count as one factor among others.

## Direct effects, two ways

Call the treatment X, the outcome Y and the mediator M.

- **Controlled direct effect (CDE).** Fix M at one value for everyone, then change X. Make everyone apply to the history department, and have some of them, chosen at random, state that they are male and the others that they are female. This needs only the do-operator. But there is a different answer for each value of M, and it creates odd situations. A brilliant engineer forced to apply to history will look strange to the committee whatever their sex.
- **Natural direct effect (NDE).** Let each person's mediator take the value it would have had *without* the change, and then change X. People apply where they like, but the sex on the form is assigned at random. This needs counterfactuals.

## Indirect effects: Daisy and the kittens

How do you isolate the effect that goes through the mediator? You can't switch off a direct path by holding anything constant.

Mackenzie and his wife had a dog named Daisy, who was slow to learn house-training. They took in three foster kittens for three weeks, and the accidents stopped. When the kittens left, they started again. Mackenzie's wife thought that the kittens gave Daisy a "pack". He noticed something else: while the kittens were there, Daisy was kept in a crate or closely watched, which are known methods of house-training. So they tried it: no kittens, but treat Daisy *as if* the kittens were there.

That is the **natural indirect effect (NIE)**: keep the treatment *off*, and set the mediator to the value it *would have had* if the treatment were on. It contains two "would haves", which explains why it took so long to define. (The experiment settled nothing, since they probably didn't supervise as closely as before. Daisy learned after some months. But the idea was useful: they did not need to keep kittens forever.)

## Leaving Linear Wonderland

Isn't the indirect effect just the total minus the direct? Only if everything is a straight line. Pearl calls that world **Linear Wonderland**. There, if treatment raises the mediator by 2, each unit of the mediator raises the outcome by 3, and treatment also raises the outcome directly by 7, then:

- the direct effect is 7;
- the indirect effect is 2 × 3 = 6 (multiply along the path);
- the total is 13.

In 1986 Reuben Baron and David Kenny turned this into a recipe: fit one equation with the mediator and one without, and compare. It became one of the most cited papers in all of science (thirty-third in 2014). It is simple, and it fails when the world isn't a straight line. Two examples:

- **Interaction** (also called moderation). A drug makes the body produce an enzyme, and drug and enzyme together cure the disease. Neither does anything alone. The total effect is positive, but the direct effect is zero and so is the indirect effect.
- **Threshold.** Using the same numbers, let education raise salary by 7 directly and by 6 through skill, and suppose that the applicant takes the job only if the offer exceeds 10. The total effect is 1: the offer rises from 0 to 13 and the job is taken. Skill alone gives 6, so the indirect effect is 0. Education alone gives 7, so the direct effect is 0. The parts don't add up to the whole.

A different rule does hold in general: the total effect equals the natural direct effect *minus* the natural indirect effect of going *back* (from treatment to no treatment). Here that is 0 − (−1) = 1.

Researchers argued over whether to define the indirect effect as a *product* of coefficients or a *difference* between them. Pearl says neither: both sides confused a procedure with a meaning. He tells of Melanie Wall, a teacher of statistics whose student asked: when we interpret an indirect effect, *what is being held constant?* She had no answer. Hundreds of papers a year were being written about a quantity that nobody could define.

## How Pearl found the formula

Pearl had written in *Causality* (2000) that indirect effects had no independent meaning. He calls this one of the three greatest blunders of his career. He had assumed that the only way to disable a path was to fix a variable at a value. What freed him was the legal phrase "and everything else had been the same". It is a game of make-believe. For each person, leave everything as it was and change one thing. Then both kinds of natural effect can be written as counterfactuals, and in turn as a formula that uses only ordinary data. He named it the **Mediation Formula**. When nothing confounds the three variables:

`NIE = Σm [P(M = m | X = 1) − P(M = m | X = 0)] × P(Y = 1 | X = 0, M = m)`

The bracket is the effect of the treatment on the mediator. What follows is how the outcome varies with the mediator when there is no treatment. It is the old idea of a product, now valid for any shape of relationship.

Robins and Greenland had described the idea in words in 1992, but said that it could not be estimated, because it mixes two worlds that no experiment can combine. Pearl disagrees with their view that causal claims must copy an experiment as closely as possible. Where they gave a red light, he gives a green one, *if* you accept the assumptions. He explains why he puts a frame around a formula with a story about a painter friend who asked $5,000 for one picture and a few hundred for the rest. "This one is framed", said the painter, and what he meant was that he had framed it because it was the best.

## Three cases

### Algebra for All

In 1997 Chicago's public schools ended remedial classes and put every ninth grader into algebra and other college-prep courses. Math scores rose by 7.8 points. But incoming pupils were already better prepared because of earlier reforms. With that allowed for, Guanglei Hong found no significant gain. She did not stop there. The policy had also changed the *classroom*: weaker students now sat with stronger ones, fell behind, lost heart and got less attention. So she treated the classroom environment as a mediator. The direct effect of the curriculum was a gain of about 2.7 points. The indirect effect, through the classroom, was a loss of 2.3. They nearly canceled out.

So keep the algebra and fix the classroom. In 2003 the schools did just that with "Double-Dose Algebra", which gave weaker students two algebra classes a day, and it was generally judged a success. The Baron-Kenny method, applied to the same data, failed to detect the indirect effect.

> **Later research.** Twelve years on, the results support Hong's point about classrooms. A [2021 study](https://pubmed.ncbi.nlm.nih.gov/34183406/) found that middling students who took the double course in 2003 stayed in college longer and earned more degrees. The gains were large where schools followed the plan without putting these students in classes with weaker ones. For the 2004 intake, when few schools did so, the gains did not appear.

### The smoking gene

In 2008 researchers found a gene variant linked both to smoking and to lung cancer, nicknamed "Mr. Big". So Fisher was right that such a gene exists. People with two copies (about one in nine) have about 77 percent more risk of lung cancer. But smoking raises the risk more than *tenfold*, so by Cornfield's argument (Chapter 5) the gene cannot explain it away.

Turn the diagram around, and smoking becomes a *mediator* between the gene and cancer. Does the gene work by making people smoke more, or by making lungs more vulnerable? If the first, help carriers to quit. If the second, screen them more. Tyler VanderWeele analyzed 1,800 patients and 1,400 controls. The indirect effect was only 1 to 3 percent, since carriers smoked just one extra cigarette a day. The direct effect was large, but *only in smokers*. If you don't smoke, the gene won't hurt you. It is an **interaction**. A caution from the researcher Laura Bierut: the study counted cigarettes, and carriers might inhale more deeply. Pearl sees in this a glimpse of personalized medicine.

> **Fact check.** Bierut's doubt has strong support in a study that the book leaves out. In 2012 researchers [measured cotinine](https://pubmed.ncbi.nlm.nih.gov/22534784/), a trace that nicotine leaves in the blood, and did not rely on counting cigarettes. Carriers took in clearly more tobacco, enough to account for the extra lung cancer. The authors concluded that the gene works largely, if not wholly, *through* smoking. So the indirect path may be the main one after all, and helping carriers to quit matters most.

### Tourniquets

After World War II armies discouraged tourniquets, since one left on too long can cost a limb. In Iraq and Afghanistan they returned in force. The army surgeon John Kragh estimates that they saved 2,000 lives from 2002 to 2012. He collected data to prove it, and in 2015 reported this:

| Severity of injury | Survived, no tourniquet | Survived, tourniquet |
|---|---|---|
| Serious | 90% | 89% |
| Severe | 86% | 85% |
| Critical | 59% | 57% |
| All | 89% | 88% |

No benefit, even with severity allowed for. Perhaps they don't work. If a man with a tourniquet lives, everyone credits the tourniquet, and if a man without one lives, nobody credits its absence. But Kragh himself saw another reason. He could count only soldiers who *reached the hospital alive*. That survival is a mediator, and by looking only at survivors he had blocked the very path by which a tourniquet might save someone: getting them to the hospital. His figures show only the direct effect after arrival, which is about zero. The data can neither confirm nor refute the rest. Pearl praises him for putting a popular treatment to the test and reporting a null result.

> **Fact check.** There is more direct evidence that tourniquets save lives, including Kragh's own. In his [2009 study](https://pubmed.ncbi.nlm.nih.gov/19106667/) in Baghdad, 90 percent survived when the tourniquet went on before shock set in and 10 percent when it went on after. All five who needed one and didn't get it died. A [2018 study](https://pubmed.ncbi.nlm.nih.gov/29605726/) of 1,026 American civilians with injured blood vessels also linked early use to better survival once the severity of the injuries was allowed for, though with a wide margin of error. None of these were randomized.

## In practice

- When something works, ask *how*. If your explanation is wrong, you may someday remove the part that matters, as the navy did with its limes.
- When a good policy shows no effect, look for a side effect that cancels it. You may be able to keep the one and fix the other.
- Before you control for something in the middle, decide which question you are asking. For the total effect, leave it alone. For the direct effect (as in discrimination), hold it fixed, and look for anything that affects both it and the outcome.
- Test a mechanism as Mackenzie did: take away the cause and supply the mediator.
- Do not assume that parts add up to the whole. Two things that do nothing alone may work together.
- Check who never made it into the data. If you study only those who arrived, you cannot learn what helps people arrive.

# 10. Big Data, Artificial Intelligence, and the Big Questions

Can data alone answer our questions if there are enough of them? Can a machine learn to understand why, have something like free will, and tell good from evil? Pearl's answers are no, yes, yes and yes. He offers them as thoughts and not as firm conclusions.

He began with an oddity: machines that could reason with probabilities still could not be told why turning a barometer's dial won't bring rain. Then he found that scientists had the same trouble, because the statistics they were taught did not let them ask why. The Causal Revolution, which he calls AI's second gift to humanity, may not have produced a gadget, but it has changed attitudes. It is now acceptable to rest a claim on assumptions, *provided* you make them visible so that others can judge them. AI's first gift, machines that think, is taking longer.

## What Big Data can and cannot do

There is an almost religious faith that the answers are in the data, if only we mine them well enough. But most questions that matter are causal. Is there a gene that causes lung cancer? Why are the fish disappearing, and what can we do? Such questions need a model of the process that produced the data. An analysis with no model can summarize or transform data. It cannot interpret them.

Data mining still has its uses:

1. **As a first step.** Scanning the genome found "Mr. Big", the gene of Chapter 9. Only then could anyone ask whether and how it causes cancer.
2. **As a last step.** Once the model has given you a recipe, turning it into a number with many variables takes large data sets and modern machine learning.
3. **For personalized medicine.** Causal reasoning tells you which characteristics matter. Big Data supplies enough people who share them.
4. **For combining studies**, which is the next topic.

## Moving results from place to place

Science would stop if results could not be carried from test tubes to animals to people. Yet there was no general theory of when it is safe, which is the problem of **transportability**. Pearl and Elias Bareinboim have a complete answer, provided that you draw the diagram and mark where the places differ.

Their example is an online advertisement for surfboards. We want its effect in Arkansas, where we have done no study. We have studies from five other places. Age (Z) affects who sees the ad (X) and who buys (Y). Clicking on the link (W) comes between seeing and buying.

| Place | How it differs | Can we use it? |
|---|---|---|
| Boston | Fewer people own cars | Yes, directly. Car ownership affects neither seeing the ad nor buying. |
| Los Angeles | Younger | Yes, after reweighting for Arkansas's ages |
| Toronto (a randomized trial) | More people click | Yes, if we also measure ads, clicks and purchases in Arkansas |
| San Francisco | More people click | Listed among the studies, with no verdict of its own |
| Honolulu (a randomized trial) | The product is more desirable | Not by itself. But the step from ad to click is unaffected and can sharpen the estimate. |

Sometimes no single study will do, and yet the combination gives the answer. An algorithm of Bareinboim's decides, using the do-calculus. He has done the same for **selection bias**, when the people studied differ from the people you care about. If you understand *how* they were selected, you can often undo the damage.

Pearl uses the word "miracles" on purpose. For fifty years experts on "external validity" have listed threats to it, he says, and none whom he asked could solve even these toy problems. He admits that he has no real case study to show, because the methods are too new.

## Neats, scruffies and deep learning

AI researchers used to divide into "neats", who wanted transparent systems with guarantees, and "scruffies", who wanted something that worked. Pearl was always a neat. Rule-based systems failed because they were brittle. Bayesian networks could handle uncertainty and were transparent, but information in them flows both ways between smoke and fire, and they can't tell which causes which. That oddity led him out of machine learning for twenty-five years.

Now the scruffies are ahead. **Deep learning** has produced the most remarkable progress, and its creators can't say why it works. The best example is AlphaGo, which beat a professional at Go 5–0 in 2015, a decade earlier than expected. It then beat Lee Sedol 4–1 in 2016 and the world champion, Ke Jie, in 2017, and was retired. Pearl says that its one loss to Lee is the only game it will ever lose to a human.

> **Later research.** AlphaGo has retired, but people have since found ways to beat other programs that outplay the best humans. In [2023](https://arxiv.org/abs/2211.00241) researchers trained a program to find weak spots in KataGo, one of the strongest Go programs, and it won over 97 percent of the games. It did so by tricking its opponent into blunders and not by playing well. A human expert then learned the trick and won 14 of 15 games against the strongest program then playing on a popular Go server. This supports Pearl's worry that such systems have no real understanding of what they do.

Some ask why transparency matters, since we don't understand the brain either. He gives two answers. One is personal taste. The other is that we can *talk* with other people, because their brains work as ours do. Suppose a robot vacuums while he is asleep and he says, "You shouldn't have woken me up". He wants it to understand that vacuuming makes noise, noise wakes people, and people dislike that. It should not conclude that it must never vacuum upstairs. It should know that the same goes for downstairs, but not when he is out or already awake, or when the vacuum has a silencer. "You shouldn't have" is a counterfactual.

He sees a theoretical limit too. Deep learning stays on rung one. This does not hurt AlphaGo, because the rules of Go are a complete causal model of its world. In medicine, economics or education, the system sees only the surface. It is like the prisoners in Plato's cave, who learn to predict the shadows on the wall without knowing that solid objects cast them.

> **Later research.** Today's chatbots have reopened the question without settling it. A [2023 test](https://arxiv.org/abs/2312.04350) built on Pearl's ladder, with 10,000 questions from all three rungs, was very hard for the language models of the time. Newer ones score well on it. But a [2026 analysis](https://arxiv.org/abs/2610.38100) found that their scores barely fall when the information needed to work out the answer is removed, which suggests that they recognize the pattern of the test and don't reason causally.

## Intention and free will

**Strong AI**, for Pearl, means a machine that can look back at what it did and do better next time. It should understand "I should have acted differently", which is a counterfactual: I did X and got Y, and had I done X′ I would have got something better.

A valuable target is a machine that treats *its own intention* as evidence. "I am about to do X. What if I did X′ instead?" A former smoker who feels the urge to light up should ask what lies behind the urge. Pearl would like to see a machine tempted, and see it refuse.

That leads to **free will**. How can a program choose? Pearl is a **compatibilist**: he thinks that free will and determinism only seem to clash because they describe different levels, the neurons and the experience. Physics has similar cases. Its equations run equally well backward, yet smoke never flows back into the chimney.

So he asks a different question. If free will is an illusion, *what is it for?* What did evolution gain by giving it to us? His clue is a soccer coach who says, "You should have passed the ball to Charlie". The coach can't list all the situations in which that is true, or name the brain circuits that went wrong. By pointing at the *choice*, he gets the player, who alone has access to his own reasons, to reset his own priorities. Talk of choices is an extremely compact way to give complicated instructions. Pearl guesses that even robots would make a better soccer team if they talked to one another as if they had free will. Certainly robots that talk with people will need to.

He suggests that a machine with a sense of **agency** needs at least three parts:

1. a causal model of the world;
2. a causal model of its own software, however sketchy;
3. a memory that records how its intentions matched what happened.

Children may learn this way. They know what they are supposed to do, playfully do something else, watch what happens, and tune themselves. When we begin to adjust our own software, he says, we begin to take moral responsibility.

## Should we be afraid?

Elon Musk and Stephen Hawking have said that we should. Pearl splits the worry into five questions:

1. **Have we made machines that think?** No, only machines that do well in narrow worlds that reward computing.
2. **Can we?** Almost certainly. The algorithms for causal and counterfactual questions exist and are waiting to be used.
3. **Will we?** Probably. People rarely refrain from doing what they can. An exception is the 1975 Asilomar meeting, where biologists agreed on limits for research on recombinant DNA. A similar meeting on AI in 2017 produced 23 principles, including that it should be possible to find out why a system caused harm.
4. **Should we?** Yes, because of the answer to the fifth.
5. **Can they tell good from evil?** Yes, he believes, at least as reliably as we can.

A moral machine must first be able to reflect on its own actions, which is counterfactual reasoning. Add another person to the model, and empathy and fairness become possible. This will not come from fixed rules. Isaac Asimov's laws of robotics always end in contradiction, as rule-based systems do. Instead, we should give machines our own abilities, including empathy, foresight and self-restraint, and let them decide.

Then the apocalyptic visions fade. As chess and Go players learn from their programs, we might learn a clearer sense of justice from such a machine, and learn how our own sense of free will works. Pearl thinks that it would be a wonderful companion, and AI's first and best gift to humanity.

(In the acknowledgments, Pearl credits Mackenzie with the stories and the structure, from James Lind's ships to Scott's expedition. He also thanks his wife Ruth and remembers his late son Danny.)

## In practice

- Use data to find patterns worth asking about, and to put numbers on answers. Do the thinking in between.
- When someone offers a finding from "millions of data points" with no model behind it, treat it as a summary and not as an explanation.
- Before you borrow a result, draw what is different where you are. A difference in something irrelevant doesn't matter, and a difference in the mechanism does.
- When you correct someone, point at the choice and not at the whole situation. "You should have…" helps most when the person can work out the rule for themselves.
- Treat your own urge to do something as information. Ask what it tells you, and what would happen if you did the opposite.
- Judge an automated system by whether it can tell you why, at least where a mistake would matter.

# Putting it into practice

The book has no program of its own. This is its advice arranged as a routine for any question about causes, at work, in the news or in your own life.

## A routine for a causal question

1. **Write the question in causal words.** "Does X make Y happen?", "What will happen if we do X?", "Would Y have happened without X?" If you can't, you may only have a question about association (Introduction).
2. **Find its rung.** Seeing, doing or imagining. Then ask whether the evidence in front of you is from the same rung (Chapter 1).
3. **Draw the diagram.** Put X and Y down first. Add anything that could affect both, anything in the middle, and anything that both affect. For each variable ask, "Whom does it listen to?" (Chapters 1 and 3).
4. **Check the missing arrows.** Each one says "no effect at all". Would someone who knows the field agree? (Chapter 2).
5. **List the back-door paths**, those that start with an arrow into X. Find the smallest set of things that blocks them all (Chapter 4).
6. **Can you measure that set?** If so, compare like with like within each group, and average (Chapter 7).
7. **If not, try the other routes:** the front door (a mechanism that the hidden factor doesn't touch), or an instrument (something close to a coin toss that pushes X and does nothing else) (Chapter 7).
8. **If nothing works, run an experiment** and randomize, or accept that the question can't be answered yet. More of the same data won't help (Introduction, Chapters 4 and 7).
9. **Test the model.** Does your diagram say that two things should be unrelated? Check. If they are related, repair it (Introduction, Chapter 8).
10. **Attack your own answer.** How strong would a hidden confounder have to be to explain it all? Is anything known that is that strong? (Chapter 5).

## What to control for

| If Z is… | Pattern | Control for it? |
|---|---|---|
| a common cause of X and Y | X ← Z → Y | Yes (Chapters 3 and 4) |
| a step on the way from X to Y | X → Z → Y | No, if you want the total effect. Hold it fixed only to isolate the direct effect (Chapters 4 and 9) |
| a common effect of X and Y, or of their causes | X → Z ← Y | No. You would create a false link (Chapters 3, 4 and 6) |
| an effect or stand-in of a mediator or a collider | follows from the above | No. It does part of the same harm (Chapter 4) |

## Ten questions for a claim in the news

1. Did they *see* it or *do* it? Was it observed, or was somebody assigned to it? (Chapter 1)
2. What might affect both the cause and the result? (Chapter 4)
3. What did they control for, and is any of it a consequence of the cause? (Chapter 4)
4. How were these people chosen? Would the pattern exist if the others were included? (Chapters 3 and 6)
5. Does it hold within groups as well as overall? If the two disagree, what is the story behind the groups? (Chapter 6)
6. Was the group extreme to begin with? Then expect it to drift back toward the average anyway (Chapter 2).
7. Is that the chance of the result given the cause, or of the cause given the result? (Chapters 3 and 5)
8. How common is the thing in the first place? (Chapter 3)
9. Do they know *how* it works, or only that it does? (Chapter 9)
10. Would it work where you are? What is different there? (Chapters 7 and 10)

## Questions for your own decisions

- **Before you act:** what is different about the times when this happened by itself in the past? Your action may not have the same effect (Chapter 1).
- **When you feel an impulse:** what does it tell you about yourself, and what would happen if you did the opposite? (Chapter 10)
- **After something goes wrong:** would it have happened anyway? Could anyone have expected it? Change one thing in the story and run it again, keeping everything else as it was (Chapter 8).
- **When giving feedback:** say "you should have…" about a particular choice, and let the other person work out the rule (Chapter 10).
- **When something works:** find out which part does the work before you make it cheaper (Chapter 9).
- **When something fails:** look for a good effect canceled by a bad side effect (Chapter 9).

# Key terms

| Term | Meaning | Chapter |
|---|---|---|
| Causal Revolution | Pearl's name for the shift that gave science a mathematical language for cause and effect | Preface, Introduction |
| Causal inference | The study of how to express causal questions and answer them by combining knowledge with data | Introduction |
| Prohibition era | The decades when statistics discouraged any talk of causes | Introduction, 2 |
| Causal diagram | Dots (variables) and arrows (direct effects) that picture our assumptions | Introduction, 1 |
| do-operator | The notation do(X), for making X happen as opposed to observing it | Introduction, 1 |
| Calculus of causation | Diagrams for what we know, plus a symbolic language for what we want to know | Introduction |
| Estimand | The recipe for calculating an answer from data | Introduction |
| Causal inference engine | A procedure that takes assumptions, a question and data, and gives an answer if there is one | Introduction |
| Ladder of Causation | Three levels of causal ability: association, intervention and counterfactuals | 1 |
| Association | Rung one: what seeing one thing tells you about another | 1 |
| Intervention | Rung two: what happens if you act | 1 |
| Counterfactual | Rung three: what would have happened if something had been different | Introduction, 1, 8 |
| Conditional probability | The chance of one thing among cases where another is seen | 1 |
| Modularity | The feature of a causal model that lets you change one part and leave the rest | 1 |
| Mini-Turing test | Can a machine, given a simple story, answer causal questions about it as a person would? | 1 |
| Chinese Room | Searle's objection that a machine could pass a test from a stored list of answers | 1 |
| Graph surgery | Erasing the arrows into a variable that you set by hand | 1 |
| Probability raising | The attempt to define a cause as whatever makes its effect more probable | 1 |
| Galton board | A board of pins on which falling balls pile up in a bell-shaped curve | 2 |
| Central limit theorem | Sums of many independent random steps follow the bell curve | 2 |
| Hardy-Weinberg equilibrium | The stability of the mix of genes in a population from one generation to the next | 2 |
| Regression to the mean | The tendency of extreme results to be followed by more ordinary ones | 2 |
| Regression line | The line giving the best prediction of one quantity from another | 2 |
| Correlation coefficient | A number for how well two things predict each other, whatever the reason | 2 |
| Spurious correlation | A correlation that does not reflect a causal effect of one thing on the other | 2 |
| Path coefficient | The strength of one arrow in Wright's diagrams | 2 |
| Path analysis | Wright's method of finding causal strengths from correlations and a diagram | 2 |
| Structural equation modeling | What sociologists made of path analysis | 2, 8 |
| Causal discovery | Finding causes from data without assuming them, which is much harder than using known ones | 2 |
| Positivist | Someone who holds that science only describes observations, so that hidden causes have no meaning | 2 |
| Whig history | Judging the past by what we know now | 2 |
| Bayesian statistics | Revising a prior belief in the light of new evidence | 2, 3 |
| Bayes's rule | The formula that turns the chance of the evidence given the cause into the chance of the cause given the evidence | 3 |
| Forward and inverse probability | Reasoning from cause to effect, and from effect back to cause | 3 |
| Prior probability | How likely something is before the new evidence | 3 |
| Likelihood ratio | In the book, how much more probable the evidence is if the hypothesis is true than it is in general | 3 |
| Sensitivity; false positive rate | The chance of a positive test with the disease, and without it | 3 |
| Bayesian network | A diagram plus tables of probabilities that updates beliefs as evidence arrives | 3 |
| Expert systems | Early AI programs that stored knowledge as firm rules | 3 |
| Sparse network | One that keeps only the most important links, so that it can be computed | 3 |
| Belief propagation | The message-passing method by which such a network updates | 3 |
| Turbo code | A way of correcting errors in messages that decodes by belief propagation | 3 |
| Conditional probability table | The table that says how probable each state of a node is, given its parents | 3 |
| Conditioning | Looking only at the cases where a variable has a certain value | 3 |
| Conditional independence | When two things tell you nothing about each other once a third is known | 3 |
| Junction | Three variables joined by two arrows: a chain, a fork or a collider | 3 |
| Chain | A → B → C, a cause working through a middle step | 3 |
| Fork | A ← B → C, a common cause | 3 |
| Collider | A → B ← C, a common effect | 3 |
| Mediator | The middle step through which a cause works | 3, 9 |
| Screening off | When knowing the middle step makes the earlier one uninformative | 3 |
| Collider bias; explain-away effect | A false link made by looking only at cases that share a common effect | 3, 6 |
| d-separation | The rule for reading off a diagram which variables should be independent | 3, 7 |
| Confounder; confounding | A common cause of treatment and outcome, and the distortion it brings | 1, 4 |
| Deconfounder | A variable that removes confounding when you adjust for it | 4 |
| Controlling for; adjusting for | Comparing within groups that share a value of a variable, then averaging | 4 |
| Control group | A similar group that does not get the treatment | 4 |
| Prospective; retrospective | Choosing groups in advance and following them, or starting from the result and looking back | 4, 5 |
| Latin square | A grid that gives each treatment to each type of plot once | 4 |
| Randomized controlled trial | An experiment in which chance decides who gets the treatment | 4 |
| Double-blind | Neither patients nor researchers know who got the treatment | 4 |
| Provisional causality | A causal conclusion that holds if the stated assumptions do | 4 |
| Exchangeability | Two groups would have had the same results if their treatments had been swapped | 4 |
| Back-door path; back-door criterion | A path that starts with an arrow into the cause, and the rule to block all of them | 4, 7 |
| Descendant | A variable further down the arrows; controlling for it partly controls for its ancestor | 4 |
| M-bias | Bias created by controlling for a collider that comes before the treatment | 4 |
| Case-control study | Comparing people who have a disease with people who don't, and looking back | 5 |
| Recall bias; selection bias | Distortion from what people remember, and from who gets studied | 5, 10 |
| Dose-response effect | More of the cause brings more of the effect | 5 |
| Constitutional hypothesis | The idea that smokers' genes or temperament cause both the smoking and the cancer | 5 |
| Cornfield's inequality | To explain a ninefold risk, a hidden factor must be at least nine times as common among the exposed | 5 |
| Sensitivity analysis | Asking how strong an unmeasured factor would have to be to change the conclusion | 5 |
| Hill's criteria | Nine viewpoints for judging whether a link is causal | 5 |
| Organized denialism | A deliberate campaign to cast doubt on a scientific finding | 5 |
| Birth-weight paradox | Small babies of smokers survive better than other small babies, because of a collider | 5 |
| Berkson's paradox | Unrelated diseases look related among hospital patients | 6 |
| Causeless correlation | A link that comes only from how the cases were selected | 6 |
| Common cause principle | Reichenbach's claim that every correlation comes from causation; colliders break it | 6 |
| Simpson's reversal; Simpson's paradox | A trend in every group that reverses in the total, and the clash with causal intuition it causes | 6 |
| Sure-thing principle | If you would act whether or not C happens, act now, provided your act doesn't change C | 6 |
| Lord's paradox | Two sound analyses of weight gain disagree until you draw the diagram | 6 |
| Adjustment formula | The weighted average that carries out back-door adjustment | 7 |
| Curse of dimensionality | With many variables, most groups are too small to compare | 7 |
| Regression coefficient | A trend in data, causal only if a diagram supports it | 7 |
| Front-door adjustment | Finding an effect through a mediator that the confounder doesn't touch | 7 |
| Shielded mediator | A middle step that the hidden confounder does not affect | 7 |
| do-calculus | Three rules that turn questions about doing into questions about seeing, whenever that is possible | 7 |
| Completeness | The proof that the three rules are enough | 7 |
| Transportability | Whether and how a result from one setting can be used in another | 7, 10 |
| Instrumental variable | Something unconfounded that affects the outcome only through the cause you care about | 7 |
| Noncompliance | When people in a trial don't take the treatment they were assigned | 7 |
| Monotonicity | The assumption that the instrument or treatment never works in the opposite direction | 7, 8 |
| Local Average Treatment Effect | The effect among those who take a treatment only if they are assigned it | 7 |
| Mendelian randomization | Using genes, dealt out at random, as instruments | 7 |
| Regularity definition | Hume's first account of cause: A is always followed by B | Introduction, 8 |
| Potential outcome | What a person's outcome would be under a given treatment | 8 |
| Fundamental problem of causal inference | We never see more than one potential outcome for the same person | 8 |
| Matching | Comparing people who are alike in everything but the treatment | 8 |
| Structural causal model (SCM) | A diagram with a function for each variable and a term for what is unseen | 8 |
| Response function | The rule that says how a variable responds to its causes | 8 |
| First law of causal inference | A potential outcome is what the model gives after you delete the arrows into X | 8 |
| SUTVA; consistency; ignorability | The three assumptions of the potential outcomes approach | 8 |
| But-for (necessary) cause | It would not have happened without this | 8 |
| Sufficient cause | This is enough to bring it about | 8 |
| PN and PS | The probabilities of necessity and of sufficiency | 8 |
| Proximate cause | The legal idea that blame should reach only foreseeable results | 8 |
| Fraction of attributable risk (FAR) | The share of the risk of an event that is due to a cause | 8 |
| Effect of treatment on the treated (ETT) | How much those who were treated gained by it | 8 |
| Direct and indirect effects | The parts of an effect that bypass and pass through a mediator | 9 |
| Mediation Fallacy | Conditioning on a mediator when you should hold it constant | 9 |
| Bias and discrimination | A pattern of association, and a causal influence on a decision | 9 |
| Controlled and natural direct effects | The effect with the mediator fixed at one value for all, or left at each person's natural value | 9 |
| Natural indirect effect | The effect of moving only the mediator to where the treatment would have put it | 9 |
| Linear Wonderland | A world of straight lines, where effects simply add and multiply | 9 |
| Interaction (moderation) | When one cause changes the effect of another | 9 |
| Mediation Formula | Pearl's recipe for natural direct and indirect effects | 9 |
| Deep learning | Many-layered networks that fit functions to data, on rung one in Pearl's view | 1, 10 |
| Strong AI | A machine with humanlike intelligence, able to reflect on its own actions | Introduction, 10 |
| Compatibilist | Someone who thinks that free will and determinism don't really conflict | 10 |
| Agency | Having and reasoning about one's own intentions | 10 |

# The whole book on one page

- **Preface.** Causality has gone from a mystery to mathematics, and Pearl wants everyone to share it.
- **Introduction.** Science banned causal language and so could not ask its own questions. Diagrams say what we know, the do-operator says what we want to know, and data come last. You are smarter than your data.
- **1. The Ladder of Causation.** Seeing, doing and imagining are three different abilities. To model an action, erase the arrows into it. No amount of seeing adds up to doing.
- **2. From Buccaneers to Guinea Pigs.** Galton looked for causes and found correlation, Pearson made it a creed, and Sewall Wright drew the first path diagram and was ignored for forty years.
- **3. From Evidence to Causes.** Bayes's rule reasons back from evidence to cause, and Bayesian networks do it at scale. Chains, forks and colliders are the building blocks, but probability cannot tell which way the arrows point.
- **4. Confounding and Deconfounding.** Confounding is whatever makes seeing differ from doing. Randomizing removes it. So does blocking every back-door path, but controlling for the wrong thing makes matters worse.
- **5. The Smoke-Filled Debate.** Smoking was shown to cause cancer without a trial and against organized denial. A hidden gene would have had to be impossibly strong. Colliders explain why smoking seemed to help small babies.
- **6. Paradoxes Galore!** How you got the information matters as much as the information. The same table can call for splitting or combining, and only the causal story tells you which.
- **7. Beyond Adjustment.** Use the back door if you can measure the confounders, the front door if you can find a shielded mechanism, and an instrument if nature has tossed a coin. The do-calculus finds a route whenever one exists.
- **8. Counterfactuals.** Work out what is special, change one thing, predict again. This gives courts and climate scientists precise meanings for necessary and sufficient causes.
- **9. Mediation.** Knowing how a cause works tells you what to do when things change. Direct and indirect effects are defined by what would have been, and they don't simply add up.
- **10. Big Data, AI and the Big Questions.** Data need models. Machines that reflect on their own intentions could explain themselves, act morally and be good company.
