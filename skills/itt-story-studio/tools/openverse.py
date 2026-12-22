#!/usr/bin/env python3
"""Free music and ambience with the paperwork. usage: openverse.py "forest birds" <slug> [--longest 180]
Looks on Openverse for cc0, public domain and cc-by audio only, asks for the record again to confirm its licence, downloads it to library/audio/<slug>.*
and writes <slug>.json (title, creator, licence, source, attribution). soundtrack.py uses it and prints the credit. exit 75 = Openverse asks us to wait.   selftest: --selftest"""
import json, pathlib, subprocess, sys, urllib.parse
LIB = pathlib.Path(__file__).resolve().parent.parent / 'library/audio'; API = 'https://api.openverse.org/v1/audio/'; FREE = {'cc0', 'pdm', 'by'}

def get(url, out=None):
    r = subprocess.run(['curl', '-sS', '-L', '-m', '60', '-A', 'story-studio/1.0', '-w', '\n%{http_code}', *(['-o', str(out)] if out else []), url], capture_output=True, text=True); body, code = r.stdout.rsplit('\n', 1)
    if code == '429': print('openverse: asked to wait. ' + body[-60:]); sys.exit(75)
    if code != '200': raise SystemExit(f'openverse: {code or r.stderr} for {url}')
    return body if out else json.loads(body)

def usable(r):
    """Why a record may not be used, or None."""
    if r.get('license') not in FREE: return f"licence {r.get('license')} is not free for this"
    host = urllib.parse.urlparse(r.get('license_url') or '').hostname
    if host != 'creativecommons.org': return 'no licence page'
    if f"/{'publicdomain' if r['license'] in ('cc0', 'pdm') else 'licenses/by/'}" not in r['license_url']: return 'licence and its page disagree'
    if r['license'] == 'by' and not r.get('creator'): return 'nobody to credit'
    if r.get('mature'): return 'mature'

if __name__ == '__main__':
    if '--selftest' in sys.argv:
        ok = {'license': 'by', 'license_url': 'https://creativecommons.org/licenses/by/4.0/', 'creator': 'A'}
        assert usable(ok) is None and usable({**ok, 'license': 'by-nc'}) and usable({**ok, 'license_url': 'https://creativecommons.org/licenses/by-nc/4.0/'}) and usable({**ok, 'creator': ''}) and usable({**ok, 'license_url': 'https://x.org/licenses/by/'}); print('selftest ok'); sys.exit(0)
    query, slug = sys.argv[1:3]; longest = float(sys.argv[sys.argv.index('--longest') + 1]) if '--longest' in sys.argv else 600
    found = get(API + '?' + urllib.parse.urlencode({'q': query, 'license': 'cc0,pdm,by', 'page_size': 20}))['results']
    for r in found:
        if usable(r) or not r.get('url') or not 8 < (r.get('duration') or 0) / 1000 < longest: continue
        r = get(API + r['id'] + '/')   # the record itself, not the search page
        if usable(r): continue
        LIB.mkdir(parents=True, exist_ok=True); out = LIB / f"{slug}.{(r.get('filetype') or 'mp3')}"; get(r['url'], out)
        if subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', str(out)], capture_output=True, text=True).stdout.strip() != 'audio': out.unlink(); continue
        json.dump({k: r.get(k) for k in ('id', 'title', 'creator', 'creator_url', 'license', 'license_version', 'license_url', 'foreign_landing_url', 'source', 'attribution')} | {'file': out.name, 'query': query}, open(LIB / f'{slug}.json', 'w'), indent=1)
        print(f"{out.name}: {r['attribution']}"); sys.exit(0)
    print('openverse: nothing usable'); sys.exit(1)
