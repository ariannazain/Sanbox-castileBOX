/**
 * Pure, deterministic Boids flocking & dynamic banking/lean helpers
 * for ocean fish schools and circling coastal seagulls.
 */

export interface BoidAgent2D {
  x: number;
  z: number;
  angle: number;
  speed: number;
  /** Optional flock identifier so species or groups school naturally together. */
  flockId?: string | number;
}

export interface BoidsParams2D {
  neighborDist: number;
  separationDist: number;
  separationWeight: number;
  alignmentWeight: number;
  cohesionWeight: number;
  maxSteer: number;
}

export interface BoidsSteerResult {
  steerX: number;
  steerZ: number;
  neighborCount: number;
  desiredAngle: number | null;
}

export const DEFAULT_FISH_BOIDS: Readonly<BoidsParams2D> = {
  neighborDist: 2.8,
  separationDist: 0.92,
  separationWeight: 1.55,
  alignmentWeight: 1.05,
  cohesionWeight: 0.72,
  maxSteer: 1.8,
};

export const DEFAULT_GULL_BOIDS: Readonly<BoidsParams2D> = {
  neighborDist: 6.5,
  separationDist: 2.4,
  separationWeight: 1.35,
  alignmentWeight: 0.65,
  cohesionWeight: 0.45,
  maxSteer: 1.2,
};

/** Shortest signed angular delta in [-PI, PI]. */
export function normalizeAngleDelta(from: number, to: number): number {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Smoothly rotates `current` toward `target` by at most `maxStep` radians. */
export function rotateAngleToward(current: number, target: number, maxStep: number): number {
  const diff = normalizeAngleDelta(current, target);
  if (Math.abs(diff) <= maxStep) return target;
  return current + Math.sign(diff) * Math.max(0, maxStep);
}

/** Computes a smooth banking/roll angle proportional to angular turn rate. */
export function dampBankAngle(
  currentBank: number,
  turnRateRadPerSec: number,
  dt: number,
  maxBankRad = 0.34,
  gain = 0.24,
  response = 7.5,
): number {
  const clampedTarget = Math.max(-maxBankRad, Math.min(maxBankRad, -turnRateRadPerSec * gain));
  const t = 1 - Math.exp(-Math.max(0, response) * Math.max(0, dt));
  return currentBank + (clampedTarget - currentBank) * t;
}

/**
 * Computes separation, alignment, and cohesion steering for `agents[index]`.
 * Zero heap allocations beyond the tiny returned result object.
 */
export function computeBoidsSteering(
  agents: ReadonlyArray<BoidAgent2D>,
  index: number,
  params: BoidsParams2D = DEFAULT_FISH_BOIDS,
): BoidsSteerResult {
  const self = agents[index];
  if (!self) {
    return { steerX: 0, steerZ: 0, neighborCount: 0, desiredAngle: null };
  }

  const nDist2 = params.neighborDist * params.neighborDist;
  const sDist = Math.max(0.05, params.separationDist);
  const sDist2 = sDist * sDist;

  let sepX = 0;
  let sepZ = 0;
  let aliX = 0;
  let aliZ = 0;
  let cohX = 0;
  let cohZ = 0;
  let neighbors = 0;

  for (let j = 0; j < agents.length; j++) {
    if (j === index) continue;
    const other = agents[j];
    if (self.flockId !== undefined && other.flockId !== undefined && self.flockId !== other.flockId) {
      continue;
    }
    const dx = other.x - self.x;
    const dz = other.z - self.z;
    const d2 = dx * dx + dz * dz;
    if (d2 > nDist2 || d2 < 1e-8) continue;

    neighbors++;
    cohX += other.x;
    cohZ += other.z;
    aliX += Math.sin(other.angle);
    aliZ += Math.cos(other.angle);

    if (d2 < sDist2) {
      const d = Math.sqrt(d2);
      const push = (sDist - d) / sDist;
      sepX -= (dx / d) * push;
      sepZ -= (dz / d) * push;
    }
  }

  if (neighbors === 0) {
    return { steerX: 0, steerZ: 0, neighborCount: 0, desiredAngle: null };
  }

  const invN = 1 / neighbors;
  // Cohesion points from self toward local neighbor center of mass
  let cx = cohX * invN - self.x;
  let cz = cohZ * invN - self.z;
  const cLen = Math.hypot(cx, cz);
  if (cLen > 1e-5) {
    cx /= cLen;
    cz /= cLen;
  }

  // Alignment normalizes average neighbor heading
  let ax = aliX * invN;
  let az = aliZ * invN;
  const aLen = Math.hypot(ax, az);
  if (aLen > 1e-5) {
    ax /= aLen;
    az /= aLen;
  }

  let steerX =
    sepX * params.separationWeight +
    ax * params.alignmentWeight +
    cx * params.cohesionWeight;
  let steerZ =
    sepZ * params.separationWeight +
    az * params.alignmentWeight +
    cz * params.cohesionWeight;

  const steerLen = Math.hypot(steerX, steerZ);
  if (steerLen > params.maxSteer && steerLen > 1e-6) {
    const scale = params.maxSteer / steerLen;
    steerX *= scale;
    steerZ *= scale;
  }

  return {
    steerX,
    steerZ,
    neighborCount: neighbors,
    desiredAngle: steerLen > 0.04 ? Math.atan2(steerX, steerZ) : null,
  };
}
