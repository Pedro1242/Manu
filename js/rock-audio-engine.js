/**
 * RockAudioEngine v1.0 — Motor DSP Híbrido para Web
 * - AudioWorklet en hilo dedicado: Síntesis física de cuerdas (Karplus-Strong),
 *   generador de vinilo analógico y lluvia rosa filtrada sin bloqueos de UI.
 * - Cadena de amplificador: Preamp valvular (WaveShaper) + Gabinete 4x12 + Reverb Convolver + Compresor Master.
 * - AnalyserNode FFT en tiempo real para iluminación y medidores VU.
 */
(function (global) {
  'use strict';

  const WORKLET_CODE = `
    class RockDspProcessor extends AudioWorkletProcessor {
      constructor() {
        super();
        this.voices = [];
        this.rainGain = 0.0;
        this.targetRainGain = 0.0;
        this.vinylGain = 0.0;
        this.targetVinylGain = 0.0;
        this.b0 = 0; this.b1 = 0; this.b2 = 0;
        this.lpPrev = 0;

        this.port.onmessage = (e) => {
          const msg = e.data || {};
          if (msg.type === 'pluck') {
            this.spawnKarplusVoice(msg.freq || 196, msg.velocity || 0.85, msg.damping || 0.994, msg.brightness || 0.55);
          } else if (msg.type === 'rain') {
            this.targetRainGain = Math.max(0, Math.min(1, msg.gain || 0));
          } else if (msg.type === 'vinyl') {
            this.targetVinylGain = Math.max(0, Math.min(1, msg.gain || 0));
          }
        };
      }

      spawnKarplusVoice(freq, velocity, damping, brightness) {
        const period = Math.max(8, Math.min(2400, sampleRate / freq));
        const len = Math.ceil(period) + 2;
        const buf = new Float32Array(len);
        const pickPos = Math.floor(len * 0.28);

        // Excitación inicial tipo púa (ruido filtrado con cancelación de armónico en punto de púa)
        let prev = 0;
        for (let i = 0; i < len; i++) {
          const white = (Math.random() * 2 - 1) * velocity;
          prev = prev * (1 - brightness) + white * brightness;
          buf[i] = prev;
        }
        for (let i = len - 1; i >= pickPos; i--) {
          buf[i] -= buf[i - pickPos] * 0.65;
        }

        if (this.voices.length >= 10) {
          this.voices.shift();
        }

        this.voices.push({
          buf,
          len,
          period,
          readIdx: 0,
          prevSample: 0,
          damping,
          brightness,
          age: 0,
          maxAge: Math.floor(sampleRate * 4.2)
        });
      }

      process(inputs, outputs) {
        const out = outputs[0];
        if (!out || !out[0]) return true;
        const left = out[0];
        const right = out[1] || out[0];
        const blockLen = left.length;

        for (let i = 0; i < blockLen; i++) {
          this.rainGain += (this.targetRainGain - this.rainGain) * 0.0015;
          this.vinylGain += (this.targetVinylGain - this.vinylGain) * 0.002;

          // 1. Lluvia rosa filtrada
          let rainSample = 0;
          if (this.rainGain > 0.0005) {
            const w = Math.random() * 2 - 1;
            this.b0 = 0.99765 * this.b0 + w * 0.0990460;
            this.b1 = 0.96300 * this.b1 + w * 0.2965164;
            this.b2 = 0.57000 * this.b2 + w * 1.0526913;
            const pink = (this.b0 + this.b1 + this.b2 + w * 0.1848) * 0.045;
            this.lpPrev = this.lpPrev * 0.82 + pink * 0.18;
            rainSample = this.lpPrev * this.rainGain;
          }

          // 2. Fisura / polvo analógico de vinilo
          let vinylSample = 0;
          if (this.vinylGain > 0.0005) {
            const hiss = (Math.random() * 2 - 1) * 0.004;
            const pop = Math.random() < 0.00045 ? (Math.random() * 2 - 1) * 0.16 : 0;
            vinylSample = (hiss + pop) * this.vinylGain;
          }

          // 3. Cuerdas físicas Karplus-Strong
          let stringL = 0;
          let stringR = 0;
          for (let v = this.voices.length - 1; v >= 0; v--) {
            const voice = this.voices[v];
            const idxA = Math.floor(voice.readIdx) % voice.len;
            const idxB = (idxA + 1) % voice.len;
            const frac = voice.readIdx - Math.floor(voice.readIdx);
            const curr = voice.buf[idxA] * (1 - frac) + voice.buf[idxB] * frac;

            const filtered = (curr * 0.5 + voice.prevSample * 0.5) * voice.damping;
            voice.prevSample = curr;
            voice.buf[idxA] = filtered;

            voice.readIdx += 1;
            if (voice.readIdx >= voice.period) {
              voice.readIdx -= voice.period;
            }

            // Panorama estéreo sutil según índice de voz
            const pan = (v % 2 === 0) ? 0.88 : 1.0;
            stringL += curr * pan;
            stringR += curr * (1.88 - pan);

            voice.age++;
            if (voice.age >= voice.maxAge) {
              this.voices.splice(v, 1);
            }
          }

          left[i] = stringL * 0.55 + rainSample + vinylSample;
          right[i] = stringR * 0.55 + rainSample * 0.96 + vinylSample;
        }

        return true;
      }
    }
    registerProcessor('rock-dsp-processor', RockDspProcessor);
  `;

  class RockAudioEngine {
    constructor() {
      this.ctx = null;
      this.workletNode = null;
      this.masterGain = null;
      this.compressor = null;
      this.analyser = null;
      this.ampInput = null;
      this.driveNode = null;
      this.reverbSend = null;
      this.mediaSourceConnected = false;
      this.isMuted = false;
      this.isReady = false;
      this.initPromise = null;
      this.freqData = null;
      this.timeData = null;

      // Osciladores persistentes para el canal de Bajo de la Consola de Estudio
      this.bassOsc = null;
      this.bassGain = null;
      this.bassTimer = null;
      this.bassLevel = 0;
    }

    async init() {
      if (this.isReady) return this.ctx;
      if (this.initPromise) return this.initPromise;

      this.initPromise = (async () => {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;

        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          await this.ctx.resume().catch(() => {});
        }

        // Bus Master: Compresor -> MasterGain -> Analyser -> Destination
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -16;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 4.5;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.18;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0 : 0.88;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.82;
        this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
        this.timeData = new Uint8Array(this.analyser.fftSize);

        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);

        // Cadena de Amplificador de Guitarra (Preamp Tube Drive + Gabinete 4x12 + Reverb)
        this.ampInput = this.ctx.createGain();
        this.ampInput.gain.value = 1.0;

        this.driveNode = this.ctx.createWaveShaper();
        this.driveNode.curve = this._makeTubeCurve(18);
        this.driveNode.oversample = '2x';

        const cabHighPass = this.ctx.createBiquadFilter();
        cabHighPass.type = 'highpass';
        cabHighPass.frequency.value = 85;

        const cabSpeakerPeak = this.ctx.createBiquadFilter();
        cabSpeakerPeak.type = 'peaking';
        cabSpeakerPeak.frequency.value = 2650;
        cabSpeakerPeak.Q.value = 1.4;
        cabSpeakerPeak.gain.value = 4.5;

        const cabLowPass = this.ctx.createBiquadFilter();
        cabLowPass.type = 'lowpass';
        cabLowPass.frequency.value = 4900;

        const convolver = this.ctx.createConvolver();
        convolver.buffer = this._createStudioImpulse(1.65, 2.8);

        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.24;

        this.ampInput.connect(this.driveNode);
        this.driveNode.connect(cabHighPass);
        cabHighPass.connect(cabSpeakerPeak);
        cabSpeakerPeak.connect(cabLowPass);

        // Señal seca del gabinete + envío a sala de estudio
        cabLowPass.connect(this.compressor);
        cabLowPass.connect(this.reverbSend);
        this.reverbSend.connect(convolver);
        convolver.connect(this.compressor);

        // Cargar AudioWorklet desde Blob URL
        if (this.ctx.audioWorklet) {
          try {
            const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
            const url = URL.createObjectURL(blob);
            await this.ctx.audioWorklet.addModule(url);
            URL.revokeObjectURL(url);

            this.workletNode = new AudioWorkletNode(this.ctx, 'rock-dsp-processor', {
              numberOfInputs: 0,
              numberOfOutputs: 1,
              outputChannelCount: [2]
            });
            this.workletNode.connect(this.ampInput);
          } catch (err) {
            console.warn('[RockAudioEngine] AudioWorklet fallback activado:', err);
          }
        }

        this._initBassGroove();
        this.isReady = true;
        return this.ctx;
      })();

      return this.initPromise;
    }

    _makeTubeCurve(amount) {
      const n = 44100;
      const curve = new Float32Array(n);
      const k = typeof amount === 'number' ? amount : 20;
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        // Saturación asimétrica cálida tipo válvula 12AX7
        const asym = x >= 0 ? x : x * 0.88;
        curve[i] = ((3 + k) * asym * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(asym));
      }
      return curve;
    }

    _createStudioImpulse(duration, decay) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = this.ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          data[i] = (Math.random() * 2 - 1) * env * 0.45;
        }
      }
      return impulse;
    }

    setDriveAmount(drive = 18) {
      if (!this.driveNode) return;
      this.driveNode.curve = this._makeTubeCurve(drive);
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.88, this.ctx.currentTime, 0.03);
      }
    }

    attachMediaElement(audioEl) {
      if (!audioEl || this.mediaSourceConnected || !this.ctx || !this.compressor) return;
      // Evita silenciamiento por CORS cuando se abre localmente con file://
      if (global.location && global.location.protocol === 'file:') return;
      try {
        const src = this.ctx.createMediaElementSource(audioEl);
        src.connect(this.compressor);
        this.mediaSourceConnected = true;
      } catch (e) {}
    }

    async pluckString(freq = 196.0, options = {}) {
      await this.init();
      if (!this.ctx || this.isMuted) return;
      if (this.ctx.state === 'suspended') await this.ctx.resume().catch(() => {});

      const velocity = options.velocity ?? 0.88;
      const damping = options.damping ?? 0.9945;
      const brightness = options.brightness ?? 0.58;

      if (this.workletNode) {
        this.workletNode.port.postMessage({
          type: 'pluck',
          freq,
          velocity,
          damping,
          brightness
        });
      } else {
        // Fallback de emergencia si el navegador no soporta AudioWorklet
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.18 * velocity, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
        osc.connect(g);
        g.connect(this.ampInput);
        osc.start(now);
        osc.stop(now + 1.45);
      }
    }

    async strumChord(freqs = [164.81, 246.94, 329.63, 415.30], spacingMs = 42, options = {}) {
      await this.init();
      freqs.forEach((f, idx) => {
        setTimeout(() => {
          this.pluckString(f, {
            velocity: (options.velocity ?? 0.82) * (1 - idx * 0.04),
            damping: options.damping ?? 0.995,
            brightness: options.brightness ?? 0.56
          });
        }, idx * spacingMs);
      });
    }

    async setRainLevel(level) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'rain', gain: level * 0.55 });
      }
    }

    async setVinylCrackle(level) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'vinyl', gain: level });
      }
    }

    _initBassGroove() {
      const riffNotes = [82.41, 82.41, 98.00, 110.00, 82.41, 123.47, 110.00, 98.00];
      let step = 0;
      this.bassTimer = setInterval(() => {
        if (!this.ctx || this.isMuted || this.bassLevel <= 0.03) return;
        if (this.ctx.state === 'suspended') return;

        const now = this.ctx.currentTime;
        const freq = riffNotes[step % riffNotes.length];
        step += 1;

        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(340, now);

        const peak = 0.28 * this.bassLevel;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

        osc.connect(lp);
        lp.connect(g);
        g.connect(this.compressor);
        osc.start(now);
        osc.stop(now + 0.36);
      }, 380);
    }

    async setBassGrooveLevel(level) {
      await this.init();
      this.bassLevel = Math.max(0, Math.min(1, level));
    }

    async playMechanicalFoley(kind = 'switch') {
      await this.init();
      if (!this.ctx || this.isMuted) return;
      if (this.ctx.state === 'suspended') await this.ctx.resume().catch(() => {});
      const now = this.ctx.currentTime;

      if (kind === 'needle') {
        // Golpe grave amortiguado de aguja cayendo sobre vinilo
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(115, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(g);
        g.connect(this.compressor);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (kind === 'cassette') {
        // Doble impacto mecánico de tecla de Walkman
        [0, 0.045].forEach((offset, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(idx === 0 ? 180 : 120, now + offset);
          osc.frequency.exponentialRampToValueAtTime(55, now + offset + 0.04);
          g.gain.setValueAtTime(0.16, now + offset);
          g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.045);
          osc.connect(g);
          g.connect(this.compressor);
          osc.start(now + offset);
          osc.stop(now + offset + 0.05);
        });
      } else {
        // Tick sutil de fader / interruptor
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
        g.gain.setValueAtTime(0.10, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
        osc.connect(g);
        g.connect(this.compressor);
        osc.start(now);
        osc.stop(now + 0.035);
      }
    }

    async playVinylScratch(velocity = 1.0) {
      await this.init();
      if (!this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime;
      const speed = Math.min(2.5, Math.max(0.2, Math.abs(velocity)));

      const osc = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140 * speed, now);
      osc.frequency.exponentialRampToValueAtTime(420 * speed, now + 0.07);

      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1100, now);
      bp.Q.value = 3.2;

      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      osc.connect(bp);
      bp.connect(g);
      g.connect(this.compressor);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    getAudioMetrics() {
      if (!this.analyser || !this.freqData) {
        return { bass: 0, mid: 0, treble: 0, rms: 0 };
      }
      this.analyser.getByteFrequencyData(this.freqData);
      let bassSum = 0;
      let midSum = 0;
      let trebleSum = 0;
      for (let i = 0; i < 10; i++) bassSum += this.freqData[i];
      for (let i = 10; i < 42; i++) midSum += this.freqData[i];
      for (let i = 42; i < 96; i++) trebleSum += this.freqData[i];

      const bass = bassSum / (10 * 255);
      const mid = midSum / (32 * 255);
      const treble = trebleSum / (54 * 255);
      const rms = bass * 0.5 + mid * 0.35 + treble * 0.15;
      return { bass, mid, treble, rms };
    }
  }

  global.RockAudioEngine = new RockAudioEngine();
})(window);