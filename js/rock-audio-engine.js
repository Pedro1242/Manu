/**
 * RockAudioEngine v5.0 — Motor DSP Generativo, Pad Polifónico, Live Looper & Mastering Mid/Side
 * - 5 Salidas Estéreo DSP (10 canales): Cuerdas/Looper, Bajo, Batería, Pad Polifónico, Ambiente.
 * - Entrada DSP de análisis externo (1 input): Sidechain cruzado real con la pista .mp3.
 * - Sintetizador Polifónico Analógico de 4 voces con filtro Chamberlin SVF y LFO.
 * - Live Overdub Looper Sample-Accurate de 4 compases (zero-allocation, 128 eventos).
 * - Etapa de Mastering con Matriz Estéreo Mid/Side y Soft-Clipper Brickwall Limiter.
 */
(function (global) {
  'use strict';

  const WORKLET_PROCESSOR_CODE = `
    const MAX_VOICES = 16;
    const MAX_BUFFER_LEN = 2400;
    const MAX_LOOP_EVENTS = 128;
    const SECTIONS = ['VERSE', 'CHORUS', 'SOLO', 'CHORUS'];

    const HARMONIC_BANKS = {
      neon_rock: {
        name: 'Neon Rock (Em)',
        bpm: 112,
        chords: [
          {
            symbol: 'Em9',
            bass: [82.41, 123.47, 164.81, 146.83],
            pad: [164.81, 246.94, 369.99, 392.00],
            scale: [329.63, 369.99, 392.00, 440.00, 493.88, 587.33, 659.25]
          },
          {
            symbol: 'Cmaj7',
            bass: [65.41, 98.00, 130.81, 123.47],
            pad: [130.81, 196.00, 246.94, 329.63],
            scale: [329.63, 392.00, 440.00, 493.88, 523.25, 587.33, 659.25]
          },
          {
            symbol: 'G6',
            bass: [98.00, 146.83, 196.00, 164.81],
            pad: [196.00, 246.94, 329.63, 392.00],
            scale: [293.66, 329.63, 392.00, 440.00, 493.88, 587.33, 659.25]
          },
          {
            symbol: 'Dsus4',
            bass: [73.42, 110.00, 146.83, 92.50],
            pad: [146.83, 220.00, 293.66, 392.00],
            scale: [293.66, 329.63, 369.99, 392.00, 440.00, 493.88, 587.33]
          }
        ]
      },
      midnight_ballad: {
        name: 'Balada Íntima (Am)',
        bpm: 94,
        chords: [
          {
            symbol: 'Am9',
            bass: [55.00, 82.41, 110.00, 98.00],
            pad: [110.00, 164.81, 246.94, 261.63],
            scale: [220.00, 246.94, 261.63, 293.66, 329.63, 392.00, 440.00]
          },
          {
            symbol: 'Fmaj7',
            bass: [87.31, 130.81, 174.61, 164.81],
            pad: [174.61, 220.00, 261.63, 329.63],
            scale: [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 523.25]
          },
          {
            symbol: 'Cmaj9',
            bass: [65.41, 98.00, 130.81, 123.47],
            pad: [130.81, 196.00, 246.94, 293.66],
            scale: [261.63, 293.66, 329.63, 392.00, 440.00, 493.88, 523.25]
          },
          {
            symbol: 'E7sus4',
            bass: [82.41, 123.47, 164.81, 73.42],
            pad: [164.81, 220.00, 293.66, 415.30],
            scale: [246.94, 293.66, 329.63, 415.30, 440.00, 493.88, 587.33]
          }
        ]
      },
      velvet_drive: {
        name: 'Velvet Drive (Dm)',
        bpm: 120,
        chords: [
          {
            symbol: 'Dm9',
            bass: [73.42, 110.00, 146.83, 130.81],
            pad: [146.83, 220.00, 329.63, 349.23],
            scale: [293.66, 329.63, 349.23, 392.00, 440.00, 523.25, 587.33]
          },
          {
            symbol: 'Bbmaj7',
            bass: [58.27, 87.31, 116.54, 110.00],
            pad: [116.54, 174.61, 220.00, 293.66],
            scale: [293.66, 349.23, 392.00, 440.00, 466.16, 523.25, 587.33]
          },
          {
            symbol: 'F6',
            bass: [87.31, 130.81, 174.61, 146.83],
            pad: [174.61, 220.00, 293.66, 349.23],
            scale: [261.63, 293.66, 349.23, 392.00, 440.00, 523.25, 587.33]
          },
          {
            symbol: 'A7alt',
            bass: [55.00, 82.41, 110.00, 77.78],
            pad: [110.00, 164.81, 277.18, 349.23],
            scale: [220.00, 261.63, 277.18, 329.63, 349.23, 392.00, 440.00]
          }
        ]
      }
    };

    const BANK_KEYS = ['neon_rock', 'midnight_ballad', 'velvet_drive'];

    function createBiquadBpf(freq, q, fs) {
      const w0 = (2 * Math.PI * freq) / fs;
      const alpha = Math.sin(w0) / (2 * q);
      const a0 = 1 + alpha;
      return {
        b0: alpha / a0,
        b2: -alpha / a0,
        a1: (-2 * Math.cos(w0)) / a0,
        a2: (1 - alpha) / a0,
        x1: 0, x2: 0, y1: 0, y2: 0
      };
    }

    function tickBiquad(f, x) {
      const y = f.b0 * x + f.b2 * f.x2 - f.a1 * f.y1 - f.a2 * f.y2;
      f.x2 = f.x1;
      f.x1 = x;
      f.y2 = f.y1;
      f.y1 = y;
      return y;
    }

    class RockDspEngineV5Processor extends AudioWorkletProcessor {
      constructor() {
        super();

        // 1. Pool estático de 16 voces Karplus-Strong con Allpass fraccional
        this.voices = new Array(MAX_VOICES);
        for (let i = 0; i < MAX_VOICES; i++) {
          this.voices[i] = {
            slotIndex: i,
            active: false,
            delaySamples: 0,
            buf: new Float32Array(MAX_BUFFER_LEN),
            delayLen: 128,
            basePeriod: 128,
            writeIdx: 0,
            prevAvg: 0,
            allpassCoeff: 0,
            allpassPrevIn: 0,
            allpassPrevOut: 0,
            damping: 0.9955,
            vibratoDepth: 0,
            panL: i % 2 === 0 ? 0.94 : 0.78,
            panR: i % 2 === 0 ? 0.78 : 0.94,
            age: 0,
            maxAge: 192000
          };
        }

        // 2. Live Overdub Looper Sample-Accurate (Zero-Allocation Pool)
        this.looperMode = 'idle'; // 'idle' | 'recording' | 'playing' | 'overdub'
        this.looperBarsRecorded = 0;
        this.loopEventCount = 0;
        this.loopEvents = new Array(MAX_LOOP_EVENTS);
        for (let i = 0; i < MAX_LOOP_EVENTS; i++) {
          this.loopEvents[i] = {
            active: false,
            bar: 0,
            step: 0,
            sampleOffset: 0,
            freq: 164.81,
            velocity: 0.84,
            damping: 0.9958,
            brightness: 0.60
          };
        }

        // 3. Resonador Modal de Cuerpo Acústico (3 formantes RBJ)
        this.bodyResonanceMix = 0.28;
        this.bodyMode1 = createBiquadBpf(108, 6.5, sampleRate);
        this.bodyMode2 = createBiquadBpf(215, 7.2, sampleRate);
        this.bodyMode3 = createBiquadBpf(430, 8.0, sampleRate);

        // 4. Sintetizador Polifónico Analógico de 4 Voces (Pad) + Chamberlin SVF
        this.padFreqs = new Float32Array([164.81, 246.94, 369.99, 392.00]);
        this.padTargetFreqs = new Float32Array([164.81, 246.94, 369.99, 392.00]);
        this.padPhasesA = new Float32Array(4);
        this.padPhasesB = new Float32Array(4);
        this.padLfoPhase = 0;
        this.padSvfLowL = 0;
        this.padSvfBandL = 0;
        this.padSvfLowR = 0;
        this.padSvfBandR = 0;

        // 5. Estado de mezcla y niveles suavizados
        this.rainGain = 0;
        this.targetRainGain = 0;
        this.vinylGain = 0;
        this.targetVinylGain = 0;
        this.rhythmLevel = 0;
        this.targetRhythmLevel = 0;
        this.guitarGenLevel = 0;
        this.targetGuitarGenLevel = 0;
        this.secretLevel = 0;
        this.targetSecretLevel = 0;

        // Articulación global & LFO Vibrato
        this.bendSemitones = 0;
        this.targetBendSemitones = 0;
        this.palmMute = false;
        this.vibratoPhase = 0;

        // 6. Compositor Generativo & Macro-Arreglo
        this.bankKey = 'neon_rock';
        this.bpm = HARMONIC_BANKS.neon_rock.bpm;
        this.samplesPer16th = Math.floor((sampleRate * 60) / (this.bpm * 4));
        this.stepSampleCounter = 0;
        this.stepInBar = 0;
        this.barInPhrase = 0;
        this.sectionIdx = 0;
        this.melodyScaleIdx = 2;

        // 7. Bajo Analógico
        this.bassPhase = 0;
        this.bassFreq = 82.41;
        this.bassTargetFreq = 82.41;
        this.bassEnv = 0;
        this.bassLpState = 0;

        // 8. Batería Procedural
        this.kickEnv = 0;
        this.kickPitchEnv = 0;
        this.kickPhase = 0;

        this.snareEnv = 0;
        this.snareToneEnv = 0;
        this.snarePhase1 = 0;
        this.snarePhase2 = 0;
        this.snareHpPrevIn = 0;
        this.snareHpPrevOut = 0;

        this.hatEnv = 0;
        this.hatDecay = 0.9965;
        this.hatPhases = new Float32Array(6);
        this.hatFreqs = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0];
        this.hatHpPrevIn = 0;
        this.hatHpPrevOut = 0;

        this.crashEnv = 0;
        this.crashHpPrevIn = 0;
        this.crashHpPrevOut = 0;

        // 9. Vinilo Gatefold y Walkman
        this.vinylPlaying = false;
        this.vinylGroove = 0;
        this.vinylSpeed = 1.0;
        this.targetVinylSpeed = 1.0;
        this.vinylStepCounter = 0;
        this.vinylStep = 0;
        this.vinylChords = [
          [164.81, 246.94, 329.63, 392.00],
          [196.00, 293.66, 369.99, 440.00],
          [220.00, 261.63, 329.63, 493.88]
        ];

        this.tapeMode = 'stop';
        this.tapeSide = 'A';
        this.tapeStepCounter = 0;
        this.tapeStep = 0;
        this.tapeSideA = [164.81, 196.00, 246.94, 293.66, 329.63, 293.66, 246.94, 196.00];
        this.tapeSideB = [220.00, 261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 261.63];

        // 10. Lluvia rosa y Sidechain Cruzado
        this.b0 = 0; this.b1 = 0; this.b2 = 0;
        this.rainLp = 0;
        this.sidechainEnv = 0;

        this.port.onmessage = (e) => this.handleMessage(e.data || {});
      }

      recordLoopEvent(freq, velocity, damping, brightness, extraDelaySamples = 0) {
        if (this.looperMode !== 'recording' && this.looperMode !== 'overdub') return;
        for (let i = 0; i < MAX_LOOP_EVENTS; i++) {
          const ev = this.loopEvents[i];
          if (!ev.active) {
            ev.active = true;
            ev.bar = this.barInPhrase % 4;
            ev.step = this.stepInBar;
            ev.sampleOffset = this.stepSampleCounter + extraDelaySamples;
            ev.freq = freq;
            ev.velocity = velocity;
            ev.damping = damping;
            ev.brightness = brightness;
            this.loopEventCount++;
            this.emitHarmonyTelemetry();
            break;
          }
        }
      }

      clearLoopEvents() {
        for (let i = 0; i < MAX_LOOP_EVENTS; i++) {
          this.loopEvents[i].active = false;
        }
        this.loopEventCount = 0;
        this.looperBarsRecorded = 0;
        this.looperMode = 'idle';
        this.emitHarmonyTelemetry();
      }

      handleMessage(msg) {
        switch (msg.type) {
          case 'pluck': {
            const freq = msg.freq || 164.81;
            const vel = msg.velocity ?? 0.86;
            const damp = msg.damping ?? (this.palmMute ? 0.974 : 0.9958);
            const bright = msg.brightness ?? 0.60;
            this.spawnVoice(freq, vel, damp, bright, 0, msg.vibrato ?? 0);
            if (msg.recordable !== false) {
              this.recordLoopEvent(freq, vel, damp, bright, 0);
            }
            break;
          }
          case 'strum': {
            const freqs = msg.freqs || [];
            const spacingSamples = Math.floor(((msg.spacingMs || 40) / 1000) * sampleRate);
            const damp = this.palmMute ? 0.975 : 0.9958;
            const bright = msg.brightness ?? 0.58;
            for (let i = 0; i < freqs.length; i++) {
              const vel = (msg.velocity ?? 0.84) * (1 - i * 0.04);
              const delay = i * spacingSamples;
              this.spawnVoice(freqs[i], vel, damp, bright, delay, 0);
              if (msg.recordable !== false) {
                this.recordLoopEvent(freqs[i], vel, damp, bright, delay);
              }
            }
            if (freqs.length > 0) {
              this.spawnVoice(freqs[0] * 2, 0.14, 0.9972, 0.42, spacingSamples * 2, 0);
            }
            break;
          }
          case 'looperToggle':
            if (this.looperMode === 'idle') {
              this.looperBarsRecorded = 0;
              this.looperMode = 'recording';
            } else if (this.looperMode === 'recording') {
              this.looperMode = this.loopEventCount > 0 ? 'playing' : 'idle';
            } else if (this.looperMode === 'playing') {
              this.looperMode = 'overdub';
            } else if (this.looperMode === 'overdub') {
              this.looperMode = 'playing';
            }
            this.emitHarmonyTelemetry();
            break;
          case 'looperClear':
            this.clearLoopEvents();
            break;
          case 'bend':
            this.targetBendSemitones = Math.max(-4, Math.min(4, msg.semitones || 0));
            break;
          case 'palmMute':
            this.palmMute = Boolean(msg.enabled);
            break;
          case 'bodyResonance':
            this.bodyResonanceMix = Math.max(0, Math.min(0.65, msg.mix ?? 0.28));
            break;
          case 'mix':
            if (typeof msg.rain === 'number') this.targetRainGain = msg.rain;
            if (typeof msg.bass === 'number') this.targetRhythmLevel = msg.bass;
            if (typeof msg.guitar === 'number') this.targetGuitarGenLevel = msg.guitar;
            if (typeof msg.secret === 'number') this.targetSecretLevel = msg.secret;
            break;
          case 'cycleSection':
            this.sectionIdx = (this.sectionIdx + 1) % SECTIONS.length;
            this.barInPhrase = 0;
            this.stepInBar = 0;
            if (this.targetRhythmLevel > 0.15) {
              this.crashEnv = 0.85 * this.targetRhythmLevel;
            }
            this.emitHarmonyTelemetry();
            break;
          case 'improviseBank': {
            if (msg.bank && HARMONIC_BANKS[msg.bank]) {
              this.bankKey = msg.bank;
            } else {
              const nextIdx = (BANK_KEYS.indexOf(this.bankKey) + 1) % BANK_KEYS.length;
              this.bankKey = BANK_KEYS[nextIdx];
            }
            const bank = HARMONIC_BANKS[this.bankKey];
            this.bpm = bank.bpm;
            this.samplesPer16th = Math.floor((sampleRate * 60) / (this.bpm * 4));
            this.barInPhrase = 0;
            this.stepInBar = 0;
            this.emitHarmonyTelemetry();
            break;
          }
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

      emitHarmonyTelemetry() {
        const bank = HARMONIC_BANKS[this.bankKey];
        const chord = bank.chords[this.barInPhrase % bank.chords.length];
        this.port.postMessage({
          type: 'telemetry',
          bankName: bank.name,
          chordSymbol: chord.symbol,
          bar: (this.barInPhrase % 4) + 1,
          bpm: this.bpm,
          section: SECTIONS[this.sectionIdx],
          looperMode: this.looperMode,
          loopEventCount: this.loopEventCount
        });
      }

      configureVoiceTuning(voice, freq) {
        const clamped = Math.max(45, Math.min(2200, freq));
        const exactPeriod = Math.min(MAX_BUFFER_LEN - 6, sampleRate / clamped);
        const netDelay = Math.max(4, exactPeriod - 0.5);
        const intDelay = Math.floor(netDelay);
        const frac = netDelay - intDelay;

        voice.basePeriod = exactPeriod;
        voice.delayLen = intDelay;
        voice.allpassCoeff = (1 - frac) / (1 + frac);
      }

      spawnVoice(freq, velocity, damping, brightness, delaySamples = 0, vibratoDepth = 0) {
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
        target.delaySamples = Math.max(0, Math.floor(delaySamples));
        this.configureVoiceTuning(target, freq);
        target.writeIdx = 0;
        target.prevAvg = 0;
        target.allpassPrevIn = 0;
        target.allpassPrevOut = 0;
        target.damping = damping;
        target.vibratoDepth = vibratoDepth;
        target.age = 0;
        target.maxAge = Math.floor(sampleRate * (this.palmMute ? 1.15 : 4.4));

        const len = target.delayLen;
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

      runGenerativeComposerStep() {
        const bank = HARMONIC_BANKS[this.bankKey];
        const chord = bank.chords[this.barInPhrase % bank.chords.length];
        const section = SECTIONS[this.sectionIdx];
        const step = this.stepInBar;
        const isTurnaroundBar = (this.barInPhrase % 4) === 3;

        if (step === 0) {
          // Actualizar objetivos del Pad Polifónico de 4 voces
          for (let p = 0; p < 4; p++) {
            this.padTargetFreqs[p] = chord.pad[p] || chord.scale[p];
          }
          this.emitHarmonyTelemetry();

          if (this.barInPhrase === 0 && (section === 'CHORUS' || section === 'SOLO') && this.targetRhythmLevel > 0.1) {
            this.crashEnv = 0.90 * this.targetRhythmLevel;
          }
        }

        // Disparar eventos grabados en el Live Overdub Looper (sample-accurate)
        if ((this.looperMode === 'playing' || this.looperMode === 'overdub') && this.loopEventCount > 0) {
          const curBar = this.barInPhrase % 4;
          for (let i = 0; i < MAX_LOOP_EVENTS; i++) {
            const ev = this.loopEvents[i];
            if (ev.active && ev.bar === curBar && ev.step === step) {
              this.spawnVoice(ev.freq, ev.velocity * 0.92, ev.damping, ev.brightness, ev.sampleOffset, 0);
            }
          }
        }

        // A. Sección Rítmica Generativa
        if (this.targetRhythmLevel > 0.04) {
          const rLvl = this.targetRhythmLevel;
          const intensity = section === 'VERSE' ? 0.76 : (section === 'CHORUS' ? 1.0 : 0.92);

          if (step === 0) {
            this.bassTargetFreq = chord.bass[0];
            this.bassEnv = 1.0 * intensity;
          } else if (step === 6 && (section !== 'VERSE' || Math.random() < 0.45)) {
            this.bassTargetFreq = chord.bass[1];
            this.bassEnv = 0.78 * intensity;
          } else if (step === 8) {
            this.bassTargetFreq = section === 'CHORUS' ? chord.bass[2] : chord.bass[0];
            this.bassEnv = 0.90 * intensity;
          } else if (step === 14 && (isTurnaroundBar || section === 'CHORUS')) {
            this.bassTargetFreq = chord.bass[3];
            this.bassEnv = 0.84 * intensity;
          }

          const kickHit = (step === 0 || step === 8) ||
            (section === 'CHORUS' && (step === 10 || (isTurnaroundBar && step === 6)));
          if (kickHit) {
            this.kickEnv = 1.0 * rLvl * intensity;
            this.kickPitchEnv = 1.0;
            this.kickPhase = 0;
          }

          if (step === 4 || step === 12) {
            this.snareEnv = 0.95 * rLvl * intensity;
            this.snareToneEnv = 1.0;
          } else if (section === 'VERSE' && (step === 7 || step === 15) && Math.random() < 0.45) {
            this.snareEnv = 0.24 * rLvl;
            this.snareToneEnv = 0.35;
          } else if (isTurnaroundBar && step >= 13 && Math.random() < 0.80) {
            const fillScale = 0.55 + (step - 13) * 0.16;
            this.snareEnv = fillScale * rLvl;
            this.snareToneEnv = fillScale;
          }

          if (step % 2 === 0 || (section !== 'VERSE' && Math.random() < 0.35)) {
            const isOpenHat = (section === 'CHORUS' && step % 4 === 2) || (step === 10 && Math.random() < 0.35);
            this.hatEnv = (step % 4 === 0 ? 0.52 : 0.32) * rLvl * intensity;
            this.hatDecay = isOpenHat ? 0.99935 : 0.9962;
          }
        }

        // B. Guitarra Solista & Rítmica
        if (this.targetGuitarGenLevel > 0.08) {
          const gLvl = this.targetGuitarGenLevel;

          if (section === 'CHORUS' && step === 0) {
            const rootFreq = chord.bass[0] * 2;
            const fifthFreq = rootFreq * 1.498;
            this.spawnVoice(rootFreq, 0.52 * gLvl, 0.9962, 0.72, 0, 0);
            this.spawnVoice(fifthFreq, 0.46 * gLvl, 0.9962, 0.72, Math.floor(sampleRate * 0.025), 0);
          }

          const density = section === 'SOLO'
            ? (step % 2 === 0 ? 0.82 : 0.48)
            : (section === 'CHORUS' ? (step % 4 === 0 ? 0.75 : 0.42) : (step % 4 === 0 ? 0.65 : 0.30));

          if (Math.random() < density) {
            const scale = chord.scale;
            if (step === 0) {
              const chordTones = [0, 2, 4];
              this.melodyScaleIdx = chordTones[Math.floor(Math.random() * chordTones.length)];
            } else {
              const delta = [-2, -1, 1, 1, 2][Math.floor(Math.random() * 5)];
              this.melodyScaleIdx = Math.max(0, Math.min(scale.length - 1, this.melodyScaleIdx + delta));
            }

            let freq = scale[this.melodyScaleIdx];
            if (section === 'SOLO' || (isTurnaroundBar && step >= 12 && Math.random() < 0.5)) {
              freq *= 2;
            }

            const humanVel = (0.40 + gLvl * 0.44) * (0.86 + Math.random() * 0.24);
            const vib = section === 'SOLO' ? 0.22 : 0;
            this.spawnVoice(
              freq,
              humanVel,
              this.palmMute ? 0.975 : 0.9958,
              0.50 + gLvl * 0.32,
              0,
              vib
            );
          }
        }

        // C. Armonía Cristalina Superior (complementa el Pad Polifónico en CH 4)
        if (this.targetSecretLevel > 0.22 && (step === 0 || step === 8)) {
          const sLvl = this.targetSecretLevel;
          const harmonicIdx = step === 0 ? 4 : 6;
          const harmonicFreq = chord.scale[harmonicIdx % chord.scale.length] * 2;
          this.spawnVoice(harmonicFreq, 0.20 + sLvl * 0.26, 0.997, 0.72, 0, 0.14);
        }

        // Avanzar reloj musical, sección y contador de grabación de Loop
        this.stepInBar++;
        if (this.stepInBar >= 16) {
          this.stepInBar = 0;
          this.barInPhrase++;

          if (this.looperMode === 'recording') {
            this.looperBarsRecorded++;
            if (this.looperBarsRecorded >= 4) {
              this.looperMode = this.loopEventCount > 0 ? 'playing' : 'idle';
              this.emitHarmonyTelemetry();
            }
          }

          if (this.barInPhrase >= 4) {
            this.barInPhrase = 0;
            this.sectionIdx = (this.sectionIdx + 1) % SECTIONS.length;
          }
        }
      }

      process(inputs, outputs) {
        const extIn = inputs[0];
        const extL = extIn && extIn[0] ? extIn[0] : null;

        const strOut = outputs[0];
        const bassOut = outputs[1];
        const drumOut = outputs[2];
        const padOut = outputs[3];
        const ambOut = outputs[4];

        if (!strOut || !strOut[0]) return true;

        const strL = strOut[0];
        const strR = strOut[1] || strOut[0];
        const bassL = bassOut && bassOut[0] ? bassOut[0] : null;
        const bassR = bassOut && bassOut[1] ? bassOut[1] : bassL;
        const drumL = drumOut && drumOut[0] ? drumOut[0] : null;
        const drumR = drumOut && drumOut[1] ? drumOut[1] : drumL;
        const padL = padOut && padOut[0] ? padOut[0] : null;
        const padR = padOut && padOut[1] ? padOut[1] : padL;
        const ambL = ambOut && ambOut[0] ? ambOut[0] : null;
        const ambR = ambOut && ambOut[1] ? ambOut[1] : ambL;

        const blockLen = strL.length;

        for (let i = 0; i < blockLen; i++) {
          this.rainGain += (this.targetRainGain - this.rainGain) * 0.0012;
          this.vinylGain += (this.targetVinylGain - this.vinylGain) * 0.0018;
          this.rhythmLevel += (this.targetRhythmLevel - this.rhythmLevel) * 0.002;
          this.guitarGenLevel += (this.targetGuitarGenLevel - this.guitarGenLevel) * 0.002;
          this.secretLevel += (this.targetSecretLevel - this.secretLevel) * 0.002;
          this.bendSemitones += (this.targetBendSemitones - this.bendSemitones) * 0.0035;
          this.vinylSpeed += (this.targetVinylSpeed - this.vinylSpeed) * 0.0025;

          // LFO Vibrato (~5.4 Hz) y LFO de filtro del Pad (~0.18 Hz)
          this.vibratoPhase += 5.4 / sampleRate;
          if (this.vibratoPhase >= 1) this.vibratoPhase -= 1;
          const vibratoLfo = Math.sin(this.vibratoPhase * 2 * Math.PI);

          this.padLfoPhase += 0.18 / sampleRate;
          if (this.padLfoPhase >= 1) this.padLfoPhase -= 1;
          const padFilterLfo = 0.5 + 0.5 * Math.sin(this.padLfoPhase * 2 * Math.PI);

          // Reloj maestro del Compositor Generativo
          this.stepSampleCounter++;
          if (this.stepSampleCounter >= this.samplesPer16th) {
            this.stepSampleCounter = 0;
            this.runGenerativeComposerStep();
          }

          // Reloj del Vinilo Gatefold
          if (this.vinylPlaying && Math.abs(this.vinylSpeed) > 0.05) {
            this.vinylStepCounter += Math.abs(this.vinylSpeed);
            const vinylInterval = Math.floor(sampleRate * 0.72);
            if (this.vinylStepCounter >= vinylInterval) {
              this.vinylStepCounter = 0;
              const chord = this.vinylChords[this.vinylGroove % this.vinylChords.length];
              const note = chord[this.vinylStep % chord.length] * Math.max(0.55, Math.min(1.45, Math.abs(this.vinylSpeed)));
              this.spawnVoice(note, 0.56, 0.9958, 0.48, 0, 0);
              this.vinylStep++;
            }
          }

          // Reloj del Walkman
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
              this.spawnVoice(f, this.tapeMode === 'rew' ? 0.32 : 0.64, 0.9945, this.tapeSide === 'A' ? 0.62 : 0.44, 0, 0);
              this.tapeStep++;
            }
          }

          // 1. Bus Cuerdas: Karplus-Strong + Allpass + Pitch-Bend/Vibrato + Resonador Modal
          let sumStrL = 0;
          let sumStrR = 0;

          for (let v = 0; v < MAX_VOICES; v++) {
            const voice = this.voices[v];
            if (!voice.active) continue;

            if (voice.delaySamples > 0) {
              voice.delaySamples--;
              continue;
            }

            let effDelay = voice.delayLen;
            let coeff = voice.allpassCoeff;
            const totalSemis = this.bendSemitones + (voice.vibratoDepth > 0 && voice.age > sampleRate * 0.12 ? vibratoLfo * voice.vibratoDepth : 0);

            if (Math.abs(totalSemis) > 0.004) {
              const bendRatio = Math.pow(2, totalSemis / 12);
              const bentPeriod = Math.max(6, Math.min(MAX_BUFFER_LEN - 6, (voice.basePeriod / bendRatio) - 0.5));
              effDelay = Math.floor(bentPeriod);
              const f = bentPeriod - effDelay;
              coeff = (1 - f) / (1 + f);
            }

            const idx = voice.writeIdx % effDelay;
            const rawSample = voice.buf[idx];

            const avg = 0.5 * (rawSample + voice.prevAvg) * voice.damping;
            voice.prevAvg = rawSample;

            const apOut = coeff * (avg - voice.allpassPrevOut) + voice.allpassPrevIn;
            voice.allpassPrevIn = avg;
            voice.allpassPrevOut = apOut;

            voice.buf[idx] = apOut;
            voice.writeIdx = (idx + 1) % effDelay;

            sumStrL += apOut * voice.panL;
            sumStrR += apOut * voice.panR;

            voice.age++;
            if (voice.age >= voice.maxAge) {
              voice.active = false;
            }
          }

          const monoStr = (sumStrL + sumStrR) * 0.5;
          let bodyColor = 0;
          if (this.bodyResonanceMix > 0.005) {
            const m1 = tickBiquad(this.bodyMode1, monoStr) * 1.4;
            const m2 = tickBiquad(this.bodyMode2, monoStr) * 1.1;
            const m3 = tickBiquad(this.bodyMode3, monoStr) * 0.8;
            bodyColor = (m1 + m2 + m3) * this.bodyResonanceMix;
          }

          strL[i] = (sumStrL + bodyColor) * 0.50;
          strR[i] = (sumStrR + bodyColor) * 0.50;

          // 2. Bus Bajo Analógico
          let bassSample = 0;
          if (this.rhythmLevel > 0.002 && this.bassEnv > 0.0005) {
            this.bassFreq += (this.bassTargetFreq - this.bassFreq) * 0.0045;
            this.bassPhase += this.bassFreq / sampleRate;
            if (this.bassPhase >= 1) this.bassPhase -= 1;

            const tri = 4 * Math.abs(this.bassPhase - 0.5) - 1;
            const sub = Math.sin(this.bassPhase * 2 * Math.PI);
            const rawBass = (tri * 0.58 + sub * 0.42) * this.bassEnv;
            this.bassLpState = this.bassLpState * 0.87 + rawBass * 0.13;
            bassSample = this.bassLpState * this.rhythmLevel * 0.62;
            this.bassEnv *= 0.99982;
          }
          if (bassL) bassL[i] = bassSample;
          if (bassR) bassR[i] = bassSample;

          // 3. Bus Batería Procedural
          let drumSampleL = 0;
          let drumSampleR = 0;
          if (this.rhythmLevel > 0.002) {
            let kickOut = 0;
            if (this.kickEnv > 0.0005) {
              const kFreq = 45 + 115 * this.kickPitchEnv;
              this.kickPhase += kFreq / sampleRate;
              if (this.kickPhase >= 1) this.kickPhase -= 1;
              kickOut = Math.tanh(Math.sin(this.kickPhase * 2 * Math.PI) * 1.6) * this.kickEnv * 0.68;
              this.kickEnv *= 0.99945;
              this.kickPitchEnv *= 0.9978;
            }

            let snareOut = 0;
            if (this.snareEnv > 0.0005) {
              this.snarePhase1 += 186 / sampleRate;
              this.snarePhase2 += 332 / sampleRate;
              if (this.snarePhase1 >= 1) this.snarePhase1 -= 1;
              if (this.snarePhase2 >= 1) this.snarePhase2 -= 1;

              const body = (Math.sin(this.snarePhase1 * 2 * Math.PI) * 0.6 + Math.sin(this.snarePhase2 * 2 * Math.PI) * 0.4) * this.snareToneEnv;
              const noise = Math.random() * 2 - 1;
              const hpNoise = 0.85 * (this.snareHpPrevOut + noise - this.snareHpPrevIn);
              this.snareHpPrevIn = noise;
              this.snareHpPrevOut = hpNoise;

              snareOut = (body * 0.42 + hpNoise * 0.58) * this.snareEnv * 0.52;
              this.snareEnv *= 0.99925;
              this.snareToneEnv *= 0.9985;
            }

            let hatOut = 0;
            if (this.hatEnv > 0.0005) {
              let metal = 0;
              for (let h = 0; h < 6; h++) {
                this.hatPhases[h] += this.hatFreqs[h] / sampleRate;
                if (this.hatPhases[h] >= 1) this.hatPhases[h] -= 1;
                metal += this.hatPhases[h] < 0.5 ? 1 : -1;
              }
              metal /= 6;
              const hpHat = 0.91 * (this.hatHpPrevOut + metal - this.hatHpPrevIn);
              this.hatHpPrevIn = metal;
              this.hatHpPrevOut = hpHat;

              hatOut = hpHat * this.hatEnv * 0.28;
              this.hatEnv *= this.hatDecay;
            }

            let crashOut = 0;
            if (this.crashEnv > 0.0005) {
              const cNoise = Math.random() * 2 - 1;
              const hpCrash = 0.93 * (this.crashHpPrevOut + cNoise - this.crashHpPrevIn);
              this.crashHpPrevIn = cNoise;
              this.crashHpPrevOut = hpCrash;
              crashOut = hpCrash * this.crashEnv * 0.34;
              this.crashEnv *= 0.99986;
            }

            drumSampleL = kickOut + snareOut * 0.96 + hatOut * 0.85 + crashOut * 1.12;
            drumSampleR = kickOut + snareOut * 1.04 + hatOut * 1.15 + crashOut * 0.88;
          }
          if (drumL) drumL[i] = drumSampleL;
          if (drumR) drumR[i] = drumSampleR;

          // 4. Bus Pad Polifónico Analógico (4 Voces Detuned + Chamberlin SVF Low-Pass)
          let padSampleL = 0;
          let padSampleR = 0;
          if (this.secretLevel > 0.004) {
            let rawPadL = 0;
            let rawPadR = 0;
            for (let p = 0; p < 4; p++) {
              this.padFreqs[p] += (this.padTargetFreqs[p] - this.padFreqs[p]) * 0.0008;
              const fA = this.padFreqs[p] * 0.9965;
              const fB = this.padFreqs[p] * 1.0038;

              this.padPhasesA[p] += fA / sampleRate;
              this.padPhasesB[p] += fB / sampleRate;
              if (this.padPhasesA[p] >= 1) this.padPhasesA[p] -= 1;
              if (this.padPhasesB[p] >= 1) this.padPhasesB[p] -= 1;

              const sawA = 2 * this.padPhasesA[p] - 1;
              const triB = 4 * Math.abs(this.padPhasesB[p] - 0.5) - 1;
              const voiceSig = (sawA * 0.45 + triB * 0.55) * 0.22;

              if (p % 2 === 0) {
                rawPadL += voiceSig * 1.08;
                rawPadR += voiceSig * 0.82;
              } else {
                rawPadL += voiceSig * 0.82;
                rawPadR += voiceSig * 1.08;
              }
            }

            // Filtro Chamberlin SVF con corte modulado por LFO (520 Hz - 1480 Hz)
            const cutoff = 520 + padFilterLfo * (620 + this.secretLevel * 460);
            const svfF = 2 * Math.sin((Math.PI * Math.min(cutoff, sampleRate * 0.22)) / sampleRate);
            const svfQ = 0.62;

            const highL = rawPadL - this.padSvfLowL - svfQ * this.padSvfBandL;
            this.padSvfBandL += svfF * highL;
            this.padSvfLowL += svfF * this.padSvfBandL;

            const highR = rawPadR - this.padSvfLowR - svfQ * this.padSvfBandR;
            this.padSvfBandR += svfF * highR;
            this.padSvfLowR += svfF * this.padSvfBandR;

            padSampleL = this.padSvfLowL * this.secretLevel * 0.52;
            padSampleR = this.padSvfLowR * this.secretLevel * 0.52;
          }
          if (padL) padL[i] = padSampleL;
          if (padR) padR[i] = padSampleR;

          // 5. Bus Ambiente con Sidechain Cruzado Total (Banda + Pad + Pista Externa .mp3)
          const extEnergy = extL ? Math.abs(extL[i]) * 1.6 : 0;
          const transientEnergy = Math.min(
            1,
            Math.abs(strL[i]) * 1.65 +
            Math.abs(bassSample) * 1.25 +
            Math.abs(drumSampleL) * 1.75 +
            Math.abs(padSampleL) * 0.85 +
            extEnergy
          );

          if (transientEnergy > this.sidechainEnv) {
            this.sidechainEnv += (transientEnergy - this.sidechainEnv) * 0.022;
          } else {
            this.sidechainEnv += (transientEnergy - this.sidechainEnv) * 0.00045;
          }
          const duckFactor = Math.max(0.36, 1.0 - this.sidechainEnv * 0.60);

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

          if (ambL) ambL[i] = (rainSample + vinylSample) * duckFactor;
          if (ambR) ambR[i] = (rainSample * 0.95 + vinylSample) * duckFactor;
        }

        return true;
      }
    }

    registerProcessor('rock-dsp-engine-v5', RockDspEngineV5Processor);
  `;

  class RockAudioEngine {
    constructor() {
      this.ctx = null;
      this.workletNode = null;
      this.isReady = false;
      this.initPromise = null;
      this.isMuted = false;

      // 6 Buses independientes + Mastering Mid/Side + Soft-Clipper
      this.masterBus = null;
      this.masterCompressor = null;
      this.masterLimiter = null;
      this.sideGainL = null;
      this.sideGainR = null;

      this.musicBus = null;
      this.bassBus = null;
      this.drumBus = null;
      this.padBus = null;
      this.ambientBus = null;
      this.foleyBus = null;

      // Cadena de Guitarra & Efectos Espaciales Estéreo
      this.pickupFilter = null;
      this.driveNode = null;
      this.reverbSend = null;
      this.drumReverbSend = null;
      this.padReverbSend = null;
      this.chorusWetGain = null;
      this.pingPongSend = null;
      this.delayNodeL = null;
      this.delayNodeR = null;
      this.spatialEnabled = true;
      this.wideStereoEnabled = true;

      // Analizadores FFT
      this.masterAnalyser = null;
      this.musicAnalyser = null;
      this.freqData = null;
      this.musicFreqData = null;
      this.mediaAttached = false;

      // Telemetría armónica y de Looper en vivo
      this.harmonyInfo = {
        bankName: 'Neon Rock (Em)',
        chordSymbol: 'Em9',
        bar: 1,
        bpm: 112,
        section: 'VERSE',
        looperMode: 'idle',
        loopEventCount: 0
      };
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

        // 1. Etapa de Mastering: Matriz Estéreo Mid/Side -> Compresor -> Brickwall Soft-Clipper -> Analyser
        const msInput = this.ctx.createGain();
        const msSplitter = this.ctx.createChannelSplitter(2);
        const msMerger = this.ctx.createChannelMerger(2);

        const midSum = this.ctx.createGain();
        midSum.gain.value = 0.5;
        const midGain = this.ctx.createGain();
        midGain.gain.value = 1.0;

        const sideDiff = this.ctx.createGain();
        sideDiff.gain.value = 0.5;
        const sideInvertR = this.ctx.createGain();
        sideInvertR.gain.value = -1.0;

        this.sideGainL = this.ctx.createGain();
        this.sideGainR = this.ctx.createGain();
        this.sideGainL.gain.value = 1.38;
        this.sideGainR.gain.value = -1.38;

        msInput.connect(msSplitter);
        // Mid = 0.5 * (L + R)
        msSplitter.connect(midSum, 0);
        msSplitter.connect(midSum, 1);
        midSum.connect(midGain);
        midGain.connect(msMerger, 0, 0);
        midGain.connect(msMerger, 0, 1);

        // Side = 0.5 * (L - R)
        msSplitter.connect(sideDiff, 0);
        msSplitter.connect(sideInvertR, 1);
        sideInvertR.connect(sideDiff);
        sideDiff.connect(this.sideGainL);
        sideDiff.connect(this.sideGainR);
        this.sideGainL.connect(msMerger, 0, 0);
        this.sideGainR.connect(msMerger, 0, 1);

        this.masterCompressor = this.ctx.createDynamicsCompressor();
        this.masterCompressor.threshold.value = -14;
        this.masterCompressor.knee.value = 16;
        this.masterCompressor.ratio.value = 4.5;
        this.masterCompressor.attack.value = 0.003;
        this.masterCompressor.release.value = 0.16;

        this.masterLimiter = this.ctx.createWaveShaper();
        this.masterLimiter.curve = this._createMasterLimiterCurve();
        this.masterLimiter.oversample = '2x';

        this.masterBus = this.ctx.createGain();
        this.masterBus.gain.value = this.isMuted ? 0 : 0.90;

        this.masterAnalyser = this.ctx.createAnalyser();
        this.masterAnalyser.fftSize = 256;
        this.masterAnalyser.smoothingTimeConstant = 0.80;
        this.freqData = new Uint8Array(this.masterAnalyser.frequencyBinCount);

        msMerger.connect(this.masterCompressor);
        this.masterCompressor.connect(this.masterLimiter);
        this.masterLimiter.connect(this.masterBus);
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
        this.musicAnalyser.connect(msInput);

        this.bassBus = this.ctx.createGain();
        this.bassBus.gain.value = 1.05;
        this.bassBus.connect(msInput);

        this.drumBus = this.ctx.createGain();
        this.drumBus.gain.value = 1.02;
        this.drumBus.connect(msInput);

        this.padBus = this.ctx.createGain();
        this.padBus.gain.value = 0.95;
        this.padBus.connect(msInput);

        this.ambientBus = this.ctx.createGain();
        this.ambientBus.gain.value = 0.92;
        this.ambientBus.connect(msInput);

        this.foleyBus = this.ctx.createGain();
        this.foleyBus.gain.value = 0.85;
        this.foleyBus.connect(msInput);

        // 3. Reverberación de Estudio (Convolver estéreo)
        const studioConvolver = this.ctx.createConvolver();
        studioConvolver.buffer = this._buildRoomImpulse(1.65, 2.6);

        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.24;
        this.reverbSend.connect(studioConvolver);

        this.drumReverbSend = this.ctx.createGain();
        this.drumReverbSend.gain.value = 0.14;
        this.drumBus.connect(this.drumReverbSend);
        this.drumReverbSend.connect(studioConvolver);

        this.padReverbSend = this.ctx.createGain();
        this.padReverbSend.gain.value = 0.36;
        this.padBus.connect(this.padReverbSend);
        this.padReverbSend.connect(studioConvolver);

        studioConvolver.connect(msInput);

        // 4. Cadena de Amplificador + Stereo BBD Chorus + Ping-Pong Delay 1/8 Dotted
        this.pickupFilter = this.ctx.createBiquadFilter();
        this.pickupFilter.type = 'peaking';
        this.pickupFilter.frequency.value = 2150;
        this.pickupFilter.Q.value = 1.1;
        this.pickupFilter.gain.value = 3.6;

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
        cabLp.frequency.value = 4900;

        this.pickupFilter.connect(this.driveNode);
        this.driveNode.connect(cabHp);
        cabHp.connect(cabResonance);
        cabResonance.connect(cabLp);
        cabLp.connect(this.musicBus);
        cabLp.connect(this.reverbSend);

        // 4a. Stereo BBD Analog Chorus
        const chorusDelayL = this.ctx.createDelay(0.1);
        const chorusDelayR = this.ctx.createDelay(0.1);
        chorusDelayL.delayTime.value = 0.015;
        chorusDelayR.delayTime.value = 0.021;

        const chorusLfo = this.ctx.createOscillator();
        chorusLfo.type = 'sine';
        chorusLfo.frequency.value = 0.62;

        const chorusDepthL = this.ctx.createGain();
        const chorusDepthR = this.ctx.createGain();
        chorusDepthL.gain.value = 0.0026;
        chorusDepthR.gain.value = -0.0026;

        chorusLfo.connect(chorusDepthL);
        chorusLfo.connect(chorusDepthR);
        chorusDepthL.connect(chorusDelayL.delayTime);
        chorusDepthR.connect(chorusDelayR.delayTime);
        chorusLfo.start();

        const chorusMerger = this.ctx.createChannelMerger(2);
        this.chorusWetGain = this.ctx.createGain();
        this.chorusWetGain.gain.value = 0.24;

        cabLp.connect(chorusDelayL);
        cabLp.connect(chorusDelayR);
        chorusDelayL.connect(chorusMerger, 0, 0);
        chorusDelayR.connect(chorusMerger, 0, 1);
        chorusMerger.connect(this.chorusWetGain);
        this.chorusWetGain.connect(this.musicBus);

        // 4b. Tempo-Synced Stereo Ping-Pong Delay (1/8 Dotted)
        const dottedEighthSec = (60 / this.harmonyInfo.bpm) * 0.75;
        this.pingPongSend = this.ctx.createGain();
        this.pingPongSend.gain.value = 0.26;

        this.delayNodeL = this.ctx.createDelay(2.0);
        this.delayNodeR = this.ctx.createDelay(2.0);
        this.delayNodeL.delayTime.value = dottedEighthSec;
        this.delayNodeR.delayTime.value = dottedEighthSec;

        const fbFilterL = this.ctx.createBiquadFilter();
        const fbFilterR = this.ctx.createBiquadFilter();
        fbFilterL.type = 'lowpass';
        fbFilterR.type = 'lowpass';
        fbFilterL.frequency.value = 2600;
        fbFilterR.frequency.value = 2600;

        const fbGainL = this.ctx.createGain();
        const fbGainR = this.ctx.createGain();
        fbGainL.gain.value = 0.34;
        fbGainR.gain.value = 0.34;

        const ppMerger = this.ctx.createChannelMerger(2);

        cabLp.connect(this.pingPongSend);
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

        // 5. Instanciar AudioWorklet v5 (1 entrada de análisis + 5 salidas estéreo)
        if (this.ctx.audioWorklet) {
          try {
            const blob = new Blob([WORKLET_PROCESSOR_CODE], { type: 'application/javascript' });
            const url = URL.createObjectURL(blob);
            await this.ctx.audioWorklet.addModule(url);
            URL.revokeObjectURL(url);

            this.workletNode = new AudioWorkletNode(this.ctx, 'rock-dsp-engine-v5', {
              numberOfInputs: 1,
              numberOfOutputs: 5,
              outputChannelCount: [2, 2, 2, 2, 2]
            });

            this.workletNode.port.onmessage = (e) => {
              const d = e.data || {};
              if (d.type === 'telemetry') {
                const newBpm = d.bpm || this.harmonyInfo.bpm;
                if (newBpm !== this.harmonyInfo.bpm) {
                  this._syncSpatialDelayToBpm(newBpm);
                }
                this.harmonyInfo = {
                  bankName: d.bankName || this.harmonyInfo.bankName,
                  chordSymbol: d.chordSymbol || this.harmonyInfo.chordSymbol,
                  bar: d.bar || this.harmonyInfo.bar,
                  bpm: newBpm,
                  section: d.section || this.harmonyInfo.section,
                  looperMode: d.looperMode || this.harmonyInfo.looperMode,
                  loopEventCount: typeof d.loopEventCount === 'number' ? d.loopEventCount : this.harmonyInfo.loopEventCount
                };
              }
            };

            this.workletNode.connect(this.pickupFilter, 0); // Bus 0: Cuerdas + Looper + Cuerpo Modal
            this.workletNode.connect(this.bassBus, 1);      // Bus 1: Bajo
            this.workletNode.connect(this.drumBus, 2);      // Bus 2: Batería + Crash
            this.workletNode.connect(this.padBus, 3);       // Bus 3: Pad Polifónico Analógico
            this.workletNode.connect(this.ambientBus, 4);   // Bus 4: Ambiente + Sidechain Total
          } catch (err) {
            console.warn('[RockAudioEngine v5] Fallback activado:', err);
          }
        }

        this.isReady = true;
        return this.ctx;
      })();

      return this.initPromise;
    }

    _syncSpatialDelayToBpm(bpm) {
      if (!this.ctx || !this.delayNodeL || !this.delayNodeR) return;
      const dottedSec = (60 / bpm) * 0.75;
      const now = this.ctx.currentTime;
      this.delayNodeL.delayTime.setTargetAtTime(dottedSec, now, 0.05);
      this.delayNodeR.delayTime.setTargetAtTime(dottedSec, now, 0.05);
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

    _createMasterLimiterCurve() {
      const samples = 16384;
      const curve = new Float32Array(samples);
      const norm = Math.tanh(1.35);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * 1.35) / norm;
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
        // Conectar también a la entrada de análisis sidechain del AudioWorklet (sin bucle)
        if (this.workletNode) {
          try { src.connect(this.workletNode, 0, 0); } catch (e) {}
        }
        this.mediaAttached = true;
      } catch (e) {}
    }

    setWideStereo(enabled) {
      this.wideStereoEnabled = Boolean(enabled);
      if (!this.ctx || !this.sideGainL || !this.sideGainR) return;
      const w = this.wideStereoEnabled ? 1.38 : 1.0;
      const now = this.ctx.currentTime;
      this.sideGainL.gain.setTargetAtTime(w, now, 0.04);
      this.sideGainR.gain.setTargetAtTime(-w, now, 0.04);
    }

    setSpatialEffects(enabled) {
      this.spatialEnabled = Boolean(enabled);
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.chorusWetGain) {
        this.chorusWetGain.gain.setTargetAtTime(this.spatialEnabled ? 0.24 : 0, now, 0.04);
      }
      if (this.pingPongSend) {
        this.pingPongSend.gain.setTargetAtTime(this.spatialEnabled ? 0.26 : 0, now, 0.04);
      }
    }

    async setBodyResonance(mix = 0.28) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'bodyResonance', mix });
      }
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
          brightness: options.brightness ?? 0.60,
          vibrato: options.vibrato ?? 0,
          recordable: options.recordable !== false
        });
      }
    }

    async strumChord(freqs = [164.81, 246.94, 329.63, 415.30], spacingMs = 40, options = {}) {
      await this.init();
      if (!this.ctx || this.isMuted) return;
      if (this.ctx.state === 'suspended') await this.ctx.resume().catch(() => {});

      if (this.workletNode) {
        this.workletNode.port.postMessage({
          type: 'strum',
          freqs,
          spacingMs,
          velocity: options.velocity ?? 0.84,
          brightness: options.brightness ?? 0.58,
          recordable: options.recordable !== false
        });
      }
    }

    async toggleLooperRecord() {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'looperToggle' });
      }
    }

    async clearLooper() {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'looperClear' });
      }
    }

    async cycleArrangementSection() {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'cycleSection' });
      }
    }

    async improviseProgression(bankKey = null) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'improviseBank', bank: bankKey });
      }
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