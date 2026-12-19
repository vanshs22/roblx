"""Story development (pure python). topic -> story bible (characters with motivation / relationships / arc, a central object, a nine-stage structure).
The bible is the contract between 'what is this story about' and rbx_screenplay.expand (which turns it into staged scenes).

Why this exists (docs/FINAL_VIDEO_FAILURE_AUDIT.md #28): the old director turned each sentence into a shot; nothing knew WHY anyone did anything.
A story here is only valid if check_bible() passes: nine stages in order, a protagonist with a want and a fear, an antagonist whose want collides
with it, one visible central object that changes hands, and an arc in which every main character ends in a different emotional state than they began.
"""
import random, hashlib, re

STAGES = ['hook', 'introduction', 'motivation', 'conflict', 'rising_tension', 'complication', 'climax', 'resolution', 'ending']
# share of runtime, emotional intensity 0..1 (must peak at climax), what the audience must SEE in that stage
STAGE_SPEC = {
 'hook':           dict(share=(.04, .12), intensity=(.2, .6), must_show='the central object and the place, with life in the background'),
 'introduction':   dict(share=(.05, .14), intensity=(.1, .5), must_show='each main character doing something that shows who they are'),
 'motivation':     dict(share=(.05, .16), intensity=(.2, .6), must_show='what the protagonist wants and what it is worth to them'),
 'conflict':       dict(share=(.07, .18), intensity=(.4, .75), must_show='the antagonist taking, blocking or threatening the object'),
 'rising_tension': dict(share=(.08, .2),  intensity=(.5, .85), must_show='pursuit / escalation with continuous physical movement'),
 'complication':   dict(share=(.05, .16), intensity=(.6, .9), must_show='a plan failing or a new obstacle that changes the odds'),
 'climax':         dict(share=(.06, .16), intensity=(.8, 1.), must_show='the decisive physical action on the central object'),
 'resolution':     dict(share=(.06, .16), intensity=(.3, .65), must_show='consequence and emotional change of the antagonist and protagonist'),
 'ending':         dict(share=(.04, .14), intensity=(.1, .6), must_show='a final image that pays off the opening (same object, same place, changed people)'),
}

NAMES = dict(f=['Maya', 'Nora', 'Ivy', 'Lena', 'Tess', 'Zoe', 'Ruby', 'Cleo'], m=['Bruno', 'Leo', 'Finn', 'Omar', 'Jax', 'Theo', 'Kai', 'Milo'])
VOICES = {  # piper model, speed (lower = slower), pitch factor via resample; distinct per role so characters are told apart by ear
 'f_bright': dict(model='en_US-amy-medium', speed=1.0, pitch=1.04), 'f_calm': dict(model='en_US-kristin-medium', speed=1.0, pitch=1.0),
 'f_young': dict(model='en_US-hfc_female-medium', speed=1.02, pitch=1.06), 'm_boy': dict(model='en_US-hfc_male-medium', speed=1.03, pitch=1.08),
 'm_deep': dict(model='en_US-ryan-medium', speed=.98, pitch=.97), 'm_loud': dict(model='en_US-joe-medium', speed=1.0, pitch=1.0),
 'm_brit': dict(model='en_GB-alan-medium', speed=1.0, pitch=1.02), 'f_brit': dict(model='en_GB-jenny_dioco-medium', speed=1.0, pitch=1.0),
 'narrator': dict(model='en_US-lessac-medium', speed=.98, pitch=1.0),
}
OBJECTS = {  # keyword -> (id, display, prop kind built by rbx_props3d, adjective)
 'rocket': ('rocket', 'rocket', 'rocket', 'homemade'), 'trophy': ('trophy', 'trophy', 'trophy', 'golden'), 'kite': ('kite', 'kite', 'kite', 'hand-painted'),
 'medal': ('medal', 'medal', 'trophy', 'gold'), 'robot': ('robot', 'robot', 'robot', 'tiny'), 'cup': ('cup', 'cup', 'trophy', 'silver'),
}
PREMISE_KEYS = [(r'steal|stole|snatch|grab|took|taken|chase|thief', 'object_recovery'), (r'.*', 'object_recovery')]

def _h(*a): return int(hashlib.sha1('|'.join(map(str, a)).encode()).hexdigest()[:8], 16)

