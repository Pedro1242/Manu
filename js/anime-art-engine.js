/**
 * AnimeArtEngine v6.0.0
 * Motor de ilustración y audio procedural estilo Anime / Webtoon Lo-Fi:
 * - Lip-Sync dinámico por fonemas/vocales y actuación de hablante activo (Él / Ella)
 * - Atmósfera volumétrica (nubes parallax, haces de luz, neblina de horizonte) y toque interactivo
 * - Rostros anime 3/4 con inercia secundaria, cacheo HiDPI y tinte ambiental
 * - ProceduralSoundEngine: síntesis Web Audio virtual (voces, música Lo-Fi, lluvia/viento y SFX)
 */
(function (global) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function formatTimeMMSS(sec) {
    const safe = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function createGlowSprite(size, innerColor, midColor) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const gctx = c.getContext('2d');
    const half = size * 0.5;
    const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, innerColor);
    if (midColor) grad.addColorStop(0.45, midColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  const PALETTES = {
    starlight: {
      skyTop: '#050617',
      skyMid: '#121842',
      skyBottom: '#2d1a4e',
      accent: '#38bdf8',
      warm: '#fbbf24',
      rimLeft: '#7dd3fc',
      rimRight: '#f9a8d4',
      haze: 'rgba(56, 189, 248, 0.22)',
      hazeWarm: 'rgba(244, 114, 182, 0.24)',
      ambientTint: 'rgba(56, 189, 248, 0.08)',
      cloudColor: 'rgba(125, 211, 252, 0.06)',
      beamColor: 'rgba(254, 249, 195, 0.06)'
    },
    drive_in_sunset: {
      skyTop: '#0a051d',
      skyMid: '#2b1045',
      skyBottom: '#6b1d4a',
      accent: '#fb7185',
      warm: '#fde047',
      rimLeft: '#93c5fd',
      rimRight: '#fda4af',
      haze: 'rgba(251, 113, 133, 0.22)',
      hazeWarm: 'rgba(253, 224, 71, 0.2)',
      ambientTint: 'rgba(251, 113, 133, 0.11)',
      cloudColor: 'rgba(253, 164, 175, 0.07)',
      beamColor: 'rgba(253, 224, 71, 0.07)'
    },
    lantern_velitas: {
      skyTop: '#080416',
      skyMid: '#260d2e',
      skyBottom: '#591c27',
      accent: '#fbbf24',
      warm: '#fb923c',
      rimLeft: '#fde68a',
      rimRight: '#fda4af',
      haze: 'rgba(251, 191, 36, 0.24)',
      hazeWarm: 'rgba(251, 113, 133, 0.22)',
      ambientTint: 'rgba(251, 191, 36, 0.12)',
      cloudColor: 'rgba(253, 230, 138, 0.06)',
      beamColor: 'rgba(251, 191, 36, 0.07)'
    },
    cafe_cozy: {
      skyTop: '#120a18',
      skyMid: '#2b1726',
      skyBottom: '#4a252c',
      accent: '#f59e0b',
      warm: '#fde68a',
      rimLeft: '#fde68a',
      rimRight: '#fda4af',
      haze: 'rgba(245, 158, 11, 0.2)',
      hazeWarm: 'rgba(244, 63, 94, 0.2)',
      ambientTint: 'rgba(245, 158, 11, 0.11)',
      cloudColor: 'rgba(253, 230, 138, 0.05)',
      beamColor: 'rgba(253, 230, 138, 0.06)'
    },
    aurora_infinite: {
      skyTop: '#040b1a',
      skyMid: '#0c2340',
      skyBottom: '#1e1b4b',
      accent: '#34d399',
      warm: '#38bdf8',
      rimLeft: '#6ee7b7',
      rimRight: '#a5b4fc',
      haze: 'rgba(52, 211, 153, 0.22)',
      hazeWarm: 'rgba(129, 140, 248, 0.22)',
      ambientTint: 'rgba(52, 211, 153, 0.11)',
      cloudColor: 'rgba(52, 211, 153, 0.08)',
      beamColor: 'rgba(110, 231, 183, 0.07)'
    },
    dream_fade: {
      skyTop: '#06081a',
      skyMid: '#1f133d',
      skyBottom: '#5a2244',
      accent: '#fbbf24',
      warm: '#fde047',
      rimLeft: '#93c5fd',
      rimRight: '#fda4af',
      haze: 'rgba(251, 191, 36, 0.16)',
      hazeWarm: 'rgba(251, 113, 133, 0.16)',
      ambientTint: 'rgba(251, 191, 36, 0.08)',
      cloudColor: 'rgba(253, 224, 71, 0.06)',
      beamColor: 'rgba(253, 230, 138, 0.09)'
    },
    morning_sunlight: {
      skyTop: '#10254a',
      skyMid: '#2f5282',
      skyBottom: '#8c5362',
      accent: '#fbbf24',
      warm: '#fde68a',
      rimLeft: '#fde68a',
      rimRight: '#fecdd3',
      haze: 'rgba(253, 230, 138, 0.18)',
      hazeWarm: 'rgba(251, 113, 133, 0.16)',
      ambientTint: 'rgba(251, 191, 36, 0.07)',
      cloudColor: 'rgba(255, 237, 213, 0.10)',
      beamColor: 'rgba(254, 249, 195, 0.12)'
    },
    phone_dawn: {
      skyTop: '#080e24',
      skyMid: '#181e42',
      skyBottom: '#3c2445',
      accent: '#38bdf8',
      warm: '#fbbf24',
      rimLeft: '#7dd3fc',
      rimRight: '#fda4af',
      haze: 'rgba(56, 189, 248, 0.18)',
      hazeWarm: 'rgba(251, 191, 36, 0.16)',
      ambientTint: 'rgba(56, 189, 248, 0.07)',
      cloudColor: 'rgba(186, 230, 253, 0.07)',
      beamColor: 'rgba(253, 230, 138, 0.09)'
    }
  };

  const EMOTE_HEART_OFFSETS = [
    [-34, -4],
    [0, -18],
    [34, -2]
  ];
  const EMOTE_SPARKLE_OFFSETS = [
    [-54, 4],
    [54, -6],
    [0, -22]
  ];
  const FIREWORK_BURSTS = [
    { rx: 0.2, ry: 0.24, c: '#fbbf24', offset: 0 },
    { rx: 0.78, ry: 0.2, c: '#f43f5e', offset: 1.7 },
    { rx: 0.5, ry: 0.16, c: '#38bdf8', offset: 3.1 }
  ];
  const CONSTELLATION_PTS = [
    [-48, -12], [-24, -22], [0, 0],
    [24, -22], [48, -12], [24, 16],
    [0, 0], [-24, 16], [-48, -12]
  ];

  // =========================================================================
  // 0. MOTOR DE AUDIO VIRTUAL PROCEDURAL (Web Audio API — Cero Archivos)
  // =========================================================================
  class ProceduralSoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.ambienceGain = null;
      this.sfxGain = null;
      this.voiceGain = null;

      this.muted = false;
      this.musicPlaying = false;
      this.currentMood = 'starlight';
      this.currentAmbience = null;

      this._musicTimer = null;
      this._chordStep = 0;
      this._ambienceNodes = [];
      this._noiseBuffer = null;
      this._boundStage = null;
      this._lastSyllableTime = 0;

      this._setupAutoUnlock();
    }

    _setupAutoUnlock() {
      const unlock = () => {
        this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }

    init() {
      if (this.ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();

      // Compresor maestro suave anti-clipping + Reverb cálida de estudio
      this.masterComp = this.ctx.createDynamicsCompressor();
      this.masterComp.threshold.value = -9;
      this.masterComp.knee.value = 10;
      this.masterComp.ratio.value = 3.5;
      this.masterComp.attack.value = 0.005;
      this.masterComp.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1.15;
      this.masterComp.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.28;
      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = this._createWarmReverbImpulse(1.65, 2.8);
      this.reverbSend.connect(this.convolver);
      this.convolver.connect(this.masterComp);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.50;
      this.musicGain.connect(this.masterComp);
      this.musicGain.connect(this.reverbSend);

      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0.30;
      this.ambienceGain.connect(this.masterComp);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.58;
      this.sfxGain.connect(this.masterComp);
      this.sfxGain.connect(this.reverbSend);

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 0.34;
      this.voiceGain.connect(this.masterComp);

      this._noiseBuffer = this._createPinkNoiseBuffer(3);
      return true;
    }

    _createWarmReverbImpulse(seconds = 1.6, decay = 2.6) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * seconds);
      const impulse = this.ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, decay);
          const n = (Math.random() * 2 - 1) * env;
          lp = lp * 0.68 + n * 0.32;
          data[i] = lp * 0.7;
        }
      }
      return impulse;
    }

    bindStage(stage) {
      this._boundStage = stage;
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1.15, this.ctx.currentTime, 0.04);
      }
      return this.muted;
    }

    toggleMute() {
      return this.setMuted(!this.muted);
    }

    _createPinkNoiseBuffer(seconds = 3) {
      const sr = this.ctx.sampleRate;
      const len = sr * seconds;
      const buf = this.ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }
      return buf;
    }

    // -----------------------------------------------------------------------
    // 1. MÚSICA LO-FI / PIANO ELÉCTRICO AMBIENTAL GENERATIVO
    // -----------------------------------------------------------------------
    startMusic(mood = 'starlight') {
      this.currentMood = mood;
      if (!this.init()) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicPlaying) return;

      this.musicPlaying = true;
      this._chordStep = 0;

      const progressions = {
        starlight: [
          [174.61, 220.00, 261.63, 329.63], // Fmaj7
          [164.81, 196.00, 246.94, 293.66], // Em7
          [146.83, 174.61, 220.00, 261.63], // Dm7
          [130.81, 196.00, 246.94, 329.63]  // Cmaj7
        ],
        drive_in_sunset: [
          [220.00, 261.63, 329.63, 392.00], // Am7
          [174.61, 220.00, 261.63, 329.63], // Fmaj7
          [130.81, 164.81, 196.00, 246.94], // Cmaj7
          [196.00, 246.94, 293.66, 329.63]  // G6
        ],
        lantern_velitas: [
          [196.00, 246.94, 293.66, 369.99], // Gmaj7
          [164.81, 196.00, 246.94, 293.66], // Em7
          [130.81, 164.81, 196.00, 246.94], // Cmaj7
          [146.83, 220.00, 261.63, 329.63]  // D9sus4
        ],
        cafe_cozy: [
          [146.83, 174.61, 220.00, 261.63], // Dm7
          [196.00, 246.94, 293.66, 349.23], // G7
          [130.81, 164.81, 196.00, 246.94], // Cmaj7
          [220.00, 261.63, 329.63, 392.00]  // Am7
        ],
        aurora_infinite: [
          [130.81, 196.00, 246.94, 329.63], // Cmaj7
          [146.83, 220.00, 261.63, 329.63], // Dm9
          [164.81, 246.94, 293.66, 392.00], // Em7
          [174.61, 220.00, 261.63, 329.63]  // Fmaj7
        ],
        dream_fade: [
          [196.00, 246.94, 293.66, 369.99],
          [174.61, 220.00, 261.63, 329.63],
          [164.81, 196.00, 246.94, 329.63],
          [130.81, 196.00, 246.94, 329.63]
        ],
        morning_sunlight: [
          [261.63, 329.63, 392.00, 493.88], // Cmaj7
          [220.00, 261.63, 329.63, 392.00], // Am7
          [174.61, 220.00, 261.63, 329.63], // Fmaj7
          [196.00, 246.94, 293.66, 392.00]  // G6
        ],
        phone_dawn: [
          [174.61, 220.00, 261.63, 329.63],
          [196.00, 246.94, 293.66, 349.23],
          [220.00, 261.63, 329.63, 392.00],
          [164.81, 196.00, 246.94, 329.63]
        ]
      };

      const playStep = () => {
        if (!this.musicPlaying) return;
        if (this.ctx && this.ctx.state === 'running' && !this.muted) {
          const prog = progressions[this.currentMood] || progressions.starlight;
          const chord = prog[this._chordStep % prog.length];
          this._playLoFiChord(chord, 3.1);
          this._chordStep++;
        }
        this._musicTimer = setTimeout(playStep, 3200);
      };

      playStep();
    }

    stopMusic() {
      this.musicPlaying = false;
      clearTimeout(this._musicTimer);
    }

    _playLoFiChord(freqs, durationSec) {
      const now = this.ctx.currentTime;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(780, now);
      filter.frequency.exponentialRampToValueAtTime(340, now + durationSec);
      filter.connect(this.musicGain);

      // Bajo suave en la fundamental
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(freqs[0] * 0.5, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.32, now + 0.18);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      bassOsc.connect(bassGain);
      bassGain.connect(filter);
      bassOsc.start(now);
      bassOsc.stop(now + durationSec + 0.05);

      // Arpegio de teclas cálidas tipo Rhodes
      freqs.forEach((f, idx) => {
        const delay = idx * 0.085;
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now + delay);
        // Ligero vibrato Lo-Fi
        osc.detune.setValueAtTime((idx - 1.5) * 4, now + delay);

        noteGain.gain.setValueAtTime(0.0001, now + delay);
        noteGain.gain.linearRampToValueAtTime(0.16, now + delay + 0.14);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(noteGain);
        noteGain.connect(filter);
        osc.start(now + delay);
        osc.stop(now + durationSec + 0.05);
      });
    }

    // -----------------------------------------------------------------------
    // 2. AMBIENTE VIRTUAL SEGÚN EL ESCENARIO (Brisa, Lluvia, Café, Cosmos)
    // -----------------------------------------------------------------------
    setAmbience(environment) {
      if (!this.init()) return;
      if (this.currentAmbience === environment) return;
      this.stopAmbience();
      this.currentAmbience = environment;

      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      const envGain = this.ctx.createGain();

      if (environment === 'drive_in') {
        // Lluvia suave sobre el parabrisas y techo del auto
        filter.type = 'bandpass';
        filter.frequency.value = 1150;
        filter.Q.value = 0.7;
        envGain.gain.value = 0.42;
      } else if (environment === 'cafe_window') {
        // Murmullo cálido de cafetería nocturna
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        envGain.gain.value = 0.35;
      } else if (environment === 'deep_sky') {
        // Brisa etérea de altura
        filter.type = 'bandpass';
        filter.frequency.value = 320;
        filter.Q.value = 1.8;
        envGain.gain.value = 0.25;
      } else if (environment === 'bedroom_morning' || environment === 'phone_glow') {
        // Ambiente cálido y sereno de habitación al amanecer
        filter.type = 'lowpass';
        filter.frequency.value = 360;
        envGain.gain.value = 0.22;
      } else {
        // Brisa nocturna junto al lago o mirador (city_lake / mountain_overlook)
        filter.type = 'bandpass';
        filter.frequency.value = 460;
        filter.Q.value = 1.2;
        envGain.gain.value = 0.32;
      }

      // Modulación lenta de viento (LFO)
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.16;
      lfoGain.gain.value = 130;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      src.connect(filter);
      filter.connect(envGain);
      envGain.connect(this.ambienceGain);

      src.start();
      lfo.start();
      this._ambienceNodes = [src, lfo, filter, envGain, lfoGain];
    }

    stopAmbience() {
      for (let i = 0; i < this._ambienceNodes.length; i++) {
        const node = this._ambienceNodes[i];
        try {
          if (typeof node.stop === 'function') node.stop();
          node.disconnect();
        } catch (_) {}
      }
      this._ambienceNodes = [];
      this.currentAmbience = null;
    }

    // -----------------------------------------------------------------------
    // 3. VOCES SINTETIZADAS POR SÍLABA + SINCRONIZACIÓN DE BOCA (LIP-SYNC)
    // -----------------------------------------------------------------------
    speakCharacter(speaker, char = 'a') {
      const normalized = this._normalizeSpeaker(speaker);
      const cleanChar = String(char || '').toLowerCase();

      // Calcular apertura vocal para mover la boca incluso si el audio aún está desbloqueándose
      let aperture = 0;
      if (/[aá]/.test(cleanChar)) aperture = 1.0;
      else if (/[oó]/.test(cleanChar)) aperture = 0.8;
      else if (/[eé]/.test(cleanChar)) aperture = 0.62;
      else if (/[iíuú]/.test(cleanChar)) aperture = 0.44;
      else if (/[a-zñ]/.test(cleanChar)) aperture = 0.35;
      else aperture = 0.0;

      if (this._boundStage && typeof this._boundStage.feedSpeech === 'function') {
        this._boundStage.feedSpeech(normalized, aperture);
      }

      if (aperture <= 0.05) return;
      if (!this.init() || this.muted) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
        return;
      }

      const now = this.ctx.currentTime;
      if (now - this._lastSyllableTime < 0.072) return;
      this._lastSyllableTime = now;

      const osc = this.ctx.createOscillator();
      const formant = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      let baseFreq = 220;
      let lpFreq = 860;
      osc.type = 'sine';

      if (normalized === 'male') {
        // Timbre cálido y suave (sin pitido robótico)
        baseFreq = 164 + (Math.random() - 0.5) * 18 + aperture * 14;
        lpFreq = 620;
      } else if (normalized === 'female') {
        // Timbre cristalino aterciopelado
        baseFreq = 296 + (Math.random() - 0.5) * 24 + aperture * 18;
        lpFreq = 1040;
      } else {
        // Narrador: toque sutil tipo hoja/tecla
        baseFreq = 392 + (Math.random() - 0.5) * 20;
        lpFreq = 820;
      }

      formant.type = 'lowpass';
      formant.frequency.setValueAtTime(lpFreq, now);
      formant.Q.value = 0.7;

      const dur = 0.068;
      const peak = normalized === 'narrator' ? 0.045 : 0.11;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.03, now + dur * 0.55);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(formant);
      formant.connect(gain);
      gain.connect(this.voiceGain);

      osc.start(now);
      osc.stop(now + dur + 0.015);
    }

    _normalizeSpeaker(raw) {
      const s = String(raw || '').trim().toLowerCase();
      if (s === 'male' || s === 'el' || s === 'él') return 'male';
      if (s === 'female' || s === 'ella') return 'female';
      return 'narrator';
    }

    // -----------------------------------------------------------------------
    // 4. EFECTOS DE SONIDO PROCEDURALES (SFX)
    // -----------------------------------------------------------------------
    playSFX(type = 'sparkle') {
      if (!this.init() || this.muted) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
        return;
      }

      const now = this.ctx.currentTime;

      if (type === 'choice' || type === 'select') {
        const notes = [523.25, 659.25, 783.99]; // Do5 - Mi5 - Sol5
        notes.forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.045);
          g.gain.setValueAtTime(0.0001, now + i * 0.045);
          g.gain.linearRampToValueAtTime(0.22, now + i * 0.045 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.34);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(now + i * 0.045);
          osc.stop(now + i * 0.045 + 0.36);
        });
      } else if (type === 'hearts' || type === 'promise') {
        const notes = [587.33, 739.99, 880.00, 1174.66]; // Re5 - Fa#5 - La5 - Re6
        notes.forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.06);
          g.gain.setValueAtTime(0.0001, now + i * 0.06);
          g.gain.linearRampToValueAtTime(0.2, now + i * 0.06 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.55);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(now + i * 0.06);
          osc.stop(now + i * 0.06 + 0.58);
        });
      } else if (type === 'next') {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(510, now + 0.09);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.16, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.12);
      } else {
        // 'sparkle' al tocar la escena
        const notes = [880, 1174.66, 1318.51];
        notes.forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.03);
          g.gain.setValueAtTime(0.0001, now + i * 0.03);
          g.gain.linearRampToValueAtTime(0.14, now + i * 0.03 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.03 + 0.25);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(now + i * 0.03);
          osc.stop(now + i * 0.03 + 0.27);
        });
      }
    }
  }

  // =========================================================================
  // 1. RENDERIZADOR DE ESCENAS ANIME / NOVELA GRÁFICA (v6.0.0)
  // =========================================================================
  class SceneRenderer {
    constructor(canvas, initialConfig = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.logicalWidth = initialConfig.width || canvas.width || 680;
      this.logicalHeight = initialConfig.height || canvas.height || 330;
      this.dpr = 1;
      this.rafId = null;
      this.isVisible = true;
      this.startTime = performance.now();
      this._lastNow = this.startTime;

      this.blinkTimer = 0;
      this.isBlinking = false;
      this._saccadeTimer = 0;
      this._saccadeOffset = { x: 0, y: 0 };

      // Estado de habla y Lip-Sync en tiempo real
      this._speech = {
        speaker: null,       // 'male' | 'female' | 'narrator' | null
        targetMale: 0,
        targetFemale: 0,
        mouthMale: 0,
        mouthFemale: 0,
        decayTimer: 0
      };

      // Partículas interactivas al tocar/clicar la escena
      this._tapBursts = [];

      this._prevFrameCanvas = document.createElement('canvas');
      this._prevFrameCtx = this._prevFrameCanvas.getContext('2d');
      this._transitionAlpha = 0;
      this._transitionStart = 0;
      this._transitionDuration = 420;

      this._envLayer = document.createElement('canvas');
      this._envLayerCtx = this._envLayer.getContext('2d');
      this._envPadX = 24;
      this._envPadY = 12;

      this._vignetteCanvas = document.createElement('canvas');
      this._vignetteCtx = this._vignetteCanvas.getContext('2d');

      this._headSprites = {
        male: document.createElement('canvas'),
        female: document.createElement('canvas')
      };
      this._headSpriteSize = { w: 96, h: 120, ox: 48, oy: 78 };

      this._sprites = {};
      this._cachedGradients = {};

      this._targetPointer = { x: 0, y: 0 };
      this._pointer = { x: 0, y: 0 };

      this._shootingStar = { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0 };
      this._emoteTimeout = null;

      this.config = {
        palette: 'starlight',
        environment: 'city_lake',
        subject: 'couple_closeup',
        particles: 'fireflies',
        expression: 'smile',
        speaker: null,
        emote: null,
        closeness: 0.25,
        moon: true,
        milkyWay: true,
        fairyLights: false,
        fireworks: false,
        constellation: false,
        cinemaBars: true,
        blush: true,
        holdingHands: false,
        bokeh: true,
        interactiveTap: true,
        solo: null,
        dreamEcho: false,
        phoneMode: null,
        seed: 20261206,
        customOverlay: null,
        ...initialConfig
      };

      this._rng = mulberry32(this.config.seed);

      this.invalidateCaches();
      this._bindEvents();
      this.start();
    }

    invalidateCaches() {
      this._sprites = {};
      this._cachedGradients = {};
      this._transitionAlpha = 0;
      this._setupHiDPI();
      this._buildVignetteCache();
      this._buildStaticCache();
      this._rebuildPaletteCaches();
      this._rebuildHeadCaches();
      this._bakeEnvironmentLayer();
    }

    _setupHiDPI() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(this.logicalWidth * this.dpr);
      const ph = Math.round(this.logicalHeight * this.dpr);
      this.canvas.width = pw;
      this.canvas.height = ph;
      this._prevFrameCanvas.width = pw;
      this._prevFrameCanvas.height = ph;

      this._envLayer.width = Math.round((this.logicalWidth + this._envPadX * 2) * this.dpr);
      this._envLayer.height = Math.round((this.logicalHeight + this._envPadY * 2) * this.dpr);

      this._vignetteCanvas.width = pw;
      this._vignetteCanvas.height = ph;

      const hw = Math.round(this._headSpriteSize.w * this.dpr);
      const hh = Math.round(this._headSpriteSize.h * this.dpr);
      this._headSprites.male.width = hw;
      this._headSprites.male.height = hh;
      this._headSprites.female.width = hw;
      this._headSprites.female.height = hh;
    }

    _buildVignetteCache() {
      const w = this.logicalWidth;
      const h = this.logicalHeight;
      const vctx = this._vignetteCtx;
      vctx.save();
      vctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      vctx.clearRect(0, 0, w, h);
      const vig = vctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.3, w * 0.5, h * 0.5, w * 0.68);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(3, 4, 12, 0.52)');
      vctx.fillStyle = vig;
      vctx.fillRect(0, 0, w, h);
      vctx.restore();
    }

    _buildGlowSprites() {
      const pal = PALETTES[this.config.palette] || PALETTES.starlight;
      this._sprites = {
        warm: createGlowSprite(48, 'rgba(255, 255, 255, 0.95)', pal.warm + '88'),
        accent: createGlowSprite(48, 'rgba(255, 255, 255, 0.95)', pal.accent + '88'),
        rose: createGlowSprite(48, 'rgba(255, 228, 230, 0.95)', 'rgba(244, 63, 94, 0.55)'),
        gold: createGlowSprite(48, 'rgba(254, 249, 195, 0.95)', 'rgba(251, 191, 36, 0.6)'),
        moonHalo: createGlowSprite(200, 'rgba(254, 249, 195, 0.55)', 'rgba(186, 230, 253, 0.16)'),
        star: createGlowSprite(32, 'rgba(255, 255, 255, 1)', 'rgba(56, 189, 248, 0.65)'),
        bokehWarm: createGlowSprite(96, 'rgba(253, 224, 71, 0.2)', 'rgba(251, 191, 36, 0.06)'),
        bokehCool: createGlowSprite(96, 'rgba(56, 189, 248, 0.18)', 'rgba(129, 140, 248, 0.06)'),
        blushSoft: createGlowSprite(40, 'rgba(244, 114, 182, 0.36)', 'rgba(251, 113, 133, 0.1)'),
        blushStrong: createGlowSprite(44, 'rgba(244, 63, 94, 0.5)', 'rgba(251, 113, 133, 0.16)')
      };
    }

    _rebuildPaletteCaches() {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.logicalHeight;
      const pal = PALETTES[this.config.palette] || PALETTES.starlight;

      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, pal.skyTop);
      skyGrad.addColorStop(0.55, pal.skyMid);
      skyGrad.addColorStop(1, pal.skyBottom);

      const mwGrad = ctx.createLinearGradient(0, -58, 0, 58);
      mwGrad.addColorStop(0, 'rgba(186, 230, 253, 0)');
      mwGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.14)');
      mwGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');

      const horizonY = this.config.environment === 'city_lake' ? h * 0.74 : h * 0.84;
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      waterGrad.addColorStop(0, '#090d24');
      waterGrad.addColorStop(1, '#040612');

      const horizonMistGrad = ctx.createLinearGradient(0, horizonY - 46, 0, horizonY + 12);
      horizonMistGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
      horizonMistGrad.addColorStop(0.65, pal.cloudColor);
      horizonMistGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');

      const beamGrad = ctx.createLinearGradient(w * 0.8, 0, w * 0.35, h);
      beamGrad.addColorStop(0, pal.beamColor);
      beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      const coatGradL = ctx.createLinearGradient(0, 38, 0, 145);
      coatGradL.addColorStop(0, '#1e293b');
      coatGradL.addColorStop(0.6, '#131b2e');
      coatGradL.addColorStop(1, '#090d1a');

      const coatGradR = ctx.createLinearGradient(0, 38, 0, 145);
      coatGradR.addColorStop(0, '#4a1d54');
      coatGradR.addColorStop(0.6, '#2d1136');
      coatGradR.addColorStop(1, '#180820');

      const irisBlue = ctx.createLinearGradient(0, -6, 0, 6);
      irisBlue.addColorStop(0, '#0c2d48');
      irisBlue.addColorStop(0.42, '#0284c7');
      irisBlue.addColorStop(0.82, '#38bdf8');
      irisBlue.addColorStop(1, '#e0f2fe');

      const irisAmber = ctx.createLinearGradient(0, -6, 0, 6);
      irisAmber.addColorStop(0, '#2d0f04');
      irisAmber.addColorStop(0.42, '#9a3412');
      irisAmber.addColorStop(0.82, '#d97706');
      irisAmber.addColorStop(1, '#fef08a');

      const glowL = ctx.createRadialGradient(0, 0, 10, 0, 0, 160);
      glowL.addColorStop(0, pal.haze);
      glowL.addColorStop(1, 'rgba(0, 0, 0, 0)');

      const glowR = ctx.createRadialGradient(0, 0, 10, 0, 0, 160);
      glowR.addColorStop(0, pal.hazeWarm);
      glowR.addColorStop(1, 'rgba(0, 0, 0, 0)');

      const cafeWinGrad = ctx.createLinearGradient(0, 20, 0, h * 0.75);
      cafeWinGrad.addColorStop(0, '#0c122e');
      cafeWinGrad.addColorStop(1, '#2b1338');

      const scrW = 296;
      const scrH = 142;
      const scrX = (w - scrW) * 0.5;
      const scrY = 20;
      const filmGrad = ctx.createLinearGradient(scrX, scrY, scrX + scrW, scrY + scrH);
      filmGrad.addColorStop(0, '#1e1b4b');
      filmGrad.addColorStop(0.55, '#9d174d');
      filmGrad.addColorStop(1, '#f59e0b');

      this._cachedGradients = {
        skyGrad,
        mwGrad,
        waterGrad,
        horizonMistGrad,
        beamGrad,
        coatGradL,
        coatGradR,
        irisBlue,
        irisAmber,
        glowL,
        glowR,
        cafeWinGrad,
        filmGrad
      };

      this._buildGlowSprites();
    }

    _rebuildHeadCaches() {
      const pal = PALETTES[this.config.palette] || PALETTES.starlight;
      const isBlushStrong = this.config.expression === 'blush';

      this._bakeStaticHeadSprite(this._headSprites.male, {
        dir: 1,
        isFemale: false,
        skinBase: '#f6ddd0',
        skinShadow: '#dfb7a6',
        lineart: '#7c4a3e',
        hairBase: '#dce4ee',
        hairShadow: '#8c9cb0',
        hairLine: '#475569',
        rimColor: pal.rimLeft,
        ambientTint: pal.ambientTint,
        blush: isBlushStrong,
        blushStrong: isBlushStrong
      });

      this._bakeStaticHeadSprite(this._headSprites.female, {
        dir: -1,
        isFemale: true,
        skinBase: '#f8e2d6',
        skinShadow: '#e1baac',
        lineart: '#854d42',
        hairBase: '#261832',
        hairShadow: '#140b1d',
        hairLine: '#0d0614',
        rimColor: pal.rimRight,
        ambientTint: pal.ambientTint,
        blush: this.config.blush || isBlushStrong || this.config.expression === 'tender',
        blushStrong: isBlushStrong
      });
    }

    _bakeStaticHeadSprite(targetCanvas, opts) {
      const {
        dir, isFemale, skinBase, skinShadow, lineart,
        hairBase, hairShadow, hairLine, rimColor, ambientTint, blush, blushStrong
      } = opts;
      const { w, h, ox, oy } = this._headSpriteSize;
      const hctx = targetCanvas.getContext('2d');

      hctx.save();
      hctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      hctx.clearRect(0, 0, w, h);
      hctx.translate(ox, oy);

      hctx.fillStyle = skinShadow;
      hctx.strokeStyle = lineart;
      hctx.lineWidth = 1.3;
      hctx.beginPath();
      hctx.ellipse(-dir * 29.5, -2.5, 4.4, 7.6, dir * 0.12, 0, Math.PI * 2);
      hctx.fill();
      hctx.stroke();

      hctx.save();
      hctx.beginPath();
      hctx.moveTo(-dir * 29, -32);
      hctx.bezierCurveTo(-dir * 31, -12, -dir * 27, 7, -dir * 13, 18.5);
      hctx.quadraticCurveTo(-dir * 2, 26.5, dir * 5.5, 26.5);
      hctx.quadraticCurveTo(dir * 13, 26.5, dir * 22.5, 17.5);
      hctx.bezierCurveTo(dir * 30, 8, dir * 31, -12, dir * 28, -32);
      hctx.closePath();

      const faceGrad = hctx.createRadialGradient(dir * 9, -8, 4, 0, -2, 36);
      faceGrad.addColorStop(0, '#fff4ec');
      faceGrad.addColorStop(0.42, skinBase);
      faceGrad.addColorStop(1, skinShadow);
      hctx.fillStyle = faceGrad;
      hctx.fill();

      hctx.save();
      hctx.clip();

      hctx.fillStyle = skinShadow;
      hctx.globalAlpha = 0.62;
      hctx.beginPath();
      hctx.moveTo(-dir * 35, -36);
      hctx.lineTo(-dir * 21, -36);
      hctx.quadraticCurveTo(-dir * 23, 2, -dir * 6, 28);
      hctx.lineTo(-dir * 35, 28);
      hctx.closePath();
      hctx.fill();

      hctx.globalAlpha = 0.45;
      hctx.beginPath();
      hctx.moveTo(-36, -38);
      hctx.lineTo(36, -38);
      hctx.lineTo(36, -15);
      hctx.quadraticCurveTo(dir * 14, -20, 0, -15);
      hctx.quadraticCurveTo(-dir * 14, -20, -36, -14);
      hctx.closePath();
      hctx.fill();
      hctx.globalAlpha = 1;

      if (blush) {
        const bSprite = blushStrong ? this._sprites.blushStrong : this._sprites.blushSoft;
        hctx.drawImage(bSprite, dir * 14.5 - 15, -1.5, 30, 14);
        hctx.drawImage(bSprite, -dir * 11 - 13, -2, 26, 12);
      }

      hctx.fillStyle = ambientTint;
      hctx.fillRect(-38, -38, 76, 70);

      hctx.globalCompositeOperation = 'screen';
      hctx.strokeStyle = rimColor;
      hctx.lineWidth = 2.0;
      hctx.beginPath();
      hctx.moveTo(dir * 28, -26);
      hctx.bezierCurveTo(dir * 30.5, -8, dir * 28, 8, dir * 13, 24.5);
      hctx.stroke();
      hctx.restore();

      hctx.strokeStyle = lineart;
      hctx.lineWidth = 1.5;
      hctx.lineJoin = 'round';
      hctx.stroke();
      hctx.restore();

      hctx.save();
      hctx.beginPath();
      hctx.moveTo(-dir * 31.5, -10);
      hctx.bezierCurveTo(-dir * 36, -42, -dir * 18, -62, dir * 2, -61);
      hctx.bezierCurveTo(dir * 23, -60, dir * 34, -41, dir * 31.5, -11);
      hctx.quadraticCurveTo(dir * 27, -14, dir * 21.5, -21);
      hctx.lineTo(dir * 9.5, -25);
      hctx.lineTo(-dir * 4, -25);
      hctx.lineTo(-dir * 19.5, -24);
      hctx.quadraticCurveTo(-dir * 26, -15, -dir * 31.5, -10);
      hctx.closePath();

      const hairGrad = hctx.createLinearGradient(-dir * 26, -62, dir * 24, -6);
      hairGrad.addColorStop(0, hairBase);
      hairGrad.addColorStop(0.65, hairBase);
      hairGrad.addColorStop(1, hairShadow);
      hctx.fillStyle = hairGrad;
      hctx.fill();

      hctx.save();
      hctx.clip();

      hctx.fillStyle = hairShadow;
      hctx.beginPath();
      hctx.ellipse(-dir * 21, -34, 24, 34, -dir * 0.18, 0, Math.PI * 2);
      hctx.fill();

      hctx.fillStyle = ambientTint;
      hctx.fillRect(-40, -68, 80, 62);

      hctx.strokeStyle = isFemale ? 'rgba(244, 114, 182, 0.48)' : 'rgba(255, 255, 255, 0.78)';
      hctx.lineWidth = 2.8;
      hctx.lineCap = 'round';
      hctx.beginPath();
      hctx.arc(dir * 1, -32, 22, Math.PI * 1.2, Math.PI * 1.38);
      hctx.stroke();
      hctx.beginPath();
      hctx.arc(dir * 1, -32, 22, Math.PI * 1.45, Math.PI * 1.64);
      hctx.stroke();

      hctx.globalCompositeOperation = 'screen';
      hctx.strokeStyle = rimColor;
      hctx.lineWidth = 2.1;
      hctx.beginPath();
      hctx.arc(dir * 1, -32, 29, Math.PI * 1.56, Math.PI * 1.94);
      hctx.stroke();
      hctx.restore();

      hctx.strokeStyle = hairLine;
      hctx.lineWidth = 1.45;
      hctx.lineJoin = 'round';
      hctx.beginPath();
      hctx.moveTo(-dir * 31.5, -10);
      hctx.bezierCurveTo(-dir * 36, -42, -dir * 18, -62, dir * 2, -61);
      hctx.bezierCurveTo(dir * 23, -60, dir * 34, -41, dir * 31.5, -11);
      hctx.stroke();

      hctx.restore();
      hctx.restore();
    }

    _bakeEnvironmentLayer() {
      const env = this.config.environment;
      const w = this.logicalWidth;
      const h = this.logicalHeight;
      const ectx = this._envLayerCtx;

      ectx.save();
      ectx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ectx.clearRect(0, 0, w + this._envPadX * 2, h + this._envPadY * 2);
      ectx.translate(this._envPadX, this._envPadY);

      const isIndoor = env === 'cafe_window' || env === 'bedroom_morning' || env === 'phone_glow';
      if (!isIndoor) {
        ectx.fillStyle = 'rgba(15, 12, 36, 0.78)';
        ectx.beginPath();
        ectx.moveTo(-24, h + 12);
        ectx.lineTo(-24, h * 0.64);
        ectx.quadraticCurveTo(w * 0.22, h * 0.46, w * 0.45, h * 0.62);
        ectx.quadraticCurveTo(w * 0.72, h * 0.44, w + 24, h * 0.6);
        ectx.lineTo(w + 24, h + 12);
        ectx.closePath();
        ectx.fill();
      }

      if (env === 'city_lake' || env === 'mountain_overlook') {
        const horizonY = env === 'city_lake' ? h * 0.74 : h * 0.84;
        for (let i = 0; i < this.buildings.length; i++) {
          const b = this.buildings[i];
          ectx.fillStyle = '#09071a';
          ectx.fillRect(b.x, horizonY - b.h, b.w, b.h);
          for (let j = 0; j < b.windows.length; j++) {
            const win = b.windows[j];
            ectx.fillStyle = win.color;
            ectx.fillRect(b.x + win.wx, horizonY - b.h + win.wy, 4, 4);
          }
        }
      }

      ectx.restore();
    }

    _bindEvents() {
      if ('IntersectionObserver' in window) {
        this._observer = new IntersectionObserver((entries) => {
          this.isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (this.isVisible && !document.hidden) {
            this.start();
          } else if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
          }
        }, { threshold: 0.05 });
        this._observer.observe(this.canvas);
      }
      this._onVisChange = () => {
        if (document.hidden) {
          if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
          }
        } else if (this.isVisible) {
          this.start();
        }
      };
      document.addEventListener('visibilitychange', this._onVisChange);

      this._onPointerMove = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        this._targetPointer.x = Math.max(-1, Math.min(1, nx));
        this._targetPointer.y = Math.max(-1, Math.min(1, ny));
      };

      this._onPointerLeave = () => {
        this._targetPointer.x = 0;
        this._targetPointer.y = 0;
      };

      this._onPointerDown = (e) => {
        if (!this.config.interactiveTap) return;
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const lx = ((e.clientX - rect.left) / rect.width) * this.logicalWidth;
        const ly = ((e.clientY - rect.top) / rect.height) * this.logicalHeight;
        this.spawnTapBurst(lx, ly);
        if (global.AnimeArtEngine && global.AnimeArtEngine.sound) {
          global.AnimeArtEngine.sound.playSFX('sparkle');
        }
      };

      this.canvas.addEventListener('pointermove', this._onPointerMove, { passive: true });
      this.canvas.addEventListener('pointerleave', this._onPointerLeave, { passive: true });
      this.canvas.addEventListener('pointerdown', this._onPointerDown, { passive: true });
    }

    spawnTapBurst(x, y) {
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI * 2 * i) / 8 + this._rng() * 0.4;
        const spd = 28 + this._rng() * 44;
        this._tapBursts.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 16,
          life: 1.0,
          warm: i % 2 === 0
        });
      }
    }

    // -----------------------------------------------------------------------
    // API DE HABLA Y LIP-SYNC EN TIEMPO REAL
    // -----------------------------------------------------------------------
    setSpeaker(speaker) {
      const s = String(speaker || '').trim().toLowerCase();
      if (s === 'male' || s === 'el' || s === 'él') {
        this._speech.speaker = 'male';
      } else if (s === 'female' || s === 'ella') {
        this._speech.speaker = 'female';
      } else if (s === 'narrator' || s === 'narrador') {
        this._speech.speaker = 'narrator';
      } else {
        this._speech.speaker = null;
      }
      this.config.speaker = this._speech.speaker;
    }

    feedSpeech(speaker, aperture = 0.7) {
      this.setSpeaker(speaker);
      const clamped = Math.max(0, Math.min(1, Number(aperture) || 0));
      if (this._speech.speaker === 'male') {
        this._speech.targetMale = clamped;
        this._speech.targetFemale = 0;
        this._speech.decayTimer = 0.16;
      } else if (this._speech.speaker === 'female') {
        this._speech.targetFemale = clamped;
        this._speech.targetMale = 0;
        this._speech.decayTimer = 0.16;
      } else {
        this._speech.targetMale = 0;
        this._speech.targetFemale = 0;
      }
    }

    stopSpeech() {
      this._speech.targetMale = 0;
      this._speech.targetFemale = 0;
    }

    setScene(newConfig = {}, options = {}) {
      const resolved = newConfig.preset
        ? { ...(SCENE_PRESETS[newConfig.preset] || {}), ...newConfig }
        : newConfig;

      const useFade = options.transition !== false;
      if (useFade && this.canvas.width > 0) {
        this._prevFrameCtx.save();
        this._prevFrameCtx.setTransform(1, 0, 0, 1, 0, 0);
        this._prevFrameCtx.globalCompositeOperation = 'source-over';
        this._prevFrameCtx.globalAlpha = 1;
        this._prevFrameCtx.filter = 'none';
        this._prevFrameCtx.clearRect(0, 0, this._prevFrameCanvas.width, this._prevFrameCanvas.height);
        this._prevFrameCtx.drawImage(this.canvas, 0, 0);
        this._prevFrameCtx.restore();
        this._transitionAlpha = 1;
        this._transitionStart = performance.now();
        this._transitionDuration = options.duration || 420;
      }

      const prevSeed = this.config.seed;
      const prevPalette = this.config.palette;
      const prevEnv = this.config.environment;
      const prevBlush = this.config.blush;
      const prevExpr = this.config.expression;

      this.config = { ...this.config, ...resolved };

      if (resolved.speaker !== undefined) {
        this.setSpeaker(resolved.speaker);
      }

      if (resolved.blush !== undefined) {
        this.config.blush = Boolean(resolved.blush);
      } else if (resolved.expression !== undefined) {
        this.config.blush = resolved.expression === 'blush' || resolved.expression === 'tender';
      }

      const seedChanged = resolved.seed !== undefined && resolved.seed !== prevSeed;
      const paletteChanged = this.config.palette !== prevPalette;
      const envChanged = this.config.environment !== prevEnv;
      const headDirty = paletteChanged || this.config.blush !== prevBlush ||
        (this.config.expression === 'blush') !== (prevExpr === 'blush');

      if (seedChanged) {
        this._rng = mulberry32(this.config.seed);
        this._buildStaticCache();
      }
      if (paletteChanged || envChanged) {
        this._rebuildPaletteCaches();
      }
      if (headDirty) {
        this._rebuildHeadCaches();
      }
      if (seedChanged || envChanged || paletteChanged) {
        this._bakeEnvironmentLayer();
      }
    }

    setExpression(expression) {
      const prevBlush = this.config.blush;
      const prevExpr = this.config.expression;
      this.config.expression = expression;
      this.config.blush = expression === 'blush' || expression === 'tender';
      if (this.config.blush !== prevBlush || (expression === 'blush') !== (prevExpr === 'blush')) {
        this._rebuildHeadCaches();
      }
    }

    setCloseness(value) {
      this.config.closeness = Math.max(0, Math.min(1, Number(value) || 0));
    }

    triggerEmote(emoteType, durationMs = 2600) {
      clearTimeout(this._emoteTimeout);
      this.config.emote = emoteType;
      if (durationMs > 0) {
        this._emoteTimeout = setTimeout(() => {
          this.config.emote = null;
        }, durationMs);
      }
    }

    exportSnapshot(captionText = '') {
      const out = document.createElement('canvas');
      out.width = this.canvas.width;
      out.height = this.canvas.height;
      const octx = out.getContext('2d');
      octx.drawImage(this.canvas, 0, 0);

      if (captionText) {
        octx.save();
        octx.scale(this.dpr, this.dpr);
        const w = this.logicalWidth;
        const h = this.logicalHeight;
        octx.fillStyle = 'rgba(5, 7, 18, 0.78)';
        roundedRectPath(octx, 18, h - 44, w - 36, 28, 10);
        octx.fill();
        octx.fillStyle = '#fde68a';
        octx.font = '600 12px Plus Jakarta Sans, sans-serif';
        octx.textAlign = 'center';
        octx.fillText(captionText, w / 2, h - 26);
        octx.restore();
      }
      return out.toDataURL('image/png');
    }

    _buildStaticCache() {
      const rand = mulberry32(this.config.seed);
      const w = this.logicalWidth;
      const h = this.logicalHeight;

      this.stars = Array.from({ length: 85 }, () => ({
        x: rand() * w,
        y: rand() * (h * 0.68),
        r: 0.6 + rand() * 1.7,
        phase: rand() * Math.PI * 2,
        speed: 1.5 + rand() * 2.5,
        tint: rand() > 0.72 ? '#fde047' : (rand() > 0.45 ? '#bae6fd' : '#ffffff')
      }));

      this.clouds = Array.from({ length: 5 }, (_, i) => ({
        x: (i * 0.24 - 0.1) * w,
        y: h * (0.14 + rand() * 0.28),
        rx: 95 + rand() * 75,
        ry: 18 + rand() * 14,
        speed: 4 + rand() * 5
      }));

      this.buildings = Array.from({ length: 24 }, (_, i) => {
        const bw = 26 + rand() * 34;
        const bh = 36 + rand() * 78;
        const windows = [];
        for (let wy = 10; wy < bh - 12; wy += 11) {
          for (let wx = 6; wx < bw - 8; wx += 9) {
            if (rand() > 0.44) {
              windows.push({
                wx,
                wy,
                color: rand() > 0.3 ? 'rgba(253, 224, 71, 0.58)' : 'rgba(56, 189, 248, 0.48)'
              });
            }
          }
        }
        return { x: i * (w / 20) - 20, w: bw, h: bh, windows };
      });

      this.lakeReflections = [];
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (b.windows.length > 0 && rand() > 0.35) {
          this.lakeReflections.push({
            x: b.x + b.w * 0.45,
            w: 4 + rand() * 5,
            warm: rand() > 0.35,
            phase: rand() * Math.PI * 2
          });
        }
      }

      this.floatingParticles = Array.from({ length: 28 }, () => ({
        x: rand() * w,
        y: rand() * h,
        r: 2 + rand() * 4.2,
        vy: -(16 + rand() * 36),
        vx: (rand() - 0.5) * 18,
        phase: rand() * Math.PI * 2,
        warm: rand() > 0.45
      }));

      this.rainDrops = Array.from({ length: 24 }, () => ({
        x: rand() * w,
        y: rand() * h,
        len: 10 + rand() * 18,
        speed: 95 + rand() * 115,
        alpha: 0.14 + rand() * 0.2
      }));

      this.bokehOrbs = Array.from({ length: 5 }, (_, i) => ({
        x: (i * 0.22 + 0.08 + rand() * 0.1) * w,
        y: h * (0.25 + rand() * 0.62),
        size: 56 + rand() * 44,
        vx: (rand() - 0.5) * 12,
        vy: -(6 + rand() * 10),
        phase: rand() * Math.PI * 2,
        warm: i % 2 === 0
      }));
    }

    start() {
      if (this.rafId || document.hidden || !this.isVisible) return;
      this._lastNow = performance.now();
      const loop = (now) => {
        this.rafId = null;
        if (document.hidden || !this.isVisible) return;
        const dt = Math.min(Math.max((now - this._lastNow) * 0.001, 0), 0.05);
        this._lastNow = now;

        const t = (now - this.startTime) * 0.001;
        const lerp = 1 - Math.exp(-5.0 * dt);
        this._pointer.x += (this._targetPointer.x - this._pointer.x) * lerp;
        this._pointer.y += (this._targetPointer.y - this._pointer.y) * lerp;

        this._updateSpeech(dt);
        this._updateBlink(dt);
        this._updateSaccades(dt);
        this._updateShootingStar(dt);
        this.render(t, dt, now);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
      if (this._observer) this._observer.disconnect();
      if (this._onVisChange) document.removeEventListener('visibilitychange', this._onVisChange);
      clearTimeout(this._emoteTimeout);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    }

    _updateSpeech(dt) {
      if (this._speech.decayTimer > 0) {
        this._speech.decayTimer -= dt;
        if (this._speech.decayTimer <= 0) {
          this._speech.targetMale = 0;
          this._speech.targetFemale = 0;
        }
      }
      const rate = 1 - Math.exp(-24.0 * dt);
      this._speech.mouthMale += (this._speech.targetMale - this._speech.mouthMale) * rate;
      this._speech.mouthFemale += (this._speech.targetFemale - this._speech.mouthFemale) * rate;
    }

    _updateBlink(dt) {
      this.blinkTimer += dt;
      if (!this.isBlinking && this.blinkTimer > 3.6) {
        this.isBlinking = true;
        this.blinkTimer = 0;
      } else if (this.isBlinking && this.blinkTimer > 0.13) {
        this.isBlinking = false;
        this.blinkTimer = 0;
      }
    }

    _updateSaccades(dt) {
      this._saccadeTimer += dt;
      if (this._saccadeTimer > 2.6) {
        this._saccadeTimer = 0;
        const r = this._rng();
        if (r < 0.35) {
          this._saccadeOffset.x = -0.35;
          this._saccadeOffset.y = 0.08;
        } else if (r < 0.7) {
          this._saccadeOffset.x = 0.35;
          this._saccadeOffset.y = -0.08;
        } else {
          this._saccadeOffset.x = 0;
          this._saccadeOffset.y = 0;
        }
      }
    }

    _updateShootingStar(dt) {
      if (!this._shootingStar.active) {
        if (this._rng() < dt * 0.22) {
          this._shootingStar = {
            active: true,
            x: this.logicalWidth * (0.15 + this._rng() * 0.5),
            y: this.logicalHeight * (0.06 + this._rng() * 0.18),
            vx: 320 + this._rng() * 180,
            vy: 130 + this._rng() * 90,
            life: 1.0
          };
        }
      } else {
        this._shootingStar.x += this._shootingStar.vx * dt;
        this._shootingStar.y += this._shootingStar.vy * dt;
        this._shootingStar.life -= 1.5 * dt;
        if (this._shootingStar.life <= 0) {
          this._shootingStar.active = false;
        }
      }
    }

    render(t, dt, now) {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.logicalHeight;
      const pal = PALETTES[this.config.palette] || PALETTES.starlight;
      const px = this._pointer.x;
      const py = this._pointer.y;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.filter = 'none';
      ctx.shadowBlur = 0;
      ctx.clearRect(0, 0, w, h);

      try {
        this._drawSky(ctx, w, h, pal, t, dt, px * 4, py * 2.5);
        this._drawEnvironment(ctx, w, h, pal, t, px * 8, py * 3);

        if (this.config.fireworks) this._drawFireworks(ctx, w, h, t);
        if (this.config.fairyLights) this._drawFairyLights(ctx, w, t, px * 10);

        this._drawSubject(ctx, w, h, pal, t, px * 12, py * 4);

        this._drawParticles(ctx, w, h, t, dt, px * 16);
        this._drawForeground(ctx, w, h, t, dt, px * 18);
        if (this.config.bokeh) this._drawBokeh(ctx, w, h, t, dt, px * 22);
        if (this._tapBursts.length > 0) this._drawTapBursts(ctx, dt);

        if (typeof this.config.customOverlay === 'function') {
          this.config.customOverlay(ctx, w, h, t, pal);
        }

        if (this._transitionAlpha > 0) {
          const elapsed = now - this._transitionStart;
          this._transitionAlpha = Math.max(0, 1 - elapsed / this._transitionDuration);
          if (this._transitionAlpha > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'source-over';
            ctx.filter = 'none';
            ctx.globalAlpha = this._transitionAlpha;
            ctx.drawImage(this._prevFrameCanvas, 0, 0, w, h);
            ctx.restore();
          }
        }

        this._drawPostProcessing(ctx, w, h);
      } finally {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.filter = 'none';
        ctx.shadowBlur = 0;
        ctx.restore();
      }
    }

    _drawSky(ctx, w, h, pal, t, dt, ox, oy) {
      ctx.fillStyle = this._cachedGradients.skyGrad;
      ctx.fillRect(0, 0, w, h);

      if (this.config.milkyWay) {
        ctx.save();
        ctx.translate(w * 0.5 + ox, h * 0.35 + oy);
        ctx.rotate(-0.32);
        ctx.fillStyle = this._cachedGradients.mwGrad;
        ctx.fillRect(-w, -58, w * 2, 116);
        ctx.restore();
      }

      const isIndoorEnv = this.config.environment === 'cafe_window' ||
        this.config.environment === 'bedroom_morning' ||
        this.config.environment === 'phone_glow';

      // Haces de luz volumétricos descendiendo desde la luna / cielo
      if (!isIndoorEnv) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = this._cachedGradients.beamGrad;
        ctx.beginPath();
        ctx.moveTo(w * 0.72 + ox, 0);
        ctx.lineTo(w * 0.92 + ox, 0);
        ctx.lineTo(w * 0.52 + ox * 1.4, h * 0.8);
        ctx.lineTo(w * 0.18 + ox * 1.4, h * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      const starOpacityScale = this.config.environment === 'dream_fade' ? 0.55 : 1;
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        ctx.globalAlpha = (0.25 + 0.75 * Math.abs(Math.sin(t * s.speed + s.phase))) * starOpacityScale;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x + ox, s.y + oy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Nubes nocturnas translúcidas con deriva suave
      if (!isIndoorEnv) {
        ctx.save();
        ctx.fillStyle = pal.cloudColor;
        for (let i = 0; i < this.clouds.length; i++) {
          const c = this.clouds[i];
          c.x += c.speed * dt;
          if (c.x - c.rx > w + 40) c.x = -c.rx - 40;
          ctx.beginPath();
          ctx.ellipse(c.x + ox * 1.3, c.y + oy * 0.8, c.rx, c.ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (this._shootingStar.active) {
        const ss = this._shootingStar;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = ss.life;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * 0.14, ss.y - ss.vy * 0.14);
        ctx.stroke();
        ctx.restore();
      }

      if (this.config.constellation) {
        this._drawConstellation(ctx, w, h, t, ox, oy);
      }

      if (this.config.moon) {
        const mx = w * 0.8 + ox * 1.2;
        const my = h * 0.22 + oy * 1.2;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(this._sprites.moonHalo, mx - 100, my - 100, 200, 200);
        ctx.restore();

        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(mx, my, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawConstellation(ctx, w, h, t, ox, oy) {
      const cx = w * 0.32 + ox;
      const cy = h * 0.24 + oy;
      ctx.save();
      ctx.globalAlpha = 0.44 + 0.2 * Math.sin(t * 2);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i < CONSTELLATION_PTS.length; i++) {
        const px = cx + CONSTELLATION_PTS[i][0];
        const py = cy + CONSTELLATION_PTS[i][1];
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 1;
      for (let i = 0; i < CONSTELLATION_PTS.length; i++) {
        const px = cx + CONSTELLATION_PTS[i][0];
        const py = cy + CONSTELLATION_PTS[i][1];
        ctx.drawImage(this._sprites.star, px - 12, py - 12, 24, 24);
      }
      ctx.restore();
    }

    _drawEnvironment(ctx, w, h, pal, t, ox, oy) {
      const env = this.config.environment;

      const isIndoor = env === 'cafe_window' || env === 'bedroom_morning' || env === 'phone_glow';
      if (!isIndoor) {
        ctx.drawImage(
          this._envLayer,
          ox - this._envPadX,
          oy - this._envPadY,
          w + this._envPadX * 2,
          h + this._envPadY * 2
        );

        // Neblina atmosférica en el horizonte para separar los edificios de los personajes
        const horizonY = env === 'city_lake' ? h * 0.74 : h * 0.84;
        ctx.fillStyle = this._cachedGradients.horizonMistGrad;
        ctx.fillRect(0, horizonY - 46 + oy, w, 58);
      }

      if (env === 'city_lake') {
        const horizonY = h * 0.74 + oy;
        ctx.fillStyle = this._cachedGradients.waterGrad;
        ctx.fillRect(0, horizonY, w, h - horizonY);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const moonX = w * 0.8 + ox * 1.2;
        const waterH = h - horizonY;

        ctx.fillStyle = '#fef9c3';
        for (let y = 4; y < waterH; y += 4.5) {
          const wave = Math.sin(y * 0.3 + t * 3.0) * (3 + y * 0.08);
          const fade = Math.max(0, 1 - y / waterH);
          const mw = 28 - y * 0.14;
          if (mw > 4) {
            ctx.globalAlpha = 0.28 * fade;
            ctx.fillRect(moonX - mw * 0.5 + wave, horizonY + y, mw, 2.2);
          }
        }

        ctx.fillStyle = '#fde047';
        for (let y = 4; y < waterH; y += 4.5) {
          ctx.globalAlpha = 0.14 * Math.max(0, 1 - y / waterH);
          for (let j = 0; j < this.lakeReflections.length; j++) {
            const ref = this.lakeReflections[j];
            if (!ref.warm) continue;
            const rw = Math.sin(y * 0.34 + t * 2.6 + ref.phase) * 4.5;
            ctx.fillRect(ref.x + ox + rw, horizonY + y, ref.w, 1.8);
          }
        }

        ctx.fillStyle = '#38bdf8';
        for (let y = 4; y < waterH; y += 4.5) {
          ctx.globalAlpha = 0.14 * Math.max(0, 1 - y / waterH);
          for (let j = 0; j < this.lakeReflections.length; j++) {
            const ref = this.lakeReflections[j];
            if (ref.warm) continue;
            const rw = Math.sin(y * 0.34 + t * 2.6 + ref.phase) * 4.5;
            ctx.fillRect(ref.x + ox + rw, horizonY + y, ref.w, 1.8);
          }
        }
        ctx.restore();
      } else if (env === 'drive_in') {
        const scrW = 296;
        const scrH = 142;
        const scrX = (w - scrW) * 0.5 + ox * 0.6;
        const scrY = 20 + oy * 0.4;

        ctx.fillStyle = '#070a17';
        ctx.fillRect(scrX + 34, scrY + scrH, 10, 56);
        ctx.fillRect(scrX + scrW - 44, scrY + scrH, 10, 56);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.52 + 0.14 * Math.sin(t * 6);
        ctx.drawImage(this._sprites.gold, scrX - 44, scrY - 26, scrW + 88, scrH + 58);
        ctx.restore();

        ctx.fillStyle = '#0f172a';
        roundedRectPath(ctx, scrX - 8, scrY - 8, scrW + 16, scrH + 16, 10);
        ctx.fill();

        ctx.fillStyle = this._cachedGradients.filmGrad;
        roundedRectPath(ctx, scrX, scrY, scrW, scrH, 6);
        ctx.fill();

        ctx.save();
        roundedRectPath(ctx, scrX, scrY, scrW, scrH, 6);
        ctx.clip();

        ctx.fillStyle = 'rgba(254, 249, 195, 0.9)';
        ctx.beginPath();
        ctx.arc(scrX + scrW * 0.72, scrY + 42, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(scrX, scrY + scrH);
        ctx.quadraticCurveTo(scrX + scrW * 0.5, scrY + scrH - 34, scrX + scrW, scrY + scrH - 12);
        ctx.lineTo(scrX + scrW, scrY + scrH);
        ctx.closePath();
        ctx.fill();

        const fx = scrX + scrW * 0.46;
        const fy = scrY + scrH - 35;

        ctx.beginPath();
        ctx.arc(fx - 9, fy - 11, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx - 19, fy + 18);
        ctx.quadraticCurveTo(fx - 18, fy - 2, fx - 9, fy - 3);
        ctx.quadraticCurveTo(fx - 1, fy - 2, fx, fy + 18);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.arc(fx + 8, fy - 9, 5.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx - 1, fy + 18);
        ctx.quadraticCurveTo(fx, fy, fx + 8, fy - 1);
        ctx.quadraticCurveTo(fx + 17, fy, fx + 18, fy + 18);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx + 3, fy - 10);
        ctx.quadraticCurveTo(fx + 15, fy - 4, fx + 14, fy + 12);
        ctx.lineTo(fx + 5, fy + 12);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
        ctx.fillRect(scrX, scrY, scrW, 11);
        ctx.fillRect(scrX, scrY + scrH - 11, scrW, 11);
        ctx.restore();
      } else if (env === 'cafe_window') {
        ctx.fillStyle = '#1c0f1d';
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = this._cachedGradients.cafeWinGrad;
        roundedRectPath(ctx, 40 + ox * 0.4, 22, w - 80, h * 0.68, 16);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 6;
        ctx.stroke();

        ctx.fillStyle = '#291518';
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(0, h * 0.78, w, 2);
      } else if (env === 'dream_fade') {
        // Siete velitas del mirador disolviéndose en el alba dorada
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.filter = 'none';

        const hillY = h * 0.78 + oy;
        ctx.fillStyle = '#120b26';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, hillY + 12);
        ctx.quadraticCurveTo(w * 0.5, hillY - 26, w, hillY + 10);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        for (let c = 0; c < 7; c++) {
          const cx = w * (0.29 + c * 0.07) + ox * 0.8;
          const cy = hillY - 4 + Math.abs(c - 3) * 3.5;
          const flicker = 0.55 + 0.45 * Math.sin(t * 13 + c * 1.9);
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(cx - 2.5, cy - 11, 5, 11);
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = 0.22 * flicker;
          ctx.drawImage(this._sprites.gold, cx - 18, cy - 30, 36, 36);
          ctx.globalAlpha = 0.75 * flicker;
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.ellipse(cx, cy - 15, 2.5, 5.2 * flicker, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      } else if (env === 'bedroom_morning' || env === 'phone_glow') {
        const isPhoneMode = env === 'phone_glow';
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.filter = 'none';

        // Pared tibia de habitación real (contraste oscuro/cálido para realzar los personajes)
        const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
        if (isPhoneMode) {
          wallGrad.addColorStop(0, '#0f132b');
          wallGrad.addColorStop(0.6, '#1c1838');
          wallGrad.addColorStop(1, '#241630');
        } else {
          wallGrad.addColorStop(0, '#1c2342');
          wallGrad.addColorStop(0.55, '#34294a');
          wallGrad.addColorStop(1, '#45263d');
        }
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, w, h);

        // Ventana matutina a la izquierda/centro con cielo real del amanecer
        const winX = 48 + ox * 0.45;
        const winY = 26 + oy * 0.35;
        const winW = 210;
        const winH = 196;

        ctx.save();
        roundedRectPath(ctx, winX, winY, winW, winH, 12);
        ctx.clip();

        const skyWinGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
        if (isPhoneMode) {
          skyWinGrad.addColorStop(0, '#0e1738');
          skyWinGrad.addColorStop(0.65, '#312357');
          skyWinGrad.addColorStop(1, '#8c3d55');
        } else {
          skyWinGrad.addColorStop(0, '#1e4d8c');
          skyWinGrad.addColorStop(0.55, '#5b9bd5');
          skyWinGrad.addColorStop(1, '#e8a586');
        }
        ctx.fillStyle = skyWinGrad;
        ctx.fillRect(winX, winY, winW, winH);

        // Sol naciente fuera de la ventana
        const sunX = winX + winW * 0.68;
        const sunY = winY + winH * (isPhoneMode ? 0.84 : 0.64);
        ctx.fillStyle = isPhoneMode ? 'rgba(253, 186, 116, 0.55)' : 'rgba(254, 243, 199, 0.82)';
        ctx.beginPath();
        ctx.arc(sunX, sunY, isPhoneMode ? 20 : 25, 0, Math.PI * 2);
        ctx.fill();

        // Nubes suaves de mañana (opacidad controlada <= 0.22)
        ctx.fillStyle = isPhoneMode ? 'rgba(253, 186, 116, 0.16)' : 'rgba(255, 255, 255, 0.22)';
        const cloudDrift = (t * 6) % (winW + 80);
        ctx.beginPath();
        ctx.ellipse(winX - 30 + cloudDrift, winY + 58, 44, 12, 0, 0, Math.PI * 2);
        ctx.ellipse(winX + 90 - cloudDrift * 0.5, winY + 92, 36, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cruceta del marco de la ventana
        ctx.strokeStyle = isPhoneMode ? 'rgba(226, 232, 240, 0.24)' : 'rgba(255, 255, 255, 0.36)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(winX + winW * 0.5, winY);
        ctx.lineTo(winX + winW * 0.5, winY + winH);
        ctx.moveTo(winX, winY + winH * 0.52);
        ctx.lineTo(winX + winW, winY + winH * 0.52);
        ctx.stroke();
        ctx.restore();

        // Marco exterior de ventana
        ctx.strokeStyle = isPhoneMode ? '#334155' : '#94a3b8';
        ctx.lineWidth = 4;
        roundedRectPath(ctx, winX, winY, winW, winH, 12);
        ctx.stroke();

        // Cortinas translúcidas ondulando con la brisa de la mañana (<= 0.22)
        const curtainSway = Math.sin(t * 1.45) * 6;
        ctx.fillStyle = isPhoneMode ? 'rgba(148, 163, 184, 0.16)' : 'rgba(255, 247, 237, 0.22)';
        ctx.beginPath();
        ctx.moveTo(winX - 6, winY - 4);
        ctx.lineTo(winX + 44, winY - 4);
        ctx.quadraticCurveTo(winX + 34 + curtainSway, winY + winH * 0.5, winX + 52 + curtainSway * 1.3, winY + winH + 14);
        ctx.lineTo(winX - 10, winY + winH + 14);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(winX + winW + 6, winY - 4);
        ctx.lineTo(winX + winW - 44, winY - 4);
        ctx.quadraticCurveTo(winX + winW - 34 - curtainSway * 0.7, winY + winH * 0.5, winX + winW - 50 - curtainSway, winY + winH + 14);
        ctx.lineTo(winX + winW + 10, winY + winH + 14);
        ctx.closePath();
        ctx.fill();

        // Haz diagonal de sol entrando a la habitación (alpha <= 0.18)
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const sunRay = ctx.createLinearGradient(winX + 20, winY + 20, w * 0.78, h);
        sunRay.addColorStop(0, isPhoneMode ? 'rgba(251, 191, 36, 0.10)' : 'rgba(254, 243, 199, 0.18)');
        sunRay.addColorStop(1, 'rgba(254, 243, 199, 0)');
        ctx.fillStyle = sunRay;
        ctx.beginPath();
        ctx.moveTo(winX + 18, winY + 18);
        ctx.lineTo(winX + winW - 12, winY + 18);
        ctx.lineTo(w * 0.88, h);
        ctx.lineTo(w * 0.26, h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Mesa de noche a la derecha + detalles del mundo real
        const tableX = w - 156 + ox * 0.5;
        const tableY = h * 0.76 + oy * 0.3;
        ctx.fillStyle = isPhoneMode ? '#1b142c' : '#2d1a29';
        roundedRectPath(ctx, tableX, tableY, 134, h - tableY + 12, 10);
        ctx.fill();
        ctx.fillStyle = isPhoneMode ? '#fbbf24' : '#f59e0b';
        ctx.fillRect(tableX, tableY, 134, 2);

        // Reloj despertador digital sutil (8:00)
        ctx.fillStyle = '#090d1c';
        roundedRectPath(ctx, tableX + 76, tableY - 22, 44, 22, 5);
        ctx.fill();
        ctx.fillStyle = isPhoneMode ? '#fda4af' : '#fde68a';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isPhoneMode ? '08:00' : '08:01', tableX + 98, tableY - 7);

        // Celular iluminado sobre la mesa de noche
        if (isPhoneMode) {
          const px = tableX + 20;
          const py = tableY - 46;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const screenPulse = 0.16 + 0.06 * Math.sin(t * 3.4);
          ctx.globalAlpha = screenPulse;
          ctx.drawImage(this._sprites.accent, px - 30, py - 24, 96, 96);
          ctx.restore();

          ctx.fillStyle = '#0f172a';
          roundedRectPath(ctx, px, py, 32, 46, 6);
          ctx.fill();
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.fillStyle = this.config.phoneMode === 'mic' ? '#fb7185' : '#38bdf8';
          roundedRectPath(ctx, px + 3, py + 4, 26, 36, 4);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText(this.config.phoneMode === 'mic' ? '🎙' : '✉', px + 16, py + 26);
        }
        ctx.restore();
      }

      if (this.config.dreamEcho) {
        // Burbujas tenues de eco del sueño flotando suavemente (opacidad controlada)
        const glyphs = ['🎡', '🚗', '📻', '🕯️', '∞'];
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.filter = 'none';
        for (let i = 0; i < glyphs.length; i++) {
          const bx = w * (0.14 + i * 0.18) + Math.sin(t * 0.9 + i) * 14 + ox * 0.7;
          const by = 64 + (i % 2) * 38 + Math.cos(t * 1.1 + i * 1.3) * 10;
          ctx.globalAlpha = 0.16 + 0.05 * Math.sin(t * 2 + i);
          ctx.drawImage(this._sprites.gold, bx - 22, by - 22, 44, 44);
          ctx.globalAlpha = 0.58;
          ctx.font = '15px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#fef3c7';
          ctx.fillText(glyphs[i], bx, by);
        }
        ctx.restore();
      }
    }

    _drawFairyLights(ctx, w, t, ox) {
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-20, 18);
      ctx.quadraticCurveTo(w * 0.5 + ox, 58, w + 20, 18);
      ctx.stroke();

      ctx.globalCompositeOperation = 'screen';
      for (let i = 1; i <= 15; i++) {
        const u = i / 16;
        const bx = u * w + ox * 0.8;
        const by = 18 + 4 * u * (1 - u) * 40;
        const pulse = 0.65 + 0.35 * Math.sin(t * 3 + i);
        const sprite = i % 2 === 0 ? this._sprites.gold : this._sprites.rose;
        ctx.globalAlpha = pulse;
        ctx.drawImage(sprite, bx - 14, by - 10, 28, 28);
      }
      ctx.restore();
    }

    _drawFireworks(ctx, w, h, t) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < FIREWORK_BURSTS.length; i++) {
        const b = FIREWORK_BURSTS[i];
        const cycle = (t * 0.7 + b.offset) % 2.4;
        if (cycle > 1.6) continue;
        const bx = w * b.rx;
        const by = h * b.ry;
        const radius = cycle * 44;
        ctx.globalAlpha = Math.max(0, 1 - cycle / 1.6);
        ctx.strokeStyle = b.c;
        ctx.lineWidth = 2;
        for (let r = 0; r < 16; r++) {
          const ang = (Math.PI * 2 * r) / 16;
          ctx.beginPath();
          ctx.moveTo(bx + Math.cos(ang) * (radius * 0.25), by + Math.sin(ang) * (radius * 0.25));
          ctx.lineTo(bx + Math.cos(ang) * radius, by + Math.sin(ang) * radius);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    _drawSubject(ctx, w, h, pal, t, ox, oy) {
      const subj = this.config.subject;
      const breath = Math.sin(t * 2.1) * 1.8;

      if (subj === 'couple_closeup') {
        this._drawAnimeCloseupCouple(ctx, w, h, pal, t, breath, ox, oy);
      } else if (subj === 'couple_back_view') {
        this._drawCoupleSceneryView(ctx, w, h, pal, t, breath, ox, oy);
      } else if (subj === 'car_interior') {
        this._drawCarInteriorCouple(ctx, w, h, pal, t, breath, ox, oy);
      } else if (subj === 'hands_promise') {
        this._drawHandsPromise(ctx, w, h, pal, t, ox, oy);
      }

      if (this.config.emote) {
        this._drawAnimeEmote(ctx, w, h, t, ox, oy);
      }
    }

    // =========================================================================
    // 1. PRIMER PLANO ANIME CON LIP-SYNC Y ACTUACIÓN DE HABLANTE (v6.0.0)
    // =========================================================================
    _drawAnimeCloseupCouple(ctx, w, h, pal, t, breath, ox, oy) {
      const soloFemale = this.config.solo === 'female';
      const closeShift = (this.config.closeness || 0) * 26;
      const maleTalking = !soloFemale && (this._speech.mouthMale > 0.06 || this._speech.speaker === 'male');
      const femaleTalking = this._speech.mouthFemale > 0.06 || this._speech.speaker === 'female';

      const leftX = w * 0.335 + closeShift + (maleTalking ? 3.5 : 0) + ox;
      const rightX = soloFemale
        ? w * 0.61 + ox
        : w * 0.665 - closeShift - (femaleTalking ? 3.5 : 0) + ox;
      const baseY = h * 0.56 + breath + oy;
      const bottomExt = Math.max(138, h - baseY + 28);
      const expr = this.config.expression;

      const talkNodL = this._speech.mouthMale * 1.4;
      const talkNodR = this._speech.mouthFemale * 1.4;
      const headLagL = Math.sin(t * 2.1 - 0.38) * 1.4 + talkNodL;
      const headTiltL = Math.sin(t * 1.35) * 0.014 + (maleTalking ? 0.022 : 0);
      const headLagR = Math.sin(t * 2.1 - 0.45) * 1.45 + talkNodR;
      const headTiltR = -Math.sin(t * 1.35 + 0.5) * 0.014 - (femaleTalking ? 0.022 : 0);

      // Resplandores ambientales (el hablante activo brilla un poco más)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      if (!soloFemale) {
        ctx.globalAlpha = maleTalking ? 1.0 : 0.72;
        ctx.translate(leftX, baseY - 12);
        ctx.fillStyle = this._cachedGradients.glowL;
        ctx.fillRect(-160, -160, 320, 320);
        ctx.translate(rightX - leftX, 0);
      } else {
        ctx.translate(rightX, baseY - 12);
      }

      ctx.globalAlpha = femaleTalking ? 1.0 : 0.72;
      ctx.fillStyle = this._cachedGradients.glowR;
      ctx.fillRect(-160, -160, 320, 320);
      ctx.restore();

      // ==================== 1. ÉL (Izquierda, mirando hacia Ella) ====================
      if (!soloFemale) {
        ctx.save();
        ctx.translate(leftX, baseY);

        this._drawMaleBust(ctx, pal.rimLeft, pal.ambientTint, bottomExt);

        ctx.fillStyle = '#edd1c2';
        ctx.strokeStyle = '#8c584c';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(-10.5, 19);
        ctx.lineTo(-11.5, 47);
        ctx.lineTo(11.5, 47);
        ctx.lineTo(10.5, 19);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#cfa391';
        ctx.beginPath();
        ctx.moveTo(-10.5, 21);
        ctx.quadraticCurveTo(1, 33, 10.5, 22);
        ctx.lineTo(10.5, 19);
        ctx.lineTo(-10.5, 19);
        ctx.closePath();
        ctx.fill();

        ctx.save();
        ctx.translate(0, headLagL);
        ctx.rotate(headTiltL);

        ctx.fillStyle = '#8c9cb0';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-31, -30);
        ctx.quadraticCurveTo(-36, 0, -23, 22);
        ctx.lineTo(-9, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        this._drawAnimeCharacterHead(ctx, {
          headSprite: this._headSprites.male,
          dir: 1,
          isFemale: false,
          lineart: '#7c4a3e',
          hairBase: '#dce4ee',
          hairLine: '#475569',
          irisGrad: this._cachedGradients.irisBlue,
          mouthOpen: this._speech.mouthMale,
          expr,
          t
        });
        ctx.restore();
        ctx.restore();
      }

      // ==================== 2. ELLA (Derecha, mirando hacia Él) ====================
      ctx.save();
      ctx.translate(rightX, baseY + 7);

      const swayBack = Math.sin(t * 2.1 + 0.8) * 3.0;
      ctx.fillStyle = '#190f24';
      ctx.strokeStyle = '#0d0614';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-32, -32);
      ctx.bezierCurveTo(-45, 8, -43 + swayBack * 0.4, 72, -36 + swayBack, bottomExt);
      ctx.lineTo(44 + swayBack, bottomExt);
      ctx.bezierCurveTo(51 + swayBack * 0.5, 68, 45, 4, 32, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      this._drawFemaleBust(ctx, pal.rimRight, pal.ambientTint, bottomExt);

      ctx.fillStyle = '#f2d7ca';
      ctx.strokeStyle = '#915c50';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-9, 18);
      ctx.lineTo(-10, 44);
      ctx.lineTo(10, 44);
      ctx.lineTo(9, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#d6aba0';
      ctx.beginPath();
      ctx.moveTo(-9, 20);
      ctx.quadraticCurveTo(-1, 31, 9, 21);
      ctx.lineTo(9, 18);
      ctx.lineTo(-9, 18);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.translate(0, headLagR);
      ctx.rotate(headTiltR);

      this._drawAnimeCharacterHead(ctx, {
        headSprite: this._headSprites.female,
        dir: -1,
        isFemale: true,
        lineart: '#854d42',
        hairBase: '#261832',
        hairLine: '#0d0614',
        irisGrad: this._cachedGradients.irisAmber,
        mouthOpen: this._speech.mouthFemale,
        expr,
        t
      });

      const swayFront = Math.sin(t * 2.4) * 2.0;
      ctx.fillStyle = '#261832';
      ctx.strokeStyle = '#0d0614';
      ctx.lineWidth = 1.4;

      ctx.beginPath();
      ctx.moveTo(-31, -22);
      ctx.quadraticCurveTo(-36, 24, -26 + swayFront, 86);
      ctx.quadraticCurveTo(-20 + swayFront, 62, -22, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(30, -20);
      ctx.quadraticCurveTo(36, 28, 27 + swayFront, 92);
      ctx.quadraticCurveTo(21 + swayFront, 64, 22, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    }

    _drawMaleBust(ctx, rimColor, ambientTint, bottomExt) {
      ctx.fillStyle = this._cachedGradients.coatGradL;
      ctx.strokeStyle = '#090d1a';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-74, bottomExt);
      ctx.bezierCurveTo(-72, 84, -64, 56, -41, 48);
      ctx.lineTo(-14, 42);
      ctx.lineTo(14, 42);
      ctx.lineTo(41, 48);
      ctx.bezierCurveTo(63, 56, 69, 84, 71, bottomExt);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(-15, 43);
      ctx.quadraticCurveTo(0, 60, 15, 43);
      ctx.lineTo(18, bottomExt);
      ctx.lineTo(-18, bottomExt);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = ambientTint;
      ctx.fill();

      ctx.fillStyle = '#27354f';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-14, 42);
      ctx.lineTo(-25, 67);
      ctx.lineTo(-15, 75);
      ctx.lineTo(-10, bottomExt);
      ctx.lineTo(-18, bottomExt);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(14, 42);
      ctx.lineTo(24, 67);
      ctx.lineTo(14, 75);
      ctx.lineTo(10, bottomExt);
      ctx.lineTo(18, bottomExt);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-45, 62);
      ctx.quadraticCurveTo(-41, 86, -47, 112);
      ctx.moveTo(43, 62);
      ctx.quadraticCurveTo(39, 86, 45, 112);
      ctx.stroke();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(16, 43);
      ctx.lineTo(41, 49);
      ctx.bezierCurveTo(62, 57, 68, 84, 70, bottomExt - 2);
      ctx.stroke();
      ctx.restore();
    }

    _drawFemaleBust(ctx, rimColor, ambientTint, bottomExt) {
      ctx.fillStyle = this._cachedGradients.coatGradR;
      ctx.strokeStyle = '#14071c';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-64, bottomExt);
      ctx.bezierCurveTo(-62, 80, -54, 54, -34, 46);
      ctx.lineTo(-12, 40);
      ctx.lineTo(12, 40);
      ctx.lineTo(34, 46);
      ctx.bezierCurveTo(54, 54, 62, 80, 64, bottomExt);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ambientTint;
      ctx.fill();

      ctx.fillStyle = '#6b276e';
      ctx.strokeStyle = '#240b29';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-21, 43);
      ctx.quadraticCurveTo(0, 60, 21, 43);
      ctx.quadraticCurveTo(17, 51, 0, 53);
      ctx.quadraticCurveTo(-17, 51, -21, 43);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(133, 77, 66, 0.32)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-15, 43);
      ctx.quadraticCurveTo(-8, 46, -3, 45);
      ctx.moveTo(15, 43);
      ctx.quadraticCurveTo(8, 46, 3, 45);
      ctx.stroke();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-14, 41);
      ctx.lineTo(-34, 47);
      ctx.bezierCurveTo(-53, 55, -61, 80, -63, bottomExt - 3);
      ctx.stroke();
      ctx.restore();
    }

    _drawAnimeCharacterHead(ctx, opts) {
      const { headSprite, dir, isFemale, lineart, hairBase, hairLine, irisGrad, mouthOpen, expr, t } = opts;
      const { w, h, ox, oy } = this._headSpriteSize;

      ctx.drawImage(headSprite, -ox, -oy, w, h);

      this._drawAnimeEye(ctx, {
        x: -dir * 10.2,
        y: -7.5,
        rx: isFemale ? 5.3 : 5.0,
        ry: isFemale ? 5.6 : 4.9,
        irisGrad,
        dir,
        isFemale,
        closed: this.isBlinking,
        isFar: true,
        expr
      });

      this._drawAnimeEye(ctx, {
        x: dir * 13.8,
        y: -7.2,
        rx: isFemale ? 6.3 : 6.0,
        ry: isFemale ? 5.8 : 5.1,
        irisGrad,
        dir,
        isFemale,
        closed: this.isBlinking,
        isFar: false,
        expr
      });

      // Nariz delicada
      const noseX = dir * 2.2;
      ctx.strokeStyle = lineart;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(noseX, 1.8);
      ctx.lineTo(noseX + dir * 1.9, 5.2);
      ctx.lineTo(noseX + dir * 0.5, 6.0);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(noseX + dir * 1.1, 4.5, 0.85, 0, Math.PI * 2);
      ctx.fill();

      // Boca dinámica con Lip-Sync cuando el personaje está hablando
      const mouthX = dir * 2.4;
      const mouthY = 13.8;
      ctx.strokeStyle = lineart;
      ctx.lineWidth = 1.55;
      ctx.lineCap = 'round';

      if (mouthOpen > 0.14) {
        const mrx = 2.6 + mouthOpen * 2.4;
        const mry = 1.2 + mouthOpen * 2.7;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(mouthX - mrx, mouthY);
        ctx.quadraticCurveTo(mouthX, mouthY - mry * 0.45, mouthX + mrx, mouthY);
        ctx.quadraticCurveTo(mouthX, mouthY + mry * 1.45, mouthX - mrx, mouthY);
        ctx.closePath();

        ctx.fillStyle = '#9f1239';
        ctx.fill();
        ctx.clip();

        // Lengua suave interior en aperturas amplias
        if (mouthOpen > 0.45) {
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.ellipse(mouthX, mouthY + mry * 0.85, mrx * 0.72, mry * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        ctx.stroke();
      } else if (expr === 'surprised') {
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.ellipse(mouthX, mouthY + 0.8, 2.3, 3.0, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (expr === 'playful') {
        ctx.beginPath();
        ctx.moveTo(mouthX - dir * 4.5, mouthY + 0.4);
        ctx.quadraticCurveTo(mouthX + dir * 1, mouthY + 3.0, mouthX + dir * 6.5, mouthY - 2.0);
        ctx.stroke();
      } else if (expr === 'tender' || expr === 'blush') {
        ctx.beginPath();
        ctx.arc(mouthX, mouthY - 2.6, 5.2, 0.22 * Math.PI, 0.78 * Math.PI);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(mouthX, mouthY - 3.0, 6.0, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
      }

      // Puntas dinámicas del flequillo y mechón superior (ahoge)
      const sway = Math.sin(t * 2.4) * 1.4;
      ctx.save();
      ctx.fillStyle = hairBase;
      ctx.strokeStyle = hairLine;
      ctx.lineWidth = 1.45;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(dir * 31.5, -11);
      ctx.quadraticCurveTo(dir * 28.5 + sway * 0.4, -4, dir * 25.5 + sway * 0.4, 2);
      ctx.quadraticCurveTo(dir * 24, -13, dir * 21.5, -21);
      ctx.quadraticCurveTo(dir * 18.5 + sway * 0.8, -14, dir * 14.5 + sway * 0.8, -13.5);
      ctx.quadraticCurveTo(dir * 12, -20, dir * 9.5, -25);
      ctx.quadraticCurveTo(dir * 5.5 + sway * 0.7, -14.5, dir * 1.5 + sway * 0.7, -13);
      ctx.quadraticCurveTo(-dir * 1.5, -20, -dir * 4, -25);
      ctx.quadraticCurveTo(-dir * 8.5 + sway * 0.5, -15, -dir * 13 + sway * 0.5, -14.5);
      ctx.quadraticCurveTo(-dir * 16.5, -21, -dir * 19.5, -24);
      ctx.quadraticCurveTo(-dir * 24, -10, -dir * 26.5, 1);
      ctx.quadraticCurveTo(-dir * 29.5, -4, -dir * 31.5, -10);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(dir * 2, -60);
      ctx.quadraticCurveTo(dir * 10 + sway, -69, dir * 17 + sway * 1.1, -63);
      ctx.stroke();
      ctx.restore();

      // Cejas expresivas
      const talkBrowLift = mouthOpen > 0.2 ? -0.9 : 0;
      const browTilt = expr === 'playful' ? -1.8 : (expr === 'tender' || expr === 'blush' ? 1.2 : 0);
      ctx.save();
      ctx.globalAlpha = 0.86;
      ctx.strokeStyle = hairLine;
      ctx.lineWidth = isFemale ? 1.45 : 1.9;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(-dir * 15.2, -16.2 + browTilt * 0.5 + talkBrowLift);
      ctx.quadraticCurveTo(-dir * 10.2, -18.2 + talkBrowLift, -dir * 5.0, -16.4 - browTilt * 0.5 + talkBrowLift);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(dir * 7.2, -16.4 - browTilt * 0.5 + talkBrowLift);
      ctx.quadraticCurveTo(dir * 13.8, -18.4 + talkBrowLift, dir * 20.2, -15.8 + browTilt + talkBrowLift);
      ctx.stroke();
      ctx.restore();
    }

    _drawAnimeEye(ctx, opts) {
      const { x, y, rx, ry, irisGrad, dir, isFemale, closed, isFar, expr } = opts;
      ctx.save();
      ctx.translate(x, y);

      if (closed) {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0.5, rx * 0.88, 0.14 * Math.PI, 0.86 * Math.PI);
        ctx.stroke();
        ctx.restore();
        return;
      }

      ctx.strokeStyle = 'rgba(124, 74, 62, 0.4)';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.arc(0, -1.8, rx * 1.0, Math.PI * 1.24, Math.PI * 1.76);
      ctx.stroke();

      const lidDrop = expr === 'surprised' ? -0.4 : (expr === 'tender' || expr === 'blush' ? 1.15 : 0.7);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-rx, 0.4);
      ctx.quadraticCurveTo(0, -ry * 1.12 + lidDrop * 2.1, rx, 0.4);
      ctx.quadraticCurveTo(0, ry * 1.15, -rx, 0.4);
      ctx.closePath();

      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.clip();

      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-rx - 2, -ry - 1, (rx + 2) * 2, ry * 0.56 + lidDrop);

      const lookX = dir * (isFar ? 0.95 : 1.15) + this._saccadeOffset.x;
      const lookY = 0.35 + this._saccadeOffset.y;
      const irisRx = rx * 0.56;
      const irisRy = ry * 0.88;

      ctx.save();
      ctx.translate(lookX, lookY);

      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, irisRx, irisRy, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#090d1a';
      ctx.beginPath();
      ctx.ellipse(0, -0.1, irisRx * 0.46, irisRy * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0.3, irisRx * 0.7, irisRy * 0.68, 0, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();

      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lookX * 0.2 + dir * irisRx * 0.42, lookY * 0.2 - irisRy * 0.34, irisRx * 0.38, 0, Math.PI * 2);
      ctx.arc(lookX * 0.2 - dir * irisRx * 0.35, lookY * 0.2 + irisRy * 0.36, irisRx * 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = isFemale ? 2.4 : 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-rx * 1.02, 0.4);
      ctx.quadraticCurveTo(0, -ry * 1.12 + lidDrop * 2.1, rx * 1.02, 0.4);
      if (isFemale && !isFar) {
        ctx.lineTo(dir * (rx + 2.0), -1.3);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.3)';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.quadraticCurveTo(0, ry * 1.1, rx * 0.65, ry * 0.78);
      ctx.stroke();

      ctx.restore();
    }

    _drawAnimeEmote(ctx, w, h, t, ox, oy) {
      const type = this.config.emote;
      const cx = w * 0.5 + ox;
      const cy = h * 0.24 + oy;
      const bob = Math.sin(t * 4) * 5;

      ctx.save();
      if (type === 'hearts') {
        for (let i = 0; i < EMOTE_HEART_OFFSETS.length; i++) {
          const dx = EMOTE_HEART_OFFSETS[i][0];
          const dy = EMOTE_HEART_OFFSETS[i][1];
          const s = 0.85 + 0.2 * Math.sin(t * 5 + i);
          const hx = cx + dx;
          const hy = cy + dy + bob * (i % 2 === 0 ? 1 : -1);
          ctx.globalCompositeOperation = 'screen';
          ctx.drawImage(this._sprites.rose, hx - 18, hy - 14, 36, 36);
          ctx.globalCompositeOperation = 'source-over';
          ctx.save();
          ctx.translate(hx, hy);
          ctx.scale(s, s);
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.moveTo(0, 4);
          ctx.bezierCurveTo(-8, -4, -14, 4, 0, 14);
          ctx.bezierCurveTo(14, 4, 8, -4, 0, 4);
          ctx.fill();
          ctx.restore();
        }
      } else if (type === 'sparkles') {
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < EMOTE_SPARKLE_OFFSETS.length; i++) {
          const dx = EMOTE_SPARKLE_OFFSETS[i][0];
          const dy = EMOTE_SPARKLE_OFFSETS[i][1];
          const r = 8 + Math.sin(t * 6 + i) * 3;
          ctx.drawImage(this._sprites.gold, cx + dx - 16, cy + dy - 16, 32, 32);
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx + dx - r, cy + dy);
          ctx.lineTo(cx + dx + r, cy + dy);
          ctx.moveTo(cx + dx, cy + dy - r);
          ctx.lineTo(cx + dx, cy + dy + r);
          ctx.stroke();
        }
      } else if (type === 'music') {
        ctx.fillStyle = '#7dd3fc';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('♪', cx - 34, cy + bob);
        ctx.fillText('♫', cx + 34, cy - 8 - bob);
      } else if (type === 'shy') {
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(cx + 88 + i * 7, cy + 52);
          ctx.lineTo(cx + 84 + i * 7, cy + 62);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // =========================================================================
    // 2. SILUETAS VISTAS DESDE ATRÁS ILUSTRADAS
    // =========================================================================
    _drawCoupleSceneryView(ctx, w, h, pal, t, breath, ox, oy) {
      const cx = w * 0.5 + ox;
      const baseY = h * 0.72 + breath + oy;
      const bottomExt = Math.max(96, h - baseY + 24);
      const sway = Math.sin(t * 2.1) * 3.5;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(cx, baseY - 22);
      ctx.fillStyle = this._cachedGradients.glowL;
      ctx.fillRect(-155, -155, 310, 310);
      ctx.restore();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, baseY + 34);
      ctx.lineTo(w, baseY + 34);
      ctx.stroke();

      // ÉL
      ctx.save();
      ctx.translate(cx - 34, baseY);

      ctx.fillStyle = '#d8b4a6';
      ctx.fillRect(-6.5, -26, 13, 15);

      ctx.fillStyle = '#182238';
      ctx.strokeStyle = '#090d1a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-34, bottomExt);
      ctx.bezierCurveTo(-36, 36, -32, -2, -12, -13);
      ctx.lineTo(12, -13);
      ctx.bezierCurveTo(30, -2, 33, 34, 31, bottomExt);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f1626';
      ctx.beginPath();
      ctx.moveTo(-34, bottomExt);
      ctx.bezierCurveTo(-36, 36, -32, -2, -12, -13);
      ctx.lineTo(-4, -13);
      ctx.lineTo(-6, bottomExt);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(1, -11);
      ctx.lineTo(1, bottomExt - 2);
      ctx.moveTo(-18, 22);
      ctx.quadraticCurveTo(-15, 48, -19, 76);
      ctx.stroke();

      ctx.fillStyle = '#253352';
      ctx.beginPath();
      ctx.moveTo(-13, -13);
      ctx.quadraticCurveTo(0, -8, 13, -13);
      ctx.lineTo(11, -17);
      ctx.quadraticCurveTo(0, -13, -11, -17);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = pal.rimLeft;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(11, -13);
      ctx.bezierCurveTo(29, -2, 32, 34, 30, bottomExt - 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-19, -38);
      ctx.bezierCurveTo(-21, -56, -10, -66, 1, -66);
      ctx.bezierCurveTo(13, -66, 22, -55, 20, -37);
      ctx.quadraticCurveTo(17, -26, 12, -21);
      ctx.lineTo(7, -26);
      ctx.lineTo(2, -19);
      ctx.lineTo(-3, -26);
      ctx.lineTo(-9, -20);
      ctx.quadraticCurveTo(-16, -26, -19, -38);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#7c8da3';
      ctx.beginPath();
      ctx.ellipse(-2, -22, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.ambientTint;
      ctx.fillRect(-24, -70, 48, 56);

      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = pal.rimLeft;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(1, -44, 19.5, Math.PI * 1.15, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.45;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(2, -66);
      ctx.quadraticCurveTo(9, -73, 14, -68);
      ctx.stroke();
      ctx.restore();

      // ELLA
      ctx.save();
      ctx.translate(cx + 28, baseY + 3);

      ctx.fillStyle = '#43194d';
      ctx.strokeStyle = '#14071c';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-29, bottomExt);
      ctx.bezierCurveTo(-30, 32, -24, -2, -9, -11);
      ctx.lineTo(9, -11);
      ctx.bezierCurveTo(25, -2, 31, 32, 30, bottomExt);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(249, 168, 212, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-16, 26);
      ctx.quadraticCurveTo(-14, 52, -18, 78);
      ctx.moveTo(16, 26);
      ctx.quadraticCurveTo(14, 52, 18, 78);
      ctx.stroke();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = pal.rimRight;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-8, -11);
      ctx.bezierCurveTo(-23, -2, -29, 32, -28, bottomExt - 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#241630';
      ctx.strokeStyle = '#0d0614';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-18, -36);
      ctx.bezierCurveTo(-19, -54, -9, -62, 0, -62);
      ctx.bezierCurveTo(10, -62, 20, -53, 19, -35);
      ctx.bezierCurveTo(23 + sway * 0.3, -6, 23 + sway * 0.8, 28, 17 + sway, 58);
      ctx.quadraticCurveTo(9 + sway * 0.7, 63, 3 + sway * 0.6, 54);
      ctx.quadraticCurveTo(-2 + sway * 0.5, 64, -10 + sway * 0.4, 58);
      ctx.quadraticCurveTo(-16 + sway * 0.3, 61, -20 + sway * 0.2, 52);
      ctx.bezierCurveTo(-23, 24, -22, -6, -18, -36);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#130a1c';
      ctx.beginPath();
      ctx.moveTo(4, -56);
      ctx.bezierCurveTo(16, -20, 18 + sway, 24, 15 + sway, 64);
      ctx.lineTo(28, 64);
      ctx.lineTo(24, -56);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(244, 114, 182, 0.35)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -40, 15, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();

      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = pal.rimRight;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(0, -41, 18.5, Math.PI * 1.1, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = '#0d0614';
      ctx.lineWidth = 1.45;
      ctx.stroke();
      ctx.restore();

      if (this.config.holdingHands) {
        ctx.fillStyle = '#182238';
        ctx.strokeStyle = '#090d1a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx - 14, baseY + 6);
        ctx.quadraticCurveTo(cx - 10, baseY + 22, cx - 5, baseY + 33);
        ctx.lineTo(cx - 12, baseY + 35);
        ctx.quadraticCurveTo(cx - 18, baseY + 22, cx - 21, baseY + 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#43194d';
        ctx.strokeStyle = '#14071c';
        ctx.beginPath();
        ctx.moveTo(cx + 12, baseY + 8);
        ctx.quadraticCurveTo(cx + 8, baseY + 23, cx + 3, baseY + 33);
        ctx.lineTo(cx + 10, baseY + 35);
        ctx.quadraticCurveTo(cx + 15, baseY + 23, cx + 18, baseY + 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(this._sprites.gold, cx - 19, baseY + 16, 38, 38);
        ctx.restore();

        ctx.fillStyle = '#edd1c2';
        ctx.beginPath();
        ctx.arc(cx - 1, baseY + 35, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // =========================================================================
    // 3. INTERIOR DEL AUTO ILUSTRADO
    // =========================================================================
    _drawCarInteriorCouple(ctx, w, h, pal, t, breath, ox, oy) {
      const cx = w * 0.5 + ox;
      const baseY = h * 0.78 + breath + oy;
      const hairSway = Math.sin(t * 2.0) * 1.8;

      ctx.fillStyle = '#05060f';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(54, 0);
      ctx.lineTo(18, h - 38);
      ctx.lineTo(0, h - 38);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(w - 54, 0);
      ctx.lineTo(w - 18, h - 38);
      ctx.lineTo(w, h - 38);
      ctx.closePath();
      ctx.fill();

      ctx.fillRect(0, 0, w, 12);
      ctx.fillRect(cx - 3, 12, 6, 8);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = 1.4;
      roundedRectPath(ctx, cx - 32, 18, 64, 14, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#090c1d';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1.2;
      roundedRectPath(ctx, cx - 96, baseY - 38, 72, 120, 18);
      ctx.fill();
      ctx.stroke();
      roundedRectPath(ctx, cx + 24, baseY - 36, 72, 120, 18);
      ctx.fill();
      ctx.stroke();

      // ÉL
      ctx.save();
      ctx.translate(cx - 56, baseY - 46);
      ctx.rotate(0.05);

      ctx.fillStyle = '#cfa391';
      ctx.fillRect(-6, 13, 12, 12);

      ctx.fillStyle = '#182238';
      ctx.strokeStyle = '#090d1a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-33, 72);
      ctx.bezierCurveTo(-33, 38, -27, 23, -11, 19);
      ctx.lineTo(11, 19);
      ctx.bezierCurveTo(27, 23, 33, 38, 33, 72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = '#fde68a';
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-25, 25);
      ctx.quadraticCurveTo(0, 18, 25, 25);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-17, -4);
      ctx.bezierCurveTo(-19, -20, -9, -28, 0, -28);
      ctx.bezierCurveTo(10, -28, 19, -20, 17, -4);
      ctx.quadraticCurveTo(14, 7, 9, 12);
      ctx.lineTo(4, 8);
      ctx.lineTo(0, 13);
      ctx.lineTo(-5, 8);
      ctx.lineTo(-10, 12);
      ctx.quadraticCurveTo(-15, 7, -17, -4);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#7c8da3';
      ctx.fillRect(-20, 4, 40, 12);
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, -9, 17, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
      ctx.stroke();
      ctx.restore();

      // ELLA
      ctx.save();
      ctx.translate(cx + 54, baseY - 42);
      ctx.rotate(-0.06);

      ctx.fillStyle = '#43194d';
      ctx.strokeStyle = '#14071c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-29, 68);
      ctx.bezierCurveTo(-29, 36, -23, 21, -9, 17);
      ctx.lineTo(9, 17);
      ctx.bezierCurveTo(23, 21, 29, 36, 29, 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#241630';
      ctx.strokeStyle = '#0d0614';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-16, -4);
      ctx.bezierCurveTo(-17, -19, -8, -26, 0, -26);
      ctx.bezierCurveTo(9, -26, 17, -19, 16, -4);
      ctx.bezierCurveTo(19, 16, 20 + hairSway, 42, 14 + hairSway, 62);
      ctx.lineTo(-13 + hairSway * 0.4, 62);
      ctx.bezierCurveTo(-18, 40, -18, 16, -16, -4);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, -8, 16, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
      ctx.stroke();
      ctx.restore();

      // Tablero y volante
      ctx.fillStyle = '#0a0d1f';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h - 34);
      ctx.quadraticCurveTo(cx, h - 46, w, h - 34);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx - 64, h - 22, 26, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(22, h - 36);
      ctx.quadraticCurveTo(cx, h - 46, w - 22, h - 36);
      ctx.stroke();

      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      roundedRectPath(ctx, cx - 64, h - 30, 128, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NOCHE ESTELAR • AUTOCINE', cx, h - 17);
    }

    // =========================================================================
    // 4. PROMESA DE MEÑIQUES + INFINITO VECTORIAL LUMINOSO
    // =========================================================================
    _drawHandsPromise(ctx, w, h, pal, t, ox, oy) {
      const cx = w * 0.5 + ox;
      const cy = h * 0.58 + oy;
      const pulse = 1 + Math.sin(t * 2.8) * 0.06;
      const claspBob = Math.sin(t * 2.1) * 1.5;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = this.config.environment === 'bedroom_morning' ? 0.22 : 1;
      ctx.drawImage(this._sprites.gold, cx - 140 * pulse, cy - 150 * pulse, 280 * pulse, 280 * pulse);
      ctx.restore();

      ctx.save();
      ctx.translate(0, claspBob);

      // Mano izquierda (Él)
      ctx.fillStyle = '#edd1c2';
      ctx.strokeStyle = '#8c584c';
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.92);
      ctx.bezierCurveTo(w * 0.27, h * 0.78, cx - 54, cy + 8, cx - 22, cy - 2);
      ctx.quadraticCurveTo(cx - 11, cy - 5, cx - 8, cy + 4);
      ctx.quadraticCurveTo(cx - 10, cy + 16, cx - 26, cy + 16);
      ctx.bezierCurveTo(cx - 52, cy + 20, w * 0.30, h * 0.86, w * 0.20, h * 1.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2beac';
      for (let i = 0; i < 3; i++) {
        const fx = cx - 21 + i * 3.5;
        const fy = cy + 6 + i * 3.6;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 6.2, 3.3, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = '#edd1c2';
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy - 1);
      ctx.bezierCurveTo(cx - 8, cy - 7, cx + 2, cy - 6, cx + 5, cy + 1);
      ctx.bezierCurveTo(cx + 6, cy + 6, cx - 1, cy + 8, cx - 6, cy + 4);
      ctx.quadraticCurveTo(cx - 11, cy + 1, cx - 16, cy + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#182238';
      ctx.strokeStyle = '#090d1a';
      ctx.beginPath();
      ctx.moveTo(w * 0.05, h * 0.90);
      ctx.quadraticCurveTo(w * 0.18, h * 0.78, w * 0.27, h * 0.71);
      ctx.quadraticCurveTo(w * 0.31, h * 0.75, w * 0.33, h * 0.80);
      ctx.quadraticCurveTo(w * 0.22, h * 0.90, w * 0.13, h * 1.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Mano derecha (Ella)
      ctx.fillStyle = '#f8e2d6';
      ctx.strokeStyle = '#8c584c';

      ctx.beginPath();
      ctx.moveTo(w * 0.86, h * 0.92);
      ctx.bezierCurveTo(w * 0.73, h * 0.78, cx + 54, cy + 8, cx + 22, cy - 2);
      ctx.quadraticCurveTo(cx + 11, cy - 5, cx + 8, cy + 4);
      ctx.quadraticCurveTo(cx + 10, cy + 16, cx + 26, cy + 16);
      ctx.bezierCurveTo(cx + 52, cy + 20, w * 0.70, h * 0.86, w * 0.80, h * 1.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ebd0c3';
      for (let i = 0; i < 3; i++) {
        const fx = cx + 21 - i * 3.5;
        const fy = cy + 6 + i * 3.6;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 6.2, 3.3, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = '#f8e2d6';
      ctx.beginPath();
      ctx.moveTo(cx + 16, cy - 2);
      ctx.bezierCurveTo(cx + 8, cy - 9, cx - 3, cy - 8, cx - 5, cy - 1);
      ctx.bezierCurveTo(cx - 6, cy + 4, cx + 1, cy + 5, cx + 6, cy + 2);
      ctx.quadraticCurveTo(cx + 11, cy, cx + 16, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#43194d';
      ctx.strokeStyle = '#14071c';
      ctx.beginPath();
      ctx.moveTo(w * 0.95, h * 0.90);
      ctx.quadraticCurveTo(w * 0.82, h * 0.78, w * 0.73, h * 0.71);
      ctx.quadraticCurveTo(w * 0.69, h * 0.75, w * 0.67, h * 0.80);
      ctx.quadraticCurveTo(w * 0.78, h * 0.90, w * 0.87, h * 1.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(this._sprites.star, cx - 14, cy - 16, 28, 28);
      ctx.restore();

      ctx.restore();

      // Infinito vectorial luminoso
      const iy = cy - 42;
      const rx = 26 * pulse;
      const ry = 13 * pulse;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.lineCap = 'round';

      const drawInfinityPath = () => {
        ctx.beginPath();
        ctx.moveTo(cx, iy);
        ctx.bezierCurveTo(cx + rx * 0.55, iy - ry * 1.45, cx + rx * 1.35, iy - ry * 1.15, cx + rx, iy);
        ctx.bezierCurveTo(cx + rx * 0.7, iy + ry * 1.15, cx + rx * 0.35, iy + ry * 0.9, cx, iy);
        ctx.bezierCurveTo(cx - rx * 0.35, iy - ry * 0.9, cx - rx * 0.7, iy - ry * 1.15, cx - rx, iy);
        ctx.bezierCurveTo(cx - rx * 1.35, iy + ry * 1.15, cx - rx * 0.55, iy + ry * 1.45, cx, iy);
      };

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
      ctx.lineWidth = 6.5;
      drawInfinityPath();
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.4;
      drawInfinityPath();
      ctx.stroke();

      const theta = t * 2.2;
      const denom = 1 + Math.sin(theta) * Math.sin(theta);
      const sx = cx + (rx * 0.96 * Math.cos(theta)) / denom;
      const sy = iy + (ry * 1.35 * Math.sin(theta) * Math.cos(theta)) / denom;
      ctx.drawImage(this._sprites.star, sx - 12, sy - 12, 24, 24);

      ctx.restore();
    }

    _drawParticles(ctx, w, h, t, dt, ox) {
      const mode = this.config.particles;
      ctx.save();
      if (mode !== 'petals') {
        ctx.globalCompositeOperation = 'screen';
      }

      for (let i = 0; i < this.floatingParticles.length; i++) {
        const p = this.floatingParticles[i];
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(t * 1.5 + p.phase) * 14) * dt;
        if (p.y < -20) {
          p.y = h + 15;
          p.x = (p.x + 97) % w;
        }

        const drawX = p.x + ox * 0.7;
        if (mode === 'lanterns') {
          const sprite = p.warm ? this._sprites.gold : this._sprites.rose;
          ctx.globalAlpha = 0.85;
          ctx.drawImage(sprite, drawX - 18, p.y - 18, 36, 36);
          ctx.globalAlpha = 1;
          ctx.fillStyle = p.warm ? '#fbbf24' : '#fb7185';
          roundedRectPath(ctx, drawX - 6, p.y - 8, 12, 16, 3.5);
          ctx.fill();
        } else if (mode === 'petals') {
          ctx.save();
          ctx.translate(drawX, p.y);
          ctx.rotate(t + p.phase);
          ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r + 2, p.r * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.globalAlpha = 0.22 + 0.35 * Math.abs(Math.sin(t * 2.2 + p.phase));
          const sprite = p.warm ? this._sprites.warm : this._sprites.accent;
          const sz = p.r * 4.2;
          ctx.drawImage(sprite, drawX - sz * 0.5, p.y - sz * 0.5, sz, sz);
        }
      }
      ctx.restore();
    }

    _drawForeground(ctx, w, h, t, dt, ox) {
      const env = this.config.environment;

      if (env === 'drive_in') {
        ctx.save();
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < this.rainDrops.length; i++) {
          const d = this.rainDrops[i];
          d.y += d.speed * dt;
          if (d.y > h) {
            d.y = -20;
            d.x = (d.x + 53) % w;
          }
          ctx.globalAlpha = d.alpha;
          ctx.beginPath();
          ctx.moveTo(d.x + ox, d.y);
          ctx.lineTo(d.x + ox - 2, d.y + d.len);
          ctx.stroke();
        }
        ctx.restore();
      } else if (env === 'cafe_window') {
        const my = h - 42;
        for (let idx = 0; idx < 2; idx++) {
          const mx = (idx === 0 ? w * 0.24 : w * 0.76) + ox;
          ctx.save();
          ctx.fillStyle = idx === 0 ? '#1e293b' : '#4c1d3d';
          roundedRectPath(ctx, mx - 16, my - 18, 32, 24, 6);
          ctx.fill();

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx - 4, my - 24);
          ctx.quadraticCurveTo(mx + Math.sin(t * 2 + idx) * 8, my - 36, mx - 2, my - 48);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    _drawBokeh(ctx, w, h, t, dt, ox) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < this.bokehOrbs.length; i++) {
        const b = this.bokehOrbs[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y < -b.size) b.y = h + b.size;
        if (b.x < -b.size) b.x = w + b.size;
        if (b.x > w + b.size) b.x = -b.size;
        ctx.globalAlpha = 0.5 + 0.28 * Math.sin(t * 1.4 + b.phase);
        const sprite = b.warm ? this._sprites.bokehWarm : this._sprites.bokehCool;
        ctx.drawImage(sprite, b.x + ox - b.size * 0.5, b.y - b.size * 0.5, b.size, b.size);
      }
      ctx.restore();
    }

    _drawTapBursts(ctx, dt) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = this._tapBursts.length - 1; i >= 0; i--) {
        const p = this._tapBursts[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 28 * dt;
        p.life -= 1.45 * dt;
        if (p.life <= 0) {
          this._tapBursts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        const sprite = p.warm ? this._sprites.gold : this._sprites.star;
        const sz = 18 * p.life + 6;
        ctx.drawImage(sprite, p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
      }
      ctx.restore();
    }

    _drawPostProcessing(ctx, w, h) {
      ctx.drawImage(this._vignetteCanvas, 0, 0, w, h);

      if (this.config.cinemaBars) {
        ctx.fillStyle = 'rgba(4, 5, 14, 0.88)';
        ctx.fillRect(0, 0, w, 14);
        ctx.fillRect(0, h - 14, w, 14);
      }
    }
  }

  const SCENE_PRESETS = {
    drive_in_screen: {
      palette: 'drive_in_sunset',
      environment: 'drive_in',
      subject: 'car_interior',
      particles: 'fireflies',
      fairyLights: true
    },
    couple_closeup: {
      palette: 'starlight',
      environment: 'city_lake',
      subject: 'couple_closeup',
      particles: 'fireflies',
      blush: true
    },
    lantern_festival: {
      palette: 'lantern_velitas',
      environment: 'mountain_overlook',
      subject: 'couple_back_view',
      particles: 'lanterns',
      holdingHands: true
    },
    star_observatory: {
      palette: 'aurora_infinite',
      environment: 'deep_sky',
      subject: 'couple_back_view',
      particles: 'fireflies',
      constellation: true
    },
    pinky_promise: {
      palette: 'starlight',
      environment: 'deep_sky',
      subject: 'hands_promise',
      particles: 'petals',
      fireworks: true
    },
    cafe_midnight: {
      palette: 'cafe_cozy',
      environment: 'cafe_window',
      subject: 'couple_closeup',
      particles: 'fireflies',
      fairyLights: true
    },
    dream_fade: {
      palette: 'dream_fade',
      environment: 'dream_fade',
      subject: 'couple_back_view',
      particles: 'fireflies',
      moon: false,
      milkyWay: false,
      holdingHands: true,
      solo: null,
      dreamEcho: false,
      phoneMode: null
    },
    bedroom_morning: {
      palette: 'morning_sunlight',
      environment: 'bedroom_morning',
      subject: 'couple_closeup',
      particles: 'fireflies',
      moon: false,
      milkyWay: false,
      blush: true,
      solo: 'female',
      dreamEcho: false,
      phoneMode: null
    },
    phone_glow: {
      palette: 'phone_dawn',
      environment: 'phone_glow',
      subject: 'couple_closeup',
      particles: 'fireflies',
      moon: false,
      milkyWay: false,
      blush: true,
      solo: null,
      dreamEcho: false,
      phoneMode: 'message'
    },
    dream_echo: {
      palette: 'dream_fade',
      environment: 'bedroom_morning',
      subject: 'couple_closeup',
      particles: 'fireflies',
      moon: false,
      milkyWay: false,
      blush: true,
      solo: null,
      dreamEcho: true,
      phoneMode: null
    },
    real_world_promise: {
      palette: 'morning_sunlight',
      environment: 'bedroom_morning',
      subject: 'couple_closeup',
      particles: 'petals',
      moon: false,
      milkyWay: false,
      fairyLights: true,
      blush: true,
      solo: null,
      dreamEcho: false,
      phoneMode: null
    },
    cliffhanger_real: {
      palette: 'morning_sunlight',
      environment: 'bedroom_morning',
      subject: 'hands_promise',
      particles: 'fireflies',
      moon: false,
      milkyWay: false,
      fairyLights: true,
      solo: null,
      dreamEcho: false,
      phoneMode: null
    }
  };

  const _mountedStages = new Set();
  const _soundEngine = new ProceduralSoundEngine();

  global.AnimeArtEngine = {
    version: '6.1.0',
    sound: _soundEngine,
    createSoundEngine() {
      return new ProceduralSoundEngine();
    },
    invalidateCaches() {
      _mountedStages.forEach((stage) => {
        if (stage && typeof stage.invalidateCaches === 'function') {
          stage.invalidateCaches();
        }
      });
    },
    mount(canvasOrId, config = {}) {
      const el = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
      if (!el) return null;
      const preset = config.preset ? (SCENE_PRESETS[config.preset] || {}) : {};
      const stage = new SceneRenderer(el, { ...preset, ...config });
      _mountedStages.add(stage);

      if (config.autoBindSound !== false) {
        _soundEngine.bindStage(stage);
      }

      const origDestroy = stage.destroy.bind(stage);
      stage.destroy = () => {
        _mountedStages.delete(stage);
        origDestroy();
      };
      return stage;
    },
    presets: SCENE_PRESETS
  };
})(window);