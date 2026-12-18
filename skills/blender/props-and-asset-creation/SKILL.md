---
name: props-and-asset-creation
description: Registry-driven assets and props (GLB/procedural) with licence tracking. Use when adding or looking up an asset.
---

# props-and-asset-creation

**Purpose.** Every asset discoverable and licensed.

**Invoke when.** New prop/kit/clip.

## Required inputs
asset_registry/registry.json entry.

## Workflow
1. Add entry with id, path/preset, licence, scale; run `node asset_registry/validate_assets.mjs`.

## Technical constraints
- CC0/MIT only; assets_cache not committed.

## Reusable modules
- `asset_registry/registry.json`
- `asset_registry/validate_assets.mjs`

## Expected outputs
registry entry.

## Validation
- registry validation script above
- tests: `tests/blender/test_skills.py`

## Common failure modes
- Missing licence/file path.

## Quality acceptance
- validate_assets passes.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- ahujasid/mcp-for-blender: asset integrations: optional manual dev tool only
