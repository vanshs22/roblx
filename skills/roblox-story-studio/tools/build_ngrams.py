#!/usr/bin/env python3
"""Hash every 5-word run of the reference transcripts so studio_check.py can refuse copies without storing their text.

  build_ngrams.py <dir with *.srt or *.txt> [more dirs...]   -> ../data/ref_ngrams.json
"""
import glob, hashlib, json, os, re, sys

N = 5
HERE = os.path.dirname(os.path.abspath(__file__))


def srt_text(path):
    last, lines = None, []
    for ln in open(path, encoding="utf-8", errors="ignore").read().split("\n"):
        if "-->" in ln or ln.strip().isdigit() or not ln.strip():
            continue
        ln = re.sub(r"<[^>]+>|\[[^\]]*\]|>>", "", ln).strip()
        if ln and ln != last:
            lines.append(ln)
            last = ln
    return " ".join(lines)


hashes = set()
for d in sys.argv[1:]:
    for f in glob.glob(os.path.join(d, "*.srt")) + glob.glob(os.path.join(d, "*.txt")):
        if f.endswith(".en.srt"):
            continue  # same text as .en-orig.srt
        t = srt_text(f) if f.endswith(".srt") else open(f, encoding="utf-8").read()
        w = re.findall(r"[a-z0-9$']+", t.lower().replace("’", "'"))
        for i in range(len(w) - N + 1):
            hashes.add(hashlib.sha1(" ".join(w[i:i + N]).encode()).hexdigest()[:12])
json.dump({"n": N, "hashes": sorted(hashes)}, open(os.path.join(HERE, "..", "data", "ref_ngrams.json"), "w"))
print(len(hashes), "hashes")
