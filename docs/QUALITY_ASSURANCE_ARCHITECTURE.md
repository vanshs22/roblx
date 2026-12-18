# Quality assurance architecture

All validators are in `renderers/blender/rbx_qa.py` (+ `rbx_cam.py`); each returns a list of problems, empty = pass, and inspects real meshes, rigs, scene objects or pixels.

| Validator | Checks | Real data |
|---|---|---|
| silhouette | height, head/body ratio vs art direction | evaluated mesh bounds |
| hair | exists, centred, reaches crown, not floating, volume, face count | hair mesh vs head bounds |
| face | >=2 eyes, symmetry, eye height 35-80% of head, mouth present | eye/mouth meshes |
| clothing | EL4CTEO `qa_check` (z-fight, inside-out), unparented parts | visible garment meshes |
| rig | key bones, parts bound to rig, 2 arms + 2 legs rigid | armature |
| grounding | lowest vertex on floor +-2 cm | posed mesh |
| animation | per-frame grounding, no hover in locomotion | clip sampled at frames |
| materials | Principled, albedo/roughness ranges | node values |
| environment | 3 populated depth layers, sky, ground, tree silhouette variety | scene objects |
| framing | head/subject inside frame via the scene camera | `world_to_camera_view` |
| render | exposure, contrast, blown/crushed, edge detail | PNG pixels |

Existing deep checks: `tests/blender/qa_character.py` (classified: genuine / intentional / harmless / false positive; never disables the checker).

## Proof validators can fail
`tests/blender/test_generalization.py` negative controls: displaced eye, floating hair, hovering rig, white glossy material must each be **caught**; unseen characters/environments must pass untouched. `tests/blender/test_skills.py` catches a cropped camera.

## Known limits
Environment validator uses object-distance terciles (a proxy for layers, not semantic); render validator uses global statistics (does not judge composition); `clothing` skips silently if the EL4CTEO scripts dir is absent.
