"""Beat timing resolver (pure python). Turns the screenplay's relative 'at' anchors into absolute times.
anchor grammar:  start[+-x] | <id>[.start|.end|.<event>][+-x]     (events come from rbx_actions.VERBS[verb]['events'], e.g. contact, release, attach, land)
resolve(beat, t0, dur_fn, ev_fn) -> {id: dict(t0, t1, dur, events{name:t})}   -- dur_fn(item, t_start) supplies each item's duration (TTS length, path length / speed, ...)
Dependencies are resolved depth-first; a cycle raises ValueError (the screenplay validator reports it before rendering).
"""
import re
import rbx_actions as A

_PAT = re.compile(r'^(start|[A-Za-z_][A-Za-z_0-9]*)(?:\.([A-Za-z_]+))?\s*([+-]\s*[\d.]+)?$')

def parse(at):
    m = _PAT.match(at.strip()) if isinstance(at, str) else None
    if not m: raise ValueError(f'bad timing anchor {at!r}')
    ref, ev, off = m.group(1), m.group(2), m.group(3); return ref, ev, float(off.replace(' ', '')) if off else 0.

def items_of(beat): return list(beat.get('lines', [])) + list(beat.get('actions', [])) + list(beat.get('reactions', []))

def events_for(item, dur):
    """Event times (relative to item start) for an action/reaction; lines have 'start','end'."""
    ev = dict(start=0., end=dur)
    if 'do' in item:
        for k, f in A.VERBS.get(item['do'], {}).get('events', {}).items(): ev[k] = dur * f
    return ev

def resolve(beat, t0, dur_fn):
    items = {i['id']: i for i in items_of(beat) if 'id' in i}; out = {}; stack = []; prev_line_end = [t0]
    anon = [i for i in items_of(beat) if 'id' not in i]
    for n, i in enumerate(anon): i['id'] = f"_{beat['id']}_{n}"; items[i['id']] = i
    def place(iid):
        if iid in out: return out[iid]
        if iid in stack: raise ValueError(f'timing cycle through {stack + [iid]}')
        stack.append(iid); it = items[iid]; at = it.get('at')
        if at is None: ts = t0
        else:
            ref, ev, off = parse(at)
            if ref == 'start': ts = t0 + off
            else:
                if ref not in items: raise ValueError(f'{iid}: timing refers to unknown id {ref}')
                r = place(ref)
                if ev and ev not in r['events']: raise ValueError(f'{iid}: {ref} has no event {ev!r} (has {sorted(r["events"])})')
                ts = r['t0'] + r['events'].get(ev or 'start', 0.) + off
        d = dur_fn(it, ts); e = events_for(it, d); out[iid] = dict(t0=ts, t1=ts + d, dur=d, events={k: v for k, v in e.items()}, item=it); stack.pop(); return out[iid]
    for iid in items: place(iid)
    return out

def event_time(r, name): return r['t0'] + r['events'][name]

def beat_end(res, t0): return max([r['t1'] for r in res.values()] + [t0])
