#!/usr/bin/env python3
"""Studio gates, run before voice and before render. Pure stdlib.

  studio_check.py script <script.txt | story.json> [--profile comedy|town_short|town_long]
  studio_check.py plan   <story.json>              [--profile ...] [--seconds N]

Prints one line per finding: `FAIL ...`, `WARN ...`, `ok ...`. Exit code 1 when any FAIL.
`script` also refuses any 5-word run that matches the reference videos (hashed in data/ref_ngrams.json).
"""
import argparse, hashlib, json, os, re, statistics, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")
P = json.load(open(os.path.join(DATA, "profiles.json")))
LIM = P["limits"]
out = []


def say(level, msg):
    out.append(level)
    print(f"{level:4} {msg}")


def words(s):
    return re.findall(r"[a-z0-9$']+", s.lower().replace("’", "'"))


def sentences(text):
    parts = re.split(r"(?<=[.!?…])\s+|\n+", text.strip())
    return [p.strip() for p in parts if re.search(r"[A-Za-z0-9]", p)]


def load_lines(path):
    if path.endswith(".json"):
        d = json.load(open(path))
        return [b["line"] for b in d.get("beats", [])], d
    return open(path, encoding="utf-8").read().split("\n"), {}


def pick_profile(args_profile, seconds, kind):
    if args_profile:
        return args_profile
    if kind == "comedy":
        return "comedy"
    return "town_short" if seconds <= 45 else "town_long"


def h(gram):
    return hashlib.sha1(" ".join(gram).encode()).hexdigest()[:12]


def cmd_script(a):
    lines, story = load_lines(a.file)
    text = "\n".join(lines)
    sents = sentences(text)
    w = words(text)
    kind = story.get("kind")
    prof_name = a.profile or ("comedy" if kind == "comedy" else None)
    # provisional duration from the middle of each profile's wpm to choose the profile
    seconds = len(w) / (225 / 60) if not prof_name else len(w) / (sum(P[prof_name]["wpm"]) / 2 / 60)
    prof_name = pick_profile(a.profile, seconds, kind)
    prof = P[prof_name]
    est = len(w) / (sum(prof["wpm"]) / 2 / 60)
    print(f"profile {prof_name}: {len(w)} words, {len(sents)} sentences, about {est:.0f} s at {sum(prof['wpm'])//2} wpm")
    if not (prof["seconds"][0] <= est <= prof["seconds"][1]):
        say("WARN", f"length {est:.0f} s is outside the {prof_name} range {prof['seconds']}")
    lens = [len(words(s)) for s in sents]
    med = statistics.median(lens)
    if not (prof["median_sentence"][0] <= med <= prof["median_sentence"][1]):
        say("WARN", f"median sentence is {med} words; {prof_name} runs {prof['median_sentence']}")
    short = sum(l <= 4 for l in lens) / len(lens)
    lo, hi = LIM["short_sentence_share"]
    if not lo <= short <= hi:
        say("WARN", f"{short:.0%} of sentences are 4 words or fewer; the references sit at {lo:.0%} to {hi:.0%}")
    if lens[0] > LIM["first_sentence_words_max"]:
        say("FAIL", f"first sentence is {lens[0]} words; the premise must land in one breath (max {LIM['first_sentence_words_max']})")
    else:
        say("ok", f"first sentence {lens[0]} words")
    if lens[-1] > LIM["last_sentence_words_max"]:
        say("FAIL", f"last sentence is {lens[-1]} words; end on a short callback or twist (max {LIM['last_sentence_words_max']})")
    if not re.match(r"\s*(in this (town|world)|my |our |every |if |nobody|no one|everyone)", sents[0].lower()) and kind != "own":
        say("WARN", "first sentence does not open on the rule or the premise (In this town..., My brother..., Every...)")
    low = text.lower()
    for ph in P["banned_phrases"]:
        if ph in low:
            say("FAIL", f"banned phrase: '{ph}'")
    for b in P["banned_brands"]:
        if re.search(rf"\b{re.escape(b)}\b", low):
            say("FAIL", f"brand or platform named: '{b}' (never in titles, lines or signs)")
    starts = [words(s)[0] for s in sents if words(s)]
    for i in range(1, len(starts)):
        if starts[i] == starts[i - 1] and starts[i] not in ("in", "and"):
            say("WARN", f"sentences {i} and {i+1} both start with '{starts[i]}'")
    digits = len(re.findall(r"\d", text))
    if prof_name != "comedy" and est > 45 and digits < 3:
        say("WARN", "fewer than 3 digits: long town stories carry numbers (sizes, counts, years) that return at the end")
    # copy guard against the reference videos
    n = LIM["copy_ngram"]
    ref = set(json.load(open(os.path.join(DATA, "ref_ngrams.json")))["hashes"])
    hits = sorted({" ".join(w[i:i + n]) for i in range(len(w) - n + 1) if h(w[i:i + n]) in ref})
    house = {"in this town every", "in this world on", "like and subscribe or"}
    hits = [x for x in hits if not any(x.startswith(hh) for hh in house)]
    if hits:
        say("FAIL", f"{len(hits)} five-word run(s) copied from a reference video, e.g. '{hits[0]}'. Rewrite them.")
    else:
        say("ok", "no five-word run matches the reference videos")
    return 1 if "FAIL" in out else 0


