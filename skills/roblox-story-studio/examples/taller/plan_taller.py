#!/usr/bin/env python3
"""Directed plan: "In This Town, Every Compliment You Give Makes You TALLER" (about 65 s).

Every shot says who, which camera, which frame, which face, which gesture and how the camera MOVES ("dolly"), and why (intent).
The engine adds nothing of its own. Cuts are placed on spoken words from the real voice timing (plan_timing.py).

  python3 plan_taller.py story.json voice/timing.json
"""
import json, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
from plan_timing import place

badge = lambda l, v: dict(thing="stat badge", label=l, value=v)


def S(cam, frame, subj, who, face, act=None, at=None, talk=None, has=None, sfx=None, dolly="hold", why=None, over=None):
    s = dict(on=0, camera=cam, frame=frame, subject=subj, who=who, face=face, dolly=dolly)
    if over: s["over"] = over
    if act: s["act"] = {k: [dict({"on": 0}, **a) if isinstance(a, dict) else dict(on=0, pose=a) for a in (v if isinstance(v, list) else [v])] for k, v in act.items()}
    if at is not None: s["at"] = at
    if talk is not None: s["talk"] = talk
    if has: s["has"] = has
    if sfx: s["sfx"] = sfx
    if why: s["why"] = why
    return s


ST, BK, SQ = "the street", "the bakery", "the square"
B = []
def beat(line, place, intent, see, how, shots, **kw): B.append(dict(line=line, place=place, intent=intent, see=see, how=how, shots=shots, **kw))

# ---------- 1. hook and rule ----------
beat("In this town, every compliment you give makes you one inch taller.", ST, "HOOK: the rule happens on a person in the first second", "The baker admires the mayor's hat, a heart pops up and a badge says +1 INCH", ["establish", "action", "reaction"], unseen=["give"],
     blocking={"baker": {"at": [1.5, 0]}, "mayor": {"at": [-1.9, 0.2]}},
     shots=[S("front", "medium", "baker", ["baker", "mayor"], {"baker": "happy", "mayor": "smirk"}, act={"baker": "adore_chin"}, has=[badge("HEIGHT", "+1 INCH")], dolly="push_slow", why="show the cause: a compliment"),
            S("low", "medium", "baker", ["baker"], {"baker": "shine"}, act={"baker": "tada"}, at=0.42, has=[dict(thing="heart")], sfx="pop", dolly="push", why="show the effect: he grows proud"),
            S("front", "face", "mayor", ["mayor"], {"mayor": "happy"}, act={"mayor": "hands_on_hips"}, at=0.78, has=[dict(thing="heart", gone=True)], dolly="hold", why="the receiver reacts")])
beat("Say nice hat? Up an inch. Say something true? Up a foot.", ST, "the size law: small compliment, small growth; true one, big growth", "The mayor tips his hat, then the baker throws his arms up and a badge says +1 FOOT", ["action", "result"], unseen=["throws"],
     shots=[S("front", "medium", "mayor", ["mayor"], {"mayor": "smirk"}, act={"mayor": "salute"}, why="small compliment"),
            S("front", "medium", "baker", ["baker"], {"baker": "grin"}, act={"baker": "arms_up"}, at=0.46, has=[badge("HEIGHT", "+1 FOOT")], sfx="ting", dolly="push", why="a true one is bigger"),
            S("two", "wide", "baker", ["baker", "mayor"], {"baker": "happy", "mayor": "grin"}, act={"baker": "hands_on_hips", "mayor": "arms_up"}, at=0.68, dolly="pull_slow", why="the two sizes side by side")])
beat("The baker is nine feet tall. He compliments every customer.", BK, "the town's giant: the result of habit", "The giant baker offers a cake from his tray while a small customer looks up", ["establish", "reaction", "action"],
     blocking={"baker": {"at": [1.9, 0]}, "me": {"at": [-1.9, 0.6]}, "juno": {"at": [-7, 1.5], "facing": "baker"}},
     shots=[S("two", "wide", "baker", ["baker", "me"], {"baker": "grin", "me": "oh"}, act={"baker": "give"}, has=[badge("BAKER", "9 FT"), dict(thing="cake", hold=True)], dolly="pull_slow", why="arrive: show the place and the size gap"),
            S("front", "medium", "me", ["me"], {"me": "stare"}, at=0.46, dolly="push_slow", why="the small hero looks up: plant him"),
            S("low", "medium", "baker", ["baker"], {"baker": "smile"}, act={"baker": "give"}, at=0.64, why="the giant is kind")])
