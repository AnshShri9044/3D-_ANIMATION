import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import SceneCanvas from './components/viewer/SceneCanvas.jsx';
import Toast from './components/Toast.jsx';
import {
  checkHealth,
  deleteViewerSettings,
  fetchUploadedModels,
  fetchViewerSettings,
  saveViewerSettings,
  uploadModelFile,
} from './services/api.js';
import { ALLOWED_EXTENSIONS, DEFAULT_SETTINGS, ENVIRONMENT_PRESETS } from './utils/constants.js';

const HEX_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('scene');

  // Core viewer state
  const [backgroundColor, setBackgroundColor] = useState(DEFAULT_SETTINGS.backgroundColor);
  const [backgroundInput, setBackgroundInput] = useState(DEFAULT_SETTINGS.backgroundColor);
  const [wireframeMode, setWireframeMode] = useState(DEFAULT_SETTINGS.wireframeMode);
  const [materialPreset, setMaterialPreset] = useState(DEFAULT_SETTINGS.materialPreset);
  const [materialColor, setMaterialColor] = useState(DEFAULT_SETTINGS.materialColor);
  const [environmentPreset, setEnvironmentPreset] = useState(DEFAULT_SETTINGS.environmentPreset);
  const [showGrid, setShowGrid] = useState(true);

  // Model state
  const [modelUrl, setModelUrl] = useState(null);
  const [modelName, setModelName] = useState('Studio Monitor (Sample)');
  const [modelStats, setModelStats] = useState(null);
  const [modelPosition, setModelPosition] = useState(DEFAULT_SETTINGS.modelPosition);
  const [moveMode, setMoveMode] = useState(false);
  const [uploadedModels, setUploadedModels] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Hotspot annotations (Bonus)
  const [hotspots, setHotspots] = useState([]);
  const [hotspotMode, setHotspotMode] = useState(false);
  const [activeHotspotId, setActiveHotspotId] = useState(null);
  const [focusPosition, setFocusPosition] = useState(null);

  // Camera reset trigger
  const [resetTrigger, setResetTrigger] = useState(0);

  // Backend & presets state
  const [backendStatus, setBackendStatus] = useState('offline'); // 'connected' | 'db_disconnected' | 'offline'
  const [savedPresets, setSavedPresets] = useState([]);
  const [loadingPresets, setLoadingPresets] = useState(false);
  const [savingPreset, setSavingPreset] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const objectUrlRef = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3600);
  }, []);

  const loadPresets = useCallback(async () => {
    setLoadingPresets(true);
    try {
      const res = await fetchViewerSettings();
      setSavedPresets(res.data || []);
    } catch {
      // Backend or DB may not be configured yet; keep quiet during initial boot.
    } finally {
      setLoadingPresets(false);
    }
  }, []);

  const loadUploadedModels = useCallback(async () => {
    try {
      const res = await fetchUploadedModels();
      setUploadedModels(res.data || []);
    } catch {
      // Backend unavailable.
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const health = await checkHealth();
        if (!active) return;
        const dbConnected = health?.database === 'connected';
        setBackendStatus(dbConnected ? 'connected' : 'db_disconnected');
        loadUploadedModels();
        if (dbConnected) {
          loadPresets();
        }
      } catch {
        if (!active) return;
        setBackendStatus('offline');
      }
    })();

    return () => {
      active = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, [loadPresets, loadUploadedModels]);

  const handleBackgroundColorChange = (value) => {
    setBackgroundInput(value);
    if (HEX_REGEX.test(value.trim())) {
      setBackgroundColor(value.trim().toLowerCase());
    }
  };

  const handleUploadFile = async (file) => {
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      showToast('Please select a .glb or .gltf 3D model file.', 'error');
      return;
    }

    setUploading(true);
    try {
      const res = await uploadModelFile(file);
      const uploaded = res.data;

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      setModelUrl(uploaded.url);
      setModelName(uploaded.originalName || uploaded.filename);
      setModelStats(null);
      setModelPosition(DEFAULT_SETTINGS.modelPosition);
      setHotspots([]);
      setActiveHotspotId(null);
      setResetTrigger((n) => n + 1);
      loadUploadedModels();
      showToast(`Uploaded "${uploaded.originalName}" successfully.`, 'success');
    } catch (err) {
      // Graceful fallback: preview locally using Blob URL if backend is unreachable.
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      const localUrl = URL.createObjectURL(file);
      objectUrlRef.current = localUrl;
      setModelUrl(localUrl);
      setModelName(`${file.name} (local preview)`);
      setModelStats(null);
      setModelPosition(DEFAULT_SETTINGS.modelPosition);
      setHotspots([]);
      setResetTrigger((n) => n + 1);
      showToast(`Loaded locally (upload failed: ${err.message}).`, 'info');
    } finally {
      setUploading(false);
    }
  };

  const handleSelectModel = (url, name) => {
    setModelUrl(url);
    setModelName(name);
    setModelStats(null);
    setModelPosition(DEFAULT_SETTINGS.modelPosition);
    setHotspots([]);
    setActiveHotspotId(null);
    setResetTrigger((n) => n + 1);
  };

  const handleUseSampleModel = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setModelUrl(null);
    setModelName('Studio Monitor (Sample)');
    setModelStats(null);
    setModelPosition(DEFAULT_SETTINGS.modelPosition);
    setHotspots([]);
    setActiveHotspotId(null);
    setResetTrigger((n) => n + 1);
  };

  const handleToggleMoveMode = () => {
    setMoveMode((prev) => {
      const next = !prev;
      if (next) setHotspotMode(false);
      return next;
    });
  };

  const handleToggleHotspotMode = () => {
    setHotspotMode((prev) => {
      const next = !prev;
      if (next) setMoveMode(false);
      return next;
    });
  };

  const handleAddHotspot = (worldPosition) => {
    const id = `pin-${Date.now()}`;
    const localPosition = [
      Number((worldPosition[0] - modelPosition[0]).toFixed(3)),
      Number((worldPosition[1] - modelPosition[1]).toFixed(3)),
      Number((worldPosition[2] - modelPosition[2]).toFixed(3)),
    ];
    const newPin = {
      id,
      label: `Feature ${hotspots.length + 1}`,
      description: '',
      position: localPosition,
    };
    setHotspots((prev) => [...prev, newPin]);
    setActiveHotspotId(id);
    setHotspotMode(false);
    setActiveTab('hotspots');
    showToast('Hotspot placed! Edit its label in the Pins tab.', 'success');
  };

  const handleUpdateHotspot = (id, patch) => {
    setHotspots((prev) => prev.map((spot) => (spot.id === id ? { ...spot, ...patch } : spot)));
  };

  const handleRemoveHotspot = (id) => {
    setHotspots((prev) => prev.filter((spot) => spot.id !== id));
    if (activeHotspotId === id) setActiveHotspotId(null);
  };

  const handleSelectHotspot = (id) => {
    setActiveHotspotId(id);
    if (id) {
      const target = hotspots.find((s) => s.id === id);
      if (target) {
        setFocusPosition([
          target.position[0] + modelPosition[0],
          target.position[1] + modelPosition[1],
          target.position[2] + modelPosition[2],
        ]);
      }
    }
  };

  const handleSavePreset = async (name) => {
    setSavingPreset(true);
    try {
      const isPersistedUrl = modelUrl && !modelUrl.startsWith('blob:');
      const sanitizedHotspots = hotspots.map((spot, idx) => ({
        ...spot,
        label: (spot.label || '').trim() || `Feature ${idx + 1}`,
        description: (spot.description || '').trim(),
      }));

      const payload = {
        name: name || `Preset ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        backgroundColor,
        wireframeMode,
        modelUrl: isPersistedUrl ? modelUrl : null,
        modelName,
        modelPosition,
        materialPreset,
        materialColor: materialPreset === 'original' || materialPreset === 'clay' ? null : materialColor,
        environmentPreset,
        hotspots: sanitizedHotspots,
        timestamp: new Date().toISOString(),
      };

      const res = await saveViewerSettings(payload);
      setSavedPresets((prev) => [res.data, ...prev]);
      showToast('Viewer settings saved to MongoDB!', 'success');
      setActiveTab('presets');
    } catch (err) {
      showToast(`Could not save settings: ${err.message}`, 'error');
    } finally {
      setSavingPreset(false);
    }
  };

  const handleLoadPreset = (preset) => {
    if (preset.backgroundColor) {
      setBackgroundColor(preset.backgroundColor);
      setBackgroundInput(preset.backgroundColor);
    }
    setWireframeMode(Boolean(preset.wireframeMode));
    setMaterialPreset(preset.materialPreset || 'original');
    if (preset.materialColor) setMaterialColor(preset.materialColor);
    const validEnvs = new Set(ENVIRONMENT_PRESETS.map((e) => e.id));
    setEnvironmentPreset(validEnvs.has(preset.environmentPreset) ? preset.environmentPreset : 'studio');
    setHotspots(Array.isArray(preset.hotspots) ? preset.hotspots : []);
    setActiveHotspotId(null);
    setModelPosition(
      Array.isArray(preset.modelPosition) && preset.modelPosition.length === 3
        ? preset.modelPosition
        : DEFAULT_SETTINGS.modelPosition
    );

    if (preset.modelUrl) {
      setModelUrl(preset.modelUrl);
      setModelName(preset.modelName || 'Saved Model');
    } else if (preset.modelName === 'Studio Monitor (Sample)') {
      setModelUrl(null);
      setModelName('Studio Monitor (Sample)');
    }

    showToast(`Loaded "${preset.name || 'Preset'}".`, 'info');
  };

  const handleDeletePreset = async (id) => {
    try {
      await deleteViewerSettings(id);
      setSavedPresets((prev) => prev.filter((item) => item._id !== id));
      showToast('Preset deleted.', 'info');
    } catch (err) {
      showToast(`Delete failed: ${err.message}`, 'error');
    }
  };

  return (
    <div className="app-shell">
      <Header
        modelName={modelName}
        modelStats={modelStats}
        backendStatus={backendStatus}
        moveMode={moveMode}
        onToggleMoveMode={handleToggleMoveMode}
        onResetCamera={() => {
          setFocusPosition(null);
          setResetTrigger((n) => n + 1);
        }}
        onQuickSave={() => handleSavePreset()}
        saving={savingPreset}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
      />

      <main className="workspace">
        <SceneCanvas
          modelUrl={modelUrl}
          modelPosition={modelPosition}
          moveMode={moveMode}
          onModelPositionChange={setModelPosition}
          backgroundColor={backgroundColor}
          wireframeMode={wireframeMode}
          materialPreset={materialPreset}
          materialColor={materialColor}
          environmentPreset={environmentPreset}
          showGrid={showGrid}
          hotspots={hotspots}
          hotspotMode={hotspotMode}
          activeHotspotId={activeHotspotId}
          focusPosition={focusPosition}
          resetTrigger={resetTrigger}
          onAddHotspot={handleAddHotspot}
          onSelectHotspot={handleSelectHotspot}
          onRemoveHotspot={handleRemoveHotspot}
          onModelStats={setModelStats}
          onError={(msg) => showToast(msg, 'error')}
          onResetViewer={handleUseSampleModel}
        />

        <ControlPanel
          isOpen={sidebarOpen}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          backgroundColor={backgroundInput}
          onBackgroundColorChange={handleBackgroundColorChange}
          wireframeMode={wireframeMode}
          onWireframeToggle={setWireframeMode}
          materialPreset={materialPreset}
          onMaterialPresetChange={setMaterialPreset}
          materialColor={materialColor}
          onMaterialColorChange={setMaterialColor}
          environmentPreset={environmentPreset}
          onEnvironmentPresetChange={setEnvironmentPreset}
          showGrid={showGrid}
          onToggleGrid={() => setShowGrid((prev) => !prev)}
          modelPosition={modelPosition}
          moveMode={moveMode}
          onToggleMoveMode={handleToggleMoveMode}
          onModelPositionChange={setModelPosition}
          onResetPosition={() => setModelPosition(DEFAULT_SETTINGS.modelPosition)}
          modelUrl={modelUrl}
          uploadedModels={uploadedModels}
          uploading={uploading}
          onUploadFile={handleUploadFile}
          onSelectModel={handleSelectModel}
          onUseSampleModel={handleUseSampleModel}
          hotspots={hotspots}
          hotspotMode={hotspotMode}
          onToggleHotspotMode={handleToggleHotspotMode}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={handleSelectHotspot}
          onUpdateHotspot={handleUpdateHotspot}
          onRemoveHotspot={handleRemoveHotspot}
          onClearHotspots={() => {
            setHotspots([]);
            setActiveHotspotId(null);
          }}
          savedPresets={savedPresets}
          loadingPresets={loadingPresets}
          savingPreset={savingPreset}
          onSavePreset={handleSavePreset}
          onLoadPreset={handleLoadPreset}
          onDeletePreset={handleDeletePreset}
          onRefreshPresets={loadPresets}
        />
      </main>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
