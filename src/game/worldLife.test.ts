import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAmbientTempC,
  getIdealBaseScale,
  getNpcScheduleForClock,
  isBoatOperational,
  isControllableVehicleKind,
  isLandVehicleKind,
  isNpcStepBlockedBySlope,
  updateNpcStuckDetector,
} from './worldLife';

test('ambient temperature responds realistically to season, time, and weather', () => {
  const hotNoon = computeAmbientTempC('summer', 'noon', 'clear');
  const coldStorm = computeAmbientTempC('winter', 'night', 'storm');
  assert.ok(hotNoon >= 30);
  assert.ok(coldStorm < 0);
  assert.ok(hotNoon > coldStorm + 35);
});

test('NPC daily schedules support all 4 characters and seek shelter in bad weather', () => {
  assert.equal(getNpcScheduleForClock(0.28, 0).activity, 'stretch');
  assert.equal(getNpcScheduleForClock(0.52, 0).activity, 'shell_hunt');
  assert.equal(getNpcScheduleForClock(0.73, 0).activity, 'admire_sea');
  assert.equal(getNpcScheduleForClock(0.92, 0).activity, 'stargaze');
  assert.notEqual(getNpcScheduleForClock(0.52, 0).activity, getNpcScheduleForClock(0.52, 1).activity);
  for (const idx of [0, 1, 2, 3] as const) {
    const shelter = getNpcScheduleForClock(0.52, idx, true);
    assert.equal(shelter.activity, 'shelter');
    assert.equal(shelter.zoneBias, 'keep');
    assert.ok(shelter.speedMul >= 1.0 && shelter.speedMul <= 1.25);
  }
});

test('boats stop operating when stranded, flipped, airborne, buried, or destroyed', () => {
  const healthy = {
    inWater: true,
    toppled: false,
    tiltX: 0.05,
    tiltZ: -0.04,
    erosion: 0.1,
    hp: 100,
    maxHp: 100,
    suspended: false,
    isAirborne: false,
    burial: 0,
  };
  assert.equal(isBoatOperational(healthy), true);
  assert.equal(isBoatOperational({ ...healthy, inWater: false }), false);
  assert.equal(isBoatOperational({ ...healthy, toppled: true }), false);
  assert.equal(isBoatOperational({ ...healthy, tiltZ: 0.9 }), false);
  assert.equal(isBoatOperational({ ...healthy, erosion: 0.9 }), false);
  assert.equal(isBoatOperational({ ...healthy, hp: 5 }), false);
  assert.equal(isBoatOperational({ ...healthy, isAirborne: true }), false);
  assert.equal(isBoatOperational({ ...healthy, suspended: true }), false);
  assert.equal(isBoatOperational({ ...healthy, burial: 0.6 }), false);
});

test('vehicle controls identify boats, motorbike, and land toy vehicles', () => {
  assert.equal(isControllableVehicleKind('boat'), true);
  assert.equal(isControllableVehicleKind('fishing_boat'), true);
  assert.equal(isControllableVehicleKind('toy_car'), true);
  assert.equal(isControllableVehicleKind('motorbike'), true);
  assert.equal(isControllableVehicleKind('army_jeep'), true);
  assert.equal(isControllableVehicleKind('toy_truck'), true);
  assert.equal(isLandVehicleKind('toy_car'), true);
  assert.equal(isLandVehicleKind('motorbike'), true);
  assert.equal(isLandVehicleKind('boat'), false);
  assert.equal(isControllableVehicleKind('wall'), false);
});

test('ideal asset scales stay inside comfortable proportions', () => {
  for (const kind of ['boat', 'fishing_boat', 'toy_car', 'motorbike', 'army_jeep', 'toy_truck', 'beach_ball', 'tree', 'wall'] as const) {
    const s = getIdealBaseScale(kind);
    assert.ok(s >= 0.8 && s <= 1.25, `Scale for ${kind} (${s}) out of ideal range`);
  }
});

test('isNpcStepBlockedBySlope blocks steep spikes and deep drops above 0.35m', () => {
  assert.equal(isNpcStepBlockedBySlope(1.0, 1.2, 0.35), false);
  assert.equal(isNpcStepBlockedBySlope(1.0, 0.72, 0.35), false);
  assert.equal(isNpcStepBlockedBySlope(1.0, 1.5, 0.35), true);
  assert.equal(isNpcStepBlockedBySlope(1.0, 0.5, 0.35), true);
});

test('updateNpcStuckDetector triggers after 1.0s when walking NPC barely moves and resets cleanly', () => {
  const state = { stuckTimer: 0, stuckCheckX: 0, stuckCheckZ: 0 };
  assert.equal(updateNpcStuckDetector(state, 0.01, 0.01, true, 0.6, 1.0, 0.05), false);
  assert.equal(updateNpcStuckDetector(state, 0.02, 0.01, true, 0.5, 1.0, 0.05), true);
  assert.equal(state.stuckTimer, 0);

  // Moving normally resets without triggering
  assert.equal(updateNpcStuckDetector(state, 0.02, 0.01, true, 0.5, 1.0, 0.05), false);
  assert.equal(updateNpcStuckDetector(state, 0.6, 0.0, true, 0.6, 1.0, 0.05), false);

  // Idle/not walking resets timer and anchors position
  assert.equal(updateNpcStuckDetector(state, 0.6, 0.0, false, 2.0, 1.0, 0.05), false);
  assert.equal(state.stuckTimer, 0);
});

