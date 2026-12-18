"""Character design system: identity -> look dict. Every character comes from here (seeded, art-direction-bound, guaranteed distinct from a roster)."""
import random
from rbx_art import AD, clamp_look, C

ARCHETYPES = {  # silhouette + outfit families; the generator picks one per character so a roster never collapses to recolours
 'athlete': dict(top=['tank', 'tshirt'], bottom=['shorts', 'pants'], limb=(1.08, 1.14), height=(1.05, 1.12), hair=['buzz', 'short', 'spiky'], acc=['headband', 'cap'], pant_stripes=True),
 'student': dict(top=['jacket', 'tshirt_tucked'], bottom=['pants', 'skirt'], limb=(1, 1.04), height=(.94, 1.04), hair=['side_part', 'swept', 'ponytail', 'bangs'], acc=['bow', 'tie', 'glasses'], sleeve_stripes=True),
 'casual': dict(top=['hoodie', 'tshirt'], bottom=['pants', 'shorts'], limb=(1, 1.06), height=(.94, 1.06), hair=['messy', 'curly', 'swept', 'bun'], acc=['scarf', 'beanie', 'headphones']),
 'nerd': dict(top=['tshirt_tucked', 'tshirt'], bottom=['pants'], limb=(1, 1.02), height=(.9, 1.0), hair=['curly', 'side_part', 'short'], acc=['glasses', 'bowtie']),
 'cool': dict(top=['jacket', 'hoodie'], bottom=['pants'], limb=(1, 1.06), height=(1.0, 1.1), hair=['spiky', 'long', 'messy'], acc=['headphones', 'backpack', 'earrings']),
 'kid': dict(top=['hoodie', 'tank'], bottom=['shorts', 'pants'], limb=(1.02, 1.1), height=(.88, .94), hair=['bangs', 'short', 'bun'], acc=['duck_hood', 'beanie', 'bow']),
}

def design(seed, archetype=None, **override):
    """Deterministic look for `seed`. override keys replace generated ones (then art-direction clamped)."""
    r = random.Random(seed); V = AD['vocab']; arch = archetype or r.choice(list(ARCHETYPES)); A = ARCHETYPES[arch]
    shirt = r.choice(V['palette']); pants = r.choice(V['bottom_colors'])
    look = dict(v=2, seed=seed, archetype=arch, skin=r.choice(V['skin']), top=r.choice(A['top']), bottom=r.choice(A['bottom']), shirt=shirt, sleeve=shirt,
                accent=r.choice([c for c in V['palette'] if c != shirt]), pants=pants, shoes=r.choice(V['bottom_colors'] + [[.95, .95, .95]]),
                eyes=r.choice(['classic', 'classic', 'anime']), iris=[r.uniform(.1, .55), r.uniform(.2, .5), r.uniform(.3, .85)],
                hair=dict(style=r.choice(A['hair']), color=r.choice(V['hair_colors'])),
                head=[r.uniform(*C['head_scale']['w']), r.uniform(*C['head_scale']['h']), r.uniform(*C['head_scale']['d'])],
                limb=[r.uniform(*A['limb'])] * 2, height=r.uniform(*A['height']),
                eye_gap=r.uniform(*C['eye_gap']), eye_s=r.uniform(*C['eye_scale']), brow_t=r.uniform(*C['brow_thickness']), mouth_w=r.uniform(*C['mouth_width']))
    if A.get('sleeve_stripes') and look['top'] == 'jacket': look['sleeve'] = [.93, .93, .9]; look['sleeve_stripes'] = True
    if A.get('pant_stripes') and look['bottom'] == 'pants': look['pant_stripes'] = True
    acc = r.sample(A['acc'], r.randint(1, 2))
    if 'cap' in acc and look['hair']['style'] in ('spiky', 'curly', 'bun', 'long', 'ponytail'): acc.remove('cap')  # cap would swallow the hair volume
    if 'beanie' in acc and look['hair']['style'] in ('spiky', 'curly', 'bun', 'ponytail'): acc.remove('beanie')
    if 'duck_hood' in acc: acc = ['duck_hood', 'duck_pendant']; look['top'] = 'hoodie'; look['shirt'] = look['sleeve'] = look['pants'] = [.98, .82, .1]
    look['accessories'] = acc
    look.update(override)
    return clamp_look(look)

def traits(look):
    return dict(skin=tuple(round(x, 1) for x in look['skin']), shirt=tuple(round(x, 1) for x in look['shirt']), hair=look['hair']['style'], haircol=tuple(round(x, 1) for x in look['hair']['color']),
                top=look.get('top'), bottom=look.get('bottom', 'pants'), acc=tuple(sorted(look.get('accessories', []))), eyes=look.get('eyes', 'classic'),
                height=round(look.get('height', 1) * 10), head=tuple(round(x * 6) for x in look.get('head', (1, 1, 1))))

def different(a, b):
    ta, tb = traits(a), traits(b); return [k for k in ta if ta[k] != tb[k]]

import colorsys
HAIR_FAMILY = dict(buzz='flat', short='flat', side_part='flat', swept='flat', bangs='flat', messy='volume', curly='volume', spiky='volume', long='long', ponytail='long', bun='long')
def hue_family(rgb):
    h, s_, v = colorsys.rgb_to_hsv(*[min(1, max(0, c)) for c in rgb[:3]]); h *= 360
    if s_ < .2 or v < .2: return 'dark' if v < .35 else 'neutral'
    return 'pink' if (h >= 320 or h < 8) and v > .75 else 'red' if (h >= 340 or h < 20) else 'orange' if h < 42 else 'yellow' if h < 70 else 'green' if h < 160 else 'teal' if h < 200 else 'blue' if h < 260 else 'purple'

def roster_clash(L, o):
    """Palette/silhouette bias rules between two roster members (part of distinct_roster)."""
    if hue_family(L['shirt']) == hue_family(o['shirt']) and hue_family(L['shirt']) not in ('neutral', 'dark'): return 'same shirt hue family'
    if HAIR_FAMILY[L['hair']['style']] == HAIR_FAMILY[o['hair']['style']] and hue_family(L['hair']['color']) == hue_family(o['hair']['color']): return 'same hair family+colour'
    return None

def distinct_roster(n, seed0=100, archetypes=None):
    """n looks, every pair differs in >= min_traits_different traits INCLUDING a silhouette trait (hair/top/bottom/acc/height/head). Re-rolls on collision."""
    out, s = [], seed0; need = C['min_traits_different']; sil = {'hair', 'top', 'bottom', 'acc', 'height', 'head'}
    while len(out) < n:
        arch = (archetypes or list(ARCHETYPES))[len(out) % len(archetypes or ARCHETYPES)]; L = design(s, arch); s += 1
        pinks = sum('pink' in (hue_family(o['shirt']), hue_family(o['hair']['color'])) for o in out)
        if pinks and 'pink' in (hue_family(L['shirt']), hue_family(L['hair']['color'])) and n <= 8: continue  # pink bias: at most one pink item per roster
        if s - seed0 < 300 and any(roster_clash(L, o) for o in out): continue
        if all(len(different(L, o)) >= need and sil & set(different(L, o)) for o in out): out.append(L)
        if s > seed0 + 500: raise RuntimeError('cannot build a distinct roster')
    return out

def resolve(c):
    """Character entry -> look. {design:{seed,archetype,override}} is expanded here; an explicit look is only clamped."""
    if 'design' in c: d = c['design']; return design(d['seed'], d.get('archetype'), **d.get('override', {}))
    return clamp_look(c['look']) if c.get('look', {}).get('v', 1) >= 2 else c.get('look')
