"""Screenplay (pure python): structured scene data BEFORE any Blender scene exists.

screenplay = dict(version, title, logline, bible, site, props[], characters[], scenes[])
scene      = dict(id, stage, location, time_of_day, characters[], objectives{cid}, emotions{cid:{start,end}}, cast_start{cid:{mark|pos, yaw, emotion, present, holds}},
                  props[], beats[], environment_events[], camera_requirements{}, sound_requirements[], duration (estimate, s), transition{type,dur})
beat       = dict(id, lines[{id, who, text, emotion, intent, to?, at?}], actions[{id, who, do, to?, target?, prop?, emotion?, at?}], reactions[], env[], sfx[], camera{})

Timing ('at'): 'start' | 'start+0.4' | '<id>' | '<id>.start' | '<id>.end+0.2' | '<id>.contact' (ids are line or action ids in the same beat). Compiled by rbx_perform.
expand(bible, layout) builds the benchmark-class screenplay for the object_recovery premise; validate() is the gate that stops "dialogue over characters standing still".
"""
import re, copy
import rbx_actions as A
import rbx_story as ST

# What the audience must SEE for a line of this intent (any one of the listed verbs/emotions by the speaker, or a reaction by a listener within the beat).
INTENT_RULES = {
 'demand':   dict(speaker=['reach', 'snatch', 'pull', 'run_to', 'sprint_to', 'step_to'], listener=['protect', 'cower', 'react_hit', 'look_at', 'stumble']),
 'taunt':    dict(speaker=['hold_up', 'point', 'hands_hips', 'sprint_to', 'run_to'], listener=['react_hit', 'look_at', 'reach', 'protect']),
 'refuse':   dict(speaker=['protect', 'shake_head', 'step_to', 'block', 'turn_to'], listener=['reach', 'look_at', 'point']),
 'plead':    dict(speaker=['plead', 'reach', 'slump', 'step_to', 'walk_to'], listener=['look_at', 'slump', 'react_hit', 'cower']),
 'warn':     dict(speaker=['point', 'block', 'hold_up', 'step_to', 'protect'], listener=['cower', 'look_at', 'react_hit', 'stand']),
 'alert':    dict(speaker=['run_to', 'wave', 'point', 'sprint_to', 'step_to'], listener=['turn_to', 'look_at', 'wave', 'nod']),
 'show_off': dict(speaker=['hold_up', 'point', 'hands_hips', 'hold', 'protect'], listener=['look_at', 'nod', 'clap']),
 'confess':  dict(speaker=['slump', 'cower', 'emote', 'look_at'], listener=['look_at', 'step_to', 'walk_to', 'reach']),
 'comfort':  dict(speaker=['reach', 'step_to', 'walk_to', 'nod'], listener=['look_at', 'slump', 'emote']),
 'celebrate':dict(speaker=['cheer', 'clap', 'jump', 'wave'], listener=['cheer', 'clap', 'jump', 'wave']),
 'count':    dict(speaker=['cheer', 'point', 'hold', 'look_at', 'place', 'hold_up'], listener=['look_at', 'cheer', 'hold']),
 'inform':   dict(speaker=['point', 'give', 'hold_up', 'nod', 'shrug', 'wave', 'step_to', 'walk_to', 'run_to'], listener=['look_at', 'turn_to', 'nod', 'react_hit']),
 'panic':    dict(speaker=['cower', 'stumble', 'fall', 'protect', 'dodge', 'run_to', 'step_to'], listener=['look_at', 'reach', 'run_to', 'step_to']),
}
FEAR = {'scared', 'worried', 'shocked', 'scream', 'surprised'}
REQUIRED_SCENE_KEYS = ['id', 'stage', 'location', 'time_of_day', 'characters', 'objectives', 'emotions', 'beats', 'props', 'environment_events', 'camera_requirements',
                       'sound_requirements', 'duration', 'transition']

def _t(who, text, emotion, intent, **k): return dict(who=who, text=text, emotion=emotion, intent=intent, **k)
def _a(who, do, **k): return dict(who=who, do=do, **k)

