import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAtmosphericState } from './atmosphere';

test('golden hour maximizes Mie halo and volumetric god rays while night suppresses god rays', () => {
  const noon = computeAtmosphericState({
    timeOfDay: 'noon',
    weatherDarken: 0,
    rainIntensity: 0,
    sunDirY: 0.85,
    windStrength: 0.25,
    oceanChop: 0.2,
  });
  const sunset = computeAtmosphericState({
    timeOfDay: 'sunset',
    weatherDarken: 0,
    rainIntensity: 0,
    sunDirY: 0.16,
    windStrength: 0.3,
    oceanChop: 0.25,
  });
  const night = computeAtmosphericState({
    timeOfDay: 'night',
    weatherDarken: 0,
    rainIntensity: 0,
    sunDirY: -0.35,
    windStrength: 0.2,
    oceanChop: 0.2,
  });

  assert.ok(sunset.mieIntensity > noon.mieIntensity, 'Sunset Mie halo should glow stronger than high noon');
  assert.ok(sunset.godRayIntensity > noon.godRayIntensity, 'Sunset volumetric god rays should exceed noon');
  assert.ok(sunset.mistSunWarmth > noon.mistSunWarmth, 'Golden hour mist should catch warm sunlight');
  assert.equal(night.godRayIntensity, 0, 'Nighttime should turn off sunlit god rays');
  assert.equal(night.mistSunWarmth, 0, 'Night mist should not warm with sunlight');
  assert.ok(night.causticsOpacity < noon.causticsOpacity, 'Night caustics should be softer than midday sun');
});

test('storm weather thickens volumetric clouds and sea mist while dimming sun rays and caustics', () => {
  const clear = computeAtmosphericState({
    timeOfDay: 'noon',
    weatherDarken: 0,
    rainIntensity: 0,
    sunDirY: 0.78,
    windStrength: 0.2,
    oceanChop: 0.2,
  });
  const storm = computeAtmosphericState({
    timeOfDay: 'noon',
    weatherDarken: 0.88,
    rainIntensity: 0.95,
    sunDirY: 0.78,
    windStrength: 1.2,
    oceanChop: 1.4,
  });

  assert.ok(storm.cloudCoverage < clear.cloudCoverage, 'Lower coverage threshold should yield fuller storm clouds');
  assert.ok(storm.cloudStormDarkness > 0.7, 'Storm clouds should darken noticeably');
  assert.ok(storm.seaMistOpacity > clear.seaMistOpacity * 2, 'Storm should thicken coastal sea mist');
  assert.ok(storm.godRayIntensity < clear.godRayIntensity * 0.25, 'Storm overcast should suppress sunbeams');
  assert.ok(storm.causticsOpacity < clear.causticsOpacity, 'Storm overcast should dim seabed caustics');
  assert.ok(storm.cloudDriftMul > clear.cloudDriftMul, 'Strong storm wind should accelerate cloud drift');
  assert.ok(storm.reflectionStrength < clear.reflectionStrength, 'Rough storm chop should soften mirror reflection');
});

test('foggy weather visibly thickens volumetric sea mist without requiring rain', () => {
  const clear = computeAtmosphericState({
    timeOfDay: 'noon',
    weatherDarken: 0,
    rainIntensity: 0,
    sunDirY: 0.7,
    windStrength: 0.16,
    oceanChop: 0.1,
    humidity: 0.42,
    fogBoost: 0,
  });
  const foggy = computeAtmosphericState({
    timeOfDay: 'noon',
    weatherDarken: 0.14,
    rainIntensity: 0,
    sunDirY: 0.7,
    windStrength: 0.22,
    oceanChop: 0.05,
    humidity: 0.88,
    fogBoost: 0.022,
  });

  assert.ok(foggy.seaMistOpacity > clear.seaMistOpacity * 4, 'Fog mode should visibly raise coastal volumetric mist');
});

test('spectral Beer-Lambert absorption strictly follows red > green > blue water extinction', () => {
  for (const dc of [0.0, 0.5, 1.0]) {
    const s = computeAtmosphericState(
      {
        timeOfDay: 'noon',
        weatherDarken: 0,
        rainIntensity: 0,
        sunDirY: 0.8,
        windStrength: 0.25,
        oceanChop: 0.2,
      },
      dc,
    );
    assert.ok(s.beerRed > s.beerGreen && s.beerGreen > s.beerBlue, `expected R > G > B extinction at contrast ${dc}`);
  }
});
