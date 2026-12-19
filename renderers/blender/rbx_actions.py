"""Action vocabulary shared by the screenplay validator, the performance compiler (rbx_perform) and the cinematography planner.
Pure data + tiny helpers (no bpy). A verb says WHAT the body does and WHAT the audience must be able to see; it is the unit of "visual staging".

kind   : loco | object | combat | gesture | reaction | face   (what class of business this is)
tags   : visual facts the verb provides (used by rbx_screenplay.validate and rbx_cine to decide coverage)
events : named moments inside the verb (fraction of its duration) that other systems sync to: prop attach/release, impact, contact, SFX, camera cut-on-action
"""
import math

# metres per second for height-scale 1.0 (R6 mannequin ~1.5 m tall). Stance speed = the measured speed at which the clip's planted foot is stationary
# (tools/measure_clip_meta.py -> clip_meta.json); playback rate = speed / stance speed keeps feet planted.
SPEEDS = dict(walk=.95, run=3.0, sprint=4.4)

VERBS = {
 # locomotion
 'walk_to':   dict(kind='loco', gait='walk', needs=['to'], tags=['move']),
 'run_to':    dict(kind='loco', gait='run', needs=['to'], tags=['move', 'urgent']),
 'sprint_to': dict(kind='loco', gait='sprint', needs=['to'], tags=['move', 'urgent']),
 'step_to':   dict(kind='loco', gait='walk', needs=['to'], tags=['move'], short=True),
 'turn_to':   dict(kind='loco', needs=['target'], tags=['orient'], dur=.55),
 'stand':     dict(kind='loco', tags=[], dur=.5),
 'jump':      dict(kind='loco', tags=['move', 'urgent'], dur=.9, events=dict(takeoff=.25, land=.8)),
 # objects
 'pickup':    dict(kind='object', needs=['prop'], tags=['object', 'hands'], dur=1.1, events=dict(attach=.55)),
 'hold':      dict(kind='object', needs=['prop'], tags=['object', 'hands'], dur=.5, events=dict(attach=.2)),
 'give':      dict(kind='object', needs=['prop', 'to'], tags=['object', 'hands', 'interaction'], dur=1.2, events=dict(release=.5, receive=.62)),
 'snatch':    dict(kind='object', needs=['prop', 'from'], tags=['object', 'hands', 'interaction', 'conflict'], dur=.8, events=dict(contact=.4, attach=.5)),
 'drop':      dict(kind='object', needs=['prop'], tags=['object', 'hands'], dur=.9, events=dict(release=.35, land=.8)),
 'place':     dict(kind='object', needs=['prop', 'to'], tags=['object', 'hands'], dur=1.0, events=dict(release=.6)),
 'throw':     dict(kind='object', needs=['prop', 'to'], tags=['object', 'hands', 'interaction', 'conflict'], dur=1.0, events=dict(release=.45, land=1.0)),
 'catch':     dict(kind='object', needs=['prop'], tags=['object', 'hands', 'interaction'], dur=.9, events=dict(attach=.45)),
 'hold_up':   dict(kind='object', needs=['prop'], tags=['object', 'hands', 'taunt'], dur=.8),
 'protect':   dict(kind='object', needs=['prop'], tags=['object', 'hands', 'defence'], dur=.7),
 'reach':     dict(kind='object', needs=['target'], tags=['hands', 'interaction', 'demand'], dur=.8),
 # combat / physical conflict
 'push':      dict(kind='combat', needs=['target'], tags=['interaction', 'conflict', 'contact'], dur=.9, events=dict(contact=.45)),
 'pull':      dict(kind='combat', needs=['target'], tags=['interaction', 'conflict', 'contact'], dur=.9, events=dict(contact=.4)),
 'punch':     dict(kind='combat', needs=['target'], tags=['interaction', 'conflict', 'contact'], dur=.8, events=dict(contact=.5)),
 'block':     dict(kind='combat', tags=['defence'], dur=.7),
 'dodge':     dict(kind='combat', tags=['defence', 'move'], dur=.7),
 'stumble':   dict(kind='combat', tags=['reaction', 'contact'], dur=.9, events=dict(trip=.3)),
 'fall':      dict(kind='combat', tags=['reaction', 'move'], dur=1.4, events=dict(land=.55)),
 'get_up':    dict(kind='combat', tags=['move'], dur=1.1),
 'react_hit': dict(kind='reaction', tags=['reaction', 'contact'], dur=.7),
 # gestures / acting business
 'point':     dict(kind='gesture', tags=['hands', 'directing'], dur=.9),
 'wave':      dict(kind='gesture', tags=['hands', 'greeting'], dur=1.2),
 'cheer':     dict(kind='gesture', tags=['hands', 'joy'], dur=1.4),
 'shrug':     dict(kind='gesture', tags=['hands', 'doubt'], dur=.9),
 'plead':     dict(kind='gesture', tags=['hands', 'emotion'], dur=1.1),
 'cower':     dict(kind='gesture', tags=['body', 'fear'], dur=1.0),
 'clap':      dict(kind='gesture', tags=['hands', 'joy'], dur=1.2),
 'hands_hips':dict(kind='gesture', tags=['body', 'confidence'], dur=1.0),
 'slump':     dict(kind='gesture', tags=['body', 'sad'], dur=1.1),
 'nod':       dict(kind='gesture', tags=['head'], dur=.7),
 'shake_head':dict(kind='gesture', tags=['head'], dur=.8),
 'look_at':   dict(kind='face', needs=['target'], tags=['gaze'], dur=.5),
 'emote':     dict(kind='face', needs=['emotion'], tags=['face'], dur=.8),
}
# any action that makes the viewer see something happen beyond a person standing and a mouth moving
BUSINESS = {'move', 'object', 'interaction', 'hands', 'body', 'defence', 'conflict', 'reaction', 'orient', 'head'}

