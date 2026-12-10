# Story card: The New Librarian

## Premise
- Hook sentence (<= 20 words): In this town, you may whisper in the library, but never to the new librarian. (15 words)
- The rule, in one sentence a child can repeat: Whisper into books, never to Ms. Wren.
- The twist and the two clues: Ms. Wren forgets nothing she hears, and in her old town everyone told her everything, so this town gave her one place where nobody tells her anything (rule is a gift). Clue 1 (b1): her lips move along with a whisper nobody said to her. Clue 2 (b5): she answers Juno with someone else's secret, word for word, eyes shut.
- What the viewer wrongly believes until the turn: that Ms. Wren is cold or scary, or that the rule is a punishment.
- Last line (new fact, echoes a hook word): The library keeps my whisper on shelf nine now. Ms. Wren stamps it and never asks. (echoes "library", "whisper"; new fact: her whisper lives in a book)
- Mood arc: interior (dim, slightly eerie) b0 to b6, `interior_day` (window light) on the turn b7, held through payoff and button.
- Original? The obvious version is a ghost or a secret-keeping-witch librarian that punishes whisperers; this one changes the reason: the rule protects the librarian's memory.

## Cast
| id | name | role and want | height_m | build | top | pants | hair | wear | why this costume | silhouette cue |
|---|---|---|---|---|---|---|---|---|---|---|
| hero | Juno | new kid, cannot keep a secret, wants to tell Ms. Wren hers | 1.3 | girl | hoodie #e8451e | jeans dark | brown ponytail | backpack | most saturated colour in a brown room; backpack says new kid | orange + ponytail + backpack |
| wren | Wren | new librarian, remembers every word she hears, wants quiet | 1.72 | woman | sweater #3b3f6e (indigo, argyle) | dark skirt | dark bun | glasses, badge | dark plain formal layer says librarian, cool colour against warm wood | bun + glasses |
| ortiz | Mr. Ortiz | old regular who knows why | 1.62 | old | vest #c9a227 | plain olive | none | fedora, moustache | hat + moustache says old-timer; mustard is warm and kind | red fedora |
| dev | Dev | boy who whispers into books, stops Juno | 1.35 | boy | tee #2aa3a0 | shorts | spiky black | beanie | teal is far from Juno's orange | spiky hair + headband look |
| kid1..5 | extras | the town in the library | 1.0-1.3 | boy/girl | purple, green, pink, cream, grey (set by hand) | mixed | mixed | none | distinct tops so C5 wardrobe passes | |

## Places
| world id | set | mood | what is in it | why this place |
|---|---|---|---|---|
| lib | bakery_in (stand-in for a library: no library set exists) | interior, then interior_day on b7 | counter (checkout desk), shelves, tables, window | closest interior with a counter and wall shelves; `home_in` has one bookshelf but no counter, `classroom` reads as a school |

## Beats
| # | job | line | world and mark | who, where, facing | feeling and body | background | shots (size / angle / move / reason) |
|---|---|---|---|---|---|---|---|
| 0 | hook | In this town, you may whisper in the library, but never to the new librarian. | lib, counter_back | Wren behind counter facing camera, hand up (stop); Dev at [-1.6,1.9] whispering into a book | Wren worried, hand stop, gulp; Dev sly then smile | shelves | full Wren (frame 1: hand up) / medium Dev on "whisper" (allowed whisper) / face Wren snap on "librarian" |
| 1 | rule | Kids whisper into books and shelve them. Behind the counter, Ms. Wren's lips move along. | lib | Dev walks off to a table; Wren neutral, tilts head, lips move | Wren sad; lips = clue 1 | counter, tables | medium Dev / profile Dev walking / full Wren behind counter / face Wren on "lips" |
| 2 | want | I was new too, and I could not keep a secret. I walked up to her counter with mine. | lib, counter_front | Juno from [0.9,3.4] to the counter | worried, hand on mouth | tables, door post | medium Juno profile / profile walk / full back on arrival |
| 3 | crisis | By Friday my secret was swelling in my cheeks. I had to tell someone or pop. | lib, counter_front | Juno turned to camera | embarrassed, hand on cheek, gulp, scared, tremble | counter | full profile (turn) / face on "swelling" / full / face snap on "pop" |
| 4 | try | I leaned over the counter and opened my mouth. A boy tapped my arm and shook his head. | lib | Juno faces Wren, leans; Dev walks up, taps, shakes head | Juno determined then surprised; Dev worried | counter | Wren full (watches) / Juno full from the librarian side / Dev profile / Dev face |
| 5 | try | Next I whispered her name. She answered with someone else's secret, word for word, eyes shut. | lib | Juno at counter; Wren eyes shut, lips moving | Wren sleepy (eyes shut), hand on chest; Juno scared, turns away | counter | Juno full pull / face Wren / face Juno creeped out |
| 6 | try | Last, I whispered across the room as loudly as a whisper goes. Every head turned, and Mr. Ortiz held out a book. | lib | Juno walks to [-1.5,3.2]; 5 kids around [1,2.6] turn; Ortiz at [3.1,1.5] | Juno determined, hop, embarrassed, flinch; Ortiz smile, arm out | tables | full follow / face / wide crowd / full Ortiz |
| 7 | turn (peak) | Mr. Ortiz said it softly. Ms. Wren forgets nothing she hears, and in her old town everyone told her everything. | lib, newWorld interior_day | Ortiz speaks; Wren listens | Wren sad, worried, hand on chest, gulp | window light | full Ortiz / punch Wren (flash+shake) / full Wren / face Wren |
| 8 | payoff (peak) | Ms. Wren closed her eyes. All around her, the whispers went into books, and none were hers to keep. | lib | everyone faces the lens, hand at mouth; Wren behind counter | Wren sleepy then smile, looks up; others whisper into hands | whole room | face Wren / wide room (rise) / face Wren hold |
| 9 | button | The library keeps my whisper on shelf nine now. Ms. Wren stamps it and never asks. | lib | Juno walks to the counter with her book; Wren stamps | Juno smile; Wren smile, arm out, nod; fade | | full Juno from behind / face Wren hold (loop on the hook frame, hand now down) |

## Checks before the DSL
- [x] Place words match the set (`library` is not in places.json, so C5 does not check it; `counter` is the checkout desk).
- [x] Visible verbs have actions; figures of speech in `ir.not_literal` (swelling, pop, shelve, keeps, town).
- [x] Feeling words have faces.
- [x] Named people (Ms. Wren, Mr. Ortiz) are in shots of their lines.
- [x] Cast told apart by silhouette and top colour.
- [x] First frame shows the strange thing (librarian's hand up).
- [x] Turn and payoff are peaks with flash, shake and snap.
