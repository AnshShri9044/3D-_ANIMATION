import { Box, Database, Move, PanelRight, RotateCcw, Save } from 'lucide-react';

export default function Header({
  modelName,
  modelStats,
  backendStatus,
  moveMode,
  onToggleMoveMode,
  onResetCamera,
  onQuickSave,
  saving,
  sidebarOpen,
  onToggleSidebar,
}) {
  const isConnected = backendStatus === 'connected';
  const isApiOnly = backendStatus === 'db_disconnected';

  return (
    <header className="app-header">
      <div className="header-left">
        <div className="brand">
          <div className="brand-icon">
            <Box size={18} />
          </div>
          <div>
            <h1>Prism3D</h1>
            <span className="brand-sub">Product Viewer</span>
          </div>
        </div>

        <div className="model-pill" title={modelName}>
          <span className="dot" />
          <span className="model-pill-name">{modelName}</span>
          {modelStats?.triangles > 0 && (
            <span className="model-pill-meta">
              {modelStats.triangles.toLocaleString()} tris
            </span>
          )}
        </div>
      </div>

      <div className="header-right">
        {(isConnected || isApiOnly) && (
          <div
            className={`status-pill ${isConnected ? 'status-ok' : 'status-warn'}`}
            title={
              isConnected
                ? 'Backend API & MongoDB connected'
                : 'API running, MongoDB not connected yet'
            }
          >
            <Database size={13} />
            <span>{isConnected ? 'MongoDB Live' : 'DB Offline'}</span>
          </div>
        )}

        <button
          type="button"
          className={`btn btn-ghost ${moveMode ? 'active' : ''}`}
          onClick={onToggleMoveMode}
          title="Move item in 3D scene"
        >
          <Move size={15} />
          <span className="hide-sm">{moveMode ? 'Moving' : 'Move Item'}</span>
        </button>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={onResetCamera}
          title="Reset camera view"
        >
          <RotateCcw size={15} />
          <span className="hide-sm">Reset View</span>
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onQuickSave}
          disabled={saving}
        >
          <Save size={15} />
          <span className="hide-sm">{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>

        <button
          type="button"
          className={`btn btn-icon ${sidebarOpen ? 'active' : ''}`}
          onClick={onToggleSidebar}
          aria-label="Toggle controls sidebar"
        >
          <PanelRight size={17} />
        </button>
      </div>
    </header>
  );
}
