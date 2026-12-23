---
title: Algorithms to Live By
author: Brian Christian and Tom Griffiths
year: 2016
summary: What computer science teaches about everyday decisions, from when to stop looking to how to schedule, sort, predict, forget, and get along with others.
---

# The book in brief

*Brian Christian and Tom Griffiths, Algorithms to Live By: The Computer Science of Human Decisions (2016). A chapter-by-chapter summary of the whole book, from the Introduction to the Conclusion, with the most useful of its endnotes. Only the arrangement of the advice in "Putting it into practice" is this note's own; everything else in it is from the book, except the passages marked "Later research" and "Fact check". Those are not from the book. They were added to this note in December 2026, in Chapters 1 to 4, 6, 7, 10 and 11. "Later research" is evidence mostly newer than the book. "Fact check" marks a place where the book differs from its source, or leaves out evidence that disagrees. They cover the clearest cases, not every claim.*

How long should you look before you choose? Should you try somewhere new or go back to the place you love? What should you throw out, and what should you do first? Such questions feel personal, and advice about them is mostly a matter of opinion. Christian, a writer trained in computer science and philosophy, and Griffiths, a professor who studies thought and computation, point out that they are not only human questions. Every computer has to divide limited time, space and attention, and to decide without knowing the future. Computer scientists have spent more than half a century on the same problems. Some they have solved, with proofs; others they have proved can never be solved perfectly, and they have found out what to do instead.

An **algorithm** is only a series of steps, like a recipe. Each of the eleven chapters takes one family of problems, gives the best known method and shows what it means for everyday life. The first six concern choosing, arranging and predicting: when to stop looking (the 37% Rule), new against favourite, sorting, deciding what to keep, scheduling, and predicting from little evidence. The next three concern what to do when a problem is too hard or too uncertain to solve outright: think less, relax the rules, or use chance. The last two concern other people: how to communicate with those who are unreliable, and how to deal with those who are trying to guess what you will do.

Underneath runs an argument about what it is to be rational. We suppose that it means weighing every option and choosing the best, and psychology has told us for decades how badly we do it. But no computer handles a hard problem that way. Faced with too many possibilities, too little information and not enough time, the best algorithms simplify, guess, accept small errors, take chances and stop early. People nearly always face problems of this hard kind. So much of what looks like human weakness (forgetting, impatience, going by instinct, an untidy desk, a fickle youth and a settled old age) turns out to be close to the best strategy. The mistakes say more about the problems than about us.

The authors draw on mathematics, computer science, psychology and economics, and on interviews with the people behind many of the algorithms, whom they also asked how the work had changed their lives. No mathematics is needed to follow it. After reading, you should be able to recognise which kind of problem you are facing and use a rule that suits it; to forgive yourself when the best method fails, as it often must; and to make life easier for others, which the authors call **computational kindness**.

## The big ideas

- **Look at 37%, then leap.** When options come one at a time and cannot be recalled, spend the first 37% of the search only looking, and then take the first that beats everything so far. It works only 37% of the time, and nothing works better (Chapter 1).
- **If you know what good looks like, set a threshold.** With a real yardstick you need not look first. When selling, fix the threshold from the cost of waiting, and do not lower it (Chapter 1).
- **How long you have decides how much to explore.** Try new things early, and go back to favourites late. This is why children flit and old people settle (Chapter 2).
- **The unknown deserves a bonus.** Judge an option by how good it could reasonably be. Optimism is a rational way to keep regret down (Chapter 2).
- **Mess is often right.** Sorting only pays if you search often, and it gets disproportionately harder as the pile grows (Chapter 3).
- **Let go of what you have gone longest without.** It is the best guess at what you will not need; and a pile with the latest on top is a fine filing system (Chapter 4).
- **Choose your measure before your plan.** Every schedule is best for some goal. A good general rule is importance divided by time (Chapter 5).
- **Switching is expensive.** Batch small tasks, set a minimum time for each, and be no more responsive than you need to be (Chapter 5).
- **Predict by kind.** Things with a usual length, things with no typical size and things without memory each need a different rule; knowing nothing, expect as long again (Chapter 6).
- **Thinking more can make you decide worse.** The less certain you are, the simpler you should keep it and the sooner you should stop (Chapter 7).
- **When a problem is impossible, solve an easier one.** Drop a rule, allow in-between answers, or turn rules into prices (Chapter 8).
- **Chance is a tool.** Sample what you cannot analyse, accept near-certainty, and use random jolts to get off a low peak (Chapter 9).
- **Forgive for ever, but ever more slowly.** Double the wait after each failure, and never quite give up. And when there is too much to handle, let some of it drop (Chapter 10).
- **Change the game, not the players.** Sensible people are often trapped by bad rules. Set better ones, and seek out games where honesty wins (Chapter 11).
- **Judge the process and not the outcome; and ask less thinking of others.** The best method can fail, and stating what you want is kinder than saying you don't mind (Conclusion).

## How the book is organised

| Section | What it answers |
|---|---|
| Introduction | What computers have to do with how to live |
| 1. Optimal Stopping | When should you stop looking and choose? |
| 2. Explore/Exploit | Should you try something new or stay with what you like? |
| 3. Sorting | How should you put things in order, and should you bother? |
| 4. Caching | What should you keep, and where? |
| 5. Scheduling | What should you do first, and how do you protect your time? |
| 6. Bayes's Rule | How can you predict from very little? |
| 7. Overfitting | When does more thinking make things worse? |
| 8. Relaxation | What can you do about a problem that cannot be solved? |
| 9. Randomness | When should you leave things to chance? |
| 10. Networking | How do you deal with unreliable people and overload? |
| 11. Game Theory | What should you do when it all depends on what others do? |
| Conclusion | What it all means, and how to be kinder to others and yourself |
| Putting it into practice | The book's advice by situation, with a plan to begin |
| Key terms | Every term the note defines |
| The whole book on one page | A review sheet, chapter by chapter |

# Introduction: Algorithms to Live By

Can the methods that computers use to solve hard problems help a person decide what to do? The authors answer yes, and on three levels: computer science offers direct advice for some everyday problems, a vocabulary for thinking about many others, and a fairer picture of how good human minds already are.

## The apartment hunt

Imagine looking for a flat in San Francisco, where listings vanish within minutes and the first person to hand over a deposit gets the keys. You cannot collect options and compare them at leisure. For each flat you see, you must take it now or lose it for good.

Suppose you care only about getting the best one. Two regrets threaten you: the one that got away, and the one you never looked at. You cannot recognise a good flat without a standard to judge it by, and you cannot form a standard without looking at flats and letting them go. The more you learn, the likelier it is that the best is already behind you.

Most people say the answer is some balance: look at enough places to know the market, then take the first that meets your standard. They are right. What they cannot say is where the balance lies, and there is an exact answer: **37 percent**. Spend the first 37% of your search (eleven days, if you have a month) only looking, with your chequebook at home. After that, commit at once to the first place that beats everything you have seen. This is not merely a sensible compromise. It is provably the best you can do.

The apartment hunt is one case of a family called **optimal stopping** problems. The same shape turns up when you circle the block for a parking space, wonder how long to push a risky venture, wait for a better offer on a house, or date. People agonise over these choices as though each were new. Mathematically, at least, they are solved.

## What an algorithm is

Some problems are forced on everyone because life happens in limited space and limited time. What should you do, and leave undone, today or this decade? How much mess is acceptable? How should new experiences be weighed against old favourites? Computers face the same questions: how to divide their attention, when to switch tasks, how to use a small memory, whether to gather more information or act on what they have. Computer scientists have worked on these for more than half a century.

An **algorithm** is simply a finite sequence of steps for solving a problem, and the idea is far older than the computer. The word comes from al-Khwārizmī, a ninth-century Persian mathematician who wrote a book of methods for calculating by hand (its title also gave us "algebra"). A Sumerian clay tablet four thousand years old describes a method of long division. Nor are algorithms only mathematical: a bread recipe is one, so is a knitting pattern, and so is the exact series of blows with an antler that sharpens a flint tool. People have used them since the Stone Age.

## Three things computer science offers

**Human algorithm design**, the book's subject, means searching for better ways to solve the problems people meet every day. It pays off at three scales:

- **Practical advice.** Optimal stopping says when to look and when to leap; explore/exploit, how to balance the new against the favourite; sorting, how (and whether) to tidy; caching, what to keep in the cupboard; scheduling, how to fill your time.
- **A vocabulary.** Where life is too messy for an exact answer, ideas worked out on simpler versions of the problem still show you what matters in it.
- **A view of the mind.** Seeing thought as a way of solving computational problems changes what we mean by being rational, and bears on the question of how to live.

## Computers are not what we imagine

The obvious objection is that nobody wants to live like a machine. We picture computers as cold and rigid, listing every option and grinding out the one right answer however long that takes. Alan Turing, who first defined computing, did have something like that in mind: his model was a mathematician working carefully through a long calculation.

But that is not how computers now handle hard problems. Arithmetic is easy for them. What is difficult is holding a conversation, repairing a damaged file or winning at Go, where the rules are unclear, information is missing, or an exact answer would mean checking an astronomical number of possibilities. To cope, computer scientists have had to accept chance, trade accuracy for time, and settle for approximations.

That changes the standard against which people should be judged. Behavioural economics has spent decades telling us that we are irrational and error-prone, running on faulty hardware. Yet four-year-olds still beat million-dollar supercomputers at vision, language and working out causes. The authors' account is different: life is full of problems that are simply *hard*, and many of our mistakes say more about the problem than about us. People routinely decide under uncertainty, short of time, with partial information, in a changing world. For some of those problems no efficient method that is always right has been found, and for some there may be none.

The endnotes place this in a tradition. Herbert Simon won a Nobel Prize for the idea of **bounded rationality**, and Turing's colleague I. J. Good distinguished **Type I rationality**, which cares only about the right answer, from **Type II rationality**, which counts the cost of finding it.

The advice that comes out of this does not sound like a mathematician's. Do not always weigh every option. Do not always choose what looks best. Make a mess sometimes. Travel light. Let things wait. Trust your instincts and do not think too long. Relax. Toss a coin. Forgive, but remember. And it comes with proofs.

## How the authors went about it

Brian Christian studied computer science and philosophy and became a writer; Tom Griffiths studied psychology and statistics and is a professor at UC Berkeley who works on the relation between human thought and computation. Since nobody can be expert in every field the subject needs, they also interviewed the people behind some of the best-known algorithms of the past fifty years, and asked how the work had shaped the way they live, from choosing a spouse to sorting socks.

## In practice

- When a decision torments you, ask what *kind* of problem it is. It may be an old one with a known answer.
- Judge your choices by the difficulty of the problem and the time you had, not against a being with unlimited time.
- Do not assume that being rational means considering everything. Often the best method looks at less.

# 1. Optimal Stopping: When to Stop Looking

When options come one at a time, how many should you look at before you choose? Optimal stopping is not about which option to pick but about how many even to consider. The chapter's answer depends on what you know. With nothing to go on but comparison, look at the first 37% and then take the next one that beats them. With real information about the range, skip the looking and set a threshold. And if waiting has a price, set that threshold once and hold it.

## The turkey drop and the secretary problem

American students who go to college attached to someone at home often come back from Thanksgiving single; counsellors call it the "turkey drop". Christian had the worry himself in his first year. How good was his relationship, when he had no other to compare it with? His counsellor's advice was to gather data. But gathering data might cost him the very person he wanted to keep.

The mathematical version is the **secretary problem**. You are interviewing for a job, and you want the single best applicant. The rules are strict:

- applicants arrive in random order, one at a time;
- you can rank those you have seen against each other, but cannot give them scores (mathematicians say you have *ordinal* but not *cardinal* numbers);
- whoever you offer the job to accepts, and the search ends;
- whoever you pass over is gone for ever.

Where the puzzle came from is a mystery. It reached the public in Martin Gardner's *Scientific American* column in February 1960, and the authors dug through Gardner's letters at Stanford to trace it. Each mathematician had heard it from another. The trail seems to lead to Merrill Flood, who also popularised the travelling salesman problem (chapter 8), had a hand in the prisoner's dilemma (chapter 11) and may have coined the word "software". He found the 37% Rule by 1958. The endnotes add that he had posed it at a conference in 1950 as the "fiancé problem", with his daughter taking the minutes: he and his wife disapproved of the older man she was seeing, and he hoped she would think it over in those terms. The puzzle's costume has always followed the times: nineteenth-century lotteries and women choosing suitors, then motorists choosing hotels and men choosing wives, then male bosses choosing female secretaries.

## Why 37 percent

You can fail in two ways. Stop too early, and the best applicant is never seen. Stop too late, and you are waiting for someone who does not exist.

If only the best will do, you should never hire anyone who is not the best so far. But being the best so far is not enough, since the first applicant always is. "Best yet" applicants also become rarer: the second has a 1 in 2 chance of being one, the fifth 1 in 5, the sixth 1 in 6. So they grow steadily more impressive and steadily scarcer.

You might guess at hiring the third best-yet, or the first after a long drought. Neither is optimal. What is optimal is the **Look-Then-Leap Rule**: for a fixed stretch, look and choose nobody, however good; after that, leap at the first person who beats everyone in the look phase.

Small cases show why. With one applicant, hire them. With two, you have a 50% chance whatever you do. With three, the second applicant is where the skill lies: at the first you have no information, at the third you have no choice, but at the second you have some of both. Hire the second if they beat the first, and otherwise take the third, and you get the best half the time, as well as with two. As the pool grows, the point where you should switch settles at 37% (exactly, 1/e, about 36.8%; anything from 35% to 40% does almost as well). This is the **37% Rule**. By a mathematical coincidence, 37% is also your chance of success.

| Number of applicants | Look at this many, then leap | Chance of getting the best |
|---|---|---|
| 3 | 1 (33.3%) | 50% |
| 4 | 1 (25%) | 45.8% |
| 5 | 2 (40%) | 43.3% |
| 6 | 2 (33.3%) | 42.8% |
| 7 | 2 (28.6%) | 41.4% |
| 8 | 3 (37.5%) | 41.0% |
| 9 | 3 (33.3%) | 40.6% |
| 10 | 3 (30%) | 39.9% |
| 20 | 7 (35%) | 38.4% |
| 30 | 11 (36.7%) | 37.9% |
| 40 | 15 (37.5%) | 37.6% |
| 50 | 18 (36%) | 37.4% |
| 100 | 37 (37%) | 37.1% |
| 1,000 | 369 (36.9%) | 36.8% |

So even playing perfectly you fail 63% of the time, which is sobering for anyone looking for "the one". The consolation is that the odds hardly fall as the pool grows. Choosing at random from a million gives you a 0.0001% chance; the rule still gives you 37%. The bigger the haystack, the more the algorithm is worth.

> **Fact check.** The 37% Rule is best only if nothing but the very best will do, so that second best counts as failure. Most searches are not like that. Neil Bearden, whom this chapter quotes on boredom, [worked out the case](https://gwern.net/doc/statistics/probability/2006-bearden.pdf) where what you gain is simply how good your choice is, still knowing only whether each option is the best so far, and with all levels of quality equally common. Then you should look at far fewer: the square root of the number of options, less one. With 100 candidates that means passing over 9 and not 37. Looking first and then leaping still holds; the long look does not.

## Lover's leap: rejection and second chances

Michael Trick, then a graduate student and later a professor of operations research at Carnegie Mellon, applied the rule to his own love life. The 37% can be counted in time as well as people (so long as candidates come at an even rate). If his search ran from 18 to 40, he should switch from looking to leaping at 26.1, and that happened to be his age. So when he met a woman he preferred to everyone before her, he proposed. She said no.

The astronomer Johannes Kepler had the opposite experience. After his wife died in 1611 he courted eleven women. He liked the fourth, was won over by the fifth, and went on looking anyway, half-heartedly, while friends kept introducing candidates. After the eleventh he went back to the fifth, Susanna Reuttinger, who accepted him. They had six children and a notably happy home.

Trick and Kepler each broke one of the secretary problem's assumptions: that nobody refuses you, and that nobody can be called back. Both cases have been solved.

- **When you may be rejected, propose early and often.** If each offer has a 50% chance of being refused, start leaping after a quarter of the search, and keep offering to every best-yet until one accepts. Your chance of ending with the best is 25%.
- **When you can go back, look for longer and keep a fallback.** If an immediate offer is always accepted but a late one is refused half the time, look at 61% before leaping. If nobody in the rest beats them, return to the best who got away. Your chance of success is also 61%.

So Kepler's restlessness, which he reproached himself for, was part of the right strategy for someone who could go back. (The endnotes add a catch: if people's willingness fades the longer you leave it, being able to go back is worth nothing.) Trick's story ends well too. He took a job in Germany, fell in love with a woman he met in a bar and invited her to live in America; six years later they married.

## When you know the odds: the Threshold Rule

The secretary problem is a **no-information game**: you can tell who is better, but not by how much, or how either compares with the world at large. That ignorance is the only reason for the look phase.

Now suppose each applicant has taken a typing test scored as a percentile, and typing is all you care about. That is **full information**, and you need no look phase at all. If the first person through the door is at the 95th percentile, you know at once how good they are. Use the **Threshold Rule** instead: take anyone above a set percentile, with that percentile depending on how many candidates are left. (As ever, never take anyone who is not the best so far.)

The thresholds come from working backwards, which mathematicians call backward induction. The last applicant you must take. The second-to-last you should take if they are above the 50th percentile, since that is what the last one will be on average. And so on:

| Applicants still to come | Hire if above this percentile |
|---|---|
| 0 | anyone |
| 1 | 50th |
| 2 | 69th |
| 3 | 78th |
| 5 | about 85th |
| 10 | about 92nd |
| 25 | about 97th |

An endnote shows the method with a die. You may roll up to three times, stopping when you like, and score your last roll. A single roll averages 3.5, so with one roll to come, keep a 4 or better. Played like that, two rolls average 4.25, so with two to come, keep only a 5 or a 6. How many birds in the bush your bird in the hand is worth depends on the bird.

With many fish left in the sea, raise your standards; with few, lower them; but never go below average until you have no options left. This succeeds 58% of the time.

One odd conclusion follows. Gold digging is more likely to succeed than a search for love, because income comes with a percentile and love does not. More generally, any yardstick that tells you where an option stands among all options turns a 37% chance into 58%.

## Selling: set a price and hold it

In selling a house, the aim is different. You want not the single best offer but the most money overall, and waiting costs you: another month's mortgage, and no promise that the next offer will be higher. You also have something like full information, since you know the market.

So set a threshold at the start, refuse everything below it and take the first offer above it. How high depends only on the cost of waiting for another offer, compared with the spread between the lowest and highest offers you expect. For offers anywhere between $400,000 and $500,000, all equally likely:

| Cost of waiting for another offer | Accept anything above |
|---|---|
| $1 | $499,552.79 |
| $2,000 | $480,000 |
| $10,000 | $455,279 |
| $50,000 or more | the first offer |

Two lessons follow. First, **the threshold should not fall** as offers come and go, because nothing has changed: the next offer is as likely to be good as the last one was, and costs as much to wait for. (The exception is when you are running out of money or of buyers; then lower it as the end comes near.) Laura Albert McLay, an optimisation expert at the University of Wisconsin–Madison, turned down good offers on her own house and held out for the right one. She says it would have been very hard without knowing that the maths was on her side.

Second, **never go back to an offer you refused**, even if you could. It was below your threshold then and is below it now. What you spent on searching since is a **sunk cost**. This is the reverse of Kepler's case, because here you know the range from the start.

Economists use the same model for job hunting. It explains why there can be unemployed people and unfilled jobs at the same time: people are, quite sensibly, holding out.

## Parking: when the road only goes forward

Driving is full of stopping problems, because you keep moving forward. Suppose you are on a very long road, spaces are evenly spread, and you want the shortest walk. The answer is Look-Then-Leap again: pass every empty space until you are within a certain distance, then take the next one free. The distance depends on the **occupancy rate**, the share of spaces that are taken.

