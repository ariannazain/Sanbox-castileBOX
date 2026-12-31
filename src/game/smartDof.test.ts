import assert from 'node:assert/strict';
import test from 'node:test';
import { computeProportionalZoomDistance, updateSmartTiltShift } from './smartDof';

test('updateSmartTiltShift suppresses blur strongly on close-up detail inspection (dist < 3.0)', () => {
  const close = updateSmartTiltShift({
    distance: 2.0,
    pitchRad: 0.72,
    isEditingObject: false,
    isExplorerPov: false,
    userStrength: 1.0,
    userBand: 0.13,
    baseFocusY: 0.48,
  });
  const overview = updateSmartTiltShift({
    distance: 8.5,
    pitchRad: 0.72,
    isEditingObject: false,
    isExplorerPov: false,
    userStrength: 1.0,
    userBand: 0.13,
    baseFocusY: 0.48,
  });
  assert.ok(close.maxBlur < 0.35, `expected minimal blur when dist < 3.0, got ${close.maxBlur}`);
  assert.ok(overview.maxBlur > close.maxBlur * 5, 'overview angle must show much stronger diorama bokeh than close-up');
  assert.ok(close.halfBand > overview.halfBand, 'close-up focus band must be wider');
});

test('updateSmartTiltShift locks focus Y to selected object and reduces blur while editing', () => {
  const locked = updateSmartTiltShift({
    distance: 9.0,
    pitchRad: 0.65,
    isEditingObject: true,
    isExplorerPov: false,
    userStrength: 1.0,
    userBand: 0.13,
    baseFocusY: 0.48,
    lockedFocusY: 0.66,
  });
  const free = updateSmartTiltShift({
    distance: 9.0,
    pitchRad: 0.65,
    isEditingObject: false,
    isExplorerPov: false,
    userStrength: 1.0,
    userBand: 0.13,
    baseFocusY: 0.48,
  });
  assert.ok(Math.abs(locked.focusY - 0.66) < 1e-6, 'locked focusY must track active object screen coordinate');
  assert.ok(locked.maxBlur < free.maxBlur * 0.45, 'editing an object must sharpen the lens significantly');
  assert.ok(locked.halfBand >= 0.28, 'editing widens the crisp focus band');
});

test('updateSmartTiltShift boosts bokeh at elevated overview pitch compared to flat horizon view', () => {
  const flat = updateSmartTiltShift({
    distance: 8.0,
    pitchRad: 0.12,
    isEditingObject: false,
    isExplorerPov: false,
    userStrength: 1.0,
    userBand: 0.13,
    baseFocusY: 0.48,
  });
  const elevated = updateSmartTiltShift({
    distance: 8.0,
    pitchRad: 0.78,
    isEditingObject: false,
    isExplorerPov: false,
    userStrength: 1.0,
    userBand: 0.13,
    baseFocusY: 0.48,
  });
  assert.ok(elevated.maxBlur > flat.maxBlur * 2.0, 'elevated pitch > 0.35 rad should amplify diorama tilt-shift');
});

test('computeProportionalZoomDistance scales wheel step with camera distance and respects clamps', () => {
  const farStep = Math.abs(computeProportionalZoomDistance(12, 100, 1.5, 25) - 12);
  const nearStep = Math.abs(computeProportionalZoomDistance(2.5, 100, 1.5, 25) - 2.5);
  assert.ok(farStep > nearStep * 3.5, `expected proportional zoom step: far=${farStep}, near=${nearStep}`);
  assert.equal(computeProportionalZoomDistance(1.6, -240, 1.5, 25), 1.5);
  assert.equal(computeProportionalZoomDistance(24.8, 240, 1.5, 25), 25);
});
