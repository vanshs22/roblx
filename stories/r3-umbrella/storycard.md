# Story card: The Yellow Roof

## Premise
- Hook sentence: "In this town, Mr. Ames lends umbrellas, and every one comes back before the rain starts." (15 words)
- The rule: you take a yellow umbrella from the rack at the bus stop, you sign nothing, and it is always back before it rains.
- The twist: Mr. Ames's knee hurts in the rain, so the town does not return the umbrellas to the rack. It brings them to him, open, and holds them over his bench. Clues planted twice: he rubs his knee and looks up at the sky (beat 1), he sits down to wait when the clouds come (beat 3).
- The viewer wrongly believes: "returned" means put back on the rack, and the town is obedient or afraid.
- Last line: "Now I return mine first, and the seat beside him is mine." Adds a new fact (she has a seat), echoes "return(ed)" from the hook.
- Mood arc: day (beats 0-2) -> dusk on "Clouds rolled in" (beat 3-6) -> golden on the turn (beat 7-9), the warm reveal.
- Original? The obvious version is a magic town where umbrellas fly home. This one changes the reason: a hurt knee and a town that makes a roof.
- Narrator: Nell, new and suspicious. Flaw: she does not trust free things. Want: to catch one person keeping an umbrella.
- Planted clue: the knee (beats 1, 3). C6 callback warning is fine if the clue is named here.

## Cast
| id | name | role and want | height_m | build | top | pants | hair | wear | why this costume | silhouette cue |
|---|---|---|---|---|---|---|---|---|---|---|
| nell | Nell | new girl, narrator, wants to catch a keeper | 1.3 | girl | jacket #1f9d8a (teal) | jeans #2b2f3c | pigtails #2a1a12 | glasses | most saturated colour in the frame, new kid jacket too clean | pigtails and glasses |
| ames | Mr. Ames | umbrella lender, bad knee, wants a dry bench | 1.6 | old | sweater #8a5a3a (warm brown) | plain #3b3b44 | swept #cfcfcf | fedora #4a3b30, scarf #b5651d, moustache | worn sweater and hat = a caretaker you trust; warm earth tone = warmth | fedora and scarf |
| tobi | Tobi | small boy who returns his at a run | 1.1 | boy | hoodie #c0392b (red) | shorts #3c4a63 | buzz #1b1b1b | none | bright and small, reads as a kid | no hair, red hoodie |
| dara | Mrs. Dara | baker who marches hers back | 1.7 | woman | chef #f4f4f4 (white) | plain #4b3b3b | bun #5a3a1c | chefhat | baker wears a chef hat | tall white hat |
| n1 n2 n3 | neighbours | extras carrying umbrellas | 1.0-1.3 | extras | random | | | | the whole town | |
Umbrellas: closed `umbrella` (yellow), open `umbrella_open`.

## Places
| world id | set | mood | what is in it that the story names | why |
|---|---|---|---|---|
| a | street | day | bus stop, rack (props), bakery, mailbox, bench | the bus stop is where the rack stands |
| b | street | dusk | same | clouds roll in, same place, new light |
| c | street | golden | same, benches | the warm reveal: roof of umbrellas |

## Beats
| # | job | narration line | world and mark | who, where, facing | feeling and body | background beat | shots |
|---|---|---|---|---|---|---|---|
| 0 | hook | In this town, Mr. Ames lends umbrellas, and every one comes back before the rain starts. | a, busstop | Ames at busstop; Nell takes a yellow one and walks away | Ames smile, bows to rub knee; Nell smug | bus stop, rack of yellow, bakery sign | master (strange thing: umbrella leaving), medium Nell, closeup Ames, insert bus stop |
| 1 | rule | You take a yellow one from his rack, and sign nothing. He only rubs his knee and looks up. | a | same | Ames bow then look_up, Nell neutral | sky | insert rack, medium Nell, medium Ames, closeup Ames look up |
| 2 | want | I was new, and suspicious, and I wanted to catch just one person keeping theirs. | a | Nell, Ames | Nell thinking, determined | | medium Nell, closeup Nell sly |
| 3 | crisis | Clouds rolled in. Mr. Ames sat down to wait, and the one gap in his rack was mine. | b (dusk) | Ames sits; Nell holds | Ames sits, Nell worried | grey sky | wide, small Ames, punch Nell, insert rack |
| 4 | try | I followed a small boy, but he ran his umbrella straight back to the rack. | b | Tobi runs to rack, Nell follows | Tobi determined run, Nell annoyed | | track Tobi, medium Nell, closeup Nell |
| 5 | try | I watched the baker, but she shut her oven early and marched hers back. | b | Dara walks with umbrella | determined | bakery | wide Dara, medium Dara, reaction Nell |
| 6 | try | I hid mine in my jacket, but every neighbour on the street walked past me, carrying one. | b | Nell, three neighbours walking toward stop | Nell embarrassed/confused | | medium Nell, wide crowd, reaction |
| 7 | turn (peak) | His knee hurts in the rain, so the town returns every umbrella open, and holds it over his bench. | c (golden) | all around Ames, holding open umbrellas | Ames smile, all proud | | reveal low, snap, wide |
| 8 | payoff (peak) | Rain drummed on a yellow roof, and the whole town stood dry around him, sharing soup. | c | same, cups | smiles, love | | wide, closeup Ames, insert open umbrella |
| 9 | button | Now I return mine first, and the seat beside him is mine. | c | Nell beside Ames | love, smile | | medium two, closeup Nell, hold |

## Checks before the DSL
- [x] Place words (town, bus stop, street) are the set; objects (umbrella, bakery, mailbox, bench) are in the set or props.
- [x] Seen verbs (followed, watched, marched, ran, sat, hid) have actions or are listed not_literal.
- [x] Feelings have faces.
- [x] Named people (Ames, Tobi? Dara) are in shots of their lines.
- [x] Silhouettes: pigtails, fedora, no hair red, tall white hat.
- [x] First frame: Nell leaves with a yellow umbrella.
- [x] Turn and payoff flagged peak with flash/shake/snap.
