// src/types/index.ts

export interface Location {
  lat: number;
  lon: number;
  alt: number;
}

export interface PlayerState {
  position: Location;
  velocity: { x: number; y: number; z: number };
  rotation: number;
  health: number;
  isInVehicle: boolean;
  vehicleId: string | null;
}

export interface VehicleType {
  id: string;
  name: string;
  maxSpeed: number;
  acceleration: number;
  turnSpeed: number;
  health: number;
}

export interface VehicleState {
  id: string;
  type: VehicleType;
  position: Location;
  velocity: { x: number; y: number; z: number };
  rotation: number;
  speed: number;
  steering: number;
  health: number;
}

export interface InputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  action: boolean;
  jump: boolean;
}

export const VEHICLE_TYPES: Record<string, VehicleType> = {
  car: {
    id: 'car',
    name: 'Car',
    maxSpeed: 120,
    acceleration: 30,
    turnSpeed: 2.5,
    health: 100,
  },
  motorcycle: {
    id: 'motorcycle',
    name: 'Motorcycle',
    maxSpeed: 150,
    acceleration: 40,
    turnSpeed: 3.0,
    health: 50,
  },
  boat: {
    id: 'boat',
    name: 'Boat',
    maxSpeed: 60,
    acceleration: 15,
    turnSpeed: 1.5,
    health: 80,
  },
};

export const DEFAULT_SPAWN_LOCATIONS: Location[] = [
  { lat: 40.7128, lon: -74.0060, alt: 10 }, // New York
  { lat: 51.5074, lon: -0.1278, alt: 10 }, // London
  { lat: 35.6762, lon: 139.6503, alt: 10 }, // Tokyo
  { lat: 48.8566, lon: 2.3522, alt: 10 }, // Paris
  { lat: -33.8688, lon: 151.2093, alt: 10 }, // Sydney
];
