// src/utils/physics.ts
import { Cartesian3, Cartographic, Math as CesiumMath } from 'cesium';
import type { VehicleState, VehicleType, InputState, Location } from '../types';

export class PhysicsEngine {
  private gravity = -9.81;
  private friction = 0.98;
  private airResistance = 0.995;

  updateVehicle(
    vehicle: VehicleState,
    input: InputState,
    dt: number
  ): VehicleState {
    const { type } = vehicle;
    let { speed, steering, rotation, position, velocity } = vehicle;

    // Acceleration
    if (input.forward) {
      speed += type.acceleration * dt;
    } else if (input.backward) {
      speed -= type.acceleration * dt;
    }

    // Apply friction when no input
    if (!input.forward && !input.backward) {
      speed *= this.friction;
    }

    // Clamp speed
    speed = Math.max(-type.maxSpeed / 2, Math.min(type.maxSpeed, speed));

    // Stop completely if very slow
    if (Math.abs(speed) < 0.1) {
      speed = 0;
    }

    // Steering (only when moving)
    if (Math.abs(speed) > 0.5) {
      const turnFactor = speed / type.maxSpeed;
      if (input.left) {
        steering += type.turnSpeed * dt * turnFactor;
      }
      if (input.right) {
        steering -= type.turnSpeed * dt * turnFactor;
      }
    }

    // Return steering to center
    steering *= 0.95;

    // Update rotation based on steering and speed
    rotation += steering * (speed / type.maxSpeed) * dt * 2;
    rotation = CesiumMath.zeroToTwoPi(rotation);

    // Calculate velocity vector
    const forwardX = Math.sin(rotation);
    const forwardZ = Math.cos(rotation);

    velocity.x = forwardX * speed;
    velocity.z = forwardZ * speed;

    // Update position
    const cartographic = Cartographic.fromCartesian(
      Cartesian3.fromDegrees(position.lon, position.lat, position.alt)
    );

    const metersPerDegree = 111320;
    const deltaLon = (velocity.x * dt) / (metersPerDegree * Math.cos(cartographic.latitude));
    const deltaLat = (velocity.z * dt) / metersPerDegree;

    position.lon += deltaLon;
    position.lat += deltaLat;

    return {
      ...vehicle,
      speed,
      steering,
      rotation,
      position,
      velocity,
    };
  }

  interpolatePosition(
    start: Location,
    end: Location,
    t: number
  ): Location {
    return {
      lat: start.lat + (end.lat - start.lat) * t,
      lon: start.lon + (end.lon - start.lon) * t,
      alt: start.alt + (end.alt - start.alt) * t,
    };
  }

  getDistance(loc1: Location, loc2: Location): number {
    const R = 6371000; // Earth radius in meters
    const dLat = ((loc2.lat - loc1.lat) * Math.PI) / 180;
    const dLon = ((loc2.lon - loc1.lon) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((loc1.lat * Math.PI) / 180) *
        Math.cos((loc2.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

export const physicsEngine = new PhysicsEngine();
