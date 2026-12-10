# Story card: The Quiet Bell

## Premise
- Hook sentence: "In this town, the school bell never rings on Fridays." (10 words; person named by beat 2)
- The rule: on Fridays the bell stays silent and the whole school lines up and tiptoes in anyway.
- The twist and the two clues planted before it: the baker across the street, Mr. Dunn, bakes the town's bread from 3 a.m. every day and Friday is his only sleep-in; the school keeps the bell quiet for him.
  Clue 1 (beat 1): the kids *tiptoe* inside, as if the bell had rung. Clue 2 (beat 3): even the bakery across the street has no line on Fridays (curtains cannot be drawn in the engine). Bonus clue (beat 5): Theo refuses to ring his bike bell and will not say why.
- What the viewer wrongly believes until the turn: the bell is broken, banned or a school mystery (a rule that is a punishment).
- Last line: "On Mondays, the bell rings twice, and the second ring is for him." (new fact: a Monday thank-you; echoes "bell", "rings")
- Mood arc: day (yard) -> interior_day (bakery, the turn) -> day (street payoff and button). Light changes only for the turn.
- Original? The obvious version is a haunted or broken bell, or a teacher who hates noise; this one changes the reason: the rule is a gift from a whole school to one tired baker.
- Twist engine: "the rule is a gift" + "the cost is a ritual" (the crowd, finally seen from the other side, tiptoeing past his window). Profile: warm. Narrator: Pia, first person, loves bells, bad at waiting.

## Cast
| id | name | role and want | height_m | build | top | pants | hair | wear | why this costume | silhouette cue |
|---|---|---|---|---|---|---|---|---|---|---|
| pia | Pia | new girl, bell lover, wants to ring a bell, cannot wait | 1.3 | girl | hoodie #e8452c | jeans #2b2f3c | pigtails #1a1a1a | backpack | most saturated colour in frame, hero; a backpack from the old school | red hoodie + pigtails |
| theo | Theo | Pia's friend, knows the secret, keeps it | 1.25 | boy | sweater #8fb8e8 (pastel) | plain #5a4a3a | messy #6b4423 | bucket hat yellow (a cap and a beanie rendered as a halo or crown) | pastel sidekick that sits next to the hero without competing | yellow bucket hat |
| reyes | Ms. Reyes | teacher, enforces Friday quiet | 1.7 | woman | sweater #2f3b52 (dark) | plain #1c1c24 | bun #3a2a22 | glasses | authority is dark, plain, formal | bun and glasses, tall dark figure |
| dunn | Mr. Dunn | baker, tired, up at 3 a.m. | 1.8 | man | chef #f4f0e8 | plain #3a3a3a | none | chefhat, moustache | a reader guesses his job without the line | tall white chef hat |
| kids | extras | the whole school | 1.0 to 1.45 | | | | | | background crowd (`extras('kid', 7)`) | |

## Places
| world id | set | mood | what is in it that the story names | why this place |
|---|---|---|---|---|
| yard | schoolyard | day | school, yard, bench, clock tower, the bell (prop) | where the silent bell and the lining up happen |
| shop | bakery_in | interior_day | bakery, counter | the turn: the baker asleep behind his counter |
| street | street | day | bakery, window, door, sidewalk | the school tiptoeing past the bakery; Monday thanks |

## Beats
| # | job | narration line | world and mark | who is there | feeling and body | background | shots |
|---|---|---|---|---|---|---|---|
| 0 | hook | In this town, the school bell never rings on Fridays. | yard, `yard` | pia holds her brass bell, hand up ready; crowd of kids standing waiting | Pia: hopeful then confused, bell raised, stays silent. kids still | school and clocktower behind | establish wide of crowd + Pia (the odd thing: everybody waiting, nobody ringing); closeup Pia; insert of the bell hand |
| 1 | rule | Every Friday, the kids line up in the yard and tiptoe inside, as if the bell had rung. | yard | crowd + Pia, Theo | kids walk on tiptoe (speed 0.7, worried face), finger to mouth | school steps | wide of the line, medium Theo tiptoeing, closeup Pia puzzled |
| 2 | want | I'm Pia, the new girl. I love bells, and I am terrible at waiting. | yard | pia, theo | Pia smile, hand_on_chest, then bounces (hop); bell held | tower | medium Pia, closeup on bell, reaction |
| 3 | crisis | By my third Friday, I was itching to ring something, and the bakery curtains across the street were always shut. | yard | pia | worried, hand_on_head scratch, look toward off-screen street | school | medium Pia scratching, insert school, face |
| 4 | try | First, I asked Ms. Reyes. She said, not on Fridays, and handed me a pencil. | yard | pia, reyes | Reyes calm, stop-hand, shakes head; Pia sad | | two singles + ots |
| 5 | try | Second, I begged Theo to ring his bike bell. He shook his head and would not say why. | yard | pia, theo | Pia begs (hold_out), Theo shakes head, worried | | singles |
| 6 | try | Third, I hid behind the bench and rang my own brass bell. Every kid spun round and hissed, shh! | yard | pia, crowd | Pia sly then scared, em recoil; crowd turns, on_mouth | bench foreground | medium Pia, wide of the crowd turning (crowd:true), face |
| 7 | turn | Mr. Dunn runs the bakery, bakes our bread from three every morning, and Friday is the one day he sleeps. | shop, counter_back | dunn | sleepy, head down | oven, counter | establish wide, face crop (peak), insert counter |
| 8 | payoff | So every Friday, a whole school tiptoes past his window, holding its breath. | street | crowd + pia + theo | tiptoe walk, finger on lips | bakery with shut curtains | wide crowd tiptoeing, medium Pia hushing, face sleepy dunn? (cannot: street shows door only) |
| 9 | button | On Mondays, the bell rings twice, and the second ring is for him. | street | pia rings bell, dunn at door, crowd | Pia grin rings bell; Dunn love, hand_on_chest | | wide, closeup bell, closeup Dunn |

## Checks before the DSL
- [x] Places: yard/school/bench/clock tower (schoolyard), bakery/counter (bakery_in, street).
- [x] Verbs: tiptoe -> walk speed 0.7; shook -> em shake_head; hid -> stance crouch; rang -> sfx + prop bell shake; asked/begged -> arm gestures.
- [x] Feelings have faces.
- [ ] Named people in their shots (checked by C5).
- [x] First frame: odd thing on a person (Pia, bell raised, silent), event: she shakes it and nothing sounds.
- [x] Turn and payoff flagged peak with flash/shake/snap.

## Final script (as built; supersedes the draft lines above)
0 In this town, the school bell never rings on Fridays.
1 Every Friday, the kids line up in the yard. They tiptoe inside, as if the bell had rung.
2 I'm Pia, the new girl. I love bells, and I am terrible at waiting.
3 By my third Friday, I was itching to ring something. Even the bakery across the street had no line.
4 Back in the yard, I asked Ms. Reyes. She said, not on Fridays, and handed me a pencil.
5 Second, I begged Theo to ring his bike bell. He shook his head. He would not say why.
6 Third, I hid behind the bench and rang my own brass bell. Every kid spun round and hissed, shh!
7 Mr. Dunn runs the bakery. He bakes our bread from three every morning, and Friday is his one day to sleep.
8 So every Friday, all of us tiptoe past the bakery window, holding our breath.
9 On Mondays, the bell rings twice, and the second ring is for him.
Worlds: yard (schoolyard, day), street (street, day; beats 3, 8, 9), shop (bakery_in, interior_day; beat 7).