def expand(bible, layout):
    """Object-recovery premise -> screenplay with fully staged scenes. All business is expressed in verbs from rbx_actions."""
    S = bible['slots']; P, Af, F, O = S['P'].lower(), S['A'].lower(), S['F'].lower(), S['O']; Pn, An, Fn = S['P'], S['A'], S['F']; mk = layout['marks']
    obj = bible['object']['id']; BIG = 'big_' + obj
    props = [dict(id=obj, kind=bible['object']['prop'], owner=P, style=dict(body=(.92, .92, .95), accent=(.85, .12, .1), name='homemade'), start=dict(held_by=P)),
             dict(id=BIG, kind=bible['object']['prop'], owner=Af, style=dict(body=(.95, .78, .1), accent=(.1, .2, .6), name='big', scale=1.6), start=dict(at='table', on='table'))]
    sc = []
    def scene(id, stage, objectives, emotions, beats, cast_start=None, env=None, sound=None, cam=None, transition=None, characters=None, tod=None):
        sc.append(dict(id=id, stage=stage, location=bible['location'], time_of_day=tod or bible['time_of_day'], characters=characters or [P, Af, F], objectives=objectives, emotions=emotions,
                       cast_start=cast_start or {}, props=[obj, BIG], beats=beats, environment_events=env or [], camera_requirements=cam or {}, sound_requirements=sound or [],
                       duration=0, transition=transition or dict(type='cut', dur=0)))
    # ---------------- scene 1: hook + introduction of the protagonist and her friend
    scene('s1_gate', 'hook', {P: f'carry the {O} to the exhibition table before launch', F: f'find {Pn} and get her to the pad', Af: f'look unbeatable at the table'},
          {P: dict(start='happy', end='determined'), F: dict(start='excited', end='excited'), Af: dict(start='confident', end='confident')},
          cast_start={P: dict(mark='gate', emotion='happy', holds=obj), F: dict(pos=(-11.5, 1.2), yaw=-90, emotion='excited'), Af: dict(pos=(1.0, 7.9), emotion='confident', yaw=140)},
          beats=[
           dict(id='b1', stage='hook', min_dur=3.4, lines=[_t(F, f'{Pn}! Ten minutes to launch!', 'excited', 'alert', id='l_f1', at='start+2.1')],
                actions=[_a(P, 'walk_to', to='entry', prop=obj, emotion='happy', id='a_walk'), _a(F, 'sprint_to', to='meet_f', id='a_run', at='start+0.5', emotion='excited'),
                         _a(Af, 'hands_hips', id='a_pose', at='start+0.5', emotion='confident'), _a(P, 'turn_to', target=F, id='a_turn', at='l_f1.start'),
                         _a(F, 'point', target=obj, id='a_fpt', at='l_f1.end-0.2'), _a(P, 'wave', id='a_wave', at='l_f1.end')],
                reactions=[_a(P, 'look_at', target=F, at='l_f1.start')],
                env=[dict(kind='banner_flap', at='start'), dict(kind='crowd_cheer', at='start+1.0')], sfx=[dict(kind='crowd_murmur', at='start')],
                camera=dict(coverage='establish', focus=P, note='open on the festival field with life in it, find the hero carrying the rocket, friend sprints in')),
           dict(id='b3', stage='introduction', lines=[_t(P, f'Grandpa and I built this {O}!', 'happy', 'show_off', id='l_p1', at='start+0.1')],
                actions=[_a(P, 'hold_up', prop=obj, id='a_up', at='l_p1.start'), _a(F, 'look_at', target=obj, id='a_look', at='l_p1.start+0.2'), _a(F, 'nod', id='a_nod', at='l_p1.end-0.4')],
                camera=dict(coverage='hero_object', focus=obj, note='close on the rocket and her proud face; the object is the subject'))],
          env=[dict(kind='banner_flap'), dict(kind='crowd_cheer')], sound=['festival ambience', 'distant crowd', 'footsteps on gravel'], cam=dict(opening='establish'))
    # ---------------- scene 2: rival introduced, motivation made visible
    scene('s2_table', 'introduction', {P: f'show the {O} without trouble', Af: f'make {Pn} doubt herself', F: 'stay calm'},
          {P: dict(start='determined', end='worried'), Af: dict(start='confident', end='smirk'), F: dict(start='excited', end='worried')},
          beats=[
           dict(id='b4', stage='introduction', lines=[_t(Af, "That toy? Mine's a real rocket.", 'smirk', 'taunt', id='l_a1', at='start+0.3')],
                actions=[_a(Af, 'walk_to', to='duel_a', id='a_aw', emotion='confident'), _a(P, 'protect', prop=obj, id='a_pw', at='start+0.6', emotion='worried'),
                         _a(Af, 'point', target=BIG, id='a_ap', at='l_a1.start+0.9'), _a(Af, 'hands_hips', id='a_ah', at='a_aw.end')],
                reactions=[_a(P, 'look_at', target=BIG, at='l_a1.start+0.5'), _a(F, 'cower', id='a_fc', at='l_a1.end-0.6')], env=[dict(kind='npc_turn_heads', at='l_a1.start')], camera=dict(coverage='confrontation_open', focus=Af, note='establish both, show distance, then rival over her shoulder')),
           dict(id='b5', stage='motivation', lines=[_t(P, "Size isn't everything.", 'determined', 'refuse', id='l_p2', at='start+0.1'), _t(Af, 'Let me see it.', 'smirk', 'demand', id='l_a2', at='l_p2.end+0.2'),
                                                    _t(P, 'No.', 'angry', 'refuse', id='l_p3', at='l_a2.end+0.1')],
                actions=[_a(P, 'protect', prop=obj, id='a_pp', at='l_p2.start'), _a(Af, 'reach', target=obj, id='a_ar', at='l_a2.start+0.1'),
                         _a(P, 'step_to', to='duel_p', id='a_pb', at='l_p3.start-0.2', prop=obj), _a(P, 'shake_head', id='a_ps', at='l_p3.start')],
                reactions=[_a(F, 'look_at', target=Af, at='l_a2.start')], camera=dict(coverage='confrontation', focus=obj, note='alternate over-shoulders, insert on the rocket held away from his hand'))],
          sound=['festival ambience', 'tension underscore starts'], cam=dict(line_of_action=(P, Af)))
    # ---------------- scene 3: the snatch
    scene('s3_snatch', 'conflict', {Af: f'take the {O} to prove he is better', P: f'keep the {O}', F: 'stop it without a fight'},
          {P: dict(start='worried', end='angry'), Af: dict(start='smirk', end='excited'), F: dict(start='worried', end='shocked')},
          beats=[
           dict(id='b6', stage='conflict', lines=[_t(Af, 'Give it here!', 'angry', 'demand', id='l_a3', at='start+0.1'), _t(F, f'{An}, stop!', 'shocked', 'warn', id='l_f2', at='a_snatch.contact+0.5'),
                                                  _t(Af, 'Catch me if you can!', 'smirk', 'taunt', id='l_a4', at='l_f2.end+0.4')],
                actions=[_a(Af, 'step_to', to='snatch_a', id='a_lunge', at='l_a3.start-0.3'), _a(Af, 'snatch', prop=obj, target=P, id='a_snatch', at='a_lunge.end-0.25', **{'from': P}), _a(P, 'react_hit', id='a_hit', at='a_snatch.contact', target=Af),
                         _a(F, 'step_to', to='table_front', id='a_fs', at='l_f2.start-0.5'), _a(F, 'point', target=Af, id='a_fp', at='l_f2.start'), _a(Af, 'hold_up', prop=obj, id='a_hu', at='a_snatch.end'),
                         _a(P, 'reach', target=Af, id='a_pr', at='a_hit.end-0.1'), _a(Af, 'turn_to', to='chase_1', id='a_tr', at='l_a4.end-0.3')],
                env=[dict(kind='npc_gasp', at='a_snatch.contact')], reactions=[_a(F, 'emote', emotion='shocked', at='a_snatch.contact')], camera=dict(coverage='action', focus=obj, note='cover the snatch with the hand contact, then her reaction, then him lifting it'))],
          sound=['impact when hands meet', 'gasp from friend'])
    # ---------------- scene 4: pursuit + corner
    scene('s4_chase', 'rising_tension', {Af: f'get away with the {O}', P: f'catch {An}', F: f'keep up and help {Pn}'},
          {P: dict(start='angry', end='determined'), Af: dict(start='excited', end='scared'), F: dict(start='shocked', end='worried')},
          beats=[
           dict(id='b7', stage='rising_tension', lines=[_t(P, 'Bring it back!', 'angry', 'demand', id='l_p4', at='start+0.5'), _t(F, 'Wait for me!', 'worried', 'alert', id='l_f3', at='l_p4.end+0.3')],
                actions=[_a(Af, 'sprint_to', to='chase_1', prop=obj, id='a_c1', emotion='excited'), _a(Af, 'sprint_to', to='corner_a', prop=obj, id='a_c2', at='a_c1.end'),
                         _a(P, 'sprint_to', to='chase_1m', id='a_p1', at='start+0.5', emotion='angry'), _a(P, 'sprint_to', to='corner_p', id='a_p2', at='a_p1.end'),
                         _a(F, 'sprint_to', to='chase_1l', id='a_f1', at='start+0.7'), _a(F, 'sprint_to', to='corner_f', id='a_f2', at='a_f1.end')],
                env=[dict(kind='npc_turn_heads', at='start+0.3'), dict(kind='dust_trail', at='start+0.3')], min_dur=5.0,
                camera=dict(coverage='chase', focus=Af, note='lead the runner, then trail the chasers, consistent screen direction left to right')),
           dict(id='b8', stage='complication', lines=[_t(Af, "Stay back! I'll drop it in the pond!", 'scared', 'warn', id='l_a5', at='start+0.2'),
                                                      _t(P, 'Please! Grandpa and I built it!', 'sad', 'plead', id='l_p5', at='l_a5.end+0.15')],
                actions=[_a(Af, 'turn_to', target=P, id='a_ct', at='start'), _a(Af, 'hold_up', prop=obj, id='a_ch', at='l_a5.start+0.4', to='pond_edge'), _a(P, 'plead', id='a_pl', at='l_p5.start', emotion='sad'),
                         _a(P, 'step_to', to='corner_p', id='a_ps2', at='l_p5.start+0.6'), _a(F, 'cower', id='a_fcw', at='l_a5.start+0.2')],
                reactions=[_a(Af, 'look_at', target=P, at='l_p5.start+0.3')], camera=dict(coverage='confrontation', focus=Af, note='stakes: rocket over the water, her pleading face, his shaking hands'))],
          env=[dict(kind='npc_turn_heads')], sound=['running footsteps on grass', 'panting', 'tension underscore rises'])
    # ---------------- scene 5: climax
    scene('s5_catch', 'climax', {Af: f'stop her taking the {O}... and escape his own shame', P: f'rescue the {O}', F: f'catch the {O}'},
          {P: dict(start='determined', end='scared'), Af: dict(start='scared', end='shocked'), F: dict(start='worried', end='determined')},
          beats=[
           dict(id='b9', stage='climax', lines=[_t(Af, f'Stop looking at me like that!', 'scared', 'panic', id='l_a6', at='start+0.2')],
                actions=[_a(P, 'step_to', to='tug_p', id='a_st', at='start'), _a(P, 'reach', target=Af, id='a_rr', at='a_st.end-0.25'), _a(P, 'pull', target=Af, prop=obj, id='a_pull', at='a_st.end+0.1'),
                         _a(Af, 'protect', prop=obj, id='a_prot', at='start'), _a(Af, 'stumble', id='a_trip', at='a_pull.contact-0.1'),
                         _a(Af, 'throw', prop=obj, to='catch_f', id='a_toss', at='a_trip.start+0.15', accident=True, flight=1.15), _a(Af, 'fall', id='a_fall', at='a_trip.end-0.2', to='fall_a'),
                         _a(P, 'react_hit', id='a_prx', at='a_trip.start+0.2', target=Af), _a(F, 'jump', id='a_dive', at='a_toss.release-0.15', to='catch_f'), _a(F, 'catch', prop=obj, id='a_catch', at='a_toss.release+0.75', to='catch_f')],
                env=[dict(kind='water_splash_hint', at='a_toss.release')], camera=dict(coverage='action_peak', focus=obj, note='the rocket leaves his hands: follow it through the air to the friend who dives for it'), min_dur=4.5),
           dict(id='b10', stage='climax', lines=[_t(F, f"I've got it!", 'excited', 'celebrate', id='l_f4', at='start+0.2')],
                actions=[_a(F, 'cheer', id='a_fc2', at='l_f4.start', prop=obj), _a(P, 'run_to', to='meet_catch', id='a_pr2', at='start+0.2', emotion='scared'), _a(Af, 'slump', id='a_as2', at='start+0.8')],
                reactions=[_a(Af, 'emote', emotion='shocked', at='start')], camera=dict(coverage='payoff', focus=F, note='friend holds the rocket up; reaction of protagonist; antagonist on the ground'))],
          sound=['impact: grass thump', 'gasp', 'music hits the peak and drops'])
    # ---------------- scene 6: resolution
    scene('s6_forgive', 'resolution', {P: f'get the {O} back and understand {An}', Af: 'stop pretending', F: 'make peace'},
          {P: dict(start='scared', end='smile'), Af: dict(start='shocked', end='happy'), F: dict(start='excited', end='happy')},
          beats=[
           dict(id='b11', stage='resolution', lines=[_t(F, f'Here, {Pn}. Safe and sound.', 'happy', 'inform', id='l_f5', at='start+0.3')],
                actions=[_a(F, 'give', prop=obj, to=P, id='a_give', at='l_f5.start-0.3'), _a(P, 'reach', target=F, id='a_rec', at='a_give.start+0.2'), _a(P, 'emote', emotion='smile', id='a_sm', at='a_give.end')],
                reactions=[_a(P, 'look_at', target=obj, at='a_give.receive')], env=[dict(kind='crowd_cheer', at='start')], camera=dict(coverage='exchange', focus=obj, note='hands pass the rocket: the object transfers on screen')),
           dict(id='b12', stage='resolution', lines=[_t(Af, "Mine doesn't even have an engine.", 'sad', 'confess', id='l_a7', at='start+0.25'),
                                                     _t(P, 'Then launch with us.', 'smile', 'comfort', id='l_p6', at='l_a7.end+0.15')],
                actions=[_a(Af, 'slump', id='a_sl', at='start', emotion='sad'), _a(P, 'walk_to', to='corner_a', id='a_pw2', at='start+0.6', prop=obj), _a(P, 'reach', target=Af, id='a_ph', at='l_p6.start+0.3'),
                         _a(Af, 'look_at', target=P, id='a_al', at='l_p6.start+0.4'), _a(Af, 'get_up', id='a_gu', at='l_p6.end-0.2'), _a(Af, 'emote', emotion='surprised', id='a_su', at='l_p6.start+0.4'), _a(F, 'step_to', to='leo_hold', id='a_fst', at='start+0.5')],
                camera=dict(coverage='emotional_turn', focus=Af, note='slow push-in on the rival\'s face as he confesses; her answer in a two-shot'), min_dur=3.4)],
          sound=['music softens', 'wind'])
    # ---------------- scene 7: ending (pay-off of the opening object and place)
    scene('s7_launch', 'ending', {P: f'launch the {O} with friends', Af: f'belong', F: 'enjoy the moment'},
          {P: dict(start='smile', end='excited'), Af: dict(start='happy', end='excited'), F: dict(start='happy', end='excited')},
          beats=[
           dict(id='b13', stage='ending', lines=[_t(F, 'Three!', 'excited', 'count', id='l_c3', at='start+0.6'), _t(Af, 'Two!', 'excited', 'count', id='l_c2', at='l_c3.end+0.15'), _t(P, 'One!', 'excited', 'count', id='l_c1', at='l_c2.end+0.15')],
                actions=[_a(P, 'walk_to', to='pad_p', prop=obj, id='a_w1', at='start'), _a(Af, 'walk_to', to='pad_a', id='a_w2', at='start+0.3'), _a(F, 'walk_to', to='pad_f', id='a_w3', at='start+0.2'),
                         _a(P, 'place', prop=obj, to='pad', id='a_place', at='a_w1.end'), _a(Af, 'look_at', target=obj, at='a_place.start'), _a(F, 'look_at', target=obj, at='a_place.start')],
                env=[dict(kind='crowd_gather', at='start')], camera=dict(coverage='ritual', focus=obj, note='three friends and the object on the pad: a symmetrical, calm frame before the launch'), min_dur=2.4),
           dict(id='b14', stage='ending', lines=[_t(P, 'Launch!', 'excited', 'celebrate', id='l_go', at='start+0.3')],
                actions=[_a(P, 'cheer', id='a_c1b', at='l_go.start', dur=3.6), _a(Af, 'cheer', id='a_c2b', at='l_go.start+0.4', dur=3.3), _a(F, 'cheer', id='a_c3b', at='l_go.start+0.6', dur=3.2)],
                env=[dict(kind='launch', prop=obj, at='start+0.6'), dict(kind='crowd_cheer', at='start+1.0')], sfx=[dict(kind='rocket_launch', at='start+0.6'), dict(kind='crowd_cheer', at='start+1.2')],
                camera=dict(coverage='payoff_wide', focus=obj, note='follow the rocket up from the three of them, then hold the wide of the whole field cheering'), min_dur=3.8)],
          sound=['music swells and resolves', 'rocket launch', 'crowd cheer'])
    sp = dict(version=2, title=bible['title'], logline=bible['logline'], bible=bible, site=bible['location'], props=props, characters=copy.deepcopy(bible['characters']), scenes=sc)
    for s in sp['scenes']: s['duration'] = round(estimate_duration(s), 1)
    return sp

