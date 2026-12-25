import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clockForTimeOfDay,
  formatClockText,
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
