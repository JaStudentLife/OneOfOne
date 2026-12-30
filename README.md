# One of One

A daily number game. **[Play it here](https://jastudentlife.github.io/OneOfOne/)**

![144 is 1 of 1,000: a field of black dots with one red dot](preview.png)

You get a number in a crowd of 1,000. Say something true about it, and every number that does not fit drops out. Keep going until yours is 1 of 1. Fewest statements wins.

- Five numbers a day, the same for everyone, easy to hard.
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

## Run it

The whole game is `index.html`. There is no build step, so open the file in a browser and it runs.

```
node test.js
```

The test checks all 224,000 verdicts against a second set of definitions, checks the arithmetic in every proof, and checks that each number's shortest definition fits that number alone.

To change the game, look in `index.html` for `KINDS` (the words), `OPENERS` (how a sentence starts) and `SLOTS` (the daily numbers).
