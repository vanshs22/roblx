# Story card: The Heavy Lunchbox

## Premise
- Hook sentence (<= 20 words, a strange fact about a person or place): "Nobody claims the lunchbox in Mr. Ortiz's lost-and-found, and every morning it weighs more." (15 words)
- The rule, in one sentence a child can repeat: The lunchbox nobody owns gets heavier every day (Monday a sandwich, Tuesday a bag of apples), and Mr. Ortiz groans, then hums.
- The twist (the one fact that re-explains the hook), and the two clues planted before it: The whole school feeds the box: every morning each kid hands Mr. Ortiz half a lunch, so a kid who forgot lunch (Teo) can eat. Clue 1 (beat 1): Mr. Ortiz groans, then hums, he is not worried. Clue 2 (beat 4): every kid says "not mine" and smiles at their shoes. Flaw clue (beat 2): Nina only ever watches the box, never the kids.
- What the viewer wrongly believes until the turn: that something odd, maybe spooky, is filling the box, and that the box will be thrown away unclaimed.
- Last line (adds a new fact, echoes one hook word): "Nobody claims the lunchbox. But Nina's lunch weighs a little less, every morning now." New fact: Nina has joined in. Echoes: nobody, claims, lunchbox, weighs.
- Mood arc (day -> golden, etc., and which line changes it): classroom `interior` (beats 0-6, the mystery) -> schoolyard `golden` on the turn (beat 7, the truth, the warm light) -> back to the classroom `interior` for the button (beat 9), a callback to the first frame.
- Original? The obvious version of this idea would be a ghost or a hidden creature that owns the box, solved by a night stakeout; this one changes the reason: the box is heavy because it is a kindness everybody does in public and nobody mentions, and the detective is the last to know.

## Cast
| id | name | role and want | height_m | build | top (kind, colour) | pants | hair | wear | why this costume | silhouette cue |
|---|---|---|---|---|---|---|---|---|---|---|
| nina | Nina | detective kid, wants the owner's name; flaw: watches the box, never the kids | 1.25 | girl | hoodie, orange #e8531f | jeans #2b2f3c | pigtails, black | glasses | the most saturated colour in the frame marks the hero; glasses = looks hard at things | pigtails + orange hoodie |
| ortiz | Mr. Ortiz | caretaker who keeps the lost-and-found, wants it to work in secret | 1.8 | man | sweater, deep green #2f5d50 | plain, grey #3b3b3b | slick, grey | badge (key lanyard), moustache | worn sweater and a key lanyard say caretaker; green is dark and plain (authority/warm) and does not vanish on the tan classroom wall or green yard | tall, grey slick hair, moustache |
| bea | Bea | a kid in on the secret, smiles at her shoes | 1.2 | girl | sweater, lilac #b58cd9 | skirt, navy | bun, golden brown | bow | pastel next to the hero without competing | bun + bow |
| teo | Teo | small kid who forgets lunch daily, too shy to ask | 1.05 | boy | tee, sky blue #6fb7f2 | shorts, khaki | messy, brown | backpack | smallest person in the show; the backpack is his silhouette | tiny, backpack |

## Places
| world id | set | mood | what is in it that the story names | why this place |
|---|---|---|---|---|
| room | classroom | interior | desk (teacher_desk, the hiding cover), blackboard, wall clock | the lost-and-found corner and the stakeout happen indoors; a desk is real cover |
| yard | schoolyard | golden | gate, school, bench, hedge | the truth comes out where everybody arrives in the morning; golden light is the warm turn |

## Beats
| # | job | narration line | world and mark | who is there, where, facing | feeling (face) and body (gesture, posture, move) | background beat (what we see behind and why) | shots: size / angle / move / reason |
|---|---|---|---|---|---|---|---|
| 0 | hook | Nobody claims the lunchbox in Mr. Ortiz's lost-and-found, and every morning it weighs more. | room / teacher | ortiz at teacher facing nina; nina at aisle facing ortiz | ortiz determined, lean_back, arms hold_belly then stagger on "weighs" (he is carrying a load); nina confused, tilt | teacher desk and blackboard: a school room | wide establish with the strained man (the strange thing on a person) / face closeup of nina noticing / full ortiz stagger on "weighs" |
| 1 | rule | Monday, it weighed a sandwich. Tuesday, a bag of apples. Mr. Ortiz lifted it, groaned, and hummed. | room / teacher | ortiz alone at teacher | worried-strain on "lifted", determined on "groaned", smile on "hummed" (clue 1) | wall clock behind, shows days pass | full / face / low-angle full on the hum |
| 2 | want | Nina solves everything, so she wanted the owner's name. But she only ever watched the box. | room / aisle | nina at aisle facing ortiz | thinking, em think; then determined; look at ortiz on "watched" | desks in rows behind her | full / face crop / ots |
| 3 | crisis | Friday, Mr. Ortiz said unclaimed means the bin. On Monday, the box would be gone. | room / teacher+aisle | ortiz points; nina | ortiz em point on "bin"; nina shock then sad on "gone", body look_down | blackboard | snap on cost / high-angle small nina / punch face |
| 4 | try | First, Nina asked every kid. Each one said, not mine, and smiled at their shoes. | room / back_row | nina, bea, teo; bea and teo smile, look_down | bea smile + look_down, teo smile + look_down (clue 2) | desks | full nina / face bea / face teo |
| 5 | try | Second, she hid behind the desk all morning. Nobody touched the box. It still got heavier. | room / teacher_desk | nina hides behind teacher_desk; ortiz at teacher | scared-ish, crouch, peek | desk edge in foreground | wide / face over cover / ortiz |
| 6 | try | Third, she asked Mr. Ortiz straight out. He winked and said, everybody's, until somebody's. | room | nina and ortiz | nina point; ortiz sly then smile | board | ots / face / full |
| 7 | turn | Monday morning, Nina turned around. At the gate, every kid was handing Mr. Ortiz half a lunch. | yard | nina turns; bea and teo in line, ortiz at the gate | nina shock; bea hold_out, ortiz receives; golden light | school behind | establish wide, flash |
| 8 | payoff | Teo, who forgot lunch every day, took out one warm roll. Everyone looked away on purpose. | yard | teo, ortiz, bea, nina | teo smile, loaf in hand; others look away | school | hero low hold |
| 9 | button | Nobody claims the lunchbox. But Nina's lunch weighs a little less, every morning now. | room | nina, ortiz | nina hold_out; ortiz proud, easy | the same classroom as the first frame, one detail changed (Ortiz is not straining) | wide callback / face / still |

## Checks before the DSL
- [ ] Every place word in a line (park, school, court, tower) is a set I chose; every object word is a piece in that set.
- [ ] Every verb that can be seen (ran, hid, knocked, waved, looked) has an action in its beat; figures of speech are listed in `ir.not_literal`.
- [ ] Every feeling word has a face on that word.
- [ ] Every named person is in a shot of their line.
- [ ] Each cast member can be told apart from a thumbnail by silhouette and top colour.
- [ ] The first frame shows the strange thing on a person, and something happens within 1.5 s.
- [ ] The turn and the payoff are flagged `peak` and have a flash, shake or snap.
