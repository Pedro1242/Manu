/**
 * RockAudioEngine v6.0 — Modelado Físico de Guitarra Cálida & Estudio Analógico (Anti-Polifónico)
 * - Excitación física de púa (Raised-Cosine Plectrum) + amortiguación de 2 polos (sin ruido metálico).
 * - Gabinete 4x12 con corte analógico en 2.8 kHz para timbre real de guitarra eléctrica.
 * - Sub-Pad analógico senoidal oscuro (< 480 Hz) sin ondas diente de sierra.
 * - Live Overdub Looper Sample-Accurate de 4 compases + Matriz Estéreo Mid/Side + Soft-Clipper.
 */
(function (global) {
  'use strict';

  const WORKLET_PROCESSOR_CODE = `
    const MAX_VOICES = 14;
    const MAX_BUFFER_LEN = 2600;
    const MAX_LOOP_EVENTS = 128;
    const SECTIONS = ['VERSE', 'CHORUS', 'SOLO', 'CHORUS'];

    // Registros reales de guitarra eléctrica (82 Hz - 330 Hz, sin octavas agudas tipo ringtone)
    const HARMONIC_BANKS = {
      neon_rock: {
        name: 'Neon Rock (Em)',
        bpm: 108,
        chords: [
          {
            symbol: 'Em9',
            bass: [82.41, 123.47, 164.81, 146.83],
            pad: [82.41, 123.47, 164.81, 196.00],
            scale: [164.81, 185.00, 196.00, 220.00, 246.94, 293.66, 329.63]
          },
          {
            symbol: 'Cmaj7',
            bass: [65.41, 98.00, 130.81, 123.47],
            pad: [65.41, 98.00, 130.81, 164.81],
            scale: [164.81, 196.00, 220.00, 246.94, 261.63, 293.66, 329.63]
          },
          {
            symbol: 'G6',
            bass: [98.00, 146.83, 196.00, 164.81],
            pad: [98.00, 123.47, 164.81, 196.00],
            scale: [146.83, 164.81, 196.00, 220.00, 246.94, 293.66, 329.63]
          },
          {
            symbol: 'Dsus4',
            bass: [73.42, 110.00, 146.83, 92.50],
            pad: [73.42, 110.00, 146.83, 196.00],
            scale: [146.83, 164.81, 185.00, 196.00, 220.00, 246.94, 293.66]
          }
        ]
      },
      midnight_ballad: {
        name: 'Balada Íntima (Am)',
        bpm: 90,
        chords: [
          {
            symbol: 'Am9',
            bass: [55.00, 82.41, 110.00, 98.00],
            pad: [55.00, 110.00, 130.81, 164.81],
            scale: [110.00, 123.47, 130.81, 146.83, 164.81, 196.00, 220.00]
          },
          {
            symbol: 'Fmaj7',
            bass: [87.31, 130.81, 174.61, 164.81],
            pad: [87.31, 110.00, 130.81, 164.81],
            scale: [130.81, 146.83, 164.81, 174.61, 196.00, 220.00, 261.63]
          },
          {
            symbol: 'Cmaj9',
            bass: [65.41, 98.00, 130.81, 123.47],
            pad: [65.41, 98.00, 130.81, 146.83],
            scale: [130.81, 146.83, 164.81, 196.00, 220.00, 246.94, 261.63]
          },
          {
            symbol: 'E7sus4',
            bass: [82.41, 123.47, 164.81, 73.42],
            pad: [82.41, 110.00, 146.83, 207.65],
            scale: [123.47, 146.83, 164.81, 207.65, 220.00, 246.94, 293.66]
          }
        ]
      },
      velvet_drive: {
        name: 'Velvet Drive (Dm)',
        bpm: 116,
        chords: [
          {
            symbol: 'Dm9',
            bass: [73.42, 110.00, 146.83, 130.81],
            pad: [73.42, 110.00, 164.81, 174.61],
            scale: [146.83, 164.81, 174.61, 196.00, 220.00, 261.63, 293.66]
          },
          {
            symbol: 'Bbmaj7',
            bass: [58.27, 87.31, 116.54, 110.00],
            pad: [58.27, 87.31, 110.00, 146.83],
            scale: [146.83, 174.61, 196.00, 220.00, 233.08, 261.63, 293.66]
          },
          {
            symbol: 'F6',
            bass: [87.31, 130.81, 174.61, 146.83],
            pad: [87.31, 110.00, 146.83, 174.61],
            scale: [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66]
          },
          {
            symbol: 'A7alt',
            bass: [55.00, 82.41, 110.00, 77.78],
            pad: [55.00, 82.41, 138.59, 174.61],
            scale: [110.00, 130.81, 138.59, 164.81, 174.61, 196.00, 220.00]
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

    class RockDspEngineV6Processor extends AudioWorkletProcessor {
      constructor() {
        super();

        // 1. Pool estático de 14 cuerdas físicas con excitación de púa cálida y doble polo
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
            prevAvg1: 0,
            prevAvg2: 0,
            allpassCoeff: 0,
            allpassPrevIn: 0,
            allpassPrevOut: 0,
            damping: 0.9962,
            vibratoDepth: 0,
            panL: i % 2 === 0 ? 0.92 : 0.80,
            panR: i % 2 === 0 ? 0.80 : 0.92,
            age: 0,
            maxAge: 210000
          };
        }

        // 2. Live Overdub Looper Sample-Accurate (Zero-Allocation Pool)
        this.looperMode = 'idle';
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
            damping: 0.9962,
            brightness: 0.34
          };
        }

        // 3. Resonador de madera/cuerpo de guitarra eléctrica (3 formantes cálidos)
        this.bodyResonanceMix = 0.32;
        this.bodyMode1 = createBiquadBpf(112, 5.5, sampleRate);
        this.bodyMode2 = createBiquadBpf(224, 6.2, sampleRate);
        this.bodyMode3 = createBiquadBpf(410, 6.8, sampleRate);

        // 4. Sub-Pad Analógico Oscuro (4 voces senoidales + armónico 2º suave, sin sawtooth)
        this.padFreqs = new Float32Array([82.41, 123.47, 164.81, 196.00]);
        this.padTargetFreqs = new Float32Array([82.41, 123.47, 164.81, 196.00]);
        this.padPhasesA = new Float32Array(4);
        this.padPhasesB = new Float32Array(4);
        this.padLfoPhase = 0;
        this.padLpL = 0;
        this.padLpR = 0;

        // 5. Niveles suavizados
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

        this.bendSemitones = 0;
        this.targetBendSemitones = 0;
        this.palmMute = false;
        this.vibratoPhase = 0;

        // 6. Compositor Generativo
        this.bankKey = 'neon_rock';
        this.bpm = HARMONIC_BANKS.neon_rock.bpm;
        this.samplesPer16th = Math.floor((sampleRate * 60) / (this.bpm * 4));
        this.stepSampleCounter = 0;
        this.stepInBar = 0;
        this.barInPhrase = 0;
        this.sectionIdx = 0;
        this.melodyScaleIdx = 2;

        // 7. Bajo Analógico Sub-Warm
        this.bassPhase = 0;
        this.bassFreq = 82.41;
        this.bassTargetFreq = 82.41;
        this.bassEnv = 0;
        this.bassLpState = 0;

        // 8. Batería Orgánica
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
        this.hatDecay = 0.9962;
        this.hatPhases = new Float32Array(6);
        this.hatFreqs = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0];
        this.hatHpPrevIn = 0;
        this.hatHpPrevOut = 0;

        this.crashEnv = 0;
        this.crashHpPrevIn = 0;
        this.crashHpPrevOut = 0;

        // 9. Vinilo (fritura analógica + pulso cálido sutil) y Walkman (piano eléctrico lo-fi)
        this.vinylPlaying = false;
        this.vinylGroove = 0;
        this.vinylSpeed = 1.0;
        this.targetVinylSpeed = 1.0;
        this.vinylRumblePhase = 0;

        this.tapeMode = 'stop';
        this.tapeSide = 'A';
        this.tapeStepCounter = 0;
        this.tapeStep = 0;
        this.tapeSideA = [110.00, 130.81, 146.83, 164.81, 146.83, 130.81];
        this.tapeSideB = [130.81, 164.81, 196.00, 220.00, 196.00, 164.81];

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
            const damp = msg.damping ?? (this.palmMute ? 0.976 : 0.9964);
            const bright = msg.brightness ?? 0.34;
            this.spawnVoice(freq, vel, damp, bright, 0, msg.vibrato ?? 0);
            if (msg.recordable !== false) {
              this.recordLoopEvent(freq, vel, damp, bright, 0);
            }
            break;
          }
          case 'strum': {
            const freqs = msg.freqs || [];
            const spacingSamples = Math.floor(((msg.spacingMs || 44) / 1000) * sampleRate);
            const damp = this.palmMute ? 0.977 : 0.9964;
            const bright = msg.brightness ?? 0.32;
            for (let i = 0; i < freqs.length; i++) {
              const vel = (msg.velocity ?? 0.82) * (1 - i * 0.05);
              const delay = i * spacingSamples;
              this.spawnVoice(freqs[i], vel, damp, bright, delay, 0);
              if (msg.recordable !== false) {
                this.recordLoopEvent(freqs[i], vel, damp, bright, delay);
              }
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
            this.bodyResonanceMix = Math.max(0, Math.min(0.65, msg.mix ?? 0.32));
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
              this.crashEnv = 0.72 * this.targetRhythmLevel;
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
            if (typeof msg.groove === 'number') this.vinylGroove = msg.groove;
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
        const clamped = Math.max(45, Math.min(1400, freq));
        const exactPeriod = Math.min(MAX_BUFFER_LEN - 6, sampleRate / clamped);
        const netDelay = Math.max(4, exactPeriod - 0.8);
        const intDelay = Math.floor(netDelay);
        const frac = netDelay - intDelay;

        voice.basePeriod = exactPeriod;
        voice.delayLen = intDelay;
        voice.allpassCoeff = (1 - frac) / (1 + frac);
      }

      /**
       * Excitación física de púa (Raised-Cosine Plectrum + micro-textura filtrada)
       * Elimina el sonido metálico/polifónico producido por ruido blanco puro.
       */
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
        target.prevAvg1 = 0;
        target.prevAvg2 = 0;
        target.allpassPrevIn = 0;
        target.allpassPrevOut = 0;
        target.damping = damping;
        target.vibratoDepth = vibratoDepth;
        target.age = 0;
        target.maxAge = Math.floor(sampleRate * (this.palmMute ? 1.1 : 4.2));

        const len = target.delayLen;
        const pickWidth = Math.max(6, Math.floor(len * 0.42));
        const pickPos = Math.max(2, Math.floor(len * 0.24));
        const buf = target.buf;
        const lpAlpha = Math.max(0.14, Math.min(0.45, brightness * 0.55));
        let prev = 0;

        for (let i = 0; i < len; i++) {
          // Pulso suave de púa en el primer tramo + micro-textura de cuerda entorchada
          const plectrum = i < pickWidth
            ? Math.sin((Math.PI * i) / pickWidth) * 0.82
            : 0;
          const grit = (Math.random() * 2 - 1) * 0.28;
          const raw = (plectrum + grit) * velocity;
          prev = prev * (1 - lpAlpha) + raw * lpAlpha;
          buf[i] = prev;
        }

        // Filtro peine de posición de pastilla (simula pastilla de mástil/puente)
        for (let i = len - 1; i >= pickPos; i--) {
          buf[i] -= buf[i - pickPos] * 0.48;
        }
      }

      runGenerativeComposerStep() {
        const bank = HARMONIC_BANKS[this.bankKey];
        const chord = bank.chords[this.barInPhrase % bank.chords.length];
        const section = SECTIONS[this.sectionIdx];
        const step = this.stepInBar;
        const isTurnaroundBar = (this.barInPhrase % 4) === 3;

        if (step === 0) {
          for (let p = 0; p < 4; p++) {
            this.padTargetFreqs[p] = chord.pad[p] || chord.bass[p];
          }
          this.emitHarmonyTelemetry();

          if (this.barInPhrase === 0 && (section === 'CHORUS' || section === 'SOLO') && this.targetRhythmLevel > 0.1) {
            this.crashEnv = 0.72 * this.targetRhythmLevel;
          }
        }

        // Disparar eventos grabados en el Live Overdub Looper
        if ((this.looperMode === 'playing' || this.looperMode === 'overdub') && this.loopEventCount > 0) {
          const curBar = this.barInPhrase % 4;
          for (let i = 0; i < MAX_LOOP_EVENTS; i++) {
            const ev = this.loopEvents[i];
            if (ev.active && ev.bar === curBar && ev.step === step) {
              this.spawnVoice(ev.freq, ev.velocity * 0.90, ev.damping, ev.brightness, ev.sampleOffset, 0);
            }
          }
        }

        // A. Sección Rítmica Generativa (Bajo + Batería)
        if (this.targetRhythmLevel > 0.04) {
          const rLvl = this.targetRhythmLevel;
          const intensity = section === 'VERSE' ? 0.76 : (section === 'CHORUS' ? 0.96 : 0.88);

          if (step === 0) {
            this.bassTargetFreq = chord.bass[0];
            this.bassEnv = 0.95 * intensity;
          } else if (step === 6 && section !== 'VERSE') {
            this.bassTargetFreq = chord.bass[1];
            this.bassEnv = 0.72 * intensity;
          } else if (step === 8) {
            this.bassTargetFreq = section === 'CHORUS' ? chord.bass[2] : chord.bass[0];
            this.bassEnv = 0.85 * intensity;
          } else if (step === 14 && isTurnaroundBar) {
            this.bassTargetFreq = chord.bass[3];
            this.bassEnv = 0.78 * intensity;
          }

          const kickHit = (step === 0 || step === 8) ||
            (section === 'CHORUS' && step === 10);
          if (kickHit) {
            this.kickEnv = 0.95 * rLvl * intensity;
            this.kickPitchEnv = 1.0;
            this.kickPhase = 0;
          }

          if (step === 4 || step === 12) {
            this.snareEnv = 0.88 * rLvl * intensity;
            this.snareToneEnv = 1.0;
          } else if (isTurnaroundBar && step === 14) {
            this.snareEnv = 0.58 * rLvl;
            this.snareToneEnv = 0.65;
          }

          if (step % 2 === 0) {
            const isOpenHat = (section === 'CHORUS' && step % 4 === 2);
            this.hatEnv = (step % 4 === 0 ? 0.44 : 0.26) * rLvl * intensity;
            this.hatDecay = isOpenHat ? 0.99925 : 0.9960;
          }
        }

        // B. Fraseo Espaciado de Guitarra Eléctrica (sin plinkeo rápido tipo ringtone)
        if (this.targetGuitarGenLevel > 0.08) {
          const gLvl = this.targetGuitarGenLevel;

          // Power-chord cálido en el tiempo 1 del Estribillo
          if (section === 'CHORUS' && step === 0) {
            const rootFreq = chord.bass[0] * 2; // E3 (164 Hz) aprox
            const fifthFreq = rootFreq * 1.498;
            this.spawnVoice(rootFreq, 0.54 * gLvl, 0.9966, 0.36, 0, 0);
            this.spawnVoice(fifthFreq, 0.46 * gLvl, 0.9966, 0.36, Math.floor(sampleRate * 0.028), 0);
          }

          // Notas melódicas sostenidas y con espacio entre frases
          const shouldPlayNote =
            (section === 'VERSE' && (step === 0 || step === 10) && Math.random() < 0.75) ||
            (section === 'CHORUS' && (step === 6 || step === 12) && Math.random() < 0.65) ||
            (section === 'SOLO' && (step % 4 === 0 || step === 10) && Math.random() < 0.78);

          if (shouldPlayNote) {
            const scale = chord.scale;
            if (step === 0) {
              this.melodyScaleIdx = [0, 2, 4][Math.floor(Math.random() * 3)];
            } else {
              const delta = [-1, 1, 2][Math.floor(Math.random() * 3)];
              this.melodyScaleIdx = Math.max(0, Math.min(scale.length - 1, this.melodyScaleIdx + delta));
            }

            const freq = scale[this.melodyScaleIdx];
            const humanVel = (0.42 + gLvl * 0.40) * (0.90 + Math.random() * 0.16);
            const vib = section === 'SOLO' ? 0.24 : 0.08;
            this.spawnVoice(
              freq,
              humanVel,
              this.palmMute ? 0.976 : 0.9966,
              0.30 + gLvl * 0.22,
              0,
              vib
            );
          }
        }

        // Avanzar reloj musical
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

          this.vibratoPhase += 5.2 / sampleRate;
          if (this.vibratoPhase >= 1) this.vibratoPhase -= 1;
          const vibratoLfo = Math.sin(this.vibratoPhase * 2 * Math.PI);

          this.padLfoPhase += 0.14 / sampleRate;
          if (this.padLfoPhase >= 1) this.padLfoPhase -= 1;
          const padBreathLfo = 0.85 + 0.15 * Math.sin(this.padLfoPhase * 2 * Math.PI);

          // Reloj maestro
          this.stepSampleCounter++;
          if (this.stepSampleCounter >= this.samplesPer16th) {
            this.stepSampleCounter = 0;
            this.runGenerativeComposerStep();
          }

          // Walkman: pulso cálido lo-fi cada 0.55 s (sin velocidad acelerada estridente)
          if (this.tapeMode === 'play' || this.tapeMode === 'rew') {
            this.tapeStepCounter++;
            const interval = this.tapeMode === 'rew'
              ? Math.floor(sampleRate * 0.18)
              : Math.floor(sampleRate * (this.tapeSide === 'A' ? 0.54 : 0.64));
            if (this.tapeStepCounter >= interval) {
              this.tapeStepCounter = 0;
              const seq = this.tapeSide === 'A' ? this.tapeSideA : this.tapeSideB;
              const mult = this.tapeMode === 'rew' ? 1.35 : 1.0;
              const f = seq[this.tapeStep % seq.length] * mult;
              this.spawnVoice(f, this.tapeMode === 'rew' ? 0.24 : 0.52, 0.9955, 0.26, 0, 0);
              this.tapeStep++;
            }
          }

          // 1. Bus Cuerdas: Waveguide de doble polo (apaga agudos metálicos como cuerda real)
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
            const totalSemis = this.bendSemitones + (voice.vibratoDepth > 0 && voice.age > sampleRate * 0.15 ? vibratoLfo * voice.vibratoDepth : 0);

            if (Math.abs(totalSemis) > 0.004) {
              const bendRatio = Math.pow(2, totalSemis / 12);
              const bentPeriod = Math.max(6, Math.min(MAX_BUFFER_LEN - 6, (voice.basePeriod / bendRatio) - 0.8));
              effDelay = Math.floor(bentPeriod);
              const f = bentPeriod - effDelay;
              coeff = (1 - f) / (1 + f);
            }

            const idx = voice.writeIdx % effDelay;
            const rawSample = voice.buf[idx];

            // Filtro de bucle de 2 polos (0.25*x[n] + 0.5*x[n-1] + 0.25*x[n-2]) para calidez analógica
            const twoPoleAvg = (0.25 * rawSample + 0.50 * voice.prevAvg1 + 0.25 * voice.prevAvg2) * voice.damping;
            voice.prevAvg2 = voice.prevAvg1;
            voice.prevAvg1 = rawSample;

            const apOut = coeff * (twoPoleAvg - voice.allpassPrevOut) + voice.allpassPrevIn;
            voice.allpassPrevIn = twoPoleAvg;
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
            const m1 = tickBiquad(this.bodyMode1, monoStr) * 1.45;
            const m2 = tickBiquad(this.bodyMode2, monoStr) * 1.05;
            const m3 = tickBiquad(this.bodyMode3, monoStr) * 0.70;
            bodyColor = (m1 + m2 + m3) * this.bodyResonanceMix;
          }

          strL[i] = (sumStrL + bodyColor) * 0.56;
          strR[i] = (sumStrR + bodyColor) * 0.56;

          // 2. Bus Bajo Analógico
          let bassSample = 0;
          if (this.rhythmLevel > 0.002 && this.bassEnv > 0.0005) {
            this.bassFreq += (this.bassTargetFreq - this.bassFreq) * 0.0045;
            this.bassPhase += this.bassFreq / sampleRate;
            if (this.bassPhase >= 1) this.bassPhase -= 1;

            const tri = 4 * Math.abs(this.bassPhase - 0.5) - 1;
            const sub = Math.sin(this.bassPhase * 2 * Math.PI);
            const rawBass = (tri * 0.45 + sub * 0.55) * this.bassEnv;
            this.bassLpState = this.bassLpState * 0.89 + rawBass * 0.11;
            bassSample = this.bassLpState * this.rhythmLevel * 0.66;
            this.bassEnv *= 0.99982;
          }
          if (bassL) bassL[i] = bassSample;
          if (bassR) bassR[i] = bassSample;

          // 3. Bus Batería
          let drumSampleL = 0;
          let drumSampleR = 0;
          if (this.rhythmLevel > 0.002) {
            let kickOut = 0;
            if (this.kickEnv > 0.0005) {
              const kFreq = 44 + 110 * this.kickPitchEnv;
              this.kickPhase += kFreq / sampleRate;
              if (this.kickPhase >= 1) this.kickPhase -= 1;
              kickOut = Math.tanh(Math.sin(this.kickPhase * 2 * Math.PI) * 1.65) * this.kickEnv * 0.70;
              this.kickEnv *= 0.99945;
              this.kickPitchEnv *= 0.9978;
            }

            let snareOut = 0;
            if (this.snareEnv > 0.0005) {
              this.snarePhase1 += 182 / sampleRate;
              this.snarePhase2 += 324 / sampleRate;
              if (this.snarePhase1 >= 1) this.snarePhase1 -= 1;
              if (this.snarePhase2 >= 1) this.snarePhase2 -= 1;

              const body = (Math.sin(this.snarePhase1 * 2 * Math.PI) * 0.62 + Math.sin(this.snarePhase2 * 2 * Math.PI) * 0.38) * this.snareToneEnv;
              const noise = Math.random() * 2 - 1;
              const hpNoise = 0.84 * (this.snareHpPrevOut + noise - this.snareHpPrevIn);
              this.snareHpPrevIn = noise;
              this.snareHpPrevOut = hpNoise;

              snareOut = (body * 0.46 + hpNoise * 0.54) * this.snareEnv * 0.50;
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
              const hpHat = 0.90 * (this.hatHpPrevOut + metal - this.hatHpPrevIn);
              this.hatHpPrevIn = metal;
              this.hatHpPrevOut = hpHat;

              hatOut = hpHat * this.hatEnv * 0.25;
              this.hatEnv *= this.hatDecay;
            }

            let crashOut = 0;
            if (this.crashEnv > 0.0005) {
              const cNoise = Math.random() * 2 - 1;
              const hpCrash = 0.92 * (this.crashHpPrevOut + cNoise - this.crashHpPrevIn);
              this.crashHpPrevIn = cNoise;
              this.crashHpPrevOut = hpCrash;
              crashOut = hpCrash * this.crashEnv * 0.30;
              this.crashEnv *= 0.99986;
            }

            drumSampleL = kickOut + snareOut * 0.96 + hatOut * 0.85 + crashOut * 1.10;
            drumSampleR = kickOut + snareOut * 1.04 + hatOut * 1.15 + crashOut * 0.90;
          }
          if (drumL) drumL[i] = drumSampleL;
          if (drumR) drumR[i] = drumSampleR;

          // 4. Bus Sub-Pad Analógico Oscuro (Senoidal cálida + 2º armónico suave, cero sawtooth)
          let padSampleL = 0;
          let padSampleR = 0;
          if (this.secretLevel > 0.004) {
            let rawPadL = 0;
            let rawPadR = 0;
            for (let p = 0; p < 4; p++) {
              this.padFreqs[p] += (this.padTargetFreqs[p] - this.padFreqs[p]) * 0.0006;
              const fA = this.padFreqs[p] * 0.9982;
              const fB = this.padFreqs[p] * 1.0018;

              this.padPhasesA[p] += fA / sampleRate;
              this.padPhasesB[p] += fB / sampleRate;
              if (this.padPhasesA[p] >= 1) this.padPhasesA[p] -= 1;
              if (this.padPhasesB[p] >= 1) this.padPhasesB[p] -= 1;

              const fundA = Math.sin(this.padPhasesA[p] * 2 * Math.PI);
              const fundB = Math.sin(this.padPhasesB[p] * 2 * Math.PI);
              const warm2nd = Math.sin(this.padPhasesA[p] * 4 * Math.PI) * 0.14;
              const voiceSig = (fundA * 0.46 + fundB * 0.46 + warm2nd) * 0.24;

              if (p % 2 === 0) {
                rawPadL += voiceSig * 1.06;
                rawPadR += voiceSig * 0.86;
              } else {
                rawPadL += voiceSig * 0.86;
                rawPadR += voiceSig * 1.06;
              }
            }

            // Filtro paso-bajo analógico muy suave (~440 Hz)
            this.padLpL = this.padLpL * 0.935 + rawPadL * 0.065;
            this.padLpR = this.padLpR * 0.935 + rawPadR * 0.065;

            padSampleL = this.padLpL * this.secretLevel * padBreathLfo * 0.65;
            padSampleR = this.padLpR * this.secretLevel * padBreathLfo * 0.65;
          }
          if (padL) padL[i] = padSampleL;
          if (padR) padR[i] = padSampleR;

          // 5. Bus Ambiente con Sidechain Cruzado Total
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
            this.vinylRumblePhase += (33.33 / 60) / sampleRate;
            if (this.vinylRumblePhase >= 1) this.vinylRumblePhase -= 1;
            const motorWarmth = Math.sin(this.vinylRumblePhase * 2 * Math.PI) * 0.012;
            const hiss = (Math.random() * 2 - 1) * 0.004;
            const dust = Math.random() < 0.0007 ? (Math.random() * 2 - 1) * 0.18 : 0;
            vinylSample = (motorWarmth + hiss + dust) * this.vinylGain;
          }

          if (ambL) ambL[i] = (rainSample + vinylSample) * duckFactor;
          if (ambR) ambR[i] = (rainSample * 0.95 + vinylSample) * duckFactor;
        }

        return true;
      }
    }

    registerProcessor('rock-dsp-engine-v6', RockDspEngineV6Processor);
  `;

  class RockAudioEngine {
    constructor() {
      this.ctx = null;
      this.workletNode = null;
      this.isReady = false;
      this.initPromise = null;
      this.isMuted = false;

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

      this.masterAnalyser = null;
      this.musicAnalyser = null;
      this.freqData = null;
      this.musicFreqData = null;
      this.mediaAttached = false;

      this.harmonyInfo = {
        bankName: 'Neon Rock (Em)',
        chordSymbol: 'Em9',
        bar: 1,
        bpm: 108,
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

        // 1. Etapa de Mastering: Matriz Estéreo Mid/Side -> Compresor -> Soft-Clipper -> Analyser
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
        this.sideGainL.gain.value = 1.35;
        this.sideGainR.gain.value = -1.35;

        msInput.connect(msSplitter);
        msSplitter.connect(midSum, 0);
        msSplitter.connect(midSum, 1);
        midSum.connect(midGain);
        midGain.connect(msMerger, 0, 0);
        midGain.connect(msMerger, 0, 1);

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
        this.masterCompressor.ratio.value = 4.2;
        this.masterCompressor.attack.value = 0.004;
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
        this.bassBus.gain.value = 1.08;
        this.bassBus.connect(msInput);

        this.drumBus = this.ctx.createGain();
        this.drumBus.gain.value = 1.02;
        this.drumBus.connect(msInput);

        this.padBus = this.ctx.createGain();
        this.padBus.gain.value = 0.90;
        this.padBus.connect(msInput);

        this.ambientBus = this.ctx.createGain();
        this.ambientBus.gain.value = 0.94;
        this.ambientBus.connect(msInput);

        this.foleyBus = this.ctx.createGain();
        this.foleyBus.gain.value = 0.85;
        this.foleyBus.connect(msInput);

        // 3. Reverberación de Estudio cálida
        const studioConvolver = this.ctx.createConvolver();
        studioConvolver.buffer = this._buildRoomImpulse(1.55, 2.8);

        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.22;
        this.reverbSend.connect(studioConvolver);

        this.drumReverbSend = this.ctx.createGain();
        this.drumReverbSend.gain.value = 0.14;
        this.drumBus.connect(this.drumReverbSend);
        this.drumReverbSend.connect(studioConvolver);

        this.padReverbSend = this.ctx.createGain();
        this.padReverbSend.gain.value = 0.28;
        this.padBus.connect(this.padReverbSend);
        this.padReverbSend.connect(studioConvolver);

        studioConvolver.connect(msInput);

        // 4. Cadena de Amplificador Valvular + Gabinete 4x12 Cálido (corte en 2.8 kHz)
        this.pickupFilter = this.ctx.createBiquadFilter();
        this.pickupFilter.type = 'peaking';
        this.pickupFilter.frequency.value = 1450;
        this.pickupFilter.Q.value = 0.95;
        this.pickupFilter.gain.value = 3.2;

        this.driveNode = this.ctx.createWaveShaper();
        this.driveNode.curve = this._createTubeCurve(16);
        this.driveNode.oversample = '2x';

        const cabHp = this.ctx.createBiquadFilter();
        cabHp.type = 'highpass';
        cabHp.frequency.value = 84;

        const cabWarmth = this.ctx.createBiquadFilter();
        cabWarmth.type = 'peaking';
        cabWarmth.frequency.value = 420;
        cabWarmth.Q.value = 1.1;
        cabWarmth.gain.value = 3.8;

        // Doble filtro paso-bajo de gabinete 4x12 (elimina todo brillo metálico de sintetizador)
        const cabLp1 = this.ctx.createBiquadFilter();
        cabLp1.type = 'lowpass';
        cabLp1.frequency.value = 2850;
        cabLp1.Q.value = 0.85;

        const cabLp2 = this.ctx.createBiquadFilter();
        cabLp2.type = 'lowpass';
        cabLp2.frequency.value = 3400;

        this.pickupFilter.connect(this.driveNode);
        this.driveNode.connect(cabHp);
        cabHp.connect(cabWarmth);
        cabWarmth.connect(cabLp1);
        cabLp1.connect(cabLp2);
        cabLp2.connect(this.musicBus);
        cabLp2.connect(this.reverbSend);

        // 4a. Stereo BBD Analog Chorus
        const chorusDelayL = this.ctx.createDelay(0.1);
        const chorusDelayR = this.ctx.createDelay(0.1);
        chorusDelayL.delayTime.value = 0.016;
        chorusDelayR.delayTime.value = 0.022;

        const chorusLfo = this.ctx.createOscillator();
        chorusLfo.type = 'sine';
        chorusLfo.frequency.value = 0.55;

        const chorusDepthL = this.ctx.createGain();
        const chorusDepthR = this.ctx.createGain();
        chorusDepthL.gain.value = 0.0022;
        chorusDepthR.gain.value = -0.0022;

        chorusLfo.connect(chorusDepthL);
        chorusLfo.connect(chorusDepthR);
        chorusDepthL.connect(chorusDelayL.delayTime);
        chorusDepthR.connect(chorusDelayR.delayTime);
        chorusLfo.start();

        const chorusMerger = this.ctx.createChannelMerger(2);
        this.chorusWetGain = this.ctx.createGain();
        this.chorusWetGain.gain.value = 0.20;

        cabLp2.connect(chorusDelayL);
        cabLp2.connect(chorusDelayR);
        chorusDelayL.connect(chorusMerger, 0, 0);
        chorusDelayR.connect(chorusMerger, 0, 1);
        chorusMerger.connect(this.chorusWetGain);
        this.chorusWetGain.connect(this.musicBus);

        // 4b. Tempo-Synced Stereo Ping-Pong Delay (1/8 Dotted)
        const dottedEighthSec = (60 / this.harmonyInfo.bpm) * 0.75;
        this.pingPongSend = this.ctx.createGain();
        this.pingPongSend.gain.value = 0.22;

        this.delayNodeL = this.ctx.createDelay(2.0);
        this.delayNodeR = this.ctx.createDelay(2.0);
        this.delayNodeL.delayTime.value = dottedEighthSec;
        this.delayNodeR.delayTime.value = dottedEighthSec;

        const fbFilterL = this.ctx.createBiquadFilter();
        const fbFilterR = this.ctx.createBiquadFilter();
        fbFilterL.type = 'lowpass';
        fbFilterR.type = 'lowpass';
        fbFilterL.frequency.value = 1800;
        fbFilterR.frequency.value = 1800;

        const fbGainL = this.ctx.createGain();
        const fbGainR = this.ctx.createGain();
        fbGainL.gain.value = 0.30;
        fbGainR.gain.value = 0.30;

        const ppMerger = this.ctx.createChannelMerger(2);

        cabLp2.connect(this.pingPongSend);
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

        // 5. Instanciar AudioWorklet v6
        if (this.ctx.audioWorklet) {
          try {
            const blob = new Blob([WORKLET_PROCESSOR_CODE], { type: 'application/javascript' });
            const url = URL.createObjectURL(blob);
            await this.ctx.audioWorklet.addModule(url);
            URL.revokeObjectURL(url);

            this.workletNode = new AudioWorkletNode(this.ctx, 'rock-dsp-engine-v6', {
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

            this.workletNode.connect(this.pickupFilter, 0);
            this.workletNode.connect(this.bassBus, 1);
            this.workletNode.connect(this.drumBus, 2);
            this.workletNode.connect(this.padBus, 3);
            this.workletNode.connect(this.ambientBus, 4);
          } catch (err) {
            console.warn('[RockAudioEngine v6] Fallback activado:', err);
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

    _createTubeCurve(drive = 16) {
      const samples = 44100;
      const curve = new Float32Array(samples);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        const asym = x >= 0 ? x : x * 0.85;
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
          const early = i < rate * 0.04 && i % 430 === 0 ? 0.45 : 0;
          const env = Math.pow(1 - i / len, decay);
          buf[i] = ((Math.random() * 2 - 1) * 0.36 + early) * env;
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
        if (this.workletNode) {
          try { src.connect(this.workletNode, 0, 0); } catch (e) {}
        }
        this.mediaAttached = true;
      } catch (e) {}
    }

    setWideStereo(enabled) {
      this.wideStereoEnabled = Boolean(enabled);
      if (!this.ctx || !this.sideGainL || !this.sideGainR) return;
      const w = this.wideStereoEnabled ? 1.35 : 1.0;
      const now = this.ctx.currentTime;
      this.sideGainL.gain.setTargetAtTime(w, now, 0.04);
      this.sideGainR.gain.setTargetAtTime(-w, now, 0.04);
    }

    setSpatialEffects(enabled) {
      this.spatialEnabled = Boolean(enabled);
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.chorusWetGain) {
        this.chorusWetGain.gain.setTargetAtTime(this.spatialEnabled ? 0.20 : 0, now, 0.04);
      }
      if (this.pingPongSend) {
        this.pingPongSend.gain.setTargetAtTime(this.spatialEnabled ? 0.22 : 0, now, 0.04);
      }
    }

    async setBodyResonance(mix = 0.32) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'bodyResonance', mix });
      }
    }

    setPickupMode(mode = 'bridge') {
      if (!this.pickupFilter || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (mode === 'neck') {
        this.pickupFilter.frequency.setTargetAtTime(640, now, 0.04);
        this.pickupFilter.gain.setTargetAtTime(3.4, now, 0.04);
      } else {
        this.pickupFilter.frequency.setTargetAtTime(1450, now, 0.04);
        this.pickupFilter.gain.setTargetAtTime(3.2, now, 0.04);
      }
    }

    setDriveAmount(amount = 16) {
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
          brightness: options.brightness ?? 0.34,
          vibrato: options.vibrato ?? 0,
          recordable: options.recordable !== false
        });
      }
    }

    async strumChord(freqs = [82.41, 123.47, 164.81, 196.00], spacingMs = 46, options = {}) {
      await this.init();
      if (!this.ctx || this.isMuted) return;
      if (this.ctx.state === 'suspended') await this.ctx.resume().catch(() => {});

      if (this.workletNode) {
        this.workletNode.port.postMessage({
          type: 'strum',
          freqs,
          spacingMs,
          velocity: options.velocity ?? 0.82,
          brightness: options.brightness ?? 0.32,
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
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.14);
        g.gain.setValueAtTime(0.32, now);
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
          osc.frequency.setValueAtTime(idx === 0 ? 175 : 118, now + offset);
          osc.frequency.exponentialRampToValueAtTime(50, now + offset + 0.04);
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
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(750, now);
        bp.Q.value = 2.4;
        g.gain.setValueAtTime(0.08, now);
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
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.025);
        g.gain.setValueAtTime(0.10, now);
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