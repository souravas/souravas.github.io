---
title: Calling Bullshit
author: Carl T. Bergstrom and Jevin D. West
year: 2020
summary: How to spot and refute misleading claims dressed up in numbers, charts, algorithms and science, using logic and quick checks rather than advanced statistics.
---

# The book in brief

*Carl T. Bergstrom and Jevin D. West, Calling Bullshit: The Art of Skepticism in a Data-Driven World (2020). A chapter-by-chapter summary of the whole book, from the Preface to Chapter 11. The arrangement of the advice in "Putting it into practice" is this note's own; everything else in it is from the book, except the passages marked "Later research" and "Fact check". Those are not from the book. They were added to this note in December 2026, in Chapters 1, 2 and 4 to 11. "Later research" is evidence mostly newer than the book. "Fact check" marks a place where the book differs from its source, or leaves out evidence that disagrees. They cover the clearest cases, not every claim.*

Most of us are fairly good at noticing empty words. We are much worse with empty numbers. A percentage, a chart, a formula, an algorithm or a "study shows" makes a claim look settled, and many people feel they have no right to question it. Bergstrom, a biologist, and West, a data scientist, say that this is exactly what the people producing such claims rely on. Their book is about this newer kind of bullshit, and it grew out of a course that they teach at the University of Washington.

Their central argument is encouraging. You seldom need to understand the statistics or the software, because the trouble is usually somewhere simpler. Think of any complicated method as a **black box**: data go in, results come out. If the data were badly chosen, or if the results don't support the story being told, the details in between don't matter. And you can check both ends with ordinary logic, a rough sense of size and a search engine.

The first three chapters say what bullshit is and why there is so much of it: it is far cheaper to make than to refute, and the internet pays for attention and not for truth. Chapters 4 to 7 take the main ways of being misled one at a time: mistaking a link for a cause, numbers without a fair comparison, samples that aren't typical, and charts that push you. Chapters 8 and 9 turn to the two places people trust most, artificial intelligence and science, and explain both how they go wrong and why science still deserves its reputation. The last two chapters give the working tools, six habits for spotting bullshit and six techniques for refuting it, along with some advice on doing it without becoming unbearable.

The authors work mostly by example, using dozens of real cases: a "criminal face" detector that detected smiles, rappers who seemed to die at thirty, a graph of gun deaths printed upside down, a dead salmon that appeared to respond to photographs. They draw on research by others (Frankfurt on bullshit, Tufte on graphics, Ioannidis on unreliable findings) and on their own fields. The cases are mostly American. They take care not to pick a political side.

After reading it you should have a short set of questions for any claim that comes with a number, a chart or a study, an idea of which ones deserve your effort, and a way of saying "that isn't right" that has some chance of being heard.

## The big ideas

- **Look at the ends, not the middle.** You can judge most technical claims by what went into the black box and what came out (Chapter 3).
- **Refuting takes ten times the effort of producing.** That is why it is everywhere, and why not spreading it matters more than arguing with it (Chapter 1).
- **Bullshit is indifferent to truth.** It wants to impress or overwhelm you, and it uses detail, jargon and numbers to block questions (Chapter 3).
- **Sharing is often signalling.** People pass on stories to show who they are, and the platforms reward whatever holds attention (Chapter 2).
- **A link is not a cause.** It could run the other way, come from a common cause, or be luck. Advice needs causal evidence (Chapter 4).
- **A number needs a fair comparison.** Ask for the base rate, the total, the rate and the denominator (Chapter 5).
- **A measure that becomes a target stops measuring.** People change what they do to improve the number (Chapter 5).
- **What you see depends on where you look.** Ask how the sample was chosen and who is missing (Chapter 6).
- **Read the axes before the shape.** The designer of a chart decides what you feel at first glance (Chapter 7).
- **An algorithm is only as good as its data.** It learns shortcuts and prejudices as readily as facts (Chapter 8).
- **One study settles nothing.** A p-value doesn't tell you the chance that a claim is true, and journals show you a biased selection (Chapter 9).
- **If it seems too good or too bad to be true, it probably is.** Dig to the source, and check most carefully what you want to believe (Chapters 6 and 10).
- **Assume a mistake before malice.** It keeps you fair, and it saves you when you are the one who is wrong (Chapters 7 and 11).
- **Calling bullshit is an act.** Do it when it matters and you are certain, and aim at the idea and not the person (Chapter 11).

## How the book is organised

| Section | What it answers |
|---|---|
| Preface | What is this kind of bullshit, and who can learn to see through it? |
| 1. Bullshit Everywhere | Where does it come from, and why is there so much? |
| 2. Medium, Message, and Misinformation | Why did the internet make it worse? |
| 3. The Nature of Bullshit | What exactly is it, and how can you judge a method you don't understand? |
| 4. Causality | When does a link show a cause? |
| 5. Numbers and Nonsense | How can a true number mislead? |
| 6. Selection Bias | What if the people studied aren't typical? |
| 7. Data Visualization | How do charts deceive the eye? |
| 8. Calling Bullshit on Big Data | How much of the claims about AI should you believe? |
| 9. The Susceptibility of Science | Why do scientific results fail, and why trust science anyway? |
| 10. Spotting Bullshit | Which habits protect you? |
| 11. Refuting Bullshit | How do you say that something is wrong, well and usefully? |
| Putting it into practice | The book's advice as a set of checks and a month's practice |
| Key terms | Every term the note defines |
| The whole book on one page | A review sheet |

# Preface

The Preface says what the book is against, why its authors care, and what they are not claiming. Its main claim is that the most effective bullshit today comes wrapped in numbers, and that ordinary logical reasoning is usually enough to see through it.

## A world full of it

Bergstrom and West open with a complaint about every quarter of public life. Politicians ignore facts, science is announced by press release, start-ups have turned puffery into an art, universities reward it over analysis, and much of administration consists of rearranging it. Advertising adds a cunning twist. Adverts wink at us, inviting us to feel clever for seeing through the usual tricks, and while we are busy feeling clever we drop our guard and fall for a second layer.

The harm comes in two kinds. Bullshit misleads us about particular things, and it wears away our ability to trust information in general.

They borrow their starting point from the philosopher Harry Frankfurt, whose essay *On Bullshit* observed that everyone knows our culture is full of the stuff, that all of us add to it, and that we nevertheless have no theory of what it is or what it is for. The authors don't try for a perfect definition at this point. The word is both a noun and a verb, and like most everyday words it resists tidy philosophy, so they begin with examples and leave the definition for Chapter 3.

## Old-school and new-school bullshit

**Old-school bullshit** is made of words: fancy rhetoric with little or nothing behind it. Their examples are a corporate mission statement so clotted with jargon that you would never guess it belongs to a temp agency, a piece of new-age mysticism, and a politician's soaring lines about destiny that avoid saying how any jobs will come back to the district. Most people think they are good at spotting this kind, and they may be right.

**New-school bullshit** borrows the language of maths, science and statistics to look rigorous. A doubtful claim is given a coat of figures, charts or technical terms. It works because many of us feel unqualified to question anything quantitative, and the people producing it count on that. The authors give four examples and, after each, the questions a reader should ask:

| The claim | What to ask |
|---|---|
| A firm's top global fund, adjusted for exchange rates, beat the market in seven of the last nine years | Adjusted how? How many of its funds did not beat the market, and by how much? Was it the same fund in all seven years, or a different one each year? |
| A cancer therapy's result fell short of statistical significance (p = 0.13), but its effect on five-year survival is "clinically important" and challenges current treatment | How can it be clinically important if it may be chance? Is five-year survival the right measure for this cancer, or do most patients die within three? Why would this challenge anything? |
| A neural network extracts the "control logic" from a multiplex network of the metabolome, transcriptome and proteome | What do those words mean? Why do connections between these things matter, and how were they measured? How do we know any such logic exists, or that this method could find it? |
| 34% of second graders with behaviour problems admit to having sniffed marker pens in the past year | Does it matter? If so, is the sniffing a cause or a result? And what is the figure for the children without behaviour problems? It could be higher. |

None of these questions needs a degree. That is the point of the book.

## You do not need to be a statistician

The book grew out of a course, also called "Calling Bullshit", that the authors teach at the University of Washington. Bergstrom is an evolutionary biologist who studies how epidemics and information spread, and West is a data scientist who studies science itself and misinformation. Their promise is that you need neither professional training nor large data sets nor weeks of work. Basic logic, topped up with what a search engine can tell you, is often enough.

## Why it matters, and why they stay out of politics

Their motive is civic. They think that being able to detect bullshit is necessary for liberal democracy to survive, since democracy has always depended on voters who think critically, and now those voters face fake news and foreign propaganda spread through social media. They cite Mark Galeotti, who argued in the *New York Times* in December 2016 that instead of chasing every leak, the US government should teach the public how to tell when it is being manipulated, from checking articles to knowing how pictures lie.

They insist this is not a left or right matter, because both sides are skilled at misinformation. They also warn that the book is no platform for attacking things they happen to dislike. The examples were picked because they teach something. They are rarely the worst cases the authors know, or the ones that make them angriest.

## What science teaching leaves out

More than a century ago the philosopher John Alexander Smith told new students at Oxford that nothing they learned would be of any use to them later, except that hard work might teach them to tell when someone is talking rot, and that this was the main purpose of education.

By that standard, the authors say, teaching in science, technology, engineering and medicine has fallen short. It is good at mechanics: manipulating matrices, running genome scans, writing machine-learning code. But humanities students are made to set ideas against each other, while science students rarely get a paradox to resolve, conflicting evidence to weigh or a false claim to take apart. So graduates can challenge a verbal argument and yet go strangely quiet when faced with a number. Schools have the same gap, and the cure is to bring the questioning style of the humanities into science lessons.

## A note about science

Many of the examples come from science and medicine. That is the authors' own field, science runs on exactly the sort of quantitative argument they want to examine, and it is not as free from bullshit as one might hope. They want no misunderstanding, though: nothing in the book is meant to undermine science as a way of understanding the physical world. For all its biases and problems, science works. It is why aeroplanes fly, organs can be transplanted and diseases have been wiped out.

## In practice

- When a claim comes with numbers, treat the numbers as part of what you should question, not as a reason to stop.
- For any statistic about a group, ask at once what the figure is for everybody else.
- When a firm boasts about its best product, ask how many others it has and how those did.
- If you can't say in plain words what a technical claim means, ask what it means before asking whether it is true.
- Be as hard on claims from your own side as on claims from the other. Everyone is a source of this, you included.

# 1. Bullshit Everywhere

Where does bullshit come from, and why is there so much of it? The chapter's answer is that it grows out of something very old, animal deception, made far more powerful by two human gifts: imagining what others think, and language. It is then everywhere for a simple economic reason. It is much cheaper to make and faster to spread than it is to clean up.

## Deception before humans: the mantis shrimp

Complaints about bullshit are ancient. In Plato's *Euthydemus* the Sophists are accused of caring about winning arguments and not about what is true. But deception itself is hundreds of millions of years older than any philosopher.

The mantis shrimp is a small reef animal that eats snails by punching through their shells. Its spring-loaded claws move at about 50 miles an hour, hard enough to create bubbles that collapse with a bang and a flash, and sometimes hard enough to break aquarium glass. It hides from predators in holes in the reef, and good holes are scarce, so there are fights. When an intruder arrives, a small resident usually flees and a big one waves its claws. That is an honest threat.

But every so often a mantis shrimp must shed its shell. For two or three days it is soft, cannot punch, and is easy prey. Fleeing would be deadly. So during the moult, mantis shrimp of any size put on the threat display. The threat is empty, but intruders know how hard a healthy one hits and seldom call the bluff.

This is bluffing, but not very sophisticated bullshit, because the animal does not think it up. It is an evolved reflex.

## What ravens know about other minds

To do better than a reflex you need a **theory of mind**: the ability to put yourself in someone else's place, and to think about what they know and what impression you will make on them. This is rare. Humans have it, chimpanzees and gorillas may, and other monkeys and apes seem not to. One very different family may have it too: the corvids (ravens, crows and jays), which make tools, solve puzzles, plan ahead, recognise human faces, and hold grudges that they pass on to one another.

Corvids store food for later, and a bird that sees another hide food will often steal it. So ravens hide their food fast or out of sight when they are watched. They also **fake-cache**: they pretend to bury a morsel while keeping it in the beak, and hide it properly later. Whether this counts as bullshitting depends on whether the raven is thinking about the watcher's mind or just following a rule such as "hide food only when nobody is near".

An ingenious experiment suggests that they do think about it.

- A raven was given food to hide while another watched from the next room through a window. It hid the food hastily and did not go back to it. With a screen over the window it took its time and returned to adjust its store.
- The experimenters then made a peephole in the screen, and let the ravens learn for themselves that you could spy through it.
- Then they took the second raven away and left the peephole open. A bird following a simple rule ("if I can see another raven, act as if watched") would ignore an empty peephole. The ravens behaved as if they were being watched.

They seemed to reason from their own experience of spying that some unseen bird might be looking. The authors compare it to what we do online: we see nobody, but we shape our words for an audience that we hope and expect is there.

## Why language makes it worse

Humans have a theory of mind and, on top of it, a language that can combine words in endless ways. Together these let us say almost anything and predict its effect on the listener. That makes us brilliant at cooperating and equally good at manipulating.

The authors put it as a matter of **handles**. By paying attention to a communicator, you give them a handle by which to move you. An animal with a few calls has only a few handles. Capuchin monkeys warn each other with alarm calls, and low-ranking ones sometimes give a false alarm to scare their superiors away from food. But that is about the limit of it: a monkey can make you run, and it can't persuade you to send $10,000 to a mining tycoon's widow.

So there are three parts to the answer so far. Everyone, from crustacean to colleague, is trying to sell you something. Humans can work out which kinds of bullshit will succeed. And our language lets us make an unlimited variety of it.

## Paltering and implicature

We punish liars. A person caught in a serious lie may lose friends, face a lawsuit, or be gossiped about, which can be worst of all. So it is often better to mislead without lying. **Paltering** means leading someone to a false conclusion by saying things that are technically true. The famous case is Bill Clinton telling Jim Lehrer that there "is" no sexual relationship with Monica Lewinsky, and defending himself later on the ground that he had used the present tense. Paltering gives you deniability, and most people judge it less harshly than lying.

It is possible because much of what we communicate is not in the literal words. The study of implied meaning is called pragmatics, and the philosopher H. P. Grice gave us the word **implicature** for what a sentence is being used to mean, as distinct from what it says. Usually this is just efficient. If you ask where to get coffee and I say there is a diner down the block, you gather that it is open and sells coffee. But the same gap can be abused:

- To say that John doesn't shoot up when he is working implies that he does at other times. If he took you to court he could not win, because the sentence is true.
- "Not the most responsible father I know" is true of any father but the very best one, and suggests a terrible one.
- "He'll pay his debts if you prod him" is true of someone who always pays without being asked.
- "I got a college scholarship and played football" may refer to an academic scholarship and Sunday games in the park.

## Weasel words

**Weasel wording** uses the same gap to avoid responsibility. If toothpaste cuts plaque "by up to" 50%, the claim can only be false if the toothpaste works too well. A politician who says that "people are saying" a rival has links to organised crime is safe from a slander suit. A manager who says that mistakes were made has apologised without blaming anybody.

It can be darker than that. In 2019 NBC News reported that many global manufacturers were probably using mica dug and processed by children in Madagascar, some as young as four, where families worked in the sun and slept outside for forty cents a day. Fiat Chrysler's response spoke of collaborative action with stakeholders along the value chain. The passive, abstract language hides who is suffering and who is responsible.

## Talking about the world, talking about ourselves

Some bullshitters are trying to lead you away from the truth. Others simply don't care about it. Animal signals help explain the second kind. Nearly all of them are **self-regarding signals**: "I'm hungry", "I'm poisonous", "I'm one of you". **Other-regarding signals**, about the world outside the signaller, are rare, with alarm calls the main exception. Human language is unusual because it can refer to anything at all.

Yet when we seem to be talking about the world we are often talking about ourselves. The travel story you tell at a party is there to show that you are adventurous, or sensitive, or funny. Its truth doesn't matter to that purpose, only whether it is interesting. This drives a lot of what goes viral, too: funny remarks by children, awful first dates, pets in trouble. They may be true or not, and most people reading them don't mind either way.

## Brandolini's principle

That explains why people can produce bullshit. Why isn't it quickly swept away by the truth?

The authors call **Brandolini's principle** perhaps the most important in the field. In 2014 the Italian software engineer Alberto Brandolini observed that it takes about ten times as much energy to refute bullshit as to produce it. The Italian blogger Uriel Fanelli had said something similar a few years earlier: an idiot can create more than you could ever hope to refute. So a man like Alex Jones, spreading his stories about Sandy Hook and Pizzagate, need not be an evil genius. An evil idiot, or merely a misguided one, would do.

## The case of vaccines and autism

The most harmful example in medicine is the belief that vaccines cause autism.

It goes back to a 1998 paper in *The Lancet* by the British doctor Andrew Wakefield and colleagues, which raised the possibility that the measles, mumps and rubella (MMR) vaccine was linked to a syndrome of autism and bowel disease. Its flaws were severe:

- It covered only twelve children, far too few to say anything about something rare.
- The journalist Brian Deer later found that many of the case histories did not match the medical records or the parents' accounts. Three of the twelve did not have regressive autism at all, the timing of symptoms was misreported in several cases, and five children described as previously normal had shown earlier problems.
- Wakefield was being paid by a lawyer preparing a case against a vaccine maker, over £400,000 in the course of a decade. He had also applied for patents on a diagnostic test and a "safer" measles vaccine, whose value depended on his theory. He told neither the journal nor, reportedly, his co-authors.

In 2004 ten of the co-authors withdrew the paper's interpretation. In 2010 *The Lancet* retracted it and the General Medical Council found Wakefield guilty of serious professional misconduct, and he lost his licence to practise in the UK. In 2011 the editor of the *British Medical Journal* called the study a fraud.

