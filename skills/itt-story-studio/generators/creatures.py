#!/usr/bin/env python3
"""Creatures with a face that act like people ("do", "feel"). One shape and one colour each, a child could draw it. Copy one to make another. usage: creatures.py"""
from moon_room import p, save

save('builds', 'snail', {'about': 'a small round snail with a big spiral shell, eyes on stalks and a shy face. It looks along +z', 'parts': [
    p('foot', [.62, .2, 1.3], [0, .1, .1], '#ffb7a1', round=.45), p('neck', [.44, .62, .4], [0, .42, .58], '#ffb7a1', round=.45, on='foot'),
    p('head', [.7, .56, .5], [0, .8, .68], '#ffc7b3', round=.45, on='neck', kind='head', face={'draw': ['eyes', 'brows', 'mouth'], 'size': .95, 'eyes': 'big'}),
    p('horn', [.08, .42, .08], [.2, 1.22, .62], '#ffb7a1', pair=True, on='head', turn=[0, 0, -10]), p('knob', [.18, .18, .18], [.24, 1.46, .62], '#ff8f77', shape='ball', pair=True, on='head'),
    p('shell', [.72, 1.24, 1.24], [0, .78, -.22], '#7a5cff', shape='ball', on='foot'), *[p(f'swirl_{i}', [.05, s, s], [.345 - .03 * (i == 0), .8, -.22], c, shape='ball', pair=True, on='shell') for i, (s, c) in enumerate([(.92, '#ffd84a'), (.66, '#7a5cff'), (.4, '#ffd84a'), (.18, '#7a5cff')])]]})
save('builds', 'brute', {'about': 'a huge hairy monster with four horns, long arms and two big teeth. It looks along +z', 'parts': [
    p('leg', [.62, .8, .66], [.5, .4, 0], '#b3262e', pair=True, on='body', kind='leg', look='fur', round=.3), p('toe', [.7, .2, .9], [.5, .1, .14], '#5b1418', pair=True, on='leg', round=.4),
    p('body', [2.0, 1.7, 1.3], [0, 1.55, 0], '#c72f36', look='fur', round=.4), p('belly', [1.3, 1.1, .2], [0, 1.35, .62], '#f0a58c', on='body', look='fur', round=.45),
    p('arm', [.52, 1.6, .56], [1.26, 1.45, .06], '#b3262e', pair=True, on='body', kind='arm', look='fur', round=.35), p('fist', [.66, .56, .7], [1.26, .66, .08], '#5b1418', pair=True, on='arm', round=.4),
    p('head', [1.5, 1.15, 1.1], [0, 2.75, .2], '#d8383f', on='body', kind='head', look='fur', round=.35, face={'draw': ['eyes', 'brows', 'mouth'], 'size': 1.0, 'eyes': 'big'}),
    p('horn_a', [.24, .72, .24], [.52, 3.5, .15], '#ffe9c4', shape='cone', pair=True, on='head', turn=[0, 0, -18]), p('horn_b', [.2, .5, .2], [.82, 3.1, .15], '#ffe9c4', shape='cone', pair=True, on='head', turn=[0, 0, -55]), p('tooth', [.16, .26, .1], [.34, 2.28, .74], '#ffffff', pair=True, on='head')]})
save('builds', 'watcher', {'about': 'a very tall thin figure in a black coat with no face, only two lit eyes, and a tall hat. Best at night, 3 m high. It looks along +z', 'parts': [
    p('coat', [.9, 2.3, .6], [0, 1.15, 0], '#17181f', look='cloth', round=.25), p('collar', [.72, .3, .56], [0, 2.4, 0], '#23252f', on='coat', look='cloth'), p('arm', [.2, 1.7, .22], [.56, 1.45, .04], '#17181f', pair=True, on='coat', kind='arm', look='cloth'), p('hand', [.2, .42, .16], [.56, .46, .06], '#e9e4d8', pair=True, on='arm', round=.3),
    p('head', [.56, .66, .5], [0, 2.82, 0], '#e9e4d8', on='collar', kind='head', round=.4), p('eye', [.13, .13, .05], [.13, 2.86, .25], '#ffd84a', shape='ball', look='glow', pair=True, on='head'), p('brim', [.95, .06, .95], [0, 3.16, 0], '#101117', on='head', shape='cylinder'), p('hat', [.6, .62, .6], [0, 3.48, 0], '#101117', on='head', shape='cylinder'), p('band', [.62, .1, .62], [0, 3.24, 0], '#b3262e', on='head', shape='cylinder')]})
save('builds', 'brick', {'about': 'one red brick, to fall or to hang in the air', 'ground': False, 'parts': [p('brick', [.42, .2, .22], [0, .1, 0], '#c4533c', look='stone')]})
