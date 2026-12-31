import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBoidsSteering,
  dampBankAngle,
  DEFAULT_FISH_BOIDS,
  normalizeAngleDelta,
  rotateAngleToward,
  type BoidAgent2D,
} from './boids';

test('normalizeAngleDelta wraps shortest arc across +/-PI', () => {
  const d = normalizeAngleDelta(Math.PI - 0.1, -Math.PI + 0.1);
  assert.ok(Math.abs(d - 0.2) < 1e-6, `expected +0.2 wrap delta, got ${d}`);
  const dNeg = normalizeAngleDelta(-Math.PI + 0.1, Math.PI - 0.1);
  assert.ok(Math.abs(dNeg + 0.2) < 1e-6, `expected -0.2 wrap delta, got ${dNeg}`);
});

test('boids separation pushes crowded fish apart', () => {
  const fish: BoidAgent2D[] = [
    { x: 0, z: 0, angle: 0, speed: 1 },
    { x: 0.25, z: 0, angle: 0, speed: 1 },
  ];
  const s = computeBoidsSteering(fish, 0, DEFAULT_FISH_BOIDS);
  assert.equal(s.neighborCount, 1);
  assert.ok(s.steerX < -0.1, `expected left repulsion away from neighbor at +X, got ${s.steerX}`);
});

test('boids cohesion and alignment guide separated fish toward school center and heading', () => {
  const fish: BoidAgent2D[] = [
    { x: 0, z: 0, angle: Math.PI * 0.5, speed: 1 },
    { x: 2.0, z: 0, angle: 0, speed: 1 },
    { x: 2.2, z: 0.4, angle: 0, speed: 1 },
  ];
  const s = computeBoidsSteering(fish, 0, DEFAULT_FISH_BOIDS);
  assert.equal(s.neighborCount, 2);
  assert.ok(s.steerX > 0.1, 'cohesion should pull toward school center at +X');
  assert.ok(s.steerZ > 0.5, 'alignment should steer toward neighbors heading +Z (angle 0)');
  assert.ok(s.desiredAngle !== null && Number.isFinite(s.desiredAngle));
});

test('boids respects species group filter and ignores distant neighbors', () => {
  const agents: BoidAgent2D[] = [
    { x: 0, z: 0, angle: 0, speed: 1, flockId: 'clown' },
    { x: 0.3, z: 0, angle: 0, speed: 1, flockId: 'blue' },
    { x: 10, z: 10, angle: 0, speed: 1, flockId: 'clown' },
  ];
  const s = computeBoidsSteering(agents, 0, DEFAULT_FISH_BOIDS);
  assert.equal(s.neighborCount, 0);
  assert.equal(s.desiredAngle, null);
});

test('rotateAngleToward and dampBankAngle remain bounded and smooth', () => {
  const rotated = rotateAngleToward(0, 1.5, 0.2);
  assert.ok(Math.abs(rotated - 0.2) < 1e-6);
  const bank = dampBankAngle(0, 1.2, 0.1, 0.34, 0.24, 10);
  assert.ok(bank < 0 && bank >= -0.34, `expected bounded negative bank roll, got ${bank}`);
  const bankClamped = dampBankAngle(0, 50, 1.0, 0.34, 0.24, 10);
  assert.ok(Math.abs(bankClamped + 0.34) < 0.01, `expected bank clamped near -0.34, got ${bankClamped}`);
});
