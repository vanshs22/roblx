# Story card: The Quiet Friday

## Premise
- Hook sentence (<= 20 words): "In this town, the school bell never rings on Fridays." (10 words)
- The rule, in one sentence a child can repeat: On Fridays there is no bell, and every kid still walks in together at eight.
- The twist and two planted clues: the caretaker, Mr. Bram, stands on the school steps and says every child's name once; a bell would drown the names. Clue 1: every kid glances at the steps (beat 1). Clue 2: the kids only look at the steps, where Mr. Bram stands smiling, lips moving (beat 6). He is also on the steps in the first frame (beat 0).
- What the viewer wrongly believes until the turn: that something (a signal, a whistle, a clock) is telling the kids when to go in.
- Last line: new fact (he comes early on Fridays to practise the new names), echoes hook words "bell" and "Fridays".
- Mood arc: day (mystery, beats 0-6) -> golden at the turn (beat 7, new world) and stays golden for payoff and button.
- Original? The obvious version of "no bell on Fridays" is a ghost, a broken bell or a lazy rule; this one changes the reason: the bell is silenced so each child can be called by name.
- Planted unexplained clue (C6 `no_callback` may warn): Mr. Bram on the steps in beat 0 looks like scenery.

## Cast
| id | name | role and want | height_m | build | top | pants | hair | wear | why this costume | silhouette cue |
|---|---|---|---|---|---|---|---|---|---|---|
| nina | Nina | new kid who times everything; wants to find who gives the signal | 1.3 | girl | jacket #e8452c (most saturated) | jeans #2b2f3c | ponytail #2a1a12 | backpack | hero colour, a timing kid carries a phone and a backpack | red jacket + ponytail + backpack |
| dev | Dev | local kid, relaxed, "you just know" | 1.25 | boy | hoodie #2f6fd0 | shorts #3c4a63 | spiky #1b1b1b | none | blue = calm, sits next to red without competing | blue hoodie, spiky hair |
| bram | Mr. Bram | caretaker, wants every child to be heard | 1.75 | old | sweater #8a3b3b (warm earth, authority-kind) | plain #3a3a3a | none | cap, glasses, badge | worn sweater, cap, key-badge: he is the caretaker | cap + maroon sweater, tallest |
| kid1..kid7 | extras | the town's kids | 1.0-1.3 | mixed | random | random | random | none | crowd of "every kid" | n/a |

## Places
| world id | set | mood | named things | why |
|---|---|---|---|---|
| yard, yard_b, yard_c, yard_d, yard_e | schoolyard | day | school, steps, clock tower, yard | the story is about the school and its tower; each "next Friday" is a new world so the people can start fresh |
| yard_f | schoolyard | golden | school steps, crowd | turn: the warm truth, golden light |
| steps_g | schoolyard | golden | steps, Bram alone | button, quiet and early |

## Beats
| # | job | line | world / mark | who, where | feeling and body | background | shots (size / angle / move / reason) |
|---|---|---|---|---|---|---|---|
| 0 | hook | In this town, the school bell never rings on Fridays. | yard, nina (10,3) facing camera; Bram (9,-7) on steps | Nina holding phone, Bram far behind | confused face, look_up, shrug | school and tower | wide establish with school: odd silence on a person; closeup Nina: waiting for a ring; insert clock tower: the time passes, no bell |
| 1 | rule | Still, at eight, every kid walks in together, glancing at the school steps. | yard, 6 extras + Dev crowd at left, walk right | crowd walks toward steps | calm faces, heads turn to steps | school steps | wide crowd; medium Dev profile; insert school steps (clue 1) |
| 2 | want | Nina is new, and she times everything on her phone, so she wants to know who gives the signal. | yard | Nina | determined, then thinking; arm hold_out with phone | tower behind | medium Nina; closeup Nina; medium |
| 3 | crisis | Her first Friday, the phone said eight, and the whole yard walked in without her. | yard_b | crowd walks away right, Nina left behind | worried then shock | school | wide crowd; closeup phone-face; profile crowd; snap reaction |
| 4 | try | Next Friday, she asked a boy named Dev who gave the signal. He said, nobody tells us. You just know. | yard_c | Nina and Dev facing, angled | confused; Dev shrugs (calm) | school | wide pair; closeup Dev speaking; reaction Nina |
| 5 | try | The Friday after, she watched the clock tower, but the clock only ticked, and they walked in anyway. | yard_d | Nina left, crowd walks right | thinking then annoyed | clock tower | wide with tower; insert tower; wide crowd; reaction Nina |
| 6 | try | Then she came early, and listened for a whistle. Nobody whistled. The kids only looked at the steps. | yard_e | Nina walks in then listens; Bram on steps smiling | worried; kids glance | steps | profile Nina; closeup listening; wide crowd looking; Bram medium (clue 2) |
| 7 | turn | On the steps, Mr. Bram, the caretaker, said every child's name, once. | yard_f golden | Bram on steps speaking, crowd below, Nina among them | Bram smile + hand_on_chest; kids happy | steps | establish wide crowd; hero low Bram; punch; flash |
| 8 | payoff | A bell would have drowned them. Nina heard her own name, and lowered her phone, smiling. | yard_f | same | Nina surprise then smile | crowd smiling | wide; closeup Nina; reveal hold Nina medium |
| 9 | button | The bell rings Monday to Thursday. On Fridays, Mr. Bram arrives early, to practice new names. | steps_g golden | Bram alone with a book, Nina at distance | Bram thinking, lips mouth names | empty yard | wide empty yard with Bram; medium Bram with book; end still |

## Checks before the DSL
- [x] Place words: school, steps, clock tower, yard are in schoolyard. "Bell" has no piece in any set (engine gap, never seen, only named).
- [x] Seen verbs: walks, glancing, asked, watched, came, listened, looked, said, heard, lowered have actions.
- [x] Feeling words: smiling has a smile face.
- [x] Named people (Nina, Dev, Mr. Bram) are in shots of their lines.
- [x] Silhouettes: red/ponytail/backpack, blue/spiky, maroon/cap/tall.
- [x] First frame: Nina with phone, Bram on steps; sfx stinger inside 1.5 s.
- [x] Turn and payoff flagged peak with flash/shake/snap.
