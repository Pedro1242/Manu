/* js/radio-engine.js — Motor de Radio FM en Vivo + Cortinas Broadcast & Contador de Silencios */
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

  // Niveles base de cortina en escala perceptual (Voz = 100%)
  const BED_PRESETS = [
    { label: '60%', speakGain: 0.62, silenceMaxGain: 0.94 }, // Por defecto: 60% hablando -> hasta 94% en silencios
    { label: '75%', speakGain: 0.76, silenceMaxGain: 1.00 }, // Extra: 75% hablando -> hasta 100% en silencios
    { label: '45%', speakGain: 0.46, silenceMaxGain: 0.82 }  // Suave: 45% hablando -> hasta 82% en silencios
  ];

  // ================= PROCESADOR DE CABINA FM, CORTINAS & CONTADOR DE SILENCIOS =================
  class RadioSynthBed {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.masterLimiter = null;
      this.bedCompressor = null;
      this.bedGain = null;
      this.voiceCompressor = null;
      this.voiceGain = null;
      this.voiceAnalyser = null;
      this.voiceTimeData = null;
      this.analyser = null;

      this.stepTimer = null;
      this.silenceMonitorTimer = null;
      this.isRunning = false;
      this.isDucked = false;
      this.voiceElementConnected = false;

      // Estado del contador de silencios
      this.silenceMs = 0;
      this.isVoiceActive = false;
      this.currentPerceptualPct = 60;
      this.presetIndex = 0;

      this.step = 0;
      this.currentStyle = 'romance';
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        // Analizador visual principal (espectro del banner)
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.80;

        // Analizador exclusivo para medir actividad de voz y contar silencios
        this.voiceAnalyser = this.ctx.createAnalyser();
        this.voiceAnalyser.fftSize = 256;
        this.voiceAnalyser.smoothingTimeConstant = 0.45;
        this.voiceTimeData = new Uint8Array(this.voiceAnalyser.frequencyBinCount);

        // Compresor dedicado de la cortina (le da pegada y cuerpo sin depender de la voz)
        this.bedCompressor = this.ctx.createDynamicsCompressor();
        this.bedCompressor.threshold.value = -22;
        this.bedCompressor.knee.value = 10;
        this.bedCompressor.ratio.value = 3.5;
        this.bedCompressor.attack.value = 0.008;
        this.bedCompressor.release.value = 0.16;

        // Nivelador suave para la voz del DJ (100% referencia)
        this.voiceCompressor = this.ctx.createDynamicsCompressor();
        this.voiceCompressor.threshold.value = -14;
        this.voiceCompressor.knee.value = 8;
        this.voiceCompressor.ratio.value = 2.5;
        this.voiceCompressor.attack.value = 0.004;
        this.voiceCompressor.release.value = 0.14;

        // Limitador maestro final anti-clipping
        this.masterLimiter = this.ctx.createDynamicsCompressor();
        this.masterLimiter.threshold.value = -2.5;
        this.masterLimiter.knee.value = 3;
        this.masterLimiter.ratio.value = 12;
        this.masterLimiter.attack.value = 0.002;
        this.masterLimiter.release.value = 0.10;

        this.bedGain = this.ctx.createGain();
        this.bedGain.gain.value = 0.0001;

        this.voiceGain = this.ctx.createGain();
        this.voiceGain.gain.value = 1.0;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.98;

        // Enrutamiento separado con sala cálida de cabina FM:
        // Cortina -> bedCompressor -> (seco + reverb cabina) -> bedGain -> analyser -> masterLimiter
        this.bedReverbSend = this.ctx.createGain();
        this.bedReverbSend.gain.value = 0.24;
        this.bedConvolver = this.ctx.createConvolver();
        const revLen = Math.floor(this.ctx.sampleRate * 1.25);
        const revBuf = this.ctx.createBuffer(2, revLen, this.ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const chData = revBuf.getChannelData(ch);
          let lp = 0;
          for (let i = 0; i < revLen; i++) {
            const n = (Math.random() * 2 - 1) * Math.pow(1 - i / revLen, 2.8);
            lp = lp * 0.72 + n * 0.28;
            chData[i] = lp * 0.65;
          }
        }
        this.bedConvolver.buffer = revBuf;

        this.bedCompressor.connect(this.bedGain);
        this.bedCompressor.connect(this.bedReverbSend);
        this.bedReverbSend.connect(this.bedConvolver);
        this.bedConvolver.connect(this.bedGain);
        this.bedGain.connect(this.analyser);

        // Voz -> voiceAnalyser -> voiceCompressor -> voiceGain -> analyser -> masterLimiter
        this.voiceAnalyser.connect(this.voiceCompressor);
        this.voiceCompressor.connect(this.voiceGain);
        this.voiceGain.connect(this.analyser);

        this.analyser.connect(this.masterLimiter);
        this.masterLimiter.connect(this.masterGain);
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
      if (audioEl._webAudioRouted) {
        this.voiceElementConnected = true;
        return;
      }
      try {
        const src = this.ctx.createMediaElementSource(audioEl);
        src.connect(this.voiceAnalyser);
        audioEl._webAudioRouted = true;
        this.voiceElementConnected = true;
      } catch (e) {
        this.voiceElementConnected = false;
      }
    }

    getPreset() {
      return BED_PRESETS[this.presetIndex] || BED_PRESETS[0];
    }

    cycleBedPreset() {
      this.presetIndex = (this.presetIndex + 1) % BED_PRESETS.length;
      if (this.isRunning) {
        const p = this.getPreset();
        const target = this.isDucked ? p.speakGain : p.silenceMaxGain;
        this.currentPerceptualPct = Math.round(target * 100);
        if (this.ctx && this.bedGain) {
          const now = this.ctx.currentTime;
          this.bedGain.gain.cancelScheduledValues(now);
          this.bedGain.gain.setTargetAtTime(target, now, 0.18);
        }
      }
      return this.getPreset();
    }

    getTelemetry() {
      return {
        presetLabel: this.getPreset().label,
        currentPct: this.currentPerceptualPct,
        silenceSec: (this.silenceMs / 1000).toFixed(1),
        isSilenceBoosted: this.isRunning && this.isDucked && this.silenceMs >= 260,
        isVoiceActive: this.isVoiceActive
      };
    }

    _measureVoiceRms() {
      if (!this.voiceAnalyser || !this.voiceTimeData || !this.voiceElementConnected) return 0;
      this.voiceAnalyser.getByteTimeDomainData(this.voiceTimeData);
      let sumSq = 0;
      for (let i = 0; i < this.voiceTimeData.length; i++) {
        const centered = (this.voiceTimeData[i] - 128) / 128;
        sumSq += centered * centered;
      }
      return Math.sqrt(sumSq / this.voiceTimeData.length);
    }

    _startSilenceMonitor(audioEl) {
      this._stopSilenceMonitor();
      this.silenceMs = 0;
      this.isVoiceActive = true;

      const TICK_MS = 40;
      const GRACE_MS = 260;     // Espera 260ms de silencio antes de subir para evitar bombeo entre sílabas
      const RAMP_SPAN_MS = 850; // Escala gradual durante 850ms adicionales hasta el máximo

      this.silenceMonitorTimer = setInterval(() => {
        if (!this.isRunning || !this.ctx || !this.bedGain) return;
        const p = this.getPreset();
        const now = this.ctx.currentTime;

        // Si estamos en pre-roll o post-roll (isDucked === false), mantener cortina alta
        if (!this.isDucked) {
          this.silenceMs = 0;
          this.isVoiceActive = false;
          this.currentPerceptualPct = Math.round(p.silenceMaxGain * 100);
          return;
        }

        // Si el audio no está enrutado por WebAudio (ej. file://), mantener firme en 60%
        if (!this.voiceElementConnected || !audioEl || audioEl.paused) {
          this.currentPerceptualPct = Math.round(p.speakGain * 100);
          return;
        }

        const rms = this._measureVoiceRms();
        const speakingNow = rms > 0.017;

        if (speakingNow) {
          // El DJ está hablando: reinicia el contador de silencios y baja suavemente al 60%
          this.silenceMs = 0;
          this.isVoiceActive = true;
          this.currentPerceptualPct = Math.round(p.speakGain * 100);
          this.bedGain.gain.cancelScheduledValues(now);
          // Constante 0.11s (~250ms de descenso natural, cero cortes bruscos)
          this.bedGain.gain.setTargetAtTime(p.speakGain, now, 0.11);
        } else {
          // El DJ guardó silencio: incrementa contador en ms
          this.silenceMs = Math.min(9900, this.silenceMs + TICK_MS);
          this.isVoiceActive = false;

          if (this.silenceMs >= GRACE_MS) {
            const progress = Math.min(1, (this.silenceMs - GRACE_MS) / RAMP_SPAN_MS);
            // Curva suave ease-out cuadrática para subir de 60% hasta ~94% sin saltos
            const eased = 1 - Math.pow(1 - progress, 2);
            const targetGain = p.speakGain + (p.silenceMaxGain - p.speakGain) * eased;
            this.currentPerceptualPct = Math.round(targetGain * 100);

            this.bedGain.gain.cancelScheduledValues(now);
            this.bedGain.gain.setTargetAtTime(targetGain, now, 0.22);
          }
        }
      }, TICK_MS);
    }

    _stopSilenceMonitor() {
      if (this.silenceMonitorTimer) {
        clearInterval(this.silenceMonitorTimer);
        this.silenceMonitorTimer = null;
      }
      this.silenceMs = 0;
      this.isVoiceActive = false;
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
      noiseGain.gain.setValueAtTime(0.22, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      noise.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(this.masterLimiter);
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
        g.gain.linearRampToValueAtTime(0.24, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

        osc.connect(g);
        g.connect(this.analyser);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }

    setDucking(isVoiceSpeaking) {
      this.isDucked = Boolean(isVoiceSpeaking);
      this.silenceMs = 0;
      if (!this.ctx || !this.bedGain) return;
      const p = this.getPreset();
      const now = this.ctx.currentTime;
      const target = this.isDucked ? p.speakGain : p.silenceMaxGain;
      this.currentPerceptualPct = Math.round(target * 100);
      this.bedGain.gain.cancelScheduledValues(now);
      this.bedGain.gain.setTargetAtTime(target, now, 0.16);
    }

    startBed(station, isVoiceSpeaking = true, audioEl = null) {
      if (!this.init()) return;
      this.stopBed(true);

      this.currentStyle = (station && station.bedStyle) || 'romance';
      this.isDucked = Boolean(isVoiceSpeaking);
      const p = this.getPreset();
      const bpm = (station && station.bpm) || 82;
      const stepMs = Math.round((60 / bpm / 2) * 1000);
      this.step = 0;
      this.isRunning = true;

      const now = this.ctx.currentTime;
      const target = this.isDucked ? p.speakGain : p.silenceMaxGain;
      this.currentPerceptualPct = Math.round(target * 100);
      this.bedGain.gain.cancelScheduledValues(now);
      this.bedGain.gain.setValueAtTime(0.01, now);
      this.bedGain.gain.linearRampToValueAtTime(target, now + 0.28);

      const tick = () => {
        if (!this.isRunning) return;
        this._triggerStep(this.step, this.currentStyle);
        this.step = (this.step + 1) % 32;
      };

      tick();
      this.stepTimer = setInterval(tick, stepMs);
      this._startSilenceMonitor(audioEl);
    }

    _playTone(freq, duration, type, vol, detune = 0) {
      if (!this.ctx || !this.bedCompressor) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      // Suaviza ondas crudas para sonar a teclado Rhodes/pad cálido de cabina FM
      const warmType = type === 'sawtooth' ? 'triangle' : type;
      osc.type = warmType;
      osc.frequency.setValueAtTime(freq, now);
      if (detune) osc.detune.setValueAtTime(detune, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(warmType === 'triangle' ? 1450 : 1950, now);
      filter.frequency.exponentialRampToValueAtTime(680, now + Math.max(0.25, duration));
      filter.Q.value = 0.7;

      const softVol = vol * 0.76;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(softVol, now + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.bedCompressor);

      osc.start(now);
      osc.stop(now + duration + 0.04);
    }

    _playPerc(high = true, vol = 0.22) {
      if (!this.ctx || !this.bedCompressor) return;
      const now = this.ctx.currentTime;
      const dur = high ? 0.048 : 0.11;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI) * Math.exp(-i / (len * 0.45));
        const white = Math.random() * 2 - 1;
        prev = prev * 0.55 + white * 0.45;
        data[i] = prev * env;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = high ? 'bandpass' : 'lowpass';
      filter.frequency.value = high ? 2600 : 210;
      filter.Q.value = high ? 1.4 : 0.8;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * 0.55, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.bedCompressor);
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
          chords[bar].forEach((f, idx) => this._playTone(f, 1.9, 'triangle', 0.36, idx % 2 ? 6 : -6));
          this._playTone(chords[bar][0] * 0.5, 1.6, 'sine', 0.54);
        }
        if (beat === 3 || beat === 6) {
          this._playTone(chords[bar][beat === 3 ? 2 : 3] * 2, 0.80, 'triangle', 0.28);
        }
        if (beat % 2 === 0) this._playPerc(true, 0.18);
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
        this._playTone(arpNote, 0.54, 'triangle', 0.36);
        if (beat === 0) {
          ch.forEach(f => this._playTone(f, 1.6, 'sine', 0.24));
          this._playTone(ch[0] * 0.5, 1.5, 'sine', 0.54);
        }
        if (beat === 2 || beat === 6) this._playPerc(true, 0.24);
      } else if (style === 'tropical') {
        // Ritmo alegre de víspera de Velitas (Cumbia / Sabrosura)
        const roots = [146.83, 146.83, 110.00, 110.00];
        const fifths = [220.00, 220.00, 164.81, 164.81];
        const r = roots[bar];
        const f = fifths[bar];
        if (beat === 0 || beat === 4) this._playTone(r, 0.32, 'triangle', 0.56);
        if (beat === 2 || beat === 6) this._playTone(f, 0.28, 'triangle', 0.46);
        if (beat === 1 || beat === 3 || beat === 5 || beat === 7) this._playPerc(true, 0.28);
        if (beat === 0 || beat === 4) this._playPerc(false, 0.44);
        if (beat === 3 || beat === 7) this._playTone(r * 2.5, 0.38, 'sawtooth', 0.28);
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
          p.forEach(freq => this._playTone(freq, 2.0, 'triangle', 0.32));
          this._playTone(p[0] * 0.5, 1.9, 'sine', 0.56);
        }
        if (beat % 2 === 1) {
          this._playTone(p[beat % 4] * 2, 0.62, 'triangle', 0.30);
        }
      }
    }

    stopBed(immediate = false) {
      this.isRunning = false;
      this.isDucked = false;
      this._stopSilenceMonitor();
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

        // Pill superior de nivel de cortina y contador de silencios
        if (y >= 14 && y <= 42 && x >= 310 && x <= 515) {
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
      const telemetry = this.engine.synth ? this.engine.synth.getTelemetry() : {
        presetLabel: '60%',
        currentPct: 60,
        silenceSec: '0.0',
        isSilenceBoosted: false
      };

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

      // Pill interactivo: Nivel dinámico de cortina + Contador de silencios
      const boosted = telemetry.isSilenceBoosted;
      ctx.fillStyle = boosted ? 'rgba(251, 191, 36, 0.28)' : 'rgba(56, 189, 248, 0.18)';
      ctx.beginPath();
      ctx.roundRect(316, 16, 196, 24, 12);
      ctx.fill();

      ctx.fillStyle = boosted ? '#fde68a' : '#7dd3fc';
      ctx.font = '700 10px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      const pillText = (playing && blk.type === 'intermedio')
        ? `🎚️ CORTINA ${telemetry.currentPct}% • SILENCIO ${telemetry.silenceSec}s`
        : `🎚️ BASE CORTINA: ${telemetry.presetLabel}`;
      ctx.fillText(pillText, 414, 32);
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
        ? `🎙️ LOCUCIÓN PEDRODJ + CORTINA (${telemetry.currentPct}%)`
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
          // Sube la cortina musical suavemente 1.2s al terminar de hablar PedroDJ antes de la canción
          this.synth.setDucking(false);
          this._clearTimers();
          this.transitionTimer = setTimeout(() => {
            if (this.isPlaying) this.nextBlock(true);
          }, 1200);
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
      return this.synth.cycleBedPreset();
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
      this.synth.startBed(station, false, this.audio);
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
          // Arranca la cortina alta (~94%) durante 750ms de entrada antes de soltar la voz al 60%
          this.isPlaying = true;
          this.synth.startBed(st, false, this.audio);
          this._notify();

          this.preRollTimer = setTimeout(() => {
            if (!this.isPlaying) return;
            this.synth.setDucking(true);
            this.audio.play().catch(() => {
              this.isPlaying = false;
              this.synth.stopBed(true);
              this._notify();
            });
          }, 750);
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
        this.synth.startBed(st, true, this.audio);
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