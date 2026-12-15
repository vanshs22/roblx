# C16 word-to-picture

| word | said at | subject | shot | visible height | lag (s) | status |
|---|---|---|---|---|---|---|
| town | 0.29 | chapel | b0s0 | 46 % (min 35 %) | -0.29 | fail |
| clock | 0.54 | clock | b0s1 | 41 % (min 18 %) | -0.04 | ok |
| twelve | 1.44 | clock | b0s2 | 46 % (min 18 %) | -0.04 | ok |
| thirteen | 2.52 | clock | b0s3 | 36 % (min 18 %) | -0.05 | ok |
| thirteen #2 | 5.03 | clock | b1s1 | 38 % (min 18 %) | -0.06 | ok |
| counted | 6.01 | me | b1s2 | 25 % (min 20 %) | -0.04 | ok |
| lamp | 9.41 | lamp4 | b2s1 | 27 % (min 18 %) | -0.04 | ok |
| dark | 9.87 | lamp4 | b2s1 | 27 % (min 18 %) | -0.5 | ok |
| juno | 11.47 | juno | b2s3 | 24 % (min 20 %) | -0.04 | ok |
| chapel | 13.17 | chapel | b3s0 | 46 % (min 35 %) | -0.4 | fail |
| door | 13.54 | chapel_door | b3s1 | 35 % (min 30 %) | -0.04 | ok |
| boy | 17.18 | boy | b4s0 | 67 % (min 40 %) | -0.25 | ok |
| hoodie | 18.88 | boy | b4s2 | 39 % (min 30 %) | -0.05 | ok |
| face | 20.42 | boy | b5s0 | 24 % (min 20 %) | -0.52 | ok |
| clock #2 | 22.87 | clock | b5s2 | 39 % (min 18 %) | -0.04 | ok |
| clock #3 | 24.13 | clock | b6s0 | 45 % (min 18 %) | -0.23 | ok |
| red | 24.67 | clock | b6s1 | 38 % (min 18 %) | -0.07 | ok |
| juno #2 | 25.93 | juno | b6s2 | 26 % (min 20 %) | -0.69 | fail |

- warn b0s0 word_hero_short: chapel is up for 0.21 s after "town" (min 0.4): too brief to register
- warn b3s0 word_hero_short: chapel is up for 0.33 s after "chapel" (min 0.4): too brief to register
- warn b6s2 word_hero_short: juno is up for 0.27 s after "juno" (min 0.4): too brief to register
- warn  word_hero_undeclared: "me" is spoken but the word plan has no hero row for it (candidate subject: me): declare what the viewer sees when "me" is said