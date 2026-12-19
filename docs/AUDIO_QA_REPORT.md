# Audio QA: Rocket Day

Method: signal analysis of the final MP4's audio, ASR with faster-whisper on the 16 kHz mixdown, cross-correlation of each planned line against the mix. **No human listened to this audio.**

## Signal
- Duration 57.82 s. Loudness -16.2 LUFS (references about -14). True peak -2.6 dBTP (references -0.8 to 0.0). Peak -3.52 dBFS. 0 clipped samples.
- No silence gaps. Active ratio 1.0 (music/ambience under dialogue throughout).
- Mixer balance: dialogue is 8.7 dB above music and 11.5 dB above ambience.
- The mix targets -16 LUFS (`target_lufs` in `rbx_audio2.mix`, limiter ceiling 0.80). It is about 2 LU quieter than the references and will sound softer next to them. Raising the target to -14 is a parameter change plus a limiter re-check.

## Dialogue sync
- 22 lines. Mix vs planned placement: all offsets 0.000 s, correlation 0.57 to 0.94 (lowest: `l_f3`, 0.57, a short line overlapping effects).
- ASR heard start vs planned start: within +-0.34 s. Largest: Leo's first line, -0.34 s. This is ASR word-boundary noise, not a placement error.

## ASR
Mean WER 0.072, gate 0.05, **fails**. Missed words: "Ten", "That toy?" (toy), part of "I've got it!", and the countdown "Three! Two! One!". The countdown matches the on-screen captions ("One!" is visible in the comparison sheet).

## Captions
22 cues in `rocket_day.srt`. Wrap at 20 characters, word highlight, and a vertical lane chosen per cue so the box never covers a character's head box (`rbx_subs.layout`).

## Voices
Piper TTS (9 voices, local). They are clear but synthetic and flat in emotion. The references use expressive voices. This is a gap, listed in `docs/SKILL_FIXES_NEEDED.md`.

## Required human check
Listen for: clipping at fades, music ducking pumping, voice clarity of Leo/Bruno, effect timing against the grab and launch.
