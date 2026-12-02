#!/usr/bin/env python3
"""Place directed shots on spoken words from the real voice timing.

  from plan_timing import place          # place(story, timing_json_path)
Each shot may carry "at": fraction of the line (0..1) instead of "on". place() picks the spoken word that starts nearest that
fraction, keeps shots at least GAP s apart and the last LAST s of the line free, and writes "on" (0 for the first shot).
Run as a script:  plan_timing.py story.json voice/timing.json   (rewrites story.json in place, prints each cut time)
"""
import json, re, sys

GAP, LAST = 0.65, 0.45
# an intense face relaxes after about 1.8 s on screen, the way an actor's does (the engine refuses a face held > 2 s)
RELAX = {"scream": "worried", "shout": "angry", "grin": "smile", "oh": "stare", "shock": "worried", "epic": "grin", "love": "smile", "happy": "smile", "shine": "happy", "smirk": "smile", "scared": "worried", "angry": "frown", "sad": "frown", "cool": "smirk", "shy": "smile", "worried": "sad", "dizzy": "worried", "sweat": "worried", "stare": "oh", "smile": "happy", "bored": "frown"}
HOLD = 1.8
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())


def place(story, timing):
    lines = timing["lines"] if isinstance(timing, dict) else timing
    log = []
    for i, (b, t) in enumerate(zip(story["beats"], lines), 1):
        ws = t["words"]; t0, t1 = t["start"], t["end"]; prev_t, prev_j = t0, -1
        for k, sh in enumerate(b["shots"]):
            if k == 0:
                sh["on"] = 0; sh.pop("at", None); continue
            f = sh.pop("at", None)
            if f is None:
                f = k / len(b["shots"])
            want = t0 + f * (t1 - t0)
            cands = [j for j in range(prev_j + 1, len(ws)) if ws[j]["start"] - prev_t >= GAP and t1 - ws[j]["start"] >= LAST]
            if not cands:
                log.append(f"line {i} shot {k+1}: no word fits (line {t1-t0:.1f}s): drop this shot or lengthen the line"); sh["on"] = None; continue
            j = min(cands, key=lambda j: abs(ws[j]["start"] - want))
            # the engine finds `on` by searching forward for the word: make sure no earlier unused copy comes first
            word = norm(ws[j]["word"])
            first = next(m for m in range(prev_j + 1, len(ws)) if norm(ws[m]["word"]) == word)
            if first != j:
                alt = [m for m in cands if norm(ws[m]["word"]) != word or m == first]
                j = min(alt, key=lambda m: abs(ws[m]["start"] - want)) if alt else j
            sh["on"] = ws[j]["word"].strip(".,?!\"'"); prev_t, prev_j = ws[j]["start"], j
            log.append(f"line {i} shot {k+1}: on '{sh['on']}' at {prev_t:.2f}s")
        b["shots"] = [s for s in b["shots"] if s.get("on") is not None]
        b["_t"] = (t0, t1, ws)
    # faces age across shots and lines: a face held over HOLD seconds relaxes on a word (the engine refuses > 2 s)
    since, cur = {}, {}
    for i, b in enumerate(story["beats"], 1):
        t0, t1, ws = b.pop("_t")
        starts = [t0 if sh["on"] == 0 else next(w["start"] for w in ws if norm(w["word"]) == norm(str(sh["on"])) and w["start"] > t0 - 1e-6) for sh in b["shots"]] + [t1]
        for k, sh in enumerate(b["shots"]):
            t_a, t_b = starts[k], starts[k + 1]
            for who, f in (sh.get("face") or {}).items():
                if cur.get(who) != f: cur[who] = f; since[who] = t_a
            for act_who, items in sh.get("act", {}).items():
                for it in items:
                    if "face" in it: cur[act_who] = it["face"]; since[act_who] = t_a
            for who in sh.get("who", []):
                f = cur.get(who)
                if f is None or f not in RELAX or t_b - since.get(who, t_a) <= HOLD: continue
                lo = max(t_a + 0.25, since[who] + 1.0)
                w = next((w for w in ws if lo <= w["start"] < t_b - 0.2), None)
                if w:
                    sh.setdefault("act", {}).setdefault(who, []).append({"on": w["word"].strip(".,?!\"'"), "face": RELAX[f]})
                    log.append(f"line {i} shot {k+1}: {who} {f} -> {RELAX[f]} on '{w['word']}'"); cur[who] = RELAX[f]; since[who] = w["start"]
    return log


if __name__ == "__main__":
    st = json.load(open(sys.argv[1])); lg = place(st, json.load(open(sys.argv[2])))
    json.dump(st, open(sys.argv[1], "w"), indent=1); print("\n".join(lg))