# ---------- 2. the town copes, the hero's flaw ----------
beat("So everyone keeps quiet. Nobody wants to outgrow their own door.", SQ, "how the town copes: silence", "In the park everyone keeps quiet: the mayor thinks, Juno shrugs, the boy crosses his arms", ["establish", "action"], unseen=["door", "outgrow", "quiet", "keeps"],
     blocking={"me": {"at": [-1.5, 2], "facing": "camera"}, "juno": {"at": [-5, 1], "facing": "me"}, "mayor": {"at": [4, 1], "facing": "me"}, "baker": {"at": [7.5, -2], "facing": "me"}},
     shots=[S("wide", "wide", "me", ["me", "juno", "mayor"], {"me": "cool", "juno": "worried", "mayor": "worried"}, act={"me": "arms_crossed", "juno": "shrug", "mayor": "think"}, dolly="still", why="the whole town is silent"),
            S("front", "medium", "mayor", ["mayor"], {"mayor": "sad"}, act={"mayor": "think"}, at=0.56, dolly="push_slow", why="one face shows the fear")])
beat("And me? I'm the shortest kid in town.", SQ, "introduce the hero's problem", "The small boy stands beside the huge baker and slumps", ["whole", "action"],
     blocking={"me": {"at": [-1.5, 2.0], "facing": "camera"}, "baker": {"at": [1.3, 0], "facing": "camera"}},
     shots=[S("two", "wide", "me", ["me", "baker"], {"me": "smirk", "baker": "oh"}, act={"me": "hands_on_hips"}, dolly="hold", why="size comparison, both whole"),
            S("low", "medium", "me", ["me"], {"me": "sad"}, act={"me": "slump"}, at=0.55, dolly="push_slow", why="his feeling")])
beat("I never say nice things. Not once. Not even to my little sister.", SQ, "the flaw: he never compliments anyone", "The boy folds his arms and looks away, then shrugs sadly; Juno watches him", ["action", "reaction"], unseen=["says"],
     shots=[S("front", "medium", "me", ["me"], {"me": "cool"}, act={"me": "arms_crossed"}, dolly="hold", why="proud and stubborn"),
            S("front", "medium", "me", ["me"], {"me": "sad"}, act={"me": "shrug"}, at=0.42, dolly="push_slow", why="but he knows it is wrong"),
            S("front", "face", "juno", ["juno"], {"juno": "sad"}, act={"juno": "hug_self"}, at=0.78, dolly="push_slow", why="the cost: his sister")])
beat("Juno says she'll wait. She has been waiting for eight years.", SQ, "the heart: what he owes her", "Juno smiles patiently at him", ["reaction", "reaction"], unseen=["says", "waiting"], holds=2,
     shots=[S("front", "face", "juno", ["juno"], {"juno": "smile"}, act={"juno": "cute_lean"}, dolly="push_slow", why="warmth and patience: hold on her"),
            S("front", "medium", "me", ["me"], {"me": "shy"}, act={"me": "hug_self"}, at=0.62, dolly="push_slow", why="he feels it")])
# ---------- 3. the crisis and three tries ----------
beat("Then, on Saturday, the wind stole the mayor's golden crown.", SQ, "inciting incident", "The mayor holds his crown, then it is gone and he clutches his head", ["action", "reaction"], unseen=["wind", "stole", "Saturday"],
     shots=[S("front", "medium", "mayor", ["mayor"], {"mayor": "happy"}, act={"mayor": "hands_on_hips"}, has=[dict(thing="crown", hold=True)], dolly="hold", why="plant: the crown, proud"),
            S("front", "medium", "mayor", ["mayor"], {"mayor": "scream"}, act={"mayor": "hands_on_head"}, at=0.58, has=[dict(thing="crown", gone=True)], sfx="pop", dolly="push_fast", why="it is gone")])
beat("It landed on the statue, forty feet up.", SQ, "the problem: too high", "Everyone looks up at the statue and gasps", ["whole", "action"], unseen=["landed", "statue", "feet"],
     shots=[S("wide", "wide", "me", ["me", "juno", "mayor"], {"me": "stare", "juno": "worried", "mayor": "worried"}, act={"me": "shock", "juno": "arms_up"}, dolly="pull", why="reveal the height: the whole town looks up"),
            S("low", "medium", "me", ["me"], {"me": "stare"}, act={"me": "think"}, at=0.62, dolly="push_slow", why="the hero starts to think")])
beat("The mayor jumped. The baker reached.", SQ, "try one and two: both fail", "The mayor jumps and misses; the baker stretches up and cannot reach", ["action", "result"], unseen=["jumped", "reached"],
     shots=[S("wide", "wide", "mayor", ["mayor"], {"mayor": "sweat"}, act={"mayor": {"seq": "jump"}}, sfx="drop", dolly="still", why="try one"),
            S("front", "medium", "baker", ["baker"], {"baker": "worried"}, act={"baker": "arms_up"}, at=0.56, dolly="push_slow", why="try two: even the giant is short")])
