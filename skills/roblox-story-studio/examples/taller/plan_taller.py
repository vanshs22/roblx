#!/usr/bin/env python3
"""Directed plan for "In This Town, Every Compliment You Give Makes You TALLER".
Every shot says who, which camera, which frame, which face, which gesture. The engine adds nothing of its own (directed mode).
  python3 plan_taller.py story.json voice/timing.json     (writes story.json; shot words are placed from the real voice timing)
"""
import json, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
from plan_timing import place

RED = "#e63946"
badge = lambda l, v: dict(thing="stat badge", label=l, value=v)


def S(cam, frame, subj, who, face, act=None, at=None, talk=None, has=None, sfx=None, move=None):
    s = dict(on=0, camera=cam, frame=frame, subject=subj, who=who, face=face)
    if act: s["act"] = {k: [dict({"on": 0}, **a) if isinstance(a, dict) else dict(on=0, pose=a) for a in (v if isinstance(v, list) else [v])] for k, v in act.items()}
    if at is not None: s["at"] = at
    if talk is not None: s["talk"] = talk
    if has: s["has"] = has
    if sfx: s["sfx"] = sfx
    if move: s["move"] = move
    return s


STREET, BAKERY, SQUARE = "the street", "the bakery", "the square"
beats = [
 dict(line="In this town, every compliment you give makes you one inch taller.", place=STREET, how=["establish", "action", "reaction"], unseen=["give"],
      see="The baker admires the mayor's hat and a heart pops up; a badge says +1 INCH; the mayor stands proud",
      blocking={"baker": {"at": [1.5, 0], "facing": "camera"}, "mayor": {"at": [-1.7, 1], "facing": "baker"}},
      shots=[S("two", "medium", "baker", ["baker", "mayor"], {"baker": "love", "mayor": "smirk"}, act={"baker": "adore_chin"}, has=[badge("HEIGHT", "+1 INCH")]),
             S("low", "medium", "baker", ["baker"], {"baker": "shine"}, act={"baker": "tada"}, at=0.40, has=[dict(thing="heart")], sfx="pop"),
             S("front", "face", "mayor", ["mayor"], {"mayor": "happy"}, act={"mayor": "hands_on_hips"}, at=0.72, has=[dict(thing="heart", gone=True)])]),
 dict(line="Say nice hat? Up an inch. Say something true? Up a foot.", place=STREET, how=["action", "result", "whole"], unseen=["throws"],
      see="The mayor tips his hat, then the baker throws his arms up and a badge says +1 FOOT; both cheer",
      shots=[S("front", "medium", "mayor", ["mayor"], {"mayor": "smirk"}, act={"mayor": "salute"}),
             S("front", "medium", "baker", ["baker"], {"baker": "grin"}, act={"baker": "arms_up"}, at=0.34, has=[badge("HEIGHT", "+1 FOOT")], sfx="ting"),
             S("two", "wide", "baker", ["baker", "mayor"], {"baker": "happy", "mayor": "grin"}, act={"baker": "hands_on_hips", "mayor": "arms_up"}, at=0.60),
             S("front", "face", "mayor", ["mayor"], {"mayor": "wink"}, at=0.82)]),
 dict(line="The baker is nine feet tall. He compliments every customer.", place=BAKERY, how=["establish", "reaction", "action"],
      see="The giant baker offers a cake from his tray while a small customer looks up at him",
      blocking={"baker": {"at": [3, -1], "facing": "me"}, "me": {"at": [-2.5, 2.5], "facing": "baker"}, "juno": {"at": [-7, 1.5], "facing": "baker"}},
      shots=[S("wide", "wide", "baker", ["baker", "me"], {"baker": "grin", "me": "oh"}, act={"baker": "give"}, has=[badge("BAKER", "9 FT"), dict(thing="cake", hold=True)]),
             S("front", "medium", "me", ["me"], {"me": "oh"}, at=0.42),
             S("low", "medium", "baker", ["baker"], {"baker": "smile"}, act={"baker": "give"}, at=0.72)]),
 dict(line="So nobody says nice things before noon.", place=SQUARE, how=["establish", "action"],
      see="In the park everyone keeps quiet: the mayor thinks, Juno shrugs, the boy crosses his arms",
      blocking={"me": {"at": [-1, 2], "facing": "camera"}, "juno": {"at": [-6, 0], "facing": "me"}, "mayor": {"at": [5, 1], "facing": "me"}, "baker": {"at": [9, -3], "facing": "me"}},
      shots=[S("wide", "wide", "me", ["me", "juno", "mayor"], {"me": "cool", "juno": "worried", "mayor": "worried"}, act={"me": "arms_crossed", "juno": "shrug", "mayor": "think"}),
             S("front", "medium", "me", ["me"], {"me": "bored"}, act={"me": "arms_crossed"}, at=0.55)]),
 dict(line="And me? I'm the shortest kid in town.", place=SQUARE, how=["whole", "action"],
      see="The small boy stands next to the huge baker and slumps",
      blocking={"me": {"at": [-1.5, 2.0], "facing": "camera"}, "baker": {"at": [1.3, 0], "facing": "camera"}},
      shots=[S("two", "wide", "me", ["me", "baker"], {"me": "smirk", "baker": "oh"}, act={"me": "hands_on_hips"}),
             S("low", "medium", "me", ["me"], {"me": "sad"}, act={"me": "slump"}, at=0.55)]),
 dict(line="I never say nice things. Not once.", place=SQUARE, how=["action"],
      see="The boy crosses his arms and looks away, then shrugs sadly",
      shots=[S("front", "medium", "me", ["me"], {"me": "cool"}, act={"me": "arms_crossed"}),
             S("front", "face", "me", ["me"], {"me": "sad"}, act={"me": "shrug"}, at=0.55)]),
 dict(line="Then the wind stole the mayor's crown. It landed on the statue, forty feet up.", place=SQUARE, how=["action", "reaction", "whole"], unseen=["wind", "statue", "feet", "landed", "stole"],
      see="The mayor holds his crown, then it is gone and he clutches his head; everyone gasps",
      shots=[S("front", "medium", "mayor", ["mayor"], {"mayor": "happy"}, act={"mayor": "hands_on_hips"}, has=[dict(thing="crown", hold=True)]),
             S("front", "medium", "mayor", ["mayor"], {"mayor": "scream"}, act={"mayor": "hands_on_head"}, at=0.30, has=[dict(thing="crown", gone=True)], sfx="pop"),
             S("wide", "wide", "me", ["me", "juno", "mayor"], {"me": "oh", "juno": "scared", "mayor": "scream"}, act={"me": "shock", "juno": "arms_up", "mayor": {"on": "landed", "face": "worried"}}, at=0.62),
             S("low", "medium", "me", ["me"], {"me": "stare"}, act={"me": "think"}, at=0.85)]),
 dict(line="The ladder was twenty feet. Nobody could reach.", place=SQUARE, how=["action", "result"], unseen=["ladder", "feet"],
      see="The mayor jumps and misses, then the baker stretches up and cannot reach",
      shots=[S("wide", "wide", "mayor", ["mayor"], {"mayor": "sweat"}, act={"mayor": {"seq": "jump"}}, sfx="drop"),
             S("front", "medium", "baker", ["baker"], {"baker": "worried"}, act={"baker": "arms_up"}, at=0.40),
             S("front", "face", "mayor", ["mayor"], {"mayor": "sad"}, act={"mayor": "facepalm"}, at=0.70)]),
 dict(line="Then Juno said, you never say nice things,", place=SQUARE, how=["action", "action"], unseen=["said", "points"],
      see="Juno speaks warmly to the boy and points at him",
      shots=[S("low", "medium", "juno", ["juno"], {"juno": "smile"}, act={"juno": "cute_lean"}, talk="juno"),
             S("front", "medium", "me", ["me"], {"me": "shy"}, act={"me": "hug_self"}, at=0.60)]),
 dict(line="so your first true one will be huge.", place=SQUARE, how=["action", "reaction"], unseen=["smiles"],
      see="Juno smiles and the boy looks up amazed",
      shots=[S("front", "face", "juno", ["juno"], {"juno": "love"}, act={"juno": "adore_chin"}, talk="juno"),
             S("low", "medium", "me", ["me"], {"me": "oh"}, act={"me": "think"}, at=0.55)]),
 dict(line="I told the baker, your bread is the best in town. And I meant it.", place=SQUARE, how=["action", "reaction", "action"],
      see="The boy honestly praises the baker, who glows; the boy hugs himself and a heart pops up",
      shots=[S("front", "medium", "me", ["me"], {"me": "happy"}, act={"me": "give"}, talk="me"),
             S("front", "medium", "baker", ["baker"], {"baker": "shine"}, act={"baker": "adore_chin"}, at=0.45),
             S("front", "face", "me", ["me"], {"me": "love"}, act={"me": "hug_self"}, at=0.72, has=[dict(thing="heart")], sfx="pop")]),
 dict(line="Then I shot up like a rocket and grabbed the crown.", place=SQUARE, how=["action", "result"],
      see="The boy shoots high into the air with arms up, grabs the golden crown; a badge says +9 FT; the crowd cheers",
      shots=[S("front", "medium", "me", ["me"], {"me": "shock"}, act={"me": "shock"}, has=[dict(thing="heart", gone=True)]),
             S("front", "medium", "me", ["me"], {"me": "grin"}, act={"me": {"seq": "rocket"}}, at=0.30, has=[dict(thing="crown", hold=True, owner="me"), badge("HEIGHT", "+9 FT")], sfx="whoosh")]),
 dict(line="Now the town says one true thing a day.", place=BAKERY, how=["establish", "action"],
      see="At the bakery the kids whisper kind words and a small heart floats up",
      blocking={"me": {"at": [-2.2, 1.5], "facing": "camera"}, "juno": {"at": [2.0, 1.5], "facing": "camera"}},
      shots=[S("wide", "wide", "me", ["me", "juno"], {"me": "grin", "juno": "shy"}, act={"juno": "cute_lean"}, has=[dict(thing="heart", gone=True)]),
             S("front", "medium", "juno", ["juno"], {"juno": "love"}, act={"juno": "hug_self"}, at=0.55, has=[dict(thing="heart")], sfx="pop")]),
 dict(line="And the baker? He still hits his head on every door.", place=BAKERY, how=["action", "result"], unseen=["door", "walks"],
      see="The giant baker staggers back, dizzy, then shrugs with a grin",
      shots=[S("wide", "wide", "baker", ["baker"], {"baker": "smile"}),
             S("front", "medium", "baker", ["baker"], {"baker": "dizzy"}, act={"baker": {"seq": "knocked_back"}}, at=0.50, sfx="hit"),
             S("front", "medium", "baker", ["baker"], {"baker": "grin"}, act={"baker": "shrug"}, at=0.80)]),
]