| Occupancy | Start looking this many spaces away |
|---|---|
| 50% | 1 |
| 75% | 3 |
| 80% | 4 |
| 85% | 5 |
| 90% | 7 |
| 95% | 14 |
| 96% | 17 |
| 97% | 23 |
| 98% | 35 |
| 99% | 69 |
| 99.9% | 693 |

At 99% full you should grab a space more than a quarter of a mile out; at 85% you need not start looking until you are half a block away.

The authors' guide here is Donald Shoup, UCLA's professor of parking and author of *The High Cost of Free Parking*. He argues that cities cause the misery themselves by pricing kerbside parking too low, so that everyone drives in, finds it full and cruises about burning fuel. His remedy is meters whose price rises with demand, aiming for about 85% occupancy; San Francisco has tried it. Going from 90% to 95% full fits in only 5% more cars but doubles everyone's search. Empty spaces on a busy block can be a sign that things are working. As for his own commute through Los Angeles, he avoids the whole problem: he rides a bicycle.

> **Later research.** San Francisco's trial seems to have worked. A [2014 study](https://millardball.its.ucla.edu/wp-content/uploads/sites/22/2022/06/Millard-Ball_Weinberger_Hampshire_2014_Assessing_the_impacts_SFPark.pdf) of its first two years concluded that changing the prices had helped to bring streets to the city's target, 60% to 80% full, and had cut driving round in search of a space by half. The cruising was estimated from how full the streets were, not watched directly.

## Quitting while you are ahead

In the **burglar problem**, a burglar can commit a string of robberies. Each pays something, but if he is ever caught he loses all he has taken. When should he retire? Divide his chance of getting away by his chance of being caught. A professional who succeeds 90% of the time should stop after 90/10 = 9 robberies. An amateur with a 50/50 chance should try once, when he has nothing to lose, and stop.

Boris Berezovsky knew this mathematics better than almost anyone. He had been a Soviet mathematician and co-wrote the only book devoted to the secretary problem. He then built a fortune, around $3 billion by *Forbes*'s 1997 estimate, out of car dealing, television and oil, and helped bring both Yeltsin and Putin to power. He went on to criticise Putin publicly, fled Russia in 2000, lost much of his money in lawsuits, and died in England in 2013; the official finding was suicide. He was not a man to stop. A friend recalled a water-skiing trip when the boat broke down: Berezovsky spent three hours rebuilding a dead motor while the party went on without them, and still would not give up.

