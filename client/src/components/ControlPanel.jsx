import { useRef, useState } from 'react';
import {
  Bookmark,
  Box,
  Crosshair,
  Grid3x3,
  Layers,
  Loader2,
  MapPin,
  Move,
  Palette,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ALLOWED_EXTENSIONS,
  BACKGROUND_SWATCHES,
  ENVIRONMENT_PRESETS,
  MATERIAL_PRESETS,
} from '../utils/constants.js';

const TABS = [
  { id: 'scene', label: 'Scene', icon: Palette },
  { id: 'model', label: 'Model', icon: Box },
  { id: 'hotspots', label: 'Pins', icon: MapPin },
  { id: 'presets', label: 'Saved', icon: Bookmark },
];

export default function ControlPanel({
  isOpen,
  activeTab,
  onTabChange,
  // Scene settings
  backgroundColor,
  onBackgroundColorChange,
  wireframeMode,
  onWireframeToggle,
  materialPreset,
  onMaterialPresetChange,
  materialColor,
  onMaterialColorChange,
  environmentPreset,
  onEnvironmentPresetChange,
  showGrid,
  onToggleGrid,
  // Transform / Position
  modelPosition,
  moveMode,
  onToggleMoveMode,
  onModelPositionChange,
  onResetPosition,
  // Models
  modelUrl,
  uploadedModels,
  uploading,
  onUploadFile,
  onSelectModel,
  onUseSampleModel,
  // Hotspots
  hotspots,
  hotspotMode,
  onToggleHotspotMode,
  activeHotspotId,
  onSelectHotspot,
  onUpdateHotspot,
  onRemoveHotspot,
  onClearHotspots,
  // Presets
  savedPresets,
  loadingPresets,
  savingPreset,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  onRefreshPresets,
}) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [presetName, setPresetName] = useState('');

  const handleFiles = (fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    onUploadFile(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSaveSubmit = (e) => {
    e.preventDefault();
    onSavePreset(presetName.trim() || `Preset ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
    setPresetName('');
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <nav className="sidebar-tabs" aria-label="Inspector tabs">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`tab-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => onTabChange(id)}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-body">
        {activeTab === 'scene' && (
          <div className="panel-stack">
            <section className="panel-section">
              <div className="section-title">
                <Palette size={14} />
                <h3>Background Color</h3>
              </div>

              <div className="color-picker-row">
                <label className="color-input-wrap">
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => onBackgroundColorChange(e.target.value)}
                    aria-label="Pick background color"
                  />
                  <span className="color-preview" style={{ backgroundColor }} />
                </label>
                <input
                  type="text"
                  className="text-input mono"
                  value={backgroundColor}
                  onChange={(e) => onBackgroundColorChange(e.target.value)}
                  maxLength={7}
                  aria-label="Background hex value"
                />
              </div>

              <div className="swatch-grid">
                {BACKGROUND_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    className={`swatch ${
                      backgroundColor.toLowerCase() === swatch.hex.toLowerCase() ? 'active' : ''
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                    title={`${swatch.label} (${swatch.hex})`}
                    onClick={() => onBackgroundColorChange(swatch.hex)}
                  />
                ))}
              </div>
            </section>

            <section className="panel-section">
              <div className="section-title">
                <Layers size={14} />
                <h3>Display</h3>
              </div>

              <label className="toggle-row">
                <div>
                  <span className="toggle-label">Wireframe Mode</span>
                  <span className="toggle-desc">Inspect mesh geometry topology</span>
                </div>
                <input
                  type="checkbox"
                  checked={wireframeMode}
                  onChange={(e) => onWireframeToggle(e.target.checked)}
                />
                <span className="toggle-switch" />
              </label>

              <label className="toggle-row">
                <div>
                  <span className="toggle-label">Floor Grid</span>
                  <span className="toggle-desc">Reference spatial plane</span>
                </div>
                <input type="checkbox" checked={showGrid} onChange={onToggleGrid} />
                <span className="toggle-switch" />
              </label>
            </section>

            <section className="panel-section">
              <div className="section-title-row">
                <div className="section-title inline">
                  <Move size={14} />
                  <h3>Item Position</h3>
                </div>
                {(modelPosition[0] !== 0 || modelPosition[1] !== 0 || modelPosition[2] !== 0) && (
                  <button type="button" className="text-btn" onClick={onResetPosition}>
                    Reset
                  </button>
                )}
              </div>

              <button
                type="button"
                className={`btn w-full ${moveMode ? 'btn-accent' : 'btn-secondary'}`}
                onClick={onToggleMoveMode}
              >
                <Move size={15} />
                {moveMode ? 'Disable Move Mode' : 'Drag to Move Item'}
              </button>

              <p className="help-text mt-xs">
                {moveMode
                  ? 'Drag the red (X), green (Y), or blue (Z) arrows on the model to reposition it.'
                  : 'Turn on Move Mode to drag the item in the scene, or set X / Y / Z coordinates below.'}
              </p>

              <div className="axis-controls">
                {['X', 'Y', 'Z'].map((axis, idx) => (
                  <label key={axis} className="axis-row">
                    <span className={`axis-label axis-${axis.toLowerCase()}`}>{axis}</span>
                    <input
                      type="range"
                      className="axis-slider"
                      min={-5}
                      max={5}
                      step={0.1}
                      value={modelPosition[idx]}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        if (!Number.isFinite(value)) return;
                        const next = [...modelPosition];
                        next[idx] = Number(value.toFixed(2));
                        onModelPositionChange(next);
                      }}
                    />
                    <input
                      type="number"
                      className="text-input compact mono axis-input"
                      step={0.1}
                      value={modelPosition[idx]}
                      aria-label={`${axis} position`}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value);
                        const next = [...modelPosition];
                        next[idx] = Number.isFinite(value) ? Number(value.toFixed(2)) : 0;
                        onModelPositionChange(next);
                      }}
                    />
                  </label>
                ))}
              </div>
            </section>

            <section className="panel-section">
              <div className="section-title">
                <Sparkles size={14} />
                <h3>Material Finish</h3>
                <span className="bonus-tag">Bonus</span>
              </div>

              <div className="chip-grid">
                {MATERIAL_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`chip ${materialPreset === preset.id ? 'active' : ''}`}
                    onClick={() => onMaterialPresetChange(preset.id)}
                    title={preset.desc}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {materialPreset !== 'original' && materialPreset !== 'clay' && (
                <div className="color-picker-row mt-sm">
                  <span className="sub-label">Tint</span>
                  <label className="color-input-wrap">
                    <input
                      type="color"
                      value={materialColor || '#38bdf8'}
                      onChange={(e) => onMaterialColorChange(e.target.value)}
                    />
                    <span
                      className="color-preview"
                      style={{ backgroundColor: materialColor || '#38bdf8' }}
                    />
                  </label>
                  <input
                    type="text"
                    className="text-input mono"
                    value={materialColor || '#38bdf8'}
                    onChange={(e) => onMaterialColorChange(e.target.value)}
                    maxLength={7}
                  />
                </div>
              )}
            </section>

            <section className="panel-section">
              <div className="section-title">
                <Grid3x3 size={14} />
                <h3>HDRI Environment</h3>
                <span className="bonus-tag">Bonus</span>
              </div>

              <div className="chip-grid">
                {ENVIRONMENT_PRESETS.map((env) => (
                  <button
                    key={env.id}
                    type="button"
                    className={`chip ${environmentPreset === env.id ? 'active' : ''}`}
                    onClick={() => onEnvironmentPresetChange(env.id)}
                  >
                    {env.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'model' && (
          <div className="panel-stack">
            <section className="panel-section">
              <div className="section-title">
                <Upload size={14} />
                <h3>Upload 3D Model</h3>
              </div>

              <div
                className={`dropzone ${dragActive ? 'drag-active' : ''} ${uploading ? 'uploading' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleFiles(e.dataTransfer.files);
                }}
                onClick={() => !uploading && fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_EXTENSIONS.join(',')}
                  hidden
                  onChange={(e) => handleFiles(e.target.files)}
                />
                {uploading ? (
                  <>
                    <Loader2 size={24} className="spin text-accent" />
                    <p>Uploading model to server...</p>
                  </>
                ) : (
                  <>
                    <Upload size={24} className="text-accent" />
                    <p>
                      Drop <strong>.glb</strong> or <strong>.gltf</strong> file here
                    </p>
                    <span className="muted">or click to browse (max 50 MB)</span>
                  </>
                )}
              </div>
            </section>

            <section className="panel-section">
              <div className="section-title">
                <Box size={14} />
                <h3>Library</h3>
              </div>

              <button
                type="button"
                className={`list-item ${!modelUrl ? 'active' : ''}`}
                onClick={onUseSampleModel}
              >
                <div className="list-item-main">
                  <span className="list-title">Studio Monitor (Sample)</span>
                  <span className="list-sub">Built-in procedural 3D product</span>
                </div>
                <span className="badge">Built-in</span>
              </button>

              {uploadedModels.length > 0 && (
                <div className="list-stack mt-sm">
                  {uploadedModels.map((item) => (
                    <button
                      key={item.filename}
                      type="button"
                      className={`list-item ${modelUrl === item.url ? 'active' : ''}`}
                      onClick={() => onSelectModel(item.url, item.filename)}
                    >
                      <div className="list-item-main">
                        <span className="list-title">{item.filename}</span>
                        <span className="list-sub">
                          {(item.size / (1024 * 1024)).toFixed(2)} MB • {item.extension.toUpperCase()}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'hotspots' && (
          <div className="panel-stack">
            <section className="panel-section">
              <div className="section-title">
                <MapPin size={14} />
                <h3>3D Annotations</h3>
                <span className="bonus-tag">Bonus</span>
              </div>

              <button
                type="button"
                className={`btn w-full ${hotspotMode ? 'btn-accent' : 'btn-secondary'}`}
                onClick={onToggleHotspotMode}
              >
                <Crosshair size={15} />
                {hotspotMode ? 'Cancel Placement Mode' : 'Add Hotspot on Model'}
              </button>

              <p className="help-text mt-xs">
                {hotspotMode
                  ? 'Click any point on the 3D surface to drop a numbered annotation pin.'
                  : 'Place interactive callouts to highlight materials, ports, or product features.'}
              </p>
            </section>

            <section className="panel-section">
              <div className="section-title-row">
                <span className="sub-label">{hotspots.length} Pin{hotspots.length !== 1 ? 's' : ''}</span>
                {hotspots.length > 0 && (
                  <button type="button" className="text-btn danger" onClick={onClearHotspots}>
                    Clear all
                  </button>
                )}
              </div>

              {hotspots.length === 0 ? (
                <div className="empty-state">No annotations added yet.</div>
              ) : (
                <div className="hotspot-editor-list">
                  {hotspots.map((spot, idx) => (
                    <div
                      key={spot.id}
                      className={`hotspot-editor ${activeHotspotId === spot.id ? 'active' : ''}`}
                      onClick={() => onSelectHotspot(spot.id)}
                    >
                      <div className="hotspot-editor-head">
                        <span className="pin-badge">{idx + 1}</span>
                        <input
                          type="text"
                          className="text-input compact"
                          value={spot.label}
                          maxLength={60}
                          onChange={(e) => onUpdateHotspot(spot.id, { label: e.target.value })}
                          placeholder="Label"
                        />
                        <button
                          type="button"
                          className="icon-btn danger"
                          aria-label="Remove pin"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveHotspot(spot.id);
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <textarea
                        className="text-input textarea"
                        rows={2}
                        maxLength={240}
                        value={spot.description}
                        onChange={(e) => onUpdateHotspot(spot.id, { description: e.target.value })}
                        placeholder="Optional description..."
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'presets' && (
          <div className="panel-stack">
            <section className="panel-section">
              <div className="section-title">
                <Save size={14} />
                <h3>Save Current View</h3>
              </div>

              <form onSubmit={handleSaveSubmit} className="preset-form">
                <input
                  type="text"
                  className="text-input"
                  placeholder="Preset name (e.g. Studio Dark)"
                  value={presetName}
                  maxLength={80}
                  onChange={(e) => setPresetName(e.target.value)}
                />
                <button type="submit" className="btn btn-primary w-full" disabled={savingPreset}>
                  {savingPreset ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
                  {savingPreset ? 'Saving...' : 'Save to MongoDB'}
                </button>
              </form>
            </section>

            <section className="panel-section">
              <div className="section-title-row">
                <div className="section-title inline">
                  <Bookmark size={14} />
                  <h3>Saved Configurations</h3>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={onRefreshPresets}
                  title="Refresh from MongoDB"
                >
                  <RefreshCw size={14} className={loadingPresets ? 'spin' : ''} />
                </button>
              </div>

              {loadingPresets ? (
                <div className="empty-state">Loading saved presets...</div>
              ) : savedPresets.length === 0 ? (
                <div className="empty-state">
                  No configurations saved yet. Adjust the viewer and save your first preset!
                </div>
              ) : (
                <div className="preset-list">
                  {savedPresets.map((preset) => (
                    <div key={preset._id} className="preset-card">
                      <div className="preset-card-top">
                        <span
                          className="preset-color-dot"
                          style={{ backgroundColor: preset.backgroundColor }}
                          title={preset.backgroundColor}
                        />
                        <div className="preset-meta">
                          <strong>{preset.name || 'Untitled Preset'}</strong>
                          <span>
                            {new Date(preset.timestamp || preset.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="preset-tags">
                        <span className="mini-tag mono">{preset.backgroundColor}</span>
                        <span className="mini-tag">
                          {preset.wireframeMode ? 'Wireframe' : 'Solid'}
                        </span>
                        {preset.environmentPreset && preset.environmentPreset !== 'none' && (
                          <span className="mini-tag">{preset.environmentPreset}</span>
                        )}
                        {preset.hotspots?.length > 0 && (
                          <span className="mini-tag">{preset.hotspots.length} pins</span>
                        )}
                        {Array.isArray(preset.modelPosition) &&
                          preset.modelPosition.some((v) => v !== 0) && (
                            <span className="mini-tag mono">
                              ({preset.modelPosition.map((v) => Number(v).toFixed(1)).join(', ')})
                            </span>
                          )}
                      </div>

                      <div className="preset-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm flex-1"
                          onClick={() => onLoadPreset(preset)}
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => onDeletePreset(preset._id)}
                          aria-label="Delete preset"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </aside>
  );
}
