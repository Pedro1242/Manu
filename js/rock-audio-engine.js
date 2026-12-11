/**
 * RockAudioEngine v3.0 — Motor DSP Generativo, Banda Virtual & 5-Bus Architecture
 * - Compositor Generativo Sample-Accurate (progresiones de 4 compases, bajo dinámico,
 *   improvisación de guitarra sobre escalas modales y humanización de velocidad).
 * - Sintetizador Procedural de Batería (Kick, Snare con bordonera, Hi-Hat metálico + fills).
 * - Karplus-Strong de 16 voces con filtro Allpass fraccional (afinación exacta) y delaySamples.
 * - 5 Buses independientes (Cuerdas, Bajo, Batería, Ambiente con Sidechain cruzado, Foley).
 */
(function (global) {
  'use strict';

  const WORKLET_PROCESSOR_CODE = `
    const MAX_VOICES = 16;
    const MAX_BUFFER_LEN = 2400;

    // Progresiones armónicas de 4 compases con escalas en Hz para improvisación
    const HARMONIC_BANKS = {
      neon_rock: {
        name: 'Neon Rock (Em)',
        bpm: 112,
        chords: [
          { symbol: 'Em9',   bass: [82.41, 123.47, 164.81, 146.83], scale: [329.63, 369.99, 392.00, 440.00, 493.88, 587.33, 659.25] },
          { symbol: 'Cmaj7', bass: [65.41, 98.00,  130.81, 123.47], scale: [329.63, 392.00, 440.00, 493.88, 523.25, 587.33, 659.25] },
          { symbol: 'G6',    bass: [98.00, 146.83, 196.00, 164.81], scale: [293.66, 329.63, 392.00, 440.00, 493.88, 587.33, 659.25] },
          { symbol: 'Dsus4', bass: [73.42, 110.00, 146.83, 92.50],  scale: [293.66, 329.63, 369.99, 392.00, 440.00, 493.88, 587.33] }
        ]
      },
      midnight_ballad: {
        name: 'Balada Íntima (Am)',
        bpm: 94,
        chords: [
          { symbol: 'Am9',    bass: [55.00, 82.41,  110.00, 98.00],  scale: [220.00, 246.94, 261.63, 293.66, 329.63, 392.00, 440.00] },
          { symbol: 'Fmaj7',  bass: [87.31, 130.81, 174.61, 164.81], scale: [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 523.25] },
          { symbol: 'Cmaj9',  bass: [65.41, 98.00,  130.81, 123.47], scale: [261.63, 293.66, 329.63, 392.00, 440.00, 493.88, 523.25] },
          { symbol: 'E7sus4', bass: [82.41, 123.47, 164.81, 73.42],  scale: [246.94, 293.66, 329.63, 415.30, 440.00, 493.88, 587.33] }
        ]
      },
      velvet_drive: {
        name: 'Velvet Drive (Dm)',
        bpm: 120,
        chords: [
          { symbol: 'Dm9',    bass: [73.42, 110.00, 146.83, 130.81], scale: [293.66, 329.63, 349.23, 392.00, 440.00, 523.25, 587.33] },
          { symbol: 'Bbmaj7', bass: [58.27, 87.31,  116.54, 110.00], scale: [293.66, 349.23, 392.00, 440.00, 466.16, 523.25, 587.33] },
          { symbol: 'F6',     bass: [87.31, 130.81, 174.61, 146.83], scale: [261.63, 293.66, 349.23, 392.00, 440.00, 523.25, 587.33] },
          { symbol: 'A7alt',  bass: [55.00, 82.41,  110.00, 77.78],  scale: [220.00, 261.63, 277.18, 329.63, 349.23, 392.00, 440.00] }
        ]
      }
    };

    const BANK_KEYS = ['neon_rock', 'midnight_ballad', 'velvet_drive'];

    class RockDspEngineV3Processor extends AudioWorkletProcessor {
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
            panL: i % 2 === 0 ? 0.94 : 0.78,
            panR: i % 2 === 0 ? 0.78 : 0.94,
            age: 0,
            maxAge: 192000
          };
        }

        // 2. Estado de mezcla y niveles suavizados
        this.rainGain = 0;
        this.targetRainGain = 0;
        this.vinylGain = 0;
        this.targetVinylGain = 0;
        this.rhythmLevel = 0; // Bajo + Batería
        this.targetRhythmLevel = 0;
        this.guitarGenLevel = 0; // Guitarra generativa
        this.targetGuitarGenLevel = 0;
        this.secretLevel = 0; // Armonía cristalina
        this.targetSecretLevel = 0;
        this.autoBandEnabled = false;

        // Articulación global
        this.bendSemitones = 0;
        this.targetBendSemitones = 0;
        this.palmMute = false;

        // 3. Estado del Compositor Generativo
        this.bankKey = 'neon_rock';
        this.bpm = HARMONIC_BANKS.neon_rock.bpm;
        this.samplesPer16th = Math.floor((sampleRate * 60) / (this.bpm * 4));
        this.stepSampleCounter = 0;
        this.stepInBar = 0;   // 0..15
        this.barInPhrase = 0; // 0..3
        this.melodyScaleIdx = 2;
        this.lastNoteFreq = 329.63;
        this.telemetryCounter = 0;

        // 4. Sintetizador de Bajo Analógico
        this.bassPhase = 0;
        this.bassFreq = 82.41;
        this.bassTargetFreq = 82.41;
        this.bassEnv = 0;
        this.bassLpState = 0;

        // 5. Sintetizador Procedural de Batería (Kick, Snare, Hi-Hat)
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

        // 6. Estado de Vinilo Gatefold y Walkman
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

        // 7. Lluvia rosa y Sidechain Envelope
        this.b0 = 0; this.b1 = 0; this.b2 = 0;
        this.rainLp = 0;
        this.sidechainEnv = 0;

        this.port.onmessage = (e) => this.handleMessage(e.data || {});
      }

      handleMessage(msg) {
        switch (msg.type) {
          case 'pluck':
            this.spawnVoice(
              msg.freq || 164.81,
              msg.velocity ?? 0.86,
              msg.damping ?? (this.palmMute ? 0.974 : 0.9958),
              msg.brightness ?? 0.60,
              0
            );
            break;
          case 'strum': {
            const freqs = msg.freqs || [];
            const spacingSamples = Math.floor(((msg.spacingMs || 40) / 1000) * sampleRate);
            for (let i = 0; i < freqs.length; i++) {
              this.spawnVoice(
                freqs[i],
                (msg.velocity ?? 0.84) * (1 - i * 0.04),
                this.palmMute ? 0.975 : 0.9958,
                msg.brightness ?? 0.58,
                i * spacingSamples
              );
            }
            break;
          }
          case 'bend':
            this.targetBendSemitones = Math.max(-4, Math.min(4, msg.semitones || 0));
            break;
          case 'palmMute':
            this.palmMute = Boolean(msg.enabled);
            break;
          case 'mix':
            if (typeof msg.rain === 'number') this.targetRainGain = msg.rain;
            if (typeof msg.bass === 'number') this.targetRhythmLevel = msg.bass;
            if (typeof msg.guitar === 'number') this.targetGuitarGenLevel = msg.guitar;
            if (typeof msg.secret === 'number') this.targetSecretLevel = msg.secret;
            break;
          case 'autoBand':
            this.autoBandEnabled = Boolean(msg.enabled);
            if (this.autoBandEnabled) {
              if (this.targetRhythmLevel < 0.65) this.targetRhythmLevel = 0.78;
              if (this.targetGuitarGenLevel < 0.65) this.targetGuitarGenLevel = 0.74;
              if (this.targetSecretLevel < 0.45) this.targetSecretLevel = 0.55;
            }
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
          bpm: this.bpm
        });
      }

      configureVoiceTuning(voice, freq) {
        const clamped = Math.max(45, Math.min(2200, freq));
        const exactPeriod = Math.min(MAX_BUFFER_LEN - 6, sampleRate / clamped);
        // Compensar 0.5 muestras de retardo del filtro promediador lowpass
        const netDelay = Math.max(4, exactPeriod - 0.5);
        const intDelay = Math.floor(netDelay);
        const frac = netDelay - intDelay;

        voice.basePeriod = exactPeriod;
        voice.delayLen = intDelay;
        voice.allpassCoeff = (1 - frac) / (1 + frac);
      }

      spawnVoice(freq, velocity, damping, brightness, delaySamples = 0) {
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
        const step = this.stepInBar;
        const isTurnaroundBar = (this.barInPhrase % 4) === 3;

        if (step === 0) {
          this.emitHarmonyTelemetry();
        }

        // A. Sección Rítmica Generativa (Bajo + Batería Procedural)
        if (this.targetRhythmLevel > 0.04) {
          const rLvl = this.targetRhythmLevel;

          // Bajo dinámico siguiendo tónica, quinta, octava y nota de paso
          if (step === 0) {
            this.bassTargetFreq = chord.bass[0];
            this.bassEnv = 1.0;
          } else if (step === 6 && Math.random() < 0.72) {
            this.bassTargetFreq = chord.bass[1];
            this.bassEnv = 0.78;
          } else if (step === 8) {
            this.bassTargetFreq = Math.random() < 0.5 ? chord.bass[0] : chord.bass[2];
            this.bassEnv = 0.90;
          } else if (step === 14 && (isTurnaroundBar || Math.random() < 0.55)) {
            this.bassTargetFreq = chord.bass[3];
            this.bassEnv = 0.82;
          }

          // Kick procedural
          if (step === 0 || step === 8 || (step === 10 && Math.random() < 0.45) || (isTurnaroundBar && step === 6)) {
            this.kickEnv = 1.0 * rLvl;
            this.kickPitchEnv = 1.0;
            this.kickPhase = 0;
          }

          // Snare en tiempos 2 y 4 (pasos 4 y 12) + redoble generativo en compás 4
          if (step === 4 || step === 12) {
            this.snareEnv = 0.95 * rLvl;
            this.snareToneEnv = 1.0;
          } else if (isTurnaroundBar && step >= 13 && Math.random() < 0.78) {
            const fillScale = 0.55 + (step - 13) * 0.16;
            this.snareEnv = fillScale * rLvl;
            this.snareToneEnv = fillScale;
          }

          // Hi-Hat en corcheas + variaciones en semicorcheas
          if (step % 2 === 0 || (Math.random() < 0.32 && step > 4)) {
            const isOpenHat = (step === 10 && !isTurnaroundBar && Math.random() < 0.35);
            this.hatEnv = (step % 4 === 0 ? 0.52 : 0.34) * rLvl;
            this.hatDecay = isOpenHat ? 0.99935 : 0.9962;
          }
        }

        // B. Guitarra Solista Generativa (Caminata modal sobre la escala del acorde)
        if (this.targetGuitarGenLevel > 0.08) {
          const gLvl = this.targetGuitarGenLevel;
          const density = step % 4 === 0 ? 0.85 : (step % 2 === 0 ? 0.52 : 0.28);

          if (Math.random() < density) {
            const scale = chord.scale;
            if (step === 0) {
              // En el tiempo 1 aterriza en una nota estructural del acorde (0, 2 o 4)
              const chordTones = [0, 2, 4];
              this.melodyScaleIdx = chordTones[Math.floor(Math.random() * chordTones.length)];
            } else {
              const delta = [-2, -1, 1, 1, 2][Math.floor(Math.random() * 5)];
              this.melodyScaleIdx = Math.max(0, Math.min(scale.length - 1, this.melodyScaleIdx + delta));
            }

            let freq = scale[this.melodyScaleIdx];
            if (isTurnaroundBar && step >= 12 && Math.random() < 0.45) {
              freq *= 2; // Octava alta expresiva al cierre de frase
            }
            this.lastNoteFreq = freq;

            const humanVel = (0.42 + gLvl * 0.42) * (0.86 + Math.random() * 0.24);
            this.spawnVoice(
              freq,
              humanVel,
              this.palmMute ? 0.975 : 0.9956,
              0.50 + gLvl * 0.30,
              0
            );
          }
        }

        // C. Armonía Cristalina Oculta (Canal 4)
        if (this.targetSecretLevel > 0.14 && (step === 0 || step === 6 || step === 12)) {
          const sLvl = this.targetSecretLevel;
          const harmonicIdx = step === 0 ? 4 : (step === 6 ? 2 : 6);
          const harmonicFreq = chord.scale[harmonicIdx % chord.scale.length] * 2;
          this.spawnVoice(harmonicFreq, 0.24 + sLvl * 0.32, 0.997, 0.74, 0);
        }

        // Avanzar reloj musical
        this.stepInBar++;
        if (this.stepInBar >= 16) {
          this.stepInBar = 0;
          this.barInPhrase = (this.barInPhrase + 1) % 4;
        }
      }

      process(inputs, outputs) {
        const strOut = outputs[0];
        const bassOut = outputs[1];
        const drumOut = outputs[2];
        const ambOut = outputs[3];

        if (!strOut || !strOut[0]) return true;

        const strL = strOut[0];
        const strR = strOut[1] || strOut[0];
        const bassL = bassOut && bassOut[0] ? bassOut[0] : null;
        const bassR = bassOut && bassOut[1] ? bassOut[1] : bassL;
        const drumL = drumOut && drumOut[0] ? drumOut[0] : null;
        const drumR = drumOut && drumOut[1] ? drumOut[1] : drumL;
        const ambL = ambOut && ambOut[0] ? ambOut[0] : null;
        const ambR = ambOut && ambOut[1] ? ambOut[1] : ambL;

        const blockLen = strL.length;

        for (let i = 0; i < blockLen; i++) {
          // Suavizado de parámetros
          this.rainGain += (this.targetRainGain - this.rainGain) * 0.0012;
          this.vinylGain += (this.targetVinylGain - this.vinylGain) * 0.0018;
          this.rhythmLevel += (this.targetRhythmLevel - this.rhythmLevel) * 0.002;
          this.guitarGenLevel += (this.targetGuitarGenLevel - this.guitarGenLevel) * 0.002;
          this.secretLevel += (this.targetSecretLevel - this.secretLevel) * 0.002;
          this.bendSemitones += (this.targetBendSemitones - this.bendSemitones) * 0.0035;
          this.vinylSpeed += (this.targetVinylSpeed - this.vinylSpeed) * 0.0025;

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
              this.spawnVoice(note, 0.56, 0.9958, 0.48, 0);
              this.vinylStep++;
            }
          }

          // Reloj del Walkman (Lado A / Lado B)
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
              this.spawnVoice(f, this.tapeMode === 'rew' ? 0.32 : 0.64, 0.9945, this.tapeSide === 'A' ? 0.62 : 0.44, 0);
              this.tapeStep++;
            }
          }

          // 1. Bus Cuerdas: Karplus-Strong + Allpass Fraccional + Pitch-Bend
          const bendRatio = Math.pow(2, this.bendSemitones / 12);
          let sumStrL = 0;
          let sumStrR = 0;

          for (let v = 0; v < MAX_VOICES; v++) {
            const voice = this.voices[v];
            if (!voice.active) continue;

            if (voice.delaySamples > 0) {
              voice.delaySamples--;
              continue;
            }

            // Ajustar dinámicamente retardo si hay pitch-bend activo
            let effDelay = voice.delayLen;
            let coeff = voice.allpassCoeff;
            if (Math.abs(this.bendSemitones) > 0.005) {
              const bentPeriod = Math.max(6, Math.min(MAX_BUFFER_LEN - 6, (voice.basePeriod / bendRatio) - 0.5));
              effDelay = Math.floor(bentPeriod);
              const f = bentPeriod - effDelay;
              coeff = (1 - f) / (1 + f);
            }

            const idx = voice.writeIdx % effDelay;
            const rawSample = voice.buf[idx];

            // Filtro promediador lowpass de cuerda
            const avg = 0.5 * (rawSample + voice.prevAvg) * voice.damping;
            voice.prevAvg = rawSample;

            // Filtro Allpass de 1er orden para afinación exacta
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

          strL[i] = sumStrL * 0.52;
          strR[i] = sumStrR * 0.52;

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

          // 3. Bus Batería Procedural (Kick + Snare + Hi-Hat)
          let drumSampleL = 0;
          let drumSampleR = 0;
          if (this.rhythmLevel > 0.002) {
            // Kick
            let kickOut = 0;
            if (this.kickEnv > 0.0005) {
              const kFreq = 45 + 115 * this.kickPitchEnv;
              this.kickPhase += kFreq / sampleRate;
              if (this.kickPhase >= 1) this.kickPhase -= 1;
              kickOut = Math.tanh(Math.sin(this.kickPhase * 2 * Math.PI) * 1.6) * this.kickEnv * 0.68;
              this.kickEnv *= 0.99945;
              this.kickPitchEnv *= 0.9978;
            }

            // Snare (cuerpo tonal + bordonera ruido filtrado)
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

            // Hi-Hat metálico (6 osciladores inarmónicos)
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

            drumSampleL = kickOut + snareOut * 0.96 + hatOut * 0.85;
            drumSampleR = kickOut + snareOut * 1.04 + hatOut * 1.15;
          }
          if (drumL) drumL[i] = drumSampleL;
          if (drumR) drumR[i] = drumSampleR;

          // 4. Bus Ambiente con Sidechain Cruzado (reacciona a cuerdas, bajo y batería)
          const transientEnergy = Math.min(
            1,
            Math.abs(strL[i]) * 1.7 + Math.abs(bassSample) * 1.3 + Math.abs(drumSampleL) * 1.8
          );
          if (transientEnergy > this.sidechainEnv) {
            this.sidechainEnv += (transientEnergy - this.sidechainEnv) * 0.022;
          } else {
            this.sidechainEnv += (transientEnergy - this.sidechainEnv) * 0.00045;
          }
          const duckFactor = Math.max(0.38, 1.0 - this.sidechainEnv * 0.58);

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

    registerProcessor('rock-dsp-engine-v3', RockDspEngineV3Processor);
  `;

  class RockAudioEngine {
    constructor() {
      this.ctx = null;
      this.workletNode = null;
      this.isReady = false;
      this.initPromise = null;
      this.isMuted = false;

      // 5 Buses independientes
      this.masterBus = null;
      this.masterCompressor = null;
      this.musicBus = null;
      this.bassBus = null;
      this.drumBus = null;
      this.ambientBus = null;
      this.foleyBus = null;

      // Cadena de Guitarra & Reverb
      this.pickupFilter = null;
      this.driveNode = null;
      this.reverbSend = null;
      this.drumReverbSend = null;

      // Analizadores FFT
      this.masterAnalyser = null;
      this.musicAnalyser = null;
      this.freqData = null;
      this.musicFreqData = null;
      this.mediaAttached = false;

      // Telemetría armónica en vivo
      this.harmonyInfo = {
        bankName: 'Neon Rock (Em)',
        chordSymbol: 'Em9',
        bar: 1,
        bpm: 112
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

        // 1. Bus Master + Compresor + Analyser FFT
        this.masterCompressor = this.ctx.createDynamicsCompressor();
        this.masterCompressor.threshold.value = -14;
        this.masterCompressor.knee.value = 16;
        this.masterCompressor.ratio.value = 4.5;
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

        this.drumBus = this.ctx.createGain();
        this.drumBus.gain.value = 1.02;
        this.drumBus.connect(this.masterCompressor);

        this.ambientBus = this.ctx.createGain();
        this.ambientBus.gain.value = 0.92;
        this.ambientBus.connect(this.masterCompressor);

        this.foleyBus = this.ctx.createGain();
        this.foleyBus.gain.value = 0.85;
        this.foleyBus.connect(this.masterCompressor);

        // 3. Reverberación de Estudio (Convolver estéreo)
        const studioConvolver = this.ctx.createConvolver();
        studioConvolver.buffer = this._buildRoomImpulse(1.55, 2.7);

        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.25;
        this.reverbSend.connect(studioConvolver);

        this.drumReverbSend = this.ctx.createGain();
        this.drumReverbSend.gain.value = 0.14;
        this.drumBus.connect(this.drumReverbSend);
        this.drumReverbSend.connect(studioConvolver);

        studioConvolver.connect(this.masterCompressor);

        // 4. Cadena de Amplificador de Guitarra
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

        // 5. Instanciar AudioWorklet v3 (4 salidas estéreo = 8 canales DSP)
        if (this.ctx.audioWorklet) {
          try {
            const blob = new Blob([WORKLET_PROCESSOR_CODE], { type: 'application/javascript' });
            const url = URL.createObjectURL(blob);
            await this.ctx.audioWorklet.addModule(url);
            URL.revokeObjectURL(url);

            this.workletNode = new AudioWorkletNode(this.ctx, 'rock-dsp-engine-v3', {
              numberOfInputs: 0,
              numberOfOutputs: 4,
              outputChannelCount: [2, 2, 2, 2]
            });

            this.workletNode.port.onmessage = (e) => {
              const d = e.data || {};
              if (d.type === 'telemetry') {
                this.harmonyInfo = {
                  bankName: d.bankName || this.harmonyInfo.bankName,
                  chordSymbol: d.chordSymbol || this.harmonyInfo.chordSymbol,
                  bar: d.bar || this.harmonyInfo.bar,
                  bpm: d.bpm || this.harmonyInfo.bpm
                };
              }
            };

            this.workletNode.connect(this.pickupFilter, 0); // Bus 0: Cuerdas/Guitarra
            this.workletNode.connect(this.bassBus, 1);      // Bus 1: Bajo
            this.workletNode.connect(this.drumBus, 2);      // Bus 2: Batería
            this.workletNode.connect(this.ambientBus, 3);   // Bus 3: Ambiente + Sidechain
          } catch (err) {
            console.warn('[RockAudioEngine v3] Fallback activado:', err);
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
      if (!this.ctx || this.isMuted) return;
      if (this.ctx.state === 'suspended') await this.ctx.resume().catch(() => {});

      // Disparo 100% sample-accurate dentro del AudioWorklet (cero setTimeout)
      if (this.workletNode) {
        this.workletNode.port.postMessage({
          type: 'strum',
          freqs,
          spacingMs,
          velocity: options.velocity ?? 0.84,
          brightness: options.brightness ?? 0.58
        });
      }
    }

    async setAutoBand(enabled) {
      await this.init();
      if (this.workletNode) {
        this.workletNode.port.postMessage({ type: 'autoBand', enabled: Boolean(enabled) });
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