# Art direction standard

Machine-readable source: `renderers/blender/art_direction.json` (loaded by `rbx_art`). Derived from the four reference videos: chunky R6 blocks, semi-gloss plastic skin, ink eyes/brows, clumpy volumetric hair, saturated daylight, soft shadows.

| Area | Standard |
|---|---|
| Proportions | head/body 0.17-0.30 (calibrated on the approved ace baseline, ~0.21); height 1.25-1.75 m; head scale w .88-1.12, h .94-1.08, d .90-1.06; limb thickness 1.0-1.14; height scale .88-1.12 |
| Eyes / face | classic ink / anime / dot; eye gap .88-1.08, eye size .9-1.3, brows .9-1.8, mouth .8-1.1; features embedded 2-4 mm |
| Hair | layered locks with width/curl jitter, temple bridge, flyaways; roughness .4-.75; reaches crown, volume >= head width (except buzz) |
| Clothing | rib hem, seams, stitches, zipper, pockets, cuffs, folds; roughness .5-.9; trim joined to limb block |
| Materials | Principled; base colour .01-.95 linear; roughness .15-.95; skin subsurface .12 |
| Bevel | 0.012 m, smooth shading with angle limit |
| Lighting | sun 2.5-25 deg soft, fill (camera side) + rim (behind), key:fill >= 1.5, AgX Punchy; exposure mean .15-.85 |
| Environment | foreground/mid/background each populated; sky + ground required; >=3 tree silhouettes; 8 build stages |
| Trees | bent trunk, branches, displaced clustered foliage, per-cluster colour variation |
| Camera | lens wide 24 / medium 40 / close 85 / ots 50 mm; head room never cropped; DOF f/2 on subject |
| Render | Cycles, OIDN denoise, 16 spp draft / 128 final, 1080x1920 final, contrast >= .12 |

Change a number here and generators, clamps and validators change together.
