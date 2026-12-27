export const DEFAULT_SETTINGS = {
  backgroundColor: '#13161d',
  wireframeMode: false,
  materialPreset: 'original',
  materialColor: '#38bdf8',
  environmentPreset: 'studio',
};

export const BACKGROUND_SWATCHES = [
  { label: 'Obsidian', hex: '#13161d' },
  { label: 'Slate', hex: '#1e293b' },
  { label: 'Graphite', hex: '#27272a' },
  { label: 'Fog', hex: '#cbd5e1' },
  { label: 'Studio White', hex: '#f1f5f9' },
  { label: 'Midnight', hex: '#0b1120' },
];

export const MATERIAL_PRESETS = [
  { id: 'original', label: 'Original', desc: 'Keep source textures' },
  { id: 'matte', label: 'Matte', desc: 'Soft diffuse finish' },
  { id: 'metallic', label: 'Metallic', desc: 'Brushed metal sheen' },
  { id: 'glossy', label: 'Glossy', desc: 'Clearcoat lacquer' },
  { id: 'clay', label: 'Clay', desc: 'Neutral studio preview' },
];

export const ENVIRONMENT_PRESETS = [
  { id: 'none', label: 'None' },
  { id: 'studio', label: 'Studio' },
  { id: 'city', label: 'City' },
  { id: 'sunset', label: 'Sunset' },
  { id: 'warehouse', label: 'Warehouse' },
  { id: 'dawn', label: 'Dawn' },
];

export const ALLOWED_EXTENSIONS = ['.glb', '.gltf'];
