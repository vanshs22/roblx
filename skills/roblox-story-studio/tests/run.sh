#!/bin/sh
# Self-test for studio_check.py: copied script must FAIL, original must pass, thin plan must FAIL, dense plan must pass.
cd "$(dirname "$0")/.." || exit 1
fail=0
expect() { want=$1; shift; "$@" >/dev/null 2>&1; got=$?; [ "$got" = "$want" ] && echo "pass: $*" || { echo "FAIL (exit $got, wanted $want): $*"; fail=1; }; }
python3 - <<'PY'
import json
faces = ["smirk", "oh", "shock", "scared", "sad", "happy", "grin", "worried"]
beats, k = [], 0
for i in range(6):
    shots = [{"on": 0 if j == 0 else f"w{j}", "frame": ["wide", "medium", "insert", "low", "medium", "face"][(i + j) % 6] if i else ["wide", "medium", "insert"][j],
              "face": faces[(k := k + 1) % 8], "does": f"action {i}-{j}"} for j in range(3)]
    beats.append({"line": "x " * 8, "place": f"p{i % 3}", "seconds": 3.3, "shots": shots})
json.dump({"kind": "town", "keys": ["a", "b", "c"], "beats": beats}, open("tests/fixtures/dense.plan.json", "w"))
thin = {"kind": "town", "beats": [{"line": "x", "place": "p", "seconds": 20, "shots": [{"on": 0, "frame": "wide", "does": "a"}]}]}
json.dump(thin, open("tests/fixtures/thin.plan.json", "w"))
PY
expect 1 python3 tools/studio_check.py script tests/fixtures/copied.txt
expect 0 python3 tools/studio_check.py script tests/fixtures/original.txt
expect 1 python3 tools/studio_check.py plan tests/fixtures/thin.plan.json
expect 0 python3 tools/studio_check.py plan tests/fixtures/dense.plan.json
python3 - <<'PY' || fail=1
import sys, json; sys.path.insert(0, "tools"); import plan_timing as T
w = lambda s, e, t: {"word": t, "start": s, "end": e}
tim = {"lines": [{"start": 0, "end": 4.0, "words": [w(0, .3, "a"), w(.5, .8, "b"), w(1.0, 1.3, "c"), w(1.6, 1.9, "d"), w(2.2, 2.5, "e"), w(2.8, 3.1, "f"), w(3.3, 3.9, "g")]}]}
st = {"beats": [{"shots": [{"face": {"x": "scream"}, "who": ["x"], "subject": "x"}, {"who": ["x"], "subject": "x"}, {"who": ["x"], "subject": "x"}]}]}
T.place(st, tim)
ons = [s["on"] for s in st["beats"][0]["shots"]]
assert ons[0] == 0 and len(ons) == 3 and len(set(ons)) == 3, ons
assert any("face" in it for sh in st["beats"][0]["shots"] for it in sh.get("act", {}).get("x", [])), "scream was not relaxed"
print("pass: plan_timing places distinct cuts and relaxes a held face")
PY
exit $fail
