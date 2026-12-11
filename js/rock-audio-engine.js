/**
 * RockAudioEngine v7.3 — Desbloqueo Universal de AudioContext & Puente Local file:// Activo
 * - Garantiza resume() en todos los actos (Casete Acto IV, Consola Acto III, Vinilo Acto II y Cuerdas Acto I).
 * - Conecta ConstantSourceNode silencioso al ScriptProcessor local para que Edge/Chrome no detengan el audio en file://.
 */
(function (global) {
  'use strict';

  function createDspEngineClass() {
    const MAX_VOICES = 14;
    const MAX_BUFFER_LEN = 2600;
    const MAX_LOOP_EVENTS = 128;
    const SECTIONS = ['VERSE', 'CHORUS', 'SOLO', 'CHORUS'];

    const HARMONIC_BANKS = {
      neon_rock: {
        name: 'Neon Rock (Em)',
        bpm: 108,
        chords: [
          {
            symbol: 'Em',
            root: 82.41,
            fifth: 123.47,
            octave: 164.81,
            pad: [164.81, 196.00, 246.94, 329.63],
            riff: [164.81, 196.00, 220.00, 246.94, 220.00, 196.00, 164.81, 146.83]
          },
          {
            symbol: 'C',
            root: 65.41,
            fifth: 98.00,
            octave: 130.81,
            pad: [130.81, 164.81, 196.00, 261.63],
            riff: [130.81, 164.81, 196.00, 246.94, 196.00, 164.81, 146.83, 130.81]
          },
          {
            symbol: 'G',
            root: 98.00,
            fifth: 146.83,
            octave: 196.00,
            pad: [146.83, 196.00, 246.94, 293.66],
            riff: [196.00, 220.00, 246.94, 293.66, 246.94, 220.00, 196.00, 146.83]
          },
          {
            symbol: 'D',
            root: 73.42,
            fifth: 110.00,
            octave: 146.83,
            pad: [146.83, 185.00, 220.00, 293.66],
            riff: [146.83, 185.00, 220.00, 293.66, 246.94, 220.00, 185.00, 164.81]
          }
        ]
      },
      midnight_ballad: {
        name: 'Balada Rock (Am)',
        bpm: 90,
        chords: [
          {
            symbol: 'Am',
            root: 55.00,
            fifth: 82.41,
            octave: 110.00,
            pad: [110.00, 130.81, 164.81, 220.00],
            riff: [110.00, 130.81, 164.81, 196.00, 220.00, 196.00, 164.81, 130.81]
          },
          {
            symbol: 'F',
            root: 87.31,
            fifth: 130.81,
            octave: 174.61,
            pad: [130.81, 174.61, 220.00, 261.63],
            riff: [174.61, 196.00, 220.00, 261.63, 220.00, 196.00, 174.61, 130.81]
          },
          {
            symbol: 'C',
            root: 65.41,
            fifth: 98.00,
            octave: 130.81,
            pad: [130.81, 164.81, 196.00, 261.63],
            riff: [130.81, 146.83, 164.81, 196.00, 220.00, 196.00, 164.81, 146.83]
          },
          {
            symbol: 'E7',
            root: 82.41,
            fifth: 123.47,
            octave: 164.81,
            pad: [123.47, 164.81, 207.65, 246.94],
            riff: [164.81, 207.65, 246.94, 293.66, 246.94, 207.65, 164.81, 146.83]
          }
        ]
      },
      velvet_drive: {
        name: 'Hard Drive (Dm)',
        bpm: 116,
        chords: [
          {
            symbol: 'Dm',
            root: 73.42,
            fifth: 110.00,
            octave: 146.83,
            pad: [146.83, 174.61, 220.00, 293.66],
            riff: [146.83, 174.61, 196.00, 220.00, 261.63, 220.00, 196.00, 174.61]
          },
          {
            symbol: 'Bb',
            root: 58.27,
            fifth: 87.31,
            octave: 116.54,
            pad: [116.54, 146.83, 174.61, 233.08],
            riff: [116.54, 146.83, 174.61, 220.00, 174.61, 146.83, 130.81, 116.54]
          },
          {
            symbol: 'F',
            root: 87.31,
            fifth: 130.81,
            octave: 174.61,
            pad: [130.81, 174.61, 220.00, 261.63],
            riff: [174.61, 196.00, 220.00, 261.63, 220.00, 196.00, 174.61, 146.83]
          },
          {
            symbol: 'A7',
            root: 55.00,
            fifth: 82.41,
            octave: 110.00,
            pad: [110.00, 138.59, 164.81, 220.00],
            riff: [110.00, 138.59, 164.81, 196.00, 220.00, 196.00, 164.81, 138.59]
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

    class RockDspCore {
      constructor(fs, emitCallback) {
        this.fs = fs || 48000;
        this.emit = typeof emitCallback === 'function' ? emitCallback : () => {};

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
            allpassCoeff: 0,
            allpassPrevIn: 0,
            allpassPrevOut: 0,
            damping: 0.9978,
            vibratoDepth: 0,
            panL: i % 2 === 0 ? 0.92 : 0.80,
            panR: i % 2 === 0 ? 0.80 : 0.92,
            age: 0,
            maxAge: 230000
          };
        }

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
            velocity: 0.88,
            damping: 0.9978,
            brightness: 0.72
          };
        }

        this.bodyResonanceMix = 0.06;
        this.bodyMode1 = createBiquadBpf(145, 2.0, this.fs);
        this.bodyMode2 = createBiquadBpf(290, 2.2, this.fs);

        this.padFreqs = new Float32Array([164.81, 196.00, 246.94, 329.63]);
        this.padTargetFreqs = new Float32Array([164.81, 196.00, 246.94, 329.63]);
        this.padPhasesA = new Float32Array(4);
        this.padPhasesB = new Float32Array(4);
        this.padLfoPhase = 0;
        this.padLpL = 0;
        this.padLpR = 0;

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

        this.bankKey = 'neon_rock';
        this.bpm = HARMONIC_BANKS.neon_rock.bpm;
        this.samplesPer16th = Math.floor((this.fs * 60) / (this.bpm * 4));
        this.stepSampleCounter = 0;
        this.stepInBar = 0;
        this.barInPhrase = 0;
        this.sectionIdx = 0;
        this.riffNoteIdx = 0;

        this.bassPhase = 0;
        this.bassFreq = 82.41;
        this.bassTargetFreq = 82.41;
        this.bassEnv = 0;
        this.bassLpState = 0;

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
        this.hatDecay = 0.9955;
        this.hatPhases = new Float32Array(6);
        this.hatFreqs = [3420, 4580, 5890, 7140, 8420, 9760];
        this.hatHp1In = 0;
        this.hatHp1Out = 0;
        this.hatHp2In = 0;
        this.hatHp2Out = 0;

        this.crashEnv = 0;
        this.crashHp1In = 0;
        this.crashHp1Out = 0;
        this.crashHp2In = 0;
        this.crashHp2Out = 0;

        this.vinylPlaying = false;
        this.vinylGroove = 0;
        this.vinylSpeed = 1.0;
        this.targetVinylSpeed = 1.0;
        this.vinylLp = 0;

        this.tapeMode = 'stop';
        this.tapeSide = 'A';
        this.tapeStepCounter = 0;
        this.tapeStep = 0;
        this.tapeSideA = [164.81, 196.00, 246.94, 329.63, 246.94, 196.00, 220.00, 293.66];
        this.tapeSideB = [110.00, 164.81, 220.00, 246.94, 261.63, 246.94, 220.00, 164.81];

        this.b0 = 0; this.b1 = 0; this.b2 = 0;
        this.rainLp = 0;
        this.rainHpIn = 0;
        this.rainHpOut = 0;
        this.sidechainEnv = 0;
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
            const vel = msg.velocity ?? 0.90;
            const damp = msg.damping ?? (this.palmMute ? 0.972 : 0.9978);
            const bright = msg.brightness ?? 0.72;
            this.spawnVoice(freq, vel, damp, bright, 0, msg.vibrato ?? 0);
            if (msg.recordable !== false) {
              this.recordLoopEvent(freq, vel, damp, bright, 0);
            }
            break;
          }
          case 'strum': {
            const freqs = msg.freqs || [];
            const spacingSamples = Math.floor(((msg.spacingMs || 38) / 1000) * this.fs);
            const damp = this.palmMute ? 0.972 : 0.9978;
            const bright = msg.brightness ?? 0.70;
            for (let i = 0; i < freqs.length; i++) {
              const vel = (msg.velocity ?? 0.88) * (1 - i * 0.03);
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
            this.bodyResonanceMix = Math.max(0, Math.min(0.20, msg.mix ?? 0.06));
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
              this.crashEnv = 0.65 * this.targetRhythmLevel;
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
            this.samplesPer16th = Math.floor((this.fs * 60) / (this.bpm * 4));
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
            if (msg.mode) {
              this.tapeMode = msg.mode;
              // Dispara la primera nota de inmediato al presionar PLAY o REW
              if (msg.mode === 'play' || msg.mode === 'rew') {
                this.tapeStepCounter = Math.floor(this.fs * 0.35);
              }
            }
            if (msg.side) {
              this.tapeSide = msg.side;
              this.tapeStep = 0;
              this.tapeStepCounter = Math.floor(this.fs * 0.35);
            }
            break;
        }
      }

      emitHarmonyTelemetry() {
        const bank = HARMONIC_BANKS[this.bankKey];
        const chord = bank.chords[this.barInPhrase % bank.chords.length];
        this.emit({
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
        const exactPeriod = Math.min(MAX_BUFFER_LEN - 6, this.fs / clamped);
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
        target.prevAvg1 = 0;
        target.allpassPrevIn = 0;
        target.allpassPrevOut = 0;
        target.damping = damping;
        target.vibratoDepth = vibratoDepth;
        target.age = 0;
        target.maxAge = Math.floor(this.fs * (this.palmMute ? 1.0 : 4.2));

        const len = target.delayLen;
        const pickPos = Math.max(2, Math.floor(len * 0.19));
        const buf = target.buf;
        const lpAlpha = Math.max(0.55, Math.min(0.90, brightness));
        let prev = 0;

        for (let i = 0; i < len; i++) {
          const phase = i / len;
          const sawPick = (phase * 2 - 1);
          const steelSnap = (Math.random() * 2 - 1) * 0.62 + sawPick * 0.48;
          const raw = steelSnap * velocity * 0.85;
          prev = prev * (1 - lpAlpha) + raw * lpAlpha;
          buf[i] = prev;
        }

        for (let i = len - 1; i >= pickPos; i--) {
          buf[i] -= buf[i - pickPos] * 0.34;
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
            this.padTargetFreqs[p] = chord.pad[p] || chord.octave;
          }
          this.riffNoteIdx = 0;
          this.emitHarmonyTelemetry();

          if (this.barInPhrase === 0 && (section === 'CHORUS' || section === 'SOLO') && this.targetRhythmLevel > 0.1) {
            this.crashEnv = 0.62 * this.targetRhythmLevel;
          }
        }

        if ((this.looperMode === 'playing' || this.looperMode === 'overdub') && this.loopEventCount > 0) {
          const curBar = this.barInPhrase % 4;
          for (let i = 0; i < MAX_LOOP_EVENTS; i++) {
            const ev = this.loopEvents[i];
            if (ev.active && ev.bar === curBar && ev.step === step) {
              this.spawnVoice(ev.freq, ev.velocity * 0.92, ev.damping, ev.brightness, ev.sampleOffset, 0);
            }
          }
        }

        if (this.targetRhythmLevel > 0.04) {
          const rLvl = this.targetRhythmLevel;
          const intensity = section === 'VERSE' ? 0.80 : (section === 'CHORUS' ? 0.96 : 0.88);

          if (step === 0 || step === 8) {
            this.bassTargetFreq = chord.root;
            this.bassEnv = 0.92 * intensity;
          } else if (step === 6 && section !== 'VERSE') {
            this.bassTargetFreq = chord.fifth;
            this.bassEnv = 0.76 * intensity;
          } else if (step === 14 && isTurnaroundBar) {
            this.bassTargetFreq = chord.fifth;
            this.bassEnv = 0.82 * intensity;
          }

          const kickHit = (step === 0 || step === 8) || (section === 'CHORUS' && step === 10);
          if (kickHit) {
            this.kickEnv = 0.95 * rLvl * intensity;
            this.kickPitchEnv = 1.0;
            this.kickPhase = 0;
          }

          if (step === 4 || step === 12) {
            this.snareEnv = 0.92 * rLvl * intensity;
            this.snareToneEnv = 1.0;
          } else if (isTurnaroundBar && step === 14) {
            this.snareEnv = 0.58 * rLvl;
            this.snareToneEnv = 0.65;
          }

          if (step % 2 === 0) {
            const isOpenHat = (section === 'CHORUS' && step % 4 === 2);
            this.hatEnv = (step % 4 === 0 ? 0.48 : 0.30) * rLvl * intensity;
            this.hatDecay = isOpenHat ? 0.99915 : 0.9955;
          }
        }

        if (this.targetGuitarGenLevel > 0.06) {
          const gLvl = this.targetGuitarGenLevel;

          if (step === 0 || (section === 'CHORUS' && step === 8)) {
            const pVel = (section === 'CHORUS' ? 0.72 : 0.56) * gLvl;
            const pDamp = section === 'VERSE' ? 0.988 : 0.9978;
            this.spawnVoice(chord.root, pVel, pDamp, 0.72, 0, 0);
            this.spawnVoice(chord.fifth, pVel * 0.90, pDamp, 0.74, Math.floor(this.fs * 0.016), 0);
            this.spawnVoice(chord.octave, pVel * 0.82, pDamp, 0.76, Math.floor(this.fs * 0.032), 0);
          }

          const playLeadStep =
            (section === 'VERSE' && (step === 4 || step === 10 || step === 14)) ||
            (section === 'CHORUS' && (step === 4 || step === 6 || step === 12 || step === 14)) ||
            (section === 'SOLO' && (step % 2 === 0 && step !== 0));

          if (playLeadStep) {
            const noteFreq = chord.riff[this.riffNoteIdx % chord.riff.length];
            this.riffNoteIdx++;
            const leadVel = (0.58 + gLvl * 0.36);
            const vib = section === 'SOLO' ? 0.22 : 0.06;
            this.spawnVoice(
              noteFreq,
              leadVel,
              this.palmMute ? 0.972 : 0.9978,
              0.74 + gLvl * 0.14,
              0,
              vib
            );
          }
        }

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

      renderBlock(inputs, outputs) {
        const extIn = inputs && inputs[0];
        const extL = extIn && extIn[0] ? extIn[0] : null;

        const strOut = outputs[0];
        const bassOut = outputs[1];
        const drumOut = outputs[2];
        const padOut = outputs[3];
        const ambOut = outputs[4];

        if (!strOut || !strOut[0]) return;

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
        const fs = this.fs;

        for (let i = 0; i < blockLen; i++) {
          this.rainGain += (this.targetRainGain - this.rainGain) * 0.0012;
          this.vinylGain += (this.targetVinylGain - this.vinylGain) * 0.0018;
          this.rhythmLevel += (this.targetRhythmLevel - this.rhythmLevel) * 0.002;
          this.guitarGenLevel += (this.targetGuitarGenLevel - this.guitarGenLevel) * 0.002;
          this.secretLevel += (this.targetSecretLevel - this.secretLevel) * 0.002;
          this.bendSemitones += (this.targetBendSemitones - this.bendSemitones) * 0.0035;
          this.vinylSpeed += (this.targetVinylSpeed - this.vinylSpeed) * 0.0025;

          this.vibratoPhase += 5.4 / fs;
          if (this.vibratoPhase >= 1) this.vibratoPhase -= 1;
          const vibratoLfo = Math.sin(this.vibratoPhase * 2 * Math.PI);

          this.padLfoPhase += 0.16 / fs;
          if (this.padLfoPhase >= 1) this.padLfoPhase -= 1;
          const padBreathLfo = 0.86 + 0.14 * Math.sin(this.padLfoPhase * 2 * Math.PI);

          this.stepSampleCounter++;
          if (this.stepSampleCounter >= this.samplesPer16th) {
            this.stepSampleCounter = 0;
            this.runGenerativeComposerStep();
          }

          if (this.tapeMode === 'play' || this.tapeMode === 'rew') {
            this.tapeStepCounter++;
            const interval = this.tapeMode === 'rew'
              ? Math.floor(fs * 0.14)
              : Math.floor(fs * (this.tapeSide === 'A' ? 0.34 : 0.28));
            if (this.tapeStepCounter >= interval) {
              this.tapeStepCounter = 0;
              const seq = this.tapeSide === 'A' ? this.tapeSideA : this.tapeSideB;
              const mult = this.tapeMode === 'rew' ? 1.35 : 1.0;
              const f = seq[this.tapeStep % seq.length] * mult;
              this.spawnVoice(f, this.tapeMode === 'rew' ? 0.35 : 0.78, 0.9974, 0.74, 0, 0.08);
              this.tapeStep++;
            }
          }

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
            const totalSemis = this.bendSemitones + (voice.vibratoDepth > 0 && voice.age > fs * 0.12 ? vibratoLfo * voice.vibratoDepth : 0);

            if (Math.abs(totalSemis) > 0.004) {
              const bendRatio = Math.pow(2, totalSemis / 12);
              const bentPeriod = Math.max(6, Math.min(MAX_BUFFER_LEN - 6, (voice.basePeriod / bendRatio) - 0.5));
              effDelay = Math.floor(bentPeriod);
              const f = bentPeriod - effDelay;
              coeff = (1 - f) / (1 + f);
            }

            const idx = voice.writeIdx % effDelay;
            const rawSample = voice.buf[idx];

            const stringAvg = (0.515 * rawSample + 0.485 * voice.prevAvg1) * voice.damping;
            voice.prevAvg1 = rawSample;

            const apOut = coeff * (stringAvg - voice.allpassPrevOut) + voice.allpassPrevIn;
            voice.allpassPrevIn = stringAvg;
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
            const m1 = tickBiquad(this.bodyMode1, monoStr) * 0.70;
            const m2 = tickBiquad(this.bodyMode2, monoStr) * 0.45;
            bodyColor = (m1 + m2) * this.bodyResonanceMix;
          }

          strL[i] = (sumStrL + bodyColor) * 0.96;
          strR[i] = (sumStrR + bodyColor) * 0.96;

          let bassSample = 0;
          if (this.rhythmLevel > 0.002 && this.bassEnv > 0.0005) {
            this.bassFreq += (this.bassTargetFreq - this.bassFreq) * 0.006;
            this.bassPhase += this.bassFreq / fs;
            if (this.bassPhase >= 1) this.bassPhase -= 1;

            const saw = 2 * this.bassPhase - 1;
            const sub = Math.sin(this.bassPhase * 2 * Math.PI);
            const rawBass = (saw * 0.42 + sub * 0.58) * this.bassEnv;
            this.bassLpState = this.bassLpState * 0.76 + rawBass * 0.24;
            bassSample = this.bassLpState * this.rhythmLevel * 0.64;
            this.bassEnv *= 0.99980;
          }
          if (bassL) bassL[i] = bassSample;
          if (bassR) bassR[i] = bassSample;

          let drumSampleL = 0;
          let drumSampleR = 0;
          if (this.rhythmLevel > 0.002) {
            let kickOut = 0;
            if (this.kickEnv > 0.0005) {
              const kFreq = 48 + 125 * this.kickPitchEnv;
              this.kickPhase += kFreq / fs;
              if (this.kickPhase >= 1) this.kickPhase -= 1;
              kickOut = Math.tanh(Math.sin(this.kickPhase * 2 * Math.PI) * 1.55) * this.kickEnv * 0.70;
              this.kickEnv *= 0.99938;
              this.kickPitchEnv *= 0.9974;
            }

            let snareOut = 0;
            if (this.snareEnv > 0.0005) {
              this.snarePhase1 += 192 / fs;
              this.snarePhase2 += 345 / fs;
              if (this.snarePhase1 >= 1) this.snarePhase1 -= 1;
              if (this.snarePhase2 >= 1) this.snarePhase2 -= 1;

              const body = (Math.sin(this.snarePhase1 * 2 * Math.PI) * 0.60 + Math.sin(this.snarePhase2 * 2 * Math.PI) * 0.40) * this.snareToneEnv;
              const noise = Math.random() * 2 - 1;
              const hpNoise = 0.86 * (this.snareHpPrevOut + noise - this.snareHpPrevIn);
              this.snareHpPrevIn = noise;
              this.snareHpPrevOut = hpNoise;

              snareOut = (body * 0.42 + hpNoise * 0.58) * this.snareEnv * 0.54;
              this.snareEnv *= 0.99920;
              this.snareToneEnv *= 0.9983;
            }

            let hatOut = 0;
            if (this.hatEnv > 0.0005) {
              let metal = 0;
              for (let h = 0; h < 6; h++) {
                this.hatPhases[h] += this.hatFreqs[h] / fs;
                if (this.hatPhases[h] >= 1) this.hatPhases[h] -= 1;
                metal += this.hatPhases[h] < 0.5 ? 1 : -1;
              }
              const rawHat = (metal / 6) * 0.55 + (Math.random() * 2 - 1) * 0.45;
              const hp1 = 0.54 * (this.hatHp1Out + rawHat - this.hatHp1In);
              this.hatHp1In = rawHat;
              this.hatHp1Out = hp1;

              const hp2 = 0.54 * (this.hatHp2Out + hp1 - this.hatHp2In);
              this.hatHp2In = hp1;
              this.hatHp2Out = hp2;

              hatOut = hp2 * this.hatEnv * 0.25;
              this.hatEnv *= this.hatDecay;
            }

            let crashOut = 0;
            if (this.crashEnv > 0.0005) {
              const cNoise = Math.random() * 2 - 1;
              const chp1 = 0.64 * (this.crashHp1Out + cNoise - this.crashHp1In);
              this.crashHp1In = cNoise;
              this.crashHp1Out = chp1;
              const chp2 = 0.64 * (this.crashHp2Out + chp1 - this.crashHp2In);
              this.crashHp2In = chp1;
              this.crashHp2Out = chp2;
              crashOut = chp2 * this.crashEnv * 0.26;
              this.crashEnv *= 0.99985;
            }

            drumSampleL = kickOut + snareOut * 0.96 + hatOut * 0.85 + crashOut * 1.10;
            drumSampleR = kickOut + snareOut * 1.04 + hatOut * 1.15 + crashOut * 0.90;
          }
          if (drumL) drumL[i] = drumSampleL;
          if (drumR) drumR[i] = drumSampleR;

          let padSampleL = 0;
          let padSampleR = 0;
          if (this.secretLevel > 0.004) {
            let rawPadL = 0;
            let rawPadR = 0;
            for (let p = 0; p < 4; p++) {
              this.padFreqs[p] += (this.padTargetFreqs[p] - this.padFreqs[p]) * 0.0008;
              const fA = this.padFreqs[p] * 0.9978;
              const fB = this.padFreqs[p] * 1.0022;

              this.padPhasesA[p] += fA / fs;
              this.padPhasesB[p] += fB / fs;
              if (this.padPhasesA[p] >= 1) this.padPhasesA[p] -= 1;
              if (this.padPhasesB[p] >= 1) this.padPhasesB[p] -= 1;

              const triA = 4 * Math.abs(this.padPhasesA[p] - 0.5) - 1;
              const triB = 4 * Math.abs(this.padPhasesB[p] - 0.5) - 1;
              const voiceSig = (triA + triB) * 0.14;

              if (p % 2 === 0) {
                rawPadL += voiceSig * 1.10;
                rawPadR += voiceSig * 0.82;
              } else {
                rawPadL += voiceSig * 0.82;
                rawPadR += voiceSig * 1.10;
              }
            }

            this.padLpL = this.padLpL * 0.80 + rawPadL * 0.20;
            this.padLpR = this.padLpR * 0.80 + rawPadR * 0.20;

            padSampleL = this.padLpL * this.secretLevel * padBreathLfo * 0.50;
            padSampleR = this.padLpR * this.secretLevel * padBreathLfo * 0.50;
          }
          if (padL) padL[i] = padSampleL;
          if (padR) padR[i] = padSampleR;

          const extEnergy = extL ? Math.abs(extL[i]) * 1.6 : 0;
          const transientEnergy = Math.min(
            1,
            Math.abs(strL[i]) * 1.4 +
            Math.abs(bassSample) * 1.2 +
            Math.abs(drumSampleL) * 1.7 +
            Math.abs(padSampleL) * 0.8 +
            extEnergy
          );

          if (transientEnergy > this.sidechainEnv) {
            this.sidechainEnv += (transientEnergy - this.sidechainEnv) * 0.022;
          } else {
            this.sidechainEnv += (transientEnergy - this.sidechainEnv) * 0.00045;
          }
          const duckFactor = Math.max(0.36, 1.0 - this.sidechainEnv * 0.58);

          let rainSample = 0;
          if (this.rainGain > 0.0005) {
            const w = Math.random() * 2 - 1;
            this.b0 = 0.99765 * this.b0 + w * 0.0990460;
            this.b1 = 0.96300 * this.b1 + w * 0.2965164;
            this.b2 = 0.57000 * this.b2 + w * 1.0526913;
            const pink = (this.b0 + this.b1 + this.b2 + w * 0.1848) * 0.036;
            this.rainLp = this.rainLp * 0.78 + pink * 0.22;
            const rhp = 0.96 * (this.rainHpOut + this.rainLp - this.rainHpIn);
            this.rainHpIn = this.rainLp;
            this.rainHpOut = rhp;
            rainSample = rhp * this.rainGain;
          }

          let vinylSample = 0;
          if (this.vinylGain > 0.0005) {
            const softDust = Math.random() < 0.00045 ? (Math.random() * 2 - 1) * 0.032 : 0;
            const warmSurface = (Math.random() * 2 - 1) * 0.0022 + softDust;
            this.vinylLp = this.vinylLp * 0.65 + warmSurface * 0.35;
            vinylSample = this.vinylLp * this.vinylGain;
          }

          if (ambL) ambL[i] = (rainSample + vinylSample) * duckFactor;
          if (ambR) ambR[i] = (rainSample * 0.95 + vinylSample) * duckFactor;
        }
      }
    }

    globalThis.__RockDspCore = RockDspCore;
    return RockDspCore;
  }

  const WORKLET_PROCESSOR_CODE = `
    (${createDspEngineClass.toString()})();
    class RockDspWorkletProcessor extends AudioWorkletProcessor {
      constructor() {
        super();
        const CoreClass = globalThis.__RockDspCore;
        this.core = new CoreClass(sampleRate, (msg) => this.port.postMessage(msg));
        this.port.onmessage = (e) => this.core.handleMessage(e.data || {});
      }
      process(inputs, outputs) {
        this.core.renderBlock(inputs, outputs);
        return true;
      }
    }
    registerProcessor('rock-dsp-engine-v7', RockDspWorkletProcessor);
  `;

  class RockAudioEngine {
    constructor() {
      this.ctx = null;
      this.dspPort = null;
      this.workletNode = null;
      this.scriptProcessorNode = null;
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

      this.preampGain = null;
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
        chordSymbol: 'Em',
        bar: 1,
        bpm: 108,
        section: 'VERSE',
        looperMode: 'idle',
        loopEventCount: 0
      };

      // Desbloqueo automático ante cualquier gesto en la ventana
      if (typeof global.addEventListener === 'function') {
        const unlock = () => {
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
        };
        global.addEventListener('pointerdown', unlock, { capture: true, passive: true });
        global.addEventListener('keydown', unlock, { capture: true, passive: true });
      }
    }

    _handleTelemetry(d) {
      if (!d || d.type !== 'telemetry') return;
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

    _sendDsp(msg) {
      if (this.dspPort) {
        this.dspPort.postMessage(msg);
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

        // 1. Matriz Estéreo Mid/Side -> Compresor -> Limitador -> Analyser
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
        this.sideGainL.gain.value = 1.24;
        this.sideGainR.gain.value = -1.24;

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
        this.masterCompressor.threshold.value = -10;
        this.masterCompressor.knee.value = 18;
        this.masterCompressor.ratio.value = 2.5;
        this.masterCompressor.attack.value = 0.008;
        this.masterCompressor.release.value = 0.18;

        this.masterLimiter = this.ctx.createWaveShaper();
        this.masterLimiter.curve = this._createMasterLimiterCurve();
        this.masterLimiter.oversample = '2x';

        this.masterBus = this.ctx.createGain();
        this.masterBus.gain.value = this.isMuted ? 0 : 0.92;

        this.masterAnalyser = this.ctx.createAnalyser();
        this.masterAnalyser.fftSize = 256;
        this.masterAnalyser.smoothingTimeConstant = 0.80;
        this.freqData = new Uint8Array(this.masterAnalyser.frequencyBinCount);

        msMerger.connect(this.masterCompressor);
        this.masterCompressor.connect(this.masterLimiter);
        this.masterLimiter.connect(this.masterBus);
        this.masterBus.connect(this.masterAnalyser);
        this.masterAnalyser.connect(this.ctx.destination);

        // 2. Sub-buses
        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.value = 0.86;

        this.musicAnalyser = this.ctx.createAnalyser();
        this.musicAnalyser.fftSize = 128;
        this.musicAnalyser.smoothingTimeConstant = 0.78;
        this.musicFreqData = new Uint8Array(this.musicAnalyser.frequencyBinCount);
        this.musicBus.connect(this.musicAnalyser);
        this.musicAnalyser.connect(msInput);

        this.bassBus = this.ctx.createGain();
        this.bassBus.gain.value = 0.98;
        this.bassBus.connect(msInput);

        this.drumBus = this.ctx.createGain();
        this.drumBus.gain.value = 1.04;
        this.drumBus.connect(msInput);

        this.padBus = this.ctx.createGain();
        this.padBus.gain.value = 0.72;
        this.padBus.connect(msInput);

        this.ambientBus = this.ctx.createGain();
        this.ambientBus.gain.value = 0.85;
        this.ambientBus.connect(msInput);

        this.foleyBus = this.ctx.createGain();
        this.foleyBus.gain.value = 0.82;
        this.foleyBus.connect(msInput);

        // 3. Reverberación
        const studioConvolver = this.ctx.createConvolver();
        studioConvolver.buffer = this._buildRoomImpulse(1.15, 3.4);

        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.16;
        this.reverbSend.connect(studioConvolver);

        this.drumReverbSend = this.ctx.createGain();
        this.drumReverbSend.gain.value = 0.10;
        this.drumBus.connect(this.drumReverbSend);
        this.drumReverbSend.connect(studioConvolver);

        this.padReverbSend = this.ctx.createGain();
        this.padReverbSend.gain.value = 0.22;
        this.padBus.connect(this.padReverbSend);
        this.padReverbSend.connect(studioConvolver);

        studioConvolver.connect(msInput);

        // 4. Amplificación Nítida de Guitarra
        this.preampGain = this.ctx.createGain();
        this.preampGain.gain.value = 2.6;

        this.pickupFilter = this.ctx.createBiquadFilter();
        this.pickupFilter.type = 'peaking';
        this.pickupFilter.frequency.value = 2200;
        this.pickupFilter.Q.value = 0.9;
        this.pickupFilter.gain.value = 3.8;

        this.driveNode = this.ctx.createWaveShaper();
        this.driveNode.curve = this._createTubeCurve(18);
        this.driveNode.oversample = '4x';

        const cabHp = this.ctx.createBiquadFilter();
        cabHp.type = 'highpass';
        cabHp.frequency.value = 125;

        const cabMudCut = this.ctx.createBiquadFilter();
        cabMudCut.type = 'peaking';
        cabMudCut.frequency.value = 420;
        cabMudCut.Q.value = 1.2;
        cabMudCut.gain.value = -2.8;

        const cabPresence = this.ctx.createBiquadFilter();
        cabPresence.type = 'peaking';
        cabPresence.frequency.value = 2450;
        cabPresence.Q.value = 1.1;
        cabPresence.gain.value = 4.6;

        const cabLp = this.ctx.createBiquadFilter();
        cabLp.type = 'lowpass';
        cabLp.frequency.value = 5600;
        cabLp.Q.value = 0.70;

        this.preampGain.connect(this.pickupFilter);
        this.pickupFilter.connect(this.driveNode);
        this.driveNode.connect(cabHp);
        cabHp.connect(cabMudCut);
        cabMudCut.connect(cabPresence);
        cabPresence.connect(cabLp);
        cabLp.connect(this.musicBus);
        cabLp.connect(this.reverbSend);

        // 4a. Stereo Analog Chorus
        const chorusDelayL = this.ctx.createDelay(0.1);
        const chorusDelayR = this.ctx.createDelay(0.1);
        chorusDelayL.delayTime.value = 0.014;
        chorusDelayR.delayTime.value = 0.019;

        const chorusLfo = this.ctx.createOscillator();
        chorusLfo.type = 'sine';
        chorusLfo.frequency.value = 0.48;

        const chorusDepthL = this.ctx.createGain();
        const chorusDepthR = this.ctx.createGain();
        chorusDepthL.gain.value = 0.0014;
        chorusDepthR.gain.value = -0.0014;

        chorusLfo.connect(chorusDepthL);
        chorusLfo.connect(chorusDepthR);
        chorusDepthL.connect(chorusDelayL.delayTime);
        chorusDepthR.connect(chorusDelayR.delayTime);
        chorusLfo.start();

        const chorusMerger = this.ctx.createChannelMerger(2);
        this.chorusWetGain = this.ctx.createGain();
        this.chorusWetGain.gain.value = 0.12;

        cabLp.connect(chorusDelayL);
        cabLp.connect(chorusDelayR);
        chorusDelayL.connect(chorusMerger, 0, 0);
        chorusDelayR.connect(chorusMerger, 0, 1);
        chorusMerger.connect(this.chorusWetGain);
        this.chorusWetGain.connect(this.musicBus);

        // 4b. Tempo-Synced Stereo Ping-Pong Delay
        const dottedEighthSec = (60 / this.harmonyInfo.bpm) * 0.75;
        this.pingPongSend = this.ctx.createGain();
        this.pingPongSend.gain.value = 0.16;

        this.delayNodeL = this.ctx.createDelay(2.0);
        this.delayNodeR = this.ctx.createDelay(2.0);
        this.delayNodeL.delayTime.value = dottedEighthSec;
        this.delayNodeR.delayTime.value = dottedEighthSec;

        const fbFilterL = this.ctx.createBiquadFilter();
        const fbFilterR = this.ctx.createBiquadFilter();
        fbFilterL.type = 'lowpass';
        fbFilterR.type = 'lowpass';
        fbFilterL.frequency.value = 3200;
        fbFilterR.frequency.value = 3200;

        const fbGainL = this.ctx.createGain();
        const fbGainR = this.ctx.createGain();
        fbGainL.gain.value = 0.24;
        fbGainR.gain.value = 0.24;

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

        // 5. AudioWorklet (HTTP/HTTPS) o Puente ScriptProcessor Activo (file:// local)
        let workletOk = false;
        if (this.ctx.audioWorklet && (!global.location || global.location.protocol !== 'file:')) {
          try {
            const blob = new Blob([WORKLET_PROCESSOR_CODE], { type: 'application/javascript' });
            const url = URL.createObjectURL(blob);
            await this.ctx.audioWorklet.addModule(url);
            URL.revokeObjectURL(url);

            this.workletNode = new AudioWorkletNode(this.ctx, 'rock-dsp-engine-v7', {
              numberOfInputs: 1,
              numberOfOutputs: 5,
              outputChannelCount: [2, 2, 2, 2, 2]
            });

            this.workletNode.port.onmessage = (e) => this._handleTelemetry(e.data);
            this.dspPort = this.workletNode.port;

            this.workletNode.connect(this.preampGain, 0);
            this.workletNode.connect(this.bassBus, 1);
            this.workletNode.connect(this.drumBus, 2);
            this.workletNode.connect(this.padBus, 3);
            this.workletNode.connect(this.ambientBus, 4);
            workletOk = true;
          } catch (err) {
            workletOk = false;
          }
        }

        if (!workletOk) {
          this._initLocalScriptProcessorBridge();
        }

        this.isReady = true;
        return this.ctx;
      })();

      return this.initPromise;
    }

    _initLocalScriptProcessorBridge() {
      const CoreClass = createDspEngineClass();
      const core = new CoreClass(this.ctx.sampleRate, (msg) => this._handleTelemetry(msg));

      // Fuente silenciosa activa para que Edge/Chrome mantengan vivo onaudioprocess en file://
      const silentSrc = this.ctx.createConstantSource();
      silentSrc.offset.value = 0;
      silentSrc.start();

      const sp = this.ctx.createScriptProcessor(1024, 1, 10);
      silentSrc.connect(sp);

      const splitter = this.ctx.createChannelSplitter(10);

      const mStr = this.ctx.createChannelMerger(2);
      const mBass = this.ctx.createChannelMerger(2);
      const mDrum = this.ctx.createChannelMerger(2);
      const mPad = this.ctx.createChannelMerger(2);
      const mAmb = this.ctx.createChannelMerger(2);

      sp.onaudioprocess = (e) => {
        const out = e.outputBuffer;
        core.renderBlock(
          [],
          [
            [out.getChannelData(0), out.getChannelData(1)],
            [out.getChannelData(2), out.getChannelData(3)],
            [out.getChannelData(4), out.getChannelData(5)],
            [out.getChannelData(6), out.getChannelData(7)],
            [out.getChannelData(8), out.getChannelData(9)]
          ]
        );
      };

      sp.connect(splitter);
      splitter.connect(mStr, 0, 0);
      splitter.connect(mStr, 1, 1);
      splitter.connect(mBass, 2, 0);
      splitter.connect(mBass, 3, 1);
      splitter.connect(mDrum, 4, 0);
      splitter.connect(mDrum, 5, 1);
      splitter.connect(mPad, 6, 0);
      splitter.connect(mPad, 7, 1);
      splitter.connect(mAmb, 8, 0);
      splitter.connect(mAmb, 9, 1);

      mStr.connect(this.preampGain);
      mBass.connect(this.bassBus);
      mDrum.connect(this.drumBus);
      mPad.connect(this.padBus);
      mAmb.connect(this.ambientBus);

      this.scriptProcessorNode = sp;
      this.dspPort = {
        postMessage: (msg) => core.handleMessage(msg)
      };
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
      const gain = 1.55 + drive * 0.075;
      const norm = Math.tanh(gain);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        const asym = x >= 0 ? x * 1.08 : x * 0.92;
        curve[i] = Math.tanh(asym * gain) / norm;
      }
      return curve;
    }

    _createMasterLimiterCurve() {
      const samples = 16384;
      const curve = new Float32Array(samples);
      const norm = Math.tanh(1.15);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * 1.15) / norm;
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
          const early = i < rate * 0.035 && i % 430 === 0 ? 0.35 : 0;
          const env = Math.pow(1 - i / len, decay);
          buf[i] = ((Math.random() * 2 - 1) * 0.30 + early) * env;
        }
      }
      return ir;
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (!this.isMuted && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.masterBus && this.ctx) {
        this.masterBus.gain.setTargetAtTime(this.isMuted ? 0 : 0.92, this.ctx.currentTime, 0.03);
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
      const w = this.wideStereoEnabled ? 1.24 : 1.0;
      const now = this.ctx.currentTime;
      this.sideGainL.gain.setTargetAtTime(w, now, 0.04);
      this.sideGainR.gain.setTargetAtTime(-w, now, 0.04);
    }

    setSpatialEffects(enabled) {
      this.spatialEnabled = Boolean(enabled);
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.chorusWetGain) {
        this.chorusWetGain.gain.setTargetAtTime(this.spatialEnabled ? 0.12 : 0, now, 0.04);
      }
      if (this.pingPongSend) {
        this.pingPongSend.gain.setTargetAtTime(this.spatialEnabled ? 0.16 : 0, now, 0.04);
      }
    }

    async setBodyResonance(mix = 0.06) {
      await this._ensureRunning();
      this._sendDsp({ type: 'bodyResonance', mix });
    }

    setPickupMode(mode = 'bridge') {
      if (!this.pickupFilter || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (mode === 'neck') {
        this.pickupFilter.frequency.setTargetAtTime(1150, now, 0.04);
        this.pickupFilter.gain.setTargetAtTime(3.2, now, 0.04);
      } else {
        this.pickupFilter.frequency.setTargetAtTime(2200, now, 0.04);
        this.pickupFilter.gain.setTargetAtTime(3.8, now, 0.04);
      }
    }

    setDriveAmount(amount = 18) {
      if (this.driveNode) {
        this.driveNode.curve = this._createTubeCurve(amount);
      }
      if (this.preampGain && this.ctx) {
        const gainVal = 2.1 + (amount / 32) * 1.9;
        this.preampGain.gain.setTargetAtTime(gainVal, this.ctx.currentTime, 0.04);
      }
    }

    async setPalmMute(enabled) {
      await this._ensureRunning();
      this._sendDsp({ type: 'palmMute', enabled: Boolean(enabled) });
    }

    async setStringBend(semitones = 0) {
      await this._ensureRunning();
      this._sendDsp({ type: 'bend', semitones });
    }

    async pluckString(freq = 164.81, options = {}) {
      await this._ensureRunning();
      if (!this.ctx || this.isMuted) return;

      this._sendDsp({
        type: 'pluck',
        freq,
        velocity: options.velocity ?? 0.90,
        damping: options.damping,
        brightness: options.brightness ?? 0.72,
        vibrato: options.vibrato ?? 0,
        recordable: options.recordable !== false
      });
    }

    async strumChord(freqs = [82.41, 123.47, 164.81, 196.00], spacingMs = 38, options = {}) {
      await this._ensureRunning();
      if (!this.ctx || this.isMuted) return;

      this._sendDsp({
        type: 'strum',
        freqs,
        spacingMs,
        velocity: options.velocity ?? 0.88,
        brightness: options.brightness ?? 0.70,
        recordable: options.recordable !== false
      });
    }

    async toggleLooperRecord() {
      await this._ensureRunning();
      this._sendDsp({ type: 'looperToggle' });
    }

    async clearLooper() {
      await this._ensureRunning();
      this._sendDsp({ type: 'looperClear' });
    }

    async cycleArrangementSection() {
      await this._ensureRunning();
      this._sendDsp({ type: 'cycleSection' });
    }

    async improviseProgression(bankKey = null) {
      await this._ensureRunning();
      this._sendDsp({ type: 'improviseBank', bank: bankKey });
    }

    async setStudioMix(mix = {}) {
      await this._ensureRunning();
      this._sendDsp({
        type: 'mix',
        rain: mix.rain,
        bass: mix.bass,
        guitar: mix.guitar,
        secret: mix.secret
      });
    }

    async setVinylState(state = {}) {
      await this._ensureRunning();
      this._sendDsp({
        type: 'vinylState',
        ...state
      });
    }

    async setTapeState(state = {}) {
      await this._ensureRunning();
      this._sendDsp({
        type: 'tapeState',
        ...state
      });
    }

    async playFoley(kind = 'switch') {
      await this._ensureRunning();
      if (!this.ctx || this.isMuted || !this.foleyBus) return;
      const now = this.ctx.currentTime;

      if (kind === 'needle') {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.14);
        g.gain.setValueAtTime(0.28, now);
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
          g.gain.setValueAtTime(0.16, now + offset);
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
        g.gain.setValueAtTime(0.06, now);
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
        g.gain.setValueAtTime(0.08, now);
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