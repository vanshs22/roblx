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

def plan_camera(beat_type, is_frozen=False, is_dialogue=False, is_action=False):
    """Planning pass: decide flowing camera or cut, movement, and why.
    Call this while drafting the story, before writing the picture.
    Flowing camera moves toward the subject or what is being talked about. Motion must be smooth."""
    cam, intent = suggest_camera(beat_type, is_frozen=is_frozen)
    if is_frozen:
        return {'camera': 'side', 'style': 'smooth short orbit or hold', 'why': 'faces must stay visible on frozen pair', 'motion': 'smooth'}
    if is_dialogue:
        return {'camera': 'over', 'style': 'smooth short character swing or OTS', 'why': 'moves to the speaker or what is talked about', 'motion': 'smooth'}
    if is_action:
        return {'camera': 'fist', 'style': 'hard cut to close', 'why': 'deed must read clearly', 'motion': 'cut'}
    if beat_type in ('emotion', 'reveal', 'react'):
        return {'camera': cam, 'style': 'smooth flowing push or dolly toward the face', 'why': 'hold and push on the feeling', 'motion': 'smooth'}
    return {'camera': cam, 'style': 'smooth motivated move toward subject', 'why': intent, 'motion': 'smooth'}

def continuous_or_cut(beat_type, is_action=False, is_emotion=False):
    """When to use continuous movement vs hard cut. Flowing motion is smooth and follows the subject."""
    if is_action:
        return 'hard cut', 'impact reads better as a cut to close'
    if is_emotion or beat_type in ('reveal', 'emotion'):
        return 'flowing smooth', 'push or hold keeps the feeling and moves toward the face'
    if beat_type == 'dialogue':
        return 'smooth short swing', 'moves to the speaker or what is talked about'
    return 'smooth motivated move', 'camera follows attention; stays still only when the moment needs a hold'

def look_decision(tone='cinematic'):
    """Suggest a look decision from materials."""
    m = load_materials()
    presets = m.get('lighting_presets', {})
    key = 'night' if 'night' in tone or 'haunted' in tone else 'day'
    if 'anime' in tone or 'fight' in tone:
        key = 'anime_fight'
    if 'haunted' in tone or 'dark' in tone:
        key = 'haunted'
    return {'lighting_key': key, 'preset': presets.get(key, {}), 'notes': m.get('look', {})}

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
    plan = plan_camera(beat_type, is_frozen=is_frozen)
    return f"camera: {plan['camera']} ({plan['style']}). why: {plan['why']}. motion: {plan.get('motion', 'smooth')}. secondary: hair/cloak if present. faces readable."
