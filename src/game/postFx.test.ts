import test from 'node:test';
import assert from 'node:assert/strict';
import { computePostFxLook } from './postFx';

test('selective bloom stays subtle at noon and strongest at night for lamps/bioluminescence', () => {
  const noon = computePostFxLook({ timeOfDay: 'noon', weatherDarken: 0, rainIntensity: 0, preset: 'high' });
  const sunset = computePostFxLook({ timeOfDay: 'sunset', weatherDarken: 0, rainIntensity: 0, preset: 'high' });
  const night = computePostFxLook({ timeOfDay: 'night', weatherDarken: 0, rainIntensity: 0, preset: 'high' });

  assert.equal(noon.bloomEnabled, true);
  assert.ok(noon.bloomThreshold >= 1.18, 'noon bloom threshold must protect bright sand and clouds from blowing out');
  assert.ok(night.bloomStrength > sunset.bloomStrength && sunset.bloomStrength > noon.bloomStrength);
  assert.ok(night.bloomThreshold < noon.bloomThreshold);
});

test('low graphics preset disables bloom cleanly for performance', () => {
  const low = computePostFxLook({ timeOfDay: 'night', weatherDarken: 0, rainIntensity: 0, preset: 'low' });
  assert.equal(low.bloomEnabled, false);
  assert.equal(low.bloomStrength, 0);
});

test('overcast rain desaturates softly while split-toning shifts warm at sunset and cool at night', () => {
  const clearNoon = computePostFxLook({ timeOfDay: 'noon', weatherDarken: 0, rainIntensity: 0, preset: 'medium' });
  const stormNoon = computePostFxLook({ timeOfDay: 'noon', weatherDarken: 0.9, rainIntensity: 0.85, preset: 'medium' });
  assert.ok(stormNoon.saturationMul < clearNoon.saturationMul);

  const sunset = computePostFxLook({ timeOfDay: 'sunset', weatherDarken: 0, rainIntensity: 0, preset: 'high' });
  assert.ok(sunset.highlightTint[0] > sunset.highlightTint[2], 'sunset highlights should lean warm golden');
  assert.ok(sunset.shadowTint[2] > sunset.shadowTint[0], 'sunset shadows should lean cool violet/blue');

  const night = computePostFxLook({ timeOfDay: 'night', weatherDarken: 0, rainIntensity: 0, preset: 'high' });
  assert.ok(night.shadowTint[2] > night.shadowTint[0], 'night shadows should lean indigo');
});
