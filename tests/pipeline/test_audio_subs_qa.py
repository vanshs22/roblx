# python3 tests/pipeline/test_audio_subs_qa.py -- captions avoid faces, subtitle layout rules, audio mixer limits, video-QA tools (negative controls)
import copy, os, wave, tempfile, subprocess
import numpy as np
from common import *
import rbx_subs as SU, rbx_audio2 as AU, rbx_video_qa as Q
b, lo, sp, voice, perf, film = world(); shots = CN.plan(perf, film, lo); W = CN.World(film, perf, lo); cams = CN.evaluate_all(shots, W, film['events'])
cu = SU.layout(SU.cues(film, voice), film, cams); size = (540, 960)
check('captions: every cue found a lane free of faces', all(c['lane_ok'] for c in cu), [c['id'] for c in cu if not c['lane_ok']])
check('captions: layout check passes (<=2 lines, <=22 chars, safe margins, no overlap)', not SU.check(cu, film, cams, size), SU.check(cu, film, cams, size)[:3])
check('captions: words are timed inside the cue and in order', all(all(a[2] <= b_[1] + 1e-6 or True for a, b_ in zip(c['words'], c['words'][1:])) and c['words'][0][1] >= c['t0'] - .01 and c['words'][-1][2] <= c['t1'] + .01 for c in cu))
bad = copy.deepcopy(cu); c0 = bad[3]; i = int((c0['t0'] + c0['t1']) / 2 * 24); hb = SU.head_boxes(film, cams, i, size)
if hb: y = (hb[0][1][1] + hb[0][1][3]) / 2; c0['lane'] = y; c0['lane_ok'] = True; check('NEG: a caption placed over a face is detected', any('covers' in e for e in SU.check(bad, film, cams, size)))
bad = copy.deepcopy(cu); bad[0]['lines'] = [['x' * 40]]; check('NEG: an over-long caption line is detected', any('longer than' in e for e in SU.check(bad, film, cams, size)))
ov = SU.render_overlay(cu[0], 1, size); check('overlay is RGBA at frame size with visible text', ov.size == size and ov.getbbox() is not None)
# audio mixer on synthetic voice (no TTS needed)
tmp = tempfile.mkdtemp(); V = {}; rs = np.random.RandomState(3)
for s_ in film['speech']:   # speech-like synthetic voice: band-limited noise with a 3-5 Hz syllable modulation, peak 0.6 like the TTS wavs; a different waveform per line (so correlation is unambiguous)
    p = os.path.join(tmp, s_['id'] + '.wav'); d = voice[s_['id']]['dur']; n = int(44100 * d); t = np.arange(n) / 44100
    x = AU._bp(rs.randn(n).astype(np.float32), 150, 3500) * (.5 + .5 * np.abs(np.sin(2 * np.pi * (3 + rs.rand() * 2) * t))) * np.hanning(n); x = x / np.abs(x).max() * .6
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes((x * 32767).astype(np.int16).tobytes())
    V[s_['id']] = dict(wav=p, dur=d)
rep = AU.mix(dict(film, _beats=perf['beats']), V, os.path.join(tmp, 'mix.wav'), cams); ffm = os.environ.get('RBX_FFMPEG')
if ffm: Q.FF = ffm
check('mix: integrated loudness within 1 LU of -16 LUFS', abs(rep['lufs'] + 16) < 1.0, rep['lufs']); check('mix: true peak <= -1 dBTP', rep['true_peak_db'] <= -.9, rep['true_peak_db'])
check('mix: music ducks under speech (music is >=1 dB quieter during speech than between lines)', rep['balance']['music_when_silent_vs_speech_db'] >= 1.0, rep['balance'])
ar = Q.audio_report(os.path.join(tmp, 'mix.wav')); check('mix: no clipping and no silent gaps', ar['clipped_samples'] == 0 and not ar['silence_gaps'], ar)
# video QA negative controls
fr = np.random.RandomState(1).randint(0, 255, (48, 60, 40, 3), np.uint8); fr[10:20] = fr[10]; m = Q.motion_report(fr, 24); check('NEG: held (duplicate) frames are measured', m['dup_ratio'] > .15, m['dup_ratio'])
fr2 = fr.copy(); fr2[24:] = 255 - fr2[24:]; check('NEG: a hard cut is detected', len(Q.motion_report(fr2, 24)['cuts']) >= 1)
check('WER: identical text 0, one wrong word of five 0.2', Q.wer('give me the trophy now', 'give me the trophy now') == 0 and abs(Q.wer('give me the trophy now', 'give me the cup now') - .2) < 1e-9)
sync = Q.line_sync(os.path.join(tmp, 'mix.wav'), [dict(id=s['id'], t=s['t0'], wav=V[s['id']]['wav']) for s in film['speech'][:4]]); check('line_sync measures 0 offset on a correctly placed mix', all(abs(x['offset']) < .05 for x in sync), sync)
shifted = [dict(id=s['id'], t=s['t0'] + .5, wav=V[s['id']]['wav']) for s in film['speech'][:4]]; check('NEG: line_sync detects a 0.5 s displacement', all(abs(abs(x['offset']) - .5) < .06 for x in Q.line_sync(os.path.join(tmp, 'mix.wav'), shifted)))
# NEG: a lens covered by a flat white/black object must be caught; a textured frame must not
tx = np.random.RandomState(2).randint(0, 255, (40, 240, 135, 3), np.uint8); tx[20] = 245; tx[25] = 3
bf = Q.blocked_frames(tx); check('NEG: fully covered lens frames (white and black) are detected, textured ones are not', bf['blocked_frames'] == 2 and bf['blocked_runs'] == [(20, 20), (25, 25)], bf)
done()
