# One of One

A number game. **[Play it here](https://jastudentlife.github.io/OneOfOne/)**

![144 is 1 of 1,000: a field of black dots with one red dot](preview.png)

You get a number in a crowd of 1,000. Say something true about it, and every number that does not fit drops out. Keep going until yours is 1 of 1. Fewest statements wins.

- Five random numbers every time you open it, easy to hard. Everyone gets their own.
- Every number you finish earns stamps. Fill the card and your number gets a new look. There are 12.
- Finish within one of the shortest and you take the crown. Your next number wears it.
- Free play with any number from 1 to 1,000. Each one you finish is kept with the definition you found for it.
- Every verdict comes with its proof, like "143 = 11 × 13".
- No timer, no account, no ads. Progress is saved in your browser.

Add a number to the address to jump straight to it, like [`/OneOfOne/#391`](https://jastudentlife.github.io/OneOfOne/#391).

## How it works

A sentence starts one of seven ways (is, backwards is, digits add to, and 1 or 2 more or less than) and ends in one of 16 kinds of number:

- prime, square, cube, triangular, power of 2, Fibonacci, palindrome
- climber, where each digit is bigger than the one before, like 159
- a multiple of 2, 4, 5, 7, 8, 9, 11 or 12

"Not" works on all of them, which makes 224 sentences. That is enough to single out every number from 1 to 1,000 in four sentences or fewer: 107 numbers need two, 706 need three and 187 need four.

## Winning

| How you finish | Stamps |
| --- | --- |
| Perfect: the shortest possible | 3 |
| One off perfect | 2 |
| Any other way | 1 |
| With the crown still on | 1 extra |

One miss and the crown slips. A second in a row and it is gone. A number pays out once, and after that only beating your best does.

The idea comes from how a Fortnite win feels, checked against research on why people play on after winning:

- **A win is an event, and it is as big as you earned.** Fortnite [added slow motion to the final elimination](https://www.dexerto.com/fortnite/brand-new-fortnite-victory-royale-screen-and-slow-mo-animation-updated-for-season-5-116828). Here a good finish slows the last fall, then the numbers you outlasted burst back up: a few for getting there, all 999 for a perfect. In [a study of 1,699 players](https://doi.org/10.1145/3613904.3642656), feedback tied to success raised both curiosity and the feeling of being good at the game, and random variety added nothing. So there is no luck in the rewards.
- **The next number is already on the button.** In the same study, curiosity was the only feeling measured that predicted how long people chose to keep playing.
- **A full card opens the next one at once.** Chess players are [about 20% more likely to stop](https://knowledge.wharton.upenn.edu/article/personal-best) once they beat their personal best, so there is always another goal under way.
- **The crown sits one off perfect, which keeps it close.** Fortnite winners [wear a crown into their next match](https://www.shacknews.com/article/127968/how-do-victory-crowns-work-in-fortnite), and so does your number. When players could replay one of two games they had won, [69% picked the narrow win](https://www.bps.org.uk/research-digest/why-risk-losing-more-fun-easy-win) over the easy one.
- **The crown slips before it goes.** [Broken streaks put people off](https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive), more so when they are pointed out, and a chance to repair one softens that.

## Run it

The whole game is `index.html`. There is no build step, so open the file in a browser and it runs.

```
node test.js
```

The test checks all 224,000 verdicts against a second set of definitions, checks the arithmetic in every proof, and checks that each number's shortest definition fits that number alone. It also checks that the five numbers are dealt at random and that stamps, cards and the crown follow the rules above.

To change the game, look in `index.html` for `KINDS` (the words), `OPENERS` (how a sentence starts), `SLOTS` (the lists your five are drawn from), `CARDS` (stamps needed for each look) and `LOOKS` (how each one is drawn).