> **Fact check.** The post-mortem gave hanging as the cause, but the question was left open. In March 2014 the coroner at the British inquest [recorded an open verdict](https://www.rferl.org/a/berezovvsky-britain-death/25312293.html), saying that it could not be shown beyond reasonable doubt whether Berezovsky had killed himself or been killed.

Some games have no best stopping point. In **triple or nothing**, you stake everything you have on a coin toss: heads, it triples; tails, it is gone. On average every round leaves you richer ($1.00 becomes $1.50), so the maths says to keep playing. Yet anyone who keeps playing ends with nothing. The best thing to do with such a game is not to play it. (An endnote adds that if you may choose how much to stake, there is a good way to play: the Kelly formula says to bet a quarter of your money each time.)

## Do people stop at the right time?

Usually they stop too soon. About a dozen studies agree. Amnon Rapoport, who has run such experiments for over forty years, and Darryl Seale had people play the secretary problem repeatedly with 40 or 80 applicants. They found the best one about 31% of the time, close to the ideal 37%, and they did look and then leap; but more than four times in five they leapt early. Rapoport bears it in mind when flat hunting, and fights his urge to take the first place he sees.

But perhaps people are right. In life, searching has a cost: while you look for a secretary you have no secretary, and your own work is not being done. Seale and Rapoport worked out that if looking at each applicant cost just 1% of the value of finding the best, people's early leaps would be exactly optimal. The experiment charged nothing for looking; people bring the cost with them, because time always costs something. Neil Bearden, another researcher, thinks boredom a perfectly sensible reaction, and one that the models leave out because it is hard to measure.

That makes optimal stopping more important. Time turns *every* decision into a stopping problem: when to buy or sell, when to open the bottle you have been saving, when to interrupt, when to kiss someone. The strange rule that you can never go back is simply how time works. No choice ever quite returns, and not deciding is as irrevocable as deciding. We think of rational choice as listing the options, weighing each and picking the best. But with the clock running, the most important decision is often when to stop deciding.

The endnotes connect this with Herbert Simon's **satisficing**: use experience to decide what is good enough, then take the first thing that reaches it.

## Useful variants, from the endnotes

The authors tuck a list of other solved cases into the notes. The ones worth knowing:

- **You do not know how many candidates there will be** (any number up to some maximum is equally likely): look at the first 13.5% of that maximum, then leap. Success, 27%.
- **You want the most time with the very best person**: look at only about the first 20%. If you want the most time with *whoever is best so far*, look at 13.5%. Shorter searches suit any search that uses up a good part of your life.
- **A wrong choice hurts as much as the right one helps**: look at about 61% before leaping, and accept nobody if nobody beats them.
- **You want a good average rank, not only the best**: use a sliding rule, accepting only the very best early on and lower ranks as the candidates run out.
- **You would settle for second best**: it is harder to find than the best. The success rate is only 25%, so do not aim for it.

## In practice

- When options come one by one and cannot be recalled, decide at the start how long or how many you will look at. Spend the first 37% setting a standard, then take the next one that beats it.
- If you may be turned down, start making offers sooner. If you can go back, look longer.
- Look for a yardstick that says where an option stands among all options. If you have one, skip the looking, set a threshold, and lower it as your chances run out.
- When selling, or weighing job offers, set your price at the start from the cost of waiting. Do not let a run of bad luck lower it, and do not go back to what you refused.
- Notice your impulse to grab the first thing, and fight it when the choice matters and time is cheap. When time is dear, stopping early is sensible.
- If one failure can wipe out everything, count your odds and plan your exit before you begin.

# 2. Explore/Exploit: The Latest vs. the Greatest

Should you try something new or go back to what you already love? The choice comes up daily, over restaurants, friends, music and work, and proverbs about old friends and new ones do not say what mix is best. The chapter's answer is that it depends on how long you have left to enjoy what you find. Explore when there is time to use the knowledge; exploit when there is not. This makes sense of children, of old people and of clinical trials, and shows why optimism can be rational.

## What exploring and exploiting mean

In computer science the two words carry no praise or blame. **Exploration** is gathering information. **Exploitation** is using what you know to get a good result. The **explore/exploit tradeoff** is the balance between them.

Never exploring is clearly no way to live, but never exploiting is as bad. Many of life's best moments are exploitation: a family together for a holiday, a favourite book in a favourite chair, a band playing its hits, an old couple dancing to their song. And exploration can be a curse. Scott Plagenhoef, once the editor of the music site *Pitchfork*, had to listen to new music all the time, most of it of doubtful quality. He longed for his favourites so badly that he kept only new music on his iPod, so that he could not give in and play the Smiths. Critics explore so that the rest of us can exploit.

Robert Pirsig, in *Zen and the Art of Motorcycle Maintenance*, complained that asking what is new brings only an endless run of trivia, and that we should ask what is best. But every favourite you have was once new, so there may be better ones you have not met.

## The multi-armed bandit

The standard form is the **multi-armed bandit problem**. (A "one-armed bandit" is a slot machine.) You are in a casino full of slot machines, each with its own odds, which you do not know. How do you win most overall? By some mixture of testing machines and playing the best one found.

Take two machines. One has paid out on 9 of 15 pulls, the other on 1 of 2. The **expected value** (wins divided by tries) of the first is 60% and of the second 50%, so the first looks better. But two pulls tell you little; the second might be much better than it looks. Which to pull?

It is a trick question. The answer depends on how long you will be in the casino. We treat decisions as though each stood alone, and look for the highest expected value. But what you learn from one choice serves all the later choices among the same options, and that changes which choice is right.

## It depends how long you have

"Seize the day" is muddled advice, because seizing a day and seizing a lifetime call for different things. If you will die tomorrow, eat, drink and be merry; if life is long, start learning an instrument and talk to strangers.

Chris Stucchio, a data scientist, lives by this. When he moved to Pune in India he ate everywhere that did not look dangerous; as he was about to leave, he went only to his favourites. Even a slightly better place would have been no use to him, since he could go there only once or twice.

So the value of exploring falls with time, because there are ever fewer chances to enjoy what you find, and the value of exploiting rises, because your best-known option can only get better. So what decides your strategy is **the interval**, the time you have left to use what you learn.

You can also read this backwards, and work out from someone's strategy how long they think they have. Of the ten highest-grossing films of 1981, two were sequels; in 1991, three; in 2001, five; in 2011, eight. A sequel is pure exploitation, with an audience guaranteed. A studio that makes nothing else is behaving like Stucchio on his way out of town. The money bears this out: profits at the biggest studios fell about 40% between 2007 and 2011. They are pulling their best levers before the casino throws them out.

## Win-stay, lose-shift

The bandit problem was so hard that wartime Allied analysts, worn out by it, joked of dropping it on Germany as intellectual sabotage. Herbert Robbins took the first step in 1952 with **Win-Stay, Lose-Shift**: pick an arm at random, keep pulling it while it pays, and switch as soon as it does not. He proved that this reliably beats chance.

Later work showed that the first half is sound: if an arm was worth pulling and it has just paid, it is worth pulling again. The second half is rash. You would not give up a restaurant after a hundred good meals and one poor one. The rule also ignores the interval: it sends you somewhere new on your last night in town.

Richard Bellman, at the RAND Corporation, then found an exact solution when you know how many options and how many pulls you have: start from the last pull and work backwards. But the calculation can be impossibly long, and in life you rarely know how many pulls you have.

## The Gittins index: why the unknown is worth more

In the 1970s the company Unilever asked a young mathematician, John Gittins, for the quickest way to find out which of several compounds might work as a drug. He saw that this was a bandit problem, and he changed one assumption. Instead of a fixed number of pulls, he took a future without end, in which each payoff is worth a little less than the one before. Economists call this **discounting**. (If you think there is a 1% chance of being hit by a bus each day, tomorrow's dinner is worth 99% of tonight's.)

Then he thought of a bribe. For any machine you are unsure about, there must be some guaranteed rate of payment that would make you happy never to pull it again, like the Banker's offer in the television game *Deal or No Deal*. That rate is the machine's **Gittins index**, and the best strategy is to play the machine with the highest one. Gittins hoped it would be a good approximation. It turned out to be the complete solution, and it works however many machines there are, because each index is worked out on its own.

If the next payoff is worth 90% of one now, the indices begin like this:

| Losses | 0 wins | 1 win | 2 wins | 3 wins | 4 wins | 5 wins |
|---|---|---|---|---|---|---|
| 0 | .7029 | .8001 | .8452 | .8723 | .8905 | .9039 |
| 1 | .5001 | .6346 | .7072 | .7539 | .7869 | .8115 |
| 2 | .3796 | .5163 | .6010 | .6579 | .6996 | .7318 |
| 3 | .3021 | .4342 | .5184 | .5809 | .6276 | .6642 |
| 4 | .2488 | .3720 | .4561 | .5179 | .5676 | .6071 |
| 5 | .2103 | .3245 | .4058 | .4677 | .5168 | .5581 |

Several things can be read from it.

- **It answers the question above.** The machine with 1 win and 1 loss scores .6346; the one with 9 and 6 scores .6300 (it is off the edge of this excerpt). Play the less familiar one.
- **Win-stay is right.** Along any row, each win raises the index.
- **Lose-shift is wrong.** Nine wins and then a loss still scores .8695.
- **The unknown has a bonus.** A machine you have never tried should pay half the time on average, but its index is .7029. It is worth more than a machine *known* to pay 70%. Even after one failure it stays just above 50%. The bonus fades only slowly: 1–1 scores .6346, 2–2 scores .6010, and so on down towards .5.
- **The more the future counts, the bigger the bonus.** If the next payoff is worth 99% of one now, the untried machine scores .8699.

So there is a rigorous reason to prefer the unknown, as long as you will have the chance to use what you learn. The grass may really be greener on the other side, because the unknown might be better even when it is just as likely to be worse. That is why an untested rookie is worth more than a veteran who seems equally good.

There are limits. The index assumes a steady rate of discounting, which people do not seem to have. It fails if switching costs something (greener grass may not be worth climbing a fence for, let alone a second mortgage). And nobody can work it out over dinner. The endnotes offer a rule that the index becomes if you value tomorrow almost as much as today, the **Least Failures Rule**: try places at random, stay with one until it lets you down, and go back to it only when all the rest have let you down too.

## Regret, and optimism in the face of uncertainty

A simpler way is to think about **regret**. Before he founded Amazon, Jeff Bezos had a secure, well-paid job with an investment firm, and his boss advised him to think hard before leaving. He imagined himself at eighty, looking back, and asked what he would regret. Having tried and failed would not trouble him; never having tried would haunt him. He called it a regret minimisation framework, and it made the choice easy.

In a bandit problem regret can be measured: it is the difference between what you won and what you would have won by playing the best arm every time. In 1985 Robbins and Tze Leung Lai proved three things about it:

1. Your total regret will probably never stop growing, even with the best strategy, since nobody is right every time.
2. With the best strategy it grows more slowly than with others, and more slowly as time goes on, because you are learning.
3. The least regret possible grows *logarithmically*: as many mistakes in the first ten tries as in the next ninety, as many in the first year as in the rest of the decade, as many in the first decade as in the rest of the century.

You cannot expect to have no more regrets. But on a good strategy you can expect fewer new ones each year.

The most popular methods with this guarantee are the **Upper Confidence Bound** algorithms. For each option, work out the range of values it could plausibly have (its confidence interval, which shrinks as you learn more). Then choose the option whose range reaches highest. In other words, do not pick what has done best so far; pick what could reasonably turn out best. A restaurant with one mediocre review may still be great. One with hundreds of mediocre reviews cannot be.

This is **optimism in the face of uncertainty**, and it is rational. Leslie Kaelbling of MIT builds "optimistic robots" that explore by giving unmapped ground extra value. For people it is a formal argument for the benefit of the doubt: be eager to meet new people and try new things, and assume the best of them until you have reason not to. Over a lifetime, the optimist should end with less to regret.

## Bandits online

In 2007 Dan Siroker left Google for Barack Obama's first presidential campaign and brought with him **A/B testing**: show different versions of a page to different visitors at random, measure which does better, and keep it. On the donation page the best button for first-time visitors offered a gift; for subscribers who had never given, it said please; for past donors, it spoke of contributing and not of donating. For everyone, a plain black-and-white photograph of the Obama family beat every other image and video. The gain was $57 million in extra donations. Siroker went on to co-found Optimizely, which by 2012 served both the Obama and the Romney campaigns.

If you use the internet, you are part of somebody else's explore/exploit problem. Companies test colours, headlines, email timing, features and even prices (Google once tested forty-one shades of blue); no two people may see quite the same site. In this casino you are the prize. Jeff Hammerbacher, who managed data at Facebook, lamented that the best minds of his generation were working on getting people to click on advertisements.

The plain A/B test is itself not the best algorithm, since half of the users get the worse version until it ends. Better ways are fiercely argued over, given the hundreds of billions of dollars at stake.

## Clinical trials on trial

In medicine, what is at stake is lives. After the scandal of the **Tuskegee** study, in which the US Public Health Service left several hundred Black men with syphilis deliberately untreated from 1932 to 1972, the Belmont Report of 1979 laid down ethical rules for research. But it admitted a tension it could not resolve: avoiding harm requires learning what is harmful, and learning exposes some people to harm.

A standard trial works like an A/B test. Patients are divided into groups, each with one treatment until the end. This is good for settling which treatment is better and poor for the patients in it, some of whom keep getting the worse one as the evidence against it mounts. Why not treat it as a bandit problem, and shift patients to the better treatment as you learn?

In 1969 the biostatistician Marvin Zelen proposed such an **adaptive trial**. Put a ball for each treatment into a hat and draw one for each patient. If the treatment works, add another ball of its kind; if it fails, add a ball of the other kind. This is a randomised "play the winner", akin to Win-Stay, Lose-Shift.

It was first used in the 1980s to study **ECMO**, a machine that oxygenates the blood of newborns whose lungs are failing. The technique was drastic and unproven, though it had saved a girl's life in 1975. What followed took four stages:

1. **Michigan, 1982–84.** Robert Bartlett's team, reluctant to withhold a treatment that might save lives, used Zelen's method. One infant was given the conventional treatment and died; eleven in a row were given ECMO and lived. After the study, eight more had ECMO and all lived; two had conventional treatment and both died.
2. **The objection.** Experts, among them Harvard's Jim Ware, said that so few conventional patients proved nothing.
3. **Ware's study.** His team assigned treatments at random until four infants had died in one group, and then switched everyone to the other. Four of ten died on conventional treatment; none of nine died on ECMO. Then twenty more were given ECMO and nineteen lived. Ware concluded that randomising further could not be defended. Don Berry, a leading bandit expert, said that even this study should never have been done.
4. **Britain, 1990s.** Still unconvinced, researchers ran a traditional trial with nearly two hundred infants. ECMO was confirmed to save lives. Twenty-four more infants died in the conventional group than in the ECMO group.

Why such resistance? Part of what statistics gave medicine was clear, shared rules about what counts as evidence, and changing them threatens that. But attitudes have moved. Berry now designs adaptive cancer trials in Houston, and in 2010 the American drug regulator, the FDA, issued guidance on adaptive designs.

> **Later research.** Both halves of this story have held up. The [British trial](https://pubmed.ncbi.nlm.nih.gov/8676720/) was itself stopped early because the advantage was so clear: 30 of 93 infants sent for ECMO died, against 54 of 92 treated conventionally. When the survivors were [examined at seven](https://pubmed.ncbi.nlm.nih.gov/16636114/), the benefit was still there, though many children in both groups had some difficulties. Adaptive trials have become more accepted too: the FDA issued [final guidance](https://www.govinfo.gov/content/pkg/FR-2019-12-02/html/2019-25986.htm) on them for drugs and biological products in 2019.

## People over-explore

In the laboratory, people mostly explore for too long.

- **Two lights.** Amos Tversky and Ward Edwards (1966) gave people 1,000 turns, on each of which they could either watch which of two lights came on or bet on it unseen. With odds of 60 to 40, people watched 505 times. They should have started betting after 38.
- **Two airlines.** Robert Meyer and Yong Shi gave people a choice between an airline with a known record and a new one. The best plan is to fly only the new one unless and until it proves worse, and then leave it for good. People used it too little when it was good and too much when it was bad, and kept going back and forth.
- **Four arms.** Mark Steyvers, Michael Lee and E.-J. Wagenmakers gave people fifteen plays of a four-armed bandit. Some 30% played close to the best strategy, 47% seemed to follow Win-Stay, Lose-Shift, and 22% moved at random between new arms and the best one so far. The last two both mean exploring late, when you should only be exploiting.

But perhaps people are right, because the world changes. When payoffs shift over time you have a **restless bandit**, for which there is no practical complete solution and probably never will be. In a restless world you should never stop exploring; the restaurant that disappointed you years ago may be under new management. Thoreau found that a ten-mile circle around his home could never become quite familiar in a lifetime. Still, much of modern life is standardised (a can of Coke is the same everywhere), so instincts evolved for constant change may mislead us.

## Childhood is for exploring

Young gazelles have to run on the day they are born. Humans take years to become capable. Alison Gopnik, a developmental psychologist at Berkeley, thinks this is how our species solves the tradeoff. Good strategies explore first and exploit later, but exploring pays badly while you do it. Childhood is a protected spell in which other people see to the payoffs.

By adult standards children are hopeless: they cannot plan, focus or tie their shoes. Those are standards of exploitation. They are very good at pressing buttons at random, craving new toys and flitting from one thing to another, which is what an explorer ought to do. A baby putting everything in the house into its mouth is pulling every lever in the casino.

Our idea of rationality leans too far towards exploitation, because we judge each decision by its immediate payoff, as if it were the last. Over a lifetime of decisions, choosing the new over the best, the exciting over the safe and the random over the considered is often the rational thing, especially when young.

## Old age is for exploiting

People's social circles shrink as they age. The usual explanation is decline: frailty and withdrawal. Laura Carstensen of Stanford has shown that it is largely a choice. Older people prune distant acquaintances to concentrate on close friends and family.

With Barbara Fredrickson she asked people whom they would rather spend half an hour with: a close relative, the author of a book they had just read, or someone new who seemed to share their interests. Older people chose the relative; young people were as happy with the others. But young people asked to imagine that they were about to move across the country chose the relative too, and older people asked to imagine that medicine had given them twenty more years chose just like the young. What matters is not age but how much time people think they have.

So the fickle young and the settled old are both behaving well for their interval. This explains why moving into a college full of strangers is exciting and moving into a retirement home full of strangers can be painful. It also tells you how to take your elders' advice. Trust your grandfather's list of good restaurants, the fruit of decades of exploring; do not feel bound to copy his eating at the same one every day.

The happiest conclusion is that life should get better as it goes on. Exploring trades pleasure for knowledge, and most new things disappoint. Turning to your favourites should make you happier, and it seems to. Carstensen finds that older people are more content with their relationships, and often happier, than the young.

> **Later research.** That older people tend to feel better has held up, even under strain: in a [2020 survey](https://pubmed.ncbi.nlm.nih.gov/33104409/) of 945 Americans early in the pandemic, the older ones reported better emotional well-being although they were in more danger. The reason is less certain. If a short horizon were what makes people content, those who feel that their time is short should be happier. An [analysis of 2,504 adults](https://pubmed.ncbi.nlm.nih.gov/26691300/) found the opposite: being older went with feeling better, but seeing little time ahead went with feeling worse.

## In practice

- Before choosing between new and favourite, ask how long you will have to enjoy what you find. New to a city or a job, try everything; about to leave, go back to what you love.
- Give the unknown a bonus. If you expect it to be about as good as your usual choice, and will have time to use what you learn, try it.
- Stay with what is working, and do not drop something good over one failure.
- Choose by how good an option could reasonably turn out to be, and extend people the benefit of the doubt.
- For a big leap, imagine yourself at eighty and ask which choice you would regret.
- When the world may have changed, check your old verdicts again.
- Forgive children their flitting and old people their routines; both are right for their time of life.

# 3. Sorting: Making Order

What is the best way to put things in order, and when is it worth doing at all? Sorting gets disproportionately harder as the pile grows, and its only use, most of the time, is to make searching quicker later. So the chapter's main advice to people is to sort less than they think they should. Its second half follows sorting into sport and society, where the things being sorted are ourselves.

## The sock problem

As a student, Danny Hillis, who went on to build supercomputers, was horrified by how his room-mate paired socks: pull one from the clean laundry, pull another at random, and if they do not match throw the second back and try again. With only ten pairs this takes on average 19 pulls for the first pair, 17 more for the second and 110 in all.

Socks can keep computer scientists talking for a long time: one question about them on a programming website drew twelve thousand words of answers. The endnotes give the best of it. Sort first into piles by colour or pattern, and then match within the small piles. Or skip sorting: if your socks come in three colours, any four socks from the drawer must contain a pair, by the **pigeonhole principle**. Or buy only one kind, and never pair socks again.

## Sorting built the computer, and the list is everywhere

By 1880 the American census asked so many questions that the results took eight years to tabulate. Herman Hollerith, inspired by punched railway tickets, invented cards that held data as holes and a machine that counted and sorted them. It was used for the 1890 census. Someone predicted that he would not get rich, since only governments would want such a thing; his firm became IBM. The first program ever written for a computer that stores its programs, by John von Neumann in 1945, was a sorting program, and by the 1960s over a quarter of the world's computing was spent on sorting.

Sorting also shapes most of what we see. An inbox is sorted by time, restaurant listings by rating, a news feed by a secret formula. Google is less a search engine than a *sort* engine: what made it dominant was not finding pages that contain your words, which its rivals could do, but putting them in order. The top few lines of an enormous sorted list have become the interface to almost everything.

## Scale hurts

In most things size brings economies. Cooking for two is easier than cooking for one twice. Sorting is the opposite: sorting a hundred books takes longer than sorting two lots of fifty, because there are twice as many books and twice as many places each could go. The first law of sorting is that **scale hurts**.

So the best way to make sorting easy is to have less to sort. Do the laundry three times as often and you could cut your sock sorting to a ninth.

## Big-O: measuring how bad it gets

The record for sorting a pack of cards is 36.16 seconds, set by the magician Zdeněk Bradáč. The authors say they can beat it for certain, given enough attempts: sooner or later a shuffled pack will happen to be in order already. (It might take until the end of the universe, since there are about 8 × 10⁶⁷ possible orders.) The joke makes a point. Records reward the best case. Computer scientists care about the average and above all the worst case, because only that lets them promise that a job will be done in time.

They measure it with **Big-O notation**, which ignores the details and says only how the work grows as the problem does. Imagine a dinner party for *n* guests:

| Notation | Name | At the party | What happens if the guests double |
|---|---|---|---|
| O(1) | constant time | Cleaning the house before they come | Nothing: the same work however many come |
| O(n) | linear time | Passing a dish round the table | Twice the time |
| O(n log n) | linearithmic time | (the best ordinary sorts, below) | A little more than twice |
| O(n²) | quadratic time | Every guest hugging every other | Four times |
| O(2ⁿ) | exponential time | Each new guest doubles the work | Hopeless for large numbers |
| O(n!) | factorial time | Shuffling a pack until it is in order | Worse still; a joke |

Only the largest term counts. Passing the dish round once, or rebuilding your dining room for three months and then passing it round once, are both O(n), because with millions of guests the rebuilding would vanish beside the passing.

## Bubble Sort, Insertion Sort and Mergesort

**Bubble Sort**: run along the shelf swapping any two neighbours that are in the wrong order, and repeat until a whole pass needs no swaps. It is simple, intuitive and slow. Each pass may move a book only one place, so you may need *n* passes through *n* books, which is O(n²): five shelves take twenty-five times as long as one. When Google's chief executive jokingly asked Barack Obama in 2007 how best to sort a million numbers, Obama said that Bubble Sort would be the wrong way, and the engineers cheered.

**Insertion Sort**: take all the books off and put them back one at a time, each in its right place. This is how people usually do it, and a bit faster, but still O(n²), since each book must be compared with many of those already there.

Can it be done faster? Not in constant time, as merely checking that a shelf is in order takes a look at every book. The breakthrough was to notice that *merging* two piles that are each already sorted is easy: compare the two top cards, take the smaller, repeat. **Mergesort**, von Neumann's program of 1945, uses nothing else. Sort books into pairs, merge the pairs into ordered fours, the fours into eights, and so on. Each pass doubles the size of the sorted piles, so few passes are needed: two for four books, three for eight, four for sixteen. This is O(n log n). For something the size of a census, that means 29 passes through the data in place of 300 million.

Mergesort can also be shared out. To sort your library, order a pizza, invite some friends and give each a stack to sort. Then have pairs of people merge their stacks until there is only one.

## Bucket Sort: when rough is enough

It has been proved that nothing which works by comparing items two at a time can fully sort them faster than O(n log n). But there are two ways round the limit: you may not need a full order, and you may be able to sort without comparing.

**Bucket Sort** drops each item into one of a few categories without caring about the order inside them. Its champion is the King County Library's sorting centre in Preston, Washington, where a conveyor reads 85,000 books a day and drops each into one of 96 bins according to its branch. That is linear time.

The secret is choosing the buckets well, so that each gets about the same amount; if everything lands in one, you have gained nothing. That means knowing what you will be sorting. Busy library branches get two bins or three. Jordan Ho, a student who reshelves books by hand at Berkeley and one of the best at it, knows that call numbers in the 3500s are common, so he sorts roughly into below 3500, the 3500s and so on, dividing the crowded sections more finely. When he has about 25 books in a group, he puts them in exact order by Insertion Sort.

(An endnote passes on Donald Knuth's quick way with a pack of cards, which uses the same idea. Deal it into thirteen piles by value, gather them up in order, and deal again into four by suit. Each suit comes out sorted.)

That is the best advice for a person: **bucket sort into rough piles until each is small, and finish the small ones by hand.**

## Sort or search?

Before any of this a computer scientist would ask whether you should sort at all. The effort of sorting is an investment, which pays only by making later searches quicker. So:

**When in doubt, leave it messy.** If you never search a thing, all the sorting was for nothing. If you search a thing you never sorted, it only takes a little longer.

Sorting is right for Google, because its data will certainly be searched, over and over, and because the sorting is done ahead of time by machines while the searching is done by impatient people. Almost none of that is true of your bookshelf. You rarely look for a particular book; you know roughly where it is; finding it unsorted takes ten seconds and not two; and your eyes can scan a shelf far faster than your hands can arrange it. Arranging it will take more time than you will ever save.

Email is the same, only more so, since computers search it instantly. Steve Whittaker, who has studied email since the 1990s, led a 2011 study which asked in its title whether people waste their time organising it. The answer was yes. People he interviews often tell him that they feel they have wasted part of their lives on it.

Leaving a mess may look like procrastination, with your future self left to pay. But often mess is not just easier but the best choice.

## Tournaments: why second prize means nothing

Sometimes an order is wanted for its own sake, as in sport, and then leagues and tournaments are sorting algorithms.

In 1883 an Oxford mathematician heard a tennis player complain that he had been knocked out early and then watched the second prize go to someone worse. Charles Dodgson (better known as Lewis Carroll) wrote a pamphlet proving that he was right. In a **single elimination** tournament the second-best player may be any of those whom the winner beat, not just the one beaten last. The format finds the winner and nothing else. Dodgson worked out that the true second-best has only a 16 in 31 chance of getting the prize. His own format was too awkward to catch on, and tournaments still hand out second prizes that mean nothing. (Seeding, which keeps the strongest apart in the early rounds, makes the injustice rarer.)

| Format | As an algorithm | Games needed |
|---|---|---|
| Round robin: everyone plays everyone | Comparison Counting Sort | O(n²) |
| Ladder: challenge the player just above you | Bubble Sort | O(n²) |
| Full bracket, ranking everybody | Mergesort | O(n log n) |
| Single elimination, finding only the winner | Merging, with the losers left unsorted | n − 1 |

The American college basketball tournament, with 64 teams, needs just 63 games, since each knocks out one team. (A round robin would take 2,016, and a full Mergesort 192.)

Why then does Major League Baseball play 2,430 games? Michael Trick, from chapter 1, now makes schedules for leagues, and his answer is that efficiency is not their aim. They want suspense, so they plan the last weeks to delay the outcome as long as possible. And in sport the games are the point.

## Noise: why slow sorting can be better

All this assumes that the better side always wins. In reality there is **noise**. Trick says any baseball team will lose about 30% of its games and win about 30%, whoever it is. If the better basketball team wins 70% of the time, the best team's chance of winning six in a row is under 12%: the tournament would crown it about once a decade. Football's low scores are noisier still. Tom Murphy, a physicist, worked out that a 3–2 win means only a 5 in 8 chance that the winners are really better, and that even 6–1 leaves a 7% chance of a fluke.

When comparisons can be wrong, what matters is **robustness**, and despised algorithms come into their own. Dave Ackley of the University of New Mexico showed that Mergesort is fragile: an early mistake, like an unlucky first-round loss, throws something far from its place for good. Bubble Sort moves things one place at a time, so a mistake costs one place. Best of all is **Comparison Counting Sort**: compare everything with everything and rank by the number of wins. It is slow and very hard to fool, and it is exactly what a league season does.

So there is a rule about when fans may grumble. If your team is knocked out of the play-offs, that is bad luck. If it fails to reach the play-offs, it was not good enough.

## Pecking orders: sorting by fighting

What if nobody runs the sort? Isaac Haxton, one of the best one-to-one poker players in the world, says the key skill for a professional is knowing how good you are, because playing people better than you means going broke. At the highest stakes there are few online tables, and the consensus best players hold them. When a better one sits down, the weaker simply leaves.

Christof Neumann, who studies macaques, describes the same thing: a monkey sits feeding, a higher-ranking one comes up, and the first moves off. It is called **displacement**. Animals settle an order in advance because fighting over every meal or mate would be worse. A pecking order is a little fighting now that saves a great deal later: the search–sort tradeoff again, with the cost paid up front.

Some predictions follow.

- **Fights per animal grow with the size of the group.** Studies of hens confirm it, which is an ethical argument for small flocks. (Wild chickens live in groups of ten to twenty.)
- **Aggression fades once the order is settled**, and returns when newcomers arrive. It does.
- **Cutting chickens' beaks** may make things worse, because their fights then settle nothing.
- **Fewer fights need better memories.** Jessica Flack, who studies collective behaviour, points out that a hierarchy is really information: peace depends on every monkey knowing the same order. Humans may do best of all. Haxton carries a ranking of the twenty best players in his head and believes they all carry much the same one; games happen only when people disagree.

> **Later research.** The first prediction holds only while groups are small. Hens do not go on fighting more and more as the flock grows. A [2017 study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5737892/) sums up the evidence: in larger groups there is less aggression than expected, and birds seem to give up a pecking order based on knowing one another for a more tolerant system that relies on visible signs of status. An [experiment](https://pubmed.ncbi.nlm.nih.gov/12967251/) with groups of 15, 30, 60 and 120 found the most signs of trouble in the middle, at about 30. That fits the end of this chapter, on measuring in place of fighting, better than it fits the case for small flocks.

## A race, not a fight

Sorting by fights is costly: conflict grows with the group, and everybody must keep track of everybody. But there is another way. A marathon sorts tens of thousands of people in a single event. An Olympic boxer has to risk concussion in four to six bouts, more if there are more entrants; a ski jumper jumps the same number of times however many compete.

The difference is between **ordinal** numbers, which only rank, and **cardinal** numbers, which measure. If each competitor can be given a number, nobody needs to be compared with anyone. The *Fortune* 500 does not ask whether Microsoft beats General Motors; it looks at dollars. At sea, in practice, the smaller ship gives way to the bigger one. Among fish, the larger one is dominant, and they need not fight over it (unless they are close in size, an endnote admits). "Respect your elders" works in the same way, by age. In Silicon Valley everybody knows who travels to whose office: you go to the money.

Any yardstick will do, however crude. Nations ranked by GDP have one less reason to settle their status by war. We credit agriculture and metals for making large societies possible, but measuring status by numbers may matter as much, because in a group of thousands or millions, settling it by fights would be endless. We complain about the rat race. That it is a race and not a fight is much of what sets us apart from rats.

## In practice

- Before you sort anything, ask whether you will search it often enough to repay the effort. If not, leave it in a mess.
- Stop filing email and alphabetising books; search for what you need.
- Keep piles small, by sorting more often or owning less, because the work grows faster than the pile.
- For a big pile, sort roughly into a few even categories, and then finish each small pile by hand. Better, share it among friends and merge.
- Do not read much into one result, or into second place in a knockout. Trust a long record over a single contest.
- Where people compete for status, look for something to measure, so that they can race and need not fight.

# 4. Caching: Forget About It

When your space is full, what should you throw out, and where should you keep the rest? A wardrobe, a desk, a library and a brain all face the problem that computers face with memory. The chapter's answer is to let go of whatever you have gone longest without using, and to keep what you used last within reach. It follows that a pile of papers is a better filing system than it looks, and that forgetting may be a sign of a memory working well.

## Two problems in a wardrobe

An overflowing wardrobe sets two problems: what to keep, and how to arrange it. On the first, Martha Stewart suggests four questions: how long have I had it, does it still work, is it a duplicate, and when did I last use it? On the second, experts agree on grouping like with like: skirts with skirts, coats with coats.

Computer scientists have worked on the same two problems for decades. They find that Stewart's questions are really different policies that do not agree, and that one of them matters far more than the rest. And underneath the neat folders on your screen, a computer does not keep like with like at all. What it does is called **caching**.

## The memory hierarchy

Memory can be big or fast, but not both cheaply, as anyone knows who has chosen between a large hard disk and a quick solid-state drive. In 1946 Arthur Burks, Herman Goldstine and John von Neumann proposed a way out, the **memory hierarchy**: a series of memories, each larger and slower than the one before.

A library shows how it works. If you are writing a paper, you borrow the books you will need often and keep them on your desk. If one trip brings everything, it is nearly as good as having the whole library at home. Every extra trip slows you down.

The Atlas computer, in Manchester in 1962, had a big slow drum and a small fast memory. Maurice Wilkes of Cambridge then saw that the fast memory could do more than hold what you were working on. It could also *keep* things you would probably want again. IBM built this in the late 1960s and called it the **cache**. Now everything has caches: processors, disks, browsers, the servers of the web.

They matter more and more. By Moore's Law, processors doubled in power every two years or so, but memory did not keep up, so processors spent ever more of their time waiting: the "memory wall". The defence is caches for caches. A modern laptop or phone has about six layers.

## What to throw out: least recently used

When a cache is full, something must go. A rule for choosing is an **eviction policy**. The founder of the subject was Les Bélády, who had learned something about what to keep and what to leave when he fled Hungary in 1956 with a change of underwear and his graduation paper. At IBM in 1966 he published what became the most cited paper in the field for fifteen years.

The aim is to have as few **cache misses** (or page faults) as possible: times when what you want is not there. The perfect policy is plain: evict whatever you will not need for the longest time. But that needs knowledge of the future. Computer scientists call such a method *clairvoyant*, name this one **Bélády's Algorithm**, and joke that it has implementation difficulties. What can you do without clairvoyance?

- **Random Eviction**: throw out anything. This does surprisingly well. Having a cache at all helps, whatever the policy, since things you use often soon find their way back.
- **First-In, First-Out (FIFO)**: throw out what you have had longest. This is Stewart's first question. (An endnote reports a defect: with FIFO a *bigger* cache sometimes works worse.)
- **Least Recently Used (LRU)**: throw out what has gone longest without being used. This is her last question.

Bélády's tests found that LRU comes closest to clairvoyance. It works because of **temporal locality**: something you have just used, you will probably use again soon. That is true of programs, and of people flicking between email, browser and document. The windows on your screen are stacked this way, and Alt-Tab lists your programs from most to least recent.

Cleverer policies exist that also count how often a thing is used, and some beat LRU in the right conditions. But LRU and small variations of it are by far the favourite. Our best guide to the future is the past in a mirror: the thing you will need next is probably the one you used last, and the thing you will need last is the one you have gone longest without.

> **Later research.** A simple rival has since done better than LRU for computers. In [tests in 2023](https://www.cs.cmu.edu/~rvinayak/papers/s3-fifo-sosp-2023-fifo-queues-are-all-you-need-for-cache-eviction.pdf) on 6,594 records of real computer traffic, a method built only from first-in, first-out queues missed less often than the leading alternatives. Its trick is to put new arrivals on short probation, because most things that are asked for once are not wanted again soon. LRU is still a good rule for a cupboard. The refinement is to be quick to let go of something new that you have used only once.

## Turning the library inside out

Libraries are memory hierarchies, with displays, stacks and distant warehouses. Most decide what to send to the warehouse by something like LRU: at Berkeley, twelve years unborrowed.

Yet at the other end they do the opposite. The books most likely to be wanted are the ones just returned, and those sit on a hidden staff-only shelf until somebody carries them back to the stacks. Meanwhile the lobby shows *new purchases*, which is FIFO. The authors' proposal: turn the library inside out. Put new purchases at the back and returned books in the lobby. Nobody would have to shelve them, the next reader would find them quickly, and students would discover what others on campus are reading.

## Keep things near where you use them

The internet seems to be everywhere and nowhere, but it is wires and racks in real places, and distance takes time. A company called Akamai carries up to a quarter of the world's web traffic by caching: it keeps copies of popular sites on computers all over the world, so that an Australian watching the BBC is served from Sydney. This is a **content distribution network**.

The principle works for goods too. Amazon's warehouses put things wherever there is room, batteries next to nappies next to barbecues, and look them up by bar code. The exception is popular items, which get an area of their own that is quicker to reach. Amazon has also patented a way of shipping goods that sell well in a region to a depot there *before* anyone orders them. Predicting one customer is hard; predicting a few thousand is easy. (A 2011 map of each state's favourite films suggests caching will work well for video: people love films set where they live.)

## Caching at home

John Hennessy, Stanford's president and a pioneer of caching, points out that we all do it already: things on the desk, things in the filing cabinet, things in the archive. Three lessons follow for a house.

1. **Use LRU, not FIFO, to decide what goes.** Keep the old T-shirt you still wear; give away the newer trousers you never do.
2. **Use geography.** Keep things where they will be used. One person keeps their running gear in a crate by the front door. A doctor keeps spare vacuum-cleaner bags behind the sofa, which her children think is mad, but that is the room where the bag always needs changing.
3. **Have several levels.** The wardrobe is one cache, the basement a slower one, a storage unit slower still; at each level, pass down what you have gone longest without. Add a faster one too. Griffiths's wife objected to the pile of clothes by the bed that he called an efficient cache. A computer scientist who studies search engines found them an answer: a valet stand, a wardrobe for one outfit.

## Piles beat files

Yukio Noguchi, an economist at the University of Tokyo, was swamped by paper and lost a good part of each day to organising it. So he put every document in a file, labelled it with a title and date, and kept them all in one box in a row. In the early 1990s he added a rule: a file always goes in at the left-hand end, whether it is new or has just been used. When he looks for one, he starts from the left. He flatly refuses to sort files by content.

He began because it was easier than finding the old place. But the **Noguchi filing system** turns out to be almost the best there is. Computer scientists had studied the problem as **self-organising lists**: you search a row from the front, and can put an item back anywhere; where should it go? In 1985 Daniel Sleator and Robert Tarjan proved that if you always put it back at the front, your total searching time can never be more than *twice* what it would be if you knew the future. No other rule can promise as much.

Now turn Noguchi's box on its side, and you have a pile, searched from the top, with everything put back on top. So the heap of papers on your desk is not a failure of character. It is one of the most efficient structures known. It looks like chaos and is a *self-organising* mess. (On a computer, sort your files by "last opened" and you have a pile there too. An endnote adds a concession to tidiness from Noguchi: coloured tabs, so you can look only among files of one kind.)

## Why we forget

In 1879 Hermann Ebbinghaus began memorising lists of nonsense syllables every day and testing himself on old ones. His results gave the **forgetting curve**: recall drops steeply at first (in the figure the book prints, from nearly 60% to about 35% within hours) and then ever more slowly, to about 20% after a month. What nobody could say was *why* it has that shape, or whether it shows that memory is good or bad.

In 1987 the psychologist John Anderson was reading about library search systems when he saw an answer. We suppose we forget because the mind runs out of room. Perhaps it has all the room it needs, and what is limited is *time to search*. Memory is like one endless library shelf: everything fits, but only things near the front come quickly. A good memory, like a good cache, is one that predicts what you will need.

So Anderson and Lael Schooler looked at how the *world* forgets. In *New York Times* headlines, in parents talking to their children and in Anderson's own email, a word is most likely to appear just after it was last used, and less and less likely as time passes. A word that was in yesterday's headlines has about a 16% chance of being in today's; after a few weeks it is down to 1 or 2%. That curve has the same shape as Ebbinghaus's. The mind seems to be tuned to the world, keeping handy what is likely to be wanted. You cannot have every book on the desk or every name on the tip of the tongue, and anything that manages so vast a store must sometimes fail to find something.

## The tyranny of experience

Fast memory costs more, but that is not the only reason for caches. Hennessy points out that *size itself* is slow: bigger cities take longer to cross, bigger piles longer to search. However good the parts, the more you store, the longer it takes to find anything.

That changes how we should think of ageing. At ten, Christian knew two dozen schoolmates; now he has thousands of contacts across four cities. A two-year-old knows two hundred words, an adult thirty thousand, and every year adds a third of a million waking minutes. What is remarkable is not that we slow down but that we cope.

Michael Ramscar's group at Tübingen has shown by simulation that merely knowing more makes it slower to recognise words, names and even letters. What is called **cognitive decline** may be, at least partly, a mind searching a bigger store. Ramscar's view is that a good deal of what looks like decline comes from having learned so much. When a name will not come, call it a cache miss. The delay is partly a measure of how much you know, and its rarity a measure of how well you have arranged it.

> **Later research.** Knowing more may explain part of the slowing, but it is unlikely to be the whole story. Ramscar's evidence came from [simulations](https://pubmed.ncbi.nlm.nih.gov/24421073/). A [2022 study](https://pubmed.ncbi.nlm.nih.gov/35108051/) used two large projects that followed the same people for years. Those whose quick thinking declined most tended to gain the *least* knowledge, or even to lose some. If a fuller mind were the main cause, one would expect the reverse. That points to some general cause behind both. An odd forgotten name is still ordinary, but a real change in memory should not be put down to knowing a lot.

## In practice

- When you run out of room, get rid of what you have gone longest without using, however new it is.
- Keep things where you use them, even if it looks odd.
- Give your belongings levels, from a chair or hook for what you are wearing this week down to remote storage.
- Put things back on top of the pile or at the front of the box, and search from there. Do not file by subject.
- Sort files on your computer by when you last opened them.
- Do not be alarmed by the odd forgotten name. It is the price of knowing a lot.

# 5. Scheduling: First Things First

With a pile of tasks and only yourself to do them, what should you do first? Time-management books disagree. Scheduling theory explains why: there are several good answers, each the best for a different goal, so you must first decide what you are trying to achieve. The chapter then covers what breaks even good schedules (blocked tasks, problems too hard to solve, interruptions) and ends with how to protect your time from constant switching.

## The gurus disagree

*Getting Things Done* tells you to do any two-minute task at once. *Eat That Frog!* says to begin with the hardest. *The Now Habit* would have you schedule leisure first and fit work around it. William James thought nothing so tiring as an unfinished task; Frank Partnoy's *Wait* praises delay.

Scheduling became a science in the factory. Frederick Taylor, who turned down Harvard to become a machinist's apprentice, put up a board showing what every machine was doing and what was waiting for it. His colleague Henry Gantt turned this into the Gantt chart. Both made the schedule visible. Neither could say which schedule was *best*.

The first such answer came in 1954 from Selmer Johnson, who studied a two-machine problem like the laundry, where each load must be washed and then dried. His rule: find the shortest single step of all. If it is a wash, do that load first; if it is a drying, do that load last. Repeat with the rest, working in from both ends. This keeps washer and dryer running together for as long as possible.

That showed that best schedules exist and can be found. But the machine that matters most is single: you.

## Choose what to measure

Here is a surprise. With one machine, if you are going to do everything, **every order takes the same total time**. So no schedule is best until you have said how you are keeping score. Before you can have a plan, you must choose a measure, and each measure has its own best plan.

| What you want | Strategy | How it works |
|---|---|---|
| The least lateness for whichever task ends up latest | **Earliest Due Date** | Do whatever is due soonest. How long tasks take does not matter. |
| The fewest late tasks | **Moore's Algorithm** | Plan by due date; as soon as something would be late, drop the *longest* task so far. Whatever you drop can be done at the end in any order, since it is late already. |
| The shortest to-do list, or the least total waiting | **Shortest Processing Time** | Always do the quickest task. |
| The most important work done soonest | **Weighted Shortest Processing Time** | Divide importance by time; do the highest first. |

The fridge shows the difference between the first two. With a box of vegetables all going off on different days, eating them by date means the worst thing you eat will be as little rotten as possible. But if you would rather throw away as few things as possible, eat by date until you fall behind, and then give up on the biggest, such as a watermelon that would take six meals.

Shortest Processing Time is best if people are waiting. With a four-day job and a one-day job, doing the long one first keeps the two clients waiting 4 + 5 = 9 days between them; the short one first, 1 + 5 = 6. It also clears your list, and your mind, as fast as possible.

But not all tasks matter equally. So give each a **weight**: a real fire in the kitchen comes before a figurative one in the inbox. Dividing weight by time gives a rule of thumb: *do a task that takes twice as long only if it is twice as important*. For a freelancer, that means taking the job with the highest hourly rate. Foraging animals seem to do it too, preferring the food with the most calories per minute of effort. Applied to debt it is the **debt avalanche**: pay off the highest interest rate first. If what torments you is the *number* of debts, the unweighted rule gives the **debt snowball**: pay off the smallest first. Which is better is still argued over.

## Procrastination: the right answer to the wrong question

If we choose our problem, procrastination looks different. Perhaps it is not a bad method but a good method for the wrong goal.

David Rosenbaum's team asked people to carry either of two heavy buckets to the end of a corridor. One stood beside them, the other partway along. People grabbed the near one and lugged it all the way, past the other. The researchers called it **pre-crastination**: hurrying to finish a subgoal, even at extra effort. Someone who puts off a big project to deal with trivia is doing the same. They are shortening the list as fast as possible, which is Shortest Processing Time, perfectly carried out, for a measure they do not really care about.

Computers make this worse by choosing the measure for us. The red number on your email icon counts every message as equal, and so invites you to do the easy ones first. Computer scientists know the result as a denial-of-service attack: swamp a system with trivia and what matters gets lost. (In an episode of *The X-Files*, a vampire who compulsively tidies is foiled by a spilled bag of seeds, which he is still picking up at sunrise.) If the number does not reflect what you care about, turn it off.

## When the important thing is stuck

In 1997 the Pathfinder spacecraft landed on Mars and then seemed to dither, neglecting its top-priority job for others of middling importance until it reset itself, losing most of a day each time. The cause was **priority inversion**. A low-priority task had hold of something the top-priority task needed, and was then interrupted. The top task could not run; so the system turned to the medium ones; and the low one, stuck behind them, never got its turn to finish and let go. The cure, sent across millions of miles, was **priority inheritance**: a task that blocks something important takes on its importance until it is out of the way.

So doing the most important thing you can at each moment is not enough. Goethe is supposed to have said that what matters most should never be at the mercy of what matters least. But sometimes it is. If A must be done before B can start, theorists call this a **precedence constraint**, and the trivial A is then as important as B. Laura Albert McLay, with three children, cannot leave the house until they have eaten, and they cannot eat until somebody remembers the spoons. Jan Karel Lenstra once helped a friend move who kept putting off a repair that did not seem urgent: but it needed a borrowed tool, the tool had to go back in the van, and the van was due. The friend was Eugene Lawler, probably the world's expert on precedence constraints.

## Most schedules cannot be perfected

Lawler showed that some such problems are easy. For Earliest Due Date with tasks that depend on others, build the schedule *backwards*: of the tasks nothing else depends on, put the one due latest at the end, and repeat. But for Shortest Processing Time, he proved that adding dependencies makes the problem **intractable**, meaning that there is (almost certainly) no efficient way to solve it.

Slight changes push problems over that edge. Moore's Algorithm works if all tasks matter equally; if some matter more, the problem is intractable. So are nearly all of them if some tasks cannot start before a set time, as when the bins may not go out until Tuesday night. A survey of every known type of scheduling problem found 9% that can be solved efficiently, 84% proved intractable and 7% still unknown. If managing your calendar perfectly seems impossible, that is because it usually is. But the simple rules above are still good starting points.

## When tasks arrive without warning

One thing makes scheduling easier: being allowed to stop a task and switch to another, known as **preemption**. With it, the simple rules work again even when tasks start at different times. When something new comes up, compare it with what you are doing:

- by Earliest Due Date, switch if the new task is due sooner;
- by Shortest Processing Time, switch if the new one can be finished sooner than what is left of the old;
- by importance per unit of time, switch if the new one scores higher.

Better still, these remain the best strategies (on average) when you do not know what is coming. The weighted rule is the nearest thing to an all-purpose one: **when new work arrives, divide its importance by the time it will take; if that beats what you are doing, switch, and otherwise carry on.**

Oddly, several of the goals it serves become intractable if you know everything in advance. Clairvoyance can be a burden. When you cannot see ahead, a plain list of things to do will serve you as well as a schedule. The entrepreneur Jason Fried advises people who cannot start without a perfect plan to call it a guess and relax.

## Every switch costs: thrashing

But switching is not free. A computer changing tasks must save its place in one, choose the next, and load all that it needs for that. This **context switch** is metawork, and nothing gets done during it. For people the cost, in delay and error, runs to minutes. Anybody interrupted more than a few times an hour may do no work at all. Christian never sets aside less than ninety minutes for writing, since the first half hour goes on remembering where he was. Kirk Pruhs, a scheduling expert, does errands if he has less than an hour.

Take on too much, and switching swallows everything. In the 1960s Peter Denning noticed that as programs were added to a computer, it coped until, at some unpredictable point, it all but died. He called it **thrashing**. Each program needs a certain amount of information at hand, its working set. When these no longer fit in memory together, each program on its turn throws out the others' things to fetch its own, and is switched off before it has done anything. A juggler given one ball too many does not drop that one; they drop them all. So performance does not sag. It falls off a cliff.

If you have ever wanted to stop everything just to write down all you had to do, and had no time even for that, you were thrashing. What to do about it:

- **Get more memory.** Computers can; you cannot.
- **Say no.** Denning's advice was to refuse a new task if there is not room for it.
- **Stop prioritising.** Choosing is itself work. Scanning an inbox again and again for the most important message is O(n²): three times the messages, nine times the work. When you are making no progress, any order is better than none. Answer your email in whatever order it lies. Linux's designers replaced a clever scheduler with a simpler one for just this reason: it took less time to decide.

## Responsiveness against throughput

How quickly you react (**responsiveness**) and how much you get done (**throughput**) pull against each other. A receptionist is responsive so that others can have throughput. If you must do both, slow down.

A computer gives every running program a slice of time in turn. With too many programs the slices would shrink until they held nothing but switching, so systems set a **minimum slice** and refuse to go below it: the turns come less often, but each is long enough to be of use. For people this is **timeboxing** or the pomodoro: set a timer and do one thing until it rings.

How long should a slice be? For getting things done, as long as possible. Your computer works as long as it can away from you, and checks your mouse just often enough for you not to notice any lag. The rule for you is the same: **decide how responsive you need to be, and be no more responsive than that.**

## Batch your interruptions

If you have many small tasks, use **interrupt coalescing**: let them gather and do them together. If bills always allow a month, pay them all on the first. If nobody needs an answer within a day, check email once a day. Peter Norvig, Google's director of research, found himself going to town three times in one day and diagnosed a bug in his algorithm.

Some institutions do this for us. The post comes once a day, and it makes no difference whether you reply within five minutes or five hours. A professor's office hours gather the students' questions together; even the weekly meeting, so often cursed, protects people from unplanned interruption.

The patron saint of the method is the programmer Donald Knuth. He does one thing at a time and has had no email address since 1990, because email suits people who must keep up with things, and his work is to dig deep into them. He looks at his post every three months, his faxes every six, and reports of faults in his TeX software every several years (2014, and then 2021). You need not go so far. But ask for devices that tell you everything once in ten minutes and not one thing at a time.

## In practice

- Before you plan, decide what counts: the worst lateness, the number of late things, the length of the list, or importance.
- If in doubt, divide importance by time and do the highest first. Do a job that takes twice as long only if it matters twice as much.
- When you catch yourself clearing trivia, ask whether a shorter list is really what you want. Switch off counts of unread things.
- If something important is stuck, find what blocks it and treat that as equally urgent.
- Do not try to perfect your calendar. Keep a list, and decide as things come up.
- Overwhelmed? Refuse new work, stop ranking, and do things in any order.
- Choose the slowest response you can get away with. Work in long blocks, and deal with small things in batches.

# 6. Bayes's Rule: Predicting the Future

How can you predict anything from very little evidence, perhaps a single case? Combine what you have just seen with what you already believed. The formula for this, Bayes's Rule, yields a few simple rules of thumb for guessing how long things will last, depending on what kind of thing they are. People turn out to use the right rule with remarkable skill, so long as their picture of the world is accurate. That makes the picture worth protecting.

## Predicting from one fact

In 1969 the astrophysicist J. Richard Gott stood at the Berlin Wall, then eight years old, and wondered how much longer it would stand. The question seems absurd: politics cannot be forecast, and he had a single fact. But we do this constantly. The tourist at your bus stop has been waiting seven minutes; should you stay? A friend has been seeing someone for a month; should they accept a wedding invitation together? We hear a lot about big data, yet everyday life runs on **small data**.

## Bayes: reason forward, then backward

The Reverend Thomas Bayes, an eighteenth-century minister in Tunbridge Wells, thought about raffles. If you buy ten tickets and five win, you would say half of all the tickets win. But if you buy one and it wins, you can hardly say that they all do. What should you say?

You are trying to reason backward, from the tickets you drew to the pool they came from. Bayes's insight was that to do this you must first reason *forward*. Suppose each possibility in turn were true. How likely would you be to have seen what you saw? (Statisticians call this the **likelihood**.)

Say you have drawn three winners out of three. If all tickets win, that was certain. If half win, the chance was 1/2 × 1/2 × 1/2 = 1/8. If one in a thousand wins, it was one in a billion. So, other things being equal, "all win" is eight times likelier than "half win", which is 125 million times likelier than "one in a thousand".

Bayes left his paper unpublished. After he died in 1761, his friend Richard Price found it and saw its value.

## Laplace's Law: how to turn a few tries into odds

The French mathematician Pierre-Simon Laplace, who knew nothing of Bayes, went further in 1774. A raffle could have any proportion of winners, so there are infinitely many possibilities, and he showed that they boil down to one simple estimate:

> Add one to the number of successes, add two to the number of tries, and divide the first by the second.

This is **Laplace's Law**. One win in one try gives 2/3. Three in three gives 4/5. Five in ten gives 6/12, or a half, as you would expect. Is your bus likely to be late? Count the times it has been, plus one, and divide by the number of trips plus two. (If you have met similar cases before, add their successes and tries to the count, says an endnote. After seeing 100 lotteries in which 10% of tickets won, one winning ticket in a new one should not excite you.) The law works with one case or millions: the sun has risen about 1.6 trillion times running, so you may be confident about tomorrow.

## Bayes's Rule: evidence times belief

What if some possibilities are likelier than others to begin with? A friend puts nine ordinary coins and one two-headed coin in a bag, draws one at random and tosses it: heads. Which did they draw?

A two-headed coin is twice as likely to come up heads. But an ordinary one was nine times as likely to be drawn. Multiply the two: an ordinary coin is 9 ÷ 2 = 4½ times as likely.

That is **Bayes's Rule** (worked out, in fact, by Laplace): *multiply what you believed before by how well each possibility explains what you saw*. The belief you held before is your **prior**. You cannot do without one. If you did not know what was in the bag, the toss could tell you nothing about which coin it was. Some have thought it unscientific to rely on priors, but we rarely come to anything with a blank mind.

## The Copernican Principle: it will last as long again

Copernicus suggested that the Earth is nowhere special in space. Gott supposed that he was nowhere special in *time*. If he had come to the Wall at a random point in its life, then his best guess was that he had come halfway through, and so **it would last as long again as it had lasted already**: eight more years. (It lasted twenty.) He called this the **Copernican Principle**.

By this rule the United States will last until about 2255, Google until about 2032, and your friend's month-old romance for another month. If a building site has gone seven days without an accident, take only a short job there. And a bus stop needs no expensive display of when the next bus is due; saying how long ago the last one left would be a useful hint.

Critics soon objected that a man of ninety will not live to 180, and a boy of six is not due to die at twelve. Both the success and the failure can be explained. The principle is Bayes's Rule with an **uninformative prior**, the assumption that you know nothing, so that the wall might fall in five minutes or stand for five millennia. Any life shorter than eight years is ruled out by the fact that it is eight; any vastly longer one would make it a strange coincidence that you came so near the start. Balance these, and you get double.

So the principle is right when you know nothing, and wrong when you know something. The statistician Harold Jeffreys reasoned in the same way about trams: see one, double the number painted on it, and you have an estimate of how many the city owns. A problem like it arose in war. In the Second World War, spying and aerial photographs suggested that Germany was making about 1,400 tanks a month. Statisticians using the serial numbers on captured tanks said 246. The true figure was 245.

## Three kinds of thing, three rules

If you do know something about the kind of thing you are looking at, you can do better. What matters is its *distribution*, the pattern of how long, or how big, such things are.

| Kind of thing | Pattern | Examples | Prediction rule | Surprising when |
|---|---|---|---|---|
| **Normal distribution** (the bell curve) | Most cluster round a typical value | Human lifespan, height, blood pressure, film length | **Average Rule**: predict the average; past the average, predict a little more | It ends early |
| **Power-law distribution** (scale-free) | Most are small, a few enormous; no typical value | Town size, income, film takings, length of poems, age of institutions | **Multiplicative Rule**: multiply what you have seen by a constant | It ends after a long run |
| **Erlang distribution** (memoryless) | Independent of the past | Gaps between phone calls, radioactive decay, politicians' terms in office | **Additive Rule**: always predict the same amount longer | Never: each moment is as likely as any other |

**The Average Rule.** Men in the United States live about 76 years. So a boy of six should live to 77 (a touch over average, since he has survived infancy), and a man of ninety to 94. A thing of this kind that has gone on too long will end soon.

**The Multiplicative Rule.** The average American town has 8,226 people, but that tells you little, because most are much smaller and a few are huge. Two-thirds of Americans earn less than the average income, while the top 1% make almost ten times the average. Such patterns arise by **preferential attachment**, where the rich get richer: popular sites attract links, big cities attract newcomers. Here the only clue to the scale is what you have seen. The Copernican Principle multiplies by 2. For film takings the number is about 1.4: a film that has made $6 million will probably end at $8.4 million. The longer such a thing has gone on, the longer it will go on. The poet Dean Young despairs when a poet reading aloud announces part four, since a poem with more than three parts might have any number. Rightly, as it turns out: poems follow a power law.

> **Later research.** True power laws are less common than was thought. A [2019 study](https://pubmed.ncbi.nlm.nih.gov/30833554/) tested nearly 1,000 networks, social, biological and technological, for the pattern in which a few members have most of the links. Strong evidence of a power law was rare, and for most of them another lopsided curve, the log-normal, fitted as well or better. Others [reply](https://arxiv.org/abs/1811.02071) that the test was unrealistically strict and that such networks are not so rare. Many things are certainly lopsided, with a few giants and no useful average. What is in doubt is whether one constant multiplier suits them at every size.

**The Additive Rule.** A card player promises to quit at his next blackjack, about twenty hands away. Twenty hands later, with no blackjack, he says the same: about twenty hands. He is right both times, because the cards have no memory. "Five more minutes" may be an honest estimate every time it is said. This may also be what makes gambling addictive. Were wins bell-shaped, you would know one was due; were they a power law, a drought would tell you to stop; but with no memory, there is never a right moment to quit.

Which kind you are dealing with can matter enormously. The biologist Stephen Jay Gould learned that half of those with his cancer died within eight months. Had that been a bell curve, he had eight months. But he read further and found a long tail stretching years beyond: the longer he lived, the longer he was likely to. He lived twenty years more.

## We are better at this than we know

As a graduate student, Griffiths, with Josh Tenenbaum of MIT, asked people to predict lifespans, film takings, politicians' terms and so on from one fact each (a man's age, the takings so far). Their answers were very close to those of Bayes's Rule applied to real data. Without knowing it, people used the Multiplicative, Average and Additive rules where each belonged.

> **Fact check.** The close match was between the facts and the answers of the whole *group*, and averaging many people cancels out their separate errors. A [2008 reanalysis](https://pubmed.ncbi.nlm.nih.gov/21585446/) showed that the same results would appear if each person could call to mind just two examples of the kind of thing in question. Griffiths and colleagues tested that idea with a different experiment and [found against it](https://pubmed.ncbi.nlm.nih.gov/21585493/): individuals did seem to know a good deal about how such things are spread. So the finding has support, but a crowd's guess is a safer guide than your own.

The lesson is that **small data is seldom as small as it looks**. One fact is enough because we bring so much to it: we have absorbed from life surprisingly accurate priors about all sorts of things. So accurate, in fact, that researchers can work backwards and learn about the world from people's guesses. Nobody publishes figures for how long callers are kept on hold, but people expect to wait in all about 1⅓ times as long as they have waited so far, which implies a power law.

But without good priors, we fail. The one thing people got wrong was how long the pharaohs reigned. Good predictions need good priors. And so your predictions reveal your experience.

## The marshmallow test, read again

In Walter Mischel's famous test, small children could eat a treat now or have two if they waited for the adult to come back. Some waited a while, painfully, and then gave in. That looks foolish: why not give in at once? Joe McGuire and Joe Kable point out that it depends on what they expect. If you think adults come back after a usual sort of time, then after a long wait they must be nearly here: hold on. If you have no idea how long they might be, a long wait suggests a longer one to come: cut your losses.

Mischel found decades later that the children who had waited did better in life, and this was taken to show the power of willpower. But researchers at Rochester tried something first. Children were promised better art materials, and the adult either brought them or came back with an apology. Those she had let down were likelier to eat the marshmallow. So the test may measure not willpower but trust. Children who fail it, and who struggle later, may have learned that adults cannot be relied on. Self-control matters; so does growing up among people who keep their word.

> **Later research.** The link with later success has mostly melted away, whatever the test measures. A [2018 study](https://pubmed.ncbi.nlm.nih.gov/29799765/), looking mainly at children whose mothers had not finished college, found a link with school results at 15 half as strong as the original, and two-thirds of that went once family background and early ability were allowed for. When [113 of the children Mischel had tested](https://pubmed.ncbi.nlm.nih.gov/33424063/) were surveyed in their late forties, waiting as a child did not predict their money or education. A [2024 study](https://pubmed.ncbi.nlm.nih.gov/39073534/) of 702 people at 26 found no reliable link with achievement, health or behaviour. The experiment on trust is suggestive, but it had only [28 children](https://pubmed.ncbi.nlm.nih.gov/23063236/).

## Protect your priors

A good Bayesian knows the world in its true proportions. Animals manage this naturally, because they experience things as often as they happen. Then came language. People talk about what is interesting, and interesting things are rare. A man bitten by a snake tells the tale all his life, and others repeat it. Print, television and social media spread such stories mechanically, and distort our sense of how common they are.

You may have seen as many crashed planes as crashed cars, though the cars were on your road and the planes on a screen. All the people killed in American airline crashes since 2000 would not fill half of Carnegie Hall; those killed on American roads outnumber the population of Wyoming. Through the 1990s the American murder rate fell by 20%, while gun violence on the news rose by 600%.

To predict well without effort, keep your priors clean. That may mean turning off the news.

## In practice

- To estimate odds from a few tries, add one to the successes, two to the tries, and divide.
- Before you judge any evidence, ask two things: how likely was this explanation beforehand, and how well does it account for what I saw?
- If you know nothing about how long something lasts, guess that it will go on as long again as it has so far.
- If you know something, ask which kind it is. Does it cluster round an average, have no typical size, or have no memory? Then use the average, multiply, or add a constant.
- When given an average, ask for the shape of the curve.
- Be someone whose word children can rely on.
- Watch less news: it gives you a false idea of what is common.

# 7. Overfitting: When to Think Less

Can you think too much? We assume that weighing more factors leads to better decisions. Machine learning has shown that it can lead to much worse ones. A model that explains every detail of what you have seen may be explaining accidents, and will then predict badly. The chapter shows how to spot this, called overfitting, and how to prevent it: prefer simple answers, and when you are uncertain, stop thinking early.

## Darwin's list

In 1838 Charles Darwin, wondering whether to propose to his cousin Emma Wedgwood, took a sheet of paper and weighed it up. For marriage: children, companionship, music and conversation. Against it: lost time, less freedom, visits to relatives, the cost and worry of children, less money for books, and the chance that a wife might dislike London. Marriage won by a little, and he wrote at the foot of the page that it was proved.

Benjamin Franklin had recommended the method a century before under the name of Moral Algebra. Spend several days listing reasons on each side, strike out those that balance, and see what is left. It looks admirably rational. Both men took it for granted that more thinking is better.

## More factors can mean worse predictions

Every decision is a prediction, and every prediction has two jobs: to explain what you have seen, and to say something about what you have not. These pull against each other.

The authors take figures from a German study of how satisfied people are with life in the first ten years of marriage. The trend is gently down. Suppose you want a formula that fits these ten points and runs on beyond.

| Model | Fit with the data | What it predicts |
|---|---|---|
| **One factor** (time): a straight line | Rough; gets the main trend | Decline for ever, to infinite misery |
| **Two factors** (time, time squared): a gentle curve | Better | An early decline that levels off, which is what experts believe happens (people drift back to their usual level of happiness) |
| **Nine factors**: a curve free to bend many times | Perfect; passes through every point | Misery at the altar, sudden joy, a bumpy ride, and a plunge after year ten |

The nine-factor model has all the information the others have, and more. Yet it predicts worst. Repeat the survey with other people, so that the points shift a little, and the simple curves barely move, while the nine-factor one thrashes about wildly.

A model that is too simple can miss the real pattern. But one that is too complicated becomes oversensitive to the particular points it was given. This is **overfitting**. Extra factors are not merely of less and less use. They can make predictions *dramatically worse*.

> **Later research.** This is still sound for a formula with a few factors and a few points, but it is no longer the whole story. Modern systems such as neural networks are often made so large that they fit their data perfectly, and yet they predict well. A [2019 paper](https://pubmed.ncbi.nlm.nih.gov/31341078/) showed the pattern in many kinds of model: as complexity grows, predictions first improve, then get worse, as this chapter says, and then, well past the point of a perfect fit, improve again. So more complexity is not always worse. That is a finding about computers, and no evidence that people with little to go on should think longer.

(The endnotes give the statisticians' terms: a model too simple suffers from **bias**, one too complex from **variance**, and reducing one tends to increase the other.)

## Worshipping the data

If your data were plentiful, free of error, perfectly representative and exactly about what you care about, then the most complex model would be the best. They hardly ever are. Surveys contain mistakes. Happiness is hard even to define. A flexible model will fit any pattern it finds, including ones that are only noise.

And usually we measure not what we want but a stand-in for it, a **proxy**. Choosing, we go by what matters to us now in guessing what will please us later (people pay to remove the tattoos they paid to get). Forecasting a share price, we know only what went with it in the past. The authors call overfitting a kind of idolatry: bowing down to what we can measure and forgetting what it stands for.

## Overfitting everywhere

- **Food.** Taste is the body's proxy for nutrition. For most of our history, liking fat, sugar and salt was a good guide. Now that we can make food as fatty and sweet as we please, we can satisfy the proxy and ruin our health.
- **Fitness.** Low body fat and big muscles go with health. Chase them by extreme dieting and steroids and you get only the picture of health.
- **Fencing.** It began as training for duels. Electronic scoring turned it into a contest to flick a button against the opponent with a whippy blade, which wins points and would lose a duel.
- **Business.** A company tends to become whatever its chief executive measures. V. F. Ridgway in the 1950s listed cases: a job agency that judged staff by interviews held, so they rushed them; investigators with monthly quotas who took easy cases and left urgent ones; a factory that pushed output and neglected repairs. None of these people had failed at their goals. They were brilliantly achieving the wrong ones. Websites paid by the advertisement fill up with advertisements until readers leave.
- **Police and soldiers.** Drilling makes actions automatic, including the wrong ones. Police have been found dead holding spent cartridges, which they had been trained to pick up tidily on the range. FBI agents would fire two shots and holster their guns, as in practice, whether or not they had hit anything. One officer snatched an attacker's gun and handed it back, as he always did with his trainers. Such habits are called **training scars**.

> **Fact check.** The most famous case of officers dying with spent cartridges on them appears to be a myth. It is told of James Pence, one of four California patrolmen killed at Newhall in 1970, and was taught in many police academies. Mike Wood, who studied the photographs and reports, found that Pence had [dropped the empties on the ground](https://www.police1.com/police-training/debunking-the-newhall-myths-why-the-truth-still-matters-for-every-officer) and was reloading when he was shot. The book takes its version from the writer Dave Grossman, who names no case in the passage quoted. That people do under stress what they have practised is not in dispute.

## How to detect it: cross-validation

Overfitting starts out looking like success, so how can you tell? The main tool is **cross-validation**: test a model not on what it was built from but on something it has not seen. There are two ways.

1. **Hold some data back.** Fit your model to eight of the ten points, and see how it does on the other two. If it fits the eight perfectly and misses the two badly, beware.
2. **Check against another measure.** If schools test by multiple choice, let them also give a few pupils, chosen at random, an essay or an oral exam. If the standard scores rise while these fall, pupils are being taught to the test. In the same way, police could be given an unfamiliar exercise from time to time to see whether their skills carry over.

## How to prevent it: penalise complexity

Occam's razor says to prefer the simplest explanation, other things being equal. In the 1960s the Russian mathematician Andrey Tikhonov made this precise: charge a model for its complexity, so that a more complicated one is accepted only if it does *much* better. This is **regularisation**.

A popular form is the **Lasso**, devised by Robert Tibshirani in 1996. It penalises the total weight given to all the factors, which pushes most of them to zero. Only the few that matter survive.

Nature does it too. Brains burn about a fifth of our energy, so evolution gives us only as much brain as pays for itself, and brains seem to keep as few neurons firing as they can. Language does it: long speeches tire speaker and listener, so business plans shrink to a lift-ride pitch, and wisdom to proverbs. So does memory: what cannot be held is dropped.

## Simple rules can beat clever ones

Harry Markowitz won a Nobel Prize for working out how to divide money among investments in the best way. For his own pension, he ignored his theory. He imagined how he would feel if shares soared without him or crashed with all his money in them, and put half in shares and half in bonds.

Was that irrational? His theory is best only if you have good estimates of how each investment will behave; with poor ones it can go badly wrong. An even split uses no data, so it *cannot* overfit. If you really know the numbers, use the theory. If your numbers are shaky and a lot rides on them, simplify.

Gerd Gigerenzer and Henry Brighton argue from such cases that the shortcuts people use, or **heuristics**, are often not second best. Less information, calculation and time can make an answer *more* accurate.

## Moving slowly: the weight of history

Another way to avoid overfitting is to adapt slowly. Fashions in food show the danger of doing it fast: soy milk gives way to almond milk; coconut water sales grow three-hundred-fold in ten years; kale goes from a salad-bar decoration (Pizza Hut had been the biggest buyer) to a craze. News and supply chains let a culture swing round after a single study.

Evolution changes slowly and has to make do with what it has. Our nerves cross over, so that each side of the brain controls the other side of the body, probably because an early ancestor's body twisted half round relative to its head. Two of the three bones in our ears were once part of a reptile's jaw. Such baggage looks inefficient, but it keeps a species from fitting itself too closely to today's conditions, and so makes it ready for tomorrow's. In culture, tradition does the same. Lean towards the bandwagon; do not leap on it.

## Early stopping

Many learning programs start with the most important factor, then add the next most important, and so on. So you can prevent overfitting simply by stopping them before they finish: **early stopping**.

People are like this too. More time to decide guarantees only that you will consider more factors, more what-ifs, more pros and cons. Griffiths found it out as a new professor. He prepared his first course for more than ten hours per lecture. For his second he had far less time and feared disaster, and the students liked it better. The extra hours had gone into details that only confused people. He had been using his own taste as a proxy for theirs, which is a decent guide but not one to perfect.

If what occurs to you first is likely to matter most, then past a certain point more thought makes the answer worse. So there is a rational case for thinking less.

## When to think less

The test is **the gap between what you can measure and what matters**.

- If you have all the facts, they are reliable, and you can directly judge what you care about, think long and hard.
- If you are very uncertain, or your data are few, or you do not know how you will be judged, keep it simple and stop early. The greater the uncertainty, the earlier.

When everything is foggy, use a broad brush. The entrepreneurs Jason Fried and David Heinemeier Hansson sketch new ideas with a thick marker, because a fine pen tempts them into details too soon; the further ahead they look, the thicker the pen. So going with your first instinct can *be* the rational choice, above all when things are complicated, unstable and uncertain.

> **Fact check.** There is good reason to keep a *rule* simple when things are uncertain, but that is not the same as trusting a gut feeling. Daniel Kahneman, who doubted intuition, and Gary Klein, who admired it, [wrote a paper together](https://pubmed.ncbi.nlm.nih.gov/19739881/) to settle when it can be relied on. They agreed on two conditions: the situation must be regular enough to be predictable, and the person must have had a real chance to learn its patterns. Unstable and unfamiliar situations fail both. They added that feeling sure is no sign of being right.

Darwin, it turns out, was wiser than he looks. What decided him, children and companionship, was the first thing on his list; the book budget was a distraction. And the facsimile of his notes shows that he stopped when he reached the bottom of the page. If a reason did not fit on the sheet, it did not count. He next began another list about *when* to propose, then told himself to trust to chance, and within months he and Emma were engaged.

## In practice

- List only as many reasons as fit on one sheet of paper. Trust the first few.
- The less certain you are, the simpler your plan should be and the sooner you should stop.
- Before optimising a number, ask what it stands for, and whether you could raise it without getting what you want.
- Check any success against something it was not built for: new cases, or a different measure.
- With shaky information, split evenly or use a simple rule.
- Be slow to follow fashions, in food above all.
- Draft with a thick pen. Do not polish work whose judges you cannot read.

# 8. Relaxation: Let It Slide

What should you do when the perfect answer is out of reach, however hard you try? Many real problems are of this kind, and computer science can prove it. The chapter's answer is neither to slog on nor to give up but to **relax the problem**: solve an easier version, and use that to find a good answer to the real one. There are three ways: drop some rules, allow in-between answers, or turn rules into penalties.

## The wedding seating plan

In 2010 Meghan Bellows was finishing a doctorate in chemical engineering, placing amino acids along protein chains, and planning her wedding. Nine college friends wanted to sit together; who should be their tenth? Eleven relatives belonged at a parents' table that held ten. Where should the babysitter go? One evening she saw that the two problems were the same. Guests were amino acids, and friendships were binding energies.

So she gave every pair of guests a score: 0 if strangers, 1 if they knew each other, 50 if a couple (and 10, by special privilege, for anyone her sister wished to sit with). She set limits on table size and a minimum score for each table, so that none became the sad table of leftovers, and asked a computer to make the total as high as it could.

With 107 guests and 11 tables there are about 11¹⁰⁷ possible plans, a number of 112 digits; the atoms in the observable universe need only 80. After thirty-six hours on a laboratory computer it had seen a sliver of them, and almost certainly not the best. But its plan was a success. It suggested things nobody had thought of, such as seating her parents with old friends in place of family. Her mother made just a few changes.

## The travelling salesman

Abraham Lincoln, as a young lawyer, rode a circuit of towns in fourteen Illinois counties twice a year. How could he visit every one, none twice, by the shortest route?

This is the **travelling salesman problem**, the most famous case of **constrained optimisation**: find the best arrangement, by some score, within some rules. It has obsessed mathematicians since the 1930s. (Merrill Flood, of the secretary problem, helped to spread it.) You *can* find the answer, by measuring every possible route. But routes multiply so fast with the number of towns that this takes factorial time, like sorting cards by throwing them in the air. Is there any better way? By the 1960s Jack Edmonds guessed that there was none.

## Some problems are just hard

Edmonds and Alan Cobham then proposed a way to say which problems can reasonably be solved. An algorithm counts as efficient if it runs in **polynomial time**: the work grows like *n* to some power (n², n³ and so on). A problem is **tractable** if we know an efficient algorithm for it and **intractable** if we do not. Beyond small sizes, no computer can crack an intractable problem.

The authors call this perhaps the central insight of computer science: difficulty can be measured, and some problems are just hard. The travelling salesman belongs to a class for which nobody has found an efficient method or proved that there is none, though most experts believe there is none. So do a great many others, from fire safety to public health. (The endnotes name this the P versus NP question, and add that even Sudoku and Tetris are in the class.)

But a verdict of "intractable" is not an excuse. Jan Karel Lenstra compares such a problem to a dangerous opponent: knowing how strong it is does not excuse you from the battle.

## Constraint relaxation: drop some rules

The simplest way to relax a problem is **constraint relaxation**: take away some of the rules, solve what is left, and then bring the rules back.

Let the salesman pass through a town more than once, and retrace his steps for nothing. The answer is now the **minimum spanning tree**: the least road needed to connect all the towns. A computer finds that almost at once, and it helps in two ways.

- **It gives a limit.** The tree can never be longer than the real route, since it has fewer rules to obey. If the tree is 100 miles long and you have found a route of 110, you know that yours is within 10% of the best, without knowing what the best is.
- **It gives a place to start** looking for the real route. With methods like this, a tour of every town on Earth has been found that is within 0.05% of perfect.

You have met the idea in questions used by careers advisers. What would you do if you were not afraid? If you could not fail? If you won the lottery? If all jobs paid the same? Each drops a rule, so that you can make progress in an easier world and bring something back.

Relaxing will not give you the perfect answer. But the trade is often a wonderful one: for some problems, an answer at least half as good as the best in a quadrillionth of the time.

## Continuous relaxation: allow in-between answers

Many problems are hard because they are **discrete**: the answer is this or that, with nothing between. How few fire engines, and where, can reach every house within five minutes? You cannot station half an engine. Or suppose you want to invite everybody you know to a party but post few invitations, by asking a few well-connected friends to bring everyone they know. Which friends? (Marketers and campaigns ask this too, and epidemiologists choosing whom to vaccinate.) Both are intractable.

**Continuous relaxation** allows fractions, which makes such problems easy. The answer may be that one person should get two-thirds of an invitation and another a quarter. Then turn the fractions back into reality:

- **round them**: invite everyone who got a half or more; or
- **treat them as probabilities**: toss a coin for each half.

For the invitations, rounding is guaranteed to reach everyone with at most twice as many as the best possible plan. That may sound weak, but it takes little effort and beats guessing.

## Lagrangian relaxation: turn rules into penalties

As a child Christian complained of all the things he *had* to do. His mother answered that he did not have to do anything: not homework, not chores, not even obey the law. There would be consequences, and he could decide whether to face them.

This is **Lagrangian relaxation**. A problem has rules and a score. Move some of the rules into the score, so that breaking them is no longer impossible but merely costly. (Let an eleventh guest sit at a table, but take off points for elbow room.) When the problem says "do this or else", ask: or else what?

Michael Trick uses it to schedule sports leagues, a problem far too large for brute force. Continuous relaxation is no help there, since you cannot play half a game. So he works with the leagues to soften their demands, which are endless: who meets when, which rivals play last, when a stadium is taken, which big games television wants and which must not clash. He has found that many so-called absolute rules have already been broken. A league insists that it never does something; he shows that last year it did it three times. Baseball people believe that the two New York teams never play at home on the same day. They do, a few times every year. Once impossible becomes merely undesirable, he can ask a better question: how close can you get?

## Learning to relax

| Kind | What you do | Everyday version |
|---|---|---|
| Constraint relaxation | Remove some rules, solve, put them back | What would I do if money were no object? |
| Continuous relaxation | Allow in-between answers, then round | Tea or lemonade? Imagine a mixture, and see which side it leans to |
| Lagrangian relaxation | Make rules into penalties | A band plays past the curfew and pays the fine |

Relaxed answers help from both sides. They show the best you can hope for: if you could teleport across town, eight one-hour meetings would still be the most that fit in an eight-hour day. And because they can be turned back into real ones, they also give you something that is sure to be good enough.

The columnist Christopher Booker says that plans driven by unconscious wishful thinking end in disaster, since fantasy must collide with reality. Relaxation is *conscious* wishful thinking, with a way back. And if a problem seems impossible, you may be right. That is some comfort, too.

## In practice

- If a problem will not yield, ask whether it is simply hard. If so, stop seeking the perfect answer.
- Drop a constraint and solve what is left. Then see how much of the answer survives when you put it back.
- For an either/or choice, imagine any mixture is allowed, see what you would pick, and round it off.
- List your unbreakable rules, and ask of each: or else what? Some are only prices.
- Use the easy version to learn the best you could hope for, and stop when you are near it.

# 9. Randomness: When to Leave It to Chance

When is it wise to stop reasoning and toss a coin? Chance looks like the opposite of reason, a last resort. In computer science it is often the best tool there is: for some problems a method that uses chance finds a good answer faster than any known method that does not. The chapter shows three uses. Sample at random to understand what is too complicated to analyse. Accept a small chance of error to save enormous effort. And use random jolts to escape from a good answer on the way to a better one.

## Sampling: just play the game

In 1777 the Comte de Buffon worked out the odds that a needle dropped on lined paper will cross a line; the answer involves π. Laplace saw that you could turn this round and *estimate* π by dropping needles. (People have tried. An Italian mathematician's result in 1901 was so precise that it was almost certainly faked.) The general lesson is that you can learn about something complicated by taking random samples from it.

It became practical with computers. Stan Ulam, a mathematician who had worked on the atomic bomb, was recovering from brain surgery in 1946 and playing a lot of solitaire. What, he wondered, are the chances that a shuffled pack can be won? There are far too many orders to work through. After trying, he thought of something simpler: play many games, and count how many come out. In a complicated enough problem, he wrote, sampling beats trying to examine every chain of possibilities, and this teaches some modesty about the limits of rational thought.

Sampling is not more *exact* than analysis, but it gives an answer where analysis gives none. Nuclear reactions branch like games of solitaire, so Ulam, John von Neumann and Nicholas Metropolis used the idea on the bomb, and Metropolis named it the **Monte Carlo Method**, after the casino. It is now a foundation of scientific computing.

## Randomness for yes-or-no questions

Chance helps even where nothing is uncertain. Michael Rabin showed this in 1975 with one of the oldest problems: is a number prime (divisible only by itself and 1)? This used to be thought useless, but now secure communication depends on it. Multiplying two huge primes is quick, and splitting the result up again could take millions of years, so almost everything secret online begins with a hunt for primes. Checking a number hundreds of digits long by trying to divide it is hopeless.

Gary Miller had found a quick test, with one flaw: if it said a number was *not* prime it was right, but if it said a number was prime it might be wrong. Rabin proved that for a number picked at random to run the test with, it would be wrong at most one time in four. So run it again with another number. Each pass divides the doubt by four. Ten passes, and the chance of error is under one in a million; fifteen, one in a billion; forty, the standard for internet security, less than one in a million billion billion, so that if you tested as many numbers as there are grains of sand on Earth, you would expect no mistakes at all. This is the **Miller-Rabin test**, and your phone uses it whenever you pay online. A method that is certain was found in 2002, but it is slower, so the random one is still what is used.

It may seem odd to call a number "probably prime". You can never be wholly sure, but you can very soon be as sure as you like.

Another case: are two complicated algebraic expressions really the same? Put random numbers into both. If they keep giving the same answers, it would be a huge coincidence if they differed. No practical method without chance is known. This is only common sense. Given two mysterious gadgets, most of us would press buttons at random before opening the cases.

## Sampling beyond mathematics

John Rawls, the political philosopher, proposed judging a society from behind a **veil of ignorance**: imagine you are about to be born into it, not knowing as whom. The authors point out that nobody could do the sums. To judge a single change in health insurance, you would have to weigh every possible person, plan, injury and bill. (Scott Aaronson of MIT argues that philosophers ignore such things at their peril. When one task takes ten seconds and another takes longer than the universe has lasted, that is a difference in kind.)

To help us grasp such vast things, politicians offer two kinds of evidence. *Anecdotes* are vivid but chosen to persuade. *Statistics* are complete but thin, and may hide the misery of some group. A computer scientist would offer a third: look closely at *random samples*.

The charity GiveDirectly, which hands cash to very poor people in Kenya and Uganda, does it. Other charities print hand-picked success stories. Every week GiveDirectly picks a recipient at random, sends somebody to interview them, and publishes the notes whatever they say. (The first, from a woman called Mary, was about a new tin roof and a sofa. The authors used the first story on the site on purpose, since choosing one would have spoiled the point.)

## Time, space and certainty

Computer scientists are always trading: time now for time later, space for time. Randomness adds a third currency: **certainty**. Accept a little error and you can save a great deal of both.

Michael Mitzenmacher of Harvard's favourite example is the **Bloom filter**. A search engine exploring over a trillion web pages must know whether it has seen a given page before. Keeping and searching the whole list is too costly. A Bloom filter runs the address through some tests, something like Miller-Rabin's, which say almost certainly whether it is new. Allow 1% or 2% of errors and the savings are huge. (Visiting an occasional page twice does no harm.) People imagine that computers give *the* answer, Mitzenmacher says, and do not notice how often in life they themselves settle for probably right.

## Hills, valleys and traps

Say you want the cheapest round trip of ten cities. There are over three and a half million orders.

A **greedy algorithm** takes the cheapest flight from wherever you are, every time. It is short-sighted, and gives a fair answer.

**Hill climbing** improves on that. Swap two cities; if it gets cheaper, keep the change; repeat until no swap helps. But then you may be only at a **local maximum**: the top of a hill in fog, with a higher mountain hidden across the valley. No small step improves things, and yet a completely different route might be better. A lobster trap works in the same way: the lobster does not see that the way out leads first back into the middle.

To find the higher peak you must be willing to go down for a while. Chance gives three ways:

1. **Jitter.** When you are stuck, make a few random small changes, even bad ones, and climb again.
2. **Random restart** (or shotgun hill climbing). Scrap it all and start again somewhere random. This is good when there are many false peaks, as in code-breaking, where something that looks promising often leads nowhere.
3. **The Metropolis Algorithm.** Use a little randomness *all the time*. Try random small changes. Always accept an improvement, and *sometimes* accept a change for the worse, less often the worse it is.

## Simulated annealing: start hot, cool slowly

How much chance, and when? The answer came from physics. Scott Kirkpatrick, a physicist at IBM, was drawn into the problem of laying out circuits on a chip, at which the company's best man was a mysterious guru who would not explain himself. Kirkpatrick knew that to grow a perfect crystal you melt the stuff and cool it slowly; cool it fast and you get flaws, or glass. Temperature is random motion. So why not heat the *problem* up and cool it slowly?

That is **simulated annealing**. Begin with a wholly random plan. At first accept nearly any change, good or bad; say, accept a worse one whenever a die shows two or more. Then three or more, then four, and so on, until you accept only improvements. Mathematicians distrusted an idea based on a metaphor, but the method was soon beating the guru. The paper describing it has been cited thirty-two thousand times, and the method is still among the best ways of attacking such problems.

## Chance, evolution and creativity

In 1943 Salvador Luria, a biologist at a faculty dance, was teasing a colleague at a slot machine who then hit the jackpot. It gave Luria an idea. Do bacteria become resistant to a virus as a *reaction* to it, or by *chance* mutations? If by reaction, every colony should contain about the same amount of resistance. If by chance, results should be like a slot machine: mostly nothing, and now and then a jackpot, when a lucky mutation came early in a family line. He found jackpots, and won a Nobel Prize. So his discovery was *about* chance and came *by* chance, like Newton's apple and the mould that became penicillin. (Horace Walpole coined the word **serendipity** for such luck, from a fairy tale about the princes of Serendip.)

Psychologists have often suspected that creativity works as evolution does. William James wrote in 1880 that new ideas arise as random images in an unstable brain, and the world keeps or rejects them; in a creative mind everything is bubbling like a cauldron. In 1960 Donald Campbell called it blind variation and selective retention: generate at random, keep what is good.

So people use chance to jolt themselves. The musician Brian Eno and the artist Peter Schmidt made a pack of cards, Oblique Strategies, each with a suggestion to throw you out of your groove. Griffiths made Wikipedia's "random article" his browser's home page; he has learned about Chilean army knives and a Portuguese word for longing, and also what randomness looks like, since apparent coincidences turn up strikingly often. A weekly box of whatever a farm has grown will knock you out of your usual recipes. Book and wine clubs do the same.

## How to use dice wisely

In the novel *The Dice Man*, a man who makes every decision by dice comes to grief. He should have learned three rules:

1. **From hill climbing:** even if you sometimes act on a bad idea, *always* act on a good one.
2. **From the Metropolis Algorithm:** the worse an idea, the less likely you should be to follow it.
3. **From simulated annealing:** use most of your randomness early, and less and less as time goes on, cooling slowest near the end.

The novelist seems to have understood. He lived by dice for a time himself, roaming the Mediterranean by boat with his family, and then settled by a lake in New York State. Once you are happy where you are, he said, it would be foolish to shake things up.

The endnotes link this with chapter 2, where exploring less as time goes on was the right plan too. On your Nth visit to a restaurant, try something at random with a chance of 1 in N, and otherwise have your favourite. Better still is **Thompson sampling**: choose each option as often as you believe it to be the best.

## In practice

- If something is too complicated to grasp, look closely at a few cases picked at random. Distrust cases picked for you.
- Accept "almost certainly right" when certainty would cost far more. Repeat a cheap, unreliable check for near-certainty.
- If no small change improves your life or work, you may be on a low peak. Try a random change, or start again from scratch.
- Always take an improvement. Now and then accept something a bit worse, to see where it leads.
- Be wildest when young or at the start of a project, and settle down gradually.
- Build in some chance: random articles, a box of unfamiliar vegetables, a card from a pack.

# 10. Networking: How We Connect

How do you communicate with someone unreliable, or through a channel that may be overloaded? Did they get your message? How long should you wait, and how often try again? Computers on the internet face all this, and the rules they follow (a **protocol** is simply an agreed way of doing things, like a handshake) both resemble ours and improve on them. The chapter's chief lessons: forgive without limit but ever more slowly, push until something fails and then pull back sharply, be a good listener, and let some things drop.

## Letters, not phone calls

The internet began in October 1969, when a computer at UCLA tried to send "login" to one at Stanford, which crashed after "lo". Its chief protocol, **TCP**, grew from a 1974 paper by Vint Cerf and Bob Kahn.

The telephone worked by **circuit switching**: a line held open between two people for the whole call. That suited human beings, who talk continuously. But computers, says Leonard Kleinrock of UCLA, blast out something and then fall silent. The phone companies could not see the problem. It took 35 seconds to set up a call, three minutes was the minimum charge, and he wanted to send a tenth of a second of data. AT&T told him, more or less, to go away.

So he and others developed **packet switching**: cut messages into small packets, and send each separately into a stream that everybody shares, like postcards. There are no real connections on the internet, says Apple's Stuart Cheshire, only a belief by both ends that they have one, as in a correspondence by post.

It is also sturdier. Paul Baran, at the RAND Corporation, wanted a network that could survive a nuclear attack. In a phone call every link must hold, so the bigger the network, the likelier a break. With packets, each can find another way, so the bigger the network, the more reliable. And it works over anything: wires, satellites, radio, and once, in Norway in 2001, carrier pigeons.

## Did you get my message?

When Morse sent the first long-distance telegram in 1844, his assistant sent the same words back to show they had arrived. But how did the assistant know that *his* reply had arrived?

This is the **Byzantine generals problem**. Two generals on either side of an enemy must attack at the same time or die. The first sends a messenger with a time, but will not move until he knows it got through. The second sends a confirmation, but will not move until he knows *that* got through. And so on for ever. In theory, certain communication is impossible. It works only in practice.

> **Fact check.** This story is usually called the *two* generals problem. The [paper](https://lamport.azurewebsites.net/pubs/byz.pdf) that the book cites for the Byzantine one describes something else: a group of generals, some of whom may be traitors sending false messages. And that problem can be solved. With spoken messages it takes more than two-thirds of the generals being loyal; with written messages that cannot be forged, any number will do. The point made here, that two sides can never be wholly certain over an unreliable line, is right.

So TCP settles for enough. A conversation opens with a **triple handshake**: hello; hello back, I heard you; I heard that. After that, every packet has a number, and the receiver answers each with an **ACK** (acknowledgement) naming the next number it is waiting for. If it asks for 101 three times over while later packets arrive, the sender knows that 101 is lost and sends it again. These little messages add up: nearly a tenth of the traffic *upstream* from homes at busy times was ACKs going back to Netflix.

People do the same with nods and murmurs, and on the phone that may be the only sign the line is alive. For speech, full reliability is unnecessary, because people can say "what was that?" Background hiss is in fact reassuring, so phones that remove it do us no favours: silence could now mean anything. The same worry haunts letters, texts and online dating, where nobody can tell a slow reply from the end of a conversation.

Two questions follow. How long a silence should count as a breakdown? It depends on the medium: seconds by phone, days by email, weeks by post. And what should you do then?

## Exponential backoff: how to forgive without end

In the 1970s Norman Abramson linked the University of Hawaii's campuses by radio, in a network called ALOHAnet. If two stations sent at once, they jammed each other. If both tried again at once, they would jam again, like two people on a pavement stepping aside in the same direction. Chance breaks the deadlock: each tosses a coin to decide whether to go now or wait. But with many stations even that fails.

What works is to wait longer after every failure, doubling the possible delay. After one failure, try again in one or two turns, at random; after a second, in one to four; after a third, one to eight; and so on. This is **exponential backoff**, and it copes with any number of rivals.

It is now the standard way of dealing with almost any failure. Your computer, finding a website down, tries after a second, then a few seconds, then longer: it wastes little effort, does not swamp the site as it recovers, and *never quite gives up*. When you mistype a password, longer and longer waits stop a thief guessing without locking out a forgetful owner for ever.

People instead give a fixed number of chances and then none: three strikes and you are out. The authors suggest that this is wrong.

- **A friend who keeps cancelling.** To drop them seems harsh, and to keep rescheduling is foolish. Try again in a week, then two, then four, then eight. Your effort shrinks towards nothing, and you never have to end it.
- **A relative with an addiction** who keeps relapsing and asking to come back. Ask for a longer sober spell each time. It rewards effort, protects you, and never says that they are beyond hope.

> **Later research.** For the relative with an addiction, there is something better tested than waiting to be asked. In a programme called CRAFT, the family are taught to change their own behaviour, and to use encouragement, so that the person becomes willing to seek treatment. A [2020 review](https://pubmed.ncbi.nlm.nih.gov/31770469/) of 14 studies found it about twice as good as the alternatives at getting the person into treatment. Results varied widely, and were best when families had both individual and group sessions; in a [Danish trial](https://pubmed.ncbi.nlm.nih.gov/35538465/) in ordinary clinics, 29% of those with a trained helper reported success after three months. The book's longer and longer sober spells are the authors' own suggestion, not a tested method.

Hawaii's courts have tried something like it. Judge Steven Alm saw that judges would let off a drug offender on probation a dozen times and then suddenly send him to prison for years. His **HOPE** programme punishes every breach at once with a set penalty, starting at one day in jail and rising each time. In a five-year study, its probationers were half as likely to be arrested for a new crime and 72% less likely to use drugs. Seventeen states have copied it.

> **Later research.** The results did not carry over. The American justice department paid for a [trial in four states](https://nij.ojp.gov/topics/articles/rigorous-multi-site-evaluation-finds-hope-probation-model-offers-no-advantage-over), in which 1,504 people were assigned at random to HOPE or to ordinary probation and the programme was run faithfully. Of those on HOPE, 40% were arrested again, against 44% of the others, and 28% were convicted again, against 26%: no real difference. They did miss fewer appointments. The researchers did not say that such schemes should never be used, but the large gains in Hawaii can no longer be expected elsewhere.

## Additive increase, multiplicative decrease

In 1986 the line between a laboratory and the Berkeley campus slowed suddenly to about a thousandth of its usual speed. Packets were jamming, and the network had no way to say so. When the phone system is full, you get a busy tone; when the post is full, it merely gets slow. Van Jacobson and Michael Karels worked out how senders who cannot see one another can share a road nobody controls.

A new connection starts by doubling: one packet, two, four, eight. When something is lost, it switches to **Additive Increase, Multiplicative Decrease (AIMD)**. While everything arrives, speed up by one at a time. When anything is lost, cut your speed in half. A little more, a little more, too much, cut right back, a little more. On a graph it looks like the teeth of a saw.

Why so sharp a cut? Because if you lose something, the likeliest reason is that someone else has begun to use the road, and if there are two of you now, you should each have half. And a network only settles down if people pull back at least as fast as it is being overloaded.

Ants seem to have got there first. Deborah Gordon and Balaji Prabhakar found that a colony sends out more foragers when others come back with food, and fewer when they do not, with nobody in charge. Pigeons and squirrels after your crumbs inch forward, leap back and inch forward again.

The authors apply it to careers. By the **Peter Principle**, anyone who does a job well is promoted, until they reach one they cannot do, and there they stay; so in time every job is held by someone bad at it. Some firms and armies reply with "up or out": promote or dismiss. AIMD suggests a middle way. Let people rise a step each year until they falter, and then go back part of the way, without disgrace, and start to rise again. In a changing world, pushing to the point of failure is sometimes the only way to find the limit. What matters is that the response to failure be both sharp and resilient. Nobody is overstretched for long, and nobody resents a missed promotion for long. Your career would be not an arc but a saw.

> **Later research.** The first half of the Peter Principle now has good evidence. A [study of sales staff at 214 firms](https://www.nber.org/papers/w24343) found that companies promote the best sellers and pass over other signs that better predict who will manage well, and that the cost of this is high. It may still be partly deliberate, since the hope of promotion makes people work. The remedy suggested here, of stepping down without disgrace, was not tested.

## Listening is half of telling

In TCP, nothing flows one way: without feedback, the sender stops. Linguists found the same of people at about the same time. They had studied language as perfect sentences, like writing. Then, around 1970, they began to notice the **backchannel**: the listener's "yes" and "mm-hm", which do not interrupt but steer.

A team led by Janet Bavelas had people tell a story about a narrow escape to a listener who was secretly distracted. The stories fell apart, worst of all at the climax: tellers ended abruptly, or told the ending twice, or explained why it mattered. We suspect that we have lost a listener because we tell stories badly. Often it is the other way round. Jackson Tolins and Jean Fox Tree showed that the little noises do precise jobs, setting the pace and level of detail. So a bad storyteller can partly blame the audience. (Tolins says as much to his audiences.)

## Bufferbloat: when nothing is turned away

In 2010 Jim Gettys, who helped to write the rules of the web, looked into his children's complaints that the internet at home was slow. While he was sending out one big file, everything else took over a second. The jam was not out in the network. It was in his own modem, and, he slowly realised, in almost every device in the world.

A **buffer** is a queue that smooths out bursts. If two people enter a doughnut shop together, better that one should wait than be sent away. But a queue causes delay. Griffiths and his daughter queued twenty minutes for a pancake at a festival, paid, and then waited forty more, because orders were being taken faster than pancakes could be made. The stall would have sold just as many if it had put up a sign and turned people away.

That is **tail drop**: when the buffer is full, reject what comes next. It sounds brutal, but lost packets are how the internet tells senders to slow down. When memory became cheap, makers built buffers thousands of times too big. They accept everything, never complain, and so nobody slows. A buffer that is always full gives you all of the delay and none of the benefit. **Buffers work only if they are regularly emptied.**

## Better never than late

The singer Katy Perry had 81 million followers. If only 1% of them wrote to her once a year, she would get over two thousand messages a day. Were she to answer a hundred a day in order, people would wait decades. Most would prefer a slim chance of a reply now to a sure reply in twenty years. When fans crowd round her in person there is no such problem: she greets some, moves on, and the rest is lost.

In real life almost everything is dropped. At a party you miss 95% of the conversations, and never catch up. We speak of dropping the ball as a failure; but when there is too much, dropping some is how anything gets done.

People complain that we are always connected. The authors say the trouble is different: **we are always buffered**. The feeling that you must read every article, see every show and answer every message is bufferbloat. People used to knock, get no answer, and go away; now they are all waiting in line when you come home. Email was invented precisely so that no one should be turned away. Once we refused; now we put off.

So bring back tail drop. Your holiday reply could say not that answers will be slow but that messages are being deleted. (One British scientist's did.) An inbox might refuse new mail after a hundred. That would be foolish for bills, but fine for invitations.

The last point is that *speed* and *capacity* differ. Cheshire asks whether a Boeing 747 is three times faster than a 737, as it carries three times as many people. Of course not. Internet companies advertise capacity (bandwidth) and call it speed, but between people what counts is **latency**, the delay before an answer. A slightly crackly voice now is better than a clear one three seconds late.

## In practice

- With unreliable people, don't cut them off and don't keep waiting. Try again after a longer and longer gap.
- Make penalties small, certain and immediate, and let them grow.
- When you don't know your limit, increase what you take on a step at a time, and at the first failure cut it in half.
- Don't demand certainty that you were heard. Settle on how long a silence is normal for this medium.
- When someone tells you a story, give them your full attention: you are half of it.
- If more arrives than you can handle, let some of it go for good, and say so. Empty your queues often.
- Between people, a quick short answer beats a slow full one.

# 11. Game Theory: The Minds of Others

What should you do when the right choice depends on what other people choose, and theirs on yours? So far the book has dealt with problems set by the world: time, space and complexity. Here the problems are set by one another. The chapter's answer is that trying to outguess others is a trap. Sensible people can be locked by the rules of a game into results that all of them hate. So change the rules if you can, avoid bad games, and look for those in which the best move is to be honest.

## Recursion: I know that you know

What is a share worth? Whatever somebody will pay you for it later, which depends on what they think someone else will pay them. John Maynard Keynes compared it to a newspaper competition to pick the six prettiest faces out of a hundred, where the prize goes to whoever comes closest to everyone's average choice. You should not pick the faces that you find prettiest, or even those you think others do, but those you think others will think others will pick. And so on up.

This hall of mirrors is **recursion**, and it has no bottom. Turing proved in 1936 (the **halting problem**) that no program can always tell whether another will run for ever, short of running it and perhaps never finishing. Anything, machine or mind, that tries to simulate something as complicated as itself uses up all it has.

Poker players call this *levelling*: I know; you know that I know; I know that you know that I know. Tom Dwan once bet $479,500 on the worst possible hand, *telling* his opponent what it was, and the other man did not believe him and folded. But the professional Vanessa Rousso says you should play only one level above your opponent. Go higher, and you are fighting someone who is not there. (In chess, the grandmaster Hikaru Nakamura once beat a powerful computer, in a game of three minutes a side, by making quick meaningless moves while it wasted its clock searching for plans he did not have.) What the best players do is get off the ladder. They begin by asking what Nash would do.

## Equilibrium, and why it may not help

An **equilibrium** is a set of strategies such that nobody, seeing what the others are doing, would want to change. In rock-paper-scissors, it is to choose at random, a third of the time each. If you favour rock, I will favour paper, and you will end up back at thirds. John Nash proved in 1951 that (in effect) every such game has at least one: the **Nash equilibrium**. It promises a way out of the hall of mirrors: forget what the other person is thinking, and play the equilibrium. Economists use it to predict how markets and policies will turn out.

Computer scientists asked an awkward question: can anyone *find* it? Between 2005 and 2008 Christos Papadimitriou and colleagues showed that finding it is, in general, intractable. So it loses much of its force as a prediction. Kamal Jain, once eBay's director of research, put it this way: "If your laptop cannot find it, neither can the market."

## The prisoner's dilemma

And an equilibrium need not be *good*. You and a partner have robbed a bank and are held in separate cells. Each may keep quiet (cooperate) or inform on the other (defect).

| | Partner keeps quiet | Partner informs |
|---|---|---|
| **You keep quiet** | Both free, with $500,000 each | You get ten years; they go free with $1 million |
| **You inform** | You go free with $1 million; they get ten years | Five years each |

Whatever your partner does, you do better to inform: if they inform, five years beats ten; if they keep quiet, a million beats half. A choice that is best whatever the others do is a **dominant strategy**. It spares you recursion, since you need not guess what they will do. But it is as true for your partner. So two rational people both inform, and both go to jail for five years, when they might both have been free and rich. Everyone acting sensibly in their own interest can produce what nobody wants.

## The price of anarchy

How much worse is it when each looks after themselves than if someone were in charge? This gap is called the **price of anarchy**. In the prisoner's dilemma it has no limit, since you could make the sentences as long as you liked.

In traffic, it is surprisingly low. Tim Roughgarden and Éva Tardos proved in 2002 that when every driver selfishly takes their own fastest road, the result is at most 4/3 of the best possible, or 33% worse. This helps explain why the internet works without anybody directing it. It also means that self-driving cars, however well coordinated, will not rid us of jams.

> **Fact check.** The figure of 4/3 rests on an assumption that the book leaves out: that the delay on a road rises in a straight line with the traffic on it. The [same paper](https://doi.org/10.1145/506147.506153) shows that without it there is no limit, and selfish routes can be any number of times worse than the best plan. Delays on real roads need not grow in a straight line. So this proof cannot tell us that drivers are already close to the best possible, or how much coordinated cars could help.

A low price of anarchy means leave it alone. A high one means that it needs managing.

## The tragedy of the commons

Scale the prisoner's dilemma up and you get Garrett Hardin's **tragedy of the commons** (1968). A village shares a pasture. Each villager gains by grazing one animal more and hardly notices the harm; all do it, and the grass is gone. Leaded petrol and climate change are the same: you are better off being a little more reckless than your neighbour, whatever they do.

It can happen with the best of intentions. Some companies now offer *unlimited holiday*. Everybody would like a lot, but wants to take slightly less than everyone else, so as to look keen. Each looks to the others for what is normal and goes a little under. The equilibrium is none at all.

> **Later research.** In practice unlimited holiday does not sink to none, or even clearly below the usual. One American survey, [reported in 2024](https://www.shrm.org/topics-tools/news/benefits-compensation/here-s-how-many-days-employees-with-unlimited-pto-take), found that people with unlimited leave took 16 days a year on average, and people with a fixed allowance 14. Firms and jobs differ, so this does not show that the policy itself adds days. But the race to the bottom is a warning and not a forecast.

Two shopkeepers would both like to close on Sundays. If one opens, they take the other's customers; so both open, with no more trade and no rest. In 2014 American shops raced each other to open ever earlier on Thanksgiving.

> **Later research.** This race was later stopped, and in the way that the chapter suggests: by a shock from outside. Big American chains shut on Thanksgiving in 2020 because of the pandemic. In 2021 Target [made it permanent](https://www.cbsnews.com/news/walmart-best-buy-target-retailers-closed-thanksgiving), and Walmart, Best Buy, Macy's and Kohl's were closed again that year too. More people shopping online may have made it easier.

What can players do? From inside the game, nothing. A bad equilibrium is as stable as a good one. The cure has to come from outside.

> **Fact check.** For a shared pasture this is too gloomy. Elinor Ostrom won the [2009 Nobel Prize in economics](https://www.nobelprize.org/prizes/economic-sciences/2009/press-release/) for showing that the people who use a common resource can often manage it well themselves. She drew on many studies of fisheries, pastures, woods, lakes and groundwater, and found that things turned out better, more often than not, than the standard theory predicts, with neither government control nor private ownership. Users make their own rules and enforce them. That is still changing the game, as the next section advises, but it can be done from inside.

## Change the game: mechanism design

Ken Binmore, a game theorist, objects that the prisoner's dilemma is a poor model of human cooperation, as no game could be more heavily loaded against it. Then perhaps we should change not our strategy but the game. Game theory asks what people will do under given rules. **Mechanism design** asks the reverse: what rules would make people do what we want?

Put the bank robbers in a gang whose boss kills informers. Now neither informs, and both go free (less the boss's cut). Notice the paradox: every outcome has been made *worse*, with threats on one side and a tax on the other, and everybody is better off, because the equilibrium has moved. The shopkeepers could sign a contract that whatever either takes on a Sunday goes to the other.

What does not work is raising the rewards without moving the equilibrium. Evernote gave staff $1,000 to take a holiday. But the trouble was never that holidays are unattractive; it was that everybody wanted to take a bit less than everyone else, for a promotion worth far more. It would have worked, and cost nothing, to make a minimum holiday *compulsory*. If you cannot stop a race to the bottom, you can raise the bottom.

So there is a place for someone who sets the rules: a chief executive, a contract, a sports league, a stock exchange that closes at four so that brokers can sleep, a government. Or a religion: a commandment to rest on the Sabbath solves the shopkeepers' problem exactly, and a God who sees everything is a perfect enforcer. Having fewer choices can make you not only less burdened but better off.

## Emotions as mechanism design

Redwoods are so tall only because each is trying to rise above the others; if all agreed to stay low, they would get the same sunshine for a fraction of the wood. Trees cannot make a truce. But perhaps evolution can do a designer's job, through something that individuals do not control: **emotion**.

Someone spends ten minutes writing a furious review of a vacuum cleaner, and will gain nothing. A woman tackles a thief to get back an old man's wallet, risking her neck for $40. Both are irrational for the person and good for everyone: we all want to live where bad firms are shamed and thieves are stopped. *Anger* makes people do what calculation would not. And somebody known to fly into a rage when cheated is seldom cheated. The economist Robert Frank argues that anyone known to be capable of senseless revenge will rarely need to take it, and so does better than someone who is all calculation. Emotions are contracts that need no enforcing, since we cannot help having them.

So with compassion, guilt and **love**. A couple faces a problem of commitment: what if someone better comes along? If each knows the other might leave, neither will risk having children or building a life together. A legal contract helps a little. Love helps more. If it was never calculation that bound you, a better offer is no reason to go. What starts as a list of good qualities becomes attachment to one person. Love changes the rules of marriage so that the stable result is also the one that is best for both, and what keeps the couple in is that they are happy there. It spares you endless guessing about the other's motives, and it makes you a better catch, since the capacity to have your heart broken is what makes you safe to trust.

## Bubbles: how sensible people go over a cliff

Copying others is often wise, since you add what they know to what you know. A full restaurant is probably good. But it can go badly wrong with nobody to blame.

Auctions show how. There are several kinds:

- **Sealed-bid, first price.** Everyone writes down a bid; the highest wins and pays it. To avoid paying too much you must bid less than you think it is worth, guessing what others will bid, who are guessing about you. Recursion again. (An endnote gives the equilibrium under simple assumptions: with two bidders, bid half of what it is worth to you; with three, two-thirds; with *n*, (*n* − 1)/*n* of it.)
- **Dutch, or descending.** The price falls until someone takes it, as in a clearance sale. The same trouble.
- **English, or ascending.** The familiar kind. The price rises until one bidder is left, who pays just over what the second would have paid.

In the last two, you can watch what others do. Suppose ten companies may bid for oil rights. One has a survey that promises oil; the second's is unclear; the other eight found nothing. They keep their results secret. The first bids high. The second, encouraged, bids higher. The third doubts its own bad survey, seeing two confident rivals. The fourth sees three. And so on, until they have all bid for a dry hole. This is an **information cascade**, described by Sushil Bikhchandani, David Hirshleifer and Ivo Welch. Nobody has been foolish. But as soon as people act on what others do and set aside what they know, their actions tell nobody anything new, and "everyone thinks so" comes loose from the facts.

Two booksellers on Amazon let software set their prices, each as a multiple of the other's. A textbook on flies reached $23,698,655.93. In the "flash crash" of 6 May 2010, the shares of sound companies fell to a cent for a few minutes. House buyers and bankers before 2007 did only what everyone else was doing. (The endnotes tell of expert skiers who died in the back country of Washington State. Survivors said they had felt that the group was too large or the place unsafe. Each had kept quiet, since all the rest seemed happy.)

Three lessons:

1. **Be wary when you know more about what people are doing than why**, and when you care more about agreeing with others than with the facts. They may be looking at you.
2. **What people do is not what they think.** Do not overrule your own doubts lightly. If you do go along, say that you have doubts, so that others do not mistake your joining in for confidence.
3. **Some games have hopeless rules.** Recognise them before you enter.

If you always follow your own judgment, you will be wrong more often than people who follow the herd. But you give everybody else true information, and one day you may save them.

## Play games where honesty wins

Having to outwit people is itself a cost, and one kind of auction removes it. In a **Vickrey auction**, everyone bids in secret, and the highest bidder wins but pays the *second*-highest bid. If you bid $25 and I bid $10, you get it for $10.

Then the best you can do is bid exactly what you think it is worth. More, and you may pay more than it is worth. Less, and you may lose it for nothing, since your bid does not affect what you pay. This holds *whether or not the others are honest*: honesty is the dominant strategy. Nor need the seller lose: on average the price comes out the same, since in an ordinary auction everyone bids low.

> **Later research.** The proof stands, but people do not easily see it. In [experiments](https://mpra.ub.uni-muenchen.de/78930/1/MPRA_paper_78930.pdf), far more of them play the honest strategy in an open auction, where the price climbs and they need only decide when to drop out, than when they write down a secret bid under second-price rules, though the two are the same in theory. Nor is honesty always what wins in business. Google [moved its advertising auctions](https://blog.google/products/ads-commerce/rolling-out-first-price-auctions-google-ad-manager-partners/) for publishers from second-price to first-price in 2019, saying that this was simpler and more open.

Roger Myerson's **revelation principle** says that this is no freak. *Any* game in which people must hide the truth can be turned into one where they need only be honest. If you had a lawyer you trusted to play for you, you would tell them exactly what you want and let them do the scheming. So build the lawyer into the rules. The proof, says Noam Nisan, is simple: if the rules already do the best that can be done for each player, nobody has anything to gain by scheming.

Sartre said that hell is other people, meaning that their judgments get into our own. It need not be so. Popularity is a hall of mirrors; what you yourself find beautiful is not. If a strategy that needs no guessing about others is open to you, take it. If you cannot change your strategy, change the game. If you cannot change the game, choose which to play: look for those where honesty wins, and be yourself.

## In practice

- Stop trying to outguess people. Think at most one step beyond them.
- When good people keep producing bad results, blame the rules. Ask what rule would make the good choice the natural one.
- To change behaviour, move the equilibrium: set a floor, make it compulsory, or sign an agreement. A small reward will not do it.
- Before joining a crowd, ask what you know that they do not, and whether they know anything or are only watching one another.
- If you go along despite doubts, say so.
- Do not be ashamed of being loyal, or of getting angry at cheats. Such feelings make you safe to deal with.
- Look for relationships, jobs and deals in which telling the truth costs you nothing.

# Conclusion: Computational Kindness

What should you take away from all this? Anything that lives in limited space and time runs into the same basic problems, which makes computers fellow sufferers as well as tools. The authors draw three lessons for yourself, one for how you treat others, and a last one about what it means to be rational.

## Three pieces of wisdom

1. **Some algorithms can simply be borrowed.** The 37% Rule, throwing out what was least recently used, and choosing by the upper confidence bound are ready to use.
2. **Knowing that you used the best method should be a relief, even if it failed.** The 37% Rule fails 63% of the time. The best cache still misses. The best explorer still has regrets. Computer scientists separate *process* from *outcome*: if you followed the best process, you did all you could and have no cause to blame yourself. Outcomes get the attention, but process is what you control. Bertrand Russell held that the right act is the one *likely* to turn out best. The authors call this attitude **computational Stoicism**: you may hope for luck, but strive for wisdom.
3. **Know which problems are easy and which are not.** Faced with a hard one, use rules of thumb, approximations and chance. Over and over, the computer scientists they interviewed told them that good enough really can be good enough. And when you can choose your problems, choose ones that can be solved.

## Computational kindness

We also choose the problems that we set one another. Arranging their interviews, the authors found something odd. Busy people were *more* likely to agree to meet "next Tuesday between one and two" than "whenever suits you next week". It is easier to check one answer than to find one, just as it is easier to recognise a good song than to write one.

A good algorithm does as little work as it can, for thinking is a cost. When we deal with people we hand them work: not only our requests, but having to guess what we mean, believe and want. **Computational kindness** is putting things to people in a way that gives them less to work out.

Take friends deciding where to eat. Everyone has some preference, and nobody will say, out of politeness. They hint and guess instead. Christian and two friends travelling in Spain found that they would miss a bullfight they had planned to see. As each consoled the others, it came out that *none of them had ever wanted to go*. Each had copied what he took to be the others' enthusiasm.

So "I'm easy" and "what do you want to do?" are less kind than they sound. They do two things: they pass the problem to someone else, and they force the others to imagine your mind, which is one of the hardest calculations there is. Computational kindness and ordinary politeness part ways here. It is kinder to:

- **say what you would like**: I'm inclined towards this; what do you think?
- **offer fewer choices**: two or three restaurants and not ten, or let each person strike out the one they like least;
- **make a definite proposal**: a day, a time and a place, to take or leave.

For a group that will say how much they like each option, the endnotes suggest multiplying everyone's scores together and taking the highest. A score of zero is a veto.

## Kindness in design

The same goes for anything designed for people. Jeffrey Shallit worked out which new coin would most reduce the number of coins Americans need for change. It was 18 cents. But with it, finding the fewest coins would become a truly hard problem, where now you simply take the largest coin that fits, again and again. A two- or three-cent coin would help nearly as much, and spare the cashier.

- **Car parks.** A big open one sets a nasty stopping problem: is this space good enough, or is there a better one ahead? A single ramp spiralling up from the entrance sets none. You take the first space you see. (Even in the big ones, a study in the endnotes found, people who pick a row and take the nearest space spend less time in all than those who circle for a better one.)
- **Restaurants.** Where waiting customers must hover for a table, they are doing what computer scientists call **spinning**, checking over and over. Where the host takes your name and calls you, you are **blocked**, and free to do something else. The first fills tables faster, but wears out the customers' minds.
- **Bus stops.** A sign saying the next bus is ten minutes away lets you decide once. Without it you decide again and again, staring down the road. Such a sign may do as much for ridership as lower fares.

Designers count the cost of land, materials and money. They should count the thought they demand from people too.

## Being kind to yourself

The last kindness is forgiveness. We imagine that being rational means weighing every option and taking the best, as we imagine computers do. But they do so only when the problem is easy. With hard problems, the best algorithms do what makes most sense in the least time.

And the more of real life you let into a problem (missing information, a changing world, tasks that depend on one another), the harder it gets. People nearly always face the hard kind. So assuming things, leaning towards the simple, weighing the cost of a mistake against the cost of delay, and taking chances are not what you fall back on when you fail to be rational. They are what rationality is.

## In practice

- Judge yourself by how you decided and not by how it turned out.
- When asked what you would like, say. When inviting someone, name a time and a place.
- Cut the number of choices that you hand to people.
- When designing anything, from a form to a meeting, ask how much thinking it demands, and take some away.
- Choose problems you can solve. In those you cannot, be content with good enough.

# Putting it into practice

The book has no programme of its own, but its advice falls into a set of rules for common situations, and a few habits. The rules first: find the situation, and use the method.

## When you are choosing

- **Options come one at a time, and you cannot go back** (flats, parking, some jobs): look at the first 37% without choosing, then take the first that beats them all. Start sooner if you may be refused; look longer if you can go back ([[#1. Optimal Stopping: When to Stop Looking|chapter 1]]).
- **You know what good looks like**: skip the looking and set a threshold. When selling, fix your price at the start and hold it (chapter 1).
- **New or favourite?** Ask how long you have. If long, try the unknown; if short, go back to what you love (chapter 2).
- **A bold step**: choose what you would regret least at eighty (chapter 2).
- **Pros and cons**: one sheet of paper, trust the first few, and stop sooner the less sure you are (chapter 7).
- **An impossible choice**: drop a rule, allow a mixture, or ask what it costs to break the rule (chapter 8).
- **Stuck in a rut**: shake things up at random, always taking improvements, and settle gradually (chapter 9).

## When you are predicting

- **A few tries only**: (successes + 1) ÷ (tries + 2) (chapter 6).
- **How long will it last?** Knowing nothing, as long again. Knowing it has a usual length, that length. Knowing it has no memory, always the same amount more (chapter 6).
- **How reliable is this?** Test it on cases it was not built for, or look at a random sample (chapters 7 and 9).
- **A contest or a single result**: distrust it; look at the long record (chapter 3).

## When you are organising your things and time

- **Belongings**: give away what you have gone longest without using. Keep things where you use them (chapter 4).
- **Papers and files**: no subjects. Put the last thing used on top, or at the left (chapter 4).
- **Email and books**: do not sort; search (chapter 3).
- **To-do list**: decide what you are trying to minimise. Failing that, importance divided by time, highest first (chapter 5).
- **Something important is stuck**: whatever blocks it is now just as important (chapter 5).
- **Overwhelmed**: take on nothing new, stop ranking, do things in any order (chapter 5).
- **Interruptions**: batch them, and be only as responsive as you must (chapter 5).
- **Too much coming in**: let some of it drop for good (chapter 10).

## When you are dealing with people

- **Someone lets you down**: try again, after twice as long each time (chapter 10).
- **You do not know how much you can take on**: add a little at a time, and halve it when something fails (chapter 10).
- **Someone is talking**: listen visibly; it makes them better at it (chapter 10).
- **Everybody is doing it**: ask whether anyone knows anything. Voice your doubts (chapter 11).
- **Good people, bad results**: change the rules, above all by setting a floor (chapter 11).
- **Arranging anything**: say what you want, and propose a time and place (Conclusion).

## A four-week start

1. **Week one: your space.** Clear one cupboard by what you last used. Sort your computer files by last opened. Stop filing email.
2. **Week two: your time.** Switch off the counts and alerts. Fix two times a day for messages and one day for bills. Do one task at a time, in blocks of ninety minutes.
3. **Week three: your choices.** For one decision that has been hanging, work out which kind it is, use the matching rule, and act. Try one new thing that you would otherwise have put off.
4. **Week four: other people.** State your preference every time you are asked. Send one fresh invitation to a friend you had given up on. Find one bad equilibrium at home or at work, and suggest a rule that would move it.

Then keep one habit for good: when something goes wrong, ask whether the *method* was right. If it was, let it go.

# Key terms

| Term | Meaning | Chapter |
|---|---|---|
| **Algorithm** | A finite sequence of steps for solving a problem | Introduction |
| **Human algorithm design** | Looking for better ways for people to solve everyday problems | Introduction |
| **Bounded rationality; Type II rationality** | Being rational within limits of time and thought, counting the cost of finding the answer | Introduction |
| **Type I rationality** | Caring only about the right answer, whatever it costs to find | Introduction |
| **Optimal stopping** | The problem of when to stop looking and choose | 1 |
| **Secretary problem** | Choosing the best of a series of candidates seen one at a time, with no going back | 1 |
| **Look-Then-Leap Rule** | Look for a fixed stretch, then take the first option that beats all so far | 1 |
| **37% Rule** | Make that stretch 37% of the options or the time | 1 |
| **No-information game; full information** | Knowing only how options compare; knowing where each stands among all | 1 |
| **Threshold Rule** | With full information, take the first option above a level that falls as your chances run out | 1 |
| **Sunk cost** | What you have spent already and cannot get back; ignore it | 1 |
| **Occupancy rate** | The share of parking spaces taken | 1 |
| **Burglar problem** | When to quit while ahead: after (chance of success ÷ chance of failure) tries | 1 |
| **Triple or nothing** | A game with no best stopping point, which you should not play | 1 |
| **Satisficing** | Taking the first option that is good enough | 1 |
| **Exploration; exploitation** | Gathering information; using what you know for a good result | 2 |
| **Explore/exploit tradeoff** | The balance between the two | 2 |
| **Multi-armed bandit** | Choosing among options of unknown value, over and over | 2 |
| **Expected value** | The average result to expect, as wins divided by tries | 2 |
| **The interval** | How long you have left to use what you learn, which decides how much to explore | 2 |
| **Win-Stay, Lose-Shift** | Keep going while it pays; switch when it fails | 2 |
| **Discounting** | Valuing a reward less the later it comes | 2 |
| **Gittins index** | The guaranteed rate of reward that would make you give up an uncertain option | 2 |
| **Least Failures Rule** | Stay with an option until it fails; return to it only when all have failed | 2 |
| **Regret** | The gap between what you got and the best you could have got | 2 |
| **Upper Confidence Bound** | Choosing the option that could reasonably turn out best | 2 |
| **Optimism in the face of uncertainty** | Giving the unknown the benefit of the doubt | 2 |
| **A/B testing** | Comparing versions by showing them to people at random | 2 |
| **Adaptive trial** | A medical trial that shifts patients to the better treatment as it goes | 2 |
| **ECMO** | A machine that oxygenates the blood of newborns whose lungs are failing, and the subject of the first adaptive trial | 2 |
| **Restless bandit** | A bandit problem in which the payoffs change over time | 2 |
| **Scale hurts** | Sorting gets disproportionately harder as the pile grows | 3 |
| **Big-O notation** | How the work grows as the problem does | 3 |
| **Bubble Sort; Insertion Sort** | Swapping neighbours; putting items one by one in place. Both slow | 3 |
| **Mergesort** | Merging sorted piles into bigger sorted piles. Fast | 3 |
| **Bucket Sort** | Dropping items into rough categories | 3 |
| **Single elimination** | A knockout tournament, which finds only the winner | 3 |
| **Noise; robustness** | Errors in comparing; being able to cope with them | 3 |
| **Comparison Counting Sort** | Comparing everything with everything; slow and very robust | 3 |
| **Pigeonhole principle** | With more items than holes, some hole holds two | 3 |
| **Displacement** | An animal giving way to a higher-ranking one without a fight | 3 |
| **Ordinal; cardinal** | Numbers that rank; numbers that measure | 3 |
| **Caching** | Keeping what you will probably need close at hand | 4 |
| **Memory hierarchy** | Several stores, each larger and slower than the one before | 4 |
| **Cache miss** | Not finding what you want in the cache | 4 |
| **Eviction policy** | A rule for what to throw out | 4 |
| **Random Eviction** | Throwing out anything, which works better than you would think | 4 |
| **Bélády's Algorithm** | Throwing out what will not be needed for longest; needs knowledge of the future | 4 |
| **First-In, First-Out (FIFO)** | Throwing out what you have had longest | 4 |
| **Least Recently Used (LRU)** | Throwing out what has gone longest unused | 4 |
| **Temporal locality** | What was used lately will probably be used again soon | 4 |
| **Content distribution network** | Copies of web pages kept close to their readers | 4 |
| **Noguchi filing system** | Always returning a file to the front of the row | 4 |
| **Self-organising list** | A list that arranges itself through use | 4 |
| **Forgetting curve** | How memory fades: fast, then slowly | 4 |
| **Cognitive decline** | The slowing of memory with age, partly the cost of knowing more | 4 |
| **Earliest Due Date** | Doing first what is due first | 5 |
| **Moore's Algorithm** | By due date, dropping the longest task whenever you would be late | 5 |
| **Shortest Processing Time** | Doing the quickest task first; its weighted form divides importance by time | 5 |
| **Debt avalanche; debt snowball** | Paying the highest interest first; paying the smallest debt first | 5 |
| **Pre-crastination** | Hurrying to finish something trivial, even at extra cost | 5 |
| **Priority inversion** | An important task stuck behind an unimportant one | 5 |
| **Priority inheritance** | Giving whatever blocks an important task its importance | 5 |
| **Precedence constraint** | One task cannot start until another is done | 5 |
| **Intractable** | Having no known efficient solution | 5, 8 |
| **Preemption** | Stopping one task to do another | 5 |
| **Context switch** | The cost of changing tasks | 5 |
| **Thrashing** | Being so busy switching that nothing gets done | 5 |
| **Responsiveness; throughput** | How quickly you react; how much you get done | 5 |
| **Minimum slice; timeboxing** | The shortest time worth giving a task; setting a timer and doing one thing until it rings | 5 |
| **Interrupt coalescing** | Letting small tasks gather and doing them together | 5 |
| **Small data** | A handful of facts, or one | 6 |
| **Likelihood** | How probable what you saw would be if an explanation were true | 6 |
| **Prior** | What you believed before seeing the evidence | 6 |
| **Uninformative prior** | The prior of someone who knows nothing | 6 |
| **Laplace's Law** | Estimated chance = (successes + 1) ÷ (tries + 2) | 6 |
| **Bayes's Rule** | Multiply prior belief by how well each explanation fits the evidence | 6 |
| **Copernican Principle** | Knowing nothing, expect a thing to last as long again as it has | 6 |
| **Normal distribution; Average Rule** | Values cluster round an average; predict the average | 6 |
| **Power-law distribution; Multiplicative Rule** | Most values small, a few huge; multiply what you have seen | 6 |
| **Erlang distribution; Additive Rule** | No memory of the past; always predict the same amount more | 6 |
| **Preferential attachment** | The rich get richer | 6 |
| **Overfitting** | Fitting the data you have so closely that you predict badly | 7 |
| **Bias; variance** | The error of a model that is too simple; of one that is too complicated | 7 |
| **Proxy** | Something you measure as a stand-in for what you want | 7 |
| **Training scars** | Harmful habits picked up from training | 7 |
| **Cross-validation** | Testing a model on what it has not seen | 7 |
| **Regularisation; the Lasso** | Penalising complexity; a method that pushes most factors to zero | 7 |
| **Heuristic** | A simple rule of thumb | 7 |
| **Early stopping** | Ending before a model, or a thought, gets too complicated | 7 |
| **Constrained optimisation** | Finding the best arrangement within some rules | 8 |
| **Travelling salesman problem** | Finding the shortest route through many towns | 8 |
| **Polynomial time; tractable** | Work that grows like a power of the size; having an efficient solution | 8 |
| **Relaxation** | Solving an easier version first | 8 |
| **Discrete problem** | One whose answer is this or that, with nothing between | 8 |
| **Constraint relaxation** | Dropping some rules for a while | 8 |
| **Minimum spanning tree** | The least road that connects every town | 8 |
| **Continuous relaxation** | Allowing fractions, then rounding | 8 |
| **Lagrangian relaxation** | Turning rules into penalties | 8 |
| **Sampling; Monte Carlo Method** | Learning about something from random cases | 9 |
| **Miller-Rabin test** | A fast random test for prime numbers | 9 |
| **Veil of ignorance** | Judging a society without knowing who you would be in it | 9 |
| **Bloom filter** | A quick check of whether something is new, with a small chance of error | 9 |
| **Greedy algorithm** | Taking the best immediate step every time | 9 |
| **Hill climbing; local maximum** | Improving by small steps; a peak that is not the highest | 9 |
| **Jitter; random restart** | Small random changes; starting again somewhere random | 9 |
| **Metropolis Algorithm** | Sometimes accepting a change for the worse | 9 |
| **Simulated annealing** | Starting with much randomness and slowly reducing it | 9 |
| **Serendipity** | Finding something good by accident | 9 |
| **Thompson sampling** | Choosing each option as often as you believe it is the best | 9 |
| **Protocol** | An agreed way of communicating | 10 |
| **TCP** | The internet's main protocol | 10 |
| **Triple handshake** | Hello; hello back; I heard that: how a connection opens | 10 |
| **Circuit switching; packet switching** | Holding a line open; sending small separate pieces | 10 |
| **Byzantine generals problem** | The impossibility of ever being sure that a message was received | 10 |
| **ACK** | A message confirming that another arrived | 10 |
| **Exponential backoff** | Waiting longer after each failure | 10 |
| **HOPE** | A Hawaiian probation programme with small, certain, rising penalties | 10 |
| **Additive Increase, Multiplicative Decrease (AIMD)** | Speeding up a little at a time, and halving on failure | 10 |
| **Peter Principle** | People are promoted until they reach a job they cannot do | 10 |
| **Backchannel** | A listener's small signals | 10 |
| **Buffer; bufferbloat** | A queue; a queue so long that it does harm | 10 |
| **Tail drop** | Refusing what comes after the queue is full | 10 |
| **Latency; bandwidth** | Delay; capacity | 10 |
| **Recursion** | Thinking about what they think you think, and so on | 11 |
| **Halting problem** | No program can always tell whether another will ever finish | 11 |
| **Nash equilibrium** | Strategies that nobody would change, given the others' | 11 |
| **Dominant strategy** | A choice that is best whatever others do | 11 |
| **Prisoner's dilemma** | A game in which sensible choices make everyone worse off | 11 |
| **Price of anarchy** | How much worse things are when each acts alone | 11 |
| **Tragedy of the commons** | The ruin of something shared by everyone's taking a little too much | 11 |
| **Mechanism design** | Choosing rules that produce the behaviour you want | 11 |
| **Information cascade** | Everyone copying everyone, until nobody's actions mean anything | 11 |
| **First-price, Dutch and English auctions** | Secret bids, with the winner paying their own; a falling price; a rising price | 11 |
| **Vickrey auction** | The highest bidder wins and pays the second-highest bid, so honesty is best | 11 |
| **Revelation principle** | Any game that rewards hiding the truth can be made into one that rewards honesty | 11 |
| **Computational Stoicism** | Caring about the process and not the outcome | Conclusion |
| **Computational kindness** | Giving other people less to work out | Conclusion |
| **Spinning; blocking** | Checking over and over; being called when it is ready | Conclusion |

# The whole book on one page

- **Introduction.** People and computers face the same problems, because time and space are limited. Hard problems call not for more calculation but for good shortcuts, so people are more rational than they look.
- **1. Optimal Stopping.** If options come once only, look at 37% and then leap at the first that beats them. If you know what good is, set a threshold. When selling, fix your price from the cost of waiting and hold it. We tend to stop too soon, though time is never free.
- **2. Explore/Exploit.** Try new things when you have time to enjoy what you find, and go back to favourites when you have not. The unknown deserves a bonus, so be optimistic. Children are right to explore, and old people to settle.
- **3. Sorting.** Sorting grows harder faster than the pile, and pays only if you search often, so leave most things in a mess. Single contests prove little; long records prove much. Measuring lets people race instead of fighting.
- **4. Caching.** When you run out of room, let go of what you have gone longest without. Keep the rest near where you use it, most recent on top. A pile is a good filing system, and slowness in old age is partly a fuller mind.
- **5. Scheduling.** Decide what you want before you plan. In doubt, divide importance by time. Clear whatever blocks what matters. Switching costs so much that you should batch small things and be no more responsive than you must.
- **6. Bayes's Rule.** Combine evidence with what you knew. Knowing nothing, expect as long again. Otherwise use the average, multiply or add, according to the kind of thing. Guard your sense of what is normal from the news.
- **7. Overfitting.** Considering more can make decisions worse. Beware of chasing measures. The less certain you are, the simpler you should be and the sooner you should stop.
- **8. Relaxation.** Some problems cannot be solved perfectly. Solve an easier one: drop rules, allow mixtures, or turn rules into prices. Then come back.
- **9. Randomness.** Take random samples of what you cannot analyse. Accept near-certainty. Use chance to escape from ruts, a lot at first and less as you go on.
- **10. Networking.** Forgive for ever, but wait longer each time. Push on little by little, and halve at failure. Listen well. Let what you cannot handle drop.
- **11. Game Theory.** Guessing what others think has no end, and good people can be trapped by bad rules. Change the rules, do not copy crowds, trust your loyal feelings, and play where honesty pays.
- **Conclusion.** Judge the method and not the result. Make things easy for others: say what you want and offer few choices. Good enough is often the most rational thing there is.
