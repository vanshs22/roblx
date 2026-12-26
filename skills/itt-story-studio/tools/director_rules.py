"""Safe helper for tool enforcement. Load grammar, materials, and animation notes.
Call these functions from attention.py or tell.py when a picture has no explicit camera or when building production notes.
Does not modify existing behavior until explicitly called."""
import json, pathlib

LIB = pathlib.Path(__file__).resolve().parent.parent / 'library'

def load_grammar():
    p = LIB / 'camera_grammar.json'
    return json.loads(p.read_text()) if p.exists() else {}

def load_materials():
    p = LIB / 'materials.json'
    return json.loads(p.read_text()) if p.exists() else {}

def load_animation():
    p = LIB / 'animation_notes.json'
    return json.loads(p.read_text()) if p.exists() else {}

def suggest_camera(beat_type, has_partner=False, is_frozen=False):
    """Return a preferred camera word or intent based on beat type."""
    g = load_grammar()
    rules = g.get('selection_rules', [])
    if is_frozen:
        return 'side', 'frozen_pair side angle (faces visible)'
    mapping = {
        'dialogue': 'over',
        'talk': 'over',
        'emotion': 'dolly_in',
        'react': 'face',
        'reveal': 'reveal',
        'action': 'fist',
        'punch': 'fist',
        'opening': 'face',
        'open': 'crane_down',
        'crowd': 'mid',
        'walk': 'side_tracking',
        'tracking': 'backward_tracking',
    }
    cam = mapping.get(beat_type, 'mid')
    intent = next((r for r in rules if beat_type in r.lower()), f'preferred {cam} for {beat_type}')
    return cam, intent

def material_note(surface='cloth', emission=None):
    m = load_materials()
    note = m.get('surfaces', {}).get(surface, {}).get('notes', '')
    if emission:
        note += ' ' + m.get('emission', {}).get(emission, {}).get('notes', '')
    return note.strip()

def animation_note(has_cloak=False, has_hair=False, is_impact=False):
    a = load_animation()
    notes = []
    if has_hair: notes.append(a.get('secondary', {}).get('hair', ''))
    if has_cloak: notes.append(a.get('secondary', {}).get('cloak', ''))
    if is_impact: notes.append(a.get('timing', {}).get('hit_stop', ''))
    return ' '.join(notes).strip()

def production_note(beat_type, is_frozen=False, has_partner=False):
    """Short production note for a picture."""
    cam, intent = suggest_camera(beat_type, has_partner, is_frozen)
    return f'camera: {cam} ({intent}). secondary: hair/cloak if present. faces readable.'