def estimate_duration(scene):
    d = 0.
    for b in scene['beats']:
        t = sum(.4 * len(l['text'].split()) + .5 for l in b['lines']) + .7 * len(b['lines']); d += max(b.get('min_dur', 0.), t, 2.4)
    return d

# ------------------------------------------------------------------ validation
def _ids(b): return {x['id'] for x in b.get('lines', []) + b.get('actions', []) if 'id' in x}

def validate(sp, layout=None):
    """Returns problems. The core rule: every dialogue line must be visually staged (speaker business or listener reaction) and every named object must be on screen."""
    bad = []; cids = [c['id'] for c in sp['characters']]; pids = [p['id'] for p in sp['props']]; marks = (layout or {}).get('marks', {})
    stages_seen = []; beat_stages = []
    for sc in sp['scenes']:
        for k in REQUIRED_SCENE_KEYS:
            if k not in sc: bad.append(f"{sc.get('id')}: missing field {k}")
        stages_seen.append(sc['stage']); beat_stages += [b.get('stage', sc['stage']) for b in sc['beats']]
        for c in sc['characters']:
            if c not in cids: bad.append(f"{sc['id']}: unknown character {c}")
            if c not in sc['objectives']: bad.append(f"{sc['id']}: {c} has no objective")
            if c not in sc['emotions']: bad.append(f"{sc['id']}: {c} has no emotional state")
        for c, e in sc['emotions'].items():
            for k in ('start', 'end'):
                if e[k] not in A.ACTING: bad.append(f"{sc['id']}: {c} emotion {e[k]!r} has no acting definition")
        consecutive_talk = 0
        for b in sc['beats']:
            ids = _ids(b); lines = b.get('lines', []); acts = b.get('actions', []) + b.get('reactions', [])
            for x in lines + acts:
                if x['who'] not in cids: bad.append(f"{b['id']}: unknown speaker/actor {x['who']}")
            for a in b.get('actions', []) + b.get('reactions', []):
                if a['do'] not in A.VERBS: bad.append(f"{b['id']}: unknown verb {a['do']}"); continue
                for need in A.VERBS[a['do']].get('needs', []):
                    if need == 'prop' and not (a.get('prop') or a.get('target') in pids): bad.append(f"{b['id']}/{a.get('id')}: {a['do']} needs a prop")
                    if need == 'to' and not a.get('to'): bad.append(f"{b['id']}/{a.get('id')}: {a['do']} needs 'to'")
                    if need == 'target' and not a.get('target') and not a.get('to'): bad.append(f"{b['id']}/{a.get('id')}: {a['do']} needs a target")
                for key in ('to',):
                    v = a.get(key)
                    if isinstance(v, str) and marks and v not in marks and v not in cids and v not in pids: bad.append(f"{b['id']}/{a.get('id')}: mark {v!r} not in site layout")
                if a.get('prop') and a['prop'] not in pids: bad.append(f"{b['id']}: unknown prop {a['prop']}")
                at = a.get('at', 'start'); m = re.match(r'^([A-Za-z_0-9]+)(?:\.(start|end|contact|release))?', at)
                if m and m.group(1) not in ('start',) and m.group(1) not in ids: bad.append(f"{b['id']}/{a.get('id')}: timing refers to unknown id {m.group(1)}")
            for l in lines:
                if l['emotion'] not in A.ACTING: bad.append(f"{b['id']}/{l['id']}: emotion {l['emotion']!r} unknown")
                if len(l['text'].split()) > 14: bad.append(f"{b['id']}/{l['id']}: line longer than 14 words (caption readability)")
                bad += _stage_line(sc, b, l, sp, cids)
            consecutive_talk = consecutive_talk + 1 if (lines and not any(A.provides_business(a['do']) for a in b.get('actions', []))) else 0
            if consecutive_talk >= 2: bad.append(f"{sc['id']}: two talking-head beats in a row ({b['id']}): no physical business")
            if not b.get('camera', {}).get('coverage'): bad.append(f"{b['id']}: no camera requirement")
        if len(sc['beats']) and not any(b.get('env') or sc['environment_events'] for b in sc['beats']) and not sc['environment_events']: bad.append(f"{sc['id']}: no environmental event")
        if not sc['sound_requirements']: bad.append(f"{sc['id']}: no sound requirements")
    # whole-story checks
    want = ST.STAGES
    if list(dict.fromkeys(beat_stages)) != want: bad.append(f'beat stages {list(dict.fromkeys(beat_stages))} do not cover the nine-stage structure in order')
    bad += custody(sp)
    n_lines = sum(len(b.get('lines', [])) for s in sp['scenes'] for b in s['beats'])
    if n_lines < 8: bad.append(f'only {n_lines} dialogue lines')
    verbs = {a['do'] for s in sp['scenes'] for b in s['beats'] for a in b.get('actions', [])}
    for need in ('walk_to', 'run_to', 'sprint_to', 'snatch', 'catch', 'give', 'fall', 'cheer'):
        if need not in verbs: bad.append(f'story never uses {need}')
    return bad

