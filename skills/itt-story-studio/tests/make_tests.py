"""Test scenes for movement, props, handover, action and cuts. python3 make_tests.py <engine>
Each writes a Short folder v2_<name>: one performance (scene.json) and shots that are windows on it."""
import json, os, shutil, sys

ENGINE = os.path.abspath(sys.argv[1])
SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAST = json.load(open(f'{SKILL}/stories/king_presents.json')).get('cast_file') or f'{ENGINE}/king_presents/cast.json'

YARD = {'ground': [{'surface': 'grass', 'size': [80, 80], 'at': [0, 0]}, {'surface': 'paving', 'size': [16, 6], 'at': [0, 1.2], 'lift': 0.004}], 'backdrop': [{'kind': 'hills', 'at': [0, -30]}]}


def make(name, scene, shots):
    d = f'{ENGINE}/v2_{name}'
    os.makedirs(f'{d}/shots', exist_ok=True)
    shutil.copy(CAST, f'{d}/cast.json')
    long = shots[-1][0]
    json.dump({'voice_seconds': long, 'words': []}, open(f'{d}/words.json', 'w'))
    json.dump(YARD, open(f'{d}/yard.json', 'w'))
    json.dump(scene, open(f'{d}/scene.json', 'w'), indent=1)
    since, out = 0, []
    for i, (end, camera) in enumerate(shots):
        shot = f's{i + 1:02d}'
        json.dump({'scene': 'scene.json', 'scene_from': since, 'camera': camera}, open(f'{d}/shots/{shot}.json', 'w'), indent=1)
        out.append({'name': shot, 'file': f'shots/{shot}.json', 'starts_at': since})
        since = end
    json.dump({'name': f'v2_{name}', 'words': 'words.json', 'cast': 'cast.json', 'hold_after': 0, 'auto_sounds': True, 'shots': out}, open(f'{d}/short.json', 'w'), indent=1)


def fig(who, at, facing, moves, faces=None):
    return {'who': who, 'at': at, 'facing': facing, 'moves': [dict(at=t, move=m, **(kw[0] if kw else {})) for t, m, *kw in moves], 'faces': faces or [[0, 'smile']]}


def scene(figures, things=(), events=()):
    return {'place': '../yard.json', 'time': 'noon', 'figures': figures, 'things': list(things), 'events': [{'at': t, 'what': w} for t, w in events]}


def cam(focus, *keys, **more):
    return {'keys': [{'at': t, 'from': a, 'look': b, 'fov': fov, 'focus': focus} for t, a, b, fov in keys], **more}


# A: every way of getting about
make('a_move', scene([fig('mia', [-3.4, 1], 90, [
    (0, 'stand'), (0.8, 'walk', {'to': [-1.2, 1]}), (2.7, 'run', {'to': [2.4, 1], 'speed': 3.4}), (4.2, 'run', {'to': [-0.2, 2.2], 'speed': 4.4}),
    (5.4, 'jump'), (6.9, 'fall'), (8.3, 'get_up'), (9.9, 'turn', {'facing': 0}), (10.5, 'wave', {'hand': 'right'})],
    [[0, 'smile'], [6.95, 'shock'], [8.4, 'determined'], [10.3, 'happy']])], events=[(6.9, 'she trips'), (8.3, 'she gets up'), (10.2, 'she sees a friend')]),
    [(12.2, cam('mia', (0, [-3.2, 1.7, 8.4], [-3.1, 0.95, 1], 34), (0.8, [-3.0, 1.7, 8.4], [-2.9, 0.95, 1], 34), (2.7, [-1.0, 1.7, 8.4], [-1.0, 0.95, 1], 34), (3.6, [2.0, 1.7, 8.4], [2.1, 0.95, 1], 34), (4.2, [2.0, 1.7, 8.4], [2.0, 0.95, 1], 34), (5.4, [0, 1.7, 8.4], [-0.1, 1.0, 1.6], 34)))])

