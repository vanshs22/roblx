#!/bin/bash
# Rebuilds assets_cache/ (gitignored, ~1 GB download) from Quaternius CC0 packs on itch.io. Run from repo root.
set -e; T=$(mktemp -d); F=asset_registry/fetch_itch.sh; mkdir -p assets_cache
for s in universal-animation-library modular-character-outfits-fantasy downtown-city-megakit universal-base-characters; do $F quaternius $s $T/$s; mkdir -p $T/x_$s; for z in $T/$s/*.zip; do unzip -qo "$z" -d $T/x_$s; done; done
cp -r "$T"/x_universal-animation-library/*/Unreal-Godot assets_cache/ual
cp -r "$T"/x_modular-character-outfits-fantasy/*/Exports/"glTF (Godot-Unreal)" assets_cache/mco
cp -r "$T"/x_downtown-city-megakit/Exports/"glTF (Godot)" assets_cache/city
mkdir -p assets_cache/ubc; cp -r "$T"/x_universal-base-characters/*/"Base Characters"/"Godot - UE"/. assets_cache/ubc/
cp -r "$T"/x_universal-base-characters/*/Hairstyles/"Rigged to Head Bone"/"glTF (Godot -Unreal)" assets_cache/ubc/hair
# gltf files reference *_png.png names and hair/ needs the textures beside it
cd assets_cache/ubc; for f in T_*.png; do b=${f%.png}; cp --update=none $f ${b}_png.png; cp --update=none $f hair/$f; cp --update=none $f hair/${b}_png.png; done
echo "assets_cache ready"; rm -rf $T
