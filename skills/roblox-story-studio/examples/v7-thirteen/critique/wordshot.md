# C16 word-to-picture

| word | said at | subject | shot | visible height | lag (s) | status |
|---|---|---|---|---|---|---|
| clock | 2.92 | clock | b0s2 | 41 % (min 18 %) | -0.06 | ok |
| thirteen | 4.5 | clock | b0s4 | 40 % (min 18 %) | -0.04 | ok |
| lamp | 8.63 | lamp4 | b2s0 | 27 % (min 18 %) | -0.39 | ok |
| dark | 9.03 | lamp4 | b2s0 | 27 % (min 18 %) | -0.79 | ok |
| juno | 1.77 | juno | b0s1 | 23 % (min 20 %) | -0.83 | ok |
| chapel | 11.67 | chapel | b3s0 | 46 % (min 35 %) | -0.4 | fail |
| door | 12.04 | chapel_door | b3s1 | 35 % (min 30 %) | -0.04 | ok |
| boy | 15.68 | boy | b4s0 | 67 % (min 40 %) | -0.25 | ok |
| hoodie | 17.38 | boy | b4s2 | 38 % (min 30 %) | -0.05 | ok |
| face | 20.29 | me | b5s0 | 25 % (min 20 %) | -0.52 | ok |
| clock #2 | 22.74 | clock | b5s2 | 39 % (min 18 %) | -0.04 | ok |
| clock #3 | 24 | clock | b6s0 | 41 % (min 18 %) | -0.24 | ok |
| red | 24.54 | clock | b6s0 | 43 % (min 18 %) | -0.77 | ok |
| juno #2 | 9.93 | juno | b2s1 | 25 % (min 20 %) | -0.06 | ok |
| juno #3 | 27.61 | juno | b6s2 | 25 % (min 20 %) | -0.71 | fail |

- warn b3s0 word_hero_short: chapel is up for 0.33 s after "chapel" (min 0.4): too brief to register
- warn b6s2 word_hero_short: juno is up for 0.26 s after "juno" (min 0.4): too brief to register
- warn  word_hero_undeclared: "me" is spoken but the word plan has no hero row for it (candidate subject: me): declare what the viewer sees when "me" is said