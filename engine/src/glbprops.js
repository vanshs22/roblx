// GLB props made with Sculta (props/sculta/*.sculta -> props/glb/*.glb, see tools/build_props.mjs). three.js does the lighting, shadows, camera and animation;
// Sculta only builds the meshes. Sculta exports metres, Y-up glTF with PBR factors (colour, metallic, roughness).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const loader = new GLTFLoader(), cache = new Map();
export async function loadGlbProp(url, { castShadow = true, receiveShadow = true } = {}) {
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url));
  const gltf = await cache.get(url), root = gltf.scene.clone(true);
  root.traverse(o => { if (o.isMesh) { o.castShadow = castShadow; o.receiveShadow = receiveShadow; o.material = o.material.clone(); o.material.envMapIntensity = 0.6; } });
  const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
  root.position.y -= box.min.y;   // feet on the ground, whatever the exporter's origin
  const g = new THREE.Group(); g.add(root); g.userData.size = size.toArray(); g.userData.source = url; return g;
}
