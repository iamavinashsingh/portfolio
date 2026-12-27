/**
 * Procedural Web Audio micro-soundscape (zero external assets).
 * Pre-warms AudioBuffers on initialization so all SFX fire with 0ms latency.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.brownBuffer = null;
    this.whiteBuffer = null;
    this.lastWhooshAt = 0;
    this.lastCharAt = 0;
    this.lastClickAt = 0;
    this.lastTickAt = 0;
    this.unlockListeners = new Set();

    if (typeof window !== "undefined") {
      const onGesture = () => {
        this.unlock();
      };
      window.addEventListener("pointerdown", onGesture, { passive: true });
      window.addEventListener("keydown", onGesture, { passive: true });
      window.addEventListener("touchstart", onGesture, { passive: true });
    }
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(() => this.notifyUnlock())
        .catch(() => {});
    } else if (ctx.state === "running") {
      this.notifyUnlock();
    }
  }

  onUnlock(cb) {
    this.unlockListeners.add(cb);
    return () => this.unlockListeners.delete(cb);
  }

  notifyUnlock() {
    this.unlockListeners.forEach((cb) => cb());
  }

  isRunning() {
    return Boolean(this.ctx && this.ctx.state === "running");
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    if (this.enabled) {
      this.unlock();
    }
  }

  ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.prewarmBuffers(this.ctx);
      }
    }
    return this.ctx;
  }

  prewarmBuffers(ctx) {
    if (!this.brownBuffer) {
      const brownLen = Math.floor(ctx.sampleRate * 2.8);
      const brown = ctx.createBuffer(1, brownLen, ctx.sampleRate);
      const data = brown.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < brownLen; i += 1) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.06 * white) / 1.06;
        data[i] = lastOut * 2.4;
      }
      this.brownBuffer = brown;
    }

    if (!this.whiteBuffer) {
      const whiteLen = Math.floor(ctx.sampleRate * 0.6);
      const whiteBuf = ctx.createBuffer(1, whiteLen, ctx.sampleRate);
      const wdata = whiteBuf.getChannelData(0);
      for (let i = 0; i < whiteLen; i += 1) {
        wdata[i] = Math.random() * 2 - 1;
      }
      this.whiteBuffer = whiteBuf;
    }
  }

  canPlay() {
    if (!this.enabled) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx.state === "running";
  }

  playTick(pitch = 1150, skipCooldown = false) {
    if (!this.canPlay()) return;
    if (!skipCooldown) {
      const perfNow = performance.now();
      if (perfNow - this.lastTickAt < 65) return;
      this.lastTickAt = perfNow;
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.36, now + 0.018);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.02);
  }

  playCharChime(charIndex = 0) {
    if (!this.canPlay()) return;
    const perfNow = performance.now();
    if (perfNow - this.lastCharAt < 58) return;
    this.lastCharAt = perfNow;

    const scale = [330, 392, 440, 493.88, 587.33, 659.25, 783.99];
    const freq = scale[charIndex % scale.length];

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + 0.07);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.095);
  }

  playClick() {
    const perfNow = performance.now();
    if (perfNow - this.lastClickAt < 55) return;
    this.lastClickAt = perfNow;
    this.playTick(1420, true);
  }

  playThock() {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.075);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.085);
  }

  playWhoosh(speed = 12) {
    if (!this.canPlay() || !this.whiteBuffer) return;
    const perfNow = performance.now();
    if (perfNow - this.lastWhooshAt < 95) return;
    this.lastWhooshAt = perfNow;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const intensity = Math.min(1, Math.max(0.2, speed / 38));
    const duration = 0.14 + intensity * 0.06;

    const noise = ctx.createBufferSource();
    noise.buffer = this.whiteBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    const startFreq = 420 + intensity * 360;
    const peakFreq = 1150 + intensity * 850;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(peakFreq, now + duration * 0.5);
    filter.frequency.exponentialRampToValueAtTime(360, now + duration);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(
      0.04 + intensity * 0.04,
      now + duration * 0.35
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration + 0.01);
  }

  playSweep() {
    if (!this.canPlay() || !this.whiteBuffer) return;
    const ctx = this.ctx;
    const duration = 0.32;
    const noise = ctx.createBufferSource();
    noise.buffer = this.whiteBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(1250, now + duration * 0.55);
    filter.frequency.exponentialRampToValueAtTime(280, now + duration);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration + 0.01);
  }

  /**
   * Synchronous zero-latency rocket combustion rumble.
   * Schedules directly onto AudioContext so there is zero async promise lag.
   */
  playRocketLaunch(durationSec = 2.4) {
    if (!this.enabled) return null;
    const ctx = this.ensureContext();
    if (!ctx || !this.brownBuffer || !this.whiteBuffer) return null;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
      if (ctx.state !== "running") return null;
    }

    const now = ctx.currentTime;

    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = this.brownBuffer;
    rumbleSrc.loop = true;

    const lowFilter = ctx.createBiquadFilter();
    lowFilter.type = "lowpass";
    lowFilter.frequency.setValueAtTime(140, now);
    lowFilter.frequency.linearRampToValueAtTime(220, now + durationSec * 0.55);
    lowFilter.frequency.linearRampToValueAtTime(125, now + durationSec);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.001, now);
    rumbleGain.gain.linearRampToValueAtTime(0.11, now + 0.2);
    rumbleGain.gain.setValueAtTime(0.1, now + durationSec * 0.72);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    rumbleSrc.connect(lowFilter);
    lowFilter.connect(rumbleGain);
    rumbleGain.connect(ctx.destination);

    const crackleSrc = ctx.createBufferSource();
    crackleSrc.buffer = this.whiteBuffer;
    crackleSrc.loop = true;

    const bandFilter = ctx.createBiquadFilter();
    bandFilter.type = "bandpass";
    bandFilter.frequency.setValueAtTime(380, now);
    bandFilter.Q.value = 0.85;

    const crackleGain = ctx.createGain();
    crackleGain.gain.setValueAtTime(0.001, now);
    crackleGain.gain.linearRampToValueAtTime(0.025, now + 0.25);
    crackleGain.gain.setValueAtTime(0.022, now + durationSec * 0.72);
    crackleGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    crackleSrc.connect(bandFilter);
    bandFilter.connect(crackleGain);
    crackleGain.connect(ctx.destination);

    rumbleSrc.start(now);
    crackleSrc.start(now);
    rumbleSrc.stop(now + durationSec + 0.04);
    crackleSrc.stop(now + durationSec + 0.04);

    return () => {
      try {
        rumbleSrc.stop();
        crackleSrc.stop();
      } catch {
        // Ignore already stopped
      }
    };
  }

  playLaser() {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.09);
  }

  playImpact() {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(700, now);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  playPing(freq = 640) {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.14);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.17);
  }
}

export const soundEngine = new SoundEngine();
