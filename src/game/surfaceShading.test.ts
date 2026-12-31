import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  SURFACE_SHADING_PROFILES,
  computeMetalRoughness,
  computeSubsurfaceTransmission,
  computeWetSurfaceResponse,
  computeWeatheringMasks,
  createCozyShadingUniforms,
  syncCozyShadingUniforms,
} from './surfaceShading';

test('computeMetalRoughness produces crisp metallic sheen vs dull matte range', () => {
  const polished = computeMetalRoughness(0, 0, 0);
  const brushed = computeMetalRoughness(0.5, 0.5, 0);
  const scratched = computeMetalRoughness(0.8, 0.8, 1.0);
  assert.ok(polished >= 0.22 && polished <= 0.28, `expected polished ~0.24, got ${polished}`);
  assert.ok(brushed > polished && brushed < 0.50, `expected brushed ~0.39, got ${brushed}`);
  assert.ok(scratched > brushed && scratched <= 0.76, `expected scratched <=0.76, got ${scratched}`);
});

test('computeWetSurfaceResponse keeps high props dry in sun and wet in rain', () => {
  const dryRock = computeWetSurfaceResponse(2.5, 0.14, 0, 1.0, 'stone', 0.94);
  assert.equal(dryRock.wetness, 0);
  assert.equal(dryRock.albedoDarken, 1);
  assert.equal(dryRock.targetRoughness, 0.94);

  const rainyTop = computeWetSurfaceResponse(2.5, 0.14, 1.0, 1.0, 'stone', 0.94);
  const rainyUnderhang = computeWetSurfaceResponse(2.5, 0.14, 1.0, -0.8, 'stone', 0.94);
  assert.ok(rainyTop.wetness > 0.75, 'rainy upward face should be very wet');
  assert.ok(rainyTop.wetness > rainyUnderhang.wetness, 'top faces collect more rain than overhangs');
  assert.ok(rainyTop.albedoDarken < 0.78, 'wet stone should darken noticeably');
  assert.ok(rainyTop.targetRoughness < 0.45, 'wet stone should become glossier');
});

test('computeWetSurfaceResponse tracks dynamic waterline elevation', () => {
  const lowTide = computeWetSurfaceResponse(0.45, 0.10, 0, 0.6, 'wood', 0.92);
  const highTide = computeWetSurfaceResponse(0.45, 0.50, 0, 0.6, 'wood', 0.92);
  assert.equal(lowTide.waterlineWet, 0);
  assert.ok(highTide.waterlineWet > 0.85, 'rising tide should dynamically wet timber');
  assert.ok(highTide.targetRoughness < lowTide.targetRoughness);
});

test('computeSubsurfaceTransmission glows when backlit and is strictly zero at night', () => {
  const night = computeSubsurfaceTransmission(1.0, 0.0, 0.8, 0.42);
  assert.equal(night, 0, 'foliage/flags must not self-glow at night');

  const frontLit = computeSubsurfaceTransmission(-0.5, 1.0, 0.8, 0.42);
  const backLit = computeSubsurfaceTransmission(0.95, 1.0, 0.8, 0.42);
  assert.ok(backLit > frontLit * 2.5, `backlit SSS (${backLit}) should strongly exceed front-lit (${frontLit})`);
});

test('computeWeatheringMasks produces cavity AO, upward moss, base grime, and edge wear', () => {
  const stone = SURFACE_SHADING_PROFILES.stone;
  const top = computeWeatheringMasks(0.95, 1.2, 0.1, 0.9, stone);
  const underhang = computeWeatheringMasks(-0.9, 0.0, 0.85, 0.9, stone);
  assert.ok(top.mossMask > 0.15, 'upward noisy rock should pick up moss patina');
  assert.equal(underhang.mossMask, 0, 'underside should not grow top moss');
  assert.ok(underhang.cavityAO < top.cavityAO, 'underside cavity should be darker than sunlit top');
  assert.ok(underhang.edgeWearMask > top.edgeWearMask, 'grazing edge should carry wear highlight');
});

test('syncCozyShadingUniforms clamps and normalizes shared shader uniforms', () => {
  const u = createCozyShadingUniforms();
  syncCozyShadingUniforms(u, {
    rainAmt: 1.4,
    waterBaseY: 0.42,
    sunDir: new THREE.Vector3(3, 4, 0),
    sunColor: new THREE.Color(0xffaa66),
    sunStrength: 2.2,
    weatherDarken: -0.3,
    time: 12.5,
  });
  assert.equal(u.uRainAmt.value, 1);
  assert.equal(u.uWaterBaseY.value, 0.42);
  assert.ok(Math.abs(u.uSunDir.value.length() - 1) < 1e-5);
  assert.equal(u.uSunStrength.value, 1.4);
  assert.equal(u.uWeatherDarken.value, 0);
  assert.equal(u.uTime.value, 12.5);
});
