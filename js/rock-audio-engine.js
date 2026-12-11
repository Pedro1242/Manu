/**
 * RockAudioEngine v2.0 — Motor DSP Sample-Accurate & Multi-Bus para Web
 * - AudioWorklet en hilo dedicado con reloj sample-accurate (0 setInterval).
 * - Zero-Allocation Voice Pool (16 voces Karplus-Strong pre-asignadas + Voice Stealing).
 * - Multi-Bus Routing: [0] Guitarra/Cuerdas -> Preamp + Cab 4x12 + IR Reverb,
 *   [1] Bajo Analógico Sample-Accurate, [2] Ambiente (Lluvia + Vinilo) con Sidechain Ducking,
 *   [3] Bus Foley Mecánico independiente.
 */
(function (global) {
  'use strict';

  const WORKLET_PROCESSOR_CODE = `
    const MAX_VOICES = 16;
    const MAX_BUFFER_LEN = 2400; // Soporta hasta ~20 Hz a 48 kHz

    class RockDspEngineProcessor extends AudioWorkletProcessor {
      constructor() {
        super();

        // Pool estático de voces pre-asignadas (Zero-Allocation en tiempo real)
        this.voices = new Array(MAX_VOICES);
        for (let i = 0; i < MAX_VOICES; i++) {
          this.voices[i] = {
            active: false,
            buf: new Float32Array(MAX_BUFFER_LEN),
            len: 128,
            basePeriod: 128,
            readIdx: 0,
            prevSample: 0,
            damping: 0.995,
            brightness: 0.58,
            panL: 0.9,
            panR: 0.9,
            age: 0,
            maxAge: 192000
          };
        }

        // Estado de mezcla y niveles suavizados
        this.rainGain = 0;
        this.targetRainGain = 0;
        this.vinylGain = 0;
        this.targetVinylGain = 0;
        this.bassLevel = 0;
        this.targetBassLevel = 0;
        this.guitarLoopLevel = 0;
        this.targetGuitarLoopLevel = 0;
        this.secretLevel = 0;
        this.targetSecretLevel = 0;

        // Articulación global de cuerdas
        this.bendSemitones = 0;
        this.targetBendSemitones = 0;
        this.palmMute = false;

        // Reloj Sample-Accurate (112 BPM -> semicorcheas)
        this.bpm = 112;
        this.samplesPer16th = Math.floor((sampleRate * 60) / (this.bpm * 4));
        this.stepSampleCounter = 0;
        this.stepIndex = 0;

        // Secuencias predefinidas (frecuencias en Hz)
        this.bassPattern = [82.41, 0, 82.41, 98.00, 110.00, 0, 82.41, 123.47, 110.00, 0, 98.00, 82.41, 73.42, 0, 82.41, 98.00];
        this.guitarRiffPattern = [329.63, 0, 392.00, 493.88, 0, 392.00, 329.63, 293.66, 329.63, 0, 440.00, 392.00, 0, 329.63, 293.66, 246.94];
        this.secretHarmonics = [659.25, 0, 0, 783.99, 0, 0, 987.77, 0, 880.00, 0, 0, 783.99, 0, 659.25, 0, 587.33];

        // Sintetizador monofónico de bajo analógico
        this.bassPhase = 0;
        this.bassFreq = 82.41;
        this.bassTargetFreq = 82.41;
        this.bassEnv = 0;
        this.bassLpState = 0;

        // Secuenciador de Vinilo Gatefold
        this.vinylPlaying = false;
        this.vinylGroove = 0;
        this.vinylSpeed = 1.0;
        this.targetVinylSpeed = 1.0;
        this.vinylStepCounter = 0;
        this.vinylStep = 0;
        this.vinylChords = [
          [164.81, 246.94, 329.63, 392.00], // Em7
          [196.00, 293.66, 369.99, 440.00], // Gmaj7
          [220.00, 261.63, 329.63, 493.88]  // Am9
        ];

        // Secuenciador de Walkman (Lado A / Lado B)
        this.tapeMode = 'stop'; // 'play' | 'rew' | 'stop'
        this.tapeSide = 'A';
        this.tapeStepCounter = 0;
        this.tapeStep = 0;
        this.tapeSideA = [164.81, 196.00, 246.94, 293.66, 329.63, 293.66, 246.94, 196.00];
        this.tapeSideB = [220.00, 261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 261.63];

        // Estado filtro lluvia rosa
        this.b0 = 0; this.b1 = 0; this.b2 = 0;
        this.rainLp = 0;

        // Seguidor de envolvente para Sidechain Ducking
        this.musicEnvelope = 0;

        this.port.onmessage = (e) => this.handleMessage(e.data || {});
      }

      handleMessage(msg) {
        switch (msg.type) {
          case 'pluck':
            this.spawnVoice(
              msg.freq || 196,
              msg.velocity ?? 0.85,
              msg.damping ?? (this.palmMute ? 0.972 : 0.9955),
              msg.brightness ?? 0.58
            );
            break;
          case 'bend':
            this.targetBendSemitones = Math.max(-4, Math.min(4, msg.semitones || 0));
            break;
          case 'palmMute':
            this.palmMute = Boolean(msg.enabled);
            break;
          case 'mix':
            if (typeof msg.rain === 'number') this.targetRainGain = msg.rain;
            if (typeof msg.bass === 'number') this.targetBassLevel = msg.bass;
            if (typeof msg.guitar === 'number') this.targetGuitarLoopLevel = msg.guitar;
            if (typeof msg.secret === 'number') this.targetSecretLevel = msg.secret;
            break;
          case 'vinylState':
            if (typeof msg.playing === 'boolean') this.vinylPlaying = msg.playing;
            if (typeof msg.groove === 'number') {
              this.vinylGroove = msg.groove;
              this.vinylStep = 0;
              this.vinylStepCounter = 0;
            }
            if (typeof msg.crackle === 'number') this.targetVinylGain = msg.crackle;
            if (typeof msg.speed === 'number') this.targetVinylSpeed = msg.speed;
            break;
          case 'tapeState':
            if (msg.mode) this.tapeMode = msg.mode;
            if (msg.side) {
              this.tapeSide = msg.side;
              this.tapeStep = 0;
              this.tapeStepCounter = 0;
            }
            break;
        }
      }

      spawnVoice(freq, velocity, damping, brightness) {
        const clampedFreq = Math.max(45, Math.min(2200, freq));
        const period = Math.min(MAX_BUFFER_LEN - 4, sampleRate / clampedFreq);
        const len = Math.ceil(period) + 2;

        // Seleccionar voz libre o aplicar Voice Stealing a la más antigua
        let target = this.voices[0];
        let maxAgeFound = -1;
        for (let i = 0; i < MAX_VOICES; i++) {
          const v = this.voices[i];
          if (!v.active) {
            target = v;
            break;
          }
          if (v.age > maxAgeFound) {
            maxAgeFound = v.age;
            target = v;
          }
        }

        target.active = true;
        target.len = len;
        target.basePeriod = period;
        target.readIdx = 0;
        target.prevSample = 0;
        target.damping = damping;
        target.brightness = brightness;
        target.age = 0;
        target.maxAge = Math.floor(sampleRate * (this.palmMute ? 1.1 : 4.2));

        // Panorama estéreo sutil alternado
        const slotIndex = this.voices.indexOf(target);
        target.panL = (slotIndex % 2 === 0) ? 0.94 : 0.80;
        target.panR = (slotIndex % 2 === 0) ? 0.80 : 0.94;

        // Impulso inicial con posición de púa (comb filter natural)
        const pickPos = Math.max(2, Math.floor(len * 0.27));
        const buf = target.buf;
        let prev = 0;
        for (let i = 0; i < len; i++) {
          const white = (Math.random() * 2 - 1) * velocity;
          prev = prev * (1 - brightness) + white * brightness;
          buf[i] = prev;
        }
        for (let i = len - 1; i >= pickPos; i--) {
          buf[i] -= buf[i - pickPos] * 0.62;
        }
      }

      triggerStepEvents() {
        const idx = this.stepIndex & 15;

        // 1. Bajo analógico de la Consola
        if (this.targetBassLevel > 0.03) {
          const bFreq = this.bassPattern[idx];
          if (bFreq > 0) {
            this.bassTargetFreq = bFreq;
            this.bassEnv = 1.0;
          }
        }

        // 2. Riff de Guitarra de la Consola (bloqueado al mismo reloj)
        if (this.targetGuitarLoopLevel > 0.08) {
          const gFreq = this.guitarRiffPattern[idx];
          if (gFreq > 0) {
            this.spawnVoice(
              gFreq,
              0.38 + this.targetGuitarLoopLevel * 0.45,
              this.palmMute ? 0.974 : 0.9945,
              0.52 + this.targetGuitarLoopLevel * 0.28
            );
          }
        }

        // 3. Armónicos cristalinos del Canal 4 (Oculto)
        if (this.targetSecretLevel > 0.12) {
          const sFreq = this.secretHarmonics[idx];
          if (sFreq > 0) {
            this.spawnVoice(sFreq, 0.25 + this.targetSecretLevel * 0.35, 0.9965, 0.72);
          }
        }

        this.stepIndex = (this.stepIndex + 1) & 15;
      }

      process(inputs, outputs) {
        const strOut = outputs[0];
        const bassOut = outputs[1];
        const ambOut = outputs[2];

        if (!strOut || !strOut[0]) return true;

        const strL = strOut[0];
        const strR = strOut[1] || strOut[0];
        const bassL = bassOut && bassOut[0] ? bassOut[0] : null;
        const bassR = bassOut && bassOut[1] ? bassOut[1] : bassL;
        const ambL = ambOut && ambOut[0] ? ambOut[0] : null;
        const ambR = ambOut && ambOut[1] ? ambOut[1] : ambL;

        const blockLen = strL.length;

        for (let i = 0; i < blockLen; i++) {
          // Suavizado exponencial de parámetros
          this.rainGain += (this.targetRainGain - this.rainGain) * 0.0012;
          this.vinylGain += (this.targetVinylGain - this.vinylGain) * 0.0018;
          this.bassLevel += (this.targetBassLevel - this.bassLevel) * 0.002;
          this.bendSemitones += (this.targetBendSemitones - this.bendSemitones) * 0.003;
          this.vinylSpeed += (this.targetVinylSpeed - this.vinylSpeed) * 0.0025;

          // Reloj maestro de semicorcheas
          this.stepSampleCounter++;
          if (this.stepSampleCounter >= this.samplesPer16th) {
            this.stepSampleCounter = 0;
            this.triggerStepEvents();
          }

          // Reloj del Vinilo Gatefold
          if (this.vinylPlaying && Math.abs(this.vinylSpeed) > 0.05) {
            this.vinylStepCounter += Math.abs(this.vinylSpeed);
            const vinylInterval = Math.floor(sampleRate * 0.72);
            if (this.vinylStepCounter >= vinylInterval) {
              this.vinylStepCounter = 0;
              const chord = this.vinylChords[this.vinylGroove % this.vinylChords.length];
              const note = chord[this.vinylStep % chord.length] * Math.max(0.55, Math.min(1.45, Math.abs(this.vinylSpeed)));
              this.spawnVoice(note, 0.56, 0.9955, 0.48);
              this.vinylStep++;
            }
          }

          // Reloj del Walkman (Lado A / Lado B + efecto motor REW)
          if (this.tapeMode === 'play' || this.tapeMode === 'rew') {
            this.tapeStepCounter++;
            const interval = this.tapeMode === 'rew'
              ? Math.floor(sampleRate * 0.11)
              : Math.floor(sampleRate * (this.tapeSide === 'A' ? 0.36 : 0.48));
            if (this.tapeStepCounter >= interval) {
              this.tapeStepCounter = 0;
              const seq = this.tapeSide === 'A' ? this.tapeSideA : this.tapeSideB;
              const mult = this.tapeMode === 'rew' ? 1.85 : 1.0;
              const f = seq[this.tapeStep % seq.length] * mult;
              this.spawnVoice(f, this.tapeMode === 'rew' ? 0.32 : 0.64, 0.994, this.tapeSide === 'A' ? 0.62 : 0.44);
              this.tapeStep++;
            }
          }

          // 1. Síntesis física de cuerdas Karplus-Strong con pitch-bend
          const bendMultiplier = Math.pow(2, this.bendSemitones / 12);
          let sumStrL = 0;
          let sumStrR = 0;

          for (let v = 0; v < MAX_VOICES; v++) {
            const voice = this.voices[v];
            if (!voice.active) continue;

            const effectivePeriod = Math.max(8, Math.min(MAX_BUFFER_LEN - 4, voice.basePeriod / bendMultiplier));
            const idxA = Math.floor(voice.readIdx) % voice.len;
            const idxB = (idxA + 1) % voice.len;
            const frac = voice.readIdx - Math.floor(voice.readIdx);

            const curr = voice.buf[idxA] * (1 - frac) + voice.buf[idxB] * frac;
            const filtered = (curr * 0.5 + voice.prevSample * 0.5) * voice.damping;
            voice.prevSample = curr;
            voice.buf[idxA] = filtered;

            voice.readIdx += 1;
            if (voice.readIdx >= effectivePeriod) {
              voice.readIdx -= effectivePeriod;
            }

            sumStrL += curr * voice.panL;
            sumStrR += curr * voice.panR;

            voice.age++;
            if (voice.age >= voice.maxAge) {
              voice.active = false;
            }
          }

          strL[i] = sumStrL * 0.52;
          strR[i] = sumStrR * 0.52;

          // 2. Bajo analógico sample-accurate
          let bassSample = 0;
          if (this.bassLevel > 0.002) {
            this.bassFreq += (this.bassTargetFreq - this.bassFreq) * 0.004;
            this.bassPhase += this.bassFreq / sampleRate;
            if (this.bassPhase >= 1) this.bassPhase -= 1;

            const tri = 4 * Math.abs(this.bassPhase - 0.5) - 1;
            const sub = Math.sin(this.bassPhase * 2 * Math.PI);
            const rawBass = (tri * 0.6 + sub * 0.4) * this.bassEnv;
            this.bassLpState = this.bassLpState * 0.88 + rawBass * 0.12;
            bassSample = this.bassLpState * this.bassLevel * 0.65;
            this.bassEnv *= 0.99982;
          }
          if (bassL) bassL[i] = bassSample;
          if (bassR) bassR[i] = bassSample;

          // 3. Bus Ambiente (Lluvia rosa + Vinilo) con Sidechain Ducking automático
          const instantMusicEnergy = Math.min(1, Math.abs(strL[i]) * 1.8 + Math.abs(bassSample) * 1.4);
          if (instantMusicEnergy > this.musicEnvelope) {
            this.musicEnvelope += (instantMusicEnergy - this.musicEnvelope) * 0.015;
          } else {
            this.musicEnvelope += (instantMusicEnergy - this.musicEnvelope) * 0.0004;
          }
          const sidechainDuck = Math.max(0.42, 1.0 - this.musicEnvelope * 0.52);

          let rainSample = 0;
          if (this.rainGain > 0.0005) {
            const w = Math.random() * 2 - 1;
            this.b0 = 0.99765 * this.b0 + w * 0.0990460;
            this.b1 = 0.96300 * this.b1 + w * 0.2965164;
            this.b2 = 0.57000 * this.b2 + w * 1.0526913;
            const pink = (this.b0 + this.b1 + this.b2 + w * 0.1848) * 0.042;
            this.rainLp = this.rainLp * 0.80 + pink * 0.20;
            rainSample = this.rainLp * this.rainGain;
          }

          let vinylSample = 0;
          if (this.vinylGain > 0.0005) {
            const hiss = (Math.random() * 2 - 1) * 0.0035;
            const dust = Math.random() < 0.0005 ? (Math.random() * 2 - 1) * 0.15 : 0;
            vinylSample = (hiss + dust) * this.vinylGain;
          }

          if (ambL) ambL[i] = (rainSample + vinylSample) * sidechainDuck;
          if (ambR) ambR[i] = (rainSample * 0.95 + vinylSample) * sidechainDuck;
        }

        return true;
      }
    }

    registerProcessor('rock-dsp-engine-v2', RockDspEngineProcessor);
  `;

  class RockAudioEngine {
    constructor() {
      this.ctx = null;
      this.workletNode = null;
      this.isReady = false;
      this.initPromise = null;
      this.isMuted = false;

      // Buses independientes
      this.masterBus = null;
      this.masterCompressor = null;
      this.musicBus = null;
      this.bassBus = null;
      this.ambientBus = null;
      this.foleyBus = null;

      // Cadena de guitarra
      this.pickupFilter = null;
      this.driveNode = null;
      this.reverbSend = null;

      // Analizadores FFT
      this.masterAnalyser = null;
      this.musicAnalyser = null;
      this.freqData = null;
      this.musicFreqData = null;
      this.mediaAttached = false;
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

        // 1. Bus Master + Compresor + Analyser FFT
        this.masterCompressor = this.ctx.createDynamicsCompressor();
        this.masterCompressor.threshold.value = -15;
        this.masterCompressor.knee.value = 16;
        this.masterCompressor.ratio.value = 4.2;
        this.masterCompressor.attack.value = 0.003;
        this.masterCompressor.release.value = 0.16;

        this.masterBus = this.ctx.createGain();
        this.masterBus.gain.value = this.isMuted ? 0 : 0.90;

        this.masterAnalyser = this.ctx.createAnalyser();
        this.masterAnalyser.fftSize = 256;
        this.masterAnalyser.smoothingTimeConstant = 0.80;
        this.freqData = new Uint8Array(this.masterAnalyser.frequencyBinCount);

        this.masterCompressor.connect(this.masterBus);
        this.masterBus.connect(this.masterAnalyser);
        this.masterAnalyser.connect(this.ctx.destination);

        // 2. Sub-buses dedicados
        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.value = 1.0;

        this.musicAnalyser = this.ctx.createAnalyser();
        this.musicAnalyser.fftSize = 128;
        this.musicAnalyser.smoothingTimeConstant = 0.78;
        this.musicFreqData = new Uint8Array(this.musicAnalyser.frequencyBinCount);
        this.musicBus.connect(this.musicAnalyser);
        this.musicAnalyser.connect(this.masterCompressor);

        this.bassBus = this.ctx.createGain();
        this.bassBus.gain.value = 1.05;
        this.bassBus.connect(this.masterCompressor);

        this.ambientBus = this.ctx.createGain();
        this.ambientBus.gain.value = 0.92;
        this.ambientBus.connect(this.masterCompressor);

        this.foleyBus = this.ctx.createGain();
        this.foleyBus.gain.value = 0.85;
        this.foleyBus.connect(this.masterCompressor);

        // 3. Cadena de Amplificador de Guitarra (Pastilla -> Preamp Valvular -> Gabinete 4x12 -> IR Reverb)
        this.pickupFilter = this.ctx.createBiquadFilter();
        this.pickupFilter.type = 'peaking';
        this.pickupFilter.frequency.value = 1850;
        this.pickupFilter.Q.value = 1.1;
        this.pickupFilter.gain.value = 3.0;

        this.driveNode = this.ctx.createWaveShaper();
        this.driveNode.curve = this._createTubeCurve(18);
        this.driveNode.oversample = '2x';

        const cabHp = this.ctx.createBiquadFilter();
        cabHp.type = 'highpass';
        cabHp.frequency.value = 82;

        const cabResonance = this.ctx.createBiquadFilter();
        cabResonance.type = 'peaking';
        cabResonance.frequency.value = 2750;
        cabResonance.Q.value = 1.5;
        cabResonance.gain.value = 4.2;

        const cabLp = this.ctx.createBiquadFilter();
        cabLp.type = 'lowpass';
        cabLp.frequency.value = 4800;

        const studioConvolver = this.ctx.createConvolver();
        studioConvolver.buffer = this._buildRoomImpulse(1.55, 2.7);

        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.25;

        this.pickupFilter.connect(this.driveNode);
        this.driveNode.connect(cabHp);
        cabHp.connect(cabResonance);
        cabResonance.connect(cabLp);
        cabLp.connect(this.musicBus);

        cabLp.connect(this.reverbSend);
        this.reverbSend.connect(studioConvolver);
        studioConvolver.connect(this.musicBus);

        // 4. Instanciar AudioWorklet multi-salida (3 buses estéreo)
        if (this.ctx.audioWorklet) {
          try {
            const blob = new Blob([WORKLET_PROCESSOR_CODE], { type: 'application/javascript' });
            const url = URL.createObjectURL(blob);
            await this.ctx.audioWorklet.addModule(url);
            URL.revokeObjectURL(url);

            this.workletNode = new AudioWorkletNode(this.ctx, 'rock-dsp-engine-v2', {
              numberOfInputs: 0,
              numberOfOutputs: 3,
              outputChannelCount: [2, 2, 2]
            });

            this.workletNode.connect(this.pickupFilter, 0); // Bus 0: Cuerdas/Guitarra
            this.workletNode.connect(this.bassBus, 1);      // Bus 1: Bajo Sample-Accurate
            this.workletNode.connect(this.ambientBus, 2);   // Bus 2: Ambiente con Sidechain
          } catch (err) {
            console.warn('[RockAudioEngine v2] Fallback activado:', err);
          }
        }

        this.isReady = true;
        return this.ctx;
      })();

      return this.initPromise;
    }

    _createTubeCurve(drive = 18) {
      const samples = 44100;
      const curve = new Float32Array(samples);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        const asym = x >= 0 ? x : x * 0.86;
        curve[i] = ((3 + drive) * asym * 20 * (Math.PI / 180)) / (Math.PI + drive * Math.abs(asym));
      }
      return curve;
    }

    _buildRoomImpulse(duration, decay) {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * duration);
      const ir = this.ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const buf = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          // Reflexiones tempranas + cola difusa
          const early = i < rate * 0.04 && i % 430 === 0 ? 0.55 : 0;
          const env = Math.pow(1 - i / len, decay);
          buf[i] = ((Math.random() * 2 - 1) * 0.42 + early) * env;
        }
      }
      return ir;
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (this.masterBus && this.ctx) {
        this.masterBus.gain.setTargetAtTime(this.isMuted ? 0 : 0.90, this.ctx.currentTime, 0.03);
      }
    }

    attachMediaElement(audioEl) {
      if (!audioEl || this.mediaAttached || !this.ctx || !this.musicBus) return;
      if (global.location && global.location.protocol === 'file:') return;
      try {
        const src = this.ctx.createMediaElementSource(audioEl);
        src.connect(this.musicBus);
        this.mediaAttached = true;
      } catch (e) {}
    }

    setPickupMode(mode = 'bridge') {
      if (!this.pickupFilter || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (mode === 'neck') {
        this.pickupFilter.frequency.setTargetAtTime(780, now, 0.04);
        this.pickupFilter.gain.setTargetAtTime(3.6, now, 0.04);
      } else {
        this.pickupFilter.frequency.setTargetAtTime(2250, now, 0.04);
        this.pickupFilter.gain.setTargetAtTime(4.4, now, 0.04);
      }
    }

    setDriveAmount(amount = 18) {
      if (!this.driveNode) return;
      this.driveNode.curve = this._createTubeCurve(amount);
    }

    async setPalmMute(enabled) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'palmMute', enabled: Boolean(enabled) });
      }
    }

    async setStringBend(semitones = 0) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'bend', semitones });
      }
    }

    async pluckString(freq = 164.81, options = {}) {
      await this.init();
      if (!this.ctx || this.isMuted) return;
      if (this.ctx.state === 'suspended') await this.ctx.resume().catch(() => {});

      if (this.workletNode) {
        this.workletNode.port.postMessage({
          type: 'pluck',
          freq,
          velocity: options.velocity ?? 0.88,
          damping: options.damping,
          brightness: options.brightness ?? 0.60
        });
      }
    }

    async strumChord(freqs = [164.81, 246.94, 329.63, 415.30], spacingMs = 40, options = {}) {
      await this.init();
      freqs.forEach((f, idx) => {
        setTimeout(() => {
          this.pluckString(f, {
            velocity: (options.velocity ?? 0.84) * (1 - idx * 0.04),
            brightness: options.brightness ?? 0.58
          });
        }, idx * spacingMs);
      });
    }

    async setStudioMix(mix = {}) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({
          type: 'mix',
          rain: mix.rain,
          bass: mix.bass,
          guitar: mix.guitar,
          secret: mix.secret
        });
      }
    }

    async setVinylState(state = {}) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({
          type: 'vinylState',
          ...state
        });
      }
    }

    async setTapeState(state = {}) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({
          type: 'tapeState',
          ...state
        });
      }
    }

    async playFoley(kind = 'switch') {
      await this.init();
      if (!this.ctx || this.isMuted || !this.foleyBus) return;
      if (this.ctx.state === 'suspended') await this.ctx.resume().catch(() => {});
      const now = this.ctx.currentTime;

      if (kind === 'needle') {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(118, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
        g.gain.setValueAtTime(0.35, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(g);
        g.connect(this.foleyBus);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (kind === 'cassette') {
        [0, 0.045].forEach((offset, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(idx === 0 ? 185 : 125, now + offset);
          osc.frequency.exponentialRampToValueAtTime(52, now + offset + 0.04);
          g.gain.setValueAtTime(0.18, now + offset);
          g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.045);
          osc.connect(g);
          g.connect(this.foleyBus);
          osc.start(now + offset);
          osc.stop(now + offset + 0.05);
        });
      } else if (kind === 'scratch') {
        const osc = this.ctx.createOscillator();
        const bp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.06);
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1150, now);
        bp.Q.value = 3.0;
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
        osc.connect(bp);
        bp.connect(g);
        g.connect(this.foleyBus);
        osc.start(now);
        osc.stop(now + 0.08);
      } else {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(950, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
        osc.connect(g);
        g.connect(this.foleyBus);
        osc.start(now);
        osc.stop(now + 0.035);
      }
    }

    getTelemetry() {
      if (!this.masterAnalyser || !this.freqData) {
        return { bass: 0, mid: 0, treble: 0, rms: 0, musicRms: 0 };
      }
      this.masterAnalyser.getByteFrequencyData(this.freqData);
      let b = 0, m = 0, t = 0;
      for (let i = 0; i < 10; i++) b += this.freqData[i];
      for (let i = 10; i < 42; i++) m += this.freqData[i];
      for (let i = 42; i < 96; i++) t += this.freqData[i];

      const bass = b / (10 * 255);
      const mid = m / (32 * 255);
      const treble = t / (54 * 255);
      const rms = bass * 0.5 + mid * 0.35 + treble * 0.15;

      let musicRms = 0;
      if (this.musicAnalyser && this.musicFreqData) {
        this.musicAnalyser.getByteFrequencyData(this.musicFreqData);
        let sum = 0;
        for (let i = 0; i < 32; i++) sum += this.musicFreqData[i];
        musicRms = sum / (32 * 255);
      }

      return { bass, mid, treble, rms, musicRms };
    }
  }

  global.RockAudioEngine = new RockAudioEngine();
})(window);