# Story card: The Umbrella Mender

## Premise
- Hook sentence (<= 20 words, a strange fact about a person or place): "In this town, every umbrella is returned before the rain starts." (11 words)
- The rule, in one sentence a child can repeat: at dusk the umbrellas hanging on the lamp posts vanish, and by dawn each one is back.
- The twist (the one fact that re-explains the hook), and the two clues planted before it: Mr. Ortiz, the baker, mends every umbrella in town overnight, so none breaks in the rain. "Returned" meant returned mended. Clue 1 (beat 1): "the bakery light burns all night". Clue 2 (beat 3): the tall man carries the umbrella "in both hands, like something asleep".
- What the viewer wrongly believes until the turn: a tall dark stranger is stealing umbrellas (a villain), and "returned" means a prank or a ghost. Wren believes he is going to take her bent umbrella away for good.
- Last line (adds a new fact, echoes one hook word): "Now every umbrella in town is returned with a yellow patch, so hers is never alone." (adds: the whole town now has the patch; echoes "umbrella", "returned", "town")
- Mood arc (day -> golden, etc., and which line changes it): golden (beats 0-3, dusk-light afternoon) -> dusk (beats 4-6, the chase, she is shut out) -> interior_day (beat 7-8, dawn bakery, the truth) -> golden (beat 9, the street with patches).
- Original? The obvious version of this idea would be a weather-sensing child or a magic town that forecasts rain; this one changes the reason: the thing that looks like a thief is a night mender, and "returned" means "returned mended".
- Planted unexplained clue (C6 no_callback exception): the yellow ribbon bow in Wren's pigtails (beat 2) is the colour of the patch (beat 8, 9).

## Cast
| id | name | role and want | height_m | build | top (kind, colour) | pants | hair | wear | why this costume | silhouette cue |
|---|---|---|---|---|---|---|---|---|---|---|
| wren | Wren | new girl, owns one bent umbrella and wants nobody to find out | 1.25 | girl | hoodie, teal #1f9d8a | jeans #2b3350 | pigtails brown | bow (yellow cue) | saturated teal against warm golden street = hero; hoodie = hides in it | pigtails + bow |
| ortiz | Mr. Ortiz | the baker, mends umbrellas at night, shy about it; looks like a threat first | 1.9 | man | jacket, near black #22242e | plain #15161c | slick grey | fedora, moustache | mystery = one dark long layer; the fedora makes the tip-of-the-hat gag; the moustache is the kind face at the reveal | tallest figure, hat |
| pip | Pip | small neighbour who hangs his umbrella without worry (shows the rule is normal) | 1.1 | boy | sweater, soft orange #e9a05a | shorts #5a6b8a | messy light brown | none | pastel-warm sidekick that does not fight teal | shortest, messy hair |

## Places
| world id | set | mood | what is in it that the story names | why this place |
|---|---|---|---|---|
| g1 | street | golden | lamp posts (lamp0..4), mailbox, bakery, houses, street | "In this town" = the street; lamps are where umbrellas hang |
| d1 | street | dusk | mailbox, bakery door, street, lamps | same street, the light turns on the chase and the locked door |
| b1 | bakery_in | interior_day | counter, shelves, oven, lamps | the night workshop the clue pointed at; "dawn" = interior_day |
| g2 | street | golden | street, lamps, bakery | the button: the same street, changed in one detail (patches) |

