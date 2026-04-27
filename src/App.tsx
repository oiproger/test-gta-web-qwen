// src/App.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as Cesium from 'cesium';
import { CesiumWorld } from './components/CesiumWorld';
import { PlayerEntity } from './components/PlayerEntity';
import { UIOverlay } from './components/UIOverlay';
import { useInput } from './hooks/useInput';
import { physicsEngine } from './utils/physics';
import type { 
  Location, 
  PlayerState, 
  VehicleState, 
  VehicleType,
  InputState 
} from './types';
import { VEHICLE_TYPES, DEFAULT_SPAWN_LOCATIONS } from './types';

const INITIAL_LOCATION: Location = DEFAULT_SPAWN_LOCATIONS[0]; // New York

const App: React.FC = () => {
  const [viewer, setViewer] = useState<Cesium.Viewer | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState>({
    position: { ...INITIAL_LOCATION },
    velocity: { x: 0, y: 0, z: 0 },
    rotation: 0,
    health: 100,
    isInVehicle: false,
    vehicleId: null,
  });
  
  const [vehicleState, setVehicleState] = useState<VehicleState | null>(null);
  const [currentLocation, setCurrentLocation] = useState(INITIAL_LOCATION);
  const { input, resetAction } = useInput();
  const lastTimeRef = useRef<number>(Date.now());
  const viewerRef = useRef<Cesium.Viewer | null>(null);

  // Game loop for physics updates
  useEffect(() => {
    const gameLoop = setInterval(() => {
      const now = Date.now();
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.1); // Cap at 100ms
      lastTimeRef.current = now;

      if (playerState.isInVehicle && vehicleState) {
        // Update vehicle physics
        const updatedVehicle = physicsEngine.updateVehicle(
          vehicleState,
          input,
          dt
        );
        setVehicleState(updatedVehicle);

        // Sync player position with vehicle
        setPlayerState((prev) => ({
          ...prev,
          position: updatedVehicle.position,
          velocity: updatedVehicle.velocity,
          rotation: updatedVehicle.rotation,
        }));

        // Update camera to follow vehicle
        if (viewerRef.current) {
          const camera = viewerRef.current.camera;
          const vehiclePos = Cesium.Cartesian3.fromDegrees(
            updatedVehicle.position.lon,
            updatedVehicle.position.lat,
            updatedVehicle.position.alt
          );

          // Calculate camera offset based on vehicle rotation
          const offsetDistance = 20;
          const offsetHeight = 10;
          const heading = updatedVehicle.rotation;
          
          const cameraLon = updatedVehicle.position.lon - 
            (Math.sin(heading) * offsetDistance) / 111320;
          const cameraLat = updatedVehicle.position.lat - 
            (Math.cos(heading) * offsetDistance) / 111320;
          const cameraAlt = updatedVehicle.position.alt + offsetHeight;

          camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(
              cameraLon,
              cameraLat,
              cameraAlt
            ),
            orientation: {
              heading: heading,
              pitch: Cesium.Math.toRadians(-30),
              roll: 0,
            },
            duration: 0.1,
          });
        }
      } else if (!playerState.isInVehicle && (input.forward || input.backward || input.left || input.right)) {
        // Simple player movement on foot
        setPlayerState((prev) => {
          const moveSpeed = 5; // m/s
          const metersPerDegree = 111320;
          
          let newLat = prev.position.lat;
          let newLon = prev.position.lon;
          let newRotation = prev.rotation;

          if (input.forward) {
            newLat += (moveSpeed * dt) / metersPerDegree;
          }
          if (input.backward) {
            newLat -= (moveSpeed * dt) / metersPerDegree;
          }
          if (input.left) {
            newRotation += 2 * dt;
          }
          if (input.right) {
            newRotation -= 2 * dt;
          }

          return {
            ...prev,
            position: { ...prev.position, lat: newLat, lon: newLon },
            rotation: newRotation,
          };
        });

        // Update camera for player
        if (viewerRef.current) {
          const camera = viewerRef.current.camera;
          const playerPos = Cesium.Cartesian3.fromDegrees(
            playerState.position.lon,
            playerState.position.lat,
            playerState.position.alt + 10
          );

          camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(
              playerState.position.lon,
              playerState.position.lat,
              playerState.position.alt + 50
            ),
            orientation: {
              heading: playerState.rotation,
              pitch: Cesium.Math.toRadians(-45),
              roll: 0,
            },
            duration: 0.2,
          });
        }
      }

      setCurrentLocation(playerState.position);
    }, 16); // ~60 FPS

    return () => clearInterval(gameLoop);
  }, [playerState.isInVehicle, vehicleState, input]);

  const handleViewerReady = useCallback((v: Cesium.Viewer) => {
    setViewer(v);
    viewerRef.current = v;
  }, []);

  const handleEnterVehicle = useCallback(() => {
    if (vehicleState && !playerState.isInVehicle) {
      // Check distance to vehicle
      const distance = physicsEngine.getDistance(
        playerState.position,
        vehicleState.position
      );

      if (distance < 10) { // Within 10 meters
        setPlayerState((prev) => ({
          ...prev,
          isInVehicle: true,
          vehicleId: vehicleState.id,
          position: { ...vehicleState.position },
        }));
        resetAction();
      }
    }
  }, [vehicleState, playerState.isInVehicle, playerState.position, resetAction]);

  const handleExitVehicle = useCallback(() => {
    if (playerState.isInVehicle && vehicleState) {
      setPlayerState((prev) => ({
        ...prev,
        isInVehicle: false,
        vehicleId: null,
        position: {
          ...vehicleState.position,
          lat: vehicleState.position.lat + 0.0001, // Offset slightly
        },
      }));
      resetAction();
    }
  }, [playerState.isInVehicle, vehicleState, resetAction]);

  const handleSpawnVehicle = useCallback((typeId: string) => {
    const vehicleType = VEHICLE_TYPES[typeId];
    if (!vehicleType) return;

    const newVehicle: VehicleState = {
      id: `vehicle_${Date.now()}`,
      type: vehicleType,
      position: {
        lat: playerState.position.lat + 0.0002,
        lon: playerState.position.lon,
        alt: playerState.position.alt,
      },
      velocity: { x: 0, y: 0, z: 0 },
      rotation: playerState.rotation,
      speed: 0,
      steering: 0,
      health: vehicleType.health,
    };

    setVehicleState(newVehicle);
    
    // Automatically enter the spawned vehicle
    setTimeout(() => {
      setPlayerState((prev) => ({
        ...prev,
        isInVehicle: true,
        vehicleId: newVehicle.id,
        position: { ...newVehicle.position },
      }));
    }, 100);
  }, [playerState.position, playerState.rotation]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <CesiumWorld 
        startLocation={INITIAL_LOCATION} 
        onViewerReady={handleViewerReady}
      />
      
      {viewer && (
        <PlayerEntity
          playerState={playerState}
          vehicleState={vehicleState}
          viewer={viewer}
        />
      )}

      <UIOverlay
        playerState={playerState}
        vehicleState={vehicleState}
        location={currentLocation}
        onEnterVehicle={handleEnterVehicle}
        onExitVehicle={handleExitVehicle}
        onSpawnVehicle={handleSpawnVehicle}
      />
    </div>
  );
};

export default App;
