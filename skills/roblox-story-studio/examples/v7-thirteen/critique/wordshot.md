# C16 word-to-picture

| word | said at | subject | shot | visible height | lag (s) | status |
|---|---|---|---|---|---|---|
| clock | 1.06 | clock | b0s1 | 41 % (min 18 %) | -0.06 | ok |
| thirteen | 3.04 | clock | b0s3 | 40 % (min 18 %) | -0.04 | ok |
| thirteen #2 | 5.56 | clock | b1s1 | 37 % (min 18 %) | -0.06 | ok |
| lamp | 7.17 | lamp4 | b2s0 | 27 % (min 18 %) | -0.37 | ok |
| dark | 7.59 | lamp4 | b2s0 | 27 % (min 18 %) | -0.79 | ok |
| juno | 9.18 | juno | b2s2 | 25 % (min 20 %) | -0.04 | ok |
| chapel | 10.87 | chapel | b3s0 | 46 % (min 35 %) | -0.4 | fail |
| door | 11.24 | chapel_door | b3s1 | 35 % (min 30 %) | -0.04 | ok |
| boy | 14.88 | boy | b4s0 | 68 % (min 40 %) | -0.25 | ok |
| hoodie | 16.58 | boy | b4s2 | 35 % (min 30 %) | -0.05 | ok |
| face | 19.49 | me | b5s0 | 25 % (min 20 %) | -0.52 | ok |
| clock #2 | 21.94 | clock | b5s2 | 39 % (min 18 %) | -0.04 | ok |
| clock #3 | 23.2 | clock | b6s0 | 41 % (min 18 %) | -0.24 | ok |
| red | 23.74 | clock | b6s0 | 43 % (min 18 %) | -0.77 | ok |
| juno #2 | 26.81 | juno | b6s2 | 26 % (min 20 %) | -0.71 | fail |

- warn b3s0 word_hero_short: chapel is up for 0.33 s after "chapel" (min 0.4): too brief to register
- warn b6s2 word_hero_short: juno is up for 0.26 s after "juno" (min 0.4): too brief to register
- warn  word_hero_undeclared: "me" is spoken but the word plan has no hero row for it (candidate subject: me): declare what the viewer sees when "me" is said