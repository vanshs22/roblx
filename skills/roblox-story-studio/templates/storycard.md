# Story card: <title>

Fill every cell before you write `story.mjs`. A cell you cannot justify is a cell to change. One row per narrated line (beat).

## Premise
- Hook sentence (<= 20 words, a strange fact about a person or place):
- The rule, in one sentence a child can repeat:
- The twist (the one fact that re-explains the hook), and the two clues planted before it:
- What the viewer wrongly believes until the turn:
- Last line (adds a new fact, echoes one hook word):
- Mood arc (day -> golden, etc., and which line changes it):
- Original? The obvious version of this idea would be ___; this one changes the ___.

## Cast
| id | name | role and want | height_m | build | top (kind, colour) | pants | hair | wear | why this costume | silhouette cue |
|---|---|---|---|---|---|---|---|---|---|---|

## Places
| world id | set | mood | what is in it that the story names | why this place |
|---|---|---|---|---|

## Beats
| # | job | narration line | world and mark | who is there, where, facing | feeling (face) and body (gesture, posture, move) | background beat (what we see behind and why) | shots: size / angle / move / reason |
|---|---|---|---|---|---|---|---|
| 0 | hook | | | | | | |
| 1 | rule | | | | | | |
| 2 | want | | | | | | |
| 3 | crisis | | | | | | |
| 4 | try | | | | | | |
| 5 | try | | | | | | |
| 6 | try | | | | | | |
| 7 | turn | | | | | | |
| 8 | payoff | | | | | | |
| 9 | button | | | | | | |

## Checks before the DSL
- [ ] Every place word in a line (park, school, court, tower) is a set I chose; every object word is a piece in that set.
- [ ] Every verb that can be seen (ran, hid, knocked, waved, looked) has an action in its beat; figures of speech are listed in `ir.not_literal`.
- [ ] Every feeling word has a face on that word.
- [ ] Every named person is in a shot of their line.
- [ ] Each cast member can be told apart from a thumbnail by silhouette and top colour.
- [ ] The first frame shows the strange thing on a person, and something happens within 1.5 s.
- [ ] The turn and the payoff are flagged `peak` and have a flash, shake or snap.
