#!/usr/bin/env python3
"""Script checks for an "In this town..." Short. Usage: script_check.py <beats.json> [--json]
Reads beats [{id, job, line}] and prints measured numbers plus WARN/FAIL lines. Ranges come from six measured references
and the blocky-3d script checker; they are information, not law (a WARN you can defend is fine)."""
import json, re, sys

beats = json.load(open(sys.argv[1]))
text = " ".join(b["line"] for b in beats)
sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
words = lambda s: re.findall(r"[A-Za-z0-9']+", s)
n = [len(words(s)) for s in sents]
out, bad = [], 0

def say(level, msg):
    global bad
    bad += level == "FAIL"
    out.append(f"{level:4} {msg}")

say("INFO", f"{len(sents)} sentences, {sum(n)} words, longest {max(n)}, first {n[0]}, last {n[-1]}")
if n[0] > 20: say("FAIL", f"hook is {n[0]} words (max 20, about 4 s): the premise must land inside the first 4 s")
if n[-1] > 14: say("WARN", f"last line is {n[-1]} words (max 14)")
if sum(1 for x in n if x >= 16) > 2: say("WARN", "more than two sentences of 16+ words: the voice runs out of breath")
and_pct = 100 * sum(1 for s in sents if s.lower().startswith("and ")) / len(sents)
if and_pct > 13: say("WARN", f"{and_pct:.0f} % of sentences start with And (4-13 % reads as spoken)")
quotes = len(re.findall(r"[\"“]", text)) // 2
if quotes > 9: say("WARN", f"{quotes} quoted lines (0-9)")
jobs = [b.get("job") for b in beats]
if "payoff" in jobs:
    p = (jobs.index("payoff") + 0.5) / len(beats)
    if not 0.53 <= p <= 0.81: say("WARN", f"payoff at {p:.0%} of the story (references: 53-81 %, median 70 %)")
    out.append(f"INFO payoff at {p:.0%}")
else:
    say("WARN", "no beat has job 'payoff'")
for need in ("hook", "rule", "want", "crisis", "button"):
    if need not in jobs: say("WARN", f"no beat has job '{need}'")
stem = lambda w: w.lower().rstrip("s")
hook_words = {stem(w) for w in words(sents[0]) if len(w) > 4}
tail = {stem(w) for w in words(" ".join(sents[-2:]))}
if not hook_words & tail: say("WARN", "the ending never calls back to a word of the hook (the loop that drives re-watches)")
if sents[-1].lower() == sents[0].lower() or len(hook_words & {stem(w) for w in words(sents[-1])}) >= len(hook_words) - 1:
    say("WARN", "the last line restates the hook: it must add a new fact (the critic marked this MAJOR)")
for w in ("suddenly", "little did", "unbeknownst", "in the blink"):
    if w in text.lower(): say("WARN", f"filler phrase '{w}'")
print("\n".join(out))
sys.exit(1 if bad else 0)
