// src/components/UIOverlay.tsx
import React from 'react';
import type { PlayerState, VehicleState } from '../types';

interface UIOverlayProps {
  playerState: PlayerState;
  vehicleState: VehicleState | null;
  location: { lat: number; lon: number };
  onEnterVehicle: () => void;
  onExitVehicle: () => void;
  onSpawnVehicle: (type: string) => void;
}

export const UIOverlay: React.FC<UIOverlayProps> = ({
  playerState,
  vehicleState,
  location,
  onEnterVehicle,
  onExitVehicle,
  onSpawnVehicle,
}) => {
  return (
    <>
      <div className="ui-overlay">
        <h2>🌍 GeoWorld</h2>
        <p>Single Player Edition</p>
        
        <div className="controls-info">
          <h3>Controls:</h3>
          <p>
            <span className="key">W</span><span className="key">A</span>
            <span className="key">S</span><span className="key">D</span> - Move
          </p>
          <p>
            <span className="key">E</span> - Enter/Exit Vehicle
          </p>
          <p>
            <span className="key">Space</span> - Jump / Action
          </p>
          <p>Mouse - Look around</p>
        </div>

        <div style={{ marginTop: '15px' }}>
          <p>📍 Location: {location.lat.toFixed(4)}, {location.lon.toFixed(4)}</p>
          <p>❤️ Health: {playerState.health}%</p>
          <p>🚗 Status: {playerState.isInVehicle ? 'In Vehicle' : 'On Foot'}</p>
        </div>
      </div>

      <div className="status-panel">
        {vehicleState && (
          <>
            <p>🚗 {vehicleState.type.name}</p>
            <p>Speed: {Math.abs(vehicleState.speed).toFixed(0)} km/h</p>
            <p>Health: {vehicleState.health}%</p>
          </>
        )}
      </div>

      <div className="vehicle-controls">
        {!playerState.isInVehicle && !vehicleState && (
          <>
            <button onClick={() => onSpawnVehicle('car')}>
              🚗 Spawn Car
            </button>
            <button onClick={() => onSpawnVehicle('motorcycle')}>
              🏍️ Spawn Motorcycle
            </button>
          </>
        )}
        
        {playerState.isInVehicle && (
          <button onClick={onExitVehicle}>
            🚪 Exit Vehicle
          </button>
        )}
        
        {!playerState.isInVehicle && vehicleState && (
          <button onClick={onEnterVehicle}>
            🚗 Enter Vehicle
          </button>
        )}
      </div>
    </>
  );
};
