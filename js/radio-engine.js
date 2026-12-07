/* js/radio-engine.js — Motor de Radio FM en Vivo + Cortinas Broadcast (4 Emisoras × 9 Bloques) */
(function (global) {
  'use strict';

  const STATIONS_DATA = [
    {
      index: 0,
      freq: '88.9 FM',
      name: 'Manu FM',
      tagline: 'Romance, Autocine & Dedicatorias • PedroDJ',
      accent: '#fb7185',
      glow: '#f43f5e',
      bedStyle: 'romance',
      bpm: 78,
      jingleNotes: [523.25, 659.25, 783.99, 987.77], // C5 E5 G5 B5
      blocks: [
        { type: 'intermedio', title: 'Bienvenida al Mirador (PedroDJ)', file: 'ManuFM1.m4a' },
        { type: 'cancion', title: 'Pista 01 • Noche Estelar', file: 'ManuFM_song1.mp3', altFile: 'ManuFM_song1.m4a' },
        { type: 'intermedio', title: 'El Combo de la Función (PedroDJ)', file: 'ManuFM2.m4a' },
        { type: 'cancion', title: 'Pista 02 • Luces de Proyector', file: 'ManuFM_song2.mp3', altFile: 'ManuFM_song2.m4a' },
        { type: 'intermedio', title: 'Mensaje Dedicado a Manu (PedroDJ)', file: 'ManuFM3.m4a' },
        { type: 'cancion', title: 'Pista 03 • Favorita de Cabina', file: 'ManuFM_song3.mp3', altFile: 'ManuFM_song3.m4a' },
        { type: 'intermedio', title: 'Previa de Medianoche (PedroDJ)', file: 'ManuFM4.m4a' },
        { type: 'cancion', title: 'Pista 04 • Bajo las Estrellas', file: 'ManuFM_song4.mp3', altFile: 'ManuFM_song4.m4a' },
        { type: 'intermedio', title: 'Cierre de Transmisión (PedroDJ)', file: 'ManuFM5.m4a' }
      ]
    },
    {
      index: 1,
      freq: '95.5 FM',
      name: 'UniMusic',
      tagline: 'Chill, Alternativo & Ruta Nocturna • PedroDJ',
      accent: '#38bdf8',
      glow: '#0284c7',
      bedStyle: 'chill',
      bpm: 86,
      jingleNotes: [440.00, 523.25, 659.25, 783.99], // A4 C5 E5 G5
      blocks: [
        { type: 'intermedio', title: 'Desconexión Total (PedroDJ)', file: 'Uni1.m4a' },
        { type: 'cancion', title: 'Pista 01 • Chill Nocturno', file: 'Uni_song1.mp3', altFile: 'Uni_song1.m4a' },
        { type: 'intermedio', title: 'Ruta por el Mirador (PedroDJ)', file: 'Uni2.m4a' },
        { type: 'cancion', title: 'Pista 02 • Alternativo FM', file: 'Uni_song2.mp3', altFile: 'Uni_song2.m4a' },
        { type: 'intermedio', title: 'Modo Diciembre Activado (PedroDJ)', file: 'Uni3.m4a' },
        { type: 'cancion', title: 'Pista 03 • Indie en Español', file: 'Uni_song3.mp3', altFile: 'Uni_song3.m4a' },
        { type: 'intermedio', title: 'Recta Final de Turno (PedroDJ)', file: 'Uni4.m4a' },
        { type: 'cancion', title: 'Pista 04 • Synth Nocturno', file: 'Uni_song4.mp3', altFile: 'Uni_song4.m4a' },
        { type: 'intermedio', title: 'Despedida UniMusic (PedroDJ)', file: 'Uni5.m4a' }
      ]
    },
    {
      index: 2,
      freq: '101.3 FM',
      name: 'Sabrosura',
      tagline: 'Víspera de Velitas & Fiesta Decembrina • PedroDJ',
      accent: '#fbbf24',
      glow: '#f59e0b',
      bedStyle: 'tropical',
      bpm: 108,
      jingleNotes: [587.33, 739.99, 880.00, 1174.66], // D5 F#5 A5 D6
      blocks: [
        { type: 'intermedio', title: '¡Llegó Diciembre! (PedroDJ)', file: 'Sabr1.m4a' },
        { type: 'cancion', title: 'Pista 01 • Clásico Decembrino', file: 'Sabr_song1.mp3', altFile: 'Sabr_song1.m4a' },
        { type: 'intermedio', title: 'Modo Fiesta en el Carro (PedroDJ)', file: 'Sabr2.m4a' },
        { type: 'cancion', title: 'Pista 02 • Ritmo Tropical', file: 'Sabr_song2.mp3', altFile: 'Sabr_song2.m4a' },
        { type: 'intermedio', title: 'Dedicatoria con Sabor (PedroDJ)', file: 'Sabr3.m4a' },
        { type: 'cancion', title: 'Pista 03 • Pop Latino', file: 'Sabr_song3.mp3', altFile: 'Sabr_song3.m4a' },
        { type: 'intermedio', title: 'Calentando para Velitas (PedroDJ)', file: 'Sabr4.m4a' },
        { type: 'cancion', title: 'Pista 04 • Clásico Alegre', file: 'Sabr_song4.mp3', altFile: 'Sabr_song4.m4a' },
        { type: 'intermedio', title: 'Cierre Sabrosura (PedroDJ)', file: 'Sabr5.m4a' }
      ]
    },
    {
      index: 3,
      freq: '104.5 FM',
      name: 'Infinito',
      tagline: 'Especial Satoru, Anime & Universo Estelar • PedroDJ',
      accent: '#c084fc',
      glow: '#9333ea',
      bedStyle: 'cosmic',
      bpm: 92,
      jingleNotes: [493.88, 739.99, 987.77, 1318.51], // B4 F#5 B5 E6
      blocks: [
        { type: 'intermedio', title: 'Expansión de Dominio (PedroDJ)', file: 'Inf1.m4a' },
        { type: 'cancion', title: 'Pista 01 • Ao no Sumika', file: 'Inf_song1.mp3', altFile: 'Inf_song1.m4a' },
        { type: 'intermedio', title: 'Ni el Infinito Alcanza (PedroDJ)', file: 'Inf2.m4a' },
        { type: 'cancion', title: 'Pista 02 • Órbita Estelar', file: 'Inf_song2.mp3', altFile: 'Inf_song2.m4a' },
        { type: 'intermedio', title: 'Archivo de Deseos (PedroDJ)', file: 'Inf3.m4a' },
        { type: 'cancion', title: 'Pista 03 • Soundtrack Anime', file: 'Inf_song3.mp3', altFile: 'Inf_song3.m4a' },
        { type: 'intermedio', title: 'Última Órbita (PedroDJ)', file: 'Inf4.m4a' },
        { type: 'cancion', title: 'Pista 04 • Espacio Profundo', file: 'Inf_song4.mp3', altFile: 'Inf_song4.m4a' },
        { type: 'intermedio', title: 'Cierre Cósmico (PedroDJ)', file: 'Inf5.m4a' }
      ]
    }
  ];

  // ================= PROCESADOR DE CABINA FM & CORTINAS WEB AUDIO =================
  class RadioSynthBed {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.bedGain = null;
      this.voiceGain = null;
      this.analyser = null;
      this.stepTimer = null;
      this.isRunning = false;
      this.isDucked = false;
      this.step = 0;
      this.currentStyle = 'romance';
      this.bedBoost = 1.0; // 1.0 = Alta (por defecto), 1.35 = Extra
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.80;

        // Compresor tipo broadcast FM para nivelar voz + cortinas con cuerpo y sin saturación
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -18;
        this.compressor.knee.value = 12;
        this.compressor.ratio.value = 4;
        this.compressor.attack.value = 0.005;
        this.compressor.release.value = 0.18;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.95;

        this.bedGain = this.ctx.createGain();
        this.bedGain.gain.value = 0.0001;

        this.voiceGain = this.ctx.createGain();
        this.voiceGain.gain.value = 1.0;

        this.bedGain.connect(this.analyser);
        this.voiceGain.connect(this.analyser);
        this.analyser.connect(this.compressor);
        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    connectMediaElement(audioEl) {
      if (!this.init() || !audioEl) return;
      if (window.location.protocol === 'file:') return;
      if (audioEl._webAudioRouted) return;
      try {
        const src = this.ctx.createMediaElementSource(audioEl);
        src.connect(this.voiceGain);
        audioEl._webAudioRouted = true;
      } catch (e) {}
    }

    setBedBoost(multiplier) {
      this.bedBoost = Math.max(0.5, Math.min(1.5, multiplier));
      if (this.isRunning) {
        this.setDucking(this.isDucked);
      }
    }

    toggleBedBoost() {
      const next = this.bedBoost > 1.1 ? 1.0 : 1.35;
      this.setBedBoost(next);
      return next;
    }

    _computeTargetGain(isVoiceSpeaking) {
      // Niveles reforzados: 0.42 bajo la locución de PedroDJ, 0.75 en intro/outro o pista musical
      const base = isVoiceSpeaking ? 0.42 : 0.75;
      return Math.min(0.95, base * this.bedBoost);
    }

    playStaticAndJingle(station) {
      if (!this.init()) return;
      const now = this.ctx.currentTime;

      // 1. Estática analógica FM al sintonizar dial
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.24);
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1400, now);
      bandpass.frequency.exponentialRampToValueAtTime(3200, now + 0.22);
      bandpass.Q.value = 2.2;

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.18, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      noise.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(this.compressor);
      noise.start(now);

      // 2. Jingle identificador de 4 notas de la emisora
      const notes = (station && station.jingleNotes) || [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t = now + 0.13 + idx * 0.082;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = station && station.bedStyle === 'cosmic' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

        osc.connect(g);
        g.connect(this.analyser);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }

    setDucking(isVoiceSpeaking) {
      this.isDucked = Boolean(isVoiceSpeaking);
      if (!this.ctx || !this.bedGain) return;
      const now = this.ctx.currentTime;
      const target = this._computeTargetGain(this.isDucked);
      this.bedGain.gain.cancelScheduledValues(now);
      this.bedGain.gain.setTargetAtTime(target, now, 0.18);
    }

    startBed(station, isVoiceSpeaking = true) {
      if (!this.init()) return;
      this.stopBed(true);

      this.currentStyle = (station && station.bedStyle) || 'romance';
      this.isDucked = Boolean(isVoiceSpeaking);
      const bpm = (station && station.bpm) || 82;
      const stepMs = Math.round((60 / bpm / 2) * 1000);
      this.step = 0;
      this.isRunning = true;

      const now = this.ctx.currentTime;
      const target = this._computeTargetGain(this.isDucked);
      this.bedGain.gain.cancelScheduledValues(now);
      this.bedGain.gain.setValueAtTime(0.002, now);
      this.bedGain.gain.linearRampToValueAtTime(target, now + 0.32);

      const tick = () => {
        if (!this.isRunning) return;
        this._triggerStep(this.step, this.currentStyle);
        this.step = (this.step + 1) % 32;
      };

      tick();
      this.stepTimer = setInterval(tick, stepMs);
    }

    _playTone(freq, duration, type, vol, detune = 0) {
      if (!this.ctx || !this.bedGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (detune) osc.detune.setValueAtTime(detune, now);

      // Mayor brillo armónico para que se escuche nítido en cualquier parlante
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(type === 'sawtooth' ? 1450 : 2600, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.bedGain);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    _playPerc(high = true, vol = 0.14) {
      if (!this.ctx || !this.bedGain) return;
      const now = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * (high ? 0.05 : 0.12));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.38));
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = high ? 'highpass' : 'lowpass';
      filter.frequency.value = high ? 4600 : 260;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (high ? 0.05 : 0.12));

      src.connect(filter);
      filter.connect(g);
      g.connect(this.bedGain);
      src.start(now);
    }

    _triggerStep(step, style) {
      const bar = Math.floor(step / 8); // 0..3
      const beat = step % 8;

      if (style === 'romance') {
        // Progresión cálida Lo-Fi: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
        const chords = [
          [174.61, 220.00, 261.63, 329.63],
          [164.81, 196.00, 246.94, 293.66],
          [146.83, 174.61, 220.00, 261.63],
          [130.81, 164.81, 196.00, 246.94]
        ];
        if (beat === 0) {
          chords[bar].forEach((f, idx) => this._playTone(f, 1.9, 'triangle', 0.21, idx % 2 ? 5 : -5));
          this._playTone(chords[bar][0] * 0.5, 1.6, 'sine', 0.32);
        }
        if (beat === 3 || beat === 6) {
          this._playTone(chords[bar][beat === 3 ? 2 : 3] * 2, 0.75, 'sine', 0.15);
        }
        if (beat % 2 === 0) this._playPerc(true, 0.08);
      } else if (style === 'chill') {
        // Progresión Indie Nocturna: Am7 -> Fmaj7 -> Cmaj7 -> G6
        const chords = [
          [220.00, 261.63, 329.63, 392.00],
          [174.61, 220.00, 261.63, 329.63],
          [130.81, 164.81, 196.00, 246.94],
          [196.00, 246.94, 293.66, 329.63]
        ];
        const ch = chords[bar];
        const arpNote = ch[beat % ch.length] * (beat >= 4 ? 2 : 1);
        this._playTone(arpNote, 0.52, 'triangle', 0.20);
        if (beat === 0) {
          ch.forEach(f => this._playTone(f, 1.6, 'sine', 0.13));
          this._playTone(ch[0] * 0.5, 1.5, 'sine', 0.32);
        }
        if (beat === 2 || beat === 6) this._playPerc(true, 0.11);
      } else if (style === 'tropical') {
        // Ritmo alegre de víspera de Velitas (Cumbia / Sabrosura)
        const roots = [146.83, 146.83, 110.00, 110.00];
        const fifths = [220.00, 220.00, 164.81, 164.81];
        const r = roots[bar];
        const f = fifths[bar];
        if (beat === 0 || beat === 4) this._playTone(r, 0.30, 'triangle', 0.34);
        if (beat === 2 || beat === 6) this._playTone(f, 0.26, 'triangle', 0.28);
        if (beat === 1 || beat === 3 || beat === 5 || beat === 7) this._playPerc(true, 0.14);
        if (beat === 0 || beat === 4) this._playPerc(false, 0.24);
        if (beat === 3 || beat === 7) this._playTone(r * 2.5, 0.36, 'sawtooth', 0.15);
      } else {
        // Estilo Infinito / Cósmico (Bm9 -> Gmaj7 -> Em9 -> F#m7)
        const pads = [
          [246.94, 293.66, 369.99, 493.88],
          [196.00, 246.94, 293.66, 369.99],
          [164.81, 196.00, 246.94, 369.99],
          [185.00, 220.00, 277.18, 329.63]
        ];
        const p = pads[bar];
        if (beat === 0) {
          p.forEach(freq => this._playTone(freq, 2.0, 'triangle', 0.18));
          this._playTone(p[0] * 0.5, 1.9, 'sine', 0.34);
        }
        if (beat % 2 === 1) {
          this._playTone(p[beat % 4] * 2, 0.60, 'sine', 0.16);
        }
      }
    }

    stopBed(immediate = false) {
      this.isRunning = false;
      this.isDucked = false;
      if (this.stepTimer) {
        clearInterval(this.stepTimer);
        this.stepTimer = null;
      }
      if (this.ctx && this.bedGain) {
        const now = this.ctx.currentTime;
        this.bedGain.gain.cancelScheduledValues(now);
        if (immediate) {
          this.bedGain.gain.setValueAtTime(0.0001, now);
        } else {
          this.bedGain.gain.setTargetAtTime(0.0001, now, 0.12);
        }
      }
    }
  }

  // ================= RENDERIZADOR DE CABINA FM EN CANVAS (HiDPI) =================
  class RadioBannerRenderer {
    constructor(canvas, engine) {
      this.canvas = typeof canvas === 'string' ? document.getElementById(canvas) : canvas;
      this.engine = engine;
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.analyser = null;
      this.freqData = null;
      this.glitchUntil = 0;
      this.vinylAngle = 0;
      this.rafId = null;
      this.onTogglePlay = null;
      this.onSelectBlock = null;

      if (this.canvas && this.ctx) {
        this._setupHiDPI();
        this._bindPointer();
        this._startLoop();
      }
    }

    _setupHiDPI() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = 680;
      this.h = 235;
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.dpr = dpr;
    }

    attachAnalyser(analyser) {
      if (!analyser) return;
      this.analyser = analyser;
      this.freqData = new Uint8Array(analyser.frequencyBinCount);
    }

    triggerStaticGlitch(ms = 260) {
      this.glitchUntil = performance.now() + ms;
    }

    _bindPointer() {
      this.canvas.addEventListener('pointerdown', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * this.w;
        const y = ((e.clientY - rect.top) / rect.height) * this.h;

        // Zona inferior: 9 bloques clicables
        if (y >= 178 && y <= 226 && x >= 18 && x <= this.w - 18) {
          const slotW = (this.w - 36) / 9;
          const idx = Math.max(0, Math.min(8, Math.floor((x - 18) / slotW)));
          if (typeof this.onSelectBlock === 'function') {
            this.onSelectBlock(idx);
          } else {
            this.engine.jumpToBlock(idx);
          }
          return;
        }

        // Pill superior de nivel de cortina (x entre 380 y 515, y entre 14 y 42)
        if (y >= 14 && y <= 42 && x >= 380 && x <= 515) {
          this.engine.toggleBedBoost();
          return;
        }

        // Zona derecha: vinilo para Play/Pause
        if (x >= this.w - 175) {
          if (typeof this.onTogglePlay === 'function') {
            this.onTogglePlay();
          } else {
            this.engine.togglePlay();
          }
        }
      });
    }

    _startLoop() {
      let last = performance.now();
      const tick = (now) => {
        this.rafId = requestAnimationFrame(tick);
        const dt = Math.min((now - last) * 0.001, 0.05);
        last = now;
        this._render(now, dt);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _render(now, dt) {
      const ctx = this.ctx;
      const st = this.engine.getCurrentStation();
      const blkIdx = this.engine.currentBlockIndex;
      const blk = st.blocks[blkIdx] || st.blocks[0];
      const playing = this.engine.isPlaying;
      const progress = this.engine.getBlockProgress();

      if (playing) this.vinylAngle += dt * 2.5;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Fondo cabina nocturna
      const bg = ctx.createLinearGradient(0, 0, this.w, this.h);
      bg.addColorStop(0, '#06091a');
      bg.addColorStop(0.55, '#121032');
      bg.addColorStop(1, '#1e0c2d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, this.w, this.h);

      // Halo de color de la emisora
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = st.glow;
      ctx.beginPath();
      ctx.arc(140, 82, 135, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Indicador EN VIVO / STANDBY
      ctx.fillStyle = playing ? 'rgba(244, 63, 94, 0.24)' : 'rgba(148, 163, 184, 0.16)';
      ctx.beginPath();
      ctx.roundRect(22, 16, 132, 24, 12);
      ctx.fill();

      ctx.fillStyle = playing ? '#fb7185' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(36, 28, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '700 10.5px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(playing ? 'EN VIVO • ON AIR' : 'CABINA LISTA', 47, 32);

      // Pill interactivo de nivel de cortina
      const isExtra = this.engine.synth && this.engine.synth.bedBoost > 1.1;
      ctx.fillStyle = isExtra ? 'rgba(251, 191, 36, 0.24)' : 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.roundRect(382, 16, 130, 24, 12);
      ctx.fill();

      ctx.fillStyle = isExtra ? '#fde68a' : '#7dd3fc';
      ctx.font = '700 10px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isExtra ? '🎚️ CORTINA: EXTRA' : '🎚️ CORTINA: ALTA', 447, 32);
      ctx.textAlign = 'left';

      // Frecuencia y Nombre
      ctx.fillStyle = st.accent;
      ctx.font = '800 29px Cinzel, serif';
      ctx.fillText(`${st.freq} • ${st.name}`, 22, 72);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 12px Plus Jakarta Sans, sans-serif';
      ctx.fillText(st.tagline, 22, 93);

      // Etiqueta de bloque y cortina
      const badgeText = blk.type === 'intermedio'
        ? '🎙️ LOCUCIÓN PEDRODJ + CORTINA FM'
        : (this.engine.isUsingSyntheticSong ? '🎹 CORTINA MUSICAL EN VIVO' : '🎵 EN REPRODUCCIÓN');
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 10.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText(`${badgeText}  (${blkIdx + 1}/9)`, 22, 121);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 14px Plus Jakarta Sans, sans-serif';
      ctx.fillText(blk.title, 22, 142);

      // Barra de progreso del bloque actual
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.roundRect(22, 154, 290, 5, 3);
      ctx.fill();

      ctx.fillStyle = st.accent;
      ctx.beginPath();
      ctx.roundRect(22, 154, Math.max(4, 290 * progress), 5, 3);
      ctx.fill();

      // Espectro de barras central
      if (this.analyser && playing) {
        this.analyser.getByteFrequencyData(this.freqData);
      }
      const bars = 24;
      for (let i = 0; i < bars; i++) {
        let amp = 0.10;
        if (playing) {
          if (this.freqData && this.freqData[i] > 2) {
            amp = Math.max(0.14, this.freqData[i] / 255);
          } else {
            amp = 0.20 + 0.65 * Math.abs(Math.sin(now * 0.0065 + i * 0.52) * Math.cos(now * 0.0038 - i * 0.28));
          }
        }
        const bh = 8 + amp * 46;
        const bx = 335 + i * 7;
        const by = 156 - bh;
        ctx.fillStyle = i % 2 === 0 ? st.accent : '#fde68a';
        ctx.beginPath();
        ctx.roundRect(bx, by, 4.5, bh, 2);
        ctx.fill();
      }

      // Vinilo giratorio derecha
      const vx = 592;
      const vy = 90;
      ctx.save();
      ctx.translate(vx, vy);
      ctx.rotate(this.vinylAngle);

      ctx.fillStyle = '#090b16';
      ctx.beginPath();
      ctx.arc(0, 0, 54, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      ctx.lineWidth = 1.2;
      [42, 32, 23].forEach(r => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.fillStyle = st.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#070a1c';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Aguja / brazo del tocadiscos
      ctx.save();
      ctx.translate(646, 36);
      ctx.rotate(playing ? 0.34 : 0.06);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-22, 46);
      ctx.stroke();
      ctx.fillStyle = st.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Barra inferior de 9 bloques interactivos
      const trackX = 22;
      const trackW = this.w - 44;
      const gap = 5;
      const cellW = (trackW - gap * 8) / 9;

      for (let b = 0; b < 9; b++) {
        const item = st.blocks[b];
        const x = trackX + b * (cellW + gap);
        const isCurrent = b === blkIdx;

        ctx.fillStyle = isCurrent
          ? st.accent
          : (item.type === 'intermedio' ? 'rgba(251, 191, 36, 0.24)' : 'rgba(148, 163, 184, 0.18)');
        ctx.beginPath();
        ctx.roundRect(x, 182, cellW, 36, 8);
        ctx.fill();

        ctx.fillStyle = isCurrent ? '#060918' : '#e2e8f0';
        ctx.font = '700 10px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.type === 'intermedio' ? `🎙️ ${b + 1}` : `🎵 ${b + 1}`, x + cellW / 2, 204);
      }

      // Efecto de estática al cambiar dial
      if (now < this.glitchUntil) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        for (let g = 0; g < 20; g++) {
          ctx.fillRect(Math.random() * this.w, Math.random() * this.h, 40 + Math.random() * 95, 2);
        }
      }

      ctx.restore();
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
    }
  }

  // ================= CONTROLADOR PRINCIPAL DE LA RADIO FM =================
  class LiveRadioEngine {
    constructor(opts = {}) {
      this.basePath = (opts.basePath || '../assets/audio/radio').replace(/\/$/, '');
      this.stations = STATIONS_DATA;
      this.currentStationIndex = opts.defaultStationIndex || 0;
      this.currentBlockIndex = 0;
      this.isPlaying = false;
      this.isUsingSyntheticSong = false;
      this.syntheticSongStart = 0;
      this.syntheticSongDuration = 35000;
      this.syntheticSongTimer = null;
      this.preRollTimer = null;
      this.transitionTimer = null;
      this.triedAltFile = false;

      this.onUpdate = opts.onUpdate || null;
      this.onBlockPreview = opts.onBlockPreview || null;
      this.banner = null;

      this.synth = new RadioSynthBed();
      this.audio = new Audio();
      this.audio.preload = 'auto';

      this._bindMediaSession();

      this.audio.addEventListener('ended', () => {
        const st = this.getCurrentStation();
        const blk = st.blocks[this.currentBlockIndex];
        if (blk && blk.type === 'intermedio' && this.isPlaying) {
          // Sube la cortina musical 1.1s al terminar de hablar PedroDJ antes de pasar a la canción
          this.synth.setDucking(false);
          this._clearTimers();
          this.transitionTimer = setTimeout(() => {
            if (this.isPlaying) this.nextBlock(true);
          }, 1100);
        } else {
          this.nextBlock(true);
        }
      });

      this.audio.addEventListener('error', () => {
        const st = this.getCurrentStation();
        const blk = st.blocks[this.currentBlockIndex];
        if (!blk || !this.isPlaying) return;

        if (blk.altFile && !this.triedAltFile) {
          this.triedAltFile = true;
          this.audio.src = `${this.basePath}/${blk.altFile}`;
          this.audio.load();
          this.audio.play().catch(() => {});
          return;
        }

        if (blk.type === 'cancion') {
          this._startSyntheticSongBlock(st);
        } else {
          this._clearTimers();
          this.transitionTimer = setTimeout(() => {
            if (this.isPlaying) this.nextBlock(true);
          }, 900);
        }
      });
    }

    static create(opts) {
      return new LiveRadioEngine(opts);
    }

    _bindMediaSession() {
      if (!('mediaSession' in navigator)) return;
      try {
        navigator.mediaSession.setActionHandler('play', () => this.play());
        navigator.mediaSession.setActionHandler('pause', () => this.pause());
        navigator.mediaSession.setActionHandler('previoustrack', () => this.prevBlock(true));
        navigator.mediaSession.setActionHandler('nexttrack', () => this.nextBlock(true));
      } catch (e) {}
    }

    _updateMediaSessionMetadata() {
      if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
      const st = this.getCurrentStation();
      const blk = st.blocks[this.currentBlockIndex];
      if (!blk) return;
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: blk.title,
          artist: 'PedroDJ • En Vivo',
          album: `${st.freq} • ${st.name}`
        });
      } catch (e) {}
    }

    getCurrentStation() {
      return this.stations[this.currentStationIndex] || this.stations[0];
    }

    attachBanner(canvasOrId) {
      this.banner = new RadioBannerRenderer(canvasOrId, this);
      if (this.synth.analyser) {
        this.banner.attachAnalyser(this.synth.analyser);
      }
      return this.banner;
    }

    toggleBedBoost() {
      return this.synth.toggleBedBoost();
    }

    getBlockProgress() {
      if (!this.isPlaying) return 0;
      if (this.isUsingSyntheticSong) {
        return Math.min(1, (performance.now() - this.syntheticSongStart) / this.syntheticSongDuration);
      }
      if (this.audio.duration && Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
        return Math.min(1, this.audio.currentTime / this.audio.duration);
      }
      return 0;
    }

    _clearTimers() {
      this.isUsingSyntheticSong = false;
      if (this.syntheticSongTimer) {
        clearTimeout(this.syntheticSongTimer);
        this.syntheticSongTimer = null;
      }
      if (this.preRollTimer) {
        clearTimeout(this.preRollTimer);
        this.preRollTimer = null;
      }
      if (this.transitionTimer) {
        clearTimeout(this.transitionTimer);
        this.transitionTimer = null;
      }
    }

    _startSyntheticSongBlock(station) {
      this._clearTimers();
      this.isUsingSyntheticSong = true;
      this.syntheticSongStart = performance.now();
      this.synth.startBed(station, false);
      this._notify();

      this.syntheticSongTimer = setTimeout(() => {
        if (this.isPlaying && this.isUsingSyntheticSong) {
          this.nextBlock(true);
        }
      }, this.syntheticSongDuration);
    }

    _notify() {
      const st = this.getCurrentStation();
      const blk = st.blocks[this.currentBlockIndex];
      this._updateMediaSessionMetadata();
      if (typeof this.onUpdate === 'function') {
        this.onUpdate(st, true, this.isPlaying);
      }
      if (typeof this.onBlockPreview === 'function' && blk) {
        this.onBlockPreview(st, blk, this.currentBlockIndex);
      }
    }

    _loadCurrentBlock(autoPlay) {
      const st = this.getCurrentStation();
      const blk = st.blocks[this.currentBlockIndex];
      if (!blk) return;

      this._clearTimers();
      this.triedAltFile = false;
      this.audio.pause();
      this.audio.src = `${this.basePath}/${blk.file}`;
      this.audio.load();

      if (autoPlay) {
        this.synth.init();
        this.synth.connectMediaElement(this.audio);
        if (this.banner && this.synth.analyser) {
          this.banner.attachAnalyser(this.synth.analyser);
        }

        if (blk.type === 'intermedio') {
          // 1. Arranca la cortina musical con fuerza durante 650ms de entrada antes de soltar la voz
          this.isPlaying = true;
          this.synth.startBed(st, false);
          this._notify();

          this.preRollTimer = setTimeout(() => {
            if (!this.isPlaying) return;
            this.synth.setDucking(true);
            this.audio.play().catch(() => {
              this.isPlaying = false;
              this.synth.stopBed(true);
              this._notify();
            });
          }, 650);
        } else {
          this.synth.stopBed(false);
          this.audio.play().then(() => {
            this.isPlaying = true;
            this._notify();
          }).catch(() => {
            this.isPlaying = true;
            this._startSyntheticSongBlock(st);
          });
        }
      } else {
        this._notify();
      }
    }

    tuneStation(stationIdx, autoPlay = true) {
      const safe = Math.max(0, Math.min(this.stations.length - 1, stationIdx));
      const changed = safe !== this.currentStationIndex;
      this.currentStationIndex = safe;
      this.currentBlockIndex = 0;

      if (this.banner) this.banner.triggerStaticGlitch(260);
      if (autoPlay && changed) {
        this.synth.playStaticAndJingle(this.getCurrentStation());
      }
      this._loadCurrentBlock(autoPlay);
    }

    jumpToBlock(blockIdx) {
      const safe = Math.max(0, Math.min(8, blockIdx));
      this.currentBlockIndex = safe;
      this._loadCurrentBlock(true);
    }

    nextBlock(autoPlay = true) {
      this.currentBlockIndex = (this.currentBlockIndex + 1) % 9;
      this._loadCurrentBlock(autoPlay);
    }

    prevBlock(autoPlay = true) {
      this.currentBlockIndex = (this.currentBlockIndex + 8) % 9;
      this._loadCurrentBlock(autoPlay);
    }

    play() {
      if (!this.audio.src) {
        this._loadCurrentBlock(true);
        return;
      }
      this.synth.init();
      const st = this.getCurrentStation();
      const blk = st.blocks[this.currentBlockIndex];

      if (this.isUsingSyntheticSong) {
        this._startSyntheticSongBlock(st);
        return;
      }

      if (blk && blk.type === 'intermedio') {
        this.synth.startBed(st, true);
      }

      this.audio.play().then(() => {
        this.isPlaying = true;
        this._notify();
      }).catch(() => {
        this._loadCurrentBlock(true);
      });
    }

    pause() {
      this.audio.pause();
      this._clearTimers();
      this.synth.stopBed(false);
      this.isPlaying = false;
      this._notify();
    }

    togglePlay() {
      if (this.isPlaying) this.pause();
      else this.play();
    }

    destroy() {
      this.pause();
      if (this.banner) this.banner.destroy();
    }
  }

  global.LiveRadioEngine = LiveRadioEngine;
})(window);