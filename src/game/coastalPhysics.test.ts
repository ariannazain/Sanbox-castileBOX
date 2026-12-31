import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAmbientWaveSetEnvelope,
  computeCoastalImpact,
  computeCoastalImpactInto,
  computeLunarTideOffset,
  computeWaveEnergyDamageFactor,
  type CoastalImpactResult,
} from './coastalPhysics';

test('semi-diurnal lunar tide peaks at midnight & midday and dips at dawn & dusk', () => {
  const midnight = computeLunarTideOffset(0.0, 1, 0.1);
  const dawn = computeLunarTideOffset(0.25, 1, 0.1);
  const midday = computeLunarTideOffset(0.5, 1, 0.1);
  const dusk = computeLunarTideOffset(0.75, 1, 0.1);

  assert.ok(midnight.offset > dawn.offset, 'Midnight high tide should exceed dawn low tide');
  assert.ok(midnight.offset > dusk.offset, 'Midnight high tide should exceed dusk low tide');
  assert.ok(midday.offset > dawn.offset, 'Midday bulge should exceed dawn low tide');
  assert.ok(
    midnight.offset > midday.offset,
    'Nighttime moon-zenith high tide should rise slightly higher than midday bulge',
  );
});

test('spring tide (day 1) has wider tidal range than neap tide (day 8)', () => {
  const springHigh = computeLunarTideOffset(0.0, 1, 0.1);
  const neapHigh = computeLunarTideOffset(0.0, 8, 0.1);
  assert.ok(springHigh.springFactor > 0.95);
  assert.ok(neapHigh.springFactor < 0.15);
  assert.ok(springHigh.offset > neapHigh.offset * 1.35);
});

test('ambient wave-set envelope stays gently active even when sea chop is zero', () => {
  let minVal = Infinity;
  let maxVal = -Infinity;
  for (let i = 0; i < 60; i++) {
    const e = computeAmbientWaveSetEnvelope(i * 1.5, 0);
    minVal = Math.min(minVal, e);
    maxVal = Math.max(maxVal, e);
  }
  assert.ok(minVal > 0.55, `Calm sea wave-set floor should stay > 0.55, got ${minVal}`);
  assert.ok(maxVal > minVal + 0.18, 'Wave-set envelope should naturally breathe between lulls and sets');
});

test('calm gentle swash stays constructive with zero sand scour', () => {
  const impact = computeCoastalImpact({
    depth: 0.12,
    vx: 0.05,
    vz: -0.25,
    chop: 0.16,
    runup: 0.04,
    shadow: 0,
    rain: 0,
    springFactor: 0.5,
  });
  assert.equal(impact.regime, 'constructive');
  assert.equal(impact.sandScourRate, 0);
  assert.ok(impact.wetRate > 0.5);
});

test('stormy seaward backwash becomes destructive and scours sand', () => {
  const impact = computeCoastalImpact({
    depth: 0.25,
    vx: 0.2,
    vz: 1.85,
    chop: 1.3,
    runup: 0.55,
    shadow: 0,
    rain: 0.8,
    springFactor: 1.0,
  });
  assert.equal(impact.regime, 'destructive');
  assert.ok(impact.sandScourRate > 0.01);
  assert.ok(impact.forceZ > 0.4, 'Backwash force should pull seaward (+Z)');
  assert.ok(impact.abrasion > 0.5);
});

test('solid breakwater shadow shields sand and props from hydraulic scour & abrasion', () => {
  const exposed = computeCoastalImpact({
    depth: 0.24,
    vx: 0.15,
    vz: 1.7,
    chop: 1.25,
    runup: 0.65,
    shadow: 0,
    rain: 0,
    springFactor: 0.8,
  });
  const sheltered = computeCoastalImpact({
    depth: 0.24,
    vx: 0.15,
    vz: 1.7,
    chop: 1.25,
    runup: 0.65,
    shadow: 0.92,
    rain: 0,
    springFactor: 0.8,
  });
  assert.ok(sheltered.sandScourRate < exposed.sandScourRate * 0.25);
  assert.ok(sheltered.abrasion < exposed.abrasion * 0.3);
  assert.ok(Math.abs(sheltered.forceZ) < Math.abs(exposed.forceZ) * 0.3);
});

test('computeCoastalImpactInto writes identical values into reusable buffer', () => {
  const input = {
    depth: 0.22,
    vx: 0.18,
    vz: 1.4,
    chop: 1.05,
    runup: 0.42,
    shadow: 0.25,
    rain: 0.3,
    springFactor: 0.9,
  };
  const out: CoastalImpactResult = {
    regime: 'constructive',
    sandScourRate: 0,
    wetRate: 0,
    forceX: 0,
    forceZ: 0,
    abrasion: 0,
  };
  const ret = computeCoastalImpactInto(input, out);
  assert.equal(ret, out);
  assert.deepEqual(out, computeCoastalImpact(input));
});

test('lunar tide peak shifts later by ~50 minutes on consecutive days', () => {
  const day1 = computeLunarTideOffset(0.0, 1, 0.1).offset;
  const day2AtMidnight = computeLunarTideOffset(0.0, 2, 0.1).offset;
  const day2AtLunarShift = computeLunarTideOffset(50.47 / 1440, 2, 0.1).offset;
  assert.ok(day2AtLunarShift > day2AtMidnight, 'Day 2 high tide should peak ~50 minutes after midnight');
  assert.ok(Math.abs(day1 - day2AtLunarShift) < 0.03, 'Shifted day 2 peak should align closely with day 1');
});

test('computeWaveEnergyDamageFactor scales with depth * speed^2 and applies extreme floor & bounds', () => {
  const calm = computeWaveEnergyDamageFactor(0.1, 0.3, false);
  const surge = computeWaveEnergyDamageFactor(0.65, 2.2, false);
  const megaTsunami = computeWaveEnergyDamageFactor(2.0, 6.0, true);
  const extremeSlow = computeWaveEnergyDamageFactor(0.25, 0.2, true);
  assert.equal(calm, 1.0);
  assert.ok(surge > calm, `expected surge damage (${surge}) > calm (${calm})`);
  assert.equal(megaTsunami, 6.5);
  assert.ok(extremeSlow >= 2.4, `expected extreme scenario floor >= 2.4, got ${extremeSlow}`);
});

