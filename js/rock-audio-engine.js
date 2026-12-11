/**
 * RockAudioEngine v11.0 — Studio Master Edition (Full Metal / Avenged Sevenfold Architecture)
 * - Batería acústica/metal de 14 piezas pre-renderizadas en AudioBuffers con humanización y redobles.
 * - Rig Estéreo Dual-Amp High-Gain (Canal L: Mesa/Bogner + V30 IR | Canal R: 5150/JCM + Greenback IR).
 * - Física de cuerda con PeriodicWave calibrada, Pitch-Bloom de púa, Palm-Mute resonante y Twin-Lead Harmony.
 * - Bajo Bi-Amped (Sub limpio <180Hz + Canal Grit de púa saturado) y Orquesta Sinfónica con Formantes.
 * - 100% compatible con todos los controles, looper, vinilo, casete y telemetría de dia-10.html.
 */
(function (global) {
  'use strict';

  const SECTIONS = ['VERSE', 'CHORUS', 'SOLO', 'BREAKDOWN'];

  const HARMONIC_BANKS = {
    a7x_nightmare: {
      name: 'Nightmare / Hail (Dm)',
      bpm: 132,
      style: 'gallop',
      chords: [
        {
          symbol: 'Dm',
          root: 73.42,    // D2 (Drop D)
          fifth: 110.00,  // A2
          octave: 146.83, // D3
          pad: [146.83, 174.61, 220.00, 293.66],
          arp: [146.83, 220.00, 293.66, 349.23, 293.66, 220.00, 174.61, 220.00],
          lead:    [146.83, 164.81, 174.61, 220.00, 233.08, 220.00, 174.61, 164.81],
          harmony: [174.61, 196.00, 220.00, 277.18, 293.66, 277.18, 220.00, 196.00],
          solo:    [293.66, 329.63, 349.23, 440.00, 466.16, 440.00, 349.23, 329.63, 293.66, 277.18, 293.66, 349.23, 440.00, 554.37, 587.33, 440.00]
        },
        {
          symbol: 'Bb',
          root: 58.27,    // Bb1
          fifth: 87.31,   // F2
          octave: 116.54, // Bb2
          pad: [116.54, 146.83, 174.61, 233.08],
          arp: [116.54, 174.61, 233.08, 293.66, 233.08, 174.61, 146.83, 174.61],
          lead:    [116.54, 146.83, 174.61, 220.00, 196.00, 174.61, 164.81, 146.83],
          harmony: [146.83, 174.61, 220.00, 277.18, 233.08, 220.00, 196.00, 174.61],
          solo:    [233.08, 293.66, 349.23, 440.00, 392.00, 349.23, 329.63, 293.66, 233.08, 220.00, 233.08, 293.66, 349.23, 440.00, 466.16, 349.23]
        },
        {
          symbol: 'Gm',
          root: 98.00,    // G2
          fifth: 146.83,  // D3
          octave: 196.00, // G3
          pad: [146.83, 196.00, 233.08, 293.66],
          arp: [196.00, 233.08, 293.66, 392.00, 293.66, 233.08, 196.00, 146.83],
          lead:    [196.00, 220.00, 233.08, 293.66, 277.18, 233.08, 220.00, 196.00],
          harmony: [233.08, 261.63, 293.66, 349.23, 329.63, 293.66, 261.63, 233.08],
          solo:    [392.00, 440.00, 466.16, 587.33, 554.37, 466.16, 440.00, 392.00, 349.23, 329.63, 349.23, 392.00, 466.16, 554.37, 587.33, 466.16]
        },
        {
          symbol: 'A7',
          root: 55.00,    // A1
          fifth: 82.41,   // E2
          octave: 110.00, // A2
          pad: [110.00, 138.59, 164.81, 220.00],
          arp: [110.00, 164.81, 220.00, 277.18, 329.63, 277.18, 220.00, 164.81],
          lead:    [110.00, 138.59, 164.81, 196.00, 220.00, 233.08, 277.18, 293.66],
          harmony: [138.59, 164.81, 220.00, 233.08, 277.18, 293.66, 329.63, 349.23],
          solo:    [220.00, 277.18, 329.63, 392.00, 440.00, 466.16, 554.37, 587.33, 659.25, 587.33, 554.37, 466.16, 440.00, 392.00, 329.63, 277.18]
        }
      ]
    },
    bat_country: {
      name: 'Bat Country Thrash (Dm)',
      bpm: 148,
      style: 'thrash',
      chords: [
        {
          symbol: 'Dm',
          root: 73.42,
          fifth: 110.00,
          octave: 146.83,
          pad: [146.83, 174.61, 220.00, 293.66],
          arp: [293.66, 220.00, 174.61, 220.00, 293.66, 349.23, 293.66, 220.00],
          lead:    [293.66, 277.18, 293.66, 233.08, 220.00, 233.08, 174.61, 164.81],
          harmony: [349.23, 329.63, 349.23, 293.66, 277.18, 293.66, 220.00, 196.00],
          solo:    [587.33, 554.37, 587.33, 466.16, 440.00, 466.16, 349.23, 329.63, 293.66, 329.63, 349.23, 440.00, 466.16, 554.37, 587.33, 698.46]
        },
        {
          symbol: 'C',
          root: 65.41,
          fifth: 98.00,
          octave: 130.81,
          pad: [130.81, 164.81, 196.00, 261.63],
          arp: [261.63, 196.00, 164.81, 196.00, 261.63, 329.63, 261.63, 196.00],
          lead:    [261.63, 246.94, 261.63, 220.00, 196.00, 220.00, 164.81, 146.83],
          harmony: [329.63, 293.66, 329.63, 261.63, 246.94, 261.63, 196.00, 174.61],
          solo:    [523.25, 493.88, 523.25, 440.00, 392.00, 440.00, 329.63, 293.66, 261.63, 293.66, 329.63, 392.00, 440.00, 493.88, 523.25, 659.25]
        },
        {
          symbol: 'Bb',
          root: 58.27,
          fifth: 87.31,
          octave: 116.54,
          pad: [116.54, 146.83, 174.61, 233.08],
          arp: [233.08, 174.61, 146.83, 174.61, 233.08, 293.66, 233.08, 174.61],
          lead:    [233.08, 220.00, 233.08, 196.00, 174.61, 196.00, 146.83, 130.81],
          harmony: [293.66, 277.18, 293.66, 233.08, 220.00, 233.08, 174.61, 164.81],
          solo:    [466.16, 440.00, 466.16, 392.00, 349.23, 392.00, 293.66, 261.63, 233.08, 261.63, 293.66, 349.23, 392.00, 440.00, 466.16, 587.33]
        },
        {
          symbol: 'A7',
          root: 55.00,
          fifth: 82.41,
          octave: 110.00,
          pad: [110.00, 138.59, 164.81, 220.00],
          arp: [220.00, 277.18, 329.63, 440.00, 329.63, 277.18, 220.00, 164.81],
          lead:    [220.00, 233.08, 277.18, 293.66, 329.63, 349.23, 329.63, 277.18],
          harmony: [277.18, 293.66, 329.63, 349.23, 392.00, 440.00, 392.00, 329.63],
          solo:    [440.00, 466.16, 554.37, 587.33, 659.25, 698.46, 783.99, 880.00, 783.99, 698.46, 659.25, 587.33, 554.37, 466.16, 440.00, 554.37]
        }
      ]
    },
    afterlife_harmony: {
      name: 'Afterlife Symphony (Dm)',
      bpm: 138,
      style: 'symphonic',
      chords: [
        {
          symbol: 'Dm',
          root: 73.42,
          fifth: 110.00,
          octave: 146.83,
          pad: [146.83, 174.61, 220.00, 293.66],
          arp: [146.83, 174.61, 220.00, 293.66, 349.23, 293.66, 220.00, 174.61],
          lead:    [146.83, 220.00, 174.61, 233.08, 220.00, 293.66, 277.18, 220.00],
          harmony: [174.61, 277.18, 220.00, 293.66, 277.18, 349.23, 329.63, 277.18],
          solo:    [293.66, 440.00, 349.23, 466.16, 440.00, 587.33, 554.37, 440.00, 349.23, 329.63, 349.23, 440.00, 466.16, 554.37, 587.33, 698.46]
        },
        {
          symbol: 'F',
          root: 87.31,
          fifth: 130.81,
          octave: 174.61,
          pad: [130.81, 174.61, 220.00, 261.63],
          arp: [174.61, 220.00, 261.63, 349.23, 440.00, 349.23, 261.63, 220.00],
          lead:    [174.61, 261.63, 220.00, 293.66, 261.63, 349.23, 329.63, 261.63],
          harmony: [220.00, 329.63, 261.63, 349.23, 329.63, 440.00, 392.00, 329.63],
          solo:    [349.23, 523.25, 440.00, 587.33, 523.25, 698.46, 659.25, 523.25, 440.00, 392.00, 440.00, 523.25, 587.33, 659.25, 698.46, 880.00]
        },
        {
          symbol: 'Gm',
          root: 98.00,
          fifth: 146.83,
          octave: 196.00,
          pad: [146.83, 196.00, 233.08, 293.66],
          arp: [196.00, 233.08, 293.66, 392.00, 466.16, 392.00, 293.66, 233.08],
          lead:    [196.00, 293.66, 233.08, 329.63, 293.66, 349.23, 329.63, 293.66],
          harmony: [233.08, 349.23, 293.66, 392.00, 349.23, 440.00, 392.00, 349.23],
          solo:    [392.00, 587.33, 466.16, 659.25, 587.33, 698.46, 659.25, 587.33, 466.16, 440.00, 466.16, 587.33, 659.25, 698.46, 783.99, 698.46]
        },
        {
          symbol: 'A7',
          root: 55.00,
          fifth: 82.41,
          octave: 110.00,
          pad: [110.00, 138.59, 164.81, 220.00],
          arp: [110.00, 138.59, 164.81, 220.00, 277.18, 329.63, 277.18, 220.00],
          lead:    [220.00, 277.18, 329.63, 349.23, 329.63, 277.18, 233.08, 220.00],
          harmony: [277.18, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 277.18],
          solo:    [440.00, 554.37, 659.25, 698.46, 783.99, 880.00, 783.99, 698.46, 659.25, 587.33, 554.37, 466.16, 440.00, 392.00, 329.63, 277.18]
        }
      ]
    },
    unholy_confessions: {
      name: 'Unholy Riffage (Dm)',
      bpm: 142,
      style: 'metalcore',
      chords: [
        {
          symbol: 'Dm5',
          root: 73.42,
          fifth: 110.00,
          octave: 146.83,
          pad: [146.83, 220.00, 293.66, 349.23],
          arp: [146.83, 220.00, 233.08, 220.00, 146.83, 261.63, 233.08, 220.00],
          // Riff clásico pedal-point Drop D (5-7-8 / 0-0-0 / 10-8-7)
          lead:    [220.00, 246.94, 261.63, 146.83, 293.66, 261.63, 246.94, 220.00],
          harmony: [261.63, 293.66, 329.63, 174.61, 349.23, 329.63, 293.66, 261.63],
          solo:    [440.00, 493.88, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 440.00, 392.00, 349.23, 329.63, 293.66, 349.23, 440.00, 587.33]
        },
        {
          symbol: 'Bb5',
          root: 58.27,
          fifth: 87.31,
          octave: 116.54,
          pad: [116.54, 174.61, 233.08, 293.66],
          arp: [116.54, 174.61, 233.08, 261.63, 233.08, 174.61, 146.83, 174.61],
          lead:    [174.61, 196.00, 220.00, 116.54, 233.08, 220.00, 196.00, 174.61],
          harmony: [220.00, 233.08, 261.63, 146.83, 293.66, 261.63, 233.08, 220.00],
          solo:    [349.23, 392.00, 440.00, 466.16, 523.25, 466.16, 440.00, 392.00, 349.23, 329.63, 293.66, 261.63, 233.08, 293.66, 349.23, 466.16]
        },
        {
          symbol: 'C5',
          root: 65.41,
          fifth: 98.00,
          octave: 130.81,
          pad: [130.81, 196.00, 261.63, 329.63],
          arp: [130.81, 196.00, 261.63, 293.66, 261.63, 196.00, 164.81, 196.00],
          lead:    [196.00, 220.00, 246.94, 130.81, 261.63, 246.94, 220.00, 196.00],
          harmony: [246.94, 261.63, 293.66, 164.81, 329.63, 293.66, 261.63, 246.94],
          solo:    [392.00, 440.00, 493.88, 523.25, 587.33, 523.25, 493.88, 440.00, 392.00, 349.23, 329.63, 293.66, 261.63, 329.63, 392.00, 523.25]
        },
        {
          symbol: 'A7#9',
          root: 55.00,
          fifth: 82.41,
          octave: 110.00,
          pad: [110.00, 138.59, 164.81, 261.63],
          arp: [110.00, 138.59, 164.81, 220.00, 261.63, 277.18, 329.63, 277.18],
          lead:    [164.81, 174.61, 220.00, 233.08, 277.18, 293.66, 329.63, 277.18],
          harmony: [220.00, 233.08, 277.18, 293.66, 329.63, 349.23, 392.00, 329.63],
          solo:    [329.63, 349.23, 440.00, 466.16, 554.37, 587.33, 659.25, 698.46, 783.99, 880.00, 783.99, 698.46, 659.25, 587.33, 554.37, 440.00]
        }
      ]
    }
  };

  // Alias de compatibilidad
  HARMONIC_BANKS.neon_rock = HARMONIC_BANKS.a7x_nightmare;
  HARMONIC_BANKS.midnight_ballad = HARMONIC_BANKS.afterlife_harmony;
  HARMONIC_BANKS.velvet_drive = HARMONIC_BANKS.bat_country;

  const BANK_KEYS = ['a7x_nightmare', 'bat_country', 'afterlife_harmony', 'unholy_confessions'];

  class RockAudioEngine {
    constructor() {
      this.ctx = null;
      this.isReady = false;
      this.initPromise = null;
      this.isMuted = false;

      // Cadena de Mastering & Buses
      this.masterBus = null;
      this.masterEqLow = null;
      this.masterEqMid = null;
      this.masterEqHigh = null;
      this.masterCompressor = null;
      this.masterLimiter = null;
      this.sideGainL = null;
      this.sideGainR = null;

      this.musicBus = null;
      this.bassBus = null;
      this.drumBus = null;
      this.drumRoomBus = null;
      this.padBus = null;
      this.ambientBus = null;
      this.foleyBus = null;

      // Rig Dual-Amp Estéreo (Canal Izquierdo: Mesa/Bogner | Canal Derecho: 5150/JCM)
      this.guitarInputL = null;
      this.guitarInputR = null;
      this.guitarInputCenter = null;
      this.preampL1 = null;
      this.preampL2 = null;
      this.preampR1 = null;
      this.preampR2 = null;
      this.midHumpL = null;
      this.midHumpR = null;
      this.cabConvolverL = null;
      this.cabConvolverR = null;

      // Efectos Espaciales & Modulación
      this.reverbSend = null;
      this.chorusWetGain = null;
      this.pingPongSend = null;
      this.delayNodeL = null;
      this.delayNodeR = null;

      // Onda armónica personalizada de cuerda de acero
      this.steelStringWave = null;

      // Librería de 14 muestras de estudio pre-renderizadas
      this.buffers = {
        kickPunch: null,
        kickSub: null,
        snareCrack: null,
        snareRim: null,
        snareRoll: null,
        tomHigh: null,
        tomMid: null,
        tomFloor: null,
        hatClosed: null,
        hatPedal: null,
        hatOpen: null,
        rideBow: null,
        rideBell: null,
        crashLeft: null,
        crashRight: null,
        chinaCymbal: null,
        pickNoise: null,
        rainLoop: null,
        vinylLoop: null
      };

      // Fuentes ambientales
      this.rainGainNode = null;
      this.vinylGainNode = null;
      this.vinylSource = null;

      // Estado de ejecución
      this.spatialEnabled = true;
      this.wideStereoEnabled = true;
      this.pickupMode = 'bridge';
      this.driveAmount = 30;
      this.palmMute = false;
      this.bendSemitones = 0;
      this.bodyResonanceMix = 0.14;
      this.tempoMultiplier = 1.0;
      this.activeGuitarVoices = new Set();

      // Banda completa activa desde el primer clic
      this.mix = {
        rain: 0,
        bass: 0.92,
        guitar: 0.86,
        secret: 0.30
      };

      // Secuenciador Lookahead (20ms)
      this.bankKey = 'a7x_nightmare';
      this.sectionIdx = 0;
      this.stepInBar = 0;
      this.barInPhrase = 0;
      this.totalBarsPlayed = 0;
      this.riffNoteIdx = 0;
      this.nextStepTime = 0;
      this.schedulerTimer = null;

      // Live Looper de 4 compases
      this.looperMode = 'idle';
      this.looperBarsRecorded = 0;
      this.loopEvents = [];

      // Walkman Casete Full-Band (Acto IV)
      this.tapeMode = 'stop';
      this.tapeSide = 'A';
      this.tapeStep = 0;
      this.nextTapeTime = 0;
      this.vinylPlaying = false;

      // Analizadores FFT en tiempo real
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
          if (!this.isReady) {
            this.init().catch(() => {});
          } else if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
        };
        global.addEventListener('pointerdown', unlock, { capture: true, passive: true });
        global.addEventListener('keydown', unlock, { capture: true, passive: true });
      }
    }

    async _ensureRunning() {
      await this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    async init() {
      if (this.isReady) {
        if (this.ctx && this.ctx.state === 'suspended') {
          await this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      }
      if (this.initPromise) return this.initPromise;

      this.initPromise = (async () => {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;

        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          await this.ctx.resume().catch(() => {});
        }

        // 1. Construir PeriodicWave calibrada de cuerda de acero y muestras de estudio
        this._buildSteelStringWave();
        this._synthesizeStudioBuffers();

        // 2. Matriz Estéreo Mid/Side + EQ Master 3 Bandas + Bus Compressor + Brickwall Limiter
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
        this.sideGainL.gain.value = 1.28;
        this.sideGainR.gain.value = -1.28;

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

        // EQ Master Paramétrico de 3 Bandas
        this.masterEqLow = this.ctx.createBiquadFilter();
        this.masterEqLow.type = 'lowshelf';
        this.masterEqLow.frequency.value = 85;
        this.masterEqLow.gain.value = 2.2;

        this.masterEqMid = this.ctx.createBiquadFilter();
        this.masterEqMid.type = 'peaking';
        this.masterEqMid.frequency.value = 1250;
        this.masterEqMid.Q.value = 0.9;
        this.masterEqMid.gain.value = 0.8;

        this.masterEqHigh = this.ctx.createBiquadFilter();
        this.masterEqHigh.type = 'highshelf';
        this.masterEqHigh.frequency.value = 8200;
        this.masterEqHigh.gain.value = 1.8;

        this.masterCompressor = this.ctx.createDynamicsCompressor();
        this.masterCompressor.threshold.value = -10;
        this.masterCompressor.knee.value = 10;
        this.masterCompressor.ratio.value = 3.4;
        this.masterCompressor.attack.value = 0.004;
        this.masterCompressor.release.value = 0.12;

        this.masterLimiter = this.ctx.createWaveShaper();
        this.masterLimiter.curve = this._createSoftClipCurve(1.25);
        this.masterLimiter.oversample = '2x';

        this.masterBus = this.ctx.createGain();
        this.masterBus.gain.value = this.isMuted ? 0 : 0.96;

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
        this.bassBus.gain.value = 1.28;
        this.bassBus.connect(msInput);

        // Bus de Batería Metal con Compresión Paralela + Sala Overhead dedicada
        this.drumBus = this.ctx.createGain();
        this.drumBus.gain.value = 1.54;

        const drumComp = this.ctx.createDynamicsCompressor();
        drumComp.threshold.value = -13;
        drumComp.knee.value = 7;
        drumComp.ratio.value = 5.2;
        drumComp.attack.value = 0.002;
        drumComp.release.value = 0.08;

        this.drumBus.connect(drumComp);
        drumComp.connect(msInput);

        this.padBus = this.ctx.createGain();
        this.padBus.gain.value = 0.84;
        this.padBus.connect(msInput);

        this.ambientBus = this.ctx.createGain();
        this.ambientBus.gain.value = 0.85;
        this.ambientBus.connect(msInput);

        this.foleyBus = this.ctx.createGain();
        this.foleyBus.gain.value = 0.92;
        this.foleyBus.connect(msInput);

        // 4. Reverberaciones de Estudio (Sala de Batería & Hall de Guitarra/Orquesta)
        const studioHall = this.ctx.createConvolver();
        studioHall.buffer = this._buildRoomImpulse(1.45, 2.9);

        const drumRoom = this.ctx.createConvolver();
        drumRoom.buffer = this._buildRoomImpulse(0.68, 3.6);

        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.16;
        this.reverbSend.connect(studioHall);

        const drumRoomSend = this.ctx.createGain();
        drumRoomSend.gain.value = 0.24;
        this.drumBus.connect(drumRoomSend);
        drumRoomSend.connect(drumRoom);
        drumRoom.connect(msInput);

        const padHallSend = this.ctx.createGain();
        padHallSend.gain.value = 0.32;
        this.padBus.connect(padHallSend);
        padHallSend.connect(studioHall);

        studioHall.connect(msInput);

        // 5. RIG ESTÉREO DUAL-AMP (Izquierda: Mesa/Bogner V30 | Derecha: 5150/JCM Greenback)
        this.guitarInputL = this.ctx.createGain();
        this.guitarInputR = this.ctx.createGain();
        this.guitarInputCenter = this.ctx.createGain();
        this.guitarInputCenter.gain.value = 0.72;
        this.guitarInputCenter.connect(this.guitarInputL);
        this.guitarInputCenter.connect(this.guitarInputR);

        const buildAmpChannel = (side, midFreq, midGain, cabVariant) => {
          const tightHp = this.ctx.createBiquadFilter();
          tightHp.type = 'highpass';
          tightHp.frequency.value = side === 'L' ? 122 : 130;

          const midHump = this.ctx.createBiquadFilter();
          midHump.type = 'peaking';
          midHump.frequency.value = midFreq;
          midHump.Q.value = 1.15;
          midHump.gain.value = midGain;

          const stage1 = this.ctx.createWaveShaper();
          stage1.curve = this._createTubeCurve(this.driveAmount, side === 'L' ? 1.16 : 1.12);
          stage1.oversample = '4x';

          const interLp = this.ctx.createBiquadFilter();
          interLp.type = 'lowpass';
          interLp.frequency.value = side === 'L' ? 4750 : 5100;

          const stage2 = this.ctx.createWaveShaper();
          stage2.curve = this._createTubeCurve(this.driveAmount * 0.74, side === 'L' ? 0.90 : 0.94);
          stage2.oversample = '4x';

          const cabConv = this.ctx.createConvolver();
          cabConv.buffer = this._buildCabinet4x12IR(cabVariant);

          const postCab = this.ctx.createGain();
          postCab.gain.value = 1.48;

          tightHp.connect(midHump);
          midHump.connect(stage1);
          stage1.connect(interLp);
          interLp.connect(stage2);
          stage2.connect(cabConv);
          cabConv.connect(postCab);

          return { input: tightHp, midHump, stage1, stage2, cabConv, output: postCab };
        };

        const rigL = buildAmpChannel('L', 910, 4.6, 'V30');
        const rigR = buildAmpChannel('R', 1060, 4.9, 'GB');

        this.midHumpL = rigL.midHump;
        this.midHumpR = rigR.midHump;
        this.preampL1 = rigL.stage1;
        this.preampL2 = rigL.stage2;
        this.preampR1 = rigR.stage1;
        this.preampR2 = rigR.stage2;
        this.cabConvolverL = rigL.cabConv;
        this.cabConvolverR = rigR.cabConv;

        this.guitarInputL.connect(rigL.input);
        this.guitarInputR.connect(rigR.input);

        const dualCabMerger = this.ctx.createChannelMerger(2);
        rigL.output.connect(dualCabMerger, 0, 0);
        rigR.output.connect(dualCabMerger, 0, 1);

        dualCabMerger.connect(this.musicBus);
        dualCabMerger.connect(this.reverbSend);

        // 5a. Stereo Micro-Pitch Doubler
        const chorusDelayL = this.ctx.createDelay(0.1);
        const chorusDelayR = this.ctx.createDelay(0.1);
        chorusDelayL.delayTime.value = 0.011;
        chorusDelayR.delayTime.value = 0.016;

        const chorusLfo = this.ctx.createOscillator();
        chorusLfo.type = 'sine';
        chorusLfo.frequency.value = 0.34;

        const chorusDepthL = this.ctx.createGain();
        const chorusDepthR = this.ctx.createGain();
        chorusDepthL.gain.value = 0.00055;
        chorusDepthR.gain.value = -0.00055;

        chorusLfo.connect(chorusDepthL);
        chorusLfo.connect(chorusDepthR);
        chorusDepthL.connect(chorusDelayL.delayTime);
        chorusDepthR.connect(chorusDelayR.delayTime);
        chorusLfo.start();

        const chorusMerger = this.ctx.createChannelMerger(2);
        this.chorusWetGain = this.ctx.createGain();
        this.chorusWetGain.gain.value = 0.13;

        rigL.output.connect(chorusDelayL);
        rigR.output.connect(chorusDelayR);
        chorusDelayL.connect(chorusMerger, 0, 0);
        chorusDelayR.connect(chorusMerger, 0, 1);
        chorusMerger.connect(this.chorusWetGain);
        this.chorusWetGain.connect(this.musicBus);

        // 5b. Stereo Ping-Pong Delay sincronizado al BPM
        const dottedEighthSec = (60 / this.harmonyInfo.bpm) * 0.75;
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
        fbFilterL.frequency.value = 2350;
        fbFilterR.frequency.value = 2350;

        const fbGainL = this.ctx.createGain();
        const fbGainR = this.ctx.createGain();
        fbGainL.gain.value = 0.21;
        fbGainR.gain.value = 0.21;

        const ppMerger = this.ctx.createChannelMerger(2);

        dualCabMerger.connect(this.pingPongSend);
        this.pingPongSend.connect(this.delayNodeL);

        this.delayNodeL.connect(fbFilterL);
        fbFilterL.connect(fbGainL);
        fbGainL.connect(this.delayNodeR);

        this.delayNodeR.connect(fbFilterR);
        fbFilterR.connect(fbGainR);
        fbGainR.connect(this.delayNodeL);

        this.delayNodeL.connect(ppMerger, 0, 0);
        this.delayNodeR.connect(ppMerger, 0, 1);
        ppMerger.connect(this.musicBus);

        // 6. Iniciar loops ambientales
        this._startAmbientLoops();

        // 7. Arrancar reloj lookahead de alta precisión (20ms)
        this.nextStepTime = this.ctx.currentTime + 0.04;
        this.nextTapeTime = this.ctx.currentTime + 0.04;
        this.schedulerTimer = global.setInterval(() => this._schedulerTick(), 20);

        this.isReady = true;
        return this.ctx;
      })();

      return this.initPromise;
    }

    /**
     * Crea la PeriodicWave calibrada de cuerda de acero sobre pastilla humbucker
     */
    _buildSteelStringWave() {
      const harmonics = 28;
      const real = new Float32Array(harmonics);
      const imag = new Float32Array(harmonics);
      real[0] = 0;
      imag[0] = 0;
      for (let n = 1; n < harmonics; n++) {
        // Decaimiento armónico natural de cuerda metálica tensa con énfasis en 2º, 3º y 5º armónico
        const rolloff = 1 / Math.pow(n, 0.88);
        const oddBoost = (n % 2 === 1) ? 1.12 : 0.94;
        imag[n] = rolloff * oddBoost;
        real[n] = (n % 3 === 0) ? 0.08 / n : 0;
      }
      this.steelStringWave = this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    }

    /**
     * Genera las 14 muestras acústicas/metal de estudio en AudioBuffers de alta resolución
     */
    _synthesizeStudioBuffers() {
      const fs = this.ctx.sampleRate;

      // 1. KICK PUNCH (Doble-pedal metal: ataque de mazo 2.6kHz + punch 95Hz + sub 43Hz)
      const buildKick = (durSec, subDecay, beaterGain) => {
        const len = Math.floor(fs * durSec);
        const buf = this.ctx.createBuffer(1, len, fs);
        const d = buf.getChannelData(0);
        let phase = 0;
        for (let i = 0; i < len; i++) {
          const t = i / fs;
          const freq = 43 + 175 * Math.exp(-t * 50);
          phase += (2 * Math.PI * freq) / fs;
          const sub = Math.sin(phase) * Math.exp(-t * subDecay);
          const chest = Math.sin(phase * 2.02) * 0.30 * Math.exp(-t * 26);
          const click = Math.sin(2 * Math.PI * 2550 * t) * beaterGain * Math.exp(-t * 240);
          const skin = (Math.random() * 2 - 1) * (beaterGain * 1.1) * Math.exp(-t * 200);
          d[i] = Math.tanh((sub + chest + click + skin) * 1.80) * 0.98;
        }
        return buf;
      };
      this.buffers.kickPunch = buildKick(0.35, 9.8, 0.38);
      this.buffers.kickSub = buildKick(0.54, 6.2, 0.24);

      // 2. SNARE CRACK, RIM/GHOST & ROLL (Casco de acero 14x6.5 + bordona + puerta de sala)
      const buildSnare = (durSec, wireDecay, shellGain, wireGain, gateTail) => {
        const len = Math.floor(fs * durSec);
        const buf = this.ctx.createBuffer(1, len, fs);
        const d = buf.getChannelData(0);
        let p1 = 0, p2 = 0, hp1 = 0, prevN = 0;
        for (let i = 0; i < len; i++) {
          const t = i / fs;
          const f1 = 188 + 80 * Math.exp(-t * 54);
          const f2 = 336 + 115 * Math.exp(-t * 60);
          p1 += (2 * Math.PI * f1) / fs;
          p2 += (2 * Math.PI * f2) / fs;
          const shell = (Math.sin(p1) * 0.70 + Math.sin(p2) * 0.30) * Math.exp(-t * 16.5) * shellGain;

          const n = Math.random() * 2 - 1;
          hp1 = 0.85 * (hp1 + n - prevN);
          prevN = n;
          const gated = t < 0.16 ? 1.0 : Math.exp(-(t - 0.16) * gateTail);
          const wires = hp1 * Math.exp(-t * wireDecay) * gated * wireGain;
          d[i] = Math.tanh((shell + wires) * 1.60) * 0.97;
        }
        return buf;
      };
      this.buffers.snareCrack = buildSnare(0.44, 10.5, 0.96, 1.12, 18);
      this.buffers.snareRim = buildSnare(0.22, 22.0, 0.75, 0.52, 32);
      this.buffers.snareRoll = buildSnare(0.30, 15.0, 0.90, 0.95, 24);

      // 3. TOMS (High, Mid, Floor con caída de tensión de parche)
      const buildTom = (startFreq, endFreq, durSec) => {
        const len = Math.floor(fs * durSec);
        const buf = this.ctx.createBuffer(1, len, fs);
        const d = buf.getChannelData(0);
        let phase = 0;
        for (let i = 0; i < len; i++) {
          const t = i / fs;
          const freq = endFreq + (startFreq - endFreq) * Math.exp(-t * 18);
          phase += (2 * Math.PI * freq) / fs;
          const body = Math.sin(phase) * Math.exp(-t * 7.2);
          const overtone = Math.sin(phase * 1.58) * 0.24 * Math.exp(-t * 15);
          const stick = (Math.random() * 2 - 1) * 0.36 * Math.exp(-t * 180);
          d[i] = Math.tanh((body + overtone + stick) * 1.55) * 0.95;
        }
        return buf;
      };
      this.buffers.tomHigh = buildTom(235, 148, 0.42);
      this.buffers.tomMid = buildTom(178, 108, 0.48);
      this.buffers.tomFloor = buildTom(124, 68, 0.58);

      // 4. HI-HATS (Closed, Pedal, Open) — Síntesis metálica FM de 6 parciales
      const buildHat = (durSec, decayRate, level) => {
        const len = Math.floor(fs * durSec);
        const buf = this.ctx.createBuffer(1, len, fs);
        const d = buf.getChannelData(0);
        const ratios = [296, 442, 588, 824, 1176, 1680];
        let h1 = 0, p1 = 0, h2 = 0, p2 = 0;
        for (let i = 0; i < len; i++) {
          const t = i / fs;
          let metal = 0;
          for (let r = 0; r < ratios.length; r++) {
            metal += ((t * ratios[r]) % 1 < 0.5 ? 1 : -1);
          }
          const raw = (metal / 6) * 0.64 + (Math.random() * 2 - 1) * 0.36;
          h1 = 0.72 * (h1 + raw - p1); p1 = raw;
          h2 = 0.72 * (h2 + h1 - p2); p2 = h1;
          d[i] = h2 * Math.exp(-t * decayRate) * level;
        }
        return buf;
      };
      this.buffers.hatClosed = buildHat(0.10, 54, 0.90);
      this.buffers.hatPedal = buildHat(0.08, 68, 0.72);
      this.buffers.hatOpen = buildHat(0.45, 9.2, 0.92);

      // 5. RIDE BOW & RIDE BELL (Campana penetrante de Avenged Sevenfold)
      const buildRide = (isBell) => {
        const durSec = isBell ? 0.68 : 0.85;
        const len = Math.floor(fs * durSec);
        const buf = this.ctx.createBuffer(1, len, fs);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const t = i / fs;
          const p1 = Math.sin(2 * Math.PI * (isBell ? 587 : 412) * t) * (isBell ? 0.44 : 0.25);
          const p2 = Math.sin(2 * Math.PI * (isBell ? 845 : 635) * t) * (isBell ? 0.38 : 0.22);
          const p3 = Math.sin(2 * Math.PI * (isBell ? 1318 : 980) * t) * 0.28;
          const p4 = Math.sin(2 * Math.PI * (isBell ? 2485 : 1920) * t) * 0.24 * Math.exp(-t * 16);
          const wash = (Math.random() * 2 - 1) * (isBell ? 0.16 : 0.34) * Math.exp(-t * 5.2);
          const tip = (Math.random() * 2 - 1) * 0.30 * Math.exp(-t * 180);
          d[i] = (p1 + p2 + p3 + p4 + wash + tip) * Math.exp(-t * (isBell ? 6.4 : 4.8)) * 0.90;
        }
        return buf;
      };
      this.buffers.rideBell = buildRide(true);
      this.buffers.rideBow = buildRide(false);

      // 6. CRASH LEFT, CRASH RIGHT & CHINA CYMBAL ESTÉREO
      const buildCrash = (durSec, baseShift, trashFactor) => {
        const len = Math.floor(fs * durSec);
        const buf = this.ctx.createBuffer(2, len, fs);
        const ratios = [308 + baseShift, 464 + baseShift, 622, 888, 1285, 1835];
        for (let ch = 0; ch < 2; ch++) {
          const d = buf.getChannelData(ch);
          let h1 = 0, p1 = 0;
          for (let i = 0; i < len; i++) {
            const t = i / fs;
            let metal = 0;
            for (let r = 0; r < ratios.length; r++) {
              const fm = Math.sin(2 * Math.PI * (190 + trashFactor * 65) * t) * (1 + trashFactor);
              metal += Math.sin(2 * Math.PI * (ratios[r] + ch * 13) * t + fm);
            }
            const raw = (metal / 6) * (0.52 + trashFactor * 0.15) + (Math.random() * 2 - 1) * 0.48;
            h1 = 0.78 * (h1 + raw - p1); p1 = raw;
            const attack = Math.min(1, t / 0.005);
            d[i] = h1 * attack * Math.exp(-t * (trashFactor > 0 ? 3.2 : 2.2)) * 0.88;
          }
        }
        return buf;
      };
      this.buffers.crashLeft = buildCrash(1.85, 0, 0);
      this.buffers.crashRight = buildCrash(1.75, 24, 0);
      this.buffers.chinaCymbal = buildCrash(1.25, -18, 0.85);

      // 7. TRANSITORIO DE PÚA (18ms)
      const pickLen = Math.floor(fs * 0.018);
      const pickBuf = this.ctx.createBuffer(1, pickLen, fs);
      const pd = pickBuf.getChannelData(0);
      for (let i = 0; i < pickLen; i++) {
        const env = Math.pow(1 - i / pickLen, 2.1);
        pd[i] = (Math.random() * 2 - 1) * env;
      }
      this.buffers.pickNoise = pickBuf;

      // 8. LLUVIA ESTÉREO
      const rainLen = Math.floor(fs * 4.0);
      const rainBuf = this.ctx.createBuffer(2, rainLen, fs);
      for (let ch = 0; ch < 2; ch++) {
        const rd = rainBuf.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < rainLen; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.0990460;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          rd[i] = (b0 + b1 + b2 + w * 0.1848) * 0.045;
        }
      }
      this.buffers.rainLoop = rainBuf;

      // 9. VINILO ANALÓGICO
      const vinylLen = Math.floor(fs * 4.0);
      const vinylBuf = this.ctx.createBuffer(2, vinylLen, fs);
      for (let ch = 0; ch < 2; ch++) {
        const vd = vinylBuf.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < vinylLen; i++) {
          const dust = Math.random() < 0.0005 ? (Math.random() * 2 - 1) * 0.18 : 0;
          const hiss = (Math.random() * 2 - 1) * 0.008 + dust;
          lp += (hiss - lp) * 0.35;
          vd[i] = lp;
        }
      }
      this.buffers.vinylLoop = vinylBuf;
    }

    /**
     * Construye IR de Gabinete 4x12 (Variante V30 para Canal L y Greenback para Canal R)
     */
    _buildCabinet4x12IR(variant = 'V30') {
      const fs = this.ctx.sampleRate;
      const len = Math.floor(fs * 0.048);
      const ir = this.ctx.createBuffer(1, len, fs);
      const d = ir.getChannelData(0);
      const isV30 = variant === 'V30';

      for (let i = 0; i < len; i++) {
        const t = i / fs;
        const env = Math.exp(-t * 138);
        const cabLow = Math.sin(2 * Math.PI * (isV30 ? 110 : 118) * t) * 0.52;
        const cabWood = Math.sin(2 * Math.PI * (isV30 ? 238 : 265) * t) * 0.30;
        const spkMid = Math.sin(2 * Math.PI * (isV30 ? 1950 : 1720) * t) * 0.45 * Math.exp(-t * 210);
        const spkBite = Math.sin(2 * Math.PI * (isV30 ? 2920 : 2540) * t) * 0.30 * Math.exp(-t * 270);
        const coneAir = (i === 0 ? 0.68 : 0);
        d[i] = (coneAir + (cabLow + cabWood + spkMid + spkBite) * env) * 0.42;
      }
      return ir;
    }

    _createTubeCurve(drive = 30, asymmetry = 1.15) {
      const samples = 44100;
      const curve = new Float32Array(samples);
      const gain = 2.6 + drive * 0.20;
      const norm = Math.tanh(gain);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        const asym = x >= 0 ? x * asymmetry : x * (2 - asymmetry);
        curve[i] = Math.tanh(asym * gain) / norm;
      }
      return curve;
    }

    _createSoftClipCurve(amount = 1.25) {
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
      rainSrc.buffer = this.buffers.rainLoop;
      rainSrc.loop = true;
      this.rainGainNode = this.ctx.createGain();
      this.rainGainNode.gain.value = 0;
      rainSrc.connect(this.rainGainNode);
      this.rainGainNode.connect(this.ambientBus);
      rainSrc.start();

      const vinylSrc = this.ctx.createBufferSource();
      vinylSrc.buffer = this.buffers.vinylLoop;
      vinylSrc.loop = true;
      this.vinylGainNode = this.ctx.createGain();
      this.vinylGainNode.gain.value = 0;
      vinylSrc.connect(this.vinylGainNode);
      this.vinylGainNode.connect(this.ambientBus);
      vinylSrc.start();
      this.vinylSource = vinylSrc;
    }

    _syncSpatialDelayToBpm(bpm) {
      if (!this.ctx || !this.delayNodeL || !this.delayNodeR) return;
      const dottedSec = (60 / bpm) * 0.75;
      const now = this.ctx.currentTime;
      this.delayNodeL.delayTime.setTargetAtTime(dottedSec, now, 0.05);
      this.delayNodeR.delayTime.setTargetAtTime(dottedSec, now, 0.05);
    }

    /**
     * Dispara una voz de Guitarra Eléctrica con física de cuerda de acero,
     * Pitch-Bloom de púa, Palm-Mute resonante y enrutamiento al Rig Dual-Amp L/R
     */
    _triggerGuitarVoice(freq, when, options = {}) {
      if (!this.ctx || !this.guitarInputL || this.isMuted) return;

      if (this.activeGuitarVoices.size >= 18) {
        const oldest = this.activeGuitarVoices.values().next().value;
        if (oldest) {
          try {
            oldest.osc1.stop();
            oldest.osc2.stop();
          } catch (e) {}
          this.activeGuitarVoices.delete(oldest);
        }
      }

      const t0 = Math.max(this.ctx.currentTime, when);
      const isMuted = Boolean(options.palmMute) || this.palmMute || (typeof options.damping === 'number' && options.damping < 0.985);
      const duration = isMuted ? (options.duration ?? 0.21) : (options.duration ?? 2.3);
      const velocity = Math.max(0.05, Math.min(1.0, options.velocity ?? 0.88));
      const baseFreq = Math.max(45, Math.min(1600, freq));
      const bentFreq = baseFreq * Math.pow(2, this.bendSemitones / 12);

      // 1. Osciladores con PeriodicWave de cuerda de acero + Pitch-Bloom de púa (+11 cents -> 0 cents en 28ms)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      if (this.steelStringWave) {
        osc1.setPeriodicWave(this.steelStringWave);
      } else {
        osc1.type = 'sawtooth';
      }
      osc2.type = this.pickupMode === 'neck' ? 'triangle' : 'sawtooth';

      osc1.frequency.setValueAtTime(bentFreq, t0);
      osc2.frequency.setValueAtTime(bentFreq, t0);

      const attackBloomCents = velocity * 11;
      osc1.detune.setValueAtTime(-4.2 + attackBloomCents, t0);
      osc1.detune.exponentialRampToValueAtTime(0.01, t0 + 0.028);
      osc1.detune.setValueAtTime(-4.2, t0 + 0.03);

      osc2.detune.setValueAtTime(4.2 + attackBloomCents, t0);
      osc2.detune.exponentialRampToValueAtTime(0.01, t0 + 0.028);
      osc2.detune.setValueAtTime(4.2, t0 + 0.03);

      // Vibrato expresivo con retardo natural (comienza a los 160ms)
      if ((options.vibrato ?? 0) > 0.01) {
        const vibOsc = this.ctx.createOscillator();
        const vibGain = this.ctx.createGain();
        vibOsc.frequency.value = 5.5;
        vibGain.gain.setValueAtTime(0, t0);
        vibGain.gain.setValueAtTime(0, t0 + 0.15);
        vibGain.gain.linearRampToValueAtTime((options.vibrato) * 44, t0 + 0.34);
        vibOsc.connect(vibGain);
        vibGain.connect(osc1.detune);
        vibGain.connect(osc2.detune);
        vibOsc.start(t0);
        vibOsc.stop(t0 + duration + 0.04);
      }

      // 2. Filtro Peine de Posición de Pastilla
      const sumOsc = this.ctx.createGain();
      sumOsc.gain.value = 0.54;
      osc1.connect(sumOsc);
      osc2.connect(sumOsc);

      const combDelay = this.ctx.createDelay(0.05);
      const pickupRatio = this.pickupMode === 'neck' ? 3.5 : (this.pickupMode === 'middle' ? 4.4 : 5.6);
      combDelay.delayTime.setValueAtTime(Math.min(0.04, 1 / (bentFreq * pickupRatio)), t0);

      const combInv = this.ctx.createGain();
      combInv.gain.value = -0.44;

      const combOut = this.ctx.createGain();
      combOut.gain.value = 1.0;

      sumOsc.connect(combOut);
      sumOsc.connect(combDelay);
      combDelay.connect(combInv);
      combInv.connect(combOut);

      // 3. Transitorio de púa metálica
      const pickSrc = this.ctx.createBufferSource();
      pickSrc.buffer = this.buffers.pickNoise;
      const pickBp = this.ctx.createBiquadFilter();
      pickBp.type = 'bandpass';
      pickBp.frequency.setValueAtTime(Math.min(4500, bentFreq * 6.4), t0);
      pickBp.Q.value = 1.6;
      const pickGain = this.ctx.createGain();
      pickGain.gain.setValueAtTime(velocity * (isMuted ? 0.65 : 0.38), t0);
      pickSrc.connect(pickBp);
      pickBp.connect(pickGain);
      pickGain.connect(combOut);
      pickSrc.start(t0);

      // 4. Filtro Dinámico de Cuerda & Palm-Mute ("Chug" percussivo)
      const toneFilter = this.ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      if (isMuted) {
        toneFilter.frequency.setValueAtTime(1180, t0);
        toneFilter.frequency.exponentialRampToValueAtTime(275, t0 + 0.10);
        toneFilter.Q.value = 3.5;
      } else {
        const brightTop = this.pickupMode === 'neck' ? 2450 : 4200;
        toneFilter.frequency.setValueAtTime(brightTop, t0);
        toneFilter.frequency.exponentialRampToValueAtTime(1580, t0 + duration * 0.85);
        toneFilter.Q.value = 0.92;
      }

      const voiceEnv = this.ctx.createGain();
      voiceEnv.gain.setValueAtTime(0.0001, t0);
      voiceEnv.gain.linearRampToValueAtTime(velocity * 0.44, t0 + 0.005);
      voiceEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      combOut.connect(toneFilter);
      toneFilter.connect(voiceEnv);

      // Enrutar al Rig Dual-Amp Izquierdo o Derecho según el paneo
      const panVal = options.pan || 0;
      if (panVal < -0.15) {
        voiceEnv.connect(this.guitarInputL);
      } else if (panVal > 0.15) {
        voiceEnv.connect(this.guitarInputR);
      } else {
        voiceEnv.connect(this.guitarInputCenter);
      }

      osc1.start(t0);
      osc2.start(t0);
      osc1.stop(t0 + duration + 0.02);
      osc2.stop(t0 + duration + 0.02);

      const voiceRef = { baseFreq, osc1, osc2, combDelay, pickupRatio };
      this.activeGuitarVoices.add(voiceRef);
      osc1.onended = () => {
        this.activeGuitarVoices.delete(voiceRef);
        try {
          voiceEnv.disconnect();
          toneFilter.disconnect();
          combOut.disconnect();
        } catch (e) {}
      };
    }

    /**
     * Dispara un golpe de batería con micro-humanización de tiempo y paneo estéreo
     */
    _triggerDrumSample(buffer, when, gainVal = 1.0, pan = 0, humanizeSec = 0.003) {
      if (!this.ctx || !this.drumBus || !buffer || this.isMuted) return;
      const jitter = humanizeSec > 0 ? (Math.random() - 0.5) * humanizeSec : 0;
      const t0 = Math.max(this.ctx.currentTime, when + jitter);
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gainVal, t0);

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
     * Bajo Eléctrico Bi-Amped (Sub limpio <180Hz + Canal Grit de púa saturado)
     */
    _triggerBassNote(freq, when, duration, velocity = 0.95) {
      if (!this.ctx || !this.bassBus || this.isMuted) return;
      const t0 = Math.max(this.ctx.currentTime, when);
      const f = Math.max(36, Math.min(340, freq));

      // Canal 1: Sub limpio profundo
      const oscSub = this.ctx.createOscillator();
      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(f, t0);

      const subLpf = this.ctx.createBiquadFilter();
      subLpf.type = 'lowpass';
      subLpf.frequency.setValueAtTime(175, t0);

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.84;

      // Canal 2: Grit / Clank de púa saturado
      const oscGrit = this.ctx.createOscillator();
      oscGrit.type = 'sawtooth';
      oscGrit.frequency.setValueAtTime(f, t0);

      const gritBp = this.ctx.createBiquadFilter();
      gritBp.type = 'bandpass';
      gritBp.frequency.setValueAtTime(920, t0);
      gritBp.Q.value = 1.4;

      const gritDrive = this.ctx.createWaveShaper();
      gritDrive.curve = this._createSoftClipCurve(2.4);

      const gritGain = this.ctx.createGain();
      gritGain.gain.value = 0.34;

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(velocity * 0.92, t0 + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      oscSub.connect(subLpf);
      subLpf.connect(subGain);
      subGain.connect(env);

      oscGrit.connect(gritBp);
      gritBp.connect(gritDrive);
      gritDrive.connect(gritGain);
      gritGain.connect(env);

      env.connect(this.bassBus);

      oscSub.start(t0);
      oscGrit.start(t0);
      oscSub.stop(t0 + duration + 0.02);
      oscGrit.stop(t0 + duration + 0.02);
    }

    /**
     * Orquesta Sinfónica & Coro Oscuro con filtros formantes (Canal 4 / Secret)
     */
    _triggerOrchestralEnsemble(freqs, when, duration, level) {
      if (!this.ctx || !this.padBus || this.isMuted || level < 0.01) return;
      const t0 = Math.max(this.ctx.currentTime, when);

      const formant1 = this.ctx.createBiquadFilter();
      formant1.type = 'bandpass';
      formant1.frequency.setValueAtTime(740, t0);
      formant1.Q.value = 2.2;

      const formant2 = this.ctx.createBiquadFilter();
      formant2.type = 'bandpass';
      formant2.frequency.setValueAtTime(1120, t0);
      formant2.Q.value = 2.6;

      const stringLp = this.ctx.createBiquadFilter();
      stringLp.type = 'lowpass';
      stringLp.frequency.setValueAtTime(1450, t0);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(level * 0.22, t0 + 0.20);
      env.gain.setValueAtTime(level * 0.22, t0 + Math.max(0.24, duration - 0.28));
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration + 0.14);

      formant1.connect(env);
      formant2.connect(env);
      stringLp.connect(env);
      env.connect(this.padBus);

      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, t0);
        osc.detune.setValueAtTime((idx - 1.5) * 8.5, t0);
        osc.connect(stringLp);
        osc.connect(formant1);
        osc.connect(formant2);
        osc.start(t0);
        osc.stop(t0 + duration + 0.18);
      });
    }

    /**
     * Reloj Lookahead de 20ms
     */
    _schedulerTick() {
      if (!this.ctx || this.ctx.state !== 'running') return;

      const lookahead = 0.12;
      const bank = HARMONIC_BANKS[this.bankKey];
      const effectiveBpm = bank.bpm * this.tempoMultiplier;
      const secPer16th = 60 / (effectiveBpm * 4);

      if (this.nextStepTime < this.ctx.currentTime - 0.2) {
        this.nextStepTime = this.ctx.currentTime + 0.02;
      }

      while (this.nextStepTime < this.ctx.currentTime + lookahead) {
        this._scheduleComposerStep(this.nextStepTime, secPer16th);
        this.nextStepTime += secPer16th;
      }

      // Secuenciador Full-Band del Walkman Casete (Acto IV)
      if (this.tapeMode === 'play' || this.tapeMode === 'rew') {
        if (this.nextTapeTime < this.ctx.currentTime - 0.2) {
          this.nextTapeTime = this.ctx.currentTime + 0.02;
        }
        const tapeBank = this.tapeSide === 'A' ? HARMONIC_BANKS.a7x_nightmare : HARMONIC_BANKS.bat_country;
        const tape16th = this.tapeMode === 'rew' ? 0.055 : (60 / (tapeBank.bpm * 4));

        while (this.nextTapeTime < this.ctx.currentTime + lookahead) {
          this._scheduleCassetteFullBandStep(this.nextTapeTime, tape16th);
          this.tapeStep++;
          this.nextTapeTime += tape16th;
        }
      }
    }

    /**
     * Reproduce un arreglo completo de banda A7X cuando se activa el Walkman (Acto IV)
     */
    _scheduleCassetteFullBandStep(when, secPer16th) {
      const bank = this.tapeSide === 'A' ? HARMONIC_BANKS.a7x_nightmare : HARMONIC_BANKS.bat_country;
      const barIdx = Math.floor(this.tapeStep / 16) % bank.chords.length;
      const step = this.tapeStep % 16;
      const chord = bank.chords[barIdx];
      const mult = this.tapeMode === 'rew' ? 1.42 : 1.0;

      if (step === 0) {
        this._triggerDrumSample(barIdx % 2 === 0 ? this.buffers.crashLeft : this.buffers.crashRight, when, 0.86, barIdx % 2 === 0 ? -0.35 : 0.35);
        this._triggerOrchestralEnsemble(chord.pad, when, secPer16th * 16, 0.28);
      }

      // Doble bombo + Caja + Campana de Ride
      if (step % 2 === 0 || step === 3 || step === 11 || step === 15) {
        this._triggerDrumSample(this.buffers.kickPunch, when, 1.04, 0);
      }
      if (step === 4 || step === 12) {
        this._triggerDrumSample(this.buffers.snareCrack, when, 1.06, 0.04);
      } else if (barIdx === 3 && step >= 12) {
        const fillBuf = step === 12 ? this.buffers.tomHigh : (step === 13 ? this.buffers.tomMid : (step === 14 ? this.buffers.tomFloor : this.buffers.snareRoll));
        const fillPan = step === 12 ? -0.42 : (step === 13 ? 0.0 : (step === 14 ? 0.45 : 0));
        this._triggerDrumSample(fillBuf, when, 0.94, fillPan);
      }

      if (step % 2 === 0) {
        const useBell = (step % 4 === 2);
        this._triggerDrumSample(useBell ? this.buffers.rideBell : this.buffers.hatOpen, when, useBell ? 0.72 : 0.46, 0.28);
      }

      // Bajo Bi-Amped Drop D
      if (step % 2 === 0) {
        this._triggerBassNote(chord.root * mult, when, secPer16th * 1.85, 0.94);
      }

      // Guitarras rítmicas Drop D L/R
      if (step === 0 || step === 6) {
        this._triggerGuitarVoice(chord.root * mult, when, { velocity: 0.76, duration: secPer16th * 3.5, pan: -0.65 });
        this._triggerGuitarVoice(chord.fifth * mult, when, { velocity: 0.72, duration: secPer16th * 3.5, pan: 0.65 });
      } else if (step === 2 || step === 3 || step === 8 || step === 10 || step === 11 || step === 14 || step === 15) {
        this._triggerGuitarVoice(chord.root * mult, when, { velocity: 0.70, duration: secPer16th * 1.1, palmMute: true, pan: step % 2 === 0 ? -0.55 : 0.55 });
      }

      // Guitarras Gemelas Armonizadas (Synyster + Zacky)
      if (step % 2 === 0) {
        const noteIdx = (step / 2) % chord.lead.length;
        this._triggerGuitarVoice(chord.lead[noteIdx] * mult, when, { velocity: 0.88, duration: secPer16th * 2.1, vibrato: 0.18, pan: -0.75 });
        this._triggerGuitarVoice(chord.harmony[noteIdx] * mult, when, { velocity: 0.82, duration: secPer16th * 2.1, vibrato: 0.18, pan: 0.75 });
      }
    }

    /**
     * Arreglista generativo completo con 4 secciones, redobles de toms y Twin-Lead Harmony
     */
    _scheduleComposerStep(when, secPer16th) {
      const bank = HARMONIC_BANKS[this.bankKey];
      const chord = bank.chords[this.barInPhrase % bank.chords.length];
      const section = SECTIONS[this.sectionIdx];
      const step = this.stepInBar;
      const isTurnaroundBar = (this.barInPhrase % 4) === 3;

      if (step === 0) {
        this.riffNoteIdx = 0;
        this._updateHarmonyInfo();

        if (this.mix.secret > 0.03) {
          this._triggerOrchestralEnsemble(chord.pad, when, secPer16th * 16, this.mix.secret);
        }

        if (this.mix.bass > 0.1) {
          if (section === 'BREAKDOWN') {
            this._triggerDrumSample(this.buffers.chinaCymbal, when, 0.92 * this.mix.bass, 0.45, 0);
          } else if (this.barInPhrase === 0 || this.barInPhrase === 2 || section === 'CHORUS') {
            const crashBuf = (this.barInPhrase % 2 === 0) ? this.buffers.crashLeft : this.buffers.crashRight;
            const crashPan = (this.barInPhrase % 2 === 0) ? -0.38 : 0.38;
            this._triggerDrumSample(crashBuf, when, 0.86 * this.mix.bass, crashPan, 0);
          }
        }
      }

      // Reproducción del Live Looper de 4 compases
      if ((this.looperMode === 'playing' || this.looperMode === 'overdub') && this.loopEvents.length > 0) {
        const curBar = this.barInPhrase % 4;
        for (let i = 0; i < this.loopEvents.length; i++) {
          const ev = this.loopEvents[i];
          if (ev.bar === curBar && ev.step === step) {
            this._triggerGuitarVoice(ev.freq, when + (ev.delaySec || 0), {
              velocity: ev.velocity * 0.92,
              damping: ev.damping,
              vibrato: 0.14
            });
          }
        }
      }

      // 1. BATERÍA METAL DE 14 PIEZAS & BAJO BI-AMPED DROP D (Fader CH 2)
      if (this.mix.bass > 0.04) {
        const rLvl = this.mix.bass;
        const intensity = section === 'VERSE' ? 0.90 : 1.0;

        // Bajo eléctrico
        const bassHit = section === 'BREAKDOWN'
          ? (step === 0 || step === 3 || step === 6 || step === 8 || step === 11 || step === 14)
          : ((step % 2 === 0) || step === 3 || step === 11 || step === 15);

        if (bassHit) {
          const bassNote = (isTurnaroundBar && step >= 12) ? chord.fifth : chord.root;
          this._triggerBassNote(bassNote, when, secPer16th * (section === 'BREAKDOWN' ? 2.4 : 1.85), rLvl * intensity);
        }

        // Bombo (Doble pedal en CHORUS/SOLO, gallop en VERSE, syncopated sub-kick en BREAKDOWN)
        if (section === 'BREAKDOWN') {
          if (step === 0 || step === 3 || step === 6 || step === 8 || step === 11 || step === 14) {
            this._triggerDrumSample(this.buffers.kickSub, when, 1.12 * rLvl, 0, 0.002);
          }
        } else {
          const doubleKick =
            (section === 'VERSE' && (step === 0 || step === 2 || step === 3 || step === 6 || step === 8 || step === 10 || step === 11 || step === 14)) ||
            ((section === 'CHORUS' || section === 'SOLO') && (step % 2 === 0 || step === 3 || step === 7 || step === 11 || step === 14 || step === 15));

          if (doubleKick) {
            this._triggerDrumSample(this.buffers.kickPunch, when, 1.08 * rLvl * intensity, 0, 0.002);
          }
        }

        // Caja, Notas Fantasma y Redobles de Toms al final de cada 4º compás
        if (isTurnaroundBar && step >= 12) {
          if (step === 12) {
            this._triggerDrumSample(this.buffers.snareRoll, when, 0.96 * rLvl, -0.1, 0.002);
          } else if (step === 13) {
            this._triggerDrumSample(this.buffers.tomHigh, when, 0.94 * rLvl, -0.45, 0.002);
          } else if (step === 14) {
            this._triggerDrumSample(this.buffers.tomMid, when, 0.96 * rLvl, 0.05, 0.002);
          } else if (step === 15) {
            this._triggerDrumSample(this.buffers.tomFloor, when, 1.02 * rLvl, 0.48, 0.002);
          }
        } else {
          const snareMain = section === 'BREAKDOWN' ? (step === 8) : (step === 4 || step === 12);
          if (snareMain) {
            this._triggerDrumSample(this.buffers.snareCrack, when, 1.06 * rLvl * intensity, 0.04, 0.002);
          } else if (section === 'VERSE' && (step === 7 || step === 15)) {
            // Nota fantasma sutil para groove humano
            this._triggerDrumSample(this.buffers.snareRim, when, 0.34 * rLvl, 0.04, 0.003);
          }
        }

        // Platos: Hi-Hat en Verso, Campana de Ride en Coro/Solo, China Cymbal en Breakdown
        if (section === 'BREAKDOWN') {
          if (step % 4 === 0) {
            this._triggerDrumSample(this.buffers.chinaCymbal, when, 0.72 * rLvl, 0.45, 0.003);
          }
        } else if (step % 2 === 0) {
          if (section === 'CHORUS' || section === 'SOLO') {
            const isBellAccent = (step % 4 === 2);
            const cymbalBuf = isBellAccent ? this.buffers.rideBell : this.buffers.rideBow;
            const cymbalGain = (isBellAccent ? 0.76 : 0.50) * rLvl;
            this._triggerDrumSample(cymbalBuf, when, cymbalGain, 0.28, 0.003);
          } else {
            const hatBuf = (step % 4 === 2) ? this.buffers.hatOpen : this.buffers.hatClosed;
            this._triggerDrumSample(hatBuf, when, 0.58 * rLvl, 0.24, 0.003);
          }
        }
      }

      // 2. GUITARRAS RÍTMICAS DUAL-AMP + TWIN-LEAD HARMONY + SHRED SOLO (Fader CH 3)
      if (this.mix.guitar > 0.05) {
        const gLvl = this.mix.guitar;

        // A) Guitarra Rítmica Drop D (Doble tracking L/R)
        if (section === 'BREAKDOWN') {
          if (step === 0 || step === 3 || step === 6 || step === 8 || step === 11 || step === 14) {
            this._triggerGuitarVoice(chord.root, when, { velocity: 0.84 * gLvl, duration: secPer16th * 1.6, palmMute: true, pan: -0.72 });
            this._triggerGuitarVoice(chord.fifth, when + 0.006, { velocity: 0.80 * gLvl, duration: secPer16th * 1.6, palmMute: true, pan: 0.72 });
          }
        } else if (step === 0 || step === 6 || (section === 'CHORUS' && step === 8)) {
          const pVel = 0.74 * gLvl;
          const pDur = secPer16th * 3.6;
          this._triggerGuitarVoice(chord.root, when, { velocity: pVel, duration: pDur, pan: -0.68 });
          this._triggerGuitarVoice(chord.fifth, when + 0.007, { velocity: pVel * 0.90, duration: pDur, pan: 0.68 });
        } else if (step === 2 || step === 3 || step === 10 || step === 11 || step === 14 || step === 15) {
          this._triggerGuitarVoice(chord.root, when, {
            velocity: 0.70 * gLvl,
            duration: secPer16th * 1.12,
            palmMute: true,
            pan: step % 2 === 0 ? -0.62 : 0.62
          });
        }

        // B) Guitarras Solistas / Twin-Lead Harmony
        if (section === 'SOLO') {
          // Solo virtuoso en semicorcheas estilo Synyster Gates con armonía en tiempos fuertes
          const soloNote = chord.solo[step % chord.solo.length];
          this._triggerGuitarVoice(soloNote, when, {
            velocity: 0.88 * gLvl,
            duration: secPer16th * 1.45,
            vibrato: (step % 4 === 0) ? 0.28 : 0.08,
            pan: -0.35
          });
          if (step % 2 === 0) {
            const harmNote = chord.harmony[(step / 2) % chord.harmony.length] * 2;
            this._triggerGuitarVoice(harmNote, when, {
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

            this._triggerGuitarVoice(fLead, when, { velocity: leadVel, duration: noteDur, vibrato: vib, pan: -0.76 });
            this._triggerGuitarVoice(fHarm, when, { velocity: leadVel * 0.92, duration: noteDur, vibrato: vib, pan: 0.76 });
          }
        }
      }

      this.stepInBar++;
      if (this.stepInBar >= 16) {
        this.stepInBar = 0;
        this.barInPhrase++;
        this.totalBarsPlayed++;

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
      const bank = HARMONIC_BANKS[this.bankKey];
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

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (!this.isMuted && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.masterBus && this.ctx) {
        this.masterBus.gain.setTargetAtTime(this.isMuted ? 0 : 0.96, this.ctx.currentTime, 0.03);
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
      this.wideStereoEnabled = Boolean(enabled);
      if (!this.ctx || !this.sideGainL || !this.sideGainR) return;
      const w = this.wideStereoEnabled ? 1.28 : 1.0;
      const now = this.ctx.currentTime;
      this.sideGainL.gain.setTargetAtTime(w, now, 0.04);
      this.sideGainR.gain.setTargetAtTime(-w, now, 0.04);
    }

    setSpatialEffects(enabled) {
      this.spatialEnabled = Boolean(enabled);
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.chorusWetGain) {
        this.chorusWetGain.gain.setTargetAtTime(this.spatialEnabled ? 0.13 : 0, now, 0.04);
      }
      if (this.pingPongSend) {
        this.pingPongSend.gain.setTargetAtTime(this.spatialEnabled ? 0.14 : 0, now, 0.04);
      }
    }

    setMasterEq(lowDb = 2.2, midDb = 0.8, highDb = 1.8) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.masterEqLow) this.masterEqLow.gain.setTargetAtTime(lowDb, now, 0.04);
      if (this.masterEqMid) this.masterEqMid.gain.setTargetAtTime(midDb, now, 0.04);
      if (this.masterEqHigh) this.masterEqHigh.gain.setTargetAtTime(highDb, now, 0.04);
    }

    setTempoMultiplier(mult = 1.0) {
      this.tempoMultiplier = Math.max(0.6, Math.min(1.5, mult || 1.0));
      const bank = HARMONIC_BANKS[this.bankKey];
      this._syncSpatialDelayToBpm(bank.bpm * this.tempoMultiplier);
      this._updateHarmonyInfo();
    }

    async setBodyResonance(mix = 0.14) {
      await this._ensureRunning();
      this.bodyResonanceMix = mix;
    }

    setPickupMode(mode = 'bridge') {
      this.pickupMode = ['neck', 'middle', 'bridge'].includes(mode) ? mode : 'bridge';
      if (!this.midHumpL || !this.midHumpR || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.pickupMode === 'neck') {
        this.midHumpL.frequency.setTargetAtTime(520, now, 0.04);
        this.midHumpR.frequency.setTargetAtTime(580, now, 0.04);
      } else if (this.pickupMode === 'middle') {
        this.midHumpL.frequency.setTargetAtTime(720, now, 0.04);
        this.midHumpR.frequency.setTargetAtTime(800, now, 0.04);
      } else {
        this.midHumpL.frequency.setTargetAtTime(910, now, 0.04);
        this.midHumpR.frequency.setTargetAtTime(1060, now, 0.04);
      }
    }

    setDriveAmount(amount = 30) {
      this.driveAmount = amount;
      if (this.preampL1) this.preampL1.curve = this._createTubeCurve(amount, 1.16);
      if (this.preampL2) this.preampL2.curve = this._createTubeCurve(amount * 0.74, 0.90);
      if (this.preampR1) this.preampR1.curve = this._createTubeCurve(amount, 1.12);
      if (this.preampR2) this.preampR2.curve = this._createTubeCurve(amount * 0.74, 0.94);
    }

    async setPalmMute(enabled) {
      await this._ensureRunning();
      this.palmMute = Boolean(enabled);
    }

    async setStringBend(semitones = 0) {
      await this._ensureRunning();
      this.bendSemitones = Math.max(-12, Math.min(4, semitones || 0));
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const ratio = Math.pow(2, this.bendSemitones / 12);

      this.activeGuitarVoices.forEach((v) => {
        const f = v.baseFreq * ratio;
        try {
          v.osc1.frequency.setTargetAtTime(f, now, 0.015);
          v.osc2.frequency.setTargetAtTime(f, now, 0.015);
          v.combDelay.delayTime.setTargetAtTime(Math.min(0.04, 1 / (f * v.pickupRatio)), now, 0.015);
        } catch (e) {}
      });
    }

    async triggerWhammyDive(semitones = -7, durationSec = 0.85) {
      await this._ensureRunning();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const ratio = Math.pow(2, semitones / 12);
      this.activeGuitarVoices.forEach((v) => {
        try {
          v.osc1.frequency.exponentialRampToValueAtTime(Math.max(30, v.baseFreq * ratio), now + durationSec);
          v.osc2.frequency.exponentialRampToValueAtTime(Math.max(30, v.baseFreq * ratio), now + durationSec);
        } catch (e) {}
      });
    }

    async triggerPinchHarmonic(freq = 293.66) {
      await this._ensureRunning();
      if (!this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime;
      // Armónico artificial (octava + quinta = 3x frecuencia) con vibrato ancho
      this._triggerGuitarVoice(freq * 3, now, {
        velocity: 0.96,
        duration: 1.8,
        vibrato: 0.42,
        pan: 0
      });
    }

    async playDrumFill() {
      await this._ensureRunning();
      if (!this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime;
      const step = 0.095;
      this._triggerDrumSample(this.buffers.snareRoll, now, 0.96, -0.1, 0);
      this._triggerDrumSample(this.buffers.tomHigh, now + step, 0.95, -0.45, 0);
      this._triggerDrumSample(this.buffers.tomMid, now + step * 2, 0.98, 0.05, 0);
      this._triggerDrumSample(this.buffers.tomFloor, now + step * 3, 1.04, 0.48, 0);
      this._triggerDrumSample(this.buffers.crashLeft, now + step * 4, 0.92, -0.35, 0);
      this._triggerDrumSample(this.buffers.crashRight, now + step * 4, 0.92, 0.35, 0);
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
      await this._ensureRunning();
      if (!this.ctx || this.isMuted) return;

      const vel = options.velocity ?? 0.94;
      const damp = options.damping ?? (this.palmMute ? 0.972 : 0.9978);
      this._triggerGuitarVoice(freq, this.ctx.currentTime, {
        velocity: vel,
        damping: damp,
        vibrato: options.vibrato ?? 0.14
      });

      if (options.recordable !== false) {
        this._recordLoopNote(freq, vel, damp, 0);
      }
    }

    async strumChord(freqs = [73.42, 110.00, 146.83, 174.61], spacingMs = 30, options = {}) {
      await this._ensureRunning();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const spacingSec = (spacingMs || 30) / 1000;
      const damp = this.palmMute ? 0.972 : 0.9978;

      for (let i = 0; i < freqs.length; i++) {
        const vel = (options.velocity ?? 0.92) * (1 - i * 0.025);
        const delaySec = i * spacingSec;
        this._triggerGuitarVoice(freqs[i], now + delaySec, {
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
      await this._ensureRunning();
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
      await this._ensureRunning();
      this.loopEvents = [];
      this.looperBarsRecorded = 0;
      this.looperMode = 'idle';
      this._updateHarmonyInfo();
    }

    async cycleArrangementSection() {
      await this._ensureRunning();
      this.sectionIdx = (this.sectionIdx + 1) % SECTIONS.length;
      this.barInPhrase = 0;
      this.stepInBar = 0;
      if (this.mix.bass > 0.1 && this.ctx) {
        this._triggerDrumSample(this.buffers.crashLeft, this.ctx.currentTime, 0.86 * this.mix.bass, -0.35, 0);
        this._triggerDrumSample(this.buffers.crashRight, this.ctx.currentTime, 0.86 * this.mix.bass, 0.35, 0);
      }
      this._updateHarmonyInfo();
    }

    async improviseProgression(bankKey = null) {
      await this._ensureRunning();
      if (bankKey && HARMONIC_BANKS[bankKey]) {
        this.bankKey = bankKey;
      } else {
        const nextIdx = (BANK_KEYS.indexOf(this.bankKey) + 1) % BANK_KEYS.length;
        this.bankKey = BANK_KEYS[nextIdx];
      }
      this.barInPhrase = 0;
      this.stepInBar = 0;
      this._syncSpatialDelayToBpm(HARMONIC_BANKS[this.bankKey].bpm * this.tempoMultiplier);
      this._updateHarmonyInfo();
    }

    async setStudioMix(mix = {}) {
      await this._ensureRunning();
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
      await this._ensureRunning();
      if (typeof state.playing === 'boolean') this.vinylPlaying = state.playing;
      if (typeof state.crackle === 'number' && this.vinylGainNode && this.ctx) {
        this.vinylGainNode.gain.setTargetAtTime(state.crackle * 0.70, this.ctx.currentTime, 0.06);
      }
      if (typeof state.speed === 'number' && this.vinylSource && this.ctx) {
        this.vinylSource.playbackRate.setTargetAtTime(Math.max(0.2, state.speed), this.ctx.currentTime, 0.05);
      }
    }

    async setTapeState(state = {}) {
      await this._ensureRunning();
      if (state.mode) {
        this.tapeMode = state.mode;
        if ((state.mode === 'play' || state.mode === 'rew') && this.ctx) {
          this.nextTapeTime = this.ctx.currentTime + 0.02;
        }
      }
      if (state.side) {
        this.tapeSide = state.side;
        this.tapeStep = 0;
        if (this.ctx) {
          this.nextTapeTime = this.ctx.currentTime + 0.02;
        }
      }
    }

    async playFoley(kind = 'switch') {
      await this._ensureRunning();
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

      return { bass, mid, treble, rms, musicRms, harmony: this.harmonyInfo };
    }
  }

  global.RockAudioEngine = new RockAudioEngine();
})(window);