beat("The whole town jumped together. Nothing.", SQ, "try three: comic escalation, still fails", "Everyone jumps together; nothing happens; the mayor facepalms", ["whole", "reaction"], unseen=["jumped", "together"],
     shots=[S("wide", "wide", "me", ["me", "juno", "mayor"], {"me": "grin", "juno": "grin", "mayor": "determined"}, act={"me": {"seq": "jump"}, "juno": {"seq": "jump"}, "mayor": {"seq": "jump"}}, dolly="still", why="the whole town together"),
            S("front", "medium", "mayor", ["mayor"], {"mayor": "sad"}, act={"mayor": "facepalm"}, at=0.52, dolly="push_slow", why="nothing worked")])
# ---------- 4. the turn: the flaw becomes the tool ----------
beat("Then Juno took my hand. Say something true, she whispered.", SQ, "the turn: Juno asks him to try", "Juno takes his hand and whispers to him", ["action", "action"], unseen=["took", "whispered"], holds=3,
     blocking={"me": {"at": [-1.8, 1.5], "facing": "juno"}, "juno": {"at": [1.8, 1.5], "facing": "me"}},
     shots=[S("profile-left", "medium", "juno", ["juno", "me"], {"juno": "smile", "me": "shy"}, act={"juno": "give"}, dolly="push_slow", why="side-on, both faces readable: she reaches out, the emotional turn"),
            S("front", "medium", "juno", ["juno"], {"juno": "love"}, act={"juno": "cute_lean"}, at=0.46, talk="juno", dolly="push_slow", why="the whisper, hold on her face")])
beat("I took a breath. My first nice thing ever. Juno, you're the bravest sister in the world. And I meant it.", SQ, "the true line: his first compliment, honest", "The boy takes a breath, then speaks warmly to Juno with his hand on his heart", ["reaction", "action", "action"], unseen=["took", "breath", "meant"],
     shots=[S("profile-right", "medium", "me", ["me", "juno"], {"me": "worried", "juno": "smile"}, act={"me": "think"}, dolly="push_slow", why="side-on: he gathers courage while she waits"),
            S("front", "face", "me", ["me"], {"me": "love"}, act={"me": "hug_self"}, at=0.34, talk="me", has=[dict(thing="heart")], sfx="pop", dolly="push", why="the first true compliment: the emotional peak"),
            S("front", "medium", "juno", ["juno"], {"juno": "shine"}, act={"juno": "adore_chin"}, at=0.78, has=[dict(thing="heart", gone=True)], dolly="push_slow", why="she receives it")])
# ---------- 5. the giant, the answer ----------
beat("I shot up like a rocket and grabbed the crown.", SQ, "payoff: the flaw's opposite becomes the tool", "The boy shoots high into the air with arms up and grabs the golden crown; a badge says +9 FT", ["action", "result"],
     shots=[S("front", "face", "me", ["me"], {"me": "worried"}, act={"me": "shock"}, dolly="push_fast", why="the moment before"),
            S("front", "medium", "me", ["me"], {"me": "grin"}, act={"me": {"seq": "rocket"}}, at=0.30, has=[dict(thing="crown", hold=True, owner="me"), badge("HEIGHT", "+9 FT")], sfx="whoosh", dolly="rise", why="the rocket")])
beat("Then Juno said, you're the best brother in town. And she shot up too.", SQ, "the answer: she pays it back and also grows", "Juno happily praises him, then shoots up too", ["action", "result"], unseen=["said"],
     blocking={"me": {"at": [-1.8, 1.5], "facing": "camera"}, "juno": {"at": [1.8, 1.5], "facing": "camera"}},
     shots=[S("low", "wide", "juno", ["juno", "me"], {"juno": "love", "me": "shy"}, act={"juno": "arms_up"}, talk="juno", dolly="push_slow", why="her compliment, with him beside her"),
            S("front", "medium", "juno", ["juno"], {"juno": "happy"}, act={"juno": {"seq": "rocket"}}, at=0.62, sfx="whoosh", dolly="rise", why="the second giant")])
# ---------- 6. callback and follow-up hook ----------
beat("Now the town says one true thing a day.", BK, "the new normal", "At the bakery the kids whisper kind words and a small heart floats up", ["establish", "action"],
     blocking={"me": {"at": [-1.7, 1.5], "facing": "camera"}, "juno": {"at": [1.6, 1.5], "facing": "camera"}},
     shots=[S("wide", "wide", "me", ["me", "juno"], {"me": "grin", "juno": "shy"}, act={"juno": "cute_lean"}, dolly="pull_slow", why="a calmer, happier town"),
            S("front", "medium", "juno", ["juno"], {"juno": "love"}, act={"juno": "hug_self"}, at=0.55, has=[dict(thing="heart")], sfx="pop", dolly="push_slow", why="a small kind word")])
