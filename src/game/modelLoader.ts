import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

/**
 * Loads an optional rigged .glb 3D model from public/models/ (e.g. /models/rama.glb).
 * Returns null if not yet provided so the game falls back cleanly.
 */
export async function loadOptionalGLB(url: string, targetHeight = 2.0): Promise<THREE.Group | null> {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) return null;

    const gltf = await loader.loadAsync(url);
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (size.y > 0) {
      model.scale.setScalar(targetHeight / size.y);
    }
    model.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return model;
  } catch {
    return null;
  }
}
