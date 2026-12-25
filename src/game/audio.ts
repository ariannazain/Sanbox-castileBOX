// Procedural Web Audio API synthesizer — zero external audio files required

export class CoastalAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = true;
  private volume = 0.72;
  private surfGain: GainNode | null = null;
  private surfFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windHowlGain: GainNode | null = null;
  private windHowlFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainFineGain: GainNode | null = null;
  private surfStarted = false;
  private noiseBuffer: AudioBuffer | null = null;
  private lastTsunamiAt = 0;
  private lastQuakeAt = 0;
  private lastGullAt = 0;
  private lastThunderAt = 0;
  private lastDropAt = 0;

  public setEnabled(on: boolean): void {
    this.enabled = on;
    this.applyMasterGain();
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    this.applyMasterGain();
  }

  public getVolume(): number {
    return this.volume;
  }

  private applyMasterGain(): void {
    if (this.masterGain && this.ctx) {
      const target = this.enabled ? this.volume : 0.0;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || this.volume <= 0.001) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? this.volume : 0.0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.surfStarted) {
      this.startAmbientSurf();
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    // Warm Paul Kellet pink-noise filter for velvety, cozy ASMR sand & ocean textures (zero harsh hiss)
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private startAmbientSurf(): void {
    if (!this.ctx || !this.masterGain || this.surfStarted) return;
    this.surfStarted = true;
    try {
      const sampleRate = this.ctx.sampleRate;
      const len = sampleRate * 4;
      const buf = this.ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.1;
      }
      const source = this.ctx.createBufferSource();
      source.buffer = buf;
      source.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      this.surfFilter = filter;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.045;
      this.surfGain = gain;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      source.start();

      // Layered ocean breeze + resonant howling gale wind for dramatic ASMR storms
      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = this.getNoiseBuffer(this.ctx);
      windSrc.loop = true;
      const wFilter = this.ctx.createBiquadFilter();
      wFilter.type = 'bandpass';
      wFilter.Q.value = 0.85;
      wFilter.frequency.value = 460;
      this.windFilter = wFilter;
      const wGain = this.ctx.createGain();
      wGain.gain.value = 0.012;
      this.windGain = wGain;
      windSrc.connect(wFilter);
      wFilter.connect(wGain);
      wGain.connect(this.masterGain);
      windSrc.start();

      // Secondary resonant howling wind band (comes alive during windy & storm modes)
      const howlSrc = this.ctx.createBufferSource();
      howlSrc.buffer = this.getNoiseBuffer(this.ctx);
      howlSrc.loop = true;
      const hFilter = this.ctx.createBiquadFilter();
      hFilter.type = 'bandpass';
      hFilter.Q.value = 3.2;
      hFilter.frequency.value = 310;
      this.windHowlFilter = hFilter;
      const hGain = this.ctx.createGain();
      hGain.gain.value = 0.001;
      this.windHowlGain = hGain;
      howlSrc.connect(hFilter);
      hFilter.connect(hGain);
      hGain.connect(this.masterGain);
      howlSrc.start(0, 0.8);

      // Continuous cozy ASMR rain bed (warm low-mid downpour + silky high patter shimmer)
      const rainSrc = this.ctx.createBufferSource();
      rainSrc.buffer = this.getNoiseBuffer(this.ctx);
      rainSrc.loop = true;
      const rFilter = this.ctx.createBiquadFilter();
      rFilter.type = 'bandpass';
      rFilter.Q.value = 0.55;
      rFilter.frequency.value = 1350;
      this.rainFilter = rFilter;
      const rGain = this.ctx.createGain();
      rGain.gain.value = 0.0;
      this.rainGain = rGain;
      rainSrc.connect(rFilter);
      rFilter.connect(rGain);
      rGain.connect(this.masterGain);
      rainSrc.start(0, 1.3);

      const rainFineSrc = this.ctx.createBufferSource();
      rainFineSrc.buffer = this.getNoiseBuffer(this.ctx);
      rainFineSrc.loop = true;
      const rfFilter = this.ctx.createBiquadFilter();
      rfFilter.type = 'highpass';
      rfFilter.frequency.value = 3200;
      const rfGain = this.ctx.createGain();
      rfGain.gain.value = 0.0;
      this.rainFineGain = rfGain;
      rainFineSrc.connect(rfFilter);
      rfFilter.connect(rfGain);
      rfGain.connect(this.masterGain);
      rainFineSrc.start(0, 2.1);
    } catch {
      // silently ignore if audio graph unavailable
    }
  }

  // Synchronize ambient surf, howling wind gusts & ASMR rain patter with live weather & ocean state
  public updateSurfLevel(
    tideNorm: number,
    waveIntensity = 0,
    windIntensity = 0.25,
    rainIntensity = 0,
    isStorm = false,
  ): void {
    if (!this.ctx || !this.surfGain || !this.surfFilter || !this.enabled) return;
    const now = this.ctx.currentTime;
    const clampedTide = Math.max(0, Math.min(1, tideNorm));
    const clampedWave = Math.max(0, Math.min(1.8, waveIntensity));
    const w = Math.max(0.06, Math.min(1.35, windIntensity));
    const r = Math.max(0, Math.min(1.2, rainIntensity));
    const stormMul = isStorm ? 1.32 : 1.0;

    const targetGain = (0.026 + clampedTide * 0.045 + clampedWave * 0.075) * stormMul;
    const targetFreq = 220 + clampedTide * 210 + clampedWave * 420 + (isStorm ? 160 : 0);
    this.surfGain.gain.setTargetAtTime(targetGain, now, 0.16);
    this.surfFilter.frequency.setTargetAtTime(targetFreq, now, 0.16);

    if (this.windGain && this.windFilter) {
      const gustMod = 0.85 + Math.sin(now * 0.72) * 0.2 + Math.cos(now * 1.65) * 0.12;
      this.windGain.gain.setTargetAtTime((0.01 + w * 0.055 + clampedWave * 0.022) * gustMod, now, 0.22);
      this.windFilter.frequency.setTargetAtTime(340 + w * 460 + Math.sin(now * 0.9) * 140, now, 0.22);
    }
    if (this.windHowlGain && this.windHowlFilter) {
      const howlAmt = Math.max(0, w - 0.36);
      const howlSweep = 260 + Math.sin(now * 0.43) * 110 + howlAmt * 290;
      this.windHowlGain.gain.setTargetAtTime(howlAmt * (isStorm ? 0.082 : 0.048), now, 0.32);
      this.windHowlFilter.frequency.setTargetAtTime(howlSweep, now, 0.32);
    }
    if (this.rainGain && this.rainFilter) {
      this.rainGain.gain.setTargetAtTime(r * (isStorm ? 0.24 : 0.16), now, 0.28);
      this.rainFilter.frequency.setTargetAtTime(980 + r * 720 + w * 260, now, 0.28);
    }
    if (this.rainFineGain) {
      this.rainFineGain.gain.setTargetAtTime(r * (isStorm ? 0.09 : 0.055), now, 0.25);
    }

    // Subtle organic ASMR rain droplet plinks during rain/storm
    if (r > 0.22 && now - this.lastDropAt > Math.max(0.18, 0.62 - r * 0.38)) {
      this.lastDropAt = now;
      this.playRainDroplet(r);
    }
  }

  private playRainDroplet(intensity = 0.5): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const f = 920 + Math.random() * 1450;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f * 0.72, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.28, now + 0.055);
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(0.012 * intensity, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 0.075);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  // Dramatic cinematic rolling thunder & crisp lightning crack for stormy weather
  public playThunder(distance = 0.35): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    if (now - this.lastThunderAt < 2.2) return;
    this.lastThunderAt = now;

    const d = Math.max(0.05, Math.min(1.0, distance));
    const dur = 2.6 + d * 2.2;

    // 1. Sharp overhead lightning crack (quieter when distant)
    const crack = ctx.createBufferSource();
    crack.buffer = this.getNoiseBuffer(ctx);
    const cFilter = ctx.createBiquadFilter();
    cFilter.type = 'bandpass';
    cFilter.frequency.setValueAtTime(2200 - d * 900, now);
    cFilter.Q.value = 0.75;
    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.001, now);
    cGain.gain.linearRampToValueAtTime((1 - d * 0.55) * 0.28, now + 0.018);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    crack.connect(cFilter);
    cFilter.connect(cGain);
    cGain.connect(this.masterGain);
    crack.start(now, Math.random() * 0.8, 0.42);

    // 2. Rolling thunder rumble with organic wave-like volume dips
    const rumble = ctx.createBufferSource();
    rumble.buffer = this.getNoiseBuffer(ctx);
    const rFilter = ctx.createBiquadFilter();
    rFilter.type = 'lowpass';
    rFilter.Q.value = 1.4;
    rFilter.frequency.setValueAtTime(240, now);
    rFilter.frequency.exponentialRampToValueAtTime(95, now + dur * 0.85);
    const rGain = ctx.createGain();
    rGain.gain.setValueAtTime(0.001, now);
    rGain.gain.linearRampToValueAtTime(0.32, now + 0.14);
    rGain.gain.linearRampToValueAtTime(0.14, now + dur * 0.32);
    rGain.gain.linearRampToValueAtTime(0.24, now + dur * 0.48);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    rumble.connect(rFilter);
    rFilter.connect(rGain);
    rGain.connect(this.masterGain);
    rumble.start(now, Math.random() * 0.5, dur + 0.08);

    // 3. Deep warm atmospheric sub-bass boom
    const sub = ctx.createOscillator();
    const sGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(58, now);
    sub.frequency.exponentialRampToValueAtTime(29, now + dur * 0.72);
    sGain.gain.setValueAtTime(0.001, now);
    sGain.gain.linearRampToValueAtTime(0.14, now + 0.12);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.8);
    sub.connect(sGain);
    sGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + dur * 0.85);
  }

  public playBallBounce(strength = 0.8): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const k = Math.max(0.2, Math.min(1.2, strength));
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160 + k * 70, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.11);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11 * k, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playSurfCarve(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(640, now);
    f.frequency.exponentialRampToValueAtTime(1450, now + 0.18);
    f.frequency.exponentialRampToValueAtTime(480, now + 0.42);
    f.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    src.connect(f);
    f.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 1.2, 0.46);
  }

  public playWeatherChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [587.33, 880.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.42);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public unlock(): void {
    this.ensureContext();
  }

  public playPlace(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const pitchJitter = 0.9 + Math.random() * 0.22;
    // Soft hollow wet-sand pat
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(142 * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(58 * pitchJitter, now + 0.13);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);

    // Silky ASMR granular sand settling rustle
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(1150 * pitchJitter, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + 0.16);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.12, now + 0.022);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    src.start(now, Math.random() * 1.4, 0.24);
  }

  public playRemove(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(98, now + 0.12);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Cozy velvety cascading sand sigh for melting/collapsing sandcastles
  public playSandCollapse(heavy = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const dur = heavy ? 0.72 : 0.56;

    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.75;
    filter.frequency.setValueAtTime(heavy ? 760 : 940, now);
    filter.frequency.exponentialRampToValueAtTime(heavy ? 210 : 280, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(heavy ? 0.16 : 0.11, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 1.2, dur + 0.06);
  }

  public playCoin(pitchShift = 1): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680 * pitchShift, now);
    osc.frequency.setValueAtTime(980 * pitchShift, now + 0.055);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playCrabHit(defeated = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = defeated ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(defeated ? 320 : 210, now);
    osc.frequency.exponentialRampToValueAtTime(defeated ? 90 : 120, now + (defeated ? 0.14 : 0.06));
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (defeated ? 0.16 : 0.07));
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playTurretShot(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Soft, relaxing ASMR rolling surf wash (never harsh or booming)
  public playWaveCrash(intensity = 1.0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const k = Math.max(0.4, Math.min(1.5, intensity));
    const dur = 0.85 + k * 0.72;

    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.65;
    filter.frequency.setValueAtTime(220 + k * 140, now);
    filter.frequency.exponentialRampToValueAtTime(540 + k * 210, now + dur * 0.26);
    filter.frequency.exponentialRampToValueAtTime(140, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * k, now + dur * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 1.1, dur + 0.06);

    // Subtle warm cushion bass only on strong surf
    if (k >= 1.15) {
      const sub = ctx.createOscillator();
      const sGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(64, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.65);
      sGain.gain.setValueAtTime(0.001, now);
      sGain.gain.linearRampToValueAtTime(0.055, now + 0.14);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      sub.connect(sGain);
      sGain.connect(this.masterGain);
      sub.start(now);
      sub.stop(now + 0.72);
    }
  }

  public playUpgrade(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playWaveClear(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  public playGameOver(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [330, 293.66, 246.94, 196];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.14;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.42);
    });
  }

  public playScoop(raise = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 0.22;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.0;
    filter.frequency.setValueAtTime(raise ? 480 : 760, now);
    filter.frequency.exponentialRampToValueAtTime(raise ? 880 : 380, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 1.4, dur + 0.03);
  }

  public playBucketLift(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    // Soft hollow wooden/bucket release pop
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.13);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.068, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);

    // Gentle ASMR sand grain sprinkle
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.85;
    filter.frequency.value = 1650;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now + 0.04);
    nGain.gain.linearRampToValueAtTime(0.075, now + 0.12);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    src.start(now + 0.03, Math.random() * 1.4, 0.44);
  }

  public playTsunamiRoar(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    if (now - this.lastTsunamiAt < 2.2) return;
    this.lastTsunamiAt = now;
    const dur = 2.8;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, now);
    filter.frequency.exponentialRampToValueAtTime(560, now + 1.1);
    filter.frequency.exponentialRampToValueAtTime(150, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.85);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, 0, dur + 0.05);

    const sub = ctx.createOscillator();
    const sGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(54, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + 2.2);
    sGain.gain.setValueAtTime(0.001, now);
    sGain.gain.linearRampToValueAtTime(0.11, now + 0.65);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 2.3);
    sub.connect(sGain);
    sGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 2.4);
  }

  public playEarthquake(duration = 3.2): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    if (now - this.lastQuakeAt < 2.4) return;
    this.lastQuakeAt = now;
    const dur = Math.max(1.2, Math.min(5.0, duration));

    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(105, now);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.25);
    gain.gain.setValueAtTime(0.18, now + dur * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, 0, dur + 0.05);

    const sub = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const sGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(42, now);
    lfo.type = 'sine';
    lfo.frequency.value = 7.5;
    lfoGain.gain.value = 6;
    lfo.connect(lfoGain);
    lfoGain.connect(sub.frequency);
    sGain.gain.setValueAtTime(0.001, now);
    sGain.gain.linearRampToValueAtTime(0.14, now + 0.25);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    sub.connect(sGain);
    sGain.connect(this.masterGain);
    sub.start(now);
    lfo.start(now);
    sub.stop(now + dur + 0.05);
    lfo.stop(now + dur + 0.05);
  }

  public playSandSmooth(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 0.24;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.25;
    filter.frequency.setValueAtTime(1020, now);
    filter.frequency.exponentialRampToValueAtTime(680, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 1.4, dur + 0.02);
  }

  public playPropPlace(material: 'sand' | 'wood' | 'stone' | 'water'): void {
    if (material === 'sand') {
      this.playPlace();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;
    if (material === 'wood') {
      // Warm bamboo/marimba-like soft wooden tap
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(125 * jitter, now + 0.12);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (material === 'stone') {
      // Mellow rounded river-pebble clink
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime((410 + Math.random() * 70) * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(215, now + 0.085);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } else {
      // Soft ASMR water droplet plink + gentle ripple hush
      const osc = ctx.createOscillator();
      const dg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(640 * jitter, now + 0.09);
      dg.gain.setValueAtTime(0.001, now);
      dg.gain.linearRampToValueAtTime(0.055, now + 0.01);
      dg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(dg);
      dg.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.13);

      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(980, now);
      filter.frequency.exponentialRampToValueAtTime(360, now + 0.28);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now, Math.random() * 1.1, 0.32);
    }
  }

  public playSeagullCall(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    if (now - this.lastGullAt < 5.5) return;
    this.lastGullAt = now;
    const calls = Math.random() < 0.5 ? 2 : 1;
    for (let i = 0; i < calls; i++) {
      const t0 = now + i * 0.34;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const base = 1750 + Math.random() * 280;
      osc.frequency.setValueAtTime(base * 0.88, t0);
      osc.frequency.exponentialRampToValueAtTime(base * 1.18, t0 + 0.08);
      osc.frequency.exponentialRampToValueAtTime(base * 0.72, t0 + 0.26);
      filter.type = 'bandpass';
      filter.frequency.value = base;
      filter.Q.value = 2.8;
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.032, t0 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    }
  }

  public playUndo(isRedo = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isRedo ? 380 : 480, now);
    osc.frequency.exponentialRampToValueAtTime(isRedo ? 520 : 340, now + 0.085);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playShutter(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2100;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now, 0.2, 0.08);
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.surfGain = null;
      this.surfFilter = null;
      this.windGain = null;
      this.windFilter = null;
      this.windHowlGain = null;
      this.windHowlFilter = null;
      this.rainGain = null;
      this.rainFilter = null;
      this.rainFineGain = null;
      this.noiseBuffer = null;
    }
  }
}