EMOTIONS = ['neutral', 'happy', 'sad', 'angry', 'shocked', 'scared', 'worried', 'determined', 'smirk', 'laugh', 'cry', 'scream', 'smile', 'oh',
            'confused', 'confident', 'frustrated', 'excited', 'disappointed', 'surprised']
# acting library: each emotion = face expression (rbx_char.EXPR key or blend) + body language targets consumed by rbx_perform.
# lean: forward(+)/back(-) torso pitch deg; head: pitch deg (+down); arms: (pitch,spread) of the idle pose; shoulders: raise(+)/drop(-) 0..1 ; tempo: idle sway speed
ACTING = {
 'neutral':     dict(face='neutral',    lean=0,   head=0,   arms=(4, 3),  tempo=1.0, stance=.0),
 'happy':       dict(face='happy',      lean=3,   head=-4,  arms=(10, 10), tempo=1.4, stance=.1),
 'smile':       dict(face='smile',      lean=2,   head=-2,  arms=(6, 5),  tempo=1.1, stance=.05),
 'laugh':       dict(face='laugh',      lean=-6,  head=-8,  arms=(18, 14), tempo=2.0, stance=.2),
 'excited':     dict(face='happy',      lean=5,   head=-6,  arms=(28, 18), tempo=2.2, stance=.25),
 'sad':         dict(face='sad',        lean=9,   head=16,  arms=(2, 0),  tempo=.6,  stance=-.2),
 'disappointed':dict(face='sad',        lean=8,   head=14,  arms=(3, 1),  tempo=.7,  stance=-.15),
 'cry':         dict(face='cry',        lean=12,  head=18,  arms=(10, 2), tempo=1.6, stance=-.25),
 'angry':       dict(face='angry',      lean=7,   head=6,   arms=(14, 22), tempo=1.5, stance=.3),
 'frustrated':  dict(face='angry',      lean=5,   head=8,   arms=(22, 20), tempo=1.5, stance=.15),
 'scared':      dict(face='scared',     lean=-9,  head=-6,  arms=(34, 28), tempo=2.4, stance=-.3),
 'worried':     dict(face='worried',    lean=3,   head=6,   arms=(24, 8), tempo=1.3, stance=-.1),
 'shocked':     dict(face='shocked',    lean=-8,  head=-8,  arms=(30, 24), tempo=.8,  stance=-.1),
 'surprised':   dict(face='shocked',    lean=-6,  head=-6,  arms=(26, 20), tempo=.9,  stance=-.05),
 'oh':          dict(face='oh',         lean=-4,  head=-4,  arms=(14, 10), tempo=.9,  stance=0.),
 'confused':    dict(face='worried',    lean=-2,  head=10,  arms=(18, 14), tempo=.9,  stance=0.),
 'confident':   dict(face='smirk',      lean=-3,  head=-6,  arms=(8, 18), tempo=1.0, stance=.3),
 'smirk':       dict(face='smirk',      lean=-3,  head=-5,  arms=(6, 14), tempo=1.0, stance=.2),
 'determined':  dict(face='determined', lean=6,   head=4,   arms=(8, 12), tempo=1.1, stance=.25),
 'scream':      dict(face='scream',     lean=-10, head=-10, arms=(40, 26), tempo=2.6, stance=0.),
}

def verb(name):
    if name not in VERBS: raise KeyError(f'unknown action verb {name!r}; known: {sorted(VERBS)}')
    return VERBS[name]

def provides_business(name):
    return bool(set(VERBS[name]['tags']) & BUSINESS) if name in VERBS else False

def lerp(a, b, k): return a + (b - a) * k
def ease(k): k = max(0., min(1., k)); return k * k * (3 - 2 * k)
def ang_diff(a, b): return (b - a + 180.) % 360. - 180.
def yaw_to(src, dst):
    """Scene yaw (deg) that faces from src to dst: yaw 0 faces +Y, facing vector = (-sin yaw, cos yaw)."""
    return math.degrees(math.atan2(-(dst[0] - src[0]), dst[1] - src[1]))
def facing(yaw): r = math.radians(yaw); return (-math.sin(r), math.cos(r))
