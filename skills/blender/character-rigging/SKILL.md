---
name: character-rigging
description: Retarget-safe rig: UAL 65-bone skeleton re-proportioned, rigid R6 limb blocks parented to bones. Use for rig changes and rig QA.
---

# character-rigging

**Purpose.** Any clip drives any character.

**Invoke when.** Importing a skeleton, changing proportions.

## Required inputs
UAL1_Standard.glb armature.

## Workflow
1. `rbx_char.reproportion` keeps bone directions (retarget by rotation).
2. `_parent` binds each part to a bone; rb dict records limbs for pose correction.

## Technical constraints
- Rest pose evaluated before build.
- Bone names from the UE skeleton.

## Reusable modules
- `renderers/blender/rbx_char.py`
- `renderers/blender/roblox_rig.py`

## Expected outputs
armature + parented parts.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `rig`
- tests: `tests/blender/test_rbx_char.py`

## Common failure modes
- Missing bone set after import.

## Quality acceptance
- All 9 key bones; 2 arms + 2 legs rigid.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: character-rigging: retarget by rest-pose match
- arjun988/blender-skills: rigging/humanoid-rig
