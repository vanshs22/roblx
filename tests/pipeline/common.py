"""Shared fixtures for the pipeline tests (pure python + numpy; run with a python that has numpy, pillow and (optional) piper/faster-whisper)."""
import os, sys, json, functools
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); sys.path.insert(0, os.path.join(ROOT, 'renderers/blender')); sys.path.insert(0, os.path.join(ROOT, 'scenes'))
import rbx_story as ST, rbx_screenplay as SP, rbx_sitelayout as SL, rbx_perform as PF, rbx_bake as BK, rbx_cine as CN, rbx_continuity as CO
TOPIC = "Rocket Day: a girl's homemade rocket gets snatched by a rival before the launch"
CAST = dict(protagonist='Maya', antagonist='Bruno', friend='Leo')
fails = []
def check(name, ok, info=''):
    print('PASS' if ok else 'FAIL', name, '' if ok else info)
    if not ok: fails.append(name)
def done():
    print('RESULT', 'FAIL' if fails else 'PASS', f'({len(fails)} failed)'); sys.exit(1 if fails else 0)
def est_voice(sp):
    """Voice durations: real piper durations recorded in fixtures/voice_durations.json (so tests run without TTS); a synthetic speech-shaped envelope drives the lip-sync checks."""
    import math
    fx = json.load(open(os.path.join(os.path.dirname(__file__), 'fixtures', 'voice_durations.json'))); out = {}
    for sc in sp['scenes']:
        for b in sc['beats']:
            for l in b.get('lines', []):
                d = fx[l['id']]['dur'] if l['id'] in fx else .4 * len(l['text'].split()) + .5; out[l['id']] = dict(who=l['who'], text=l['text'], dur=d, env=[abs(math.sin(i * .35)) for i in range(int(d * 100))], env_hz=100, emotion=l['emotion'], wav='')
    return out
@functools.lru_cache(None)
def world():
    b = ST.develop(TOPIC, 3, cast=CAST); lo = SL.layout('event_field'); sp = SP.expand(b, lo); voice = est_voice(sp)
    perf = PF.compile(sp, lo, voice); film = BK.bake(perf, 24, voice); return b, lo, sp, voice, perf, film
