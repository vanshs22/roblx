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
    NUMW = r"\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|hundred|thousand|million)\b"
    digits = len(re.findall(r"\d", text)) + len(re.findall(NUMW, text.lower()))
    if prof_name != "comedy" and est > 45 and digits < 3:
        say("WARN", "fewer than 3 digits: long town stories carry numbers (sizes, counts, years) that return at the end")
    # story logic: plant and pay off, and the narrator's flaw must be the tool (story.json "design": {"flaw": [words]})
    STOP = set("about after again against always around because before being could every first from have into just like made make more most never nobody only other over said some still than that their them then there these they this those through under very want were what when where which while with without would your".split())
    toks = words(text); cut1, cut2 = int(len(toks) * 0.40), int(len(toks) * 0.60)
    early = {t for t in toks[:cut1] if len(t) >= 5 and t not in STOP and not t.isdigit()}
    late = set(toks[cut2:])
    orphans = sorted(e for e in early if e not in late and e + "s" not in late and e.rstrip("s") not in late)
    if len(early) >= 6 and len(orphans) / len(early) > 0.75:
        say("WARN", f"{len(orphans)} of {len(early)} words planted in the first 40% never return in the last 40% (e.g. {', '.join(orphans[:6])}): plant and pay off, or cut them")
    else:
        say("ok", f"{len(early) - len(orphans)} of {len(early)} early words return late")
    last_words = {t for t in words(" ".join(sents[-2:])) if len(t) >= 4 and t not in STOP}
    if not (last_words & set(toks[: len(toks) // 2])):
        say("WARN", "the last two sentences share no word with the first half: end on a callback to an early picture")
    flaw = [w.lower() for w in story.get("design", {}).get("flaw", [])]
    if story.get("design"):
        if not flaw: say("FAIL", "story.json design.flaw is empty: name the narrator's flaw words")
        elif not any(w in toks[:cut1 + 20] for w in flaw): say("FAIL", f"design.flaw {flaw} is not stated in the first half of the script")
        elif sum(toks[cut2:].count(w) for w in flaw) < 1: say("FAIL", f"design.flaw {flaw} never returns in the last 40%: the flaw must be the tool that solves the crisis")
        else: say("ok", "the narrator's flaw is stated early and pays off late")
    elif kind != "comedy" and est > 20:
        say("WARN", "no story.json design.flaw: write the narrator's flaw and make it the tool (story-craft.md)")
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
    if lo * 0.8 <= per10 < lo:
        say("WARN", f"{per10:.1f} shots per 10 s is below {lo}: the engine will add its own cutaways (plan-scene prints 'added a shot'); plan them yourself so they show the right person")
    elif per10 < lo:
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
    # sound: story moments need their own SFX, the music comes from the mood score, ambience follows the place
    FX = re.compile(r"\b(appears?|vanish\w*|poofs?|trips?|falls?|crash\w*|bump\w*|hits?|bang|slam\w*|burst\w*|sparkl\w*|jump\w*|faints?|pops?|spin\w*|knock\w*|breaks?|throws?)\b", re.I)
    nfx = sum(1 for _, x in shots if x.get("sfx") or FX.search(x.get("does", "")) or x.get("has"))
    need = int(secs / 4)
    if nfx < need:
        say("WARN", f"{nfx} shots with a sound moment (sfx, an effect verb or a prop) in {secs:.0f} s; plan at least {need} (about one per 4 s)")
    else:
        say("ok", f"{nfx} sound moments")
    snd = story.get("sound", {})
    if story.get("music") not in (None, "score") and not snd.get("mood"):
        say("FAIL", "music is a plain file and sound.mood is missing: use the made score (sound.mood: curious|upbeat|playful|tense|epic|warm|sad) so it follows the beats; add sound.stop on the climax beat")
    if snd.get("bed") in (None, "none") and secs > 15:
        say("WARN", "sound.bed is none: add ambience that fits the places (nature, city, room)")
    if not snd.get("stop") and secs > 20:
        say("WARN", "no sound.stop: drop the music to silence just before the climax beat, as the references do before the reveal")
    last = beats[-1].get("shots", [])
    if last and last[-1].get("frame") == "face" and (last[-1].get("face") or "") == "neutral":
        say("WARN", "ending on a neutral close-up; end on the callback proof (insert, wide, or the grin)")
    return 1 if "FAIL" in out else 0


def cmd_timing(a):
    """Shots are cut on spoken words: two cuts closer than MIN_GAP seconds, or a cut in the last LAST_GAP seconds of a line,
    are silently dropped by the engine (plan-scene prints "dropped the shot"), and the dropped shot is often the payoff."""
    story = json.load(open(a.file)); tim = json.load(open(a.timing))["lines"]
    MIN_GAP, LAST_GAP = 0.65, 0.45
    for i, (b, t) in enumerate(zip(story["beats"], tim), 1):
        ws = t["words"]; norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
        pos, prev, items = 0, None, []
        for k, sh in enumerate(b.get("shots", []), 1):
            on = sh.get("on", 0)
            if on == 0 or on is None:
                at = t["start"]
            else:
                j = next((j for j in range(pos, len(ws)) if norm(ws[j]["word"]) == norm(str(on))), None)
                if j is None: say("FAIL", f"line {i} shot {k}: on '{on}' is not a word of the spoken line"); continue
                pos, at = j, ws[j]["start"]
            items.append((k, on, at, sh))
        for n, (k, on, at, sh) in enumerate(items):
            if n and at - items[n - 1][2] < MIN_GAP:
                say("FAIL", f"line {i} shot {k} on '{on}' starts {at - items[n-1][2]:.2f}s after shot {items[n-1][0]} (min {MIN_GAP}s): the engine will drop one. Move it to a later word or merge")
            if t["end"] - at < LAST_GAP and n:
                say("FAIL", f"line {i} shot {k} on '{on}' starts {t['end'] - at:.2f}s before the line ends (min {LAST_GAP}s): it will be dropped")
        if items and sh.get("has") is None and not any(x[3].get("frame") in ("wide","low","medium","face","two","ots","top","insert") for x in items):
            say("WARN", f"line {i} has no valid frames")
    if "FAIL" not in out: say("ok", "every planned shot is far enough from its neighbours to survive")
    return 1 if "FAIL" in out else 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("script"); s.add_argument("file"); s.add_argument("--profile", choices=["comedy", "town_short", "town_long"])
    p = sub.add_parser("plan"); p.add_argument("file"); p.add_argument("--profile", choices=["comedy", "town_short", "town_long"]); p.add_argument("--seconds", type=float)
    t = sub.add_parser("timing"); t.add_argument("file"); t.add_argument("--timing", default="voice/timing.json")
    a = ap.parse_args()
    sys.exit({"script": cmd_script, "plan": cmd_plan, "timing": cmd_timing}[a.cmd](a))