def _stage_line(sc, b, l, sp, cids):
    """Visual staging check for one line."""
    bad = []; rule = INTENT_RULES.get(l.get('intent'))
    if not rule: return [f"{b['id']}/{l['id']}: unknown intent {l.get('intent')!r}"]
    acts = b.get('actions', []) + b.get('reactions', [])
    mine = [a['do'] for a in acts if a['who'] == l['who']]; others = [a['do'] for a in acts if a['who'] != l['who']]
    ok = any(v in rule['speaker'] for v in mine) or any(v in rule['listener'] for v in others)
    if not ok: bad.append(f"{b['id']}/{l['id']} ({l['intent']}): dialogue without visual staging; speaker verbs {mine}, listener verbs {others}, need one of {rule['speaker']} / {rule['listener']}")
    if l['emotion'] in FEAR and not any(a['do'] in ('cower', 'stumble', 'protect', 'look_at', 'step_to', 'dodge', 'react_hit', 'emote', 'run_to', 'sprint_to', 'fall', 'jump') for a in acts if True):
        bad.append(f"{b['id']}/{l['id']}: fear without body language or a noticing reaction")
    if l['emotion'] in FEAR and not any(a['who'] != l['who'] for a in acts) and len(sc['characters']) > 1: bad.append(f"{b['id']}/{l['id']}: frightened line has no second character noticing it")
    # named object must be visible in the scene
    for p in sp['props']:
        kind = p['kind']
        if re.search(rf'\b{kind}\b', l['text'], re.I) and p['id'] not in sc['props']: bad.append(f"{b['id']}/{l['id']}: mentions {kind} but no such prop is in the scene")
    return bad