## Beats
| # | job | narration line | world and mark | who is there, where, facing | feeling (face) and body (gesture, posture, move) | background beat (what we see behind and why) | shots: size / angle / move / reason |
|---|---|---|---|---|---|---|---|
| 0 | hook | In this town, every umbrella is returned before the rain starts. | g1, lamp1 | Wren at lamp1 hanging a bent umbrella; Pip at lamp2 | Wren worried (shy), arm up to hang; Pip happy | five lamps, a umbrella on each; bakery behind | full Wren hanging it (the odd thing on a person) / wide street, umbrellas on every lamp / insert lamp |
| 1 | rule | At dusk, the umbrellas hanging on the lamp posts vanish. By dawn each is back, and the bakery light burns all night. | g1 | Pip at lamp2, Wren | Pip shrugs happily, Wren curious | bakery behind, light on | medium Pip hangs his / insert bakery (clue 1) / wide |
| 2 | want | Wren, the new girl, owned one bent, torn umbrella and wanted nobody to find out. | g1, lamp1 | Wren | embarrassed, hand behind back, looks down | her lamp, the bent umbrella | full Wren / face embarrassed / insert umbrella |
| 3 | crisis | At dusk, a tall man in a dark coat lifted it off her lamp post and carried it away in both hands. | g1 | Ortiz enters at lamp1, Wren at sidewalk_b | Wren shock, Ortiz calm; he walks off left carrying the umbrella | street, lamps | low angle Ortiz (threat) / profile walk / Wren shock |
| 4 | try | She chased him down Pine Street, but he turned a corner and was gone. | d1 | Wren runs, Ortiz walks away | determined then sad | empty street | track run / wide empty street / Wren stops |
| 5 | try | She hid behind the mailbox, but he tipped his hat and said, "Evening, Wren." | d1 mailbox | Wren crouched by the mailbox, Ortiz walks by and tips hat | scared, then embarrassed | mailbox | Wren crouch / Ortiz tips hat low angle / Wren shock |
| 6 | try | She knocked on the bakery door until dark, and it stayed shut. | d1 bakery_door | Wren at the door | sad, knock | bakery door, light on in window | back shot knock / insert door / face sad |
| 7 | turn | At dawn it opened. Mr. Ortiz, the baker, mends every umbrella in town overnight, so none breaks in the rain. | b1 | Ortiz at counter_back, Wren at the front | Wren surprised; Ortiz gentle, hand on chest | bakery shelves, oven, lamps | reveal Ortiz low hold / Wren surprise / wide bakery |
| 8 | payoff | Her bent rib was straight, and the torn edge wore a yellow patch. | b1 | Wren holding umbrella, Ortiz | Wren love/happy | counter | medium Wren with umbrella / face happy / Ortiz smile |
| 9 | button | Now every umbrella in town is returned with a yellow patch, so hers is never alone. | g2 | Wren, Pip, Ortiz at lamps, umbrellas | all happy | street golden | wide the lamps with umbrellas / medium Wren / hold |

## Checks before the DSL
- [x] Every place word in a line (street, bakery, town) is a set I chose; every object word is a piece in that set (lamp, mailbox, bakery). "umbrella" is not in the set: needs a prop (engine gap if no kind).
- [x] Every verb that can be seen (lifted, carried, chased, hid, tipped, knocked, opened) has an action in its beat; figures of speech are listed in `ir.not_literal`.
- [x] Every feeling word has a face on that word.
- [x] Every named person is in a shot of their line.
- [x] Each cast member can be told apart from a thumbnail by silhouette and top colour.
- [x] The first frame shows the strange thing on a person (Wren hanging the umbrella), and something happens within 1.5 s.
- [x] The turn and the payoff are flagged `peak` and have a flash, shake or snap.

## Final script as built (supersedes the Beats table wording)
0 In this town, every umbrella is returned before the rain starts. / 1 At dusk, Pip's umbrella vanishes from its lamp post. By dawn, it is back. The bakery light never goes out. / 2 Wren, the new girl, owned one bent, torn umbrella. She wanted nobody to know. / 3 One dusk, a tall man in a dark coat lifted it off her lamp post. He carried it in both hands, like something asleep. / 4 She chased him down Pine Street. He slipped into the bakery. Gone. / 5 She hid behind the mailbox by the bakery. He tipped his hat. "Evening, Wren." / 6 She knocked on the bakery door until dark. Nobody answered. / 7 At dawn, it opened. Mr. Ortiz, the baker, mends every umbrella in town overnight, so none breaks in the rain. / 8 Her bent rib was straight. The torn edge wore a yellow patch. / 9 Now every umbrella in town is returned with a yellow patch, so hers is never alone.
Stand-ins: the umbrella is a `flashlight` prop (no umbrella kind). C6 warn hook_no_person kept (hook is a place rule; Wren is named in beat 2).
