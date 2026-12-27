import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

function disposeObject(root) {
  if (!root) return;
  const textures = new Set();
  root.traverse((child) => {
    if (child.isMesh) {
      child.geometry?.dispose();
      const origMap = child.userData?.__originalMaterial?.map;
      if (origMap) textures.add(origMap);
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((mat) => {
        if (!mat) return;
        if (mat.map) textures.add(mat.map);
        mat.dispose();
      });
    }
  });
  textures.forEach((tex) => tex.dispose());
}

function applyMaterialState(root, { wireframeMode, materialPreset, materialColor }) {
  root.traverse((child) => {
    if (!child.isMesh) return;

    // Cache original material snapshot once per mesh so presets can revert cleanly.
    if (!child.userData.__originalMaterial) {
      const mat = Array.isArray(child.material) ? child.material[0] : child.material;
      child.userData.__originalMaterial = {
        color: mat?.color ? mat.color.clone() : new THREE.Color('#d1d5db'),
        metalness: typeof mat?.metalness === 'number' ? mat.metalness : 0.15,
        roughness: typeof mat?.roughness === 'number' ? mat.roughness : 0.65,
        map: mat?.map || null,
      };
    }

    const orig = child.userData.__originalMaterial;
    const materials = Array.isArray(child.material) ? child.material : [child.material];

    materials.forEach((mat) => {
      if (!mat) return;
      mat.wireframe = wireframeMode;

      if (materialPreset === 'original') {
        if (mat.color) mat.color.copy(orig.color);
        if ('metalness' in mat) mat.metalness = orig.metalness;
        if ('roughness' in mat) mat.roughness = orig.roughness;
        if ('map' in mat) mat.map = orig.map;
      } else {
        const targetColor =
          materialPreset === 'clay'
            ? '#d4d4d8'
            : materialColor || `#${orig.color.getHexString()}`;

        if (mat.color) mat.color.set(targetColor);
        if ('map' in mat) mat.map = materialPreset === 'clay' ? null : orig.map;

        if (materialPreset === 'matte') {
          if ('metalness' in mat) mat.metalness = 0.05;
          if ('roughness' in mat) mat.roughness = 0.92;
        } else if (materialPreset === 'metallic') {
          if ('metalness' in mat) mat.metalness = 0.92;
          if ('roughness' in mat) mat.roughness = 0.22;
        } else if (materialPreset === 'glossy') {
          if ('metalness' in mat) mat.metalness = 0.15;
          if ('roughness' in mat) mat.roughness = 0.08;
        } else if (materialPreset === 'clay') {
          if ('metalness' in mat) mat.metalness = 0.0;
          if ('roughness' in mat) mat.roughness = 0.88;
        }
      }

      mat.needsUpdate = true;
    });
  });
}

/**
 * Loads a .glb / .gltf model from URL, centers it horizontally on the origin,
 * rests its base on y = 0, and scales it to fit comfortably within the camera frame.
 */
export default function GltfModel({
  url,
  wireframeMode,
  materialPreset,
  materialColor,
  hotspotMode,
  onAddHotspot,
  onLoadStart,
  onLoadProgress,
  onLoadComplete,
  onLoadError,
}) {
  const [scene, setScene] = useState(null);

  useEffect(() => {
    let active = true;
    const loader = new GLTFLoader();
    onLoadStart?.();

    loader.load(
      url,
      (gltf) => {
        if (!active) {
          disposeObject(gltf.scene);
          return;
        }

        const root = gltf.scene;
        root.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            // Clone materials so mutations do not leak across cached textures.
            if (Array.isArray(child.material)) {
              child.material = child.material.map((m) => m.clone());
            } else if (child.material) {
              child.material = child.material.clone();
            }
          }
        });

        // Normalize model scale so any asset fits neatly inside ~2.6 units.
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 2.4 / maxDim;

        root.scale.setScalar(scale);
        root.position.set(
          -center.x * scale,
          -box.min.y * scale,
          -center.z * scale
        );

        applyMaterialState(root, { wireframeMode, materialPreset, materialColor });
        setScene(root);
        onLoadComplete?.({
          triangles: countTriangles(root),
          meshes: countMeshes(root),
        });
      },
      (event) => {
        if (!active) return;
        if (event.total > 0) {
          onLoadProgress?.(Math.round((event.loaded / event.total) * 100));
        }
      },
      (err) => {
        if (!active) return;
        onLoadError?.(err?.message || 'Failed to parse 3D model file.');
      }
    );

    return () => {
      active = false;
      setScene((prev) => {
        if (prev) disposeObject(prev);
        return null;
      });
    };
    // Re-load strictly when the URL changes; material props update in a separate effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  useEffect(() => {
    if (!scene) return;
    applyMaterialState(scene, { wireframeMode, materialPreset, materialColor });
  }, [scene, wireframeMode, materialPreset, materialColor]);

  if (!scene) return null;

  return (
    <primitive
      object={scene}
      onClick={(event) => {
        if (!hotspotMode) return;
        event.stopPropagation();
        const { x, y, z } = event.point;
        onAddHotspot([Number(x.toFixed(3)), Number(y.toFixed(3)), Number(z.toFixed(3))]);
      }}
    />
  );
}

function countMeshes(root) {
  let count = 0;
  root.traverse((child) => {
    if (child.isMesh) count += 1;
  });
  return count;
}

function countTriangles(root) {
  let triangles = 0;
  root.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;
    const geom = child.geometry;
    if (geom.index) {
      triangles += geom.index.count / 3;
    } else if (geom.attributes?.position) {
      triangles += geom.attributes.position.count / 3;
    }
  });
  return Math.round(triangles);
}