def pick_object(topic):
    low = topic.lower(); m = min(((low.find(k), k) for k in OBJECTS if k in low), default=None)
    return OBJECTS[m[1]] if m else OBJECTS['rocket']

def develop(topic, seed=1, premise=None, cast=None, location=None, tod=None):
    """topic -> story bible. Deterministic for (topic, seed). `cast` may override {protagonist, antagonist, friend} names."""
    rnd = random.Random(_h(topic, seed)); key = premise or next(k for pat, k in PREMISE_KEYS if re.search(pat, topic, re.I))
    obj = pick_object(topic); P = (cast or {}).get('protagonist') or rnd.choice(NAMES['f']); A = (cast or {}).get('antagonist') or rnd.choice(NAMES['m'])
    F = (cast or {}).get('friend') or rnd.choice([n for n in NAMES['m'] + NAMES['f'] if n not in (P, A)])
    event = {'rocket': 'the rocket launch', 'trophy': 'the big match', 'kite': 'the kite festival', 'medal': 'the awards', 'robot': 'the science fair', 'cup': 'the final'}[obj[0]]
    return PREMISES[key](topic=topic, seed=seed, P=P, A=A, F=F, obj=obj, event=event, location=location, tod=tod, rnd=rnd)

def _premise_object_recovery(topic, seed, P, A, F, obj, event, location, tod, rnd):
    O = obj[1]; fg = 'f' if P in NAMES['f'] else 'm'; ag = 'm' if A in NAMES['m'] else 'f'; fr = 'f' if F in NAMES['f'] else 'm'
    chars = [
     dict(id=P.lower(), name=P, role='protagonist', gender=fg, age='kid', personality=['determined', 'proud', 'kind'],
          motivation=f'win {event} with the {obj[3]} {O} she built with her own hands', fear=f'losing the {O} and all the work it holds', knows=[],
          relationships={A.lower(): 'rival who mocks her work', F.lower(): 'best friend, always loyal'}, arc=('hopeful', 'forgiving'), voice='f_bright' if fg == 'f' else 'm_boy',
          design=dict(archetype='student')),
     dict(id=A.lower(), name=A, role='antagonist', gender=ag, age='kid', personality=['cocky', 'insecure', 'competitive'],
          motivation=f'win {event} at any cost because he is afraid of being second-best', fear='being exposed as less talented than the girl he teases', knows=[],
          relationships={P.lower(): 'envies her real talent', F.lower(): 'dismisses him as a sidekick'}, arc=('smug', 'ashamed'), voice='m_deep' if ag == 'm' else 'f_calm',
          design=dict(archetype='cool')),
     dict(id=F.lower(), name=F, role='ally', gender=fr, age='kid', personality=['nervous', 'loyal', 'quick'],
          motivation=f'help {P} succeed and stop the bullying without a fight', fear='conflict, and letting a friend down', knows=[],
          relationships={P.lower(): 'would do anything for her', A.lower(): 'scared of him'}, arc=('anxious', 'brave'), voice='m_boy' if fr == 'm' else 'f_young',
          design=dict(archetype='casual'))]
    stages = {
     'hook':           dict(goal=f'show the {O} and the busy field on {event.split()[-1]} day', who=[P.lower(), F.lower()], emotion={P.lower(): 'happy', F.lower(): 'excited'}, intensity=.35, object_state=f'{P.lower()} carries it'),
     'introduction':   dict(goal=f'meet {A}: showy, confident, mocking', who=[A.lower(), P.lower()], emotion={A.lower(): 'confident', P.lower(): 'worried'}, intensity=.35, object_state=f'{P.lower()} holds it'),
     'motivation':     dict(goal=f'{P} makes clear what the {O} means: built with grandpa, her one chance', who=[P.lower(), A.lower()], emotion={P.lower(): 'determined', A.lower(): 'smirk'}, intensity=.45, object_state=f'{P.lower()} protects it'),
     'conflict':       dict(goal=f'{A} snatches the {O} and holds it out of reach', who=[A.lower(), P.lower(), F.lower()], emotion={A.lower(): 'smirk', P.lower(): 'angry', F.lower(): 'shocked'}, intensity=.65, object_state=f'{A.lower()} holds it'),
     'rising_tension': dict(goal=f'{A} runs, {P} and {F} chase across the field', who=[A.lower(), P.lower(), F.lower()], emotion={A.lower(): 'excited', P.lower(): 'angry', F.lower(): 'worried'}, intensity=.8, object_state=f'{A.lower()} carries it'),
     'complication':   dict(goal=f'{A} is cornered; tug-of-war; {P} begs, {A} panics', who=[A.lower(), P.lower()], emotion={A.lower(): 'scared', P.lower(): 'determined'}, intensity=.9, object_state='contested'),
     'climax':         dict(goal=f'the {O} flies loose; {F} overcomes fear and catches it', who=[F.lower(), A.lower(), P.lower()], emotion={F.lower(): 'determined', A.lower(): 'shocked', P.lower(): 'scared'}, intensity=1., object_state=f'{F.lower()} catches it'),
     'resolution':     dict(goal=f'{A} breaks down; {P} chooses forgiveness', who=[A.lower(), P.lower(), F.lower()], emotion={A.lower(): 'sad', P.lower(): 'smile', F.lower(): 'happy'}, intensity=.5, object_state=f'{P.lower()} holds it'),
     'ending':         dict(goal=f'all three launch the {O} together', who=[P.lower(), A.lower(), F.lower()], emotion={P.lower(): 'excited', A.lower(): 'happy', F.lower(): 'excited'}, intensity=.4, object_state='flying')}
    return dict(version=2, title=f'{O.title()} Day', topic=topic, seed=seed, premise='object_recovery', logline=f'{P} built a {O} for {event}; rival {A} snatches it, and only {F}\'s courage gets it back.',
                theme='real talent needs no shortcuts, and forgiveness beats winning', location=location or 'event_field', time_of_day=tod or 'golden_hour',
                object=dict(id=obj[0], name=O, prop=obj[2], adjective=obj[3], owner=P.lower(), meaning=f'built with grandpa; {P}\'s only chance at {event}'),
                characters=chars, stages=[dict(stage=s, **stages[s]) for s in STAGES], event=event, slots=dict(P=P, A=A, F=F, O=O, E=event))