The authors then make a careful logical point. None of this proves that the claim itself is false. A bad, even fraudulent, study can in principle reach a true conclusion. What shows that vaccines don't cause autism is the mass of good research that followed: a *Lancet* study of 498 autistic children a year later, studies of more than half a million children in Finland and in Denmark, the experience of Japan (which stopped using the combined vaccine in 1993 and saw no fall in autism), and a meta-analysis covering 1.3 million children. Nor was it wrong to ask the question in the first place. What was wrong was doing the study irresponsibly and then, when it was refuted, inventing a conspiracy. Wakefield went on to direct a film, *Vaxxed*, that accused the US Centers for Disease Control of a cover-up.

The consequences are real. Vaccination rates recovered from their low but stayed below those of the early 1990s. Europe had a record 41,000 measles cases in the first six months of 2018, the United States now has big outbreaks each year, and mumps and whooping cough are returning. Some parents spread vaccinations out over a longer period, which has no scientific support and leaves children exposed for longer. Children with weak immune systems, who often can't be vaccinated, depend on everybody else being protected.

> **Later research.** The evidence still points the same way, and the consequences have got worse. A [2019 Danish study](https://pubmed.ncbi.nlm.nih.gov/30831578/) of 657,461 children found no more autism among those given the MMR vaccine than among the rest. Europe had [127,350 measles cases in 2024](https://www.who.int/europe/news/item/13-03-2025-european-region-reports-highest-number-of-measles-cases-in-more-than-25-years---unicef--who-europe), the most since 1997. The US had 2,289 in 2025 and [9,210 by mid-December 2026](https://www.cdc.gov/measles/data-research/index.html), and lost its measles elimination status that year. In November 2025 the US health agency changed [its own page](https://www.cdc.gov/vaccine-safety/about/autism.html) to say that "vaccines do not cause autism" is not an evidence-based claim, though the page also reports that major reviews found strong evidence of no link for MMR. The American Academy of Pediatrics [says plainly](https://www.cidrap.umn.edu/childhood-vaccines/after-unprecedented-autism-vaccine-messaging-change-scientists-advocates-say-cdc) that there is no link.

Why does this belief survive when so many others fade? It has several features that make a falsehood stick:

- It is about something that terrifies parents and whose cause is unknown.
- The story is simple and gripping, like an urban legend: a needle, a foreign substance, and a healthy child who suddenly changes.
- It touches deep fears about contamination and the safety of children.
- It satisfies our wish for explanations, and our habit of seeing a cause when one event follows another.
- It offers a way to protect yourself.

## Falsehood flies

Bullshit is also quicker to spread. Jonathan Swift wrote in 1710 that falsehood flies while truth limps after it. The authors prefer the version by Cordell Hull, Roosevelt's secretary of state, in which a lie gallops halfway round the world while the truth is still pulling up its breeches.

Put together, the sayings of Brandolini, Fanelli and Swift claim that bullshit takes less work to make than to clean up, takes less intelligence to make, and spreads faster than the correction. But, the authors warn, these are only sayings. They sound right, and that is no evidence. So they look for some.

- **The Boston Marathon girl.** After the bombing in 2013 a story spread on Twitter that an eight-year-old who had survived the Sandy Hook school shooting had been killed while running the marathon for her dead classmates, with a photo of her wearing bib 1035. Sceptics noticed that children aren't allowed in the race, and that her bib came from another event, a 5K. Snopes and other fact-checkers debunked it quickly, and more than 2,000 tweets tried to correct it. More than 92,000 people shared the false version.
- **Facebook rumours.** Researchers at Facebook followed rumours that Snopes had investigated. False ones travelled further than true ones, even after being debunked. People whose posts were corrected were more likely to delete them, but rarely soon enough to stop the spread.
- **Conspiracy theories.** Other research found that posts about conspiracy theories reach far more people than posts on other subjects.

> **Later research.** Bigger studies agree, with a twist. Among [126,000 news stories on Twitter](https://pubmed.ncbi.nlm.nih.gov/29590045/) from 2006 to 2017, false ones went further and faster than true ones in every subject. A [2021 reanalysis](https://pubmed.ncbi.nlm.nih.gov/34750252/) found that almost all of the difference comes down to size: false stories catch on with more people, but a true and a false story that reach the same number spread in much the same way.

So the old intuition holds. And truth-tellers have a further handicap, the subject of the next chapter: the way we get information has changed completely in seventy-five years.

## In practice

- Listen for the gap between what a sentence says and what it makes you think. If the two differ, ask the speaker directly about the second.
- Treat "up to", "people are saying", "linked to" and "mistakes were made" as warning signs, and ask who, how much and by whom.
- When someone tells you a striking story, ask whether they are describing the world or presenting themselves.
- Don't confuse a flawed argument with a false conclusion. To show that a claim is false you need good evidence about the claim itself.
- Prevention beats cleaning up. Refuting takes ten times the effort, so the most useful thing you can do is not to pass on something you have not checked.
- Be most careful during a crisis, when attention, emotion and rumours all peak together.

# 2. Medium, Message, and Misinformation

Why did a machine that can check any fact, carried in half the world's pockets, not put an end to bullshit? The chapter argues that the internet made the problem worse, because it changed what gets produced, how it is shared and how we find it. Fluff beats substance, news has split along party lines, and false stories, whether careless or deliberate, travel through people we trust.

## The printing press, and the fear of cheap words

Every revolution in information has had its critics. In 1474 the scribe Filippo de Strata attacked the printing press, which in his view sold cheap, corrupting entertainment while true writers starved. When a book had to be copied by hand, the cost acted as a filter, and only important texts were worth copying. Printing removed the filter. (He may also have been worried about his job.) Later the scholars Conrad Gessner and Adrien Baillet feared that so many books would bury readers and stop scholarship altogether.

On the whole they were wrong. Printing, and then public libraries, opened the written word to everybody and did far more good than harm. But de Strata was right about one thing: when the cost of sharing information falls sharply, both the kind of information and the way people deal with it will change.

In 1969 Neil Postman made a similar complaint about television and the popular press, saying that new media give an audience to people with little of value to say. His deeper point was that trivial entertainment distracts people from what matters, and distraction can itself be a form of disinformation.

## What the internet changed about publishing

Until the 1980s publishing took a lot of money. Now anybody can put out a professional-looking page and send it round the world for nothing. The authors see two sides to this.

- **The good side** is that new voices are heard, including those of marginalised groups who could never have paid to publish, and there is a community for every obscure interest.
- **The bad side** is that an amateur can reach as many people as a professional journalist, without the training or the incentive to be accurate. We have more information, and it is less reliable.

The voices in our homes have changed as well. They used to belong to a few familiar broadcasters and columnists. Now they include strangers, often anonymous, whom our friends have passed on to us, and some of those strangers are paid agents or programs. There is also far too much of it. When news came in a trickle we could sort it. Faced with a flood, nobody can.

## Clicks, headlines and fluff

Newspapers used to live on subscriptions (and on advertising that grew with the number of subscribers). A subscription is a long relationship, so accuracy and relevance paid. Online news lives on **clicks**. A page needs to make you click now, and it doesn't need you to trust it next year. Sparkle is worth more than quality. The authors admit that publishers make fluff because we choose it, in the same way that we choose junk food.

Headlines show the change best. They matter because many people read nothing else. A satirical site once ran the headline that 70% of Facebook users comment on science stories after reading only the headline. The article underneath was mostly filler text, and it was shared tens of thousands of times.

Inside one newspaper the stories don't compete with each other. In a social media feed, headlines from rival outlets sit side by side, and an arms race follows. Steve Rayson studied 100 million articles from 2017 to see which headline phrases were shared most. The winners promise a feeling instead of giving a fact:

| Phrase in the headline | Average Facebook engagements |
|---|---|
| "will make you" | 8,961 |
| "this is why" | 4,099 |
| "can we guess" | 3,199 |
| "only X in" | 2,398 |
| "the reason is" | 1,610 |
| "are freaking out" | 1,560 |
| "make you cry" | 1,287 |
| "give you goosebumps" | 1,278 |
| "melt your heart" | 1,233 |

Old headlines gave you the essence of the story: Kennedy shot, men on the moon, the Berlin Wall open. If advertising depends on clicks, a headline that tells you everything is a failure, so headlines now bend over backwards not to say what happened. These **forward-reference headlines** are common in respectable outlets too, such as a *Washington Post* one saying that a fifth of "this occupation" has a drinking problem. (Lawyers.) Other headlines report how the internet reacted, so that what we say becomes more interesting than what took place.

All this does more than lower the tone. It opens the door to bullshit, because the plain truth cannot compete in such a market.

## Partisanship and echo chambers

Cable television let people choose channels that agreed with them. In the US the Fairness Doctrine had required balanced coverage of controversial subjects, until it was dropped in 1987 under Ronald Reagan. A chart in the book, based on analysis of transcripts, shows Fox News, CNN and MSNBC close together around 2000. By 2012 Fox had moved a long way to the right and MSNBC a long way to the left, while CNN stayed a little left of centre.

Online the divide is wider. **Hyperpartisan news** (the authors name Breitbart and The Other 98%) may start from facts but is filtered through ideology so strongly that it often contains falsehoods. It is produced because it pays: partisan stories are shared more, and clicked on more once shared.

## Sharing as a signal

Judith Donath of MIT points out that people who seem to be discussing other things are often talking about themselves. If I share an absurd story about aircraft trails being sprayed to lower young men's testosterone, I may not care whether you believe it. I am showing which side I am on. The absurdity even helps. A sober story about a tax investigation of Donald Trump says little about my politics. A ridiculous one, that he sold the Washington Monument to a Russian oligarch, shows that I hate him enough to believe anything.

Communication theory has long known this. We think of communication as moving information from a sender to a receiver, but the Latin root means "to make common". It builds and celebrates a shared way of seeing the world, as a religious service does. Posting is like calling "Marco!" in a swimming pool and hearing a chorus of "Polo!" New information comes second and the bond comes first.

The danger is that a national conversation breaks into pieces, and people adopt **tribal epistemologies**, in which what counts as true depends on who is speaking and whether it suits the group.

## Algorithms that do not care

Platforms choose what you see with algorithms built to keep you there, not to inform you. They give you more of what they think you want and fewer opposing views, on the basis of your likes, friends, place and politics, and you can't see how. We are also all experimental subjects. Sites constantly test headlines, pictures and buttons, and platforms let advertisers, including political ones, aim messages at particular people, not always labelled as advertising.

> **Later research.** Trials give a mixed picture of what feeds do to opinions. During the 2020 US election, giving Facebook and Instagram users a feed in simple time order changed what they saw and cut their time there, but [did not measurably change](https://pubmed.ncbi.nlm.nih.gov/37498999/) their political attitudes or how polarised they were over three months. On X, a [2023 experiment](https://pubmed.ncbi.nlm.nih.gov/41708846/) found that switching people to the algorithmic feed for seven weeks moved some of their views, on policy and on current events, in a conservative direction. It did not change their party or how hostile they felt to the other side.

YouTube, the authors say, learned that one way to hold viewers is to recommend steadily more extreme videos, so that left-leaning viewers are led to far-left conspiracy theories and right-leaning ones to white supremacists and Holocaust deniers. While West and his six-year-old son watched live video of a round Earth from the space station, the sidebar offered videos claiming that it is flat.

> **Later research.** Studies of real viewers have mostly not found this. One that followed [more than 300,000 Americans](https://pubmed.ncbi.nlm.nih.gov/34341121/) from 2016 to 2019 found no evidence that recommendations were systematically leading people to far-right videos. In a [2020 study of 1,181 people](https://pubmed.ncbi.nlm.nih.gov/37647396/), extremist channels were watched mainly by a small group who already held resentful views and often subscribed to them. YouTube changed its system in 2019, which may be part of the reason.

The technologist Jeff Hammerbacher complained in 2011 that the best minds of his generation were working on how to make people click on adverts. The authors add that those minds are now wasting ours too. By their definition the algorithms are themselves bullshitters. They have no interest in whether a message is true, only in whether it holds our attention.

## Misinformation and disinformation

- **Misinformation** is false but not designed to deceive. Social media rewards whoever is first with a story, so checking gets dropped.
- **Disinformation** is falsehood spread on purpose.

A 2018 study put the share of false stories at about 2.6% of US news articles. That sounds small, but if every American read one article a day, nearly eight million a day would be reading a false one.

> **Later research.** Most people meet far less of it than this suggests. A [2020 study](https://pubmed.ncbi.nlm.nih.gov/32284969/) of what Americans watch and read on phones, computers and television put fake news at 0.15% of the total. In 2016 it was [read mostly by a small group](https://pubmed.ncbi.nlm.nih.gov/32123342/) with strong political preferences. The share of adults who visited any untrustworthy site also [fell, from 44% in 2016 to 26% in 2020](https://pubmed.ncbi.nlm.nih.gov/37055575/).

Some of it is only silly, such as the satirical story that Taylor Swift was going out with Senator Joseph McCarthy, who died long before she was born. Some of it kills. In early 2018 fake videos of child kidnappings spread on WhatsApp in India, where nearly half a billion people had come online for the first time within a decade. In Tamil Nadu a family visiting a temple stopped to ask the way, was taken for kidnappers, and was dragged out and beaten; one died and the others were permanently disfigured. Mobs attacked dozens of other innocent people. The police could not catch up with the rumour, some areas shut down the internet, and WhatsApp cut the number of times a message could be forwarded from 250 to five. Still the attacks went on.

New users are not the only ones fooled. In December 2016 a site called AWD News reported that Israel's defence minister had threatened Pakistan with a nuclear attack. There were clues: a grammatical mistake in the headline, the wrong name for the minister, and absurd stories alongside it. Pakistan's own defence minister, Khawaja Muhammad Asif, believed it, and replied on Twitter with a reminder that Pakistan is a nuclear power as well.

## Propaganda, and the firehose

Social media carries propaganda better than leaflets ever did, because it comes through people we trust. A poster in the street makes me sceptical. The same story forwarded by an uncle does not. Whoever shares it is lending it their own reputation.

In 2017 Facebook admitted that 126 million American users had been exposed to Russian propaganda in two years. Over 130,000 messages took both sides of heated subjects such as race, guns, borders, welfare and abortion. The aim was to amplify the loudest voices on each side and drown out the reasonable ones, until the sides stopped talking, trust wore away and people began to doubt democracy itself.

> **Later research.** Being exposed is not the same as being persuaded. A [study of Twitter users](https://pubmed.ncbi.nlm.nih.gov/36624094/) in the 2016 election found that 1% of them accounted for 70% of all exposure to the Russian accounts, and that they were mostly strong Republicans. It found no meaningful link between exposure and changes in attitudes, polarisation or voting. It covered Twitter and not Facebook.

Much modern propaganda does not try to convince you of anything in particular. The **firehose strategy** sends out huge volumes of stories, on many channels, that contradict one another. The purpose is to leave people confused and despairing of ever finding the truth. Garry Kasparov, the chess champion, described the goal as exhausting your critical thinking. Authoritarian governments used to fear social media. Those of China, Iran and Russia have since learned to use it to watch public opinion, follow dissent and quietly steer it.

Yet most fake news is made for **money**. In the 2016 US election, people in Macedonia, many of them teenagers, ran at least 140 fake news sites. Some earned over $5,000 a month in a country where the average monthly wage was $371, and they didn't care who won. The most shared fake story of the election, that Pope Francis had endorsed Trump, came from them and had nearly a million engagements on Facebook, against 370,000 for the top *New York Times* story of the period. The Pope compared a taste for scandal to the love of excrement. As the authors put it, if the Pope says that about your diet, reconsider your life.

## Counterfeit people

Governments have always fought forged money, because enough of it destroys trust in a currency. It has even been used as a weapon of war. Now they face **counterfeit people**. Researchers estimate that about half of internet traffic comes from **bots**, programs imitating humans. In 2018 Facebook had over two billion real users and deleted nearly three billion fake accounts. Click farms use walls of phones to sell views.

This threatens democracy directly, because representatives can't hear real voices among fake ones. In 2017 the US Federal Communications Commission asked the public about ending "net neutrality", the rule that internet providers must treat all traffic alike. It received 21.7 million comments. More than half came from throwaway or repeated email addresses. Half a million similar comments arrived in the same second. One bot sent over a million versions of a single message by swapping synonyms. The New York attorney general estimated that nearly ten million used stolen identities. The great majority of comments favoured ending the rule, although public opinion probably ran strongly the other way.

> **Later research.** The forgery was bigger than anyone knew, and it came from both sides. In 2021 the [New York attorney general](https://ag.ny.gov/press-release/2021/attorney-general-james-issues-report-detailing-millions-fake-comments-revealing) reported that nearly 18 million of the more than 22 million comments were fake. A campaign funded by the broadband industry, which wanted the rule gone, produced over 8.5 million. Another 9.3 million supported the rule, and most of those came from one 19-year-old student with automated software.

The most influential fakes are run by people. "Jenna Abrams", an all-American commentator with 70,000 followers, quoted by *The New York Times* and *The Washington Post*, was invented by Russia's Internet Research Agency.

## Fake faces and deepfakes

Fake accounts used to need a stolen photograph, and a reverse image search would find the original. Now an algorithm can produce a convincing photograph of someone who doesn't exist. The authors made a game to warn people about this, WhichFaceIsReal.com, which shows one real and one generated face. More than a million people have played. Beginners did little better than chance, and even after a lot of practice people were fooled one time in five.

> **Later research.** Don't count on spotting a fake by eye. In a [2022 study](https://pubmed.ncbi.nlm.nih.gov/35165187/), 315 people judged real and artificial faces and were right 48% of the time, no better than tossing a coin. Training and feedback only raised another group to 59%. People also rated the artificial faces as more trustworthy than the real ones.

The same techniques fake voices and video. In one demonstration, made as a public warning, the comedian Jordan Peele supplied the words and the facial movements for a video of Barack Obama.

The authors are not in despair. People got used to anonymity online, and to Photoshop, and they did it by learning to **triangulate**: they stopped trusting any single message or image and looked for independent witnesses and other angles. They expect the same to happen with deepfakes.

## Three defences

| Defence | What the authors think of it |
|---|---|
| **Technology**: use machine learning to detect falsehoods | Not optimistic. Companies have tried for years, extreme content is good for their business, and the same techniques help forgers to escape detection, so it becomes an arms race that the detectors will probably lose. |
| **Regulation**: laws against fake news | Worried. It collides with free speech, and whoever defines "fake" can punish critics, as some governments already do. A lighter touch could help: they favour a ban on targeted political advertising online, and more control for users over their own feeds. |
| **Education**: media literacy and critical thinking | The strongest. It solves the problem from the bottom up, and it is what the book is for. |

## In practice

- Read the article before you share it or react to it. If the headline tells you how you will feel but not what happened, you are being sold a click.
- Before sharing, ask whether you are passing on information or showing which side you are on.
- Trust the source of a story, not the friend who forwarded it.
- Look for a cluster of small signs of a fake: spelling mistakes, wrong names, absurd neighbouring stories.
- Triangulate. Look for a second, independent source before you believe anything surprising, a photo or video included.
- If a stream of conflicting stories makes you feel that nothing can be known, remember that this may be the intended effect.
- Assume that a flood of public comments, reviews or followers may include people who don't exist.

# 3. The Nature of Bullshit

What exactly is bullshit, and how is it different from a lie or a mistake? This chapter gives the authors' definition and then their most useful tool: the idea that you can judge a claim built on a complicated method without understanding the method, by looking at what went in and what came out.

## What it is not

People use the word for anything they dislike, a fair parking ticket included, or for real injustice. They use it for kind social fibs ("I loved your turnip lasagne", "your call is important to us"). They use it for lies ("no new taxes"). None of these is quite what the authors mean.

Lies are most convincing when they come with unnecessary detail, and there the subject begins. A friend turns up twenty-five minutes late because he was watching videos. When he says that the traffic was terrible, that is a lie. When he goes on about the bridge at Fifteenth, the stalled bus, the two lanes and the idiot who ran into it, that is bullshit.

## Four accounts of it

- **Harry Frankfurt** says that bullshit is what people produce when they want to impress or persuade you and don't care whether what they say is true. Think of an essay on a book the pupil never read. It need not be meant to mislead. Often a person is put on the spot, has nothing to say, and fills the space.
- **G. A. Cohen** had academic writing in mind, and says that bullshit is meaning that cannot be made clear because there is nothing clear underneath. He suggests a test: turn the sentence into its opposite. If it means just as much, or as little, it was bullshit.
- **Persuasive and evasive bullshit** are distinguished by other writers. The first tries to look more competent or authoritative than you are. The second avoids a question you would rather not answer.
- **Bruno Latour**, a sociologist of science, never wrote about bullshit as such, but he showed how writers make themselves hard to question. An author wants above all to look authoritative. Being right is one way to do that, but there are others. You can cite a crowd of allies, so that whoever doubts you must doubt them all. You can use jargon, which helps experts talk to each other and also keeps everybody else out.

What these share is a speaker who wants to persuade or impress, and who is not trying to bring you closer to the truth. Speaker and listener are no longer allies.

## The authors' definition

In their account, **bullshit** is any presentation, in words, numbers or pictures, that sets out to win people over by dazzling, swamping or cowing them, and that plainly doesn't care whether it is true, whether it hangs together, or what it really tells them.

Two things are essential. It has no loyalty to the truth, and it hides that behind some kind of rhetorical veil.

Their favourite illustration is a letter that Sigmund Freud wrote to his fiancée in 1884. He told her that he had lectured well without preparing, thanks to cocaine, on matters the audience could not have understood, and that all that counted was the impression that he understood them.

A lie turns into bullshit, in this view, at the moment the speaker starts to conceal it with rhetorical devices.

## The black box

Latour observed that scientific claims usually rest on **black boxes**: equipment, methods or accepted facts that a reader cannot get inside, because they are too expensive, too specialised, or so widely accepted that to question them is heresy. If a paper links certain genes to being easily fooled, a sceptic can argue with the sample or the statistics, but hardly with the DNA sequencing. Latour didn't mean that science is therefore bullshit, and nor do the authors. (They also use the term more loosely than he did. For them a method is a black box as soon as it needs more expertise than the typical reader has, whether or not science has accepted it.)

A plain lie is often easy to catch. Effective bullshit is hard to check, because it works like a black box and shields the claim. Take the statement that cat people earn more than dog people:

1. On its own it is easy to challenge. Your friend laughs and admits she made it up.
2. Then she adds that she heard it in a TED talk, that cat owners value independence, and that such people have a certain personality type that rises at work. To disagree you now have to do some work.
3. Then she shows you a study reporting a significant difference "based on an ANCOVA using log-transformed earnings data (F = 3.86)". Unless you are a statistician you have hit a wall. The authors say that they use statistics every day and still have to look such things up.

## You don't need to open the box

This is the central theme of the book. A black box takes in data and puts out results. In the authors' experience, the trouble is nearly always at one end or the other:

| Stage | What to ask |
|---|---|
| **What goes in** | Are the data unbiased, reasonable and relevant to the question? |
| **The box itself** | The technical details matter only occasionally. |
| **What comes out** | Do the results pass a basic check of plausibility? Do they support the conclusion that is drawn from them? |

With cats and dogs, forget the ANCOVA and ask how the people were chosen. The study may have mixed New York City, where pay is high and dogs are difficult, with upstate New York, where pay is lower and dogs are easy. Or it may have compared the national average salary for dog owners with visitors to a website for start-up founders who live with cats. If the data are bad, no method will rescue them.

This matters more now than it used to. Fancy words once did the job, but today we expect numbers, give them more weight than they deserve, and hesitate to question them. It takes only modest skill to build a misleading argument out of numbers, so numbers give a bullshitter the best return.

## A criminal detector that wasn't

The authors then show the method at work. In late 2016 Xiaolin Wu and Xi Zhang posted a paper on the arXiv claiming that a machine-learning system could tell criminals from non-criminals by a photograph of the face, with nearly 90% accuracy, and that a computer has none of the biases of a human judge. The press worried about a future in which people are arrested for their faces.

The idea is old. In the nineteenth century the Italian doctor Cesare Lombroso claimed that born criminals could be recognised by their jaws, foreheads, eyes and ears. He was wrong, much of his work was racism in scientific dress, and criminology dropped it in the first half of the twentieth century.

**What went in.** The system was trained on over 1,800 photographs of Chinese men aged 18 to 55. About 1,100 were non-criminals, with pictures from networking sites and company staff pages. Just over 700 were convicted criminals, with official identity photographs supplied by the police. There are two serious problems:

- The non-criminals' pictures were chosen to make them look good. Nobody chose the criminals' pictures for that.
- The criminals were *convicted* criminals, so any difference might be linked with being convicted and not with committing crimes. One US study found that unattractive people are more likely to be found guilty by juries. A system said to be free of human bias could have been learning exactly that.

**What came out.** The features that marked a "criminal" were a shorter distance between the inner corners of the eyes, a smaller angle from the nose to the corners of the mouth, and a more curved upper lip. Two of these have an obvious explanation. Try it in a mirror: when you smile, the corners of your mouth spread and your upper lip straightens. In the paper's own example photographs, the criminals frown and the non-criminals smile faintly, and so do the composite images it made for each group.

So the researchers had confused features, which are fixed, with expressions, which come and go. They had built a smile detector.

The authors draw three lessons. A learning system is only as good as its training data. You can work out what is wrong by asking what any system at all would have learned from the same data. And such checking takes time, so keep it for claims that deserve it: extraordinary claims require extraordinary evidence.

## In practice

- When a story gains detail as soon as you question it, treat the detail as a warning and not as proof.
- Try Cohen's test: reverse the sentence. If nothing is lost, nothing was said.
- Faced with a method you don't understand, don't surrender and don't try to learn the method. Ask what went in and what came out.
- Ask how the people, pictures or records were chosen, and whether the groups compared were collected in different ways.
- Look for a duller explanation that would give the same result, as smiling did here.
- Save your effort for extraordinary claims, and demand extraordinary evidence for them.

# 4. Causality

When can you say that one thing causes another? The chapter's claim is that a great deal of bullshit takes honest evidence that two things go together and sells it as a story about one causing the other, often with advice attached. It explains what correlation means, gives the ways it misleads, and ends with the best remedy, an experiment.

## The never-been-kissed study

A survey of seven hundred college students looked for the traits that go with never having kissed a romantic partner before college. High self-esteem was among the best predictors of having had that first kiss. That suggests a pleasing story: be confident and romance will follow.

But the study shows only that the two go together. Self-esteem could lead to kissing. Kissing could lead to self-esteem. Or both could come from something else, such as having great hair. In the same way, circumcision is associated with autism, constipation with Parkinson's disease, and marriage rates with suicide rates, and none of that shows that one causes the other. We evolved to look for patterns because it keeps us safe and fed, and so we leap too quickly from pattern to cause.

## Association and correlation

Two measurements are **associated** when knowing one tells you something about the other. In a Seattle winter, clouds mean warmth, since they come from the ocean, and clear sky means cold. A person of six feet four probably weighs more than one of five feet one.

When scientists say **correlation** they usually mean a *linear* correlation: on a scatter plot, a slanted line comes close to most of the points. Its strength is the **correlation coefficient**, a number between −1 and 1.

| Coefficient | Meaning | The book's example |
|---|---|---|
| 1 | A perfect line; both rise together | Distance in metres and in kilometres |
| 0.78 | A strong but imperfect relation | College football teams ranked by budget and by success, 2006 to 2015 |
| 0, or close to it | The line tells you nothing | Impulsivity and neuroticism in a personality test (−0.07) |
| −1 | A perfect line; one rises as the other falls | Time played and time left in a hockey match |

The football example shows that even a strong correlation is silent about direction. Money may buy success, success may bring in money, and probably both are true.

Footnotes add three refinements. All correlations are associations, but not every association is a correlation: favourite colour and favourite ice cream can be associated without being numbers. Two things can be closely related without any linear correlation, if the relation isn't a straight line; the authors' example is a number and its sine. And although correlation doesn't imply causation, causation does imply some kind of association.

> **Fact check.** The point is right, and the sine example is wrong. The book's footnote says that over one full cycle the correlation between a number and its sine is zero. If you work it out in a spreadsheet it is about −0.78, because the first half of the wave lies above zero and the second half below. A number and its square, taken from −1 to 1, would have made the point: the square follows exactly from the number, and the correlation is zero.

## From correlation to cause

Philosophers can't agree on what causation is, but in practice we want it for a simple purpose: to know what will happen if we act. Often all we have is correlations. It is a truism that correlation does not imply causation, and still people break the rule all the time, because data are used to tell stories and good stories have causes. A magazine that tells you wine prevents heart disease isn't trying to affect your drinking. It wants a good story and a click, which makes it bullshit by the authors' definition.

How common is this? One team took the fifty studies about health shared most on Facebook and Twitter. Only fifteen did a decent job of showing cause and effect, and only two met the highest standard. In a third of the studies the journal articles themselves suggested causation without enough evidence. Of the news stories about them, nearly half did.

The authors recommend drawing the possibilities. A dashed line is an association and an arrow is a cause. For kissing and self-esteem, the diagrams include:

- self-esteem → kissing, perhaps through an intermediate step;
- kissing → self-esteem;
- being in a relationship → both kissing and self-esteem;
- a **feedback loop**, in which self-esteem helps you into a relationship and the relationship raises self-esteem.

An arrow is about likelihood. Self-esteem need not guarantee a kiss for it to be a cause.

## How the press turns one into the other

**House prices and babies.** In 2018 the property site Zillow reported that places where house prices rose most between 2010 and 2016 had bigger falls in the birth rate among women aged 25 to 29. Zillow handled this properly. It offered explanations, said that the link proved nothing, and named rivals: perhaps the careers that pay for expensive houses also make it hard to have children before 30. (Women who plan to have children later may also choose expensive cities, and with only this age group you can't tell fewer children from later ones.) MarketWatch then told its readers that rising prices appeared to be *causing* parents to think twice, under a headline about an adverse "effect".

**Listening to the radio.** An NPR reporter tweeted that NPR listeners were among the least likely to believe politicians' false claims, and advised people to inoculate themselves by listening. But perhaps sceptical people choose NPR.

**Exercise and cancer.** A 2016 study linked less exercise with higher rates of thirteen cancers. The researchers adjusted for smoking and obesity, but people who don't exercise may differ in other ways. The headlines announced that exercise "cuts" risk or "drives" it down. From there it is a short step to telling people to exercise half an hour a day to prevent cancer. This is a **prescriptive claim**, advice about what to do, and advice needs evidence of cause.

> **Later research.** Better evidence has since come in on the headlines' side. A [2025 trial](https://pubmed.ncbi.nlm.nih.gov/40450658/) assigned 889 people who had been treated for colon cancer at random to three years of structured exercise or to health information alone. After five years 80% of the exercise group were alive and free of cancer, against 74% of the others. That is about patients, and not about healthy people avoiding cancer. For them, a [genetic study](https://pubmed.ncbi.nlm.nih.gov/43108805/) that tries to separate cause from habit also points to lower risks of bowel, breast and prostate cancer.

**Milk and overweight children.** Scientists do it too. A study in San Francisco found that children who had more milk fat were less often severely obese. The text warned that this was only a correlation. The title said that full-fat milk "protects" against obesity, and the authors questioned the advice to give children low-fat milk.

The rule: whenever you see advice, ask whether there is causal evidence behind it.

## When the arrow points the other way

- **Smoking.** The great statistician Ronald Fisher, a devoted pipe smoker, suggested that cancer might cause smoking: inflamed lungs could give a discomfort that smoking relieves. He was wrong, though he was making a real point about how hard cause is to infer. The tobacco industry found other ways to spread doubt, and delayed laws against smoking for decades.
- **Beer.** In 1986 the psychologist Scott Geller and colleagues sat in college bars and watched. Students who bought pitchers drank two to four times as much as those who bought glasses or bottles (men with pitchers averaged nearly 39 ounces, against about 10 by the glass). The paper was careful, and it raised the obvious question itself. By the time the finding reached the public, people were proposing to ban pitchers. But students who plan to drink a lot order pitchers. The study may have found only that those who want more beer buy more beer.
- **Sleep and Alzheimer's disease.** Poor sleep is associated with the plaques found in Alzheimer's. Sleep may clear the plaques, or the plaques may disturb sleep. The authors say that we don't yet know.

## Causation in disguise

Some claims announce a cause: "smoking causes cancer". Some give advice. Others slip it in.

- **Grammar.** "If she is Canadian, she is more likely to be bilingual" describes a pattern in people picked at random. "If she *were* Canadian, she *would* be more likely to be bilingual" imagines changing one person, and so claims a cause. In the same way, "where the minimum wage is higher, poverty is lower" is not the same claim as "if we raised the minimum wage, poverty would fall".
- **Graphs.** By custom, the horizontal axis shows the cause and the vertical axis the effect. Zillow's chart put prices along the bottom and so hinted, without a word, that prices determine births. Ask whether the layout of a graph is suggesting something that the data do not show.

## Common cause: the marshmallow test

In the famous experiment, a four-year-old can have one marshmallow at any time, or two by waiting until the experimenter comes back, up to fifteen minutes later. Children who waited longer went on to have better exam scores, and as teenagers they were rated better adjusted by their parents.

The original researchers said that this was a correlation, and even suggested that a stable home might explain both. The press turned it into a lesson: train yourself and your children to wait, and you will succeed.

When another team repeated the study with more children and better controls, only a fraction of the effect was left, and one thing seemed responsible for both the waiting and the later success: how well off the parents were. Children from wealthy homes may feel more secure, trust adults more, have seen waiting rewarded, and care less about a marshmallow. Wealth also helps a great deal at school. So wealth is a **common cause** of patience and of success, and neither need cause the other. Statisticians call such a relation **confounded**.

> **Fact check.** The study is less tidy than this. The [2018 paper](https://pubmed.ncbi.nlm.nih.gov/29799765/), which concentrated on children whose mothers had not finished college, found a link about half as strong as the original. It shrank by another two-thirds when family background, early ability and home life were all taken into account, and the paper did not single out money as the one cause. A [follow-up to age 26](https://pubmed.ncbi.nlm.nih.gov/39073534/) supports the book's main warning: waiting did not reliably predict people's achievement, health or behaviour as adults.

## After this, therefore because of this

Time helps a little, because a cause cannot come after its effect. Success at school cannot have caused patience at four. But the reverse mistake is ancient enough to have a Latin name, ***post hoc ergo propter hoc***: after this, therefore because of it. Drought comes before wildfire and does help to cause it. Migrating geese arrive in early September, and the salmon run later in the month, but the fish don't care about the geese.

## Spurious correlations

So far the correlations have been real and the explanations wrong. **Spurious correlations** are pure chance, mean nothing, and vanish when new data come in.

Tyler Vigen collects them. For ten years the age of Miss America moved almost exactly with the number of murders by steam and hot objects. When the authors added later years, the match fell apart. Another pair is sociology doctorates and deaths from anticoagulants.

He finds them by **data dredging**: gathering many series and comparing each with every other. A hundred series give nearly ten thousand comparisons, so some will match beautifully by luck. If you wonder what the chances are of such a good match, the answer is that he had to look at a hundred or a thousand others first.

In science this is not a joke. Large surveys ask dozens of questions, and anyone who tests enough combinations will find something. They can do by accident what Vigen does on purpose.

The easiest way to produce a match is to take any two things that rise steadily, such as the price of Amazon shares and the height of a child. Somebody on Reddit plotted autism diagnoses against sales of organic food and got a correlation of 0.9971, which mocks the way vaccines were blamed. In the late 1980s a chemist published a graph in *Nature* of storks and births in West Germany, both falling: evidence, perhaps, that storks do bring babies.

## Probable, sufficient and necessary causes

| Kind of cause | What it means |
|---|---|
| **Probabilistic** | A makes B more likely. Drunk driving causes crashes in this sense. |
| **Sufficient** | If A happens, B always follows. |
| **Necessary** | B can't happen without A. |

People who want to deny a cause confuse these. Mike Pence once wrote that smoking doesn't kill, because two in three smokers don't die of a smoking-related illness and nine in ten don't get lung cancer. In the same breath he was admitting that a third of them do die of it. (A footnote says that the true share is about two-thirds.) Smoking isn't sufficient to kill you, but it raises the odds a great deal. The mirror image is to say that smoking doesn't cause lung cancer because miners who never smoked get it. That shows only that it isn't necessary.

## Experiments: the case of fever

To be confident about a cause, change it and see what happens. The authors follow one question through, whether a moderate fever helps you to recover.

1. **Correlation.** People who run a fever are more likely to survive a bloodstream infection. But perhaps stronger patients are the ones able to raise a fever.
2. **Natural experiment.** Some patients are given drugs to lower fever and others aren't, and the first group takes longer to get over viral infections. But perhaps sicker patients are given the drugs. This is a form of selection bias.
3. **Randomised trial.** For mild illnesses, with consent, treatment can be decided by chance, so the groups are alike. In such studies, fever-lowering drugs tended to slow recovery and made it more likely that people would infect others.
4. **Isolating the cause.** Perhaps the harm came from the drug and not from the lower temperature. So researchers cooled laboratory animals physically, and the results were as bad.

Together these make a solid chain, in the authors' view: fever is a useful defence. Manipulative experiments are the strongest evidence because they isolate the suspected cause and hold everything else still. They aren't always possible or ethical, and then we have to manage with other evidence, while refusing the leap from correlation to cause.

> **Later research.** In people, treating a fever seems to matter little either way. A [2022 review](https://pubmed.ncbi.nlm.nih.gov/35820685/) of 42 trials, with 5,140 adults, found that it changed neither the risk of dying nor the risk of serious complications. How quickly people recovered, and whether they infected others, were not among its main measures. So this gives no support to the idea that fever drugs do serious harm, or to the idea that they prevent it.

## In practice

- When you hear that A causes B, try three other stories: B causes A, something else causes both, and it is chance.
- Draw the arrows. A diagram shows at once what the speaker has assumed.
- Treat every piece of advice ("do X to avoid Y") as a causal claim, and ask what kind of study it rests on.
- Notice the verbs in headlines: cuts, protects, boosts, drives. Then check whether the study only observed people.
- When a match looks too good to be chance, ask how many pairs were tried.
- Distrust any comparison of two things that both simply rise, or both fall, over time.
- Don't let "it doesn't always happen" pass as proof that something isn't a cause.

# 5. Numbers and Nonsense

Why do numbers persuade so well, and how can a true number mislead? The chapter argues that numbers feel objective but are shaped by human choices all along the line. An honest number comes with a context that allows a fair comparison. The chapter then shows how percentages go wrong, what happens when a measure becomes a target, and how fake equations and undead statistics spread.

## Hard numbers are soft

Everything is counted now: our steps, purchases, routes and friends. The authors tell an old joke. A mathematician, an engineer and an accountant are asked in an interview for two plus two. The mathematician says four, and the engineer says about four. The accountant looks around and whispers, "What do you want it to be?"

We know that words come from people, and we know they can bend the truth. Numbers seem to come from nature. So people say that the data never lie, or that the measurements should speak for themselves. That is dangerous, because even a correct figure can be used to bullshit.

## Where numbers come from

| Source | Example | What can go wrong |
|---|---|---|
| **An exact count** | 50 US states; Tony Gwynn's 3,141 hits | Miscounting, or changing what counts. There were nine planets until Pluto was reclassified in 2006. |
| **A sample** | Dutch men average about 183 cm | **Sampling error**: a small sample may be unusual by chance. Larger samples average it out. |
| **Self-report** | Asking men how tall they are | Men exaggerate, and short men exaggerate more. |
| **A biased sample** | Measuring heights at a basketball court | The sample isn't like the population, and a bigger one won't help. |
| **A summary statistic** | The average tax cut | The wrong summary misleads. A cut that goes only to the richest 1% can "save families $4,000 on average" and give the median family nothing. |
| **An inference from a model** | A radar gun that works out speed from radio waves; an estimate of 2,300 blue whales in the Southern Hemisphere from sightings of individuals | The number is only as good as the calibration and the assumptions. |
| **Thin air** | | It was made up to support a weak argument. |

The radar gun was not an abstract example. Bergstrom had been caught doing 83 in a 50 zone in the Utah desert.

## The angels' share

To see how many ways one fact can be told, take the whisky that evaporates from its barrel as it ages, known as the angels' share. You could report it as:

- 440,000 barrels a year in Scotland, or 29 million gallons, or 150 million bottles;
- 220,000 litres of pure alcohol a year at the big Macallan distillery, and 26,000 at the small Ardbeg;
- 58% of the original volume, for a famous 23-year-old bourbon;
- 138% of the *final* volume, for the same bourbon, which is the same loss made to look larger;
- about 2% a year for Scotch, up to 10% or more for bourbon, and not at a constant rate;
- alcohol alone, water alone, or both, in any units you like.

All of these are true. The lesson is that a bare number still has a context, because the choice of how to express it creates one. An honest presentation is one that lets people make a **meaningful comparison**.

A box of chocolates shows the opposite. It claims 25% less fat than "the average of the leading chocolate candy brands". Which brands? Are malted milk balls being compared with solid chocolate? What about the sugar?

## True and still bullshit

Carl Sagan complained that advertisers bombard us with facts and figures that dazzle and don't matter. Bergstrom's own example is a hotel sachet of cocoa that claimed to be 99.9% caffeine-free, which sounded right for bedtime. But a big strong coffee with 415 mg of caffeine is only about 0.075% caffeine by weight. So strong coffee is 99.9% caffeine-free too. The claim is true and useless. "One per cent of the caffeine in a cup of coffee" would have been a fair comparison.

A Breitbart headline said that 2,139 of the DREAM Act recipients, people brought to the US as children without papers, had been convicted or accused of crimes. It sounds like a lot. But nearly 800,000 people had held that status, so this is about 0.3%, fewer than one in 300. For comparison, 0.75% of Americans are behind bars at any moment, 8.6% have been convicted of a serious crime, and 30% have been arrested by the age of 23 for something other than a traffic offence. The authors add the fair caveats: these recipients were younger, and people with convictions could not get the status in the first place. But a raw total without the size of the group told readers nothing.

## Pernicious percentages

Percentages are often the cure for a misleading total. They also bring tricks of their own.

**They make large things look small.** A Google executive wrote that among hundreds of billions of indexed pages, only about 0.25% of queries returned offensive or misleading content. The first number is irrelevant, and is there to impress. At some 5.5 billion queries a day, 0.25% is more than 13 million bad results daily. "One in four hundred" and "thirteen million a day" are the same fact with different feelings attached.

**A percentage of what?** In December 2017 bitcoin fell from $19,211 to $12,609. That is a 34% fall from the starting value. The same $6,602 is 52% of the lower value. As a rule, the authors say, measure change against the starting value. But if you say that something was overvalued, the right base is your best estimate of its true value, and then 52% is right.

**Relative risk without a base rate.** **Relative risk** compares how likely something is in one group with how likely it is in another. Teenage drivers are 1.44 times as likely to die in a crash, per mile, with one young passenger as with none, and only 0.36 times as likely with a passenger over 35. That is useful. But relative risk alone can frighten people for nothing. In 2018 a worldwide study was reported with headlines saying that no level of alcohol is safe. One drink a day raised the risk of an alcohol-related problem by 0.5%. But 0.5% of what? Such problems strike fewer than 1% of non-drinkers in a year. The relative risk is 1.005, or four extra cases per 100,000 people. David Spiegelhalter worked out that 25,000 people would have to share 400,000 bottles of gin over a year to produce one extra case. (More drinking is a different matter: the relative risk is 1.07 at two drinks a day and 1.37 at five.)

> **Later research.** The same research programme has changed its conclusion. Its [2022 update](https://pubmed.ncbi.nlm.nih.gov/35843246/) says that the safest amount depends on age and place. For people aged 15 to 39 it was between nothing and about 0.6 of a drink a day. From 40 on it was between about a tenth of a drink and nearly two. The studies behind these figures only observe people, so they can't settle whether small amounts protect anyone.

**Percentages and percentage points.** If a sales tax goes from 4% to 6%, it has risen by two **percentage points**, and it has risen by 50%. You can choose whichever suits your argument. A doctor's website dismissed the flu vaccine because, in years when it matched the virus badly, it cut infections only from 2% to 1%, which is "one less person per hundred". She suggested a health tonic. But that is a cut of half, in a bad year. Seat belts do about the same for the yearly risk of injury in a car, from about 2% to 1%, and nobody would swap those for a tonic.

**Changing denominators.** Between 2000 and 2005 the share of African Americans among people in US jails fell from 41.3% to 38.9%. That looks like good news. In fact the number of African Americans in jail went up by over 13%. The number of white inmates went up faster, by 27%, so the total, the bottom of the fraction, outgrew the top.

**Percentages up and down don't cancel.** If shares rise 10% and then fall 10%, you end up below where you started: 20,000 becomes 22,000 and then 19,800. The order makes no difference.

**Shares of a net change can be absurd.** From April 2016 to a year later, daily Uber rides in New York went from 161,000 to 291,000 and Lyft rides from 29,000 to 60,000. Lyft's extra 31,000 rides were 16% of the growth in ride-hailing, by the book's reckoning. But taxi rides fell in the same period, from 398,000 to 355,000, so the *net* growth of all rides was only 108,000. On that basis Lyft made up 29% of it and Uber made up 120%, which means nothing. The rule is not to talk about percentage contributions to a change when any part of it went down. In June 2011 Governor Scott Walker claimed that Wisconsin had produced half of the country's job growth. Some states had gained jobs and others had lost them, leaving a net 18,000, and Wisconsin's 9,500 was over half of that small remainder.

> **Fact check.** The book's sums here don't add up, though the lesson does. An extra 31,000 rides out of 161,000 is 19%, not 16%. And from the totals it gives for each date, all rides together grew by 118,000 and not 108,000. That makes Lyft's share 26% and Uber's 110%. A share of 110% makes no more sense than one of 120%.

## Goodhart's law

Chemical elements don't try to look lighter when you weigh them. People do react when they are measured.

In colonial Hanoi the French offered a bounty for rat tails. Tails poured in, and then tailless rats were seen in the sewers. The hunters were cutting off the tails and letting the rats go to breed. Some people brought in rats from elsewhere, or farmed them.

**Goodhart's law**, in the anthropologist Marilyn Strathern's wording, is that once a measure becomes a target, it is no longer a good measure. If the reward is large enough, people will find a way to raise the number, and the number will stop meaning what it did.

- **University rankings** reward low acceptance rates, small classes and high test scores. So some universities solicited applications from people they would turn down, capped classes just under the cut-off of twenty, stopped asking foreign students for the scores, let weaker students in during spring when they weren't counted, and even paid admitted students to take the test again.
- **Scientific journals** are judged by citations. So some editors press authors to cite the journal, publish more in January so that papers have all year to be cited, or run annual summaries that cite everything they printed.
- **Car sales staff** paid by the number of cars sold will give bigger discounts, so sales go up while profit per car goes down.

> **Later research.** The university example has since become a scandal. In 2022 the mathematician Michael Thaddeus [showed](https://www.math.columbia.edu/~thaddeus/ranking/investigation.html) that figures his own university, Columbia, had supplied for the ranking, class sizes included, did not match what it had published elsewhere, and that the errors were always in its favour. Columbia [fell from 2nd to 18th](https://www.deseret.com/2022/9/13/23351917/us-news-world-report-columbia-falls) that year. In 2023 the ranking [dropped class size](https://www.cbsnews.com/news/us-news-best-colleges-2024-ranking) from its formula altogether.

The psychologist Donald Campbell reached the same idea independently, and stressed the social damage: the more an indicator is used to make decisions, the more it will be corrupted, and the more it will distort the very thing it was meant to monitor. His example was school tests. When scores become the goal, teachers teach to the test. The scores stop telling you about the school, and the teaching itself gets worse. West makes the same point about science. The worst thing about a bad metric isn't that it gives a wrong answer. It gives people a reason to do bad science.

So if you measure people, think about how they will respond. If you read other people's measurements, ask whether the figures still measure what they claim to, or whether someone has been playing the system.

## Mathiness

Stephen Colbert's word "truthiness" describes a claim that feels true regardless of facts or logic. The authors offer a companion, **mathiness**: formulas that look like mathematics but have none of its logic or rigour. They are there to impress.

| The formula | What it says |
|---|---|
| VMMC Quality Equation, used in healthcare management | Quality = Appropriateness × (Outcomes + Service) ÷ Waste |
| The Trust Equation, from a 2005 book | Trust = (Credibility + Reliability + Authenticity) ÷ Perception of self-interest |
| Blue Monday, "the saddest day of the year" | (W + D − d) × T to the power Q, all divided by M × Na, where the letters stand for weather, debt, time since Christmas, time since giving up resolutions, low motivation and the need to act (D is never explained) |
| Martin Seligman's happiness formula | Happiness = Set point + Circumstances + Voluntary control |

Several tests expose them:

1. **Why this form?** The quality equation wants to say that three things raise quality and waste lowers it. A small table of pluses and minuses says that perfectly well. Many other formulas fit the same pattern, and if you can't say why it is this one, you shouldn't write an equation at all.
2. **Push it to extremes.** Divide by zero self-interest and trust becomes infinite. A coin has no self-interest, so should you trust a coin toss to choose your shares? Because the top line is a sum, someone with no credibility and no reliability can still be highly trusted.
3. **Can the parts be measured?** Nobody can say how weather or "the need to take action" would be put in numbers.
4. **Check the units.** You can't add miles to hours. **Dimensional analysis** means tracking units through a calculation, so that 45 miles in 3 hours gives 15 miles per hour. The Blue Monday formula subtracts debt from weather, and raises time to the power of time.
5. **Check the direction.** In that formula, low motivation is in the bottom line, so having less motivation would make you happier.

Could these be metaphors? The authors say no. The whole value of an equation is its precision, so to offer one is to promise precision. If all you mean is that happiness increases with three things, say so.

## Zombie statistics

A joke that comes on T-shirts says that 78.4% of statistics are made up on the spot. It has a point: without its source and context a statistic is worth little. **Zombie statistics** are numbers that are badly out of context, out of date or invented, and that are quoted so often that nothing can kill them.

The authors keep hearing that half of all scientific papers are never read. Arthur Jago, a management professor, tried to find the source. A commentary led him to a magazine with the wrong citation, then to a 2007 article with none. An editor had added the figure, perhaps from some 2001 course notes, whose author doubted that he had checked it. In the end Jago traced it to two papers in *Science* from 1990 and 1991, which said that over half of papers were un*cited*, not unread. A paper may be read hundreds of times for each citation.

Even that version is wrong. It counted citations only after four years, which is early in subjects such as mathematics. The database left out many journals, books and conference papers. And it counted letters, news items, book reviews, obituaries and corrections as "articles". Eugene Garfield, who founded the citation index, tried to correct the figure and failed. A simple number travels well precisely because it leaves its caveats behind.

## In practice

- Ask of any number: compared with what? If there is no fair comparison, find one before you react.
- Turn totals into rates, and rates into totals, and see whether you feel differently about the same fact.
- When you hear that a risk is up by some percentage, look for the base rate and work out how many people in 100,000 that means.
- For a percentage change, ask what it is a percentage of, and whether the speaker means points or per cent.
- If an average is quoted, ask for the median, and who gets most of it.
- Before setting a target, imagine how a clever, self-interested person would hit it without doing what you want.
- When someone shows you an equation about life, ask what the units are.
- Trace a striking statistic to its first source before you repeat it.

# 6. Selection Bias

What happens if the people or things you study are not typical of the group you care about? The chapter's answer is that a flawless analysis will then give you a false result. **Selection bias** hides behind insurance adverts, class sizes, slow buses, bad dates and studies of workplace health. It is often easier to spot than any statistical error.

## Who skis at Solitude?

Bergstrom was fifteen when he first skied at Solitude, a modest resort in Utah near the famous Alta and Snowbird. Most of the people he talked to on the lifts said they liked it better than either of its neighbours. He told his father that he must have underestimated it. His father asked why he thought they were skiing there.

People who like Alta more are at Alta. Those on the lifts at Solitude weren't a sample of American skiers. They were the ones who had chosen Solitude.

## Samples, and where you look

We study a sample because studying everyone is too expensive, and a good one works well: a few dozen nests will tell you how many eggs bluebirds lay. But what you see depends on where you look.

- **Survey people** at an organic grocer or at a gun show, and you will get two different cities.
- **The act of asking changes the answer**, for instance when people reply differently to a man and to a woman.
- **Type "my husband is" into Facebook** and it suggested "my best friend", "my life" and "awesome". Google suggested "mean", "addicted to porn" and "depressed". People go to Facebook to boast and to Google for help.

A sample needn't be perfectly random. It must be random *with respect to the question*. Voters whose surnames come early in the phone book are an odd group, but unless the letter A goes with a political view, they will do for an election poll. (The phone book is a problem for other reasons. It leaves out people without landlines, and those who answer the phone may differ from those who don't.)

**Extrapolation** is a separate problem. It means studying one group properly and assuming that the result holds for another. Most psychology has been done on **WEIRD** people, those from Western, Educated, Industrialised, Rich and Democratic societies, and mostly on college students. Even simple perception varies. In the Müller-Lyer illusion, arrowheads make two equal lines look different in length. American undergraduates are fooled the most, and people from some societies see little or no difference.

> **Later research.** The illusion is now a doubtful example. A [2025 review](https://pubmed.ncbi.nlm.nih.gov/40388159/) argues that the idea that culture creates it is almost certainly false. Animals show it, and so do people who have been blind from birth, through other senses. The old evidence of differences between societies turned out to be inconsistent and often misreported. The wider warning, about generalising from WEIRD people, doesn't depend on it.

## What selection bias is

**Selection bias** arises when the individuals in your sample differ systematically from the population that they are meant to represent.

The authors' own students make a good example. Asked in class on a sunny Friday in May, they said that they missed about two classes a term. Yet a third of the seats were always empty. Nobody need have lied. The students who skip classes weren't there to be asked.

**Car insurance.** GEICO says that new customers save over $500 a year on average. So do Progressive and Farmers, and Allstate says $498. How can every company be cheaper than the others? They aren't. Changing insurer is a nuisance, so people do it only if they will save a lot. Each firm works out prices differently, so for each there are some people who gain by moving. The adverts are true of those who switched and say little about you. (Only about one in three people shops for car insurance in a year, and fewer than a third of those switch.)

**The email mystery.** In the 1990s an insurer that had begun to sell online found that customers with email addresses were far more likely to have made a claim. The gap was enormous. An executive thought it was too bad to be true and sent the analysts back. They confirmed the result. He sent them back again. This time they found that the company asked for an email address only when someone made a claim. The rule he used is one of the most important in the book: **if something seems too good or too bad to be true, it probably is.**

**The missing carefree.** A psychiatrist remarked that a quarter of Americans suffer from too much anxiety, but that he had seen only one patient with too little. Nobody visits a psychiatrist to complain of sleeping well. The authors suggest that such people end up in prison, or on Wall Street.

## Class sizes and the average you live through

In Portugal about 60% of families with children have just one child, yet about 60% of children have a brother or sister. Both are true, because bigger families contain more of the children.

Universities use the same trick. Suppose that a department has 20 classes of 20 students and 4 classes of 200.

| Asked of | Calculation | Average class |
|---|---|---|
| Classes (the brochure) | (20 × 20 + 4 × 200) ÷ 24 | 50 |
| Students (what they experience) | (400 × 20 + 800 × 200) ÷ 1,200 | 140 |

Neither number is false. The second is the **experienced mean class size**. At Marquette University, the authors estimate, the average class has about 26 students, but the average student sits in a class of about 51. Teachers will also give a lower figure than students, because every class has one teacher and large ones have many students.

Goodhart's law comes in too. The *U.S. News* rankings gave credit for the share of small classes. The department above could give everyone classes of 50, which would cut the size that students experience from 140 to 50, and its ranking would get worse. Marquette could raise its score by adding small classes and packing everyone else into halls of 150, which would make most students' experience worse. The authors suggest that rankings should use experienced class size.

## The friendship paradox

Most people have fewer friends than their friends do. This is the **friendship paradox**, described by the sociologist Scott Feld in 1991. Take an introvert with five friends and a socialite with fifteen. The socialite makes fifteen people feel unpopular, and the introvert makes only five feel popular. Feld confirmed it with records of 146 teenage girls.

On Facebook, a study of 720 million people and 69 billion friendships found that 93% of users have fewer friends than the average of their friends: 190 on average, against about 635. That is the *weak* form, and one celebrity among your friends can produce it. The *strong* form compares you with your *median* friend, and it still holds for 84% of people. By the same logic, most of your past partners have probably had more partners than you have.

## Bad luck that is not luck

In an **observation selection effect**, being there to observe something is itself linked with the thing you observe.

**Slow buses.** If buses come exactly every ten minutes, you wait five on average. If they are bunched, with gaps of 16 minutes and 4 minutes, there are as many buses as before, but you are four times as likely to arrive in a long gap. Your average wait is 0.8 × 8 + 0.2 × 2 = 6.8 minutes.

**Airport shuttles.** Bergstrom and his daughter stood at Los Angeles airport and saw every other company's bus pass by. If two companies' buses alternate perfectly, you will see half a rival bus on average before yours. If they arrive at random, you will see one whole one. With *n* companies at random intervals, yours will on average be the *n*th to come. So whichever company you choose, it will feel as though it runs half as many buses as the rest.

**The slow lane.** Fast cars leave bigger gaps, so the slow lane holds more cars. Most drivers on a busy road really are in the slow lane.

## Why hot guys are jerks

Google found that among its employees, doing well at programming contests went with doing *worse* at the job. One explanation is that contests reward haste. The authors offer another, by way of dating.

The mathematician Jordan Ellenberg took up a common complaint: attractive men are unpleasant, and nice men are unattractive. Imagine plotting all men by niceness and looks, with no relation between the two. Now remove everyone you wouldn't date. Nobody who is both ugly and nasty makes the cut, so a corner of the plot disappears. Among those who are left, the best-looking tend to be less nice. Then remove those who are too good to date *you*. What remains is a narrow diagonal band, in which looks and niceness pull strongly against each other, although in the whole population they don't.

This is **Berkson's paradox**: choosing on two qualities creates a negative correlation between them among those chosen. At Google, contest skill and job skill surely go together in the population at large. In the book's simulated example the correlation is 0.71 overall and −0.21 among those hired, because only people strong on both get in and hiring may weigh contest skills slightly too much.

Once you see this you see it everywhere. Great fielders in baseball are often average hitters, because players who are average at both never reach the major leagues. Great songwriters often have odd voices, since nobody hears those who write badly and also sing badly.

A related surprise: a school nominates pupils for a scholarship with a single cut-off, and the nominated girls average 3.84 and the boys 3.72. That looks like favouritism to boys. But if the girls' marks run higher as a group, then more of them will be far above the line, and the averages above the line will differ even though the rule was the same for all.

## Do rappers die young?

**Data censoring** is a relative of selection bias. The sample starts out fair, and then some of it is dropped, in a way that isn't random, before the analysis. Patients who leave a drug trial because of side effects are an example.

In March 2015 a graph of the average age at death of musicians went round the internet. Blues, jazz, country and gospel musicians died in their sixties. Rock musicians died in their late forties, metal in their thirties, and rap and hip-hop at about 30. The researcher compared the dangers of rap with those of war. The gap was too bad to be true.

Imagine tagging every new chameleon in a forest from 2013, when a chameleon lives two or three years at most, and stopping in 2017. Some of those born in 2015 and 2016 are still alive when you stop. If you drop them, the only ones left from those years are those that died early, and it will look as if those years were deadly. This is **right-censoring**.

Rap was at most forty years old, and its stars begin young, so most were still alive and were left out. Rap stars who have already died must have died young. There hasn't been time for anything else. The author of the study did mention the problem in her article. But the graph didn't, and graphs are shared without their articles. In the authors' view it should never have been drawn that way.

## The cure: randomise

The best protection is to decide by chance who gets what. The authors show this with workplace **wellness programmes**, an $8 billion business in the US by 2017, offered by half of the firms with more than fifty employees at over $500 a head. (Their stated reason is caring about staff. The real aim is to cut insurance costs, absence and turnover.) Reviews of earlier studies said that these programmes work. But nearly all of those studies compared employees who joined with employees who didn't, and people who join may well be healthier already.

The University of Illinois did it properly. Employees were assigned at random, either to be offered the programme or not even to hear of it. Being offered it had no significant effect on medical spending, absence, gym visits or staying in the job. The one useful effect was that more people had a health check.

> **Later research.** Longer trials agree. After [two years at Illinois](https://pubmed.ncbi.nlm.nih.gov/32453346/), with 4,834 employees, there was no significant effect on measured health, diagnoses or use of medical care. At a large American employer, [160 worksites](https://pubmed.ncbi.nlm.nih.gov/34097526/) were compared for three years. Staff at the sites with a programme reported healthier habits, but there was no difference in their measured health, medical spending, absence or job performance.

Then the researchers looked at the same data in the old way, comparing those who took part with those who declined. Now the programme looked splendid. Participants went to the gym about twice as much, spent less on medical care and were far less likely to leave. Adjusting for age, sex, weight and so on didn't remove the difference. So a careful observational study would have been wrong. The programme didn't make people healthy. Healthy people chose the programme. (A cynical footnote adds that such a programme can still save a firm money, by attracting and keeping the healthiest staff.)

## In practice

- Ask first how these people came to be in the sample, and who is missing.
- When every company says that switching saves you money, read it as "those who saved the most switched".
- When a pattern is too good or too bad to be true, look for a flaw in how the data were collected, and send it back a second time if you need to.
- Ask whether an average was taken over classes or students, families or children, buses or passengers.
- When two good qualities seem to work against each other, ask whether you see only those who got past some filter.
- Be careful with averages of anything that is not finished yet, such as lives, careers or customer relationships.
- When a programme's keen participants do well, ask how those who were offered it at random did.

# 7. Data Visualization

How can a chart mislead even when its numbers are right? The chapter's claim is that a chart's designer has great power over what you feel at a glance, and that few of us are taught to notice it. It gives names to the common faults: ducks, glass slippers, manipulated axes, uneven bins and ink out of proportion.

## The upside-down graph

Florida passed a "Stand Your Ground" law in 2005, which lets people use deadly force without first trying to retreat. Studies of such laws have had mixed results. Reuters published a graph of firearm murders in the state, and at a glance they fell steeply after the law. But zero was at the *top*. The fall was a rise. Drawn normally, the figure goes from about 520 murders in 2005 to over 800 by 2007. (As Chapter 4 warns, that doesn't show that the law caused it.)

> **Later research.** The evidence has become clearer. A [2022 study](https://pubmed.ncbi.nlm.nih.gov/35188553/) compared 23 states that passed such laws with 18 that did not. The laws were linked with a rise of about 8% in homicides, and of 16% to 34% in a group of mostly southern states that included Florida. Suicides, which such a law should not affect, did not change. It isn't an experiment, but it is far stronger than one state's graph.

Most Americans who see it assume that the gun lobby was cheating. In fact the designer liked to show deaths as something negative, pointing down, and had been inspired by a powerful chart of deaths in Iraq that looked like dripping blood. So the authors draw one of their main principles, which comes back in Chapter 11: don't assume malice when incompetence would explain it, and don't assume incompetence when a reasonable mistake would.

## How charts became common

People are bad at seeing patterns in raw figures, so we draw them. William Playfair pioneered the bar chart, the line graph and the pie chart in the eighteenth century, and Johann Lambert was making scientific graphs that look almost modern. By 1900 scientists used them routinely. Newspapers rarely did, and what they printed was simple. In 1982 the statistician Edward Tufte counted how many newspaper charts showed relations between several variables. In *The New York Times* it was one in two hundred, and in *The Washington Post* and *The Wall Street Journal* none.

Software changed that from the 1980s, and today's best newspaper graphics are superb. But education has lagged behind. A Pew survey found that 63% of Americans could read a simple scatter plot. The authors correct even that figure. It was a multiple-choice question with four options, so some people guessed right, and the true share is nearer half. We are taught to spot logical fallacies and hardly ever taught how a chart can push us.

## Ducks

In Flanders, Long Island, there is a shop shaped like a giant white duck, built in 1931 to sell ducks. Architects use "duck" for any building in which ornament has overwhelmed purpose. Tufte applied the word to graphics. In a **duck**, decoration gets in the way of the data.

*USA Today* is famous for them: lipsticks as bars, an ice-cream cone as a pie chart, bars growing out of the body of a woman at a rowing machine. In another example the tines of two slanted forks stand for restaurant spending. The bars take up a small part of the picture, the slant makes them hard to judge, and the two forks start from different baselines. If you must read the printed numbers to understand it, a table would have been better. Ducks have reached scientific journals too, one of them a pie chart twisted into a ram's horn.

Ducks aren't quite bullshit, but they lean towards it. They are clickbait for the mind: they capture a few seconds of your attention and make the data harder to understand.

## Glass slippers

In the Grimms' version of *Cinderella*, the stepsisters cut off their toes and heels to fit into the slipper. A **glass slipper** forces data into a visual form designed for something else. It borrows the authority of a good design, as mathiness borrows the authority of equations, and the authors count it as real bullshit.

- **Periodic tables.** Mendeleev's table is a triumph because its shape reflects how atoms are built. He could leave gaps and predict elements not yet found. Periodic tables of marketing, typefaces or data visualisation copy the shape and lack the logic. Their entries aren't complete, their numbers mean nothing, and they never have gaps. (There is a periodic table of periodic tables.)
- **Underground maps.** A real one works because it throws away all but the stops, lines and interchanges. As a metaphor it is sometimes defensible. A map of rock music has lines that run in time and interchanges for bands that cross genres, and one of the human body puts organs in their proper places. But the authors still think these are gimmicks, and most are worse.
- **Venn diagrams.** Three overlapping circles about Canadians and cannabis seem to show that most of those with a dependency had never used it, because the circles barely overlap. The circles meant only the sizes of groups. A campaign image by Hillary Clinton about background checks for gun buyers used overlapping circles as text boxes. Business versions place "profit" where excellence, branding and promotion meet, and fill the other overlaps with phrases that nobody has thought about. One company's poster accidentally implied that its values mostly excluded trust, partnership and innovation.
- **Labelled diagrams.** An engineering drawing labels real parts. A unicorn with "machine learning" on its foreleg and "business acumen" on its tail is only a list.

## Look at the axes

Many charts mislead through their **axes**, so look at these first.

**A bar chart must start at zero.** In 2016 the Canadian magazine *Maclean's* supported an article calling Quebec a low-trust society with bars that began at 35, 45 and 50. Quebec's bars looked like stubs. The actual figures for trust in people in general were 36% in Quebec and 58% elsewhere, a real difference but a far smaller one than it looked. After complaints the magazine published a corrected chart. Bars can also mislead with no axis at all. In a Hillary Clinton campaign graphic on women's pay, the bar labelled 75% stretched to 78% of the width and the one labelled 84% to 90%. We read the numbers, but we feel the lengths.

**A line graph need not start at zero.** A bar chart tells you about size, and a line graph tells you about change. Including zero can even be the trick. A blog post drew global temperature from below zero to 110 degrees Fahrenheit, so that the line was flat, and announced that you could barely see any warming. The writer said that he was describing change and chose a scale that hides change. (Zero Fahrenheit is an arbitrary point anyway.) Drawn from 55 to 60 degrees, the rise is plain.

**Beware of two vertical axes.** With freedom to stretch each scale, a designer can make almost any two lines match.

- A 2015 paper tried to revive the link between vaccines and autism with two curves that seemed to move together. Autism ran from 0 to 0.6% on one axis, and vaccination from 86% to 95% on the other. Give both a zero, and vaccination hardly changes while autism rises several times over.
- Another paper matched thyroid cancer to the weedkiller glyphosate. To make the line follow the bars, the axis had to go down to *minus* 10,000 tons of weedkiller. Mobile phone ownership fits just as well.

**Check the horizontal axis.**

- *The range chosen.* In July 2018 Facebook's shares fell in what was called the largest loss in market history. A chart of four days shows a cliff. A chart of several years shows a dip in a long climb.
- *Uneven steps.* A graph appeared to show carbon dioxide emissions levelling off. Its horizontal axis moved in thirty-year steps to 1991, then ten years, then nine, and then a year at a time. With even spacing there was no plateau.

## Bins

Bars that group a range of values are called **bins**, and the ranges can be chosen to tell a story.

*The Wall Street Journal* argued that most taxable income belongs to the middle class, with a chart that bulged in the middle. The lower bins were $5,000 or $10,000 wide. In the middle they suddenly became $25,000 and then $100,000 wide, so of course those bars were tall. The political scientist Ken Schultz took the same data and, by moving the bins, drew three charts which showed that we should tax the poor, the middle class or the rich. The newspaper may not have meant to mislead, since these were the tax office's own bins.

Averaging inside bins also hides variation. A chart of ten averages made a genetic score look like a powerful predictor of school marks. The raw data were a cloud, and the score explained only 9% of the variation. The researchers showed both, which is to their credit. Many don't.

## Proportional ink

The authors' central rule for graphics, adapted from Tufte, is the **principle of proportional ink**: when a shaded area stands for a number, its area must be proportional to that number.

- **A football graphic** from ESPN showed West Bromwich's one shot on target out of six as a small square inside a larger one. It was a sixth of the width *and* a sixth of the height, so it had one thirty-sixth of the area.
- **Cut-off bars** break the rule, which is why bar charts need a zero. In a chart of jobs in Tennessee, the 2014 figure was 1.08 times that of 2010, and its bar used 2.7 times the ink.
- **Bars with an extra piece underneath** hide differences. A chart of bestselling books drew each title on a block below the zero line, so *The Da Vinci Code* and *The Diary of Anne Frank* looked almost equal, though one had sold twice as many copies.
- **Line graphs** use position and not ink, so the rule doesn't apply. But a line graph that is *filled in* below should start at zero.
- **Doughnut charts** made of rings give more ink to the outer rings for the same value, as a runner in the outside lane has further to go.

**Unequal denominators** cause trouble in charts as well. If a quarter of crashes involve drunk drivers, you know this doesn't make drunk driving safe. But a bar chart of fatal crashes by age suggests that teenagers do better than people in their early twenties and that the old are safest. They drive less. Per mile, the youngest and the oldest are much the most dangerous.

## Three dimensions

A 3D chart is reasonable when there are two independent variables to plot. With one, it is there to impress, and it does harm:

- Lines receding into the distance make simple questions hard to answer. The authors' chart of birth rates by age is unreadable in 3D and easy in 2D.
- The end cap of every bar is the same size, so small bars look larger than they should. In stacked bars, the visible part of one depends on the length of the next.
- Perspective makes near things bigger. In a 3D pie chart of an Ontario poll, the party in front had 35% of the vote and 47% of the surface, and the party behind had 40% of the vote and 32% of the surface. The ink reversed the election.

They are not fond of ordinary pie charts either, since angles are harder to compare than heights.

## In practice

- Before looking at the shape, read the axes: where they start, which way they run, and whether the steps are even.
- If it is a bar chart, look for zero. If it is a line graph, ask whether the scale suits the change being discussed.
- If there are two vertical axes, treat any apparent match as unproven, and imagine sliding one line up and stretching it.
- Ask for a longer time range, and for the raw points behind an average.
- Ask whether the areas are in proportion to the numbers.
- When you draw a chart yourself, leave out the third dimension, the decoration and the borrowed shapes.
- When a chart misleads you, remember that it may be a mistake.

# 8. Calling Bullshit on Big Data

How much of the excitement about artificial intelligence should you believe, and how can someone who doesn't program judge it? The chapter's answer is that machine learning is powerful but completely dependent on its data. So look at what the machine was taught with and at what people conclude from its results. Most failures are in one of those two places.

## The same story, fifty-five years apart

In July 1958 *The New York Times* reported that the US Navy had the beginnings of a computer that would walk, talk, see, write, reproduce and be conscious. The thing itself was the **perceptron**, a simple circuit that imitates a nerve cell: numbers go in and a 0 or a 1 comes out. Its inventor, the psychologist Frank Rosenblatt, promised that perceptrons would recognise faces, translate speech and explore the stars. In December 2013 the same newspaper ran much the same story again, about machines that would soon see, speak and listen.

The hype never went away. But Rosenblatt deserves credit, the authors say, since many of his predictions came true, and perceptron-like circuits underlie today's neural networks. In their view the great advances came mainly from far more data and computing power, and not from a basically new method. So machine learning lives or dies by its data. No algorithm can spin flax into gold, and anyone who says that theirs can make up for bad data is bullshitting.

## How a machine learns

In ordinary programming, you give the computer a program and some data, and it gives you results. In **machine learning** you give it **training data** and the correct **labels** (this one is a cat, that one a dog), and it produces a *program*, which you then use on **test data** that it has never seen.

So you rarely need to understand the algorithm to judge the claim. (With "deep learning", not even its makers fully understand the program that comes out.) Look at the data and the labels. Computer scientists have a phrase for it, **garbage in, garbage out**.

Hype does harm of its own. It creates unreasonable expectations, encourages careless research, threatens privacy and points policy in the wrong direction. As the researcher Zachary Lipton puts it, officials meet to discuss the rights of robots when they should be discussing discrimination by algorithms. In 2017 Elon Musk warned American governors about a threat to civilisation, and *Fast Company* reported that Facebook's chatbots had invented a language of their own and had been shut down. The actual conversation was gibberish: a bot repeating that balls have zero to me to me to me. The researchers weren't frightened. The bots simply weren't learning to talk like people, and the project went on.

## A success: reading the post

The best machine learning can be dull. The US postal service handles half a billion items a day, and its system reads 98% of handwritten addresses correctly. The rest go to a centre in Salt Lake City, where the fastest employee deciphers one every two seconds.

How does a computer read a 4? It stores the image as a grid, here 28 by 28, of 784 numbers, and learns what patterns of numbers go with each digit from the MNIST collection of 70,000 labelled digits. It works because the examples are plentiful, the labels are not in doubt, and there are only so many ways to write a digit. Even here you must take care: Europeans put a hook on the 1 and a bar across the 7, so training on American handwriting alone would lead to mistakes.

Compare that with recognising fake news. The answer isn't visible in the text, people disagree about the labels, and the stories keep changing, so that last year's examples may be out of date.

## Overfitting

A machine can score perfectly on its training data by memorising it, accidents and errors included. The real test is new data. If performance drops sharply there, the model is **overfitting**: it has treated noise as if it were information.

The book shows this with a hundred dark and light dots. A winding boundary puts every dot on the right side. On a hundred new dots it makes twenty mistakes. A plain straight line gets seventeen wrong the first time and only eleven the second. Complicated models fit the past better, and simpler ones often predict better. But a model can also be too simple and miss real patterns, which is called **underfitting**. An astronomer doesn't memorise every position of the planets but finds the laws that generate them.

## Garbage in

This is where the worst mistakes are made and where an outsider can help most. In Chapter 3 a machine that was meant to find criminals learned to find people who weren't smiling. It didn't know that it was supposed to be looking for crime. It only had to separate two piles of pictures. Charles Babbage was asked in the nineteenth century whether his machine would give right answers from wrong figures, and couldn't understand the confusion that would lead someone to ask.

The authors regret that new algorithms are glamorous while research on choosing good, representative data is not. To question an AI start-up, it is often enough to ask three things:

1. Where did the training data come from?
2. Who labelled it?
3. How representative is it?

If the answers are good, go to the other end and ask what is being concluded from the results.

## The "gaydar" machine

In 2017 newspapers reported that Yilun Wang and Michal Kosinski, at Stanford, had built an AI that could tell from a photograph whether someone was gay. They had trained a network on photos of nearly 8,000 men and 7,000 women from a dating site. Shown one gay and one straight person, it picked correctly more often than chance and more often than people did. Many commentators asked whether such research was ethical. The authors say that the first question should have been whether it was any good. They pass over problems with the data and examine the two conclusions.

**Conclusion 1: the computer sees features that people can't.** It may, but the results don't show it. The contest wasn't fair, since the machine had studied thousands of pictures and the people had almost no practice. More important, people are bad at combining many clues into a probability. Suppose that a computer watched millions of games of blackjack and then beat casual players. You would not conclude that it can see marks on the backs of the cards. You would conclude that amateurs make poor bets. In the same way, a person sees the cap, the sideburns or the piercing perfectly well, but doesn't know how much weight to give each.

**Conclusion 2: the differences come from hormones before birth.** The researchers said that their results strongly support a theory in which exposure to hormones in the womb shapes both sexual orientation and the face. Extraordinary claims need extraordinary evidence, and here there is hardly any. The photographs were chosen by the people in them. Grooming, clothes, lighting, angle and choice of picture could all produce the differences. Even if the shapes of faces did differ, there could be many causes: genes, the environment, diet, how people are treated.

The passage contains an important general point. Evidence *consistent* with a theory isn't strong evidence for it. A strong test puts the theory at risk, so that some result would have counted against it. Had no difference been found, defenders of the theory could have explained that away.

The simplest account is that people are poor at combining clues, and that sexual orientation influences how people present themselves. Both are already well known, and together they can account for the results.

## How machines think

You can question the data or the conclusions without opening the black box. Finding out *how* a system decides is much harder.

**Wolves and huskies.** Carlos Guestrin and colleagues looked at what a program was using to tell wolves from huskies. It was ignoring snouts, eyes and fur. The wolves in its pictures were mostly standing in snow, and it had learned to detect snow.

> **Fact check.** The researchers were not caught out by the snow. They [built the faulty program on purpose](https://arxiv.org/abs/1602.04938), from 20 pictures picked so that every wolf stood in snow and no husky did, to see whether people would notice. Of 27 students with training in machine learning, 10 trusted it at first, and only 3 did once they were shown what it was looking at. The lesson still holds, and the X-ray study below is a case where it happened by accident.

**X-rays.** John Zech and colleagues found that programs for spotting pneumonia did well in the hospitals where they were trained and badly elsewhere. They were using clues such as the word PORTABLE printed on the image, because portable machines are used for patients too ill to be moved. The clue was real, but it told doctors nothing new and wouldn't work in another hospital.

**Machine indoctrination.** Machines also take on human prejudice through the data. The news organisation ProPublica and others showed that programs used in criminal sentencing marked black defendants as future criminals at nearly twice the rate of white ones. Automated lenders charge black and Latino applicants more. Hiring software at Amazon and elsewhere preferred men. It isn't enough to remove race or sex from the data, because other things stand in for them. A women's college or a women's society on a CV reveals the applicant's sex.

> **Fact check.** The "twice the rate" figure is about mistakes. In [ProPublica's analysis](https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing), 44.9% of the black defendants who did *not* reoffend had been marked as higher risk, against 23.5% of the white ones. Overall, the program was wrong about equally often for both groups. When two groups are rearrested at different rates, [no score can be fair in every sense at once](https://pubmed.ncbi.nlm.nih.gov/28632438/), so better data alone won't solve this. Somebody has to decide which kind of mistake is worse. The program was also [no more accurate than people with little or no training](https://pubmed.ncbi.nlm.nih.gov/29376122/) in the subject.

Two principles are proposed in response:

- **Algorithmic accountability**: whoever uses an algorithm is responsible for the decision, and can't say that the computer did it.
- **Algorithmic transparency**: people affected have a right to know why. This is hard to honour. Algorithms are trade secrets, and secrecy also makes them harder to game. Even if all the details were published, nobody might be able to explain a particular decision.

Philosophers define knowledge as justified true belief. The machine may be right and still have no justification to offer. Society has to decide where it will accept that trade of openness for efficiency.

## How machines fail: Google Flu Trends

In 2009 a paper in *Nature* showed that Google searches could track flu across the US faster and more cheaply than the official system. It was hailed everywhere. Chris Anderson of *Wired* wrote that with this much data the numbers speak for themselves and the scientific method isn't needed.

By 2014 the estimates were out by a factor of two and getting worse, and Google closed the project. In hindsight the reasons were plain:

- **There was no theory.** The program simply looked for searches that rose and fell with flu. "High school basketball" was among the top 100 predictors, because it is a winter sport.
- **Behaviour changed.** Google began suggesting searches as you type, which changed what people searched for.
- **It was overfitting.** It fitted the first years very well and couldn't generalise.

Without a theory, a prediction rests on mere correlation.

The **curse of dimensionality** makes it worse. Every variable you add demands far more data if you are to tell real skill from luck. With enough variables, something will fit by chance. The record of the New York Yankees might seem to improve a forecast of the stock market for three months, and it will fail in the next three. A model that uses ten thousand genes would need millions of patients.

The authors don't oppose using data for health, if it is collected legally, with consent and with care for privacy. They oppose the belief that something magical appears when there is enough of it. A larger pile of data is only larger, and not thereby better.

They end with a joke. In 2014 a prize was offered for the first AI to give a TED talk that earns a standing ovation. They doubted that anyone would claim it soon. A talk like that takes sound-bite science, management jargon and optimism in exactly the right mixture, delivered with conviction, and humans, they wrote, are far better bullshitters.

> **Later research.** The joke aged quickly. In a [2025 experiment](https://pubmed.ncbi.nlm.nih.gov/40389594/) with 900 people, GPT-4 was given a few facts about the person it was debating. Where one side was more persuasive than the other, it was the machine 64% of the time. Bergstrom and West now teach [a follow-up course](https://thebullshitmachines.com/lesson-2-the-nature-of-bullshit/) on systems such as ChatGPT. They call them bullshit machines in the exact sense of Chapter 3, because they are built to sound convincing and have no way of knowing what is true.

## In practice

- Ask of any AI product where its training data came from, who labelled it, and how closely it resembles the people or cases it will be used on.
- Ask how it performed on new data, from somewhere else, and not only on the data it was trained with.
- Look for a shortcut that it might be using, such as a background, a label or a time of year.
- Keep the result separate from the story told about why it works.
- Ask whether the evidence could have come out against the theory.
- Prefer a simple model you can understand, unless a complicated one does clearly better on fresh cases.
- Hold people, and not algorithms, responsible for decisions.

# 9. The Susceptibility of Science

If science is our best tool against bullshit, why is there bullshit in science? The chapter argues that science is a human institution, run by people who want recognition as well as truth. It explains why many published results can't be repeated, what a p-value does and doesn't mean, why journals print a biased selection, how the press makes it worse, and how to judge a paper. It ends by insisting that science works all the same.

## Scientists are people

Science is, the authors say, humanity's greatest invention. It is also a haphazard collection of customs, built on the psychology of one species of ape. Its strength is that it corrects itself, because every claim can be challenged. But that isn't a guarantee against error. The Earth-centred universe, the canals of Mars and cold fusion were all scientific claims.

The philosopher Philip Kitcher distinguishes scientists who are **epistemically pure**, who care only for truth, from those who are **epistemically sullied**. Every living scientist is the second kind, which isn't an insult. They are curious, and they also want to impress their colleagues, be promoted and be first. Credit goes to whoever publishes first, which is known as the **priority rule**.

Papers are supposed to be new, relevant, complete and correct, and **peer review**, in which other experts read a paper before it is published, is meant to ensure this. Journals form a ladder of prestige, down to those that will print anything for a fee. Rewarding prestige is a clever arrangement, since it makes people share their findings and avoid duplicating work.

Mistakes do get corrected. In 1989 Martin Fleischmann and Stanley Pons announced that they had produced nuclear fusion at room temperature. Other laboratories tried and failed, and within a year the matter was settled. Deep beliefs can change as well. Biologists used to think that genes were the only thing inherited, until work on **epigenetics** suggested that parents can also pass on information about which genes to switch on.

> **Fact check.** Whether people inherit such information is still disputed. A [2018 review](https://pubmed.ncbi.nlm.nih.gov/30061690/) says that it has been seen in plants, worms and flies. In mammals, and above all in humans, it remains controversial, because it is so hard to separate from the effects of genes, surroundings and culture.

## The replication crisis

Around 2000, good work by respected people began to fail when others repeated it.

| Field | Repeated successfully |
|---|---|
| Important cancer biology papers, tested by a company's scientists (2012) | 6 of 53 |
| High-profile experiments in social psychology (Open Science Collaboration) | 39 of 100 |
| Papers in leading economics journals | 11 of 18 |

> **Later research.** Later projects have found much the same, if less extreme than 6 in 53. For [cancer biology](https://pubmed.ncbi.nlm.nih.gov/34874005/), 40% of the positive effects tested held up on most of the main measures, and the typical effect was 85% smaller than first reported. For the [social and behavioural sciences](https://pubmed.ncbi.nlm.nih.gov/41922700/), about half of 164 papers from 2009 to 2018 held up, with a typical effect less than half the original size.

Fraud gets the headlines. The psychologist Diederik Stapel invented data for dozens of experiments, and has had 58 papers retracted. But fraud might account for one failure in a thousand, and not for half. To see the main cause you need to understand p-values.

## The prosecutor's fallacy

The authors tell a story. Four paintings are cut from their frames on a guarded train. The only clue is a fingerprint. The police search a database of fifty million people and find a match, a shy biologist who was alone in the mountains studying grouse. The prosecutor tells the jury that the chance of two different prints matching this well is one in ten million.

You are defending him. You ask how many people are in the database, and draw a table:

| | Match | No match |
|---|---|---|
| **Guilty** | 1 | 0 |
| **Innocent** | 5 | 50,000,000 |

With fifty million people and a one in ten million error rate, about five innocent people will match. So a person found by searching the database has about a one in six chance of being the thief.

Two questions have been confused. Each is a **conditional probability**, the chance of one thing given another:

- the chance of a match, given that he is innocent: one in ten million;
- the chance that he is innocent, given a match: five in six.

Taking the first for the second is the **prosecutor's fallacy**. A footnote shows that it isn't only fiction. A facial recognition system tested by London's police was said to be wrong only 0.1% of the time, but of 22 people stopped because of it, 14 were the wrong person. In the hunt for the Golden State Killer through a family-history website, the police at first suspected the wrong relative.

## What a p-value is

As a boy Bergstrom tried mind-reading with playing cards. By guessing, you should get 13 suits right out of 52. Suppose that he got 19. The **null hypothesis** is that he was only guessing. The **alternative hypothesis** is that something else was going on. The chance of 19 or more by pure guesswork is 4.3%, so p = 0.043.

A **p-value** is the probability of getting data at least this extreme *if the null hypothesis were true*. It is not the probability that the null hypothesis is true. A p-value of 0.043 does not mean being 95.7% sure of telepathy. That is the prosecutor's mistake again.

What we want to know is the chance that the hypothesis is true, given the data. That depends on how likely it was before the experiment, and people disagree about that. So scientists report what they can calculate.

- If the alternative is that two children in Michigan were the first people ever to demonstrate telepathy, it remains absurd even after 19 correct guesses. Luck is far more likely.
- If the alternative is that his friend, a known cheat, was lying about the score, you would nod at once.

The press gets this wrong constantly. When evidence for the Higgs boson was announced in 2012, *National Geographic* wrote that scientists were more than 99% sure. The authors say that the correct report would have been a p-value of 0.01, which is a different statement. In 2019 CNN turned a p-value into a one-in-a-trillion chance that anything but a new force of nature was responsible. The point to remember: an unlikely idea is still unlikely after one experiment with a low p-value.

> **Fact check.** The p-value for the Higgs boson was nowhere near 0.01. In [one team's paper](https://arxiv.org/abs/1207.7214) the chance of background noise alone producing the signal was 1.7 in a billion, and the [other team](https://arxiv.org/abs/1207.7235) reported a similarly strong five-sigma result. So "more than 99%" understated the evidence. The authors' point stands all the same: such a figure is the chance of the data if there were no new particle, and not the chance that there is none.

## P-hacking

By convention, a result with p below 0.05 is called **statistically significant**. The number is arbitrary. Journals and readers prefer positive results. Negative ones are dull, they may only mean that the experiment was badly done, and there is no end of things that aren't true ("Tulips bite").

So researchers are tempted. **P-hacking** means trying different tests, measures or groups until the p-value slips under 0.05. Suppose you want to know whether elections affect the use of painkillers. Which elections? Which drugs? Men, women, or both? What ages? Before or after? There are so many combinations that one is bound to look significant.

It seldom feels like cheating. You have spent months on it, and the result is nearly significant. You collect a little more data and stop when p drops below 0.05. You try another test. You notice that it works for men, and persuade yourself that you meant to study men all along. The remedy is to say exactly what you will test *before* you look at the data, or to use a stricter standard when testing several things.

To show how strong the effect is, Joseph Simmons and colleagues proved something impossible. In a randomised experiment, people who listened to "When I'm Sixty-Four" by the Beatles turned out to be a year and a half *younger* than those who heard another song, with p below 0.05. They managed it by picking which background facts to adjust for and by stopping at the right moment, and an ordinary report wouldn't have revealed either.

## Publication bias

Nobody even needs to cheat. Imagine a thousand perfectly honest researchers who test a thousand false ideas. About fifty will get p below 0.05 by chance. Those fifty publish. Most of the other 950 put the work in a drawer. A reader finds fifty studies in favour and a handful against, and draws the wrong conclusion.

This is **publication bias**, or the **file drawer effect**, and it is selection bias in the scientific literature. It is Goodhart's law as well: once p below 0.05 became the ticket to publication, it stopped being a good measure of evidence.

## Are most published findings false?

In 2005 John Ioannidis argued exactly that, in a famous paper. To follow him you need the **base rate fallacy**.

A patient without the typical rash tests positive for Lyme disease. The test gives a false positive 5% of the time. Most people, and many doctors, would say that he is about 95% likely to have it. But suppose that only one person in a thousand has the disease. Of 10,000 people tested, 10 have it and about 500 without it will test positive too. He has less than a 2% chance. Now take *Helicobacter pylori*, a stomach germ carried by about 20% of the group being tested. A test with the same error rate gives 2,000 true positives and 400 false ones, so five in six of those who test positive really have it. The rarer the thing, the less a positive test means.

Ioannidis said that scientific hypotheses are like Lyme disease: mostly wrong, so that most positive results are false alarms, and those are what gets published. The authors accept the mathematics and dispute the assumption. Scientists choose what to test, and they have every reason to choose ideas that have a fair chance of being right. That makes science more like the stomach germ. They think he is too pessimistic.

## What is in the drawer

How bad is it in practice? About 15% of published results are negative over all of science, 10% in biomedicine and 5% in social psychology. But we need to know how many negative results are *not* published.

Erick Turner of the US drug regulator, the FDA, found a way. Every drug trial must be registered with the agency and its results reported to it, whether or not they are published. He took 74 trials of 12 antidepressants:

| | Positive | Questionable or negative |
|---|---|---|
| What the FDA saw (74 trials) | 38 | 36 |
| What journals published (51 trials) | 48 | 3 |

Half of the trials succeeded, and 94% of published papers reported success. Most of the disappointing trials were never published, and of the 14 that were, 11 were rewritten to look positive. The authors warn that drug trials may not be typical of science.

> **Later research.** Reporting has improved, and the drugs do beat a placebo. For four newer antidepressants, [47% of the disappointing trials](https://pubmed.ncbi.nlm.nih.gov/35045113/) were reported openly, up from 11% for the older ones. A [2018 analysis of 522 trials](https://pubmed.ncbi.nlm.nih.gov/29477251/), which hunted for unpublished results as well, found that all 21 drugs it covered worked better than a placebo, by varying amounts.

They compare it to an iceberg: you see only the part above water. **Meta-analysis**, which combines many studies on a question, can sometimes estimate the size of what lies beneath.

## Clickbait science

Scientists and the public disagree widely: 88% of members of a large American scientific society think genetically modified food is safe to eat, against 37% of adults. On whether climate change is mostly caused by people, it is 87% against 50%. Some of the gap has been manufactured. Tobacco companies, oil companies and religious groups have all paid to spread doubt. The really big cover-ups, the authors say, happen in the open. The evidence is there for all to see, and the trick is to offer people other reasons to explain the smoke.

But some of the blame belongs to science and its reporters.

- **They report the breakthrough and not the retraction.** Of more than 5,000 papers on the risk of disease, 156 were covered in the press, and all of these reported a link. Later research contradicted 35 of them. Those 35 had produced 234 news stories. Only four stories said that the claim had failed.
- **They treat one study as a fact.** An experiment isn't a stamp to add to an album. It is an argument for a hypothesis, to be weighed with others. So a new study of red wine should shift your opinion a little. Because the press reports each as news, wine seems to be good one week and bad the next, and people lose patience with science.
- **Cafeteria science.** Writers choose the studies that make a good story and leave the rest. Scientists do it too. In 1980 a hundred-word letter reported that addiction was rare among hospital patients given narcotics. After OxyContin was launched, it was cited again and again as proof that such drugs rarely cause addiction, and some scholars blame it for part of the opioid crisis. In 2017 the journal placed a warning above it.
- **They pick the surprising.** What you hear about isn't a random sample, even of published work.
- **Press releases** leave out caveats, give advice too strongly, turn correlations into causes and apply animal results to people. Hurried reporters copy them.

In 2015 the astronaut Scott Kelly spent months in space. NASA announced that 93% of his genes had returned to normal and that 7% pointed to longer-term changes. CNN, *Newsweek* and *Today* said that his DNA no longer matched his identical twin's. That fails the simplest check: a chimpanzee's DNA differs from ours by only 2%. His genes hadn't changed. What had changed was how active some of them were, which is ordinary. The corrections reached far fewer people than the story.

## The market for bullshit science

Scholars write for nothing, publishers sell the journals to libraries, and some journals charge the *author*. That isn't wrong in itself. **Open access** journals do it so that anybody in the world can read the paper free. But it changes the incentives. A journal that lives on subscriptions must be worth reading. A journal that lives on fees only has to accept papers.

**Predatory publishers** will print anything for money, with little or no review. They take tens of millions of dollars and have filled the literature with unreliable papers. Weak academics use them to lengthen their CVs. So do climate sceptics, opponents of vaccines and sellers of miracle cures, who can then point to a "peer-reviewed" study.

They look for customers by flattering spam. The editor John McCool responded to an invitation from a urology journal with a case report of "uromycitisis", a disease made up in an episode of *Seinfeld*, and retold the plot as a medical history. It was accepted within days, subject to a fee of $799, which he never paid.

## How to judge a scientific paper

First, any paper can be wrong. Linus Pauling won two Nobel Prizes and was wrong about the structure of DNA and about vitamin C. *Science* published a paper on a form of water that doesn't exist, and *Nature* one that seemed to support homeopathy.

Second, peer review is not proof. Reviewers check that methods are sensible and that conclusions follow. They don't repeat the experiment, and they can't catch every mistake or a well-hidden fraud.

So you can't be sure that a paper is correct. You can judge whether it is **legitimate**: written in good faith, done with proper methods, and taken seriously by others in the field. The checks are:

1. **Look at the journal and the publisher.** Rankings based on citations are a rough guide. (As a rule of thumb, the authors call an impact factor of 1 decent and one of 10 outstanding, though this varies by field.)
2. **Ask whether the claim fits the venue.** A table of frogs' weights belongs in a small journal. A paper there showing that Neanderthals survived until the Hundred Years' War doesn't, because if it held up a great journal would have wanted it. In 2012 Dr Mehmet Oz promoted green coffee extract for losing weight, from a study in an obscure journal with sixteen people in it. It was later retracted.
3. **Check for a retraction or correction** on the publisher's site or in PubMed.

## Why science works

After all this the authors give their reasons for trusting science as a whole:

- Researchers mostly test ideas that have a decent chance of being true.
- Science is cumulative. If a result is false, those who try to build on it will fail and go back to check.
- Tests usually look for the *direction* of an effect. If a drug seems to help in some studies and harm in others, it is probably noise.
- Once something is accepted, a result that contradicts it becomes interesting and easy to publish. (They give the constancy of the speed of light as an example.)
- And it plainly does work. It has given us technology that our great-grandparents would have thought magical.

Individual papers may be wrong, and the institution is still strong.

## In practice

- Don't change your mind because of one study. Ask what the rest of the research says, and look for a meta-analysis.
- Read "p < 0.05" as "this would be unusual if nothing were going on", and never as "95% likely to be true".
- Before believing a positive test, medical or otherwise, ask how common the condition is among people like you.
- Weigh a surprising result against how likely it seemed beforehand.
- Compare the size of the claim with the reputation of the journal, and look at how many people took part.
- Check whether a paper has been corrected or retracted before relying on it.
- Try to find the original study behind a news story, or at least the press release.
- Don't let these faults push you into rejecting science. They are reasons to read it carefully.

# 10. Spotting Bullshit

Which habits will keep you from being fooled? The chapter gives six, shows each at work on a real claim, and then lists what to do online. Spotting bullshit, the authors say, is like watching the road while you drive: it becomes automatic with practice.

It opens with a photograph from September 2017. Michael Bennett of the Seattle Seahawks appeared to be waving a burning American flag in the changing room while his team cheered. It was a poor fake. The flag had been pasted into a two-year-old picture of the team celebrating a win. But players were kneeling during the anthem to protest against police brutality, and the picture matched what angry people already believed. Anger stopped them from looking closely.

## 1. Question the source of information

Journalists learn to ask three questions:

1. **Who is telling me this?**
2. **How do they know it?**
3. **What are they trying to sell me?**

We ask these without effort when a used-car salesman tells us about the little old lady who drove only to church. We should ask them when reading the news or health advice.

The authors apply them to a claim that crystals store all the information they have ever met and pass it on. *Who?* A former fashion stylist who calls herself a shamanic healer, interviewed on the website of Goop. *How does she know?* She says that she began to hear voices in a shop in Brooklyn, consulted a psychic, and studied with healers. *What is being sold?* She sells crystals and crystal readings, and Goop sells a bag of eight stones for $85, blessed and "tuned".

People may be selling goods, or they may be selling an idea, a viewpoint or an action. Everybody is selling something. The three questions settle the Bennett photograph too. It came from a page called Vets for Trump. No journalist, player or member of staff had mentioned such an event. And it was selling the idea that the protesters hated their country.

## 2. Beware of unfair comparisons

Headlines in 2018 said that airport security trays carry more germs than toilets. The study had looked only at viruses that spread by coughing and by touch. Naturally there are more of these on trays. Toilets have plenty of germs, but of kinds that weren't counted. The toilet was there for shock.

A list of "America's most dangerous cities", based on FBI figures, had St Louis and Detroit at the top. Bergstrom was born in one and spent his teens around the other, and he asked whether the comparison was fair. Crime tends to be higher in an old city centre than in its suburbs. City limits are political lines. Some take in only the centre and some include the suburbs. So a tightly drawn city should look worse.

The authors tested the idea. For each large city they worked out what share of the whole metropolitan area lives inside the city limits, and compared that with the rate of violent crime. The smaller the share, the higher the crime rate tended to be. Real differences in crime matter, but so does where the line is drawn. The boundaries explain only part of it (about 17% of the variation). The FBI itself warns against such rankings.

The rule is that **a ranked list means something only if the things on it are directly comparable**.

## 3. If it seems too good or too bad to be true…

In March 2017 NBC News tweeted that applications by international students were down nearly 40%. President Trump's travel ban might well discourage some, but 40% seemed enormous, and most applications had been due before he took office. So the authors **dug to the source**.

- The *tweet* said that applications were down **by** 40%.
- The *news story* said that applications were down **at** nearly 40% of universities. That is quite different, since the fall at each could have been tiny.
- The *original report* said that they were down at 39% of universities and **up at 35%**. So the figures showed no clear change at all.

The story was true and still bullshit, because it left out the other half. Whoever wrote the tweet then turned "at" into "by". The rule works especially well on social media, where the posts that spread most are the most extreme.

## 4. Think in orders of magnitude

A good lie is made to be plausible. Bullshit often isn't, because its author doesn't care, so a rough sense of size will catch a lot of it.

A mailing from *National Geographic* said that nine *billion* tons of plastic enter the ocean each year. There are fewer than eight billion people. Does each of us throw in more than a ton? The true figure was nine *million*. Someone had probably mistyped it. The mistake helps nobody and damages a good cause.

**Fermi estimation**, named after the physicist Enrico Fermi, means breaking a question into parts and guessing each to the nearest power of ten. Suppose that a friend says there are 121,000 men called John Smith in the UK:

1. How many people live in the UK? Nearer 100 million than 10 million or a billion.
2. How many are called John? One in ten is far too many, one in a thousand too few. Say one in a hundred, which makes a million.
3. How many are called Smith? Again about one in a hundred, which makes 10,000.

The real number is about 4,700. The estimate is out by a factor of two, which doesn't matter, because the claim is out by more than ten. Being content with the nearest power of ten lets you think quickly with what you already know.

Two public examples follow.

**Rocks and the rising sea.** In 2018 the congressman Mo Brooks suggested that the sea was rising because rocks fall into it, and mentioned the White Cliffs of Dover. If the whole of the cliffs, ten kilometres long and a hundred metres high, fell in tomorrow along with a kilometre of the land behind them, that would be a billion cubic metres. Spread over the oceans, it would raise them by three thousandths of a millimetre, about a thirtieth of the width of a hair. The ordinary yearly erosion, by the authors' estimate, raises the sea by about the size of one water molecule.

> **Fact check.** The second sum is ten times too high. A strip 10 kilometres long, 100 metres high and 1 centimetre deep is 10,000 cubic metres. The book multiplies by a kilometre where it should use the height of the cliffs, and gets 100,000. The yearly rise would be about a tenth of the size of a water molecule, which only makes the authors' case stronger.

**Food stamp fraud.** Fox News reported that fraud in the US food stamp programme had reached a record $70 million, and asked whether the programme should be scrapped. Roughly 10% of 300 million people get this help, at around $1,000 a year each, which makes $30 billion. Fraud would then be about 0.2%, and with the true figures under 0.1%. Shops lose 1% to 3% of their sales to theft and fraud. In fact Fox's figure was too *low*. The government estimated about $900 million a year lost to one kind of fraud alone, which is still in the normal range for shops. If you are going to invent a number, the authors say, invent one that helps your argument.

## 5. Avoid confirmation bias

**Confirmation bias** is the tendency to notice, believe and pass on what agrees with what we already think. The writer Neil Postman said that at any time the main source of bullshit you have to deal with is yourself.

A friend of the authors posted two word clouds from a study of nearly 900 letters of recommendation for jobs in chemistry. The words for men were "excellent", "superb" and "outstanding". The words for women were "hardworking", "dependable" and "diligent". It was shared over 2,000 times, because it fitted a real and familiar injustice. The authors believe that bias against women in universities is real, and that was why they were careful. The pattern was also too perfect, since human behaviour is noisy and there was no overlap at all.

They found the paper. The clouds showed the words that the researchers had *chosen to look for*. They were the hypothesis and not the result. The letters turned out to be more alike than different. Of the groups of words tested, only the "standout" words appeared more for men.

## 6. Consider multiple hypotheses

A true fact can come with a false explanation. In May 2018 Roseanne Barr posted a racist tweet, and ABC, which belongs to Disney, cancelled her show. Reuters reported that Disney's shares were down 2.5% "after" the cancellation. They had fallen *before* it, along with the whole market. And the show earned about 0.1% of Disney's revenue, so how could losing it take 2.5% off the company?

The story felt right because it was the most talked-about thing connected with Disney that day. But an explanation that fits the facts isn't thereby the right one. It may be a small part of the truth or no part. So whenever you want to explain something, write down as many possible explanations as you can.

## Online: ten habits

On social media each of us does the job that editors used to do, and so each of us can become a carrier. The authors' list:

1. **Corroborate and triangulate.** Search for the claim elsewhere. If nobody reliable has it, be very suspicious, since a real scoop is soon reported by others. Disinformation campaigns may plant the same story in several poor outlets.
2. **Notice where information comes from.** You wouldn't eat a sweet you found in the street. Treat a chart without a source in the same way.
3. **Dig back to the origin.** Read the whole story and not only the headline, then the report behind it, then the data if you can.
4. **Use reverse image search**, for example TinEye or Google's version, to see where a picture has appeared before.
5. **Remember deepfakes.** A photograph no longer proves that a person exists.
6. **Use fact-checking organisations** such as Snopes, PolitiFact and FactCheck.org, and send them things to check.
7. **Know whom you are dealing with.** Look at the web address. A site such as abc.com.co is not abc.com, and a link may not go where it says.
8. **Consider the track record.** Does the site correct its mistakes? What does Wikipedia say about it?
9. **Beware of the illusory truth effect.** The more often you meet a claim, the truer it feels, even when you are studying it as a falsehood.
10. **Take in less.** Let yourself be bored a few times a day. You will be more sceptical with the rest.

Above all: think more, share less. People have learned not to throw litter out of car windows, and we need the same habit online.

> **Later research.** The first habit needs care. In [five experiments](https://pubmed.ncbi.nlm.nih.gov/38123685/), people who searched online to check a false story became more likely to believe it, mainly when the search returned poor-quality sites. So look at who is agreeing, and not at how many. The closing advice has better support. Across [20 experiments](https://pubmed.ncbi.nlm.nih.gov/35484277/), prompting people to think about accuracy cut their willingness to share false headlines by 10%.

## In practice

- Run the three questions (who, how do they know, what are they selling) on the next health claim you read.
- When you feel angry or delighted by a post, take that as the signal to check it.
- Before accepting a ranking, ask how each thing was measured and where its boundary was drawn.
- Compare the wording at each step from tweet to story to report, and look for changes such as "by" and "at".
- Practise one Fermi estimate a day, to the nearest power of ten.
- Check most carefully the claims you hope are true.
- For any striking event, write down three explanations before choosing one.

# 11. Refuting Bullshit

Once you have seen that something is false, how do you say so in a way that works? The final chapter argues that calling bullshit is a public act with consequences. It gives six techniques for refuting a claim, some advice on changing minds, and an ethics for doing it well.

## What it means to call it

The philosopher J. L. Austin pointed out that some sentences don't describe, they *do*. "I resign" and "I name this ship" are **performative utterances**. Calling bullshit is one of these. It isn't a report that you have doubts. It publicly rejects something, and it can be aimed at more than bullshit: at lies, trickery or injustice as well.

That is why it should be done carefully. Spotting is private and protects you. Calling is public and protects your community. Walter Lippmann wrote a century ago that a community without the means to detect lies can't be free. The target should always be the idea and not the person. You will sometimes be the one who is wrong, so learn to take it well. The authors do it to each other every day.

Not everybody wants to do this, and in some cultures it is less acceptable. You can still help by not being fooled, not producing it and not passing it on. If you do call it, you must be right, because someone who is wrong while accusing others is a hypocrite, and there is a thin line between a tough sceptic and a bully.

## 1. Use reductio ad absurdum

This technique, at least as old as Aristotle, accepts your opponent's assumptions and shows that they lead somewhere ridiculous.

In 2004 a short paper in *Nature* drew straight lines through the winning times of men and women in the Olympic 100 metres. Women were improving faster, so the lines crossed, and the authors predicted that women would outrun men by 2156, at about 8.08 seconds against 8.10. Ken Rice, a professor of biostatistics, wrote in to say that they had missed a more interesting race. By the same method, around 2636, both would finish in less than zero seconds.

It is funny, and it is fatal. A model can fit the data very well and be nonsense if it ignores real limits, in this case how fast a body can move.

## 2. Be memorable

Brain scanning compares so many points at once that some will seem active by chance. Some researchers made this vivid by putting a dead salmon in the scanner. They showed it photographs of people and asked what emotions the people were feeling. Without a correction for the number of comparisons, parts of the dead fish appeared to respond. Either they had discovered something remarkable about dead fish, they wrote, or there was something wrong with the statistics.

More technical papers followed and were essential. (One later study suggested that the results of several thousand papers might be in doubt, though experts differ on how serious it is.) But nothing drew attention to the problem as the salmon did. Humour spreads.

## 3. Find counterexamples

At a workshop in Santa Fe, a physicist presented a mathematical model that showed, he said, that any large, long-lived organism must have an immune system with certain features like ours. An immunologist, who had decades of expertise to draw on, simply asked: "But what about trees?" Trees are large and live for thousands of years, and they have none of those features. There was no point in continuing.

If someone claims that A implies B, find one case with A and without B. It isn't necessary to understand the mathematics. A footnote gives a striking case. A conjecture of Euler's stood for nearly two hundred years until 1966, when a computer search found one set of numbers that broke it. It takes a specialist to follow a great proof, and anyone with a calculator can check a counterexample.

If you find a good one, be kind. If the person meant well, help them to recover.

## 4. Provide analogies

Seattle spent $74 million on a congested district, and a local television station reported that journeys were two seconds faster. A waste? The area was growing faster than almost anywhere, and the road now carried 30,000 more cars a day in the same time. When one route improves, drivers move to it until all routes are equal, so the benefit is spread over the whole network. The headline could have been that ten million more trips a year were being made with no delay.

To explain this on television, the authors used baseball. In 2010 the Seattle Mariners renewed the contract of their star pitcher for $78 million, and the team's batting got worse. Nobody would call the contract a waste for that reason, because pitchers aren't hired to bat. In both cases the money was being judged by the wrong measure.

An analogy moves a claim from unfamiliar ground to ground where people trust their own judgement. The seat belt comparison in Chapter 5 did the same for the flu vaccine.

## 5. Redraw figures

If a chart misleads, draw it properly. *The Washington Post* took the flat temperature chart of Chapter 7 and redrew the same data at a sensible scale, and the warming was obvious.

In 2013 Apple's Tim Cook showed a graph of iPhone sales that rose without a pause. It showed *cumulative* sales, and a running total can't go down. The site Quartz redrew it by quarter and showed that sales had fallen for at least the last two.

## 6. Deploy a null model

Bergstrom used a graph in a textbook to show that we slow down with age. It plotted world record speeds for runners of each age, and they fall steadily. He asked his students what might be wrong with it. One noticed something he hadn't thought of. Far more people race in their twenties than in their eighties, and the fastest of a million is likely to be faster than the fastest of a thousand. The records would fall with age even if nobody slowed down.

A **null model** tests such an objection. You simulate a simple world without the process you are interested in, and see whether the pattern appears anyway. The authors simulated runners whose speed doesn't depend on age, with only the number of runners falling. The curve looked much the same.

That doesn't mean that ageing is a myth. It means that *this graph* is not evidence for it. A null model needn't be realistic. It only has to show that the pattern could arise without the cause.

## The psychology of debunking

Some beliefs are part of who a person is. A zoo director asked the authors how he could persuade animal rights campaigners that his zoo helps conservation. If they convinced him, he would still be a scholar. If he convinced them, they could no longer be campaigners. So find a way to separate the claim from the identity. Your uncle can prefer small government and still accept that the climate is warming.

Their tips:

- **Keep it simple.** Falsehoods can be made as simple as you like, and the truth often can't. Stick to the main points and don't win small ones.
- **Take it offline.** Speak to your brother-in-law on a walk and not at the dinner table. In public people dig in. (They admit that there is also a duty to those who might be misled.)
- **Find common ground.** With someone worried about vaccines, begin with how hard it is to do the right thing for your children.
- **Don't overemphasise the myth.** Repetition makes it familiar, so if you must mention it, give a clear warning first. They cite some research which suggests that repeating a myth can strengthen it.
- **Fill the gap.** People dislike a story with a hole in it. Offer another explanation in place of the false one, as a defence lawyer points to another suspect.

> **Later research.** The worry about repeating a myth has largely faded. In [two experiments](https://pubmed.ncbi.nlm.nih.gov/35130012/) with about 900 people, correcting 21 false claims did not strengthen belief in any of them. A [2023 study](https://pubmed.ncbi.nlm.nih.gov/37043493/) repeated myths about vaccines next to the facts, and belief in the myths fell, with no rebound a week later. The researchers advise against holding back a correction for fear that it will backfire.

## How to do it well

**Be correct.** Do the research and check it twice, like a climber with a rope. Ask a friend to attack your argument. The authors have done this for each other for fifteen years.

**Be charitable.** You may be wrong yourself, or have misheard. Don't assume malice when incompetence is enough to explain it, and don't assume incompetence when an honest mistake is enough. Attack the argument and not the person. A neighbour who mentions a study linking vaccines and autism doesn't want to hurt children, and probably doesn't know that it was retracted.

**Admit fault.** When you are wrong, say so quickly and gracefully. Your credibility is worth more than one argument.

**Be clear.** A flood of facts convinces nobody. A clear, jargon-free case takes more work than spotting the error did. You can't do this for everything, so choose your battles, and prepare for those you choose.

**Be pertinent.** Don't be a **"well, actually" guy**. The authors' example is a lunch at which a friend suggests that mammals don't trick others into raising their young because mammals don't lay eggs. "Well, actually," comes the reply, "some do," with a lecture on the platypus. It is true, and it makes no difference to her idea. The two differ in six ways:

| | Someone calling bullshit | A "well, actually" guy |
|---|---|---|
| **Relevance** | Undermines the main claim | Picks on a detail that changes nothing |
| **Speaker's intention** | Answers someone who is deceiving | Contradicts someone speaking in good faith |
| **Objector's motive** | Wants to get nearer the truth | Wants to look clever |
| **Audience** | Protects people who might be misled | There may be no audience to protect |
| **Power** | Often speaks up to the powerful | Often talks down |
| **Judgement** | Decides whether it is worth it | Can't help himself |

Such a person has more in common with a bullshitter, who also wants to impress and doesn't care about the point. The test of success is whether you have made *other* people wiser.

## Start with yourself

Some people will never be convinced, so spend your effort on those who are willing to engage. And come back to Postman's warning that the main source of trouble is you. Humility, and a sense of how hard it is to get at the truth, are what make a person worth trusting.

The authors end by calling this a moral duty. Some bullshit is harmless and some is funny, but much of it damages health, science and democracy. No law and no clever AI will solve the problem. Everybody has to be a little more careful about what they share, and now and then has to say so out loud.

## In practice

- Before speaking up, ask three things: am I certain, does it matter, and is anyone listening who could change their mind?
- Test your objection on a friend first.
- Choose the technique to suit the audience: a counterexample for an expert, an analogy for a neighbour, a redrawn chart for readers.
- Speak privately when you can, and begin with something you both want.
- Give people a better story, and not only a hole where the old one was.
- Before you correct a detail, ask whether it changes the conclusion. If it doesn't, let it go.
- When you are shown to be wrong, say so at once.

# Putting it into practice

The book has no programme of its own. This plan arranges its advice, and the chapter in brackets is where each part comes from.

## The two-minute check, for anything you are about to believe or share

1. **Notice your reaction.** Strong anger, delight or agreement is the signal to slow down (Chapter 10).
2. **Ask the three questions.** Who is telling me this? How do they know? What are they selling? (Chapter 10)
3. **Ask whether it is too good or too bad to be true.** If so, assume that something is wrong until you have checked (Chapters 6 and 10).
4. **Look for a second, independent source** (Chapters 2 and 10).
5. **Go back one step.** From the post to the article, or from the article to the study, and see what changed on the way (Chapter 10).
6. If you can't do this, don't share it (Chapters 1 and 10).

## When there is a number

- Compared with what? What is the rate, and what is the total? (Chapter 5)
- A percentage of what, and is it per cent or percentage points? (Chapter 5)
- If a risk has gone up, up from what base? (Chapter 5)
- Is it the right order of magnitude? Make a quick Fermi estimate (Chapter 10).
- Is somebody rewarded for making this number look good? (Chapter 5)

## When someone says that one thing causes another

- Could it be the other way round? Could something else cause both? Could it be chance? (Chapter 4)
- Did anyone run an experiment, or did they only observe? (Chapters 4 and 6)
- How did these people get into the sample, and who is missing? (Chapter 6)
- Would the pattern appear even if the claimed cause didn't exist? (Chapter 11)

## When there is a chart

- Where do the axes start, and are the steps even? (Chapter 7)
- Do bars start at zero, and is the ink in proportion? (Chapter 7)
- Who chose the time range or the bins, and what would another choice show? (Chapter 7)

## When there is an algorithm or a method you can't follow

- Leave the black box alone. What went in, and who labelled it? (Chapters 3 and 8)
- What came out, and does it support the story being told? (Chapters 3 and 8)
- Was it tested on fresh cases from somewhere else? (Chapter 8)

## When it is a scientific study

- What does the rest of the research say? (Chapter 9)
- How likely was the claim before this study? (Chapter 9)
- How many people were in it, where was it published, and has it been corrected or retracted? (Chapter 9)

## When you decide to speak

1. Check that you are right, and ask a friend to attack your case (Chapter 11).
2. Ask whether the point matters to the conclusion (Chapter 11).
3. Assume an honest mistake (Chapters 7 and 11).
4. Speak privately if you can, start from common ground, and keep it simple (Chapter 11).
5. Use one strong method: a reductio, a counterexample, an analogy, a redrawn chart or a null model (Chapter 11).
6. Offer the better explanation (Chapter 11).
7. If you turn out to be wrong, admit it at once (Chapter 11).

## A month of practice

- **Week 1: sources.** Each day, trace one post or headline to where it started.
- **Week 2: numbers.** Each day, make one Fermi estimate, and turn one total into a rate or one rate into a total.
- **Week 3: causes and samples.** Each day, take one "X causes Y" and write down three other explanations, one of which is about who was studied.
- **Week 4: charts and studies.** Each day, read the axes of one chart aloud, or find the study behind one health story.
- **Throughout:** once a week, apply the same test to something you agree with.

# Key terms

| Term | Meaning | Chapter |
|---|---|---|
| Old-school bullshit | Impressive words with nothing behind them | Preface |
| New-school bullshit | Doubtful claims dressed in numbers, charts and technical language | Preface |
| Theory of mind | The ability to think about what others know and believe | 1 |
| Fake-caching | A raven's pretence of hiding food while it is being watched | 1 |
| Handle | A channel of communication by which others can manipulate you | 1 |
| Paltering | Misleading people with statements that are technically true | 1 |
| Implicature | What a sentence is used to mean, as distinct from what it says | 1 |
| Weasel wording | Using that gap to avoid responsibility | 1 |
| Self-regarding and other-regarding signals | Signals about the sender, and signals about the outside world | 1 |
| Brandolini's principle | Refuting bullshit takes about ten times the energy of producing it | 1 |
| Clicks | What online media live on, in place of a lasting relationship with readers | 2 |
| Forward-reference headline | A headline that hides what the story says so that you will click | 2 |
| Hyperpartisan news | News filtered so heavily through ideology that it often includes falsehoods | 2 |
| Tribal epistemology | Judging truth by who says it and whether it suits your group | 2 |
| Misinformation | False claims not meant to deceive | 2 |
| Disinformation | Falsehoods spread deliberately | 2 |
| Firehose strategy | Propaganda that floods people with contradictory stories until they give up on truth | 2 |
| Bots and counterfeit people | Programs or impostors posing as real members of the public | 2 |
| Triangulate | To check a claim against several independent sources | 2, 10 |
| Bullshit | Language, figures or graphics meant to impress or persuade, with obvious disregard for truth, logic or what is being conveyed | 3 |
| Persuasive and evasive bullshit | The kind that exaggerates authority, and the kind that dodges a question | 3 |
| Black box | A method the reader can't get inside, which shields a claim from question | 3 |
| Association | Knowing one thing tells you something about another | 4 |
| Correlation | Usually a linear association: points close to a slanted line | 4 |
| Correlation coefficient | Its strength and direction, from −1 to 1 | 4 |
| Feedback loop | Two things that each increase the other | 4 |
| Prescriptive claim | Advice on what to do, which needs evidence of cause | 4 |
| Common cause | One thing that produces two others, making them appear connected | 4 |
| Confounded | Describes a relation distorted by a common cause | 4 |
| Post hoc ergo propter hoc | Assuming that what came first was the cause | 4 |
| Spurious correlation | A match that arises by chance and won't last | 4 |
| Data dredging | Comparing so many things that some are bound to match | 4 |
| Probabilistic, sufficient and necessary causes | One that raises the odds; one that guarantees the effect; one without which it can't happen | 4 |
| Manipulative experiment | Changing the suspected cause while keeping everything else the same | 4 |
| Sampling error | A misleading result from a small sample, by chance | 5 |
| Summary statistic | One number, such as a mean or median, that stands for many | 5 |
| Meaningful comparison | What an honest number makes possible | 5 |
| Relative risk | How likely something is in one group compared with another | 5 |
| Percentage points | The plain difference between two percentages | 5 |
| Goodhart's law | Once a measure becomes a target, it stops being a good measure | 5 |
| Mathiness | Formulas that look like mathematics and lack its logic | 5 |
| Dimensional analysis | Checking that the units in a calculation make sense | 5 |
| Zombie statistic | A false or outdated number that is repeated too often to die | 5 |
| Selection bias | When the sample differs systematically from the population | 6 |
| Extrapolation | Applying what you found in one group to another | 6 |
| WEIRD | Western, Educated, Industrialised, Rich, Democratic: the people most studied in psychology | 6 |
| Experienced mean class size | The average as the students live it, not as the brochure counts it | 6 |
| Friendship paradox | Most people have fewer friends than their friends have | 6 |
| Observation selection effect | When being there to observe is linked with what you observe | 6 |
| Berkson's paradox | Selecting on two qualities makes them look opposed among those selected | 6 |
| Data censoring and right-censoring | Losing part of a sample non-randomly; leaving out those whose story isn't finished | 6 |
| Duck | A graphic in which decoration overwhelms the data | 7 |
| Glass slipper | Data forced into a visual form made for something else | 7 |
| Bins | The ranges into which data are grouped for a chart | 7 |
| Principle of proportional ink | A shaded area should be proportional to the number it stands for | 7 |
| Perceptron | A simple circuit modelled on a nerve cell, the ancestor of neural networks | 8 |
| Machine learning | Giving a computer examples and labels so that it produces its own program | 8 |
| Training data, labels and test data | The examples, their right answers, and the fresh cases used to check | 8 |
| Garbage in, garbage out | Bad data give bad results, whatever the algorithm | 8 |
| Overfitting and underfitting | Mistaking noise for pattern; being too simple to see the pattern | 8 |
| Algorithmic accountability and transparency | Users answer for the decision; those affected may know the reason | 8 |
| Curse of dimensionality | Each added variable demands far more data | 8 |
| Epistemically pure and sullied | Caring only for truth; having ordinary human motives as well | 9 |
| Priority rule | Credit goes to the first to publish | 9 |
| Peer review | Checking of a paper by other experts before publication | 9 |
| Epigenetics | Inherited information, beyond the genes, about which genes are active | 9 |
| Conditional probability | The chance of one thing given another | 9 |
| Prosecutor's fallacy | Confusing the chance of a match if innocent with the chance of innocence given a match | 9 |
| Null and alternative hypothesis | That nothing but chance is at work; that something else is | 9 |
| p-value | The chance of results at least this extreme if the null hypothesis were true | 9 |
| Statistically significant | By convention, a p-value below 0.05 | 9 |
| P-hacking | Trying analyses until one passes the threshold | 9 |
| Publication bias, or file drawer effect | Positive results get published and negative ones stay in the drawer | 9 |
| Base rate fallacy | Ignoring how common something is when reading a test | 9 |
| Meta-analysis | A combined analysis of many studies | 9 |
| Cafeteria science | Choosing only the studies that suit the story | 9 |
| Open access | Journals that are free to read, often paid for by authors | 9 |
| Predatory publisher | One that prints anything for a fee | 9 |
| Legitimate paper | Written in good faith, properly done, and taken seriously by the field | 9 |
| Fermi estimation | Breaking a question into parts and guessing each to the nearest power of ten | 10 |
| Confirmation bias | Noticing, believing and sharing what agrees with you | 10 |
| Illusory truth effect | The more often you meet a claim, the truer it seems | 10 |
| Performative utterance | A sentence that does something by being said | 11 |
| Reductio ad absurdum | Showing that an assumption leads to nonsense | 11 |
| Counterexample | One case that breaks a general claim | 11 |
| Null model | A simulated world without the claimed cause, to see if the pattern appears anyway | 11 |
| "Well, actually" guy | Someone who corrects irrelevant details to look clever | 11 |

# The whole book on one page

- **Preface.** The most effective bullshit now comes in numbers and scientific language. Plain logic is enough to question most of it, whichever side it comes from.
- **1. Bullshit Everywhere.** Deception is as old as animals. Theory of mind and language made it an art, and it is everywhere because making it is ten times cheaper than refuting it, and it travels faster.
- **2. Medium, Message, and Misinformation.** The internet pays for clicks and not for accuracy. People share to show where they belong, algorithms hold attention without caring about truth, and money and propaganda fill the gap. Education is the best defence.
- **3. The Nature of Bullshit.** Bullshit aims to impress or overwhelm, with no loyalty to the truth. You rarely need to open the black box. Check what goes in and what comes out.
- **4. Causality.** Two things that go together may be linked in either direction, by a common cause or by chance. Advice needs evidence of cause, and experiments are the best kind.
- **5. Numbers and Nonsense.** A correct number can mislead. Look for a fair comparison, the base rate and the right denominator. Distrust measures that have become targets, fake equations and statistics with no source.
- **6. Selection Bias.** What you see depends on where you look. Ask how the sample was chosen and who is missing, and prefer studies that assign people at random.
- **7. Data Visualization.** Read the axes first. Bars start at zero, ink should be proportional, and ornament, borrowed shapes and extra dimensions hide the data.
- **8. Calling Bullshit on Big Data.** Machines learn whatever is in their data, shortcuts and prejudices included. Question the training data and the conclusions, not the algorithm.
- **9. The Susceptibility of Science.** A p-value isn't the chance of being wrong, journals print the successes, and the press picks the surprises. No single study settles anything, and science as a whole still works.
- **10. Spotting Bullshit.** Question the source, distrust unfair comparisons and things too good or bad to be true, think in powers of ten, check what you want to believe, and look for other explanations. Think more, share less.
- **11. Refuting Bullshit.** Refute with a reductio, a memorable image, a counterexample, an analogy, a redrawn chart or a null model. Be correct, charitable, humble, clear and relevant, and start with yourself.
