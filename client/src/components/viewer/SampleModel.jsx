import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';

function resolveMaterialProps({ baseColor, baseMetalness, baseRoughness, materialPreset, materialColor, wireframeMode }) {
  const tint = materialColor || baseColor;
  switch (materialPreset) {
    case 'matte':
      return { color: tint, metalness: 0.05, roughness: 0.92, wireframe: wireframeMode };
    case 'metallic':
      return { color: tint, metalness: 0.92, roughness: 0.22, wireframe: wireframeMode };
    case 'glossy':
      return { color: tint, metalness: 0.15, roughness: 0.08, wireframe: wireframeMode };
    case 'clay':
      return { color: '#d4d4d8', metalness: 0.0, roughness: 0.88, wireframe: wireframeMode };
    case 'original':
    default:
      return { color: baseColor, metalness: baseMetalness, roughness: baseRoughness, wireframe: wireframeMode };
  }
}

/**
 * Built-in procedural Studio Monitor Speaker so the viewer renders a crisp,
 * realistic 3D product immediately before any custom GLB/GLTF is uploaded.
 */
export default function SampleModel({
  wireframeMode,
  materialPreset,
  materialColor,
  hotspotMode,
  onAddHotspot,
}) {
  const materials = useMemo(() => {
    const body = resolveMaterialProps({
      baseColor: '#252a34',
      baseMetalness: 0.28,
      baseRoughness: 0.55,
      materialPreset,
      materialColor,
      wireframeMode,
    });
    const trim = resolveMaterialProps({
      baseColor: '#38bdf8',
      baseMetalness: 0.8,
      baseRoughness: 0.25,
      materialPreset,
      materialColor,
      wireframeMode,
    });
    const cone = resolveMaterialProps({
      baseColor: '#14171f',
      baseMetalness: 0.15,
      baseRoughness: 0.72,
      materialPreset,
      materialColor,
      wireframeMode,
    });
    const accent = resolveMaterialProps({
      baseColor: '#94a3b8',
      baseMetalness: 0.88,
      baseRoughness: 0.22,
      materialPreset,
      materialColor,
      wireframeMode,
    });
    return { body, trim, cone, accent };
  }, [wireframeMode, materialPreset, materialColor]);

  const handleClick = (event) => {
    if (!hotspotMode) return;
    event.stopPropagation();
    const { x, y, z } = event.point;
    onAddHotspot([Number(x.toFixed(3)), Number(y.toFixed(3)), Number(z.toFixed(3))]);
  };

  return (
    <group onClick={handleClick} position={[0, 0, 0]}>
      {/* Main acoustic cabinet */}
      <RoundedBox args={[1.42, 2.05, 1.32]} radius={0.14} smoothness={4} position={[0, 1.06, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...materials.body} />
      </RoundedBox>

      {/* Recessed front baffle */}
      <RoundedBox args={[1.18, 1.82, 0.12]} radius={0.07} smoothness={3} position={[0, 1.06, 0.63]} castShadow receiveShadow>
        <meshStandardMaterial color={materials.cone.color} metalness={0.22} roughness={0.62} wireframe={wireframeMode} />
      </RoundedBox>

      {/* Woofer outer ring */}
      <mesh position={[0, 0.78, 0.7]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.39, 0.045, 24, 64]} />
        <meshStandardMaterial {...materials.trim} />
      </mesh>

      {/* Woofer rubber surround */}
      <mesh position={[0, 0.78, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.04, 20, 48]} />
        <meshStandardMaterial {...materials.cone} />
      </mesh>

      {/* Woofer cone */}
      <mesh position={[0, 0.78, 0.66]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.31, 0.11, 0.12, 48]} />
        <meshStandardMaterial color="#1f2937" metalness={0.25} roughness={0.6} wireframe={wireframeMode} />
      </mesh>

      {/* Woofer dust cap */}
      <mesh position={[0, 0.78, 0.67]}>
        <sphereGeometry args={[0.11, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial {...materials.accent} />
      </mesh>

      {/* Tweeter ring */}
      <mesh position={[0, 1.56, 0.7]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.18, 0.025, 20, 48]} />
        <meshStandardMaterial {...materials.trim} />
      </mesh>

      {/* Tweeter dome */}
      <mesh position={[0, 1.56, 0.69]}>
        <sphereGeometry args={[0.11, 32, 24]} />
        <meshStandardMaterial {...materials.accent} />
      </mesh>

      {/* Bass reflex port */}
      <mesh position={[0, 0.28, 0.695]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.04, 32]} />
        <meshStandardMaterial color="#090b10" metalness={0.1} roughness={0.9} wireframe={wireframeMode} />
      </mesh>

      {/* Side control dial */}
      <mesh position={[0.74, 0.48, 0.12]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.13, 0.14, 0.09, 32]} />
        <meshStandardMaterial {...materials.accent} />
      </mesh>
      <mesh position={[0.785, 0.48, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.115, 0.115, 0.02, 32]} />
        <meshStandardMaterial {...materials.trim} />
      </mesh>

      {/* Isolation feet */}
      {[
        [-0.48, 0.035, 0.42],
        [0.48, 0.035, 0.42],
        [-0.48, 0.035, -0.42],
        [0.48, 0.035, -0.42],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow receiveShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.07, 24]} />
          <meshStandardMaterial {...materials.accent} />
        </mesh>
      ))}
    </group>
  );
}