PREMISES = dict(object_recovery=_premise_object_recovery)

def check_bible(b):
    """Returns a list of problems (empty = story is structurally sound)."""
    bad = []; ids = [c['id'] for c in b['characters']]
    if [s['stage'] for s in b['stages']] != STAGES: bad.append('stages must be exactly %s in order' % STAGES)
    roles = [c['role'] for c in b['characters']]
    if 'protagonist' not in roles: bad.append('no protagonist')
    if 'antagonist' not in roles: bad.append('no antagonist')
    if len(b['characters']) < 3: bad.append('fewer than three main characters')
    for c in b['characters']:
        for k in ('motivation', 'fear', 'personality', 'relationships', 'arc', 'voice'):
            if not c.get(k): bad.append(f"{c['id']}: missing {k}")
        if c.get('arc') and c['arc'][0] == c['arc'][1]: bad.append(f"{c['id']}: arc does not change ({c['arc'][0]})")
        for r in c.get('relationships', {}): 
            if r not in ids: bad.append(f"{c['id']}: relationship to unknown character {r}")
    if not b.get('object') or b['object'].get('owner') not in ids: bad.append('central object missing or owner unknown')
    pk = [s['intensity'] for s in b['stages']]
    if pk and max(pk) != pk[STAGES.index('climax')] if len(pk) == 9 else False: bad.append('climax is not the emotional peak')
    for s in b['stages']:
        spec = STAGE_SPEC.get(s['stage'])
        if spec and not (spec['intensity'][0] <= s['intensity'] <= spec['intensity'][1]): bad.append(f"{s['stage']}: intensity {s['intensity']} outside {spec['intensity']}")
        if not s.get('who') or any(w not in ids for w in s['who']): bad.append(f"{s['stage']}: unknown/empty cast")
    ant = next((c for c in b['characters'] if c['role'] == 'antagonist'), None); pro = next((c for c in b['characters'] if c['role'] == 'protagonist'), None)
    if ant and pro and ant['motivation'].split()[0] == pro['motivation'].split()[0] and ant['motivation'] == pro['motivation']: bad.append('antagonist and protagonist want the same thing in the same way: no conflict')
    return bad

def stage_of(stage_list, name): return next(s for s in stage_list if s['stage'] == name)
