// src/components/CesiumWorld.tsx
import React, { useEffect, useRef } from 'react';
import * as Cesium from 'cesium';
import type { Location } from '../types';

interface CesiumWorldProps {
  startLocation: Location;
  onViewerReady?: (viewer: Cesium.Viewer) => void;
}

const CESIUM_TOKEN = import.meta.env.VITE_CESIUM_TOKEN || '';

export const CesiumWorld: React.FC<CesiumWorldProps> = ({ 
  startLocation, 
  onViewerReady 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Set Cesium Ion token if available
    if (CESIUM_TOKEN) {
      Cesium.Ion.defaultAccessToken = CESIUM_TOKEN;
    }

    const viewer = new Cesium.Viewer(containerRef.current, {
      terrainProvider: undefined,
      baseLayerPicker: true,
      navigationHelpButton: true,
      animation: false,
      timeline: false,
      fullscreenButton: true,
      vrButton: false,
      homeButton: true,
      infoBox: true,
      selectionIndicator: true,
    });

    // Enable lighting based on sun position
    viewer.scene.globe.enableLighting = true;

    // Add 3D buildings from OSM (Cesium Ion Asset ID 96188)
    Cesium.Cesium3DTileset.fromUrl(
      Cesium.IonResource.fromAssetId(96188) as unknown as string
    ).then((tileset) => {
      viewer.scene.primitives.add(tileset);
    }).catch((error) => {
      console.log('OSM Buildings not loaded:', error);
    });

    // Fly to start location
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(
        startLocation.lon,
        startLocation.lat,
        startLocation.alt + 500
      ),
      orientation: {
        heading: Cesium.Math.toRadians(0),
        pitch: Cesium.Math.toRadians(-45),
        roll: 0.0,
      },
      duration: 3,
    });

    viewerRef.current = viewer;
    
    if (onViewerReady) {
      onViewerReady(viewer);
    }

    return () => {
      viewer.destroy();
    };
  }, [startLocation.lat, startLocation.lon, startLocation.alt]);

  return (
    <div 
      ref={containerRef} 
      id="cesiumContainer" 
      style={{ width: '100%', height: '100%' }}
    />
  );
};
