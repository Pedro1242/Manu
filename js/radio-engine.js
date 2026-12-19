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
        this.voiceGain.gain.value = 1.28;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 1.08;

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
      this.dialFreq = 88.9;
      this.targetDialFreq = 88.9;
      this.tickerOffset = 0;
      this.rafId = null;
      this.isVisible = true;
      this._bgGrad = null;
      this._clockFmt = null;
      this._cachedClockStr = '';
      this._lastClockCheck = 0;
      try {
        this._clockFmt = new Intl.DateTimeFormat('es-CO', {
          timeZone: 'America/Bogota',
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch {}
      this.onTogglePlay = null;
      this.onSelectBlock = null;
      this.onSelectStation = null;

      if (this.canvas && this.ctx) {
        this._setupHiDPI();
        this._bindPointer();
        this._bindVisibility();
        this.requestWake();
      }
    }

    _setupHiDPI() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = 680;
      this.h = 248;
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.dpr = dpr;
      this._bgGrad = this.ctx.createLinearGradient(0, 0, this.w, this.h);
      this._bgGrad.addColorStop(0, '#050816');
      this._bgGrad.addColorStop(0.5, '#0e1328');
      this._bgGrad.addColorStop(1, '#180d28');
    }

    _bindVisibility() {
      if ('IntersectionObserver' in window) {
        this._io = new IntersectionObserver((entries) => {
          this.isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (this.isVisible && !document.hidden) this.requestWake();
          else this._stopLoop();
        }, { threshold: 0.05 });
        this._io.observe(this.canvas);
      }
      this._onVisChange = () => {
        if (document.hidden) this._stopLoop();
        else if (this.isVisible) this.requestWake();
      };
      document.addEventListener('visibilitychange', this._onVisChange);
    }

    _stopLoop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    requestWake() {
      if (!this.canvas || !this.ctx) return;
      if (document.hidden || !this.isVisible) return;
      if (!this.rafId) this._startLoop();
    }

    attachAnalyser(analyser) {
      if (!analyser) return;
      this.analyser = analyser;
      this.freqData = new Uint8Array(analyser.frequencyBinCount);
    }

    triggerStaticGlitch(ms = 340) {
      this.glitchUntil = performance.now() + ms;
      this.requestWake();
    }

    _bindPointer() {
      this.canvas.addEventListener('pointerdown', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * this.w;
        const y = ((e.clientY - rect.top) / rect.height) * this.h;

        // Escala FM analógica inferior (88.0 - 108.0 MHz): tocar cerca de una emisora la sintoniza en vivo
        if (y >= 178 && y <= 240 && x >= 20 && x <= this.w - 20) {
          const clickedFreq = 88.0 + ((x - 24) / (this.w - 48)) * 20.0;
          let bestIdx = 0;
          let bestDiff = Infinity;
          this.engine.stations.forEach((s, idx) => {
            const sf = parseFloat(s.freq) || 88.9;
            const d = Math.abs(sf - clickedFreq);
            if (d < bestDiff) { bestDiff = d; bestIdx = idx; }
          });
          if (typeof this.onSelectStation === 'function') {
            this.onSelectStation(bestIdx);
          } else {
            this.engine.tuneStation(bestIdx, true);
          }
          return;
        }

        // Pill superior de nivel de cortina
        if (y >= 12 && y <= 40 && x >= 310 && x <= 515) {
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
        this.rafId = null;
        if (document.hidden || !this.isVisible) return;
        const dt = Math.min((now - last) * 0.001, 0.05);
        last = now;
        this._render(now, dt);
        const dialSettled = Math.abs(this.targetDialFreq - this.dialFreq) < 0.02;
        const needsMoreFrames = this.engine.isPlaying || now < this.glitchUntil || !dialSettled;
        if (needsMoreFrames) {
          this.rafId = requestAnimationFrame(tick);
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _render(now, dt) {
      const ctx = this.ctx;
      const st = this.engine.getCurrentStation();
      const blkIdx = this.engine.currentBlockIndex;
      const blk = st.blocks[blkIdx] || st.blocks[0];
      const playing = this.engine.isPlaying;
      const telemetry = this.engine.synth ? this.engine.synth.getTelemetry() : {
        presetLabel: '60%',
        currentPct: 60,
        silenceSec: '0.0',
        isSilenceBoosted: false
      };

      const targetF = parseFloat(st.freq) || 88.9;
      this.targetDialFreq = targetF;
      this.dialFreq += (this.targetDialFreq - this.dialFreq) * Math.min(1, dt * 11);

      if (playing) {
        this.vinylAngle += dt * 2.4;
        this.tickerOffset = (this.tickerOffset + dt * 34) % 900;
      }

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Chasis consola FM nocturna de carro (gradiente cacheado)
      ctx.fillStyle = this._bgGrad || '#0e1328';
      ctx.fillRect(0, 0, this.w, this.h);

      // Halo atmosférico de la emisora sintonizada
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = st.glow;
      ctx.beginPath();
      ctx.arc(150, 86, 148, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // 1. Indicador ON AIR pulsante + Hora en vivo Colombia
      const pulse = playing ? 0.55 + 0.45 * Math.sin(now * 0.006) : 0.4;
      ctx.fillStyle = playing ? 'rgba(244, 63, 94, 0.22)' : 'rgba(148, 163, 184, 0.14)';
      ctx.beginPath();
      ctx.roundRect(22, 14, 152, 24, 12);
      ctx.fill();

      ctx.fillStyle = playing ? `rgba(251, 113, 133, ${pulse})` : '#94a3b8';
      ctx.beginPath();
      ctx.arc(36, 26, 4.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = playing ? '#fecdd3' : '#94a3b8';
      ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(playing ? 'EN VIVO • FM STEREO' : 'RADIO EN ESPERA', 47, 30);

      // Hora real de transmisión (Colombia, cacheada cada 10s para evitar instanciar Intl 60x/s)
      if (!this._cachedClockStr || now - this._lastClockCheck > 10000) {
        this._lastClockCheck = now;
        try {
          this._cachedClockStr = this._clockFmt ? this._clockFmt.format(new Date()) : '';
        } catch {
          this._cachedClockStr = '';
        }
      }
      const liveClock = this._cachedClockStr;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 10px Plus Jakarta Sans, sans-serif';
      ctx.fillText(liveClock, 186, 30);

      const isTuningGlitch = now < this.glitchUntil;
      for (let sb = 0; sb < 5; sb++) {
        const sbh = 5 + sb * 2.6;
        const activeBar = playing && (!isTuningGlitch || sb < 2);
        ctx.fillStyle = activeBar ? st.accent : 'rgba(148,163,184,0.25)';
        ctx.fillRect(244 + sb * 6, 31 - sbh, 3.8, sbh);
      }
      ctx.fillStyle = playing ? '#86efac' : '#64748b';
      ctx.font = '800 9px Plus Jakarta Sans, sans-serif';
      ctx.fillText('HD', 278, 30);

      // Pill interactivo de cabina
      const boosted = telemetry.isSilenceBoosted;
      ctx.fillStyle = boosted ? 'rgba(251, 191, 36, 0.26)' : 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.roundRect(316, 14, 196, 24, 12);
      ctx.fill();

      ctx.fillStyle = boosted ? '#fde68a' : '#7dd3fc';
      ctx.font = '700 9.8px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      const pillText = (playing && blk.type === 'intermedio')
        ? `🎚️ CORTINA ${telemetry.currentPct}% • MIC ACTIVO`
        : `🎚️ CABINA FM: ${telemetry.presetLabel}`;
      ctx.fillText(pillText, 414, 30);
      ctx.textAlign = 'left';

      // Frecuencia grande estilo estéreo digital + Nombre
      ctx.fillStyle = st.accent;
      ctx.font = '800 31px Cinzel, serif';
      ctx.fillText(`${this.dialFreq.toFixed(1)} FM`, 22, 74);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 18px Cinzel, serif';
      ctx.fillText(`•  ${st.name}`, 172, 72);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 11.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText(st.tagline, 22, 95);

      // Estado de emisión en vivo (sin numeración "Bloque 1/9" de playlist)
      const badgeText = !playing
        ? '📻 TOCA ENCENDER O MUEVE EL DIAL PARA SINTONIZAR'
        : blk.type === 'intermedio'
          ? '🎙️ AL AIRE AHORA: PEDRODJ EN CABINA'
          : (this.engine.isUsingSyntheticSong ? '🎹 SEÑAL MUSICAL EN VIVO' : '🎵 SONANDO EN VIVO AHORA');
      ctx.fillStyle = '#fde68a';
      ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
      ctx.fillText(badgeText, 22, 121);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 14px Plus Jakarta Sans, sans-serif';
      ctx.fillText(playing ? blk.title : `Señal lista en ${st.freq} (${st.name})`, 22, 141);

      // Ticker RDS deslizante estilo radio real de automóvil
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(22, 150, 292, 18, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fill();
      ctx.clip();
      const rdsMsg = `  ✦ RDS EN VIVO: ${st.freq} ${st.name.toUpperCase()}  •  ${blk.title}  •  TRANSMISIÓN CONTINUA DESDE EL MIRADOR CON PEDRODJ  ✦  `;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 9.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText(rdsMsg + rdsMsg, 26 - this.tickerOffset, 162);
      ctx.restore();

      // Espectro de barras en vivo central
      if (this.analyser && playing) {
        this.analyser.getByteFrequencyData(this.freqData);
      }
      const bars = 24;
      for (let i = 0; i < bars; i++) {
        let amp = 0.08;
        if (playing) {
          if (this.freqData && this.freqData[i] > 2) {
            amp = Math.max(0.14, this.freqData[i] / 255);
          } else {
            amp = 0.18 + 0.66 * Math.abs(Math.sin(now * 0.0068 + i * 0.54) * Math.cos(now * 0.0041 - i * 0.29));
          }
        }
        const bh = 7 + amp * 48;
        const bx = 335 + i * 7;
        const by = 166 - bh;
        ctx.fillStyle = i % 2 === 0 ? st.accent : '#fde68a';
        ctx.beginPath();
        ctx.roundRect(bx, by, 4.5, bh, 2);
        ctx.fill();
      }

      // Vinilo giratorio derecha (Play / Pause)
      const vx = 592;
      const vy = 94;
      ctx.save();
      ctx.translate(vx, vy);
      ctx.rotate(this.vinylAngle);

      ctx.fillStyle = '#090b16';
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.2;
      [40, 30, 22].forEach(r => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.fillStyle = st.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#070a1c';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Aguja del tocadiscos
      ctx.save();
      ctx.translate(644, 40);
      ctx.rotate(playing ? 0.34 : 0.06);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-22, 44);
      ctx.stroke();
      ctx.fillStyle = st.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ===== ESCALA ANALÓGICA FM ILUMINADA (88.0 - 108.0 MHz) =====
      const dialX = 24;
      const dialW = this.w - 48;
      const dialY = 184;
      const dialH = 48;

      ctx.fillStyle = 'rgba(4, 7, 18, 0.86)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(dialX, dialY, dialW, dialH, 12);
      ctx.fill();
      ctx.stroke();

      // Rayitas de frecuencia cada 0.5 MHz
      for (let f = 88; f <= 108; f += 0.5) {
        const ratio = (f - 88) / 20;
        const tx = dialX + 14 + ratio * (dialW - 28);
        const isMajor = Math.abs(f % 2) < 0.01;
        ctx.strokeStyle = isMajor ? 'rgba(226, 232, 240, 0.45)' : 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = isMajor ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(tx, dialY + (isMajor ? 10 : 14));
        ctx.lineTo(tx, dialY + 24);
        ctx.stroke();
        if (isMajor && f % 4 === 0) {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '700 9px Plus Jakarta Sans, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(f), tx, dialY + 39);
        }
      }

      // Puntos iluminados de las 4 emisoras reales en la banda
      this.engine.stations.forEach((s) => {
        const sf = parseFloat(s.freq) || 88.9;
        const sx = dialX + 14 + ((sf - 88) / 20) * (dialW - 28);
        const isCurrent = s.index === st.index;
        ctx.fillStyle = isCurrent ? s.accent : 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.arc(sx, dialY + 17, isCurrent ? 4.5 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Aguja roja/dorada brillante sintonizando la frecuencia activa
      const needleX = dialX + 14 + ((Math.max(88, Math.min(108, this.dialFreq)) - 88) / 20) * (dialW - 28);
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(needleX, dialY + 4);
      ctx.lineTo(needleX, dialY + dialH - 4);
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(needleX, dialY + 3);
      ctx.lineTo(needleX - 5, dialY - 2);
      ctx.lineTo(needleX + 5, dialY - 2);
      ctx.closePath();
      ctx.fill();

      // Estática visual FM al mover el dial
      if (isTuningGlitch) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        for (let g = 0; g < 24; g++) {
          ctx.fillRect(Math.random() * this.w, Math.random() * this.h, 40 + Math.random() * 110, 1.8);
        }
      }

      ctx.restore();
    }

    destroy() {
      this._stopLoop();
      if (this._io) this._io.disconnect();
      if (this._onVisChange) document.removeEventListener('visibilitychange', this._onVisChange);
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
      this.audio.preload = 'none';
      this._fadeIv = null;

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
      if (this._fadeIv) {
        clearInterval(this._fadeIv);
        this._fadeIv = null;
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
      if (this.banner) this.banner.requestWake();
      if (typeof this.onUpdate === 'function') {
        this.onUpdate(st, true, this.isPlaying);
      }
      if (typeof this.onBlockPreview === 'function' && blk) {
        this.onBlockPreview(st, blk, this.currentBlockIndex);
      }
    }

    // Reloj de emisión continua en vivo: calcula qué bloque y segundo exacto está sonando "al aire" ahora
    _computeLiveBroadcastSlot(stationIdx) {
      const st = this.stations[stationIdx] || this.stations[0];
      // Duraciones virtuales típicas (intermedio ~26s, canción ~195s) + desfase por emisora
      const slotDurations = st.blocks.map((b) => (b.type === 'intermedio' ? 28 : 190));
      const cycleSec = slotDurations.reduce((a, b) => a + b, 0);
      const stationOffset = stationIdx * 237;
      const elapsedInCycle = (Math.floor(Date.now() / 1000) + stationOffset) % cycleSec;

      let acc = 0;
      for (let i = 0; i < slotDurations.length; i++) {
        if (elapsedInCycle < acc + slotDurations[i]) {
          return {
            blockIndex: i,
            offsetSec: elapsedInCycle - acc,
            isIntermedio: st.blocks[i].type === 'intermedio'
          };
        }
        acc += slotDurations[i];
      }
      return { blockIndex: 0, offsetSec: 0, isIntermedio: true };
    }

    _loadCurrentBlock(autoPlay, liveOffsetSec = 0) {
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
          // Arranca la cortina alta (~94%) durante 680ms de entrada antes de soltar la voz de PedroDJ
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
          }, 680);
        } else {
          this.synth.stopBed(false);
          const applyLiveSeekAndFade = () => {
            if (liveOffsetSec > 2 && this.audio.duration && Number.isFinite(this.audio.duration) && this.audio.duration > 18) {
              const safeOffset = Math.min(this.audio.duration - 14, liveOffsetSec % Math.max(15, this.audio.duration - 12));
              try { this.audio.currentTime = Math.max(0, safeOffset); } catch {}
            }
          };

          if (this.audio.readyState >= 1) {
            applyLiveSeekAndFade();
          } else {
            this.audio.addEventListener('loadedmetadata', applyLiveSeekAndFade, { once: true });
          }

          // Fade-in suave de entrada FM (360ms) para sentir sintonización real al aire
          this.audio.volume = 0.25;
          this.audio.play().then(() => {
            this.isPlaying = true;
            if (this._fadeIv) clearInterval(this._fadeIv);
            this._fadeIv = setInterval(() => {
              if (!this.isPlaying || this.audio.paused || this.audio.volume >= 0.96) {
                this.audio.volume = 1.0;
                clearInterval(this._fadeIv);
                this._fadeIv = null;
                return;
              }
              this.audio.volume = Math.min(1.0, this.audio.volume + 0.12);
            }, 45);
            this._notify();
          }).catch(() => {
            this.audio.volume = 1.0;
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

      // Calcula en qué punto EN VIVO va la emisora sintonizada
      const liveSlot = this._computeLiveBroadcastSlot(safe);
      this.currentBlockIndex = liveSlot.blockIndex;

      if (this.banner) this.banner.triggerStaticGlitch(340);
      if (autoPlay && (changed || !this.isPlaying)) {
        this.synth.playStaticAndJingle(this.getCurrentStation());
      }
      // Si cayó en canción, entra justo en el segundo en vivo; si cayó en PedroDJ, arranca el saludo completo
      this._loadCurrentBlock(autoPlay, liveSlot.isIntermedio ? 0 : liveSlot.offsetSec);
    }

    tuneNextPedroDJ() {
      const st = this.getCurrentStation();
      for (let step = 1; step <= st.blocks.length; step++) {
        const idx = (this.currentBlockIndex + step) % st.blocks.length;
        if (st.blocks[idx].type === 'intermedio') {
          this.currentBlockIndex = idx;
          if (this.banner) this.banner.triggerStaticGlitch(180);
          this._loadCurrentBlock(true, 0);
          return;
        }
      }
    }

    seekStation(delta = 1) {
      const next = (this.currentStationIndex + delta + this.stations.length) % this.stations.length;
      this.tuneStation(next, true);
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