def est_dur(item, t0=0.):
    """Duration estimate used for validation only (rbx_perform replaces it with TTS lengths and path geometry)."""
    if 'text' in item: return .4 * len(item['text'].split()) + .5
    if item.get('dur'): return item['dur']
    v = A.VERBS.get(item['do'])
    if v is None: return 1.0   # unknown verbs are reported by validate(); never crash the validator
    if v['kind'] == 'loco' and v.get('gait'): return 2.2
    return v.get('dur', .8)

def custody(sp):
    """Simulate who holds each prop through the whole film, in resolved time order. Every verb that moves a prop must be legal at that moment
    (a prop cannot vanish, be given by someone not holding it, or be used by someone who does not have it)."""
    import rbx_timing as T
    bad = []; hold = {p['id']: p['start'].get('held_by') for p in sp['props']}
    for sc in sp['scenes']:
        for c, cs in sc.get('cast_start', {}).items():
            if cs.get('holds'): hold[cs['holds']] = c
        for b in sc['beats']:
            try: res = T.resolve(b, 0., est_dur)
            except ValueError as e: bad.append(f"{b['id']}: {e}"); continue
            acts = sorted([r for r in res.values() if 'do' in r['item']], key=lambda r: r['t0'])
            for r in acts:
                a = r['item']; p = a.get('prop'); v = a['do']
                if not p or p not in hold or v not in A.VERBS: continue
                if v == 'pickup':
                    if hold[p] and hold[p] != a['who']: bad.append(f"{b['id']}: {a['who']} picks up {p} held by {hold[p]}")
                    hold[p] = a['who']
                elif v == 'catch':
                    hold[p] = a['who']
                elif v == 'snatch':
                    if hold[p] != a.get('from'): bad.append(f"{b['id']}: {a['who']} snatches {p} from {a.get('from')} but holder is {hold[p]}")
                    hold[p] = a['who']
                elif v == 'throw':
                    if hold[p] != a['who']: bad.append(f"{b['id']}: {a['who']} throws {p} but holds nothing (holder {hold[p]})")
                    hold[p] = None
                elif v in ('give', 'drop', 'place'):
                    if hold[p] != a['who']: bad.append(f"{b['id']}: {a['who']} {v}s {p} but holds nothing (holder {hold[p]})")
                    hold[p] = a.get('to') if v == 'give' else None
                elif v in ('hold', 'hold_up', 'protect', 'walk_to', 'run_to', 'sprint_to', 'step_to', 'cheer'):
                    if hold[p] != a['who']: bad.append(f"{b['id']}: {a['who']} uses {p} ({v}) without holding it (holder {hold[p]})")
    return bad

def summary(sp):
    return [dict(scene=s['id'], stage=s['stage'], beats=len(s['beats']), lines=sum(len(b.get('lines', [])) for b in s['beats']), actions=sum(len(b.get('actions', [])) for b in s['beats']), est=s['duration']) for s in sp['scenes']]
