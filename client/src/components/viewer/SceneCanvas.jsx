import { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Grid, OrbitControls, TransformControls } from '@react-three/drei';
import { Loader2, Crosshair, Move } from 'lucide-react';
import SampleModel from './SampleModel.jsx';
import GltfModel from './GltfModel.jsx';
import HotspotMarkers from './HotspotMarkers.jsx';
import ErrorBoundary from '../ErrorBoundary.jsx';

const DEFAULT_CAMERA_POS = [3.6, 2.5, 4.1];
const DEFAULT_TARGET = [0, 1.0, 0];

function ModelTransformGizmo({ target, onDraggingChange, onPositionChange }) {
  const transformRef = useRef(null);

  useEffect(() => {
    const controls = transformRef.current;
    if (!controls) return;

    const handleDraggingChanged = (event) => {
      const dragging = Boolean(event.value);
      onDraggingChange(dragging);

      if (!dragging && target) {
        const { x, y, z } = target.position;
        onPositionChange([
          Number(x.toFixed(2)),
          Number(y.toFixed(2)),
          Number(z.toFixed(2)),
        ]);
      }
    };

    controls.addEventListener('dragging-changed', handleDraggingChanged);
    return () => {
      controls.removeEventListener('dragging-changed', handleDraggingChanged);
      onDraggingChange(false);
    };
  }, [target, onDraggingChange, onPositionChange]);

  if (!target) return null;

  return <TransformControls ref={transformRef} object={target} mode="translate" size={0.9} />;
}

function CameraController({ resetTrigger, focusPosition, enabled = true }) {
  const controlsRef = useRef(null);
  const { camera } = useThree();

  useEffect(() => {
    if (resetTrigger === 0) return;
    camera.position.set(...DEFAULT_CAMERA_POS);
    if (controlsRef.current) {
      controlsRef.current.target.set(...DEFAULT_TARGET);
      controlsRef.current.update();
    }
  }, [resetTrigger, camera]);

  useEffect(() => {
    if (!focusPosition || !controlsRef.current) return;
    controlsRef.current.target.set(...focusPosition);
    controlsRef.current.update();
  }, [focusPosition]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={enabled}
      enableDamping
      dampingFactor={0.08}
      enablePan
      enableZoom
      enableRotate
      minDistance={1.1}
      maxDistance={16}
      maxPolarAngle={Math.PI / 2 - 0.02}
      target={DEFAULT_TARGET}
    />
  );
}

function isLightColor(hex) {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

export default function SceneCanvas({
  modelUrl,
  modelPosition = [0, 0, 0],
  moveMode = false,
  onModelPositionChange,
  backgroundColor,
  wireframeMode,
  materialPreset,
  materialColor,
  environmentPreset,
  showGrid,
  hotspots,
  hotspotMode,
  activeHotspotId,
  focusPosition,
  resetTrigger,
  onAddHotspot,
  onSelectHotspot,
  onRemoveHotspot,
  onModelStats,
  onError,
  onResetViewer,
}) {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadError, setLoadError] = useState(null);
  const [modelGroup, setModelGroup] = useState(null);
  const [isDraggingModel, setIsDraggingModel] = useState(false);
  const lightBg = isLightColor(backgroundColor);

  useEffect(() => {
    setLoadError(null);
  }, [modelUrl]);

  return (
    <div className="viewport">
      <ErrorBoundary key={modelUrl || 'sample'} onReset={onResetViewer}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: DEFAULT_CAMERA_POS, fov: 42, near: 0.05, far: 100 }}
          gl={{ antialias: true, preserveDrawingBuffer: false }}
          onPointerMissed={() => onSelectHotspot(null)}
        >
          <color attach="background" args={[backgroundColor]} />

          {/* Minimal required lighting: Ambient + Directional (+ soft fill) */}
          <ambientLight intensity={environmentPreset === 'none' ? 0.7 : 0.4} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.45}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[-4, 3, -4]} intensity={0.45} color="#dbeafe" />

          {/* Bonus: HDRI Environment lighting */}
          {environmentPreset !== 'none' && <Environment preset={environmentPreset} />}

          {/* Active 3D model + attached hotspots */}
          <group ref={setModelGroup} position={modelPosition}>
            {modelUrl ? (
              <GltfModel
                url={modelUrl}
                wireframeMode={wireframeMode}
                materialPreset={materialPreset}
                materialColor={materialColor}
                hotspotMode={hotspotMode}
                onAddHotspot={onAddHotspot}
                onLoadStart={() => {
                  setLoading(true);
                  setProgress(0);
                  setLoadError(null);
                }}
                onLoadProgress={(pct) => setProgress(pct)}
                onLoadComplete={(stats) => {
                  setLoading(false);
                  setProgress(100);
                  onModelStats?.(stats);
                }}
                onLoadError={(msg) => {
                  setLoading(false);
                  setLoadError(msg);
                  onError?.(msg);
                }}
              />
            ) : (
              <SampleModel
                wireframeMode={wireframeMode}
                materialPreset={materialPreset}
                materialColor={materialColor}
                hotspotMode={hotspotMode}
                onAddHotspot={onAddHotspot}
              />
            )}

            {/* Bonus: 3D Hotspot Annotations */}
            <HotspotMarkers
              hotspots={hotspots}
              activeHotspotId={activeHotspotId}
              onSelectHotspot={onSelectHotspot}
              onRemoveHotspot={onRemoveHotspot}
            />
          </group>

          {moveMode && modelGroup && (
            <ModelTransformGizmo
              target={modelGroup}
              onDraggingChange={setIsDraggingModel}
              onPositionChange={onModelPositionChange}
            />
          )}

          <ContactShadows
            position={[0, 0.002, 0]}
            opacity={lightBg ? 0.35 : 0.55}
            scale={10}
            blur={2.2}
            far={4.5}
          />

          {showGrid && (
            <Grid
              position={[0, 0.001, 0]}
              args={[14, 14]}
              cellSize={0.5}
              cellThickness={0.5}
              cellColor={lightBg ? '#94a3b8' : '#334155'}
              sectionSize={2}
              sectionThickness={0.9}
              sectionColor={lightBg ? '#64748b' : '#475569'}
              fadeDistance={16}
              fadeStrength={1.2}
            />
          )}

          <CameraController
            resetTrigger={resetTrigger}
            focusPosition={focusPosition}
            enabled={!isDraggingModel}
          />
        </Canvas>
      </ErrorBoundary>

      {loading && (
        <div className="viewport-overlay">
          <div className="overlay-card compact">
            <Loader2 size={24} className="spin text-accent" />
            <span>Loading 3D model{progress > 0 ? ` (${progress}%)` : '...'}</span>
          </div>
        </div>
      )}

      {loadError && !loading && (
        <div className="viewport-overlay error-overlay">
          <div className="overlay-card">
            <h3>Could not load model</h3>
            <p>{loadError}</p>
            <button type="button" className="btn btn-primary" onClick={onResetViewer}>
              Switch to Sample Model
            </button>
          </div>
        </div>
      )}

      {moveMode && (
        <div className="viewport-banner">
          <Move size={14} />
          Drag the X / Y / Z arrows to move the item
        </div>
      )}

      {hotspotMode && !moveMode && (
        <div className="viewport-banner">
          <Crosshair size={14} />
          Click anywhere on the 3D model to place a hotspot
        </div>
      )}

      <div className="viewport-hint">
        <span>Drag: Rotate</span>
        <span>•</span>
        <span>Scroll: Zoom</span>
        <span>•</span>
        <span>Right-click: Pan</span>
      </div>
    </div>
  );
}
