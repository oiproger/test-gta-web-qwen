// src/components/PlayerEntity.tsx
import React, { useEffect, useRef } from 'react';
import * as Cesium from 'cesium';
import type { PlayerState, VehicleState, Location } from '../types';

interface PlayerEntityProps {
  playerState: PlayerState;
  vehicleState: VehicleState | null;
  viewer: Cesium.Viewer | null;
}

export const PlayerEntity: React.FC<PlayerEntityProps> = ({
  playerState,
  vehicleState,
  viewer,
}) => {
  const playerEntityRef = useRef<Cesium.Entity | null>(null);
  const vehicleEntityRef = useRef<Cesium.Entity | null>(null);

  useEffect(() => {
    if (!viewer) return;

    // Create player entity (visible when not in vehicle)
    if (!playerEntityRef.current) {
      playerEntityRef.current = viewer.entities.add({
        position: new Cesium.ConstantPositionProperty(
          Cesium.Cartesian3.fromDegrees(
            playerState.position.lon,
            playerState.position.lat,
            playerState.position.alt + 2
          )
        ),
        point: {
          pixelSize: 10,
          color: Cesium.Color.RED,
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
        },
        label: {
          text: 'Player',
          font: '14px sans-serif',
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new Cesium.Cartesian2(0, -20),
        },
      });
    }

    // Update player position
    if (playerEntityRef.current && !playerState.isInVehicle) {
      playerEntityRef.current.position = new Cesium.ConstantPositionProperty(
        Cesium.Cartesian3.fromDegrees(
          playerState.position.lon,
          playerState.position.lat,
          playerState.position.alt + 2
        )
      );
      playerEntityRef.current.show = true;
    } else if (playerEntityRef.current) {
      playerEntityRef.current.show = false;
    }

    // Handle vehicle entity
    if (vehicleState) {
      if (!vehicleEntityRef.current) {
        vehicleEntityRef.current = viewer.entities.add({
          position: new Cesium.ConstantPositionProperty(
            Cesium.Cartesian3.fromDegrees(
              vehicleState.position.lon,
              vehicleState.position.lat,
              vehicleState.position.alt + 1.5
            )
          ),
          box: {
            dimensions: new Cesium.Cartesian3(4, 2, 2),
            material: Cesium.Color.BLUE.withAlpha(0.8),
            outline: true,
            outlineColor: Cesium.Color.WHITE,
          },
          orientation: new Cesium.ConstantProperty(new Cesium.Quaternion()),
        });
      }

      // Update vehicle position and rotation
      if (vehicleEntityRef.current) {
        vehicleEntityRef.current.position = new Cesium.ConstantPositionProperty(
          Cesium.Cartesian3.fromDegrees(
            vehicleState.position.lon,
            vehicleState.position.lat,
            vehicleState.position.alt + 1.5
          )
        );

        // Update orientation based on rotation
        const heading = vehicleState.rotation;
        const pitch = 0;
        const roll = 0;
        vehicleEntityRef.current.orientation = new Cesium.ConstantProperty(
          Cesium.Transforms.headingPitchRollQuaternion(
            Cesium.Cartesian3.fromDegrees(
              vehicleState.position.lon,
              vehicleState.position.lat,
              vehicleState.position.alt
            ),
            new Cesium.HeadingPitchRoll(heading, pitch, roll)
          )
        );

        vehicleEntityRef.current.show = true;
      }
    } else if (vehicleEntityRef.current) {
      vehicleEntityRef.current.show = false;
    }

    return () => {
      if (playerEntityRef.current && viewer) {
        viewer.entities.remove(playerEntityRef.current);
      }
      if (vehicleEntityRef.current && viewer) {
        viewer.entities.remove(vehicleEntityRef.current);
      }
    };
  }, [viewer, playerState.position.lat, playerState.position.lon, playerState.position.alt, playerState.isInVehicle, vehicleState]);

  return null;
};

// Helper function to spawn player at location
export const spawnPlayerAtLocation = (
  viewer: Cesium.Viewer,
  location: Location
): { entity: Cesium.Entity; initialPosition: Cesium.Cartesian3 } => {
  const position = Cesium.Cartesian3.fromDegrees(
    location.lon,
    location.lat,
    location.alt
  );

  const playerEntity = viewer.entities.add({
    position: new Cesium.ConstantPositionProperty(position),
    point: {
      pixelSize: 10,
      color: Cesium.Color.RED,
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 2,
    },
    label: {
      text: 'Player',
      font: '14px sans-serif',
      fillColor: Cesium.Color.WHITE,
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 2,
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      pixelOffset: new Cesium.Cartesian2(0, -20),
    },
  });

  return { entity: playerEntity, initialPosition: position };
};