def cmd_plan(a):
    story = json.load(open(a.file))
    beats = story.get("beats", [])
    shots = [(i, s) for i, b in enumerate(beats) for s in b.get("shots", [])]
    if not shots:
        say("FAIL", "no shots in story.json beats: plan every line first (playbook.md)")
        return 1
    secs = a.seconds or sum(b.get("seconds", 0) for b in beats)
    if not secs:
        wpm = 295 if story.get("kind") == "comedy" else 225
        secs = len(words(" ".join(b["line"] for b in beats))) / (wpm / 60)
    prof_name = pick_profile(a.profile, secs, story.get("kind"))
    prof = P[prof_name]
    per10 = len(shots) / secs * 10
    mean = secs / len(shots)
    print(f"profile {prof_name}: {len(shots)} shots in ~{secs:.0f} s = {per10:.1f} shots per 10 s, mean {mean:.2f} s")
    lo, hi = prof["shots_per_10s"]
    if per10 < lo:
        say("FAIL", f"{per10:.1f} shots per 10 s is below {lo}: add cuts (one per clause, each a visible action)")
    elif per10 > hi * 1.15:
        say("WARN", f"{per10:.1f} shots per 10 s is above {hi}: some shots will be too short to read")
    else:
        say("ok", f"cut rate {per10:.1f} per 10 s")
    frames = [s.get("frame", "medium") for _, s in shots]
    ups = frames.count("face") / len(frames)
    if ups > LIM["close_up_share_max"]:
        say("FAIL", f"{ups:.0%} close-ups; keep them for shock, fear, defeat (max {LIM['close_up_share_max']:.0%})")
    if frames[0] not in ("wide", "medium"):
        say("FAIL", "first shot must be wide or medium and show the rule on a person")
    ins = frames.count("insert")
    if ins < max(1, int(secs / 20) * LIM["insert_per_20s_min"]):
        say("WARN", f"{ins} insert shots; prove a punch word with an insert about every 20 s (sign, clock, number, prop)")
    faces = []
    for _, s in shots:
        f = s.get("face")
        faces.append(f if isinstance(f, str) else (sorted(f.values())[0] if isinstance(f, dict) and f else None))
    named = [f for f in faces if f]
    if named:
        neutral = sum(f == "neutral" for f in named) / len(named)
        if neutral > LIM["neutral_face_share_max"]:
            say("WARN", f"{neutral:.0%} neutral faces; the references almost never use neutral")
        run = best = 1
        for i in range(1, len(named)):
            run = run + 1 if named[i] == named[i - 1] else 1
            best = max(best, run)
        if best > LIM["same_face_run_max"] + 1:
            say("WARN", f"the same face runs {best} shots in a row; change it on the word that causes the feeling")
        say("ok", f"{len(set(named))} different faces over {len(named)} shots")
    else:
        say("WARN", "no 'face' on any shot")
    places = {b.get("place") for b in beats if b.get("place")}
    need = max(2, int(secs // 12))
    if secs > 20 and len(places) < need:
        say("FAIL", f"{len(places)} places in {secs:.0f} s; plan about one new place per 10-12 s ({need}+)")
    does = [s.get("does", "") for _, s in shots]
    if len({d.lower() for d in does}) < len(does) * 0.9:
        say("WARN", "repeated 'does' text: every shot needs its own visible action")
    if len(story.get("keys", [])) < 3:
        say("WARN", "fewer than 3 'keys' (caption words in colour); add the rule's noun, names and numbers")
    last = beats[-1].get("shots", [])
    if last and last[-1].get("frame") == "face" and (last[-1].get("face") or "") == "neutral":
        say("WARN", "ending on a neutral close-up; end on the callback proof (insert, wide, or the grin)")
    return 1 if "FAIL" in out else 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("script"); s.add_argument("file"); s.add_argument("--profile", choices=["comedy", "town_short", "town_long"])
    p = sub.add_parser("plan"); p.add_argument("file"); p.add_argument("--profile", choices=["comedy", "town_short", "town_long"]); p.add_argument("--seconds", type=float)
    a = ap.parse_args()
    sys.exit(cmd_script(a) if a.cmd == "script" else cmd_plan(a))