story = dict(
    title="In This Town, Every Compliment You Give Makes You TALLER", format="vertical", fps=30, kind="town", genre="comedy", directed=True, narrator="me",
    premise="Every compliment you give makes you taller; the narrator never gives one, so he is the shortest, and his first true one is the biggest",
    device="stat badge", captions=False, caption=dict(words=2, keyColors=["#ffd21f", "#3fd04b", "#ff5fb0", "#39a7ff"], keyCase="lower", y=0.66),
    keys=["compliment", "inch", "foot", "nine", "noon", "forty", "true", "rocket", "crown"], music="score",
    sound=dict(mood="playful", bed="city", stop=11, music=-11), voice=dict(provider="free"),
    design=dict(flaw=["nice"], tool="his first true compliment is the biggest", reframe="never complimenting kept him small; one honest compliment makes him tall"),
    taste=dict(theme="sunny", look=dict(saturation=1.4, contrast=1.12, warmth=0.35, brightness=1.05, bloom=1.4, bounce=1.3, sun=1.2), camera=dict(shake=0, push=0.7, low=0)),
    cast=[dict(name="me", why="the shortest kid in town, never flatters", personality="shy", acting=dict(style="normal"),
               look=dict(skin="#f5d0a9", scale=0.62, top=dict(kind="hoodie", color=RED), pants=dict(kind="jeans"), hair=dict(style="swept", color="#2a1d17"), wear=[])),
          dict(name="baker", why="the nine-foot baker everyone loves", personality="kind", acting=dict(style="tough"),
               look=dict(skin="#f2c9a1", body="chubby", scale=1.2, top=dict(kind="chef", color="#f6f6f6", tie="#d8322c"), pants=dict(kind="stripe", color="#22242c"), hair=dict(style="none"), wear=["chefhat", "moustache"])),
          dict(name="juno", why="the narrator's little sister", personality="cheerful", acting=dict(style="bouncy"),
               look=dict(skin="#f5d0a9", scale=0.8, top=dict(kind="tee", color="#ff5fb0"), pants=dict(kind="skirt", color="#7d5bd6"), hair=dict(style="long", color="#6b4226"))),
          dict(name="mayor", why="the mayor who compliments everyone", personality="smug", acting=dict(style="proper"),
               look=dict(skin="#efc49c", scale=1.1, top=dict(kind="suit", color="#1f2a44", tie="#f2c230"), pants=dict(kind="plain", color="#1f2a44"), hair=dict(style="slick", color="#9a9aa0"), wear=["tophat"]))],
    places=[dict(name=STREET, lines=[1, 2], build="world:market", theme="sunny"),
            dict(name=BAKERY, lines=[3, 13, 14], build="city:store", theme="sunny"),
            dict(name=SQUARE, lines=list(range(4, 13)), build="world:park", theme="sunny")],
    sequences=dict(rocket=[dict(t=0, drop=1.3, pose=dict(armL=[150, 20], armR=[150, 20]), ease="quick"), dict(t=0.35, rise=11, drop=0, pose=dict(armL=[172, 12], armR=[172, 12]), ease="snap"),
                            dict(t=1.5, rise=11), dict(t=2.3, rise=0, ease="smooth")]),
    beats=beats)

if __name__ == "__main__":
    out, timing = sys.argv[1], sys.argv[2]
    log = place(story, json.load(open(timing)))
    json.dump(story, open(out, "w"), indent=1)
    print("\n".join(log))
