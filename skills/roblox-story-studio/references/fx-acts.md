# FX acts: aura, impact, glitch

Beat acts in `scene.json` (`beats[i].do`), from the action/fantasy reference videos. Time: `at: 'start' | 'w:word'` as for every act (`impact` uses `at` for the hit point, so time it with `at_t`). Unknown fields fail the build.

| act | fields | what you get |
|---|---|---|
| `aura` | `who`, `color` ("#rrggbb", required), `dur` (default: to the end of the film), `scale` (1.5 = glow 1.5x the body), `intensity` 0..1 | additive halo around the body that follows the character (walks, growth, cuts); fades in 0.3 s, out 0.4 s; a point light capped like a lantern (`LANTERN_MAX_E`) so the face never blows out |
| `impact` | `at`: `[x,y,z]` (world-relative) or `{who, part: head\|torso\|handL\|handR}`, `at_t`, `power` (1) | dust poof at the point, radial speedlines (0.35 s), 5-frame camera shake, `hit` sfx, a crack decal that stays for the rest of the film on the nearest set collider face within 0.8 m, else the ground under the hit. No knock-back |
| `glitch` | `dur` (0.25), `label`: `REW` \| `FF` \| any text | HUD time-jump transition: red/cyan split bars re-rolled every frame (seeded: identical every render) and the label top-left |

Speedlines are centred on the frame, not on the hit: frame the hit near the centre.
