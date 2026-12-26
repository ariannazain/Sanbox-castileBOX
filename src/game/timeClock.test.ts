import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clockForTimeOfDay,
  formatClockText,
  getDaylightWindow,
  getMoonArcPosition,
  getSolarHeatFactor,
  getSunArcPosition,
  getTimeOfDayFromClock,
} from './timeClock';

test('default clock round-trips cleanly to every timeOfDay bucket', () => {
  for (const mode of ['morning', 'noon', 'sunset', 'night'] as const) {
    const clock = clockForTimeOfDay(mode);
    assert.equal(getTimeOfDayFromClock(clock), mode);
  }
});

test('default clock texts match real 24-hour times', () => {
  assert.equal(formatClockText(clockForTimeOfDay('morning')), '06:57');
  assert.equal(formatClockText(clockForTimeOfDay('noon')), '12:28');
  assert.equal(formatClockText(clockForTimeOfDay('sunset')), '17:45');
  assert.equal(formatClockText(clockForTimeOfDay('night')), '22:04');
});

test('01:55 (old broken morning snapshot value 0.08) classifies as night, not morning', () => {
  assert.equal(formatClockText(0.08), '01:55');
  assert.equal(getTimeOfDayFromClock(0.08), 'night');
});

test('sun elevation peaks at noon and sits lower at morning and sunset', () => {
  const [, morningY] = getSunArcPosition(clockForTimeOfDay('morning'));
  const [, noonY] = getSunArcPosition(clockForTimeOfDay('noon'));
  const [, sunsetY] = getSunArcPosition(clockForTimeOfDay('sunset'));
  assert.ok(noonY > morningY, `Expected noonY (${noonY}) > morningY (${morningY})`);
  assert.ok(noonY > sunsetY, `Expected noonY (${noonY}) > sunsetY (${sunsetY})`);
  assert.ok(morningY > 0 && sunsetY > 0);
});

test('night moon arc stays behind the diorama (negative Z)', () => {
  const [, moonY, moonZ] = getSunArcPosition(clockForTimeOfDay('night'));
  assert.ok(moonY > 10);
  assert.ok(moonZ < 0);
});

test('summer has longer daylight and higher peak sun than winter, and sunrise touches horizon', () => {
  const summer = getDaylightWindow('summer');
  const winter = getDaylightWindow('winter');
  assert.ok(summer.end - summer.start > winter.end - winter.start);
  assert.ok(summer.peakElev > winter.peakElev);
  const [, sunriseY] = getSunArcPosition(summer.start, 'summer');
  assert.ok(Math.abs(sunriseY) < 0.05, `Sun should touch horizon at sunrise, got y=${sunriseY}`);
});

test('moon rises and sets across the sky instead of hovering at a fixed height', () => {
  const [, riseY] = getMoonArcPosition(0.72, 1); // ~17:17 rising near horizon
  const [, transitY] = getMoonArcPosition(0.0, 1); // 00:00 zenith
  assert.ok(transitY > riseY + 10, `Moon should arc much higher at midnight (${transitY}) than moonrise (${riseY})`);
});

test('solar heat factor is zero at night and peaks in summer noon', () => {
  assert.equal(getSolarHeatFactor(0.0, 'summer'), 0);
  assert.ok(getSolarHeatFactor(0.5, 'summer') > getSolarHeatFactor(0.5, 'winter'));
});