# B: a heavy box, picked up, carried, set down, picked up again
make('b_box', scene([fig('mia', [-2.6, 1], 90, [
    (0, 'stand'), (0.5, 'walk', {'to': [-1.6, 1]}), (1.7, 'pick_up', {'thing': 'box'}), (3.1, 'walk', {'to': [1.0, 1]}), (5.5, 'put_down', {'thing': 'box', 'to': [1.68, 1]}),
    (7.0, 'nod'), (7.9, 'pick_up', {'thing': 'box'}), (9.4, 'turn', {'facing': 0})], [[0, 'determined'], [6.8, 'happy']])],
    [{'thing': 'crate', 'name': 'box', 'at': [-0.92, 1], 'scale': 0.62, 'weight': 0.7}], [(6.7, 'the box is down')]),
    [(10.8, cam('mia', (0, [-2.0, 1.5, 7.2], [-2.0, 0.8, 1], 34), (3.1, [-1.0, 1.5, 7.2], [-1.0, 0.8, 1], 34), (5.4, [1.2, 1.5, 7.2], [1.1, 0.8, 1], 34)))])

# C: a trophy goes from one pair of hands to the other
make('c_hand', scene([
    fig('mia', [-2.1, 1], 90, [(0, 'stand'), (0.4, 'walk', {'to': [-0.55, 1]}), (2.5, 'hand_over', {'thing': 'cup', 'who': 'king'}), (4.6, 'clap')], [[0, 'happy']]),
    fig('king', [2.0, 1], -90, [(0, 'stand'), (0.7, 'walk', {'to': [0.55, 1]}), (4.7, 'turn', {'facing': 0}), (5.2, 'hold_up', {'for': 2})], [[0, 'stern'], [3.4, 'surprised'], [4.8, 'happy']])],
    [{'thing': 'trophy', 'name': 'cup', 'held_by': 'mia', 'weight': 0.35, 'carry': 'both'}], [(3.3, 'he has it'), (4.7, 'he shows it')]),
    [(7.4, cam('mia', (0, [0, 1.6, 13.5], [0, 1.0, 1], 38), (2.2, [0, 1.6, 8.6], [0, 1.05, 1], 34)))])

# D/G: throw and catch, over three cuts inside one performance
make('g_cuts', scene([
    fig('mia', [-1.6, 1], 90, [(0, 'stand'), (0.7, 'throw', {'thing': 'ball', 'who': 'guard', 'flight': 0.7}), (3.0, 'cheer'), (4.4, 'walk', {'to': [-0.4, 1.4]})], [[0, 'happy']]),
    fig('guard', [1.6, 1], -90, [(0, 'stand'), (3.0, 'laugh'), (4.6, 'throw', {'thing': 'ball', 'to': [3.6, 2.6], 'flight': 0.6})], [[0, 'smile'], [2.0, 'happy']])],
    [{'thing': 'ball', 'name': 'ball', 'held_by': 'mia', 'carry': 'both'}], [(1.9, 'he catches it')]),
    [(1.5, cam('mia', (0, [-0.2, 1.5, 4.4], [-1.3, 1.1, 1], 34))), (3.0, cam('guard', (0, [0.4, 1.5, 4.6], [1.3, 1.1, 1], 34))), (6.6, cam('guard', (0, [0.4, 1.7, 9.6], [0.6, 0.9, 1], 36)))])

# E: a fight with contact, a fall and a recovery
make('e_fight', scene([
    fig('guard', [-0.66, 1], 90, [(0, 'guard'), (0.9, 'punch', {'target': 'king'}), (2.2, 'punch', {'target': 'king', 'hand': 'left'}), (3.9, 'hit'), (4.25, 'fall'), (6.2, 'get_up'), (7.7, 'guard')], [[0, 'angry'], [3.95, 'shock'], [6.4, 'angry']]),
    fig('king', [0.66, 1], -90, [(0, 'guard'), (1.0, 'block'), (2.25, 'dodge', {'hand': 'left'}), (3.5, 'punch', {'target': 'guard'})], [[0, 'determined']])],
    events=[(3.86, 'the punch lands'), (6.2, 'he gets up')]),
    [(8.6, cam('guard', (0, [0.5, 1.35, 8.4], [0, 1.0, 1], 34), (3.4, [0.1, 1.3, 8.8], [-0.4, 0.95, 1], 36)))])
