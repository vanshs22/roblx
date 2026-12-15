# C16 word-to-picture

| word | said at | subject | shot | visible height | lag (s) | status |
|---|---|---|---|---|---|---|
| lamp | 1.9 | lamp4 | b0s1 | - (min 18 %) | -0.36 | wrong_subject |
| die | 2.11 | lamp4 | b0s2 | 28 % (min 18 %) | -0.05 | ok |
| closer | 5.44 | lamplighter | b1s1 | - (min 40 %) | -0.04 | wrong_subject |
| hand | 7.45 | juno | b2s0 | 25 % (min 20 %) | -0.85 | ok |
| back | 8.49 | me | b2s1 | 21 % (min 20 %) | -0.19 | ok |

- ERROR b0s1 word_hero_missing: "lamp" is said at 1.90 s over shot b0s1, which shows lamplighter: the picture for "lamp" is lamp4. Cut to lamp4 on the word (shot at w:lamp, insert:true, anchor:false)
- ERROR b1s1 word_hero_missing: "closer" is said at 5.44 s over shot b1s1, which shows me+juno: the picture for "closer" is lamplighter. Cut to lamplighter on the word (shot at w:closer, insert:true, anchor:false)
- warn  word_hero_undeclared: "juno" is spoken but the word plan has no hero row for it (candidate subject: juno): declare what the viewer sees when "juno" is said