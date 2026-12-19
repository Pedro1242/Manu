/**
 * RockAudioEngine v12.0 — Studio Master Architecture
 * Full Multi-Track Composition, Dual-Rectifier Stereo Rig, 18-Piece Percussion & Orchestral Engine
 * Compatible with file:// local execution and GitHub Pages HTTPS deployment.
 */
(function (global) {
  'use strict';

  const TWO_PI = Math.PI * 2;

  const NOTE_FREQUENCIES = {
    C1: 32.70, Cs1: 34.65, D1: 36.71, Ds1: 38.89, E1: 41.20, F1: 43.65,
    Fs1: 46.25, G1: 49.00, Gs1: 51.91, A1: 55.00, As1: 58.27, Bb1: 58.27, B1: 61.74,
    C2: 65.41, Cs2: 69.30, D2: 73.42, Ds2: 77.78, E2: 82.41, F2: 87.31,
    Fs2: 92.50, G2: 98.00, Gs2: 103.83, A2: 110.00, As2: 116.54, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61,
    Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, As3: 233.08, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23,
    Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46,
    Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, As5: 932.33, Bb5: 932.33, B5: 987.77,
    C6: 1046.50, Cs6: 1108.73, D6: 1174.66, E6: 1318.51, F6: 1396.91, G6: 1567.98, A6: 1760.00
  };

  const SCALE_INTERVALS = {
    D_HARMONIC_MINOR: [
      73.42, 82.41, 87.31, 98.00, 110.00, 116.54, 138.59,
      146.83, 164.81, 174.61, 196.00, 220.00, 233.08, 277.18,
      293.66, 329.63, 349.23, 392.00, 440.00, 466.16, 554.37,
      587.33, 659.25, 698.46, 783.99, 880.00, 932.33, 1108.73,
      1174.66
    ],
    E_NATURAL_MINOR: [
      82.41, 92.50, 98.00, 110.00, 123.47, 130.81, 146.83,
      164.81, 185.00, 196.00, 220.00, 246.94, 261.63, 293.66,
      329.63, 369.99, 392.00, 440.00, 493.88, 523.25, 587.33,
      659.25, 739.99, 783.99, 880.00, 987.77, 1046.50, 1174.66,
      1318.51
    ],
    A_MINOR_BLUES: [
      55.00, 65.41, 73.42, 77.78, 82.41, 98.00,
      110.00, 130.81, 146.83, 155.56, 164.81, 196.00,
      220.00, 261.63, 293.66, 311.13, 329.63, 392.00,
      440.00, 523.25, 587.33, 622.25, 659.25, 783.99,
      880.00
    ]
  };

  class HarmonicTheoryEngine {
    static clampFreq(freq, min = 28, max = 3200) {
      if (typeof freq !== 'number' || Number.isNaN(freq)) {
        return 146.83;
      }
      return Math.max(min, Math.min(max, freq));
    }

    static semitonesToRatio(semitones) {
      return Math.pow(2, semitones / 12);
    }

    static getDiatonicHarmony(freq, scaleName = 'D_HARMONIC_MINOR', degreeOffset = 2) {
      const scale = SCALE_INTERVALS[scaleName] || SCALE_INTERVALS.D_HARMONIC_MINOR;
      let closestIdx = 0;
      let minDiff = Infinity;
      for (let i = 0; i < scale.length; i++) {
        const diff = Math.abs(scale[i] - freq);
        if (diff < minDiff) {
          minDiff = diff;
          closestIdx = i;
        }
      }
      const targetIdx = Math.max(0, Math.min(scale.length - 1, closestIdx + degreeOffset));
      return scale[targetIdx];
    }

    static buildPowerChord(rootFreq, includeOctave = true) {
      const r = this.clampFreq(rootFreq, 36, 440);
      const fifth = r * 1.498307;
      if (!includeOctave) {
        return [r, fifth];
      }
      return [r, fifth, r * 2];
    }

    static humanizeTiming(baseTime, maxJitterSec = 0.003) {
      if (maxJitterSec <= 0) {
        return baseTime;
      }
      const offset = (Math.random() - 0.5) * 2 * maxJitterSec;
      return Math.max(0, baseTime + offset);
    }

    static humanizeVelocity(baseVel, variance = 0.05) {
      const delta = (Math.random() - 0.5) * 2 * variance;
      return Math.max(0.05, Math.min(1.0, baseVel + delta));
    }
  }

  /**
   * Módulo 1: Sintetizador de Muestras Acústicas y Metal de Estudio (18 Piezas)
   * Genera AudioBuffers de alta resolución al inicializar para batería, púa y texturas analógicas.
   */
  class StudioSampleBank {
    constructor(ctx) {
      this.ctx = ctx;
      this.fs = ctx.sampleRate;
      this.buffers = {};
    }

    buildAll() {
      this.buffers.kickMetalPunch = this._renderKickMetalPunch();
      this.buffers.kickSubBreakdown = this._renderKickSubBreakdown();
      this.buffers.kickWarmBallad = this._renderKickWarmBallad();
      this.buffers.snareSteelCrack = this._renderSnareSteelCrack();
      this.buffers.snareGhostRim = this._renderSnareGhostRim();
      this.buffers.snareRollHit = this._renderSnareRollHit();
      this.buffers.snareBalladDeep = this._renderSnareBalladDeep();
      this.buffers.tomRackHigh = this._renderTom(242, 146, 0.44);
      this.buffers.tomRackMid = this._renderTom(186, 112, 0.50);
      this.buffers.tomFloorLow = this._renderTom(132, 72, 0.62);
      this.buffers.tomFloorSub = this._renderTom(102, 54, 0.72);
      this.buffers.hatClosedTight = this._renderHiHat(0.095, 58, 0.90);
      this.buffers.hatClosedLoose = this._renderHiHat(0.165, 32, 0.88);
      this.buffers.hatPedalChick = this._renderHiHat(0.075, 72, 0.74);
      this.buffers.hatOpenWash = this._renderHiHat(0.48, 8.8, 0.92);
      this.buffers.rideBowPing = this._renderRideCymbal(false);
      this.buffers.rideBellClear = this._renderRideCymbal(true);
      this.buffers.crashDarkLeft = this._renderCrashCymbal(1.95, 0, 0.0);
      this.buffers.crashBrightRight = this._renderCrashCymbal(1.85, 26, 0.0);
      this.buffers.chinaTrash = this._renderCrashCymbal(1.30, -22, 0.88);
      this.buffers.splashAccent = this._renderCrashCymbal(0.72, 55, 0.15);
      this.buffers.pickTransient = this._renderPickTransient();
      this.buffers.rainStereo = this._renderRainLoop();
      this.buffers.vinylStereo = this._renderVinylLoop();
      return this.buffers;
    }

    _renderKickMetalPunch() {
      const len = Math.floor(this.fs * 0.36);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);
      let phase = 0;
      let clickPhase = 0;

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        const pitchSweep = 42 + 185 * Math.exp(-t * 54);
        phase += (TWO_PI * pitchSweep) / this.fs;
        clickPhase += (TWO_PI * 2650) / this.fs;

        const subFundamental = Math.sin(phase) * Math.exp(-t * 9.8);
        const chestPunch = Math.sin(phase * 2.01) * 0.32 * Math.exp(-t * 28);
        const beaterClick = Math.sin(clickPhase) * 0.42 * Math.exp(-t * 260);
        const skinTransient = (Math.random() * 2 - 1) * 0.46 * Math.exp(-t * 220);

        const combined = (subFundamental + chestPunch + beaterClick + skinTransient) * 1.85;
        data[i] = Math.tanh(combined) * 0.98;
      }
      return buf;
    }

    _renderKickSubBreakdown() {
      const len = Math.floor(this.fs * 0.64);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);
      let phase = 0;

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        const pitchSweep = 36 + 150 * Math.exp(-t * 42);
        phase += (TWO_PI * pitchSweep) / this.fs;

        const deepSub = Math.sin(phase) * Math.exp(-t * 5.2);
        const lowBody = Math.sin(phase * 1.5) * 0.24 * Math.exp(-t * 14);
        const beater = (Math.random() * 2 - 1) * 0.34 * Math.exp(-t * 195);

        const combined = (deepSub + lowBody + beater) * 1.75;
        data[i] = Math.tanh(combined) * 0.98;
      }
      return buf;
    }

    _renderKickWarmBallad() {
      const len = Math.floor(this.fs * 0.48);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);
      let phase = 0;

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        const pitchSweep = 46 + 125 * Math.exp(-t * 36);
        phase += (TWO_PI * pitchSweep) / this.fs;

        const body = Math.sin(phase) * Math.exp(-t * 7.2);
        const warmth = Math.sin(phase * 2.0) * 0.22 * Math.exp(-t * 20);
        const feltBeater = (Math.random() * 2 - 1) * 0.22 * Math.exp(-t * 150);

        data[i] = Math.tanh((body + warmth + feltBeater) * 1.55) * 0.95;
      }
      return buf;
    }

    _renderSnareSteelCrack() {
      const len = Math.floor(this.fs * 0.46);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);
      let p1 = 0;
      let p2 = 0;
      let p3 = 0;
      let hpOut = 0;
      let prevN = 0;

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        const f1 = 190 + 85 * Math.exp(-t * 55);
        const f2 = 338 + 120 * Math.exp(-t * 62);
        const f3 = 512 + 95 * Math.exp(-t * 70);

        p1 += (TWO_PI * f1) / this.fs;
        p2 += (TWO_PI * f2) / this.fs;
        p3 += (TWO_PI * f3) / this.fs;

        const shell = (
          Math.sin(p1) * 0.66 +
          Math.sin(p2) * 0.26 +
          Math.sin(p3) * 0.14
        ) * Math.exp(-t * 16.5);

        const n = Math.random() * 2 - 1;
        hpOut = 0.86 * (hpOut + n - prevN);
        prevN = n;

        const gateEnv = t < 0.17 ? 1.0 : Math.exp(-(t - 0.17) * 17.5);
        const wires = hpOut * Math.exp(-t * 10.2) * gateEnv * 1.15;

        data[i] = Math.tanh((shell * 0.96 + wires) * 1.65) * 0.98;
      }
      return buf;
    }

    _renderSnareGhostRim() {
      const len = Math.floor(this.fs * 0.20);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);
      let p1 = 0;
      let hpOut = 0;
      let prevN = 0;

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        p1 += (TWO_PI * 245) / this.fs;
        const shell = Math.sin(p1) * 0.55 * Math.exp(-t * 28);

        const n = Math.random() * 2 - 1;
        hpOut = 0.84 * (hpOut + n - prevN);
        prevN = n;
        const wires = hpOut * 0.62 * Math.exp(-t * 24);

        data[i] = Math.tanh((shell + wires) * 1.35) * 0.88;
      }
      return buf;
    }

    _renderSnareRollHit() {
      const len = Math.floor(this.fs * 0.28);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);
      let p1 = 0;
      let p2 = 0;
      let hpOut = 0;
      let prevN = 0;

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        p1 += (TWO_PI * (196 + 65 * Math.exp(-t * 60))) / this.fs;
        p2 += (TWO_PI * 352) / this.fs;
        const shell = (Math.sin(p1) * 0.72 + Math.sin(p2) * 0.28) * Math.exp(-t * 20);

        const n = Math.random() * 2 - 1;
        hpOut = 0.85 * (hpOut + n - prevN);
        prevN = n;
        const wires = hpOut * 0.95 * Math.exp(-t * 15);

        data[i] = Math.tanh((shell + wires) * 1.55) * 0.96;
      }
      return buf;
    }

    _renderSnareBalladDeep() {
      const len = Math.floor(this.fs * 0.65);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);
      let p1 = 0;
      let p2 = 0;
      let hpOut = 0;
      let prevN = 0;

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        const f1 = 168 + 62 * Math.exp(-t * 45);
        p1 += (TWO_PI * f1) / this.fs;
        p2 += (TWO_PI * 295) / this.fs;
        const shell = (Math.sin(p1) * 0.75 + Math.sin(p2) * 0.25) * Math.exp(-t * 13);

        const n = Math.random() * 2 - 1;
        hpOut = 0.82 * (hpOut + n - prevN);
        prevN = n;
        const wires = hpOut * 0.92 * Math.exp(-t * 7.8);

        data[i] = Math.tanh((shell + wires) * 1.50) * 0.96;
      }
      return buf;
    }

    _renderTom(startFreq, endFreq, durSec) {
      const len = Math.floor(this.fs * durSec);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);
      let phase = 0;

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        const freq = endFreq + (startFreq - endFreq) * Math.exp(-t * 19);
        phase += (TWO_PI * freq) / this.fs;

        const fundamental = Math.sin(phase) * Math.exp(-t * 7.0);
        const membraneOver = Math.sin(phase * 1.59) * 0.26 * Math.exp(-t * 15.5);
        const stickAttack = (Math.random() * 2 - 1) * 0.40 * Math.exp(-t * 190);

        data[i] = Math.tanh((fundamental + membraneOver + stickAttack) * 1.60) * 0.96;
      }
      return buf;
    }

    _renderHiHat(durSec, decayRate, level) {
      const len = Math.floor(this.fs * durSec);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);
      const ratios = [296, 442, 588, 824, 1176, 1680];
      let h1 = 0;
      let p1 = 0;
      let h2 = 0;
      let p2 = 0;

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        let metal = 0;
        for (let r = 0; r < ratios.length; r++) {
          metal += ((t * ratios[r]) % 1 < 0.5 ? 1 : -1);
        }
        const raw = (metal / 6) * 0.64 + (Math.random() * 2 - 1) * 0.36;
        h1 = 0.72 * (h1 + raw - p1);
        p1 = raw;
        h2 = 0.72 * (h2 + h1 - p2);
        p2 = h1;

        data[i] = h2 * Math.exp(-t * decayRate) * level;
      }
      return buf;
    }

    _renderRideCymbal(isBell) {
      const durSec = isBell ? 0.72 : 0.92;
      const len = Math.floor(this.fs * durSec);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);

      for (let i = 0; i < len; i++) {
        const t = i / this.fs;
        const p1 = Math.sin(TWO_PI * (isBell ? 587 : 412) * t) * (isBell ? 0.46 : 0.25);
        const p2 = Math.sin(TWO_PI * (isBell ? 845 : 635) * t) * (isBell ? 0.38 : 0.22);
        const p3 = Math.sin(TWO_PI * (isBell ? 1318 : 980) * t) * 0.28;
        const p4 = Math.sin(TWO_PI * (isBell ? 2485 : 1920) * t) * 0.24 * Math.exp(-t * 16);
        const wash = (Math.random() * 2 - 1) * (isBell ? 0.14 : 0.34) * Math.exp(-t * 5.0);
        const stickTip = (Math.random() * 2 - 1) * 0.32 * Math.exp(-t * 185);

        data[i] = (p1 + p2 + p3 + p4 + wash + stickTip) * Math.exp(-t * (isBell ? 6.2 : 4.6)) * 0.92;
      }
      return buf;
    }

    _renderCrashCymbal(durSec, freqShift, trashFactor) {
      const len = Math.floor(this.fs * durSec);
      const buf = this.ctx.createBuffer(2, len, this.fs);
      const ratios = [308 + freqShift, 464 + freqShift, 622, 888, 1285, 1835];

      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let h1 = 0;
        let p1 = 0;

        for (let i = 0; i < len; i++) {
          const t = i / this.fs;
          let metal = 0;
          for (let r = 0; r < ratios.length; r++) {
            const fm = Math.sin(TWO_PI * (190 + trashFactor * 68) * t) * (1 + trashFactor);
            metal += Math.sin(TWO_PI * (ratios[r] + ch * 14) * t + fm);
          }
          const raw = (metal / 6) * (0.52 + trashFactor * 0.16) + (Math.random() * 2 - 1) * 0.48;
          h1 = 0.78 * (h1 + raw - p1);
          p1 = raw;

          const attack = Math.min(1, t / 0.005);
          data[i] = h1 * attack * Math.exp(-t * (trashFactor > 0 ? 3.1 : 2.1)) * 0.90;
        }
      }
      return buf;
    }

    _renderPickTransient() {
      const len = Math.floor(this.fs * 0.020);
      const buf = this.ctx.createBuffer(1, len, this.fs);
      const data = buf.getChannelData(0);

      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.0);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      return buf;
    }

    _renderRainLoop() {
      const len = Math.floor(this.fs * 4.0);
      const buf = this.ctx.createBuffer(2, len, this.fs);

      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.0990460;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.045;
        }
      }
      return buf;
    }

    _renderVinylLoop() {
      const len = Math.floor(this.fs * 4.0);
      const buf = this.ctx.createBuffer(2, len, this.fs);

      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const dustPop = Math.random() < 0.00055 ? (Math.random() * 2 - 1) * 0.19 : 0;
          const surfaceHiss = (Math.random() * 2 - 1) * 0.008 + dustPop;
          lp += (surfaceHiss - lp) * 0.35;
          data[i] = lp;
        }
      }
      return buf;
    }
  }

  /**
   * Módulo 2: Rig Estéreo Dual-Rectifier / 5150 & Gabinetes 4x12 Celestion V30 / Greenback
   * Utiliza modelado analógico multi-etapa (sin resonadores senoidales tipo piano eléctrico).
   */
  class DualRectifierGuitarRig {
    constructor(ctx, outputBus, reverbSend) {
      this.ctx = ctx;
      this.outputBus = outputBus;
      this.reverbSend = reverbSend;
      this.driveAmount = 30;
      this.pickupMode = 'bridge';

      this.inputL = this.ctx.createGain();
      this.inputR = this.ctx.createGain();
      this.inputCenter = this.ctx.createGain();
      this.inputCenter.gain.value = 0.72;
      this.inputCenter.connect(this.inputL);
      this.inputCenter.connect(this.inputR);

      // Canal limpio / edge-of-breakup paralelo para baladas e intros cristalinas
      this.cleanInput = this.ctx.createGain();
      this.cleanInput.gain.value = 1.0;

      this.leftChannel = this._buildHighGainChannel('L', 920, 4.8, 1.16);
      this.rightChannel = this._buildHighGainChannel('R', 1080, 5.1, 1.12);
      this.cleanChannel = this._buildCleanBoutiqueChannel();

      this.inputL.connect(this.leftChannel.input);
      this.inputR.connect(this.rightChannel.input);
      this.cleanInput.connect(this.cleanChannel.input);

      this.stereoMerger = this.ctx.createChannelMerger(2);
      this.leftChannel.output.connect(this.stereoMerger, 0, 0);
      this.rightChannel.output.connect(this.stereoMerger, 0, 1);

      this.stereoMerger.connect(this.outputBus);
      this.stereoMerger.connect(this.reverbSend);
      this.cleanChannel.output.connect(this.outputBus);
      this.cleanChannel.output.connect(this.reverbSend);

      this._setupModulationAndDelay();
    }

    _buildHighGainChannel(side, midFreq, midGain, asymmetry) {
      // 1. Filtro pasa-altos de entrada (estilo overdrive Tube Screamer para apretar graves)
      const preTightHp = this.ctx.createBiquadFilter();
      preTightHp.type = 'highpass';
      preTightHp.frequency.value = side === 'L' ? 130 : 138;
      preTightHp.Q.value = 0.707;

      // 2. Realce de medios enfocando el ataque de púa
      const midHump = this.ctx.createBiquadFilter();
      midHump.type = 'peaking';
      midHump.frequency.value = midFreq;
      midHump.Q.value = 1.2;
      midHump.gain.value = midGain;

      // 3. Etapa 1 de preamplificador 12AX7
      const stage1 = this.ctx.createWaveShaper();
      stage1.curve = this._createTubeCurve(this.driveAmount, asymmetry);
      stage1.oversample = '4x';

      // 4. Filtro inter-etapa (limpia sub-graves entre válvulas para evitar barro)
      const interHp = this.ctx.createBiquadFilter();
      interHp.type = 'highpass';
      interHp.frequency.value = 95;

      const interLp = this.ctx.createBiquadFilter();
      interLp.type = 'lowpass';
      interLp.frequency.value = 5400;

      // 5. Etapa 2 de preamplificador 12AX7
      const stage2 = this.ctx.createWaveShaper();
      stage2.curve = this._createTubeCurve(this.driveAmount * 0.82, 2 - asymmetry);
      stage2.oversample = '4x';

      // 6. Etapa de potencia push-pull 6L6 / EL34
      const powerAmp = this.ctx.createWaveShaper();
      powerAmp.curve = this._createPowerAmpCurve(1.45);
      powerAmp.oversample = '2x';

      // 7. Simulación física de Gabinete 4x12 Celestion V30 / Greenback (Cascada de 6 filtros)
      const cabSubCut = this.ctx.createBiquadFilter();
      cabSubCut.type = 'highpass';
      cabSubCut.frequency.value = 82;
      cabSubCut.Q.value = 0.85;

      const cabResonance = this.ctx.createBiquadFilter();
      cabResonance.type = 'peaking';
      cabResonance.frequency.value = side === 'L' ? 106 : 114;
      cabResonance.Q.value = 1.8;
      cabResonance.gain.value = 4.2;

      const cabScoop = this.ctx.createBiquadFilter();
      cabScoop.type = 'peaking';
      cabScoop.frequency.value = 440;
      cabScoop.Q.value = 1.1;
      cabScoop.gain.value = -4.6;

      const speakerPresence = this.ctx.createBiquadFilter();
      speakerPresence.type = 'peaking';
      speakerPresence.frequency.value = side === 'L' ? 2350 : 2100;
      speakerPresence.Q.value = 1.4;
      speakerPresence.gain.value = 4.8;

      const cabRollOff1 = this.ctx.createBiquadFilter();
      cabRollOff1.type = 'lowpass';
      cabRollOff1.frequency.value = side === 'L' ? 4700 : 4450;
      cabRollOff1.Q.value = 0.78;

      const cabRollOff2 = this.ctx.createBiquadFilter();
      cabRollOff2.type = 'lowpass';
      cabRollOff2.frequency.value = side === 'L' ? 4900 : 4650;
      cabRollOff2.Q.value = 0.78;

      const outGain = this.ctx.createGain();
      outGain.gain.value = 0.92;

      preTightHp.connect(midHump);
      midHump.connect(stage1);
      stage1.connect(interHp);
      interHp.connect(interLp);
      interLp.connect(stage2);
      stage2.connect(powerAmp);
      powerAmp.connect(cabSubCut);
      cabSubCut.connect(cabResonance);
      cabResonance.connect(cabScoop);
      cabScoop.connect(speakerPresence);
      speakerPresence.connect(cabRollOff1);
      cabRollOff1.connect(cabRollOff2);
      cabRollOff2.connect(outGain);

      return {
        input: preTightHp,
        midHump,
        stage1,
        stage2,
        output: outGain
      };
    }

    _buildCleanBoutiqueChannel() {
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 95;

      const warmth = this.ctx.createBiquadFilter();
      warmth.type = 'peaking';
      warmth.frequency.value = 240;
      warmth.Q.value = 0.9;
      warmth.gain.value = 2.6;

      const sparkle = this.ctx.createBiquadFilter();
      sparkle.type = 'peaking';
      sparkle.frequency.value = 3200;
      sparkle.Q.value = 1.1;
      sparkle.gain.value = 3.2;

      const tubeWarmth = this.ctx.createWaveShaper();
      tubeWarmth.curve = this._createTubeCurve(6, 1.06);
      tubeWarmth.oversample = '2x';

      const cabLp = this.ctx.createBiquadFilter();
      cabLp.type = 'lowpass';
      cabLp.frequency.value = 5400;
      cabLp.Q.value = 0.707;

      const outGain = this.ctx.createGain();
      outGain.gain.value = 0.95;

      hp.connect(warmth);
      warmth.connect(sparkle);
      sparkle.connect(tubeWarmth);
      tubeWarmth.connect(cabLp);
      cabLp.connect(outGain);

      return {
        input: hp,
        output: outGain
      };
    }

    _setupModulationAndDelay() {
      // Micro-Pitch Stereo Doubler
      const chorusDelayL = this.ctx.createDelay(0.1);
      const chorusDelayR = this.ctx.createDelay(0.1);
      chorusDelayL.delayTime.value = 0.011;
      chorusDelayR.delayTime.value = 0.016;

      const chorusLfo = this.ctx.createOscillator();
      chorusLfo.type = 'sine';
      chorusLfo.frequency.value = 0.34;

      const chorusDepthL = this.ctx.createGain();
      const chorusDepthR = this.ctx.createGain();
      chorusDepthL.gain.value = 0.0005;
      chorusDepthR.gain.value = -0.0005;

      chorusLfo.connect(chorusDepthL);
      chorusLfo.connect(chorusDepthR);
      chorusDepthL.connect(chorusDelayL.delayTime);
      chorusDepthR.connect(chorusDelayR.delayTime);
      chorusLfo.start();

      const chorusMerger = this.ctx.createChannelMerger(2);
      this.chorusWetGain = this.ctx.createGain();
      this.chorusWetGain.gain.value = 0.12;

      this.leftChannel.output.connect(chorusDelayL);
      this.rightChannel.output.connect(chorusDelayR);
      this.cleanChannel.output.connect(chorusDelayL);
      this.cleanChannel.output.connect(chorusDelayR);

      chorusDelayL.connect(chorusMerger, 0, 0);
      chorusDelayR.connect(chorusMerger, 0, 1);
      chorusMerger.connect(this.chorusWetGain);
      this.chorusWetGain.connect(this.outputBus);

      // Stereo Ping-Pong Delay sincronizado al tempo
      const dottedEighthSec = (60 / 132) * 0.75;
      this.pingPongSend = this.ctx.createGain();
      this.pingPongSend.gain.value = 0.14;

      this.delayNodeL = this.ctx.createDelay(2.0);
      this.delayNodeR = this.ctx.createDelay(2.0);
      this.delayNodeL.delayTime.value = dottedEighthSec;
      this.delayNodeR.delayTime.value = dottedEighthSec;

      const fbFilterL = this.ctx.createBiquadFilter();
      const fbFilterR = this.ctx.createBiquadFilter();
      fbFilterL.type = 'lowpass';
      fbFilterR.type = 'lowpass';
      fbFilterL.frequency.value = 2300;
      fbFilterR.frequency.value = 2300;

      const fbGainL = this.ctx.createGain();
      const fbGainR = this.ctx.createGain();
      fbGainL.gain.value = 0.21;
      fbGainR.gain.value = 0.21;

      const ppMerger = this.ctx.createChannelMerger(2);

      this.stereoMerger.connect(this.pingPongSend);
      this.cleanChannel.output.connect(this.pingPongSend);
      this.pingPongSend.connect(this.delayNodeL);

      this.delayNodeL.connect(fbFilterL);
      fbFilterL.connect(fbGainL);
      fbGainL.connect(this.delayNodeR);

      this.delayNodeR.connect(fbFilterR);
      fbFilterR.connect(fbGainR);
      fbGainR.connect(this.delayNodeL);

      this.delayNodeL.connect(ppMerger, 0, 0);
      this.delayNodeR.connect(ppMerger, 0, 1);
      ppMerger.connect(this.outputBus);
    }

    _createTubeCurve(drive = 30, asymmetry = 1.15) {
      const samples = 44100;
      const curve = new Float32Array(samples);
      const gain = 2.8 + drive * 0.22;
      const norm = Math.tanh(gain);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        const asym = x >= 0 ? x * asymmetry : x * (2 - asymmetry);
        curve[i] = Math.tanh(asym * gain) / norm;
      }
      return curve;
    }

    _createPowerAmpCurve(drive = 1.45) {
      const samples = 16384;
      const curve = new Float32Array(samples);
      const norm = Math.tanh(drive);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * drive) / norm;
      }
      return curve;
    }

    setDrive(amount) {
      this.driveAmount = Math.max(4, Math.min(48, amount));
      this.leftChannel.stage1.curve = this._createTubeCurve(this.driveAmount, 1.16);
      this.leftChannel.stage2.curve = this._createTubeCurve(this.driveAmount * 0.82, 0.84);
      this.rightChannel.stage1.curve = this._createTubeCurve(this.driveAmount, 1.12);
      this.rightChannel.stage2.curve = this._createTubeCurve(this.driveAmount * 0.82, 0.88);
    }

    setPickup(mode) {
      this.pickupMode = ['neck', 'middle', 'bridge'].includes(mode) ? mode : 'bridge';
      const now = this.ctx.currentTime;
      if (this.pickupMode === 'neck') {
        this.leftChannel.midHump.frequency.setTargetAtTime(520, now, 0.04);
        this.rightChannel.midHump.frequency.setTargetAtTime(580, now, 0.04);
      } else if (this.pickupMode === 'middle') {
        this.leftChannel.midHump.frequency.setTargetAtTime(720, now, 0.04);
        this.rightChannel.midHump.frequency.setTargetAtTime(810, now, 0.04);
      } else {
        this.leftChannel.midHump.frequency.setTargetAtTime(920, now, 0.04);
        this.rightChannel.midHump.frequency.setTargetAtTime(1080, now, 0.04);
      }
    }

    syncDelayToBpm(bpm) {
      const dottedSec = (60 / Math.max(60, bpm)) * 0.75;
      const now = this.ctx.currentTime;
      this.delayNodeL.delayTime.setTargetAtTime(dottedSec, now, 0.05);
      this.delayNodeR.delayTime.setTargetAtTime(dottedSec, now, 0.05);
    }

    setSpatialEnabled(enabled) {
      const now = this.ctx.currentTime;
      this.chorusWetGain.gain.setTargetAtTime(enabled ? 0.12 : 0, now, 0.04);
      this.pingPongSend.gain.setTargetAtTime(enabled ? 0.14 : 0, now, 0.04);
    }
  }

  /**
   * Módulo 3: Asignador Polifónico de Cuerdas de Guitarra Eléctrica (24 Voces)
   * Implementa física de cuerda de acero, Palm-Mute ("Chug"), Pitch-Bloom de púa,
   * Legato Hammer-On/Pull-Off, Vibrato vocal y modo Clean/High-Gain.
   */
  class GuitarVoiceEngine {
    constructor(ctx, rig, pickBuffer) {
      this.ctx = ctx;
      this.rig = rig;
      this.pickBuffer = pickBuffer;
      this.activeVoices = new Set();
      this.palmMute = false;
      this.bendSemitones = 0;

      this.steelWave = this._createSteelHarmonicWave();
    }

    _createSteelHarmonicWave() {
      const count = 32;
      const real = new Float32Array(count);
      const imag = new Float32Array(count);
      real[0] = 0;
      imag[0] = 0;
      for (let n = 1; n < count; n++) {
        const spectralSlope = 1 / Math.pow(n, 0.82);
        const oddEmphasis = (n % 2 === 1) ? 1.15 : 0.92;
        imag[n] = spectralSlope * oddEmphasis;
        real[n] = (n % 4 === 0) ? 0.06 / n : 0;
      }
      return this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    }

    triggerNote(freq, when, options = {}) {
      if (this.activeVoices.size >= 24) {
        const oldest = this.activeVoices.values().next().value;
        if (oldest) {
          try {
            oldest.osc1.stop();
            oldest.osc2.stop();
          } catch (e) {}
          this.activeVoices.delete(oldest);
        }
      }

      const t0 = Math.max(this.ctx.currentTime, when);
      const isClean = Boolean(options.clean);
      const isMuted = !isClean && (
        Boolean(options.palmMute) ||
        this.palmMute ||
        (typeof options.damping === 'number' && options.damping < 0.985)
      );

      const duration = isMuted
        ? (options.duration ?? 0.20)
        : (options.duration ?? (isClean ? 2.8 : 2.1));
      const velocity = Math.max(0.05, Math.min(1.0, options.velocity ?? 0.88));
      const baseFreq = HarmonicTheoryEngine.clampFreq(freq, 42, 1800);
      const ratio = HarmonicTheoryEngine.semitonesToRatio(this.bendSemitones);
      const targetFreq = baseFreq * ratio;
      const startFreq = options.slideFromFreq
        ? HarmonicTheoryEngine.clampFreq(options.slideFromFreq, 42, 1800) * ratio
        : targetFreq;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();

      if (isClean) {
        osc1.type = 'triangle';
        osc2.setPeriodicWave(this.steelWave);
      } else {
        osc1.setPeriodicWave(this.steelWave);
        osc2.type = 'sawtooth';
      }

      if (Math.abs(startFreq - targetFreq) > 0.5) {
        const slideSec = options.slideDuration ?? 0.065;
        osc1.frequency.setValueAtTime(startFreq, t0);
        osc1.frequency.exponentialRampToValueAtTime(targetFreq, t0 + slideSec);
        osc2.frequency.setValueAtTime(startFreq, t0);
        osc2.frequency.exponentialRampToValueAtTime(targetFreq, t0 + slideSec);
      } else {
        osc1.frequency.setValueAtTime(targetFreq, t0);
        osc2.frequency.setValueAtTime(targetFreq, t0);
      }

      // Pitch-Bloom transitorio de púa (tensión momentánea al golpear la cuerda)
      const bloomCents = isClean ? 4 : (velocity * 10);
      osc1.detune.setValueAtTime(-3.8 + bloomCents, t0);
      osc1.detune.exponentialRampToValueAtTime(0.01, t0 + 0.024);
      osc1.detune.setValueAtTime(-3.8, t0 + 0.026);

      osc2.detune.setValueAtTime(3.8 + bloomCents, t0);
      osc2.detune.exponentialRampToValueAtTime(0.01, t0 + 0.024);
      osc2.detune.setValueAtTime(3.8, t0 + 0.026);

      // Vibrato expresivo con retardo natural
      if ((options.vibrato ?? 0) > 0.01) {
        const vibOsc = this.ctx.createOscillator();
        const vibGain = this.ctx.createGain();
        vibOsc.frequency.value = options.vibratoRate ?? 5.6;
        vibGain.gain.setValueAtTime(0, t0);
        vibGain.gain.setValueAtTime(0, t0 + 0.14);
        vibGain.gain.linearRampToValueAtTime(options.vibrato * 46, t0 + 0.34);
        vibOsc.connect(vibGain);
        vibGain.connect(osc1.detune);
        vibGain.connect(osc2.detune);
        vibOsc.start(t0);
        vibOsc.stop(t0 + duration + 0.04);
      }

      // Mezcla de osciladores con balance de pastilla
      const mix1 = this.ctx.createGain();
      const mix2 = this.ctx.createGain();
      mix1.gain.value = isClean ? 0.68 : 0.56;
      mix2.gain.value = isClean ? 0.32 : 0.48;
      osc1.connect(mix1);
      osc2.connect(mix2);

      const stringBus = this.ctx.createGain();
      stringBus.gain.value = 1.0;
      mix1.connect(stringBus);
      mix2.connect(stringBus);

      // Transitorio físico de púa sobre cuerda entorchada
      if (this.pickBuffer && !options.legato) {
        const pickSrc = this.ctx.createBufferSource();
        pickSrc.buffer = this.pickBuffer;
        const pickFilter = this.ctx.createBiquadFilter();
        pickFilter.type = 'bandpass';
        pickFilter.frequency.setValueAtTime(Math.min(4600, targetFreq * 6.5), t0);
        pickFilter.Q.value = 1.7;

        const pickGain = this.ctx.createGain();
        const pickLvl = isClean ? 0.24 : (isMuted ? 0.68 : 0.40);
        pickGain.gain.setValueAtTime(velocity * pickLvl, t0);

        pickSrc.connect(pickFilter);
        pickFilter.connect(pickGain);
        pickGain.connect(stringBus);
        pickSrc.start(t0);
      }

      // Filtro de tono dinámico y amortiguamiento Palm-Mute ("Chug")
      const toneFilter = this.ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      if (isMuted) {
        toneFilter.frequency.setValueAtTime(1220, t0);
        toneFilter.frequency.exponentialRampToValueAtTime(260, t0 + 0.095);
        toneFilter.Q.value = 3.8;
      } else if (isClean) {
        toneFilter.frequency.setValueAtTime(3800, t0);
        toneFilter.frequency.exponentialRampToValueAtTime(1400, t0 + duration * 0.9);
        toneFilter.Q.value = 0.75;
      } else {
        const topFreq = this.rig.pickupMode === 'neck' ? 2600 : 4400;
        toneFilter.frequency.setValueAtTime(topFreq, t0);
        toneFilter.frequency.exponentialRampToValueAtTime(1650, t0 + duration * 0.85);
        toneFilter.Q.value = 0.95;
      }

      // Envolvente de amplitud
      const env = this.ctx.createGain();
      const attackTime = options.legato ? 0.012 : 0.004;
      const peakGain = velocity * (isClean ? 0.42 : 0.40);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peakGain, t0 + attackTime);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      stringBus.connect(toneFilter);
      toneFilter.connect(env);

      if (isClean) {
        env.connect(this.rig.cleanInput);
      } else {
        const pan = options.pan || 0;
        if (pan < -0.15) {
          env.connect(this.rig.inputL);
        } else if (pan > 0.15) {
          env.connect(this.rig.inputR);
        } else {
          env.connect(this.rig.inputCenter);
        }
      }

      osc1.start(t0);
      osc2.start(t0);
      osc1.stop(t0 + duration + 0.02);
      osc2.stop(t0 + duration + 0.02);

      const voiceEntry = { baseFreq, osc1, osc2 };
      this.activeVoices.add(voiceEntry);
      osc1.onended = () => {
        this.activeVoices.delete(voiceEntry);
        try {
          env.disconnect();
          toneFilter.disconnect();
          stringBus.disconnect();
        } catch (e) {}
      };
    }

    setBend(semitones) {
      this.bendSemitones = Math.max(-12, Math.min(4, semitones || 0));
      const now = this.ctx.currentTime;
      const ratio = HarmonicTheoryEngine.semitonesToRatio(this.bendSemitones);
      this.activeVoices.forEach((v) => {
        const f = v.baseFreq * ratio;
        try {
          v.osc1.frequency.setTargetAtTime(f, now, 0.014);
          v.osc2.frequency.setTargetAtTime(f, now, 0.014);
        } catch (e) {}
      });
    }

    triggerWhammyDive(semitones = -7, durationSec = 0.85) {
      const now = this.ctx.currentTime;
      const ratio = HarmonicTheoryEngine.semitonesToRatio(semitones);
      this.activeVoices.forEach((v) => {
        try {
          v.osc1.frequency.exponentialRampToValueAtTime(Math.max(28, v.baseFreq * ratio), now + durationSec);
          v.osc2.frequency.exponentialRampToValueAtTime(Math.max(28, v.baseFreq * ratio), now + durationSec);
        } catch (e) {}
      });
    }
  }

  /**
   * Módulo 4: Bajo Eléctrico Bi-Amped & Orquesta Sinfónica con Formantes Vocales
   */
  class BassAndOrchestraEngine {
    constructor(ctx, bassBus, padBus) {
      this.ctx = ctx;
      this.bassBus = bassBus;
      this.padBus = padBus;
    }

    triggerBass(freq, when, duration, velocity = 0.92, aggressive = true) {
      const t0 = Math.max(this.ctx.currentTime, when);
      const f = HarmonicTheoryEngine.clampFreq(freq, 32, 340);

      // Ruta 1: Sub-grave limpio comprimido
      const oscSub = this.ctx.createOscillator();
      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(f, t0);

      const subLpf = this.ctx.createBiquadFilter();
      subLpf.type = 'lowpass';
      subLpf.frequency.setValueAtTime(175, t0);

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.86;

      // Ruta 2: Canal Grit Ampeg SVT con ataque metálico de púa
      const oscGrit = this.ctx.createOscillator();
      oscGrit.type = 'sawtooth';
      oscGrit.frequency.setValueAtTime(f, t0);

      const gritBp = this.ctx.createBiquadFilter();
      gritBp.type = 'bandpass';
      gritBp.frequency.setValueAtTime(aggressive ? 940 : 620, t0);
      gritBp.Q.value = 1.4;

      const gritShaper = this.ctx.createWaveShaper();
      gritShaper.curve = this._createBassDriveCurve(aggressive ? 2.6 : 1.4);

      const gritGain = this.ctx.createGain();
      gritGain.gain.value = aggressive ? 0.36 : 0.18;

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(velocity * 0.92, t0 + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      oscSub.connect(subLpf);
      subLpf.connect(subGain);
      subGain.connect(env);

      oscGrit.connect(gritBp);
      gritBp.connect(gritShaper);
      gritShaper.connect(gritGain);
      gritGain.connect(env);

      env.connect(this.bassBus);

      oscSub.start(t0);
      oscGrit.start(t0);
      oscSub.stop(t0 + duration + 0.02);
      oscGrit.stop(t0 + duration + 0.02);
    }

    triggerSymphonicPad(freqs, when, duration, level, choirIntensity = 0.6) {
      if (level < 0.01) return;
      const t0 = Math.max(this.ctx.currentTime, when);

      const stringLp = this.ctx.createBiquadFilter();
      stringLp.type = 'lowpass';
      stringLp.frequency.setValueAtTime(1550, t0);

      const formantAh1 = this.ctx.createBiquadFilter();
      formantAh1.type = 'bandpass';
      formantAh1.frequency.setValueAtTime(730, t0);
      formantAh1.Q.value = 2.4;

      const formantAh2 = this.ctx.createBiquadFilter();
      formantAh2.type = 'bandpass';
      formantAh2.frequency.setValueAtTime(1090, t0);
      formantAh2.Q.value = 2.8;

      const choirGain = this.ctx.createGain();
      choirGain.gain.value = choirIntensity * 0.65;

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(level * 0.24, t0 + 0.22);
      env.gain.setValueAtTime(level * 0.24, t0 + Math.max(0.25, duration - 0.30));
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration + 0.16);

      stringLp.connect(env);
      formantAh1.connect(choirGain);
      formantAh2.connect(choirGain);
      choirGain.connect(env);
      env.connect(this.padBus);

      freqs.forEach((f, idx) => {
        const oscA = this.ctx.createOscillator();
        const oscB = this.ctx.createOscillator();
        oscA.type = 'sawtooth';
        oscB.type = 'sawtooth';
        oscA.frequency.setValueAtTime(f, t0);
        oscB.frequency.setValueAtTime(f, t0);
        oscA.detune.setValueAtTime((idx - 1.5) * 9 - 4, t0);
        oscB.detune.setValueAtTime((idx - 1.5) * 9 + 4, t0);

        oscA.connect(stringLp);
        oscB.connect(formantAh1);
        oscB.connect(formantAh2);

        oscA.start(t0);
        oscB.start(t0);
        oscA.stop(t0 + duration + 0.20);
        oscB.stop(t0 + duration + 0.20);
      });
    }

    _createBassDriveCurve(drive) {
      const samples = 8192;
      const curve = new Float32Array(samples);
      const norm = Math.tanh(drive);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * drive) / norm;
      }
      return curve;
    }
  }

  /**
   * Módulo 5: Biblioteca de Composiciones Completas (Casete Lado A, Casete Lado B, Vinilo y 4 Bancos Jam)
   * Lado A ("Nocturno en Fuego", 134 BPM, Re Menor Armónico) y Lado B ("Para Manu, Sin Filtros", 116 BPM, Mi Menor)
   * son dos obras musicales completamente diferentes en tonalidad, ritmo, instrumentación y estructura.
   */
  const CASSETTE_SIDE_A_TRACK = {
    title: 'Para Manu — Nocturno en Fuego (Lado A)',
    bpm: 134,
    totalBars: 16,
    bars: [
      // Compás 1: Intro Atmosférica & Riff de Apertura (Dm)
      {
        chord: 'Dm',
        bassRoot: NOTE_FREQUENCIES.D2,
        pad: [NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.A3, NOTE_FREQUENCIES.D4],
        crash: 'left',
        kicks: [0, 3, 6, 8, 11, 14],
        snares: [4, 12],
        cymbal: 'hatOpen',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.D2, dur: 3, pm: false, pan: -0.68 },
          { step: 0, freq: NOTE_FREQUENCIES.A2, dur: 3, pm: false, pan: 0.68 },
          { step: 3, freq: NOTE_FREQUENCIES.D2, dur: 1, pm: true, pan: -0.60 },
          { step: 6, freq: NOTE_FREQUENCIES.D2, dur: 2, pm: false, pan: 0.68 },
          { step: 8, freq: NOTE_FREQUENCIES.D2, dur: 1, pm: true, pan: -0.60 },
          { step: 11, freq: NOTE_FREQUENCIES.D2, dur: 1, pm: true, pan: 0.60 },
          { step: 14, freq: NOTE_FREQUENCIES.D2, dur: 1, pm: true, pan: -0.60 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.D4, harm: NOTE_FREQUENCIES.F4, dur: 4, vib: 0.16 },
          { step: 4, lead: NOTE_FREQUENCIES.E4, harm: NOTE_FREQUENCIES.G4, dur: 2, vib: 0.10 },
          { step: 6, lead: NOTE_FREQUENCIES.F4, harm: NOTE_FREQUENCIES.A4, dur: 4, vib: 0.18 },
          { step: 10, lead: NOTE_FREQUENCIES.A4, harm: NOTE_FREQUENCIES.Cs5, dur: 3, vib: 0.14 },
          { step: 13, lead: NOTE_FREQUENCIES.Bb4, harm: NOTE_FREQUENCIES.D5, dur: 3, vib: 0.20 }
        ]
      },
      // Compás 2: Progresión Épica (Bb)
      {
        chord: 'Bb',
        bassRoot: NOTE_FREQUENCIES.Bb1,
        pad: [NOTE_FREQUENCIES.Bb2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.Bb3],
        crash: null,
        kicks: [0, 2, 3, 6, 8, 10, 11, 14],
        snares: [4, 12],
        cymbal: 'hatOpen',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.Bb1, dur: 3, pm: false, pan: -0.68 },
          { step: 0, freq: NOTE_FREQUENCIES.F2, dur: 3, pm: false, pan: 0.68 },
          { step: 3, freq: NOTE_FREQUENCIES.Bb1, dur: 1, pm: true, pan: -0.60 },
          { step: 6, freq: NOTE_FREQUENCIES.Bb1, dur: 2, pm: false, pan: 0.68 },
          { step: 10, freq: NOTE_FREQUENCIES.Bb1, dur: 1, pm: true, pan: -0.60 },
          { step: 11, freq: NOTE_FREQUENCIES.Bb1, dur: 1, pm: true, pan: 0.60 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.A4, harm: NOTE_FREQUENCIES.Cs5, dur: 4, vib: 0.20 },
          { step: 4, lead: NOTE_FREQUENCIES.G4, harm: NOTE_FREQUENCIES.Bb4, dur: 2, vib: 0.10 },
          { step: 6, lead: NOTE_FREQUENCIES.F4, harm: NOTE_FREQUENCIES.A4, dur: 4, vib: 0.18 },
          { step: 10, lead: NOTE_FREQUENCIES.E4, harm: NOTE_FREQUENCIES.G4, dur: 3, vib: 0.12 },
          { step: 13, lead: NOTE_FREQUENCIES.D4, harm: NOTE_FREQUENCIES.F4, dur: 3, vib: 0.18 }
        ]
      },
      // Compás 3: Tensión Menor Armónica (Gm)
      {
        chord: 'Gm',
        bassRoot: NOTE_FREQUENCIES.G2,
        pad: [NOTE_FREQUENCIES.G2, NOTE_FREQUENCIES.Bb2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.G3],
        crash: 'right',
        kicks: [0, 3, 6, 8, 10, 11, 14, 15],
        snares: [4, 12],
        cymbal: 'hatOpen',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.G2, dur: 3, pm: false, pan: -0.68 },
          { step: 0, freq: NOTE_FREQUENCIES.D3, dur: 3, pm: false, pan: 0.68 },
          { step: 3, freq: NOTE_FREQUENCIES.G2, dur: 1, pm: true, pan: -0.60 },
          { step: 6, freq: NOTE_FREQUENCIES.G2, dur: 2, pm: false, pan: 0.68 },
          { step: 10, freq: NOTE_FREQUENCIES.G2, dur: 1, pm: true, pan: -0.60 },
          { step: 14, freq: NOTE_FREQUENCIES.G2, dur: 1, pm: true, pan: 0.60 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.G4, harm: NOTE_FREQUENCIES.Bb4, dur: 3, vib: 0.14 },
          { step: 3, lead: NOTE_FREQUENCIES.A4, harm: NOTE_FREQUENCIES.Cs5, dur: 3, vib: 0.14 },
          { step: 6, lead: NOTE_FREQUENCIES.Bb4, harm: NOTE_FREQUENCIES.D5, dur: 4, vib: 0.22 },
          { step: 10, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.F5, dur: 3, vib: 0.18 },
          { step: 13, lead: NOTE_FREQUENCIES.Cs5, harm: NOTE_FREQUENCIES.E5, dur: 3, vib: 0.24 }
        ]
      },
      // Compás 4: Dominante Frigia + Redoble de Toms (A7)
      {
        chord: 'A7',
        bassRoot: NOTE_FREQUENCIES.A1,
        pad: [NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.Cs3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.A3],
        crash: null,
        kicks: [0, 2, 4, 6, 8, 10],
        snares: [4],
        fill: true,
        cymbal: 'hatOpen',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.A1, dur: 4, pm: false, pan: -0.70 },
          { step: 0, freq: NOTE_FREQUENCIES.E2, dur: 4, pm: false, pan: 0.70 },
          { step: 4, freq: NOTE_FREQUENCIES.A1, dur: 2, pm: true, pan: -0.60 },
          { step: 6, freq: NOTE_FREQUENCIES.Bb1, dur: 2, pm: false, pan: 0.68 },
          { step: 8, freq: NOTE_FREQUENCIES.Cs2, dur: 4, pm: false, pan: -0.70 },
          { step: 8, freq: NOTE_FREQUENCIES.A2, dur: 4, pm: false, pan: 0.70 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.A4, harm: NOTE_FREQUENCIES.Cs5, dur: 2, vib: 0.10 },
          { step: 2, lead: NOTE_FREQUENCIES.Bb4, harm: NOTE_FREQUENCIES.D5, dur: 2, vib: 0.10 },
          { step: 4, lead: NOTE_FREQUENCIES.Cs5, harm: NOTE_FREQUENCIES.E5, dur: 2, vib: 0.12 },
          { step: 6, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.F5, dur: 2, vib: 0.12 },
          { step: 8, lead: NOTE_FREQUENCIES.E5, harm: NOTE_FREQUENCIES.G5, dur: 4, vib: 0.26 }
        ]
      },
      // Compás 5-8: Estribillo Explosivo con Campana de Ride y Doble Bombo (Dm -> F -> C -> A7)
      {
        chord: 'Dm',
        bassRoot: NOTE_FREQUENCIES.D2,
        pad: [NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.A3, NOTE_FREQUENCIES.D4],
        crash: 'both',
        kicks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        snares: [4, 12],
        cymbal: 'rideBell',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.D2, dur: 6, pm: false, pan: -0.74 },
          { step: 0, freq: NOTE_FREQUENCIES.A2, dur: 6, pm: false, pan: 0.74 },
          { step: 6, freq: NOTE_FREQUENCIES.D2, dur: 1, pm: true, pan: -0.65 },
          { step: 7, freq: NOTE_FREQUENCIES.D2, dur: 1, pm: true, pan: 0.65 },
          { step: 8, freq: NOTE_FREQUENCIES.D2, dur: 6, pm: false, pan: -0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.A2, dur: 6, pm: false, pan: 0.74 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.F5, harm: NOTE_FREQUENCIES.A5, dur: 4, vib: 0.24 },
          { step: 4, lead: NOTE_FREQUENCIES.E5, harm: NOTE_FREQUENCIES.G5, dur: 2, vib: 0.12 },
          { step: 6, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.F5, dur: 2, vib: 0.12 },
          { step: 8, lead: NOTE_FREQUENCIES.A4, harm: NOTE_FREQUENCIES.D5, dur: 6, vib: 0.28 }
        ]
      },
      {
        chord: 'F',
        bassRoot: NOTE_FREQUENCIES.F2,
        pad: [NOTE_FREQUENCIES.F2, NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.C3, NOTE_FREQUENCIES.F3],
        crash: null,
        kicks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        snares: [4, 12],
        cymbal: 'rideBell',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.F2, dur: 6, pm: false, pan: -0.74 },
          { step: 0, freq: NOTE_FREQUENCIES.C3, dur: 6, pm: false, pan: 0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.F2, dur: 6, pm: false, pan: -0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.C3, dur: 6, pm: false, pan: 0.74 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.C5, harm: NOTE_FREQUENCIES.F5, dur: 4, vib: 0.22 },
          { step: 4, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.F5, dur: 2, vib: 0.12 },
          { step: 6, lead: NOTE_FREQUENCIES.E5, harm: NOTE_FREQUENCIES.G5, dur: 2, vib: 0.12 },
          { step: 8, lead: NOTE_FREQUENCIES.F5, harm: NOTE_FREQUENCIES.A5, dur: 6, vib: 0.30 }
        ]
      },
      {
        chord: 'C',
        bassRoot: NOTE_FREQUENCIES.C2,
        pad: [NOTE_FREQUENCIES.C3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.G3, NOTE_FREQUENCIES.C4],
        crash: 'left',
        kicks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        snares: [4, 12],
        cymbal: 'rideBell',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.C2, dur: 6, pm: false, pan: -0.74 },
          { step: 0, freq: NOTE_FREQUENCIES.G2, dur: 6, pm: false, pan: 0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.C2, dur: 6, pm: false, pan: -0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.G2, dur: 6, pm: false, pan: 0.74 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.E5, harm: NOTE_FREQUENCIES.G5, dur: 4, vib: 0.22 },
          { step: 4, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.F5, dur: 2, vib: 0.12 },
          { step: 6, lead: NOTE_FREQUENCIES.C5, harm: NOTE_FREQUENCIES.E5, dur: 2, vib: 0.12 },
          { step: 8, lead: NOTE_FREQUENCIES.G4, harm: NOTE_FREQUENCIES.C5, dur: 6, vib: 0.28 }
        ]
      },
      {
        chord: 'A7',
        bassRoot: NOTE_FREQUENCIES.A1,
        pad: [NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.Cs3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.G3],
        crash: 'right',
        kicks: [0, 2, 4, 6, 8, 10],
        snares: [4],
        fill: true,
        cymbal: 'rideBell',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.A1, dur: 6, pm: false, pan: -0.74 },
          { step: 0, freq: NOTE_FREQUENCIES.E2, dur: 6, pm: false, pan: 0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.A1, dur: 4, pm: false, pan: -0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.Cs3, dur: 4, pm: false, pan: 0.74 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.Cs5, harm: NOTE_FREQUENCIES.E5, dur: 4, vib: 0.24 },
          { step: 4, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.F5, dur: 4, vib: 0.24 },
          { step: 8, lead: NOTE_FREQUENCIES.E5, harm: NOTE_FREQUENCIES.A5, dur: 6, vib: 0.32 }
        ]
      }
    ]
  };

  /**
   * LADO B (PISTA OCULTA) — «Para Manu, Sin Filtros (10 de Diciembre)»
   * Completamente distinta al Lado A:
   * - Tonalidad: Mi Menor / Dórico (E Minor) en afinación estándar (E2 = 82.41 Hz).
   * - Tempo: 114 BPM (Balada épica estilo "Buried Alive / So Far Away / Gunslinger").
   * - Dinámica: Abre íntima con arpegios cristalinos y bends expresivos (compases 1-4)
   *   y explota en un himno rock emocional con guitarras gemelas y batería poderosa (compases 5-8).
   */
  const CASSETTE_SIDE_B_TRACK = {
    title: 'Para Manu, Sin Filtros (Lado B — Pista Oculta)',
    bpm: 114,
    totalBars: 8,
    bars: [
      // Compás 1: Apertura Íntima & Melancólica en Mi Menor (Em9)
      {
        chord: 'Em9',
        bassRoot: NOTE_FREQUENCIES.E1,
        pad: [NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.G3, NOTE_FREQUENCIES.B3, NOTE_FREQUENCIES.Fs4],
        crash: 'left',
        kicks: [0, 7, 8],
        snares: [4, 12],
        cymbal: 'hatClosed',
        cleanArp: [
          { step: 0, freq: NOTE_FREQUENCIES.E3, dur: 4 },
          { step: 2, freq: NOTE_FREQUENCIES.B3, dur: 4 },
          { step: 4, freq: NOTE_FREQUENCIES.Fs4, dur: 4 },
          { step: 6, freq: NOTE_FREQUENCIES.G4, dur: 4 },
          { step: 8, freq: NOTE_FREQUENCIES.B3, dur: 4 },
          { step: 10, freq: NOTE_FREQUENCIES.E4, dur: 4 },
          { step: 12, freq: NOTE_FREQUENCIES.D4, dur: 4 },
          { step: 14, freq: NOTE_FREQUENCIES.B3, dur: 4 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.B4, harm: null, dur: 6, vib: 0.26, slideFrom: NOTE_FREQUENCIES.A4 },
          { step: 6, lead: NOTE_FREQUENCIES.G4, harm: null, dur: 4, vib: 0.16 },
          { step: 10, lead: NOTE_FREQUENCIES.Fs4, harm: null, dur: 6, vib: 0.24 }
        ]
      },
      // Compás 2: Calidez Nostálgica (Cmaj7)
      {
        chord: 'Cmaj7',
        bassRoot: NOTE_FREQUENCIES.C2,
        pad: [NOTE_FREQUENCIES.C3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.G3, NOTE_FREQUENCIES.B3],
        crash: null,
        kicks: [0, 7, 8, 14],
        snares: [4, 12],
        cymbal: 'hatClosed',
        cleanArp: [
          { step: 0, freq: NOTE_FREQUENCIES.C3, dur: 4 },
          { step: 2, freq: NOTE_FREQUENCIES.G3, dur: 4 },
          { step: 4, freq: NOTE_FREQUENCIES.B3, dur: 4 },
          { step: 6, freq: NOTE_FREQUENCIES.E4, dur: 4 },
          { step: 8, freq: NOTE_FREQUENCIES.G3, dur: 4 },
          { step: 10, freq: NOTE_FREQUENCIES.D4, dur: 4 },
          { step: 12, freq: NOTE_FREQUENCIES.C4, dur: 4 },
          { step: 14, freq: NOTE_FREQUENCIES.G3, dur: 4 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.G4, harm: null, dur: 6, vib: 0.24 },
          { step: 6, lead: NOTE_FREQUENCIES.E4, harm: null, dur: 4, vib: 0.14 },
          { step: 10, lead: NOTE_FREQUENCIES.D4, harm: null, dur: 6, vib: 0.22 }
        ]
      },
      // Compás 3: Luminosidad Emocional (G)
      {
        chord: 'G',
        bassRoot: NOTE_FREQUENCIES.G1,
        pad: [NOTE_FREQUENCIES.G2, NOTE_FREQUENCIES.B2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.G3],
        crash: null,
        kicks: [0, 6, 8, 14],
        snares: [4, 12],
        cymbal: 'hatOpen',
        cleanArp: [
          { step: 0, freq: NOTE_FREQUENCIES.G2, dur: 4 },
          { step: 2, freq: NOTE_FREQUENCIES.D3, dur: 4 },
          { step: 4, freq: NOTE_FREQUENCIES.G3, dur: 4 },
          { step: 6, freq: NOTE_FREQUENCIES.B3, dur: 4 },
          { step: 8, freq: NOTE_FREQUENCIES.D4, dur: 4 },
          { step: 10, freq: NOTE_FREQUENCIES.B3, dur: 4 },
          { step: 12, freq: NOTE_FREQUENCIES.G3, dur: 4 },
          { step: 14, freq: NOTE_FREQUENCIES.D3, dur: 4 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.D5, harm: null, dur: 6, vib: 0.28, slideFrom: NOTE_FREQUENCIES.B4 },
          { step: 6, lead: NOTE_FREQUENCIES.B4, harm: null, dur: 4, vib: 0.16 },
          { step: 10, lead: NOTE_FREQUENCIES.A4, harm: null, dur: 6, vib: 0.24 }
        ]
      },
      // Compás 4: Crescendo hacia el Clímax (D/F# + Redoble Emocional)
      {
        chord: 'D/F#',
        bassRoot: NOTE_FREQUENCIES.Fs1,
        pad: [NOTE_FREQUENCIES.Fs2, NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.Fs3],
        crash: null,
        kicks: [0, 4, 8, 10],
        snares: [4],
        fill: true,
        cymbal: 'hatOpen',
        rhythm: [
          { step: 8, freq: NOTE_FREQUENCIES.Fs2, dur: 4, pm: true, pan: -0.65 },
          { step: 10, freq: NOTE_FREQUENCIES.D3, dur: 4, pm: false, pan: 0.65 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.A4, harm: NOTE_FREQUENCIES.D5, dur: 4, vib: 0.20 },
          { step: 4, lead: NOTE_FREQUENCIES.B4, harm: NOTE_FREQUENCIES.E5, dur: 4, vib: 0.22 },
          { step: 8, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.Fs5, dur: 6, vib: 0.30 }
        ]
      },
      // Compás 5: Clímax Stadium Rock (Em — Guitarras Gemelas + Banda Completa)
      {
        chord: 'Em',
        bassRoot: NOTE_FREQUENCIES.E1,
        pad: [NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.G3, NOTE_FREQUENCIES.B3, NOTE_FREQUENCIES.E4],
        crash: 'both',
        kicks: [0, 3, 6, 8, 10, 11, 14],
        snares: [4, 12],
        cymbal: 'rideBow',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.E2, dur: 6, pm: false, pan: -0.74 },
          { step: 0, freq: NOTE_FREQUENCIES.B2, dur: 6, pm: false, pan: 0.74 },
          { step: 6, freq: NOTE_FREQUENCIES.E2, dur: 2, pm: true, pan: -0.65 },
          { step: 8, freq: NOTE_FREQUENCIES.E2, dur: 6, pm: false, pan: -0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.B2, dur: 6, pm: false, pan: 0.74 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.E5, harm: NOTE_FREQUENCIES.G5, dur: 6, vib: 0.28 },
          { step: 6, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.Fs5, dur: 2, vib: 0.14 },
          { step: 8, lead: NOTE_FREQUENCIES.B4, harm: NOTE_FREQUENCIES.E5, dur: 6, vib: 0.30 }
        ]
      },
      // Compás 6: Clímax Parte 2 (C)
      {
        chord: 'C',
        bassRoot: NOTE_FREQUENCIES.C2,
        pad: [NOTE_FREQUENCIES.C3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.G3, NOTE_FREQUENCIES.C4],
        crash: 'left',
        kicks: [0, 3, 6, 8, 10, 11, 14],
        snares: [4, 12],
        cymbal: 'rideBow',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.C2, dur: 6, pm: false, pan: -0.74 },
          { step: 0, freq: NOTE_FREQUENCIES.G2, dur: 6, pm: false, pan: 0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.C2, dur: 6, pm: false, pan: -0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.G2, dur: 6, pm: false, pan: 0.74 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.C5, harm: NOTE_FREQUENCIES.E5, dur: 4, vib: 0.24 },
          { step: 4, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.Fs5, dur: 4, vib: 0.24 },
          { step: 8, lead: NOTE_FREQUENCIES.E5, harm: NOTE_FREQUENCIES.G5, dur: 6, vib: 0.32 }
        ]
      },
      // Compás 7: Clímax Parte 3 (G)
      {
        chord: 'G',
        bassRoot: NOTE_FREQUENCIES.G1,
        pad: [NOTE_FREQUENCIES.G2, NOTE_FREQUENCIES.B2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.G3],
        crash: 'right',
        kicks: [0, 3, 6, 8, 10, 11, 14],
        snares: [4, 12],
        cymbal: 'rideBell',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.G1, dur: 6, pm: false, pan: -0.74 },
          { step: 0, freq: NOTE_FREQUENCIES.D2, dur: 6, pm: false, pan: 0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.G1, dur: 6, pm: false, pan: -0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.D2, dur: 6, pm: false, pan: 0.74 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.G5, harm: NOTE_FREQUENCIES.B5, dur: 6, vib: 0.32 },
          { step: 6, lead: NOTE_FREQUENCIES.Fs5, harm: NOTE_FREQUENCIES.A5, dur: 2, vib: 0.16 },
          { step: 8, lead: NOTE_FREQUENCIES.D5, harm: NOTE_FREQUENCIES.G5, dur: 6, vib: 0.30 }
        ]
      },
      // Compás 8: Resolución Apoteósica (D -> Em)
      {
        chord: 'D',
        bassRoot: NOTE_FREQUENCIES.D2,
        pad: [NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.Fs3, NOTE_FREQUENCIES.A3, NOTE_FREQUENCIES.D4],
        crash: 'both',
        kicks: [0, 2, 4, 6, 8, 10],
        snares: [4],
        fill: true,
        cymbal: 'rideBell',
        rhythm: [
          { step: 0, freq: NOTE_FREQUENCIES.D2, dur: 6, pm: false, pan: -0.74 },
          { step: 0, freq: NOTE_FREQUENCIES.A2, dur: 6, pm: false, pan: 0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.B1, dur: 6, pm: false, pan: -0.74 },
          { step: 8, freq: NOTE_FREQUENCIES.Fs2, dur: 6, pm: false, pan: 0.74 }
        ],
        twinLead: [
          { step: 0, lead: NOTE_FREQUENCIES.Fs5, harm: NOTE_FREQUENCIES.A5, dur: 6, vib: 0.30 },
          { step: 6, lead: NOTE_FREQUENCIES.E5, harm: NOTE_FREQUENCIES.G5, dur: 2, vib: 0.16 },
          { step: 8, lead: NOTE_FREQUENCIES.Fs5, harm: NOTE_FREQUENCIES.B5, dur: 8, vib: 0.36 }
        ]
      }
    ]
  };

  /**
   * Pista Exclusiva del Tocadiscos de Vinilo (33⅓ RPM — Blues-Rock Analógico en La Menor)
   */
  const VINYL_ANALOG_TRACK = {
    title: 'Sesión Analógica 33⅓ RPM (Am)',
    bpm: 96,
    bars: [
      {
        chord: 'Am7',
        bassRoot: NOTE_FREQUENCIES.A1,
        pad: [NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.C3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.G3],
        kicks: [0, 6, 8, 14],
        snares: [4, 12],
        lead: [
          { step: 0, freq: NOTE_FREQUENCIES.A4, dur: 4, vib: 0.24 },
          { step: 4, freq: NOTE_FREQUENCIES.G4, dur: 2, vib: 0.12 },
          { step: 6, freq: NOTE_FREQUENCIES.E4, dur: 4, vib: 0.20 },
          { step: 10, freq: NOTE_FREQUENCIES.D4, dur: 2, vib: 0.12 },
          { step: 12, freq: NOTE_FREQUENCIES.C4, dur: 4, vib: 0.22 }
        ]
      },
      {
        chord: 'Fmaj7',
        bassRoot: NOTE_FREQUENCIES.F1,
        pad: [NOTE_FREQUENCIES.F2, NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.C3, NOTE_FREQUENCIES.E3],
        kicks: [0, 6, 8, 14],
        snares: [4, 12],
        lead: [
          { step: 0, freq: NOTE_FREQUENCIES.E4, dur: 6, vib: 0.26 },
          { step: 6, freq: NOTE_FREQUENCIES.C4, dur: 4, vib: 0.18 },
          { step: 10, freq: NOTE_FREQUENCIES.A3, dur: 6, vib: 0.24 }
        ]
      },
      {
        chord: 'Dm7',
        bassRoot: NOTE_FREQUENCIES.D2,
        pad: [NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.A3, NOTE_FREQUENCIES.C4],
        kicks: [0, 6, 8, 14],
        snares: [4, 12],
        lead: [
          { step: 0, freq: NOTE_FREQUENCIES.D4, dur: 3, vib: 0.18 },
          { step: 3, freq: NOTE_FREQUENCIES.E4, dur: 3, vib: 0.18 },
          { step: 6, freq: NOTE_FREQUENCIES.F4, dur: 4, vib: 0.24 },
          { step: 10, freq: NOTE_FREQUENCIES.A4, dur: 6, vib: 0.28 }
        ]
      },
      {
        chord: 'E7#9',
        bassRoot: NOTE_FREQUENCIES.E1,
        pad: [NOTE_FREQUENCIES.E2, NOTE_FREQUENCIES.Gs2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.G3],
        kicks: [0, 6, 8, 11, 14],
        snares: [4, 12],
        lead: [
          { step: 0, freq: NOTE_FREQUENCIES.Gs4, dur: 4, vib: 0.26 },
          { step: 4, freq: NOTE_FREQUENCIES.B4, dur: 4, vib: 0.26 },
          { step: 8, freq: NOTE_FREQUENCIES.D5, dur: 4, vib: 0.28 },
          { step: 12, freq: NOTE_FREQUENCIES.C5, dur: 4, vib: 0.24 }
        ]
      }
    ]
  };

  const SECTIONS = ['VERSE', 'CHORUS', 'SOLO', 'BREAKDOWN'];

  const GENERATIVE_BANKS = {
    a7x_nightmare: {
      name: 'Nightmare / Hail (Dm)',
      bpm: 132,
      chords: [
        {
          symbol: 'Dm',
          root: NOTE_FREQUENCIES.D2,
          fifth: NOTE_FREQUENCIES.A2,
          octave: NOTE_FREQUENCIES.D3,
          pad: [NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.A3, NOTE_FREQUENCIES.D4],
          lead:    [146.83, 164.81, 174.61, 220.00, 233.08, 220.00, 174.61, 164.81],
          harmony: [174.61, 196.00, 220.00, 277.18, 293.66, 277.18, 220.00, 196.00],
          solo:    [293.66, 329.63, 349.23, 440.00, 466.16, 440.00, 349.23, 329.63, 293.66, 277.18, 293.66, 349.23, 440.00, 554.37, 587.33, 440.00]
        },
        {
          symbol: 'Bb',
          root: NOTE_FREQUENCIES.Bb1,
          fifth: NOTE_FREQUENCIES.F2,
          octave: NOTE_FREQUENCIES.Bb2,
          pad: [NOTE_FREQUENCIES.Bb2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.Bb3],
          lead:    [116.54, 146.83, 174.61, 220.00, 196.00, 174.61, 164.81, 146.83],
          harmony: [146.83, 174.61, 220.00, 277.18, 233.08, 220.00, 196.00, 174.61],
          solo:    [233.08, 293.66, 349.23, 440.00, 392.00, 349.23, 329.63, 293.66, 233.08, 220.00, 233.08, 293.66, 349.23, 440.00, 466.16, 349.23]
        },
        {
          symbol: 'Gm',
          root: NOTE_FREQUENCIES.G2,
          fifth: NOTE_FREQUENCIES.D3,
          octave: NOTE_FREQUENCIES.G3,
          pad: [NOTE_FREQUENCIES.G2, NOTE_FREQUENCIES.Bb2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.G3],
          lead:    [196.00, 220.00, 233.08, 293.66, 277.18, 233.08, 220.00, 196.00],
          harmony: [233.08, 261.63, 293.66, 349.23, 329.63, 293.66, 261.63, 233.08],
          solo:    [392.00, 440.00, 466.16, 587.33, 554.37, 466.16, 440.00, 392.00, 349.23, 329.63, 349.23, 392.00, 466.16, 554.37, 587.33, 466.16]
        },
        {
          symbol: 'A7',
          root: NOTE_FREQUENCIES.A1,
          fifth: NOTE_FREQUENCIES.E2,
          octave: NOTE_FREQUENCIES.A2,
          pad: [NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.Cs3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.A3],
          lead:    [110.00, 138.59, 164.81, 196.00, 220.00, 233.08, 277.18, 293.66],
          harmony: [138.59, 164.81, 220.00, 233.08, 277.18, 293.66, 329.63, 349.23],
          solo:    [220.00, 277.18, 329.63, 392.00, 440.00, 466.16, 554.37, 587.33, 659.25, 587.33, 554.37, 466.16, 440.00, 392.00, 329.63, 277.18]
        }
      ]
    },
    bat_country: {
      name: 'Bat Country Thrash (Dm)',
      bpm: 148,
      chords: [
        {
          symbol: 'Dm',
          root: NOTE_FREQUENCIES.D2,
          fifth: NOTE_FREQUENCIES.A2,
          octave: NOTE_FREQUENCIES.D3,
          pad: [NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.A3, NOTE_FREQUENCIES.D4],
          lead:    [293.66, 277.18, 293.66, 233.08, 220.00, 233.08, 174.61, 164.81],
          harmony: [349.23, 329.63, 349.23, 293.66, 277.18, 293.66, 220.00, 196.00],
          solo:    [587.33, 554.37, 587.33, 466.16, 440.00, 466.16, 349.23, 329.63, 293.66, 329.63, 349.23, 440.00, 466.16, 554.37, 587.33, 698.46]
        },
        {
          symbol: 'C',
          root: NOTE_FREQUENCIES.C2,
          fifth: NOTE_FREQUENCIES.G2,
          octave: NOTE_FREQUENCIES.C3,
          pad: [NOTE_FREQUENCIES.C3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.G3, NOTE_FREQUENCIES.C4],
          lead:    [261.63, 246.94, 261.63, 220.00, 196.00, 220.00, 164.81, 146.83],
          harmony: [329.63, 293.66, 329.63, 261.63, 246.94, 261.63, 196.00, 174.61],
          solo:    [523.25, 493.88, 523.25, 440.00, 392.00, 440.00, 329.63, 293.66, 261.63, 293.66, 329.63, 392.00, 440.00, 493.88, 523.25, 659.25]
        },
        {
          symbol: 'Bb',
          root: NOTE_FREQUENCIES.Bb1,
          fifth: NOTE_FREQUENCIES.F2,
          octave: NOTE_FREQUENCIES.Bb2,
          pad: [NOTE_FREQUENCIES.Bb2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.Bb3],
          lead:    [233.08, 220.00, 233.08, 196.00, 174.61, 196.00, 146.83, 130.81],
          harmony: [293.66, 277.18, 293.66, 233.08, 220.00, 233.08, 174.61, 164.81],
          solo:    [466.16, 440.00, 466.16, 392.00, 349.23, 392.00, 293.66, 261.63, 233.08, 261.63, 293.66, 349.23, 392.00, 440.00, 466.16, 587.33]
        },
        {
          symbol: 'A7',
          root: NOTE_FREQUENCIES.A1,
          fifth: NOTE_FREQUENCIES.E2,
          octave: NOTE_FREQUENCIES.A2,
          pad: [NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.Cs3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.A3],
          lead:    [220.00, 233.08, 277.18, 293.66, 329.63, 349.23, 329.63, 277.18],
          harmony: [277.18, 293.66, 329.63, 349.23, 392.00, 440.00, 392.00, 329.63],
          solo:    [440.00, 466.16, 554.37, 587.33, 659.25, 698.46, 783.99, 880.00, 783.99, 698.46, 659.25, 587.33, 554.37, 466.16, 440.00, 554.37]
        }
      ]
    },
    afterlife_harmony: {
      name: 'Afterlife Symphony (Dm)',
      bpm: 138,
      chords: [
        {
          symbol: 'Dm',
          root: NOTE_FREQUENCIES.D2,
          fifth: NOTE_FREQUENCIES.A2,
          octave: NOTE_FREQUENCIES.D3,
          pad: [NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.A3, NOTE_FREQUENCIES.D4],
          lead:    [146.83, 220.00, 174.61, 233.08, 220.00, 293.66, 277.18, 220.00],
          harmony: [174.61, 277.18, 220.00, 293.66, 277.18, 349.23, 329.63, 277.18],
          solo:    [293.66, 440.00, 349.23, 466.16, 440.00, 587.33, 554.37, 440.00, 349.23, 329.63, 349.23, 440.00, 466.16, 554.37, 587.33, 698.46]
        },
        {
          symbol: 'F',
          root: NOTE_FREQUENCIES.F2,
          fifth: NOTE_FREQUENCIES.C3,
          octave: NOTE_FREQUENCIES.F3,
          pad: [NOTE_FREQUENCIES.F2, NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.C3, NOTE_FREQUENCIES.F3],
          lead:    [174.61, 261.63, 220.00, 293.66, 261.63, 349.23, 329.63, 261.63],
          harmony: [220.00, 329.63, 261.63, 349.23, 329.63, 440.00, 392.00, 329.63],
          solo:    [349.23, 523.25, 440.00, 587.33, 523.25, 698.46, 659.25, 523.25, 440.00, 392.00, 440.00, 523.25, 587.33, 659.25, 698.46, 880.00]
        },
        {
          symbol: 'Gm',
          root: NOTE_FREQUENCIES.G2,
          fifth: NOTE_FREQUENCIES.D3,
          octave: NOTE_FREQUENCIES.G3,
          pad: [NOTE_FREQUENCIES.G2, NOTE_FREQUENCIES.Bb2, NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.G3],
          lead:    [196.00, 293.66, 233.08, 329.63, 293.66, 349.23, 329.63, 293.66],
          harmony: [233.08, 349.23, 293.66, 392.00, 349.23, 440.00, 392.00, 349.23],
          solo:    [392.00, 587.33, 466.16, 659.25, 587.33, 698.46, 659.25, 587.33, 466.16, 440.00, 466.16, 587.33, 659.25, 698.46, 783.99, 698.46]
        },
        {
          symbol: 'A7',
          root: NOTE_FREQUENCIES.A1,
          fifth: NOTE_FREQUENCIES.E2,
          octave: NOTE_FREQUENCIES.A2,
          pad: [NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.Cs3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.A3],
          lead:    [220.00, 277.18, 329.63, 349.23, 329.63, 277.18, 233.08, 220.00],
          harmony: [277.18, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 277.18],
          solo:    [440.00, 554.37, 659.25, 698.46, 783.99, 880.00, 783.99, 698.46, 659.25, 587.33, 554.37, 466.16, 440.00, 392.00, 329.63, 277.18]
        }
      ]
    },
    unholy_confessions: {
      name: 'Unholy Riffage (Dm)',
      bpm: 142,
      chords: [
        {
          symbol: 'Dm5',
          root: NOTE_FREQUENCIES.D2,
          fifth: NOTE_FREQUENCIES.A2,
          octave: NOTE_FREQUENCIES.D3,
          pad: [NOTE_FREQUENCIES.D3, NOTE_FREQUENCIES.A3, NOTE_FREQUENCIES.D4, NOTE_FREQUENCIES.F4],
          lead:    [220.00, 246.94, 261.63, 146.83, 293.66, 261.63, 246.94, 220.00],
          harmony: [261.63, 293.66, 329.63, 174.61, 349.23, 329.63, 293.66, 261.63],
          solo:    [440.00, 493.88, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 440.00, 392.00, 349.23, 329.63, 293.66, 349.23, 440.00, 587.33]
        },
        {
          symbol: 'Bb5',
          root: NOTE_FREQUENCIES.Bb1,
          fifth: NOTE_FREQUENCIES.F2,
          octave: NOTE_FREQUENCIES.Bb2,
          pad: [NOTE_FREQUENCIES.Bb2, NOTE_FREQUENCIES.F3, NOTE_FREQUENCIES.Bb3, NOTE_FREQUENCIES.D4],
          lead:    [174.61, 196.00, 220.00, 116.54, 233.08, 220.00, 196.00, 174.61],
          harmony: [220.00, 233.08, 261.63, 146.83, 293.66, 261.63, 233.08, 220.00],
          solo:    [349.23, 392.00, 440.00, 466.16, 523.25, 466.16, 440.00, 392.00, 349.23, 329.63, 293.66, 261.63, 233.08, 293.66, 349.23, 466.16]
        },
        {
          symbol: 'C5',
          root: NOTE_FREQUENCIES.C2,
          fifth: NOTE_FREQUENCIES.G2,
          octave: NOTE_FREQUENCIES.C3,
          pad: [NOTE_FREQUENCIES.C3, NOTE_FREQUENCIES.G3, NOTE_FREQUENCIES.C4, NOTE_FREQUENCIES.E4],
          lead:    [196.00, 220.00, 246.94, 130.81, 261.63, 246.94, 220.00, 196.00],
          harmony: [246.94, 261.63, 293.66, 164.81, 329.63, 293.66, 261.63, 246.94],
          solo:    [392.00, 440.00, 493.88, 523.25, 587.33, 523.25, 493.88, 440.00, 392.00, 349.23, 329.63, 293.66, 261.63, 329.63, 392.00, 523.25]
        },
        {
          symbol: 'A7#9',
          root: NOTE_FREQUENCIES.A1,
          fifth: NOTE_FREQUENCIES.E2,
          octave: NOTE_FREQUENCIES.A2,
          pad: [NOTE_FREQUENCIES.A2, NOTE_FREQUENCIES.Cs3, NOTE_FREQUENCIES.E3, NOTE_FREQUENCIES.C4],
          lead:    [164.81, 174.61, 220.00, 233.08, 277.18, 293.66, 329.63, 277.18],
          harmony: [220.00, 233.08, 277.18, 293.66, 329.63, 349.23, 392.00, 329.63],
          solo:    [329.63, 349.23, 440.00, 466.16, 554.37, 587.33, 659.25, 698.46, 783.99, 880.00, 783.99, 698.46, 659.25, 587.33, 554.37, 440.00]
        }
      ]
    }
  };

  GENERATIVE_BANKS.neon_rock = GENERATIVE_BANKS.a7x_nightmare;
  GENERATIVE_BANKS.midnight_ballad = GENERATIVE_BANKS.afterlife_harmony;
  GENERATIVE_BANKS.velvet_drive = GENERATIVE_BANKS.bat_country;

  const BANK_KEYS = ['a7x_nightmare', 'bat_country', 'afterlife_harmony', 'unholy_confessions'];

  /**
   * Módulo 6: Motor Principal RockAudioEngine (Controlador Maestro & API Pública)
   */
  class RockAudioEngine {
    constructor() {
      this.ctx = null;
      this.isReady = false;
      this.isMuted = false;

      // Cadena de Mastering
      this.masterBus = null;
      this.masterEqLow = null;
      this.masterEqMid = null;
      this.masterEqHigh = null;
      this.masterCompressor = null;
      this.masterLimiter = null;
      this.sideGainL = null;
      this.sideGainR = null;

      // Sub-buses
      this.musicBus = null;
      this.bassBus = null;
      this.drumBus = null;
      this.padBus = null;
      this.ambientBus = null;
      this.foleyBus = null;
      this.reverbSend = null;

      // Subsistemas
      this.sampleBank = null;
      this.buffers = null;
      this.guitarRig = null;
      this.guitarEngine = null;
      this.bassAndOrch = null;

      // Loops ambientales
      this.rainGainNode = null;
      this.vinylGainNode = null;
      this.vinylSource = null;

      // Estado de consola y transporte
      this.spatialEnabled = true;
      this.wideStereoEnabled = true;
      this.tempoMultiplier = 1.0;

      this.mix = {
        rain: 0,
        bass: 0.90,
        guitar: 0.84,
        secret: 0.28
      };

      // Secuenciador Lookahead (20ms)
      this.bankKey = 'a7x_nightmare';
      this.sectionIdx = 0;
      this.stepInBar = 0;
      this.barInPhrase = 0;
      this.riffNoteIdx = 0;
      this.nextStepTime = 0;
      this.schedulerTimer = null;

      // Walkman Cassette Deck (Acto IV)
      this.tapeMode = 'stop';
      this.tapeSide = 'A';
      this.tapeStep = 0;
      this.nextTapeTime = 0;

      // Vinyl Turntable (Acto II)
      this.vinylPlaying = false;
      this.vinylSpeed = 1.0;
      this.vinylStep = 0;
      this.nextVinylTime = 0;

      // Live Looper de 4 compases
      this.looperMode = 'idle';
      this.looperBarsRecorded = 0;
      this.loopEvents = [];

      // Analizadores FFT
      this.masterAnalyser = null;
      this.musicAnalyser = null;
      this.freqData = null;
      this.musicFreqData = null;
      this.mediaAttached = false;

      this.harmonyInfo = {
        bankName: 'Nightmare / Hail (Dm)',
        chordSymbol: 'Dm',
        bar: 1,
        bpm: 132,
        section: 'VERSE',
        looperMode: 'idle',
        loopEventCount: 0
      };

      if (typeof global.addEventListener === 'function') {
        const unlock = () => {
          this._ensureRunningSync();
          global.removeEventListener('pointerdown', unlock, { capture: true });
          global.removeEventListener('keydown', unlock, { capture: true });
        };
        global.addEventListener('pointerdown', unlock, { capture: true, passive: true });
        global.addEventListener('keydown', unlock, { capture: true, passive: true });
      }
      if (typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {
            if (this.schedulerTimer) {
              global.clearInterval(this.schedulerTimer);
              this.schedulerTimer = null;
            }
          } else if (this.isReady && !this.schedulerTimer) {
            const now = this.ctx ? this.ctx.currentTime : 0;
            this.nextStepTime = now + 0.04;
            this.nextTapeTime = now + 0.04;
            this.nextVinylTime = now + 0.04;
            this.schedulerTimer = global.setInterval(() => this._schedulerTick(), 25);
          }
        });
      }
    }

    /**
     * Inicialización síncrona segura para file:// y políticas de autoplay del navegador
     */
    _ensureRunningSync() {
      if (!this.isReady) {
        this._initSync();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    async init() {
      return this._ensureRunningSync();
    }

    _initSync() {
      if (this.isReady) return this.ctx;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      // 1. Generar muestras de estudio
      this.sampleBank = new StudioSampleBank(this.ctx);
      this.buffers = this.sampleBank.buildAll();

      // 2. Matriz Estéreo Mid/Side + EQ Master + Compresor + Limitador
      const msInput = this.ctx.createGain();
      const msSplitter = this.ctx.createChannelSplitter(2);
      const msMerger = this.ctx.createChannelMerger(2);

      const midSum = this.ctx.createGain();
      midSum.gain.value = 0.5;
      const sideDiff = this.ctx.createGain();
      sideDiff.gain.value = 0.5;
      const sideInvertR = this.ctx.createGain();
      sideInvertR.gain.value = -1.0;

      this.sideGainL = this.ctx.createGain();
      this.sideGainR = this.ctx.createGain();
      this.sideGainL.gain.value = 1.26;
      this.sideGainR.gain.value = -1.26;

      msInput.connect(msSplitter);
      msSplitter.connect(midSum, 0);
      msSplitter.connect(midSum, 1);
      midSum.connect(msMerger, 0, 0);
      midSum.connect(msMerger, 0, 1);

      msSplitter.connect(sideDiff, 0);
      msSplitter.connect(sideInvertR, 1);
      sideInvertR.connect(sideDiff);
      sideDiff.connect(this.sideGainL);
      sideDiff.connect(this.sideGainR);
      this.sideGainL.connect(msMerger, 0, 0);
      this.sideGainR.connect(msMerger, 0, 1);

      this.masterEqLow = this.ctx.createBiquadFilter();
      this.masterEqLow.type = 'lowshelf';
      this.masterEqLow.frequency.value = 85;
      this.masterEqLow.gain.value = 2.0;

      this.masterEqMid = this.ctx.createBiquadFilter();
      this.masterEqMid.type = 'peaking';
      this.masterEqMid.frequency.value = 1200;
      this.masterEqMid.Q.value = 0.9;
      this.masterEqMid.gain.value = 0.6;

      this.masterEqHigh = this.ctx.createBiquadFilter();
      this.masterEqHigh.type = 'highshelf';
      this.masterEqHigh.frequency.value = 8400;
      this.masterEqHigh.gain.value = 1.8;

      this.masterCompressor = this.ctx.createDynamicsCompressor();
      this.masterCompressor.threshold.value = -11;
      this.masterCompressor.knee.value = 10;
      this.masterCompressor.ratio.value = 3.2;
      this.masterCompressor.attack.value = 0.004;
      this.masterCompressor.release.value = 0.12;

      this.masterLimiter = this.ctx.createWaveShaper();
      this.masterLimiter.curve = this._createSoftClipCurve(1.22);
      this.masterLimiter.oversample = '2x';

      this.masterBus = this.ctx.createGain();
      this.masterBus.gain.value = this.isMuted ? 0 : 0.95;

      this.masterAnalyser = this.ctx.createAnalyser();
      this.masterAnalyser.fftSize = 256;
      this.masterAnalyser.smoothingTimeConstant = 0.76;
      this.freqData = new Uint8Array(this.masterAnalyser.frequencyBinCount);

      msMerger.connect(this.masterEqLow);
      this.masterEqLow.connect(this.masterEqMid);
      this.masterEqMid.connect(this.masterEqHigh);
      this.masterEqHigh.connect(this.masterCompressor);
      this.masterCompressor.connect(this.masterLimiter);
      this.masterLimiter.connect(this.masterBus);
      this.masterBus.connect(this.masterAnalyser);
      this.masterAnalyser.connect(this.ctx.destination);

      // 3. Sub-buses por instrumento
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.92;

      this.musicAnalyser = this.ctx.createAnalyser();
      this.musicAnalyser.fftSize = 128;
      this.musicAnalyser.smoothingTimeConstant = 0.74;
      this.musicFreqData = new Uint8Array(this.musicAnalyser.frequencyBinCount);
      this.musicBus.connect(this.musicAnalyser);
      this.musicAnalyser.connect(msInput);

      this.bassBus = this.ctx.createGain();
      this.bassBus.gain.value = 1.24;
      this.bassBus.connect(msInput);

      this.drumBus = this.ctx.createGain();
      this.drumBus.gain.value = 1.50;
      const drumComp = this.ctx.createDynamicsCompressor();
      drumComp.threshold.value = -13;
      drumComp.knee.value = 7;
      drumComp.ratio.value = 5.0;
      drumComp.attack.value = 0.002;
      drumComp.release.value = 0.08;
      this.drumBus.connect(drumComp);
      drumComp.connect(msInput);

      this.padBus = this.ctx.createGain();
      this.padBus.gain.value = 0.82;
      this.padBus.connect(msInput);

      this.ambientBus = this.ctx.createGain();
      this.ambientBus.gain.value = 0.85;
      this.ambientBus.connect(msInput);

      this.foleyBus = this.ctx.createGain();
      this.foleyBus.gain.value = 0.92;
      this.foleyBus.connect(msInput);

      // 4. Reverberaciones de estudio
      const studioHall = this.ctx.createConvolver();
      studioHall.buffer = this._buildRoomImpulse(1.45, 2.9);

      const drumRoom = this.ctx.createConvolver();
      drumRoom.buffer = this._buildRoomImpulse(0.65, 3.6);

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.16;
      this.reverbSend.connect(studioHall);

      const drumRoomSend = this.ctx.createGain();
      drumRoomSend.gain.value = 0.22;
      this.drumBus.connect(drumRoomSend);
      drumRoomSend.connect(drumRoom);
      drumRoom.connect(msInput);

      const padHallSend = this.ctx.createGain();
      padHallSend.gain.value = 0.30;
      this.padBus.connect(padHallSend);
      padHallSend.connect(studioHall);

      studioHall.connect(msInput);

      // 5. Inicializar Rig Dual-Rectifier, Motor de Guitarra y Bajo/Orquesta
      this.guitarRig = new DualRectifierGuitarRig(this.ctx, this.musicBus, this.reverbSend);
      this.guitarEngine = new GuitarVoiceEngine(this.ctx, this.guitarRig, this.buffers.pickTransient);
      this.bassAndOrch = new BassAndOrchestraEngine(this.ctx, this.bassBus, this.padBus);

      // 6. Iniciar loops ambientales
      this._startAmbientLoops();

      // 7. Arrancar reloj lookahead de 20ms
      const now = this.ctx.currentTime;
      this.nextStepTime = now + 0.04;
      this.nextTapeTime = now + 0.04;
      this.nextVinylTime = now + 0.04;
      this.schedulerTimer = global.setInterval(() => this._schedulerTick(), 25);

      this.isReady = true;
      return this.ctx;
    }

    _createSoftClipCurve(amount = 1.22) {
      const samples = 16384;
      const curve = new Float32Array(samples);
      const norm = Math.tanh(amount);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * amount) / norm;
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
          const early = i < rate * 0.035 && i % 410 === 0 ? 0.34 : 0;
          const env = Math.pow(1 - i / len, decay);
          buf[i] = ((Math.random() * 2 - 1) * 0.28 + early) * env;
        }
      }
      return ir;
    }

    _startAmbientLoops() {
      const rainSrc = this.ctx.createBufferSource();
      rainSrc.buffer = this.buffers.rainStereo;
      rainSrc.loop = true;
      this.rainGainNode = this.ctx.createGain();
      this.rainGainNode.gain.value = 0;
      rainSrc.connect(this.rainGainNode);
      this.rainGainNode.connect(this.ambientBus);
      rainSrc.start();

      const vinylSrc = this.ctx.createBufferSource();
      vinylSrc.buffer = this.buffers.vinylStereo;
      vinylSrc.loop = true;
      this.vinylGainNode = this.ctx.createGain();
      this.vinylGainNode.gain.value = 0;
      vinylSrc.connect(this.vinylGainNode);
      this.vinylGainNode.connect(this.ambientBus);
      vinylSrc.start();
      this.vinylSource = vinylSrc;
    }

    _triggerDrum(buffer, when, gainVal = 1.0, pan = 0, jitter = 0.002) {
      if (!this.ctx || !this.drumBus || !buffer || this.isMuted) return;
      const t0 = Math.max(this.ctx.currentTime, HarmonicTheoryEngine.humanizeTiming(when, jitter));
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(HarmonicTheoryEngine.humanizeVelocity(gainVal, 0.04), t0);

      if (Math.abs(pan) > 0.01 && this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.setValueAtTime(pan, t0);
        src.connect(g);
        g.connect(panner);
        panner.connect(this.drumBus);
      } else {
        src.connect(g);
        g.connect(this.drumBus);
      }
      src.start(t0);
    }

    /**
     * Reloj Lookahead Maestro (20ms):
     * Coordina Walkman Cassette (Acto IV), Tocadiscos Vinilo (Acto II) y Banda Jam (Acto III)
     * evitando que dos canciones distintas se solapen al mismo tiempo.
     */
    _schedulerTick() {
      if ((typeof document !== 'undefined' && document.hidden) || !this.ctx || this.ctx.state !== 'running') return;

      const lookahead = 0.12;
      const now = this.ctx.currentTime;
      const isCassetteActive = (this.tapeMode === 'play' || this.tapeMode === 'rew');
      const isVinylActive = (!isCassetteActive && this.vinylPlaying);

      // 1. Walkman Cassette Deck (Prioridad Alta cuando se pulsa Play/Rew en Acto IV)
      if (isCassetteActive) {
        if (this.nextTapeTime < now - 0.2) {
          this.nextTapeTime = now + 0.02;
        }
        const track = this.tapeSide === 'A' ? CASSETTE_SIDE_A_TRACK : CASSETTE_SIDE_B_TRACK;
        const speedMult = this.tapeMode === 'rew' ? 1.55 : 1.0;
        const secPer16th = 60 / (track.bpm * speedMult * 4);

        while (this.nextTapeTime < now + lookahead) {
          this._scheduleCassetteComposedStep(track, this.nextTapeTime, secPer16th);
          this.tapeStep++;
          this.nextTapeTime += secPer16th;
        }
        this.nextStepTime = now + 0.05;
        this.nextVinylTime = now + 0.05;
        return;
      }

      // 2. Tocadiscos de Vinilo 33⅓ RPM (Cuando la aguja está sobre el disco)
      if (isVinylActive) {
        if (this.nextVinylTime < now - 0.2) {
          this.nextVinylTime = now + 0.02;
        }
        const effectiveBpm = VINYL_ANALOG_TRACK.bpm * Math.max(0.4, this.vinylSpeed);
        const secPer16th = 60 / (effectiveBpm * 4);

        while (this.nextVinylTime < now + lookahead) {
          this._scheduleVinylStep(this.nextVinylTime, secPer16th);
          this.vinylStep++;
          this.nextVinylTime += secPer16th;
        }
        this.nextStepTime = now + 0.05;
        return;
      }

      // 3. Banda Generativa Interactiva (Acto I & Acto III)
      const bank = GENERATIVE_BANKS[this.bankKey];
      const effectiveBpm = bank.bpm * this.tempoMultiplier;
      const secPer16th = 60 / (effectiveBpm * 4);

      if (this.nextStepTime < now - 0.2) {
        this.nextStepTime = now + 0.02;
      }

      while (this.nextStepTime < now + lookahead) {
        this._scheduleGenerativeBandStep(this.nextStepTime, secPer16th);
        this.nextStepTime += secPer16th;
      }
    }

    /**
     * Ejecuta compás a compás las composiciones completas de Lado A y Lado B del Casete
     */
    _scheduleCassetteComposedStep(track, when, secPer16th) {
      const barIdx = Math.floor(this.tapeStep / 16) % track.bars.length;
      const step = this.tapeStep % 16;
      const barData = track.bars[barIdx];
      const isRew = this.tapeMode === 'rew';
      const pitchShift = isRew ? 1.38 : 1.0;

      if (step === 0) {
        this.harmonyInfo = {
          bankName: track.title,
          chordSymbol: barData.chord,
          bar: (barIdx % 4) + 1,
          bpm: Math.round(track.bpm * (isRew ? 1.55 : 1.0)),
          section: this.tapeSide === 'A' ? 'SIDE A' : 'SIDE B',
          looperMode: this.looperMode,
          loopEventCount: this.loopEvents.length
        };

        if (barData.pad) {
          const shiftedPad = barData.pad.map((f) => f * pitchShift);
          this.bassAndOrch.triggerSymphonicPad(shiftedPad, when, secPer16th * 16, 0.34, this.tapeSide === 'A' ? 0.7 : 0.4);
        }

        if (barData.crash === 'left') {
          this._triggerDrum(this.buffers.crashDarkLeft, when, 0.88, -0.38, 0);
        } else if (barData.crash === 'right') {
          this._triggerDrum(this.buffers.crashBrightRight, when, 0.88, 0.38, 0);
        } else if (barData.crash === 'both') {
          this._triggerDrum(this.buffers.crashDarkLeft, when, 0.86, -0.38, 0);
          this._triggerDrum(this.buffers.crashBrightRight, when, 0.86, 0.38, 0);
        }
      }

      // Batería dedicada de la pista
      if (barData.kicks && barData.kicks.includes(step)) {
        const kickBuf = this.tapeSide === 'A' ? this.buffers.kickMetalPunch : this.buffers.kickWarmBallad;
        this._triggerDrum(kickBuf, when, 1.05, 0, 0.002);
        this.bassAndOrch.triggerBass(barData.bassRoot * pitchShift, when, secPer16th * 2.2, 0.94, this.tapeSide === 'A');
      }

      if (barData.snares && barData.snares.includes(step)) {
        const snareBuf = this.tapeSide === 'A' ? this.buffers.snareSteelCrack : this.buffers.snareBalladDeep;
        this._triggerDrum(snareBuf, when, 1.06, 0.04, 0.002);
      }

      if (barData.fill && step >= 12) {
        if (step === 12) this._triggerDrum(this.buffers.snareRollHit, when, 0.96, -0.1, 0);
        if (step === 13) this._triggerDrum(this.buffers.tomRackHigh, when, 0.96, -0.45, 0);
        if (step === 14) this._triggerDrum(this.buffers.tomRackMid, when, 0.98, 0.05, 0);
        if (step === 15) this._triggerDrum(this.buffers.tomFloorLow, when, 1.04, 0.48, 0);
      }

      if (step % 2 === 0 && !(barData.fill && step >= 12)) {
        const cymType = barData.cymbal || 'hatClosed';
        const cymBuf = this.buffers[cymType] || this.buffers.hatClosedTight;
        const cymGain = cymType === 'rideBellClear' ? 0.72 : 0.54;
        this._triggerDrum(cymBuf, when, cymGain, 0.26, 0.002);
      }

      // Arpegios limpios cristalinos (usados en la primera mitad íntima del Lado B)
      if (barData.cleanArp) {
        for (let i = 0; i < barData.cleanArp.length; i++) {
          const ev = barData.cleanArp[i];
          if (ev.step === step) {
            this.guitarEngine.triggerNote(ev.freq * pitchShift, when, {
              clean: true,
              velocity: 0.84,
              duration: secPer16th * ev.dur,
              vibrato: 0.14
            });
          }
        }
      }

      // Guitarras Rítmicas Dual-Amp
      if (barData.rhythm) {
        for (let i = 0; i < barData.rhythm.length; i++) {
          const ev = barData.rhythm[i];
          if (ev.step === step) {
            this.guitarEngine.triggerNote(ev.freq * pitchShift, when, {
              velocity: ev.pm ? 0.72 : 0.78,
              duration: secPer16th * ev.dur,
              palmMute: ev.pm,
              pan: ev.pan || 0
            });
          }
        }
      }

      // Guitarras Solistas / Twin-Lead Armonizadas
      if (barData.twinLead) {
        for (let i = 0; i < barData.twinLead.length; i++) {
          const ev = barData.twinLead[i];
          if (ev.step === step) {
            this.guitarEngine.triggerNote(ev.lead * pitchShift, when, {
              velocity: 0.90,
              duration: secPer16th * ev.dur,
              vibrato: ev.vib ?? 0.18,
              slideFromFreq: ev.slideFrom ? ev.slideFrom * pitchShift : null,
              pan: ev.harm ? -0.74 : 0
            });
            if (ev.harm) {
              this.guitarEngine.triggerNote(ev.harm * pitchShift, when, {
                velocity: 0.84,
                duration: secPer16th * ev.dur,
                vibrato: ev.vib ?? 0.18,
                pan: 0.74
              });
            }
          }
        }
      }
    }

    /**
     * Ejecuta la sesión analógica del Tocadiscos de Vinilo (Acto II)
     */
    _scheduleVinylStep(when, secPer16th) {
      const barIdx = Math.floor(this.vinylStep / 16) % VINYL_ANALOG_TRACK.bars.length;
      const step = this.vinylStep % 16;
      const barData = VINYL_ANALOG_TRACK.bars[barIdx];
      const pitchRatio = Math.max(0.5, this.vinylSpeed);

      if (step === 0) {
        this.harmonyInfo = {
          bankName: VINYL_ANALOG_TRACK.title,
          chordSymbol: barData.chord,
          bar: barIdx + 1,
          bpm: Math.round(VINYL_ANALOG_TRACK.bpm * pitchRatio),
          section: 'VINYL 33⅓',
          looperMode: this.looperMode,
          loopEventCount: this.loopEvents.length
        };
        this.bassAndOrch.triggerSymphonicPad(
          barData.pad.map((f) => f * pitchRatio),
          when,
          secPer16th * 16,
          0.32,
          0.3
        );
      }

      if (barData.kicks.includes(step)) {
        this._triggerDrum(this.buffers.kickWarmBallad, when, 0.96, 0, 0.003);
        this.bassAndOrch.triggerBass(barData.bassRoot * pitchRatio, when, secPer16th * 3.0, 0.88, false);
      }
      if (barData.snares.includes(step)) {
        this._triggerDrum(this.buffers.snareBalladDeep, when, 0.94, 0.04, 0.003);
      }
      if (step % 2 === 0) {
        const hat = step % 4 === 2 ? this.buffers.hatClosedLoose : this.buffers.hatClosedTight;
        this._triggerDrum(hat, when, 0.46, 0.24, 0.003);
      }

      for (let i = 0; i < barData.lead.length; i++) {
        const ev = barData.lead[i];
        if (ev.step === step) {
          this.guitarEngine.triggerNote(ev.freq * pitchRatio, when, {
            clean: true,
            velocity: 0.86,
            duration: secPer16th * ev.dur,
            vibrato: ev.vib
          });
        }
      }
    }

    /**
     * Ejecuta el motor generativo de banda completa (Acto I & Acto III)
     */
    _scheduleGenerativeBandStep(when, secPer16th) {
      const bank = GENERATIVE_BANKS[this.bankKey];
      const chord = bank.chords[this.barInPhrase % bank.chords.length];
      const section = SECTIONS[this.sectionIdx];
      const step = this.stepInBar;
      const isTurnaroundBar = (this.barInPhrase % 4) === 3;

      if (step === 0) {
        this.riffNoteIdx = 0;
        this._updateHarmonyInfo();

        if (this.mix.secret > 0.03) {
          this.bassAndOrch.triggerSymphonicPad(chord.pad, when, secPer16th * 16, this.mix.secret, 0.65);
        }

        if (this.mix.bass > 0.1) {
          if (section === 'BREAKDOWN') {
            this._triggerDrum(this.buffers.chinaTrash, when, 0.90 * this.mix.bass, 0.45, 0);
          } else if (this.barInPhrase === 0 || this.barInPhrase === 2 || section === 'CHORUS') {
            const crashBuf = (this.barInPhrase % 2 === 0) ? this.buffers.crashDarkLeft : this.buffers.crashBrightRight;
            const crashPan = (this.barInPhrase % 2 === 0) ? -0.38 : 0.38;
            this._triggerDrum(crashBuf, when, 0.84 * this.mix.bass, crashPan, 0);
          }
        }
      }

      // Live Looper de 4 compases
      if ((this.looperMode === 'playing' || this.looperMode === 'overdub') && this.loopEvents.length > 0) {
        const curBar = this.barInPhrase % 4;
        for (let i = 0; i < this.loopEvents.length; i++) {
          const ev = this.loopEvents[i];
          if (ev.bar === curBar && ev.step === step) {
            this.guitarEngine.triggerNote(ev.freq, when + (ev.delaySec || 0), {
              velocity: ev.velocity * 0.92,
              damping: ev.damping,
              vibrato: 0.14
            });
          }
        }
      }

      // Batería & Bajo (Fader CH 2)
      if (this.mix.bass > 0.04) {
        const rLvl = this.mix.bass;
        const intensity = section === 'VERSE' ? 0.90 : 1.0;

        const bassHit = section === 'BREAKDOWN'
          ? (step === 0 || step === 3 || step === 6 || step === 8 || step === 11 || step === 14)
          : ((step % 2 === 0) || step === 3 || step === 11 || step === 15);

        if (bassHit) {
          const bassNote = (isTurnaroundBar && step >= 12) ? chord.fifth : chord.root;
          this.bassAndOrch.triggerBass(bassNote, when, secPer16th * (section === 'BREAKDOWN' ? 2.4 : 1.85), rLvl * intensity, true);
        }

        if (section === 'BREAKDOWN') {
          if (step === 0 || step === 3 || step === 6 || step === 8 || step === 11 || step === 14) {
            this._triggerDrum(this.buffers.kickSubBreakdown, when, 1.12 * rLvl, 0, 0.002);
          }
        } else {
          const doubleKick =
            (section === 'VERSE' && (step === 0 || step === 2 || step === 3 || step === 6 || step === 8 || step === 10 || step === 11 || step === 14)) ||
            ((section === 'CHORUS' || section === 'SOLO') && (step % 2 === 0 || step === 3 || step === 7 || step === 11 || step === 14 || step === 15));

          if (doubleKick) {
            this._triggerDrum(this.buffers.kickMetalPunch, when, 1.08 * rLvl * intensity, 0, 0.002);
          }
        }

        if (isTurnaroundBar && step >= 12) {
          if (step === 12) this._triggerDrum(this.buffers.snareRollHit, when, 0.96 * rLvl, -0.1, 0);
          if (step === 13) this._triggerDrum(this.buffers.tomRackHigh, when, 0.95 * rLvl, -0.45, 0);
          if (step === 14) this._triggerDrum(this.buffers.tomRackMid, when, 0.98 * rLvl, 0.05, 0);
          if (step === 15) this._triggerDrum(this.buffers.tomFloorLow, when, 1.04 * rLvl, 0.48, 0);
        } else {
          const snareMain = section === 'BREAKDOWN' ? (step === 8) : (step === 4 || step === 12);
          if (snareMain) {
            this._triggerDrum(this.buffers.snareSteelCrack, when, 1.06 * rLvl * intensity, 0.04, 0.002);
          } else if (section === 'VERSE' && (step === 7 || step === 15)) {
            this._triggerDrum(this.buffers.snareGhostRim, when, 0.34 * rLvl, 0.04, 0.003);
          }
        }

        if (section === 'BREAKDOWN') {
          if (step % 4 === 0) {
            this._triggerDrum(this.buffers.chinaTrash, when, 0.72 * rLvl, 0.45, 0.003);
          }
        } else if (step % 2 === 0) {
          if (section === 'CHORUS' || section === 'SOLO') {
            const isBellAccent = (step % 4 === 2);
            const cymbalBuf = isBellAccent ? this.buffers.rideBellClear : this.buffers.rideBowPing;
            const cymbalGain = (isBellAccent ? 0.76 : 0.50) * rLvl;
            this._triggerDrum(cymbalBuf, when, cymbalGain, 0.28, 0.003);
          } else {
            const hatBuf = (step % 4 === 2) ? this.buffers.hatOpenWash : this.buffers.hatClosedTight;
            this._triggerDrum(hatBuf, when, 0.56 * rLvl, 0.24, 0.003);
          }
        }
      }

      // Guitarras Dual-Amp & Twin-Lead Harmony (Fader CH 3)
      if (this.mix.guitar > 0.05) {
        const gLvl = this.mix.guitar;

        if (section === 'BREAKDOWN') {
          if (step === 0 || step === 3 || step === 6 || step === 8 || step === 11 || step === 14) {
            this.guitarEngine.triggerNote(chord.root, when, { velocity: 0.84 * gLvl, duration: secPer16th * 1.6, palmMute: true, pan: -0.72 });
            this.guitarEngine.triggerNote(chord.fifth, when + 0.006, { velocity: 0.80 * gLvl, duration: secPer16th * 1.6, palmMute: true, pan: 0.72 });
          }
        } else if (step === 0 || step === 6 || (section === 'CHORUS' && step === 8)) {
          const pVel = 0.74 * gLvl;
          const pDur = secPer16th * 3.6;
          this.guitarEngine.triggerNote(chord.root, when, { velocity: pVel, duration: pDur, pan: -0.68 });
          this.guitarEngine.triggerNote(chord.fifth, when + 0.007, { velocity: pVel * 0.90, duration: pDur, pan: 0.68 });
        } else if (step === 2 || step === 3 || step === 10 || step === 11 || step === 14 || step === 15) {
          this.guitarEngine.triggerNote(chord.root, when, {
            velocity: 0.70 * gLvl,
            duration: secPer16th * 1.12,
            palmMute: true,
            pan: step % 2 === 0 ? -0.62 : 0.62
          });
        }

        if (section === 'SOLO') {
          const soloNote = chord.solo[step % chord.solo.length];
          this.guitarEngine.triggerNote(soloNote, when, {
            velocity: 0.88 * gLvl,
            duration: secPer16th * 1.45,
            vibrato: (step % 4 === 0) ? 0.28 : 0.08,
            pan: -0.35
          });
          if (step % 2 === 0) {
            const harmNote = chord.harmony[(step / 2) % chord.harmony.length] * 2;
            this.guitarEngine.triggerNote(harmNote, when, {
              velocity: 0.74 * gLvl,
              duration: secPer16th * 2.1,
              vibrato: 0.22,
              pan: 0.72
            });
          }
        } else {
          const playTwinLead =
            (section === 'VERSE' && (step === 4 || step === 8 || step === 12 || step === 14)) ||
            (section === 'CHORUS' && (step % 2 === 0));

          if (playTwinLead) {
            const idx = this.riffNoteIdx % chord.lead.length;
            const fLead = chord.lead[idx];
            const fHarm = chord.harmony[idx];
            this.riffNoteIdx++;

            const leadVel = (0.68 + gLvl * 0.28);
            const noteDur = secPer16th * (section === 'VERSE' ? 2.8 : 2.1);
            const vib = section === 'CHORUS' ? 0.16 : 0.10;

            this.guitarEngine.triggerNote(fLead, when, { velocity: leadVel, duration: noteDur, vibrato: vib, pan: -0.76 });
            this.guitarEngine.triggerNote(fHarm, when, { velocity: leadVel * 0.92, duration: noteDur, vibrato: vib, pan: 0.76 });
          }
        }
      }

      this.stepInBar++;
      if (this.stepInBar >= 16) {
        this.stepInBar = 0;
        this.barInPhrase++;

        if (this.looperMode === 'recording') {
          this.looperBarsRecorded++;
          if (this.looperBarsRecorded >= 4) {
            this.looperMode = this.loopEvents.length > 0 ? 'playing' : 'idle';
            this._updateHarmonyInfo();
          }
        }

        if (this.barInPhrase >= 4) {
          this.barInPhrase = 0;
          this.sectionIdx = (this.sectionIdx + 1) % SECTIONS.length;
        }
      }
    }

    _updateHarmonyInfo() {
      const bank = GENERATIVE_BANKS[this.bankKey];
      const chord = bank.chords[this.barInPhrase % bank.chords.length];
      this.harmonyInfo = {
        bankName: bank.name,
        chordSymbol: chord.symbol,
        bar: (this.barInPhrase % 4) + 1,
        bpm: Math.round(bank.bpm * this.tempoMultiplier),
        section: SECTIONS[this.sectionIdx],
        looperMode: this.looperMode,
        loopEventCount: this.loopEvents.length
      };
    }

    // =========================================================================
    // API PÚBLICA COMPATIBLE CON TODOS LOS ACTOS DE DIA-10.HTML
    // =========================================================================

    setMuted(muted) {
      this._ensureRunningSync();
      this.isMuted = Boolean(muted);
      if (this.masterBus && this.ctx) {
        this.masterBus.gain.setTargetAtTime(this.isMuted ? 0 : 0.95, this.ctx.currentTime, 0.03);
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

    setWideStereo(enabled) {
      this._ensureRunningSync();
      this.wideStereoEnabled = Boolean(enabled);
      if (!this.ctx || !this.sideGainL || !this.sideGainR) return;
      const w = this.wideStereoEnabled ? 1.26 : 1.0;
      const now = this.ctx.currentTime;
      this.sideGainL.gain.setTargetAtTime(w, now, 0.04);
      this.sideGainR.gain.setTargetAtTime(-w, now, 0.04);
    }

    setSpatialEffects(enabled) {
      this._ensureRunningSync();
      this.spatialEnabled = Boolean(enabled);
      if (this.guitarRig) {
        this.guitarRig.setSpatialEnabled(this.spatialEnabled);
      }
    }

    setMasterEq(lowDb = 2.0, midDb = 0.6, highDb = 1.8) {
      this._ensureRunningSync();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.masterEqLow) this.masterEqLow.gain.setTargetAtTime(lowDb, now, 0.04);
      if (this.masterEqMid) this.masterEqMid.gain.setTargetAtTime(midDb, now, 0.04);
      if (this.masterEqHigh) this.masterEqHigh.gain.setTargetAtTime(highDb, now, 0.04);
    }

    setTempoMultiplier(mult = 1.0) {
      this._ensureRunningSync();
      this.tempoMultiplier = Math.max(0.6, Math.min(1.5, mult || 1.0));
      const bank = GENERATIVE_BANKS[this.bankKey];
      if (this.guitarRig) {
        this.guitarRig.syncDelayToBpm(bank.bpm * this.tempoMultiplier);
      }
      this._updateHarmonyInfo();
    }

    async setBodyResonance(mix = 0.14) {
      this._ensureRunningSync();
      this.bodyResonanceMix = mix;
    }

    setPickupMode(mode = 'bridge') {
      this._ensureRunningSync();
      if (this.guitarRig) {
        this.guitarRig.setPickup(mode);
      }
    }

    setDriveAmount(amount = 30) {
      this._ensureRunningSync();
      if (this.guitarRig) {
        this.guitarRig.setDrive(amount);
      }
    }

    async setPalmMute(enabled) {
      this._ensureRunningSync();
      if (this.guitarEngine) {
        this.guitarEngine.palmMute = Boolean(enabled);
      }
    }

    async setStringBend(semitones = 0) {
      this._ensureRunningSync();
      if (this.guitarEngine) {
        this.guitarEngine.setBend(semitones);
      }
    }

    async triggerWhammyDive(semitones = -7, durationSec = 0.85) {
      this._ensureRunningSync();
      if (this.guitarEngine) {
        this.guitarEngine.triggerWhammyDive(semitones, durationSec);
      }
    }

    async triggerPinchHarmonic(freq = 293.66) {
      this._ensureRunningSync();
      if (!this.ctx || this.isMuted || !this.guitarEngine) return;
      this.guitarEngine.triggerNote(freq * 3, this.ctx.currentTime, {
        velocity: 0.96,
        duration: 1.8,
        vibrato: 0.42,
        pan: 0
      });
    }

    async playDrumFill() {
      this._ensureRunningSync();
      if (!this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime;
      const step = 0.095;
      this._triggerDrum(this.buffers.snareRollHit, now, 0.96, -0.1, 0);
      this._triggerDrum(this.buffers.tomRackHigh, now + step, 0.95, -0.45, 0);
      this._triggerDrum(this.buffers.tomRackMid, now + step * 2, 0.98, 0.05, 0);
      this._triggerDrum(this.buffers.tomFloorLow, now + step * 3, 1.04, 0.48, 0);
      this._triggerDrum(this.buffers.crashDarkLeft, now + step * 4, 0.92, -0.35, 0);
      this._triggerDrum(this.buffers.crashBrightRight, now + step * 4, 0.92, 0.35, 0);
    }

    _recordLoopNote(freq, velocity, damping, delaySec = 0) {
      if (this.looperMode !== 'recording' && this.looperMode !== 'overdub') return;
      if (this.loopEvents.length >= 128) return;
      this.loopEvents.push({
        bar: this.barInPhrase % 4,
        step: this.stepInBar,
        delaySec,
        freq,
        velocity,
        damping
      });
      this._updateHarmonyInfo();
    }

    async pluckString(freq = 146.83, options = {}) {
      this._ensureRunningSync();
      if (!this.ctx || this.isMuted || !this.guitarEngine) return;

      const vel = options.velocity ?? 0.94;
      const damp = options.damping ?? (this.guitarEngine.palmMute ? 0.972 : 0.9978);
      this.guitarEngine.triggerNote(freq, this.ctx.currentTime, {
        velocity: vel,
        damping: damp,
        vibrato: options.vibrato ?? 0.14
      });

      if (options.recordable !== false) {
        this._recordLoopNote(freq, vel, damp, 0);
      }
    }

    async strumChord(freqs = [73.42, 110.00, 146.83, 174.61], spacingMs = 30, options = {}) {
      this._ensureRunningSync();
      if (!this.ctx || this.isMuted || !this.guitarEngine) return;

      const now = this.ctx.currentTime;
      const spacingSec = (spacingMs || 30) / 1000;
      const damp = this.guitarEngine.palmMute ? 0.972 : 0.9978;

      for (let i = 0; i < freqs.length; i++) {
        const vel = (options.velocity ?? 0.92) * (1 - i * 0.025);
        const delaySec = i * spacingSec;
        this.guitarEngine.triggerNote(freqs[i], now + delaySec, {
          velocity: vel,
          damping: damp,
          vibrato: 0.08,
          pan: (i % 2 === 0 ? -0.45 : 0.45)
        });
        if (options.recordable !== false) {
          this._recordLoopNote(freqs[i], vel, damp, delaySec);
        }
      }
    }

    async toggleLooperRecord() {
      this._ensureRunningSync();
      if (this.looperMode === 'idle') {
        this.looperBarsRecorded = 0;
        this.looperMode = 'recording';
      } else if (this.looperMode === 'recording') {
        this.looperMode = this.loopEvents.length > 0 ? 'playing' : 'idle';
      } else if (this.looperMode === 'playing') {
        this.looperMode = 'overdub';
      } else if (this.looperMode === 'overdub') {
        this.looperMode = 'playing';
      }
      this._updateHarmonyInfo();
    }

    async clearLooper() {
      this._ensureRunningSync();
      this.loopEvents = [];
      this.looperBarsRecorded = 0;
      this.looperMode = 'idle';
      this._updateHarmonyInfo();
    }

    async cycleArrangementSection() {
      this._ensureRunningSync();
      this.sectionIdx = (this.sectionIdx + 1) % SECTIONS.length;
      this.barInPhrase = 0;
      this.stepInBar = 0;
      if (this.mix.bass > 0.1 && this.ctx) {
        this._triggerDrum(this.buffers.crashDarkLeft, this.ctx.currentTime, 0.86 * this.mix.bass, -0.35, 0);
        this._triggerDrum(this.buffers.crashBrightRight, this.ctx.currentTime, 0.86 * this.mix.bass, 0.35, 0);
      }
      this._updateHarmonyInfo();
    }

    async improviseProgression(bankKey = null) {
      this._ensureRunningSync();
      if (bankKey && GENERATIVE_BANKS[bankKey]) {
        this.bankKey = bankKey;
      } else {
        const nextIdx = (BANK_KEYS.indexOf(this.bankKey) + 1) % BANK_KEYS.length;
        this.bankKey = BANK_KEYS[nextIdx];
      }
      this.barInPhrase = 0;
      this.stepInBar = 0;
      if (this.guitarRig) {
        this.guitarRig.syncDelayToBpm(GENERATIVE_BANKS[this.bankKey].bpm * this.tempoMultiplier);
      }
      this._updateHarmonyInfo();
    }

    async setStudioMix(mix = {}) {
      this._ensureRunningSync();
      if (typeof mix.rain === 'number') {
        this.mix.rain = mix.rain;
        if (this.rainGainNode && this.ctx) {
          this.rainGainNode.gain.setTargetAtTime(mix.rain * 0.65, this.ctx.currentTime, 0.08);
        }
      }
      if (typeof mix.bass === 'number') this.mix.bass = mix.bass;
      if (typeof mix.guitar === 'number') this.mix.guitar = mix.guitar;
      if (typeof mix.secret === 'number') this.mix.secret = mix.secret;
    }

    async setVinylState(state = {}) {
      this._ensureRunningSync();
      if (typeof state.playing === 'boolean') {
        this.vinylPlaying = state.playing;
        if (this.vinylPlaying && this.ctx) {
          this.nextVinylTime = this.ctx.currentTime + 0.02;
        }
      }
      if (typeof state.crackle === 'number' && this.vinylGainNode && this.ctx) {
        this.vinylGainNode.gain.setTargetAtTime(state.crackle * 0.70, this.ctx.currentTime, 0.06);
      }
      if (typeof state.speed === 'number') {
        this.vinylSpeed = Math.max(0.2, state.speed);
        if (this.vinylSource && this.ctx) {
          this.vinylSource.playbackRate.setTargetAtTime(this.vinylSpeed, this.ctx.currentTime, 0.05);
        }
      }
    }

    async setTapeState(state = {}) {
      this._ensureRunningSync();
      if (state.mode) {
        this.tapeMode = state.mode;
        if ((state.mode === 'play' || state.mode === 'rew') && this.ctx) {
          this.nextTapeTime = this.ctx.currentTime + 0.02;
          const track = this.tapeSide === 'A' ? CASSETTE_SIDE_A_TRACK : CASSETTE_SIDE_B_TRACK;
          if (this.guitarRig) {
            this.guitarRig.syncDelayToBpm(track.bpm);
          }
        } else {
          this._updateHarmonyInfo();
        }
      }
      if (state.side) {
        this.tapeSide = state.side;
        this.tapeStep = 0;
        if (this.ctx) {
          this.nextTapeTime = this.ctx.currentTime + 0.02;
        }
        const track = this.tapeSide === 'A' ? CASSETTE_SIDE_A_TRACK : CASSETTE_SIDE_B_TRACK;
        if (this.guitarRig) {
          this.guitarRig.syncDelayToBpm(track.bpm);
        }
      }
    }

    async playFoley(kind = 'switch') {
      this._ensureRunningSync();
      if (!this.ctx || this.isMuted || !this.foleyBus) return;
      const now = this.ctx.currentTime;

      if (kind === 'needle') {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(118, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.14);
        g.gain.setValueAtTime(0.34, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(g);
        g.connect(this.foleyBus);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (kind === 'cassette') {
        [0, 0.045].forEach((offset, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(idx === 0 ? 188 : 124, now + offset);
          osc.frequency.exponentialRampToValueAtTime(50, now + offset + 0.04);
          g.gain.setValueAtTime(0.22, now + offset);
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
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(330, now + 0.06);
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(760, now);
        bp.Q.value = 2.4;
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
        osc.type = 'sine';
        osc.frequency.setValueAtTime(690, now);
        osc.frequency.exponentialRampToValueAtTime(215, now + 0.025);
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
        return { bass: 0, mid: 0, treble: 0, rms: 0, musicRms: 0, harmony: this.harmonyInfo };
      }
      this.masterAnalyser.getByteFrequencyData(this.freqData);
      let b = 0;
      let m = 0;
      let t = 0;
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

      return { bass, mid, treble, rms, musicRms, harmony: this.harmonyInfo };
    }
  }

  global.RockAudioEngine = new RockAudioEngine();
})(window);