beat("And the baker? He still hits his head on every door.", BK, "callback gag", "The giant baker staggers back, dizzy, then shrugs with a grin", ["action", "result"], unseen=["door", "hits"],
     shots=[S("wide", "wide", "baker", ["baker"], {"baker": "smile"}, has=[dict(thing="heart", gone=True)], dolly="still", why="set up the door gag"),
            S("front", "medium", "baker", ["baker"], {"baker": "dizzy"}, act={"baker": {"seq": "knocked_back"}}, at=0.46, sfx="hit", dolly="still", why="the gag lands: a hard cut, no move"),
            S("front", "medium", "baker", ["baker"], {"baker": "grin"}, act={"baker": "shrug"}, at=0.80, dolly="hold", why="he takes it well")])
beat("But the mayor wants his crown back, and he's not smiling. Comment part two.", SQ, "FOLLOW-UP HOOK: an unanswered question", "The mayor glares and points at the camera", ["establish", "action"], unseen=["comment", "smiling", "wants"],
     blocking={"me": {"at": [-1.5, 2], "facing": "camera"}, "mayor": {"at": [3, 1], "facing": "me"}},
     shots=[S("wide", "wide", "mayor", ["mayor", "me"], {"mayor": "angry", "me": "worried"}, act={"mayor": "point_accuse"}, dolly="push_slow", why="arrive: the mayor confronts him"),
            S("front", "medium", "me", ["me"], {"me": "worried"}, act={"me": "hug_self"}, at=0.60, has=[dict(thing="crown", hold=True, owner="me")], dolly="push_slow", why="the cliffhanger: he still holds the crown")])

story = dict(
    title="In This Town, Every Compliment You Give Makes You TALLER", format="vertical", fps=30, kind="town", genre="heartfelt", directed=True, narrator="me",
    premise="Every compliment you give makes you taller; the narrator never gives one, so he is the shortest. His first true one is the biggest, and it is for his sister.",
    device="stat badge", captions=False, caption=dict(words=2, keyColors=["#ffd21f", "#3fd04b", "#ff5fb0", "#39a7ff"], keyCase="lower", y=0.7),
    keys=["compliment", "inch", "foot", "nine", "forty", "true", "sister", "rocket", "crown"], music="score",
    sound=dict(mood="warm", bed="nature", stop=13, music=-11), voice=dict(provider="free"),
    design=dict(flaw=["nice"], tool="his first true compliment, to his sister, is the biggest", reframe="never complimenting kept him small; one honest compliment makes him tall and gives his sister the same"),
    taste=dict(theme="sunny", look=dict(saturation=1.35, contrast=1.12, warmth=0.2, brightness=1.0, bloom=1.2, bounce=1.3, sun=1.2, ambient=1.6, blur=1.6), camera=dict(shake=0, push=0, low=0)),
    cast=[dict(name="me", why="the shortest kid in town, never flatters", personality="shy", outfit="2m4pqtf8fr", hair="11268431947", look=dict(scale=0.7)),
          dict(name="baker", why="the nine-foot baker everyone loves", personality="kind", outfit="bk6hbfjth5", look=dict(scale=1.25)),
          dict(name="juno", why="his little sister, patient and brave", personality="cheerful", outfit="5f3276g7xc", hair="8273742858", look=dict(scale=0.8)),
          dict(name="mayor", why="the mayor who compliments everyone and loves his crown", personality="smug", outfit="kx89xp9gtb", hair="15828334167", look=dict(scale=1.1))],
    places=[dict(name=ST, lines=[1, 2], build="world:market", theme="sunny"),
            dict(name=BK, lines=[3, 15, 16], build="city:store", theme="sunny"),
            dict(name=SQ, lines=[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 17], build="world:park", theme="sunny")],
    sequences=dict(rocket=[dict(t=0, drop=1.3, pose=dict(armL=[150, 20], armR=[150, 20]), ease="quick"), dict(t=0.35, rise=11, drop=0, pose=dict(armL=[172, 12], armR=[172, 12]), ease="snap"),
                            dict(t=1.5, rise=11), dict(t=2.3, rise=0, ease="smooth")]),
    beats=B)

if __name__ == "__main__":
    out, timing = sys.argv[1], sys.argv[2]
    log = place(story, json.load(open(timing)))
    json.dump(story, open(out, "w"), indent=1)
    print("\n".join(log))
