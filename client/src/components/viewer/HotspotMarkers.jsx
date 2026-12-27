import { Html } from '@react-three/drei';
import { X } from 'lucide-react';

export default function HotspotMarkers({
  hotspots,
  activeHotspotId,
  onSelectHotspot,
  onRemoveHotspot,
}) {
  if (!hotspots.length) return null;

  return (
    <group>
      {hotspots.map((spot, index) => {
        const isActive = spot.id === activeHotspotId;
        return (
          <group key={spot.id} position={spot.position}>
            <Html center distanceFactor={6} zIndexRange={[20, 0]}>
              <div className="hotspot-wrapper">
                <button
                  type="button"
                  className={`hotspot-pin ${isActive ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectHotspot(isActive ? null : spot.id);
                  }}
                  title={spot.label}
                >
                  {index + 1}
                </button>
                {isActive && (
                  <div className="hotspot-card" onClick={(e) => e.stopPropagation()}>
                    <div className="hotspot-card-header">
                      <span>{spot.label}</span>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Delete hotspot"
                        onClick={() => onRemoveHotspot(spot.id)}
                      >
                        <X size={13} />
                      </button>
                    </div>
                    {spot.description && <p>{spot.description}</p>}
                  </div>
                )}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
