/**
 * LiveRadioEngine v1.0
 * Motor de radio en vivo multi-emisora con programación continua desincronizada
 * (5 intermedios de PedroDJ + 4 canciones por programa) y cortinas musicales automáticas por género.
 */
(function (global) {
  'use strict';

  const STATIONS_CONFIG = [
    {
      id: 'manu-fm',
      freq: '88.9 FM',
      needlePct: 12,
      knobDeg: -55,
      name: 'Manu FM',
      genre: 'perreo',
      slogan: 'La mejor música con perreo intenso',
      presenter: 'PedroDJ',
      // Empieza justo al inicio del programa (Intermedio 1, segundo 0)
      initialOffsetSec: 0,
      blocks: [
        { type: 'intermedio', file: 'intermedio-1.mp3', title: 'Intermedio 1 • Apertura de Manu FM (PedroDJ)', duration: 18 },
        { type: 'cancion',    file: 'cancion-1.mp3',    title: 'Canción 1 • Calentando la Pista', duration: 195 },
        { type: 'intermedio', file: 'intermedio-2.mp3', title: 'Intermedio 2 • Saludo en Cabina (PedroDJ)', duration: 16 },
        { type: 'cancion',    file: 'cancion-2.mp3',    title: 'Canción 2 • Perreo Nocturno', duration: 205 },
        { type: 'intermedio', file: 'intermedio-3.mp3', title: 'Intermedio 3 • El Palo de la Noche (PedroDJ)', duration: 18 },
        { type: 'cancion',    file: 'cancion-3.mp3',    title: 'Canción 3 • Nivel Prohibido', duration: 190 },
        { type: 'intermedio', file: 'intermedio-4.mp3', title: 'Intermedio 4 • Dedicatoria Urbana (PedroDJ)', duration: 16 },
        { type: 'cancion',    file: 'cancion-4.mp3',    title: 'Canción 4 • Cierre de Bloque', duration: 200 },
        { type: 'intermedio', file: 'intermedio-5.mp3', title: 'Intermedio 5 • Despedida Manu FM (PedroDJ)', duration: 18 }
      ]
    },
    {
      id: 'unimusic',
      freq: '95.5 FM',
      needlePct: 38,
      knobDeg: -18,
      name: 'UniMusic',
      genre: 'pop',
      slogan: 'El soundtrack de nuestros mejores días',
      presenter: 'PedroDJ',
      // Empieza finalizando el programa (mitad de la Canción 4, rumbo al Intermedio 5)
      initialOffsetSec: 735,
      blocks: [
        { type: 'intermedio', file: 'intermedio-1.mp3', title: 'Intermedio 1 • Bienvenida UniMusic (PedroDJ)', duration: 18 },
        { type: 'cancion',    file: 'cancion-1.mp3',    title: 'Canción 1 • Camino al Mirador', duration: 200 },
        { type: 'intermedio', file: 'intermedio-2.mp3', title: 'Intermedio 2 • Entre Clases & Risas (PedroDJ)', duration: 16 },
        { type: 'cancion',    file: 'cancion-2.mp3',    title: 'Canción 2 • Vibra Estelar', duration: 195 },
        { type: 'intermedio', file: 'intermedio-3.mp3', title: 'Intermedio 3 • Favorita de PedroDJ', duration: 17 },
        { type: 'cancion',    file: 'cancion-3.mp3',    title: 'Canción 3 • Luces de Ciudad', duration: 205 },
        { type: 'intermedio', file: 'intermedio-4.mp3', title: 'Intermedio 4 • Recta Final (PedroDJ)', duration: 16 },
        { type: 'cancion',    file: 'cancion-4.mp3',    title: 'Canción 4 • Último Tema del Show', duration: 190 },
        { type: 'intermedio', file: 'intermedio-5.mp3', title: 'Intermedio 5 • Cierre de Programa UniMusic', duration: 18 }
      ]
    },
    {
      id: 'sabrosura-fm',
      freq: '101.3 FM',
      needlePct: 64,
      knobDeg: 22,
      name: 'Sabrosura FM',
      genre: 'merengue',
      slogan: 'Puro sentimiento pa\' bailar pegadito',
      presenter: 'PedroDJ',
      // Empieza justo en el segundo 0:45 de la Canción 3 ("Me tienes mal" - Eddy Herrera)
      initialOffsetSec: 493,
      blocks: [
        { type: 'intermedio', file: 'intermedio-1.mp3', title: 'Intermedio 1 • Arranca el Sabor (PedroDJ)', duration: 18 },
        { type: 'cancion',    file: 'cancion-1.mp3',    title: 'Canción 1 • Merengue de Apertura', duration: 210 },
        { type: 'intermedio', file: 'intermedio-2.mp3', title: 'Intermedio 2 • Sabor en Cabina (PedroDJ)', duration: 16 },
        { type: 'cancion',    file: 'cancion-2.mp3',    title: 'Canción 2 • Clásico Tropical', duration: 205 },
        { type: 'intermedio', file: 'intermedio-3.mp3', title: 'Intermedio 3 • Presentando a Eddy Herrera', duration: 18 },
        { type: 'cancion',    file: 'cancion-3.mp3',    title: 'Canción 3 • Me Tienes Mal — Eddy Herrera', duration: 225 },
        { type: 'intermedio', file: 'intermedio-4.mp3', title: 'Intermedio 4 • Pa\' Bailar Pegadito (PedroDJ)', duration: 16 },
        { type: 'cancion',    file: 'cancion-4.mp3',    title: 'Canción 4 • Remate Sabroso', duration: 200 },
        { type: 'intermedio', file: 'intermedio-5.mp3', title: 'Intermedio 5 • Despedida Sabrosura FM', duration: 18 }
      ]
    },
    {
      id: 'infinito-fm',
      freq: '104.5 FM',
      needlePct: 88,
      knobDeg: 58,
      name: 'Infinito FM',
      genre: 'romantic',
      slogan: 'Donde cada canción tiene tu nombre',
      presenter: 'PedroDJ',
      // Empieza cerrando el Intermedio 2, justo antes de entrar a la Canción 2
      initialOffsetSec: 222,
      blocks: [
        { type: 'intermedio', file: 'intermedio-1.mp3', title: 'Intermedio 1 • Noche de Dedicatorias (PedroDJ)', duration: 18 },
        { type: 'cancion',    file: 'cancion-1.mp3',    title: 'Canción 1 • Bajo las Estrellas', duration: 210 },
        { type: 'intermedio', file: 'intermedio-2.mp3', title: 'Intermedio 2 • Pensando en Ti (PedroDJ)', duration: 18 },
        { type: 'cancion',    file: 'cancion-2.mp3',    title: 'Canción 2 • Nuestro Infinito ∞', duration: 215 },
        { type: 'intermedio', file: 'intermedio-3.mp3', title: 'Intermedio 3 • Corazón de la Noche (PedroDJ)', duration: 18 },
        { type: 'cancion',    file: 'cancion-3.mp3',    title: 'Canción 3 • Cerca de Ti', duration: 205 },
        { type: 'intermedio', file: 'intermedio-4.mp3', title: 'Intermedio 4 • Última Dedicatoria (PedroDJ)', duration: 16 },
        { type: 'cancion',    file: 'cancion-4.mp3',    title: 'Canción 4 • Promesa de Diciembre', duration: 210 },
        { type: 'intermedio', file: 'intermedio-5.mp3', title: 'Intermedio 5 • Cierre Infinito FM (PedroDJ)', duration: 18 }
      ]
    }
  ];

  // =========================================================================
  // GENERADOR DE CORTINAS MUSICALES DE FONDO POR GÉNERO (Web Audio API)
  // =========================================================================
  class GenreMusicBedSynth {
    constructor() {
      this.ctx = null;
      this.timer = null;
      this.activeGenre = null;
      this.step = 0;
      this.masterGain = null;
    }

    _ensureCtx() {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          this.ctx = new Ctx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.16; // Volumen suave tipo cortina bajo la voz
          this.masterGain.connect(this.ctx.destination);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }

    playStaticBurst() {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const len = Math.floor(ctx.sampleRate * 0.15);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.18;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1750;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start();
    }

    startBed(genre, isFallbackOnly = false) {
      const ctx = this._ensureCtx();
      if (!ctx) return;

      // Si no hay MP3 cargado aún, subimos ligeramente la cortina para que se oiga clara
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(isFallbackOnly ? 0.28 : 0.15, ctx.currentTime, 0.15);
      }

      if (this.activeGenre === genre && this.timer) return;
      this.stopBed();
      this.activeGenre = genre;
      this.step = 0;

      const tempoMs = genre === 'merengue' ? 190 : (genre === 'perreo' ? 310 : 380);
      this.timer = setInterval(() => {
        this._triggerBeatStep(genre, this.step++);
      }, tempoMs);
    }

    stopBed() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.activeGenre = null;
    }

    _triggerBeatStep(genre, step) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;

      if (genre === 'perreo') {
        // Patrón Dembow filtrado (Bombo en 0, 2 y caja sincopada en 1.5, 3.5)
        const s = step % 4;
        if (s === 0 || s === 2) {
          this._playKick(now, 115, 42, 0.24);
        }
        if (s === 1 || s === 3) {
          this._playSnare(now + 0.08, 0.12);
        }
      } else if (genre === 'merengue') {
        // Pulso alegre de tambora y bajo tropical
        const s = step % 4;
        const notes = [146.83, 220.0, 174.61, 220.0];
        this._playNote(now, notes[s], 'triangle', 0.14, 0.18);
        if (s % 2 === 0) this._playKick(now, 130, 55, 0.16);
      } else if (genre === 'pop') {
        // Acordes lo-fi suaves
        const chords = [261.63, 329.63, 392.0, 493.88];
        if (step % 2 === 0) {
          this._playNote(now, chords[(step / 2) % chords.length], 'sine', 0.45, 0.18);
        }
      } else {
        // Romántica: arpegio cálido
        const arp = [220.0, 277.18, 329.63, 415.30];
        this._playNote(now, arp[step % arp.length], 'sine', 0.55, 0.17);
      }
    }

    _playKick(time, startFreq, endFreq, vol) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, time);
      osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.14);
      g.gain.setValueAtTime(vol, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.17);
    }

    _playSnare(time, vol) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, time);
      osc.frequency.exponentialRampToValueAtTime(95, time + 0.09);
      g.gain.setValueAtTime(vol, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.11);
    }

    _playNote(time, freq, type, dur, vol) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }
  }

  // =========================================================================
  // 3. MOTOR DE RADIO EN VIVO DESINCRONIZADA
  // =========================================================================
  class LiveRadioController {
    constructor(options = {}) {
      this.basePath = options.basePath || '../assets/audio/radio';
      this.stations = STATIONS_CONFIG;
      this.bootTimestamp = performance.now();
      this.currentIndex = options.defaultStationIndex || 0;
      this.isPlaying = false;
      this.currentLoadedKey = '';
      this.mp3Available = false;

      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
      this.synthBed = new GenreMusicBedSynth();
      this.bannerRenderer = null;
      this.onUpdate = options.onUpdate || null;

      this.audioEl.addEventListener('loadedmetadata', () => {
        const st = this.getCurrentStation();
        const live = this.getStationLiveState(st);
        if (this.audioEl.duration && isFinite(this.audioEl.duration)) {
          st.blocks[live.blockIndex].duration = Math.round(this.audioEl.duration);
          if (live.elapsedSec < this.audioEl.duration - 1) {
            this.audioEl.currentTime = live.elapsedSec;
          }
        }
        this.mp3Available = true;
      });

      this.audioEl.addEventListener('error', () => {
        // Si aún no existe el MP3 en disco, mantiene la cortina musical activa sin error
        this.mp3Available = false;
      });

      this._tickInterval = setInterval(() => this._syncTick(), 250);
    }

    attachBanner(canvasOrId) {
      if (global.AnimeArtEngine && global.AnimeArtEngine.mountBanner) {
        this.bannerRenderer = global.AnimeArtEngine.mountBanner(canvasOrId);
        this._syncTick();
      }
    }

    getCurrentStation() {
      return this.stations[this.currentIndex];
    }

    getStationLiveState(station) {
      const elapsedSinceBoot = (performance.now() - this.bootTimestamp) / 1000;
      const totalCycleSec = station.blocks.reduce((acc, b) => acc + b.duration, 0);
      const stationTime = (station.initialOffsetSec + elapsedSinceBoot) % totalCycleSec;

      let cursor = 0;
      for (let i = 0; i < station.blocks.length; i++) {
        const blk = station.blocks[i];
        if (stationTime < cursor + blk.duration) {
          return {
            blockIndex: i,
            block: blk,
            elapsedSec: stationTime - cursor,
            durationSec: blk.duration
          };
        }
        cursor += blk.duration;
      }

      const first = station.blocks[0];
      return { blockIndex: 0, block: first, elapsedSec: 0, durationSec: first.duration };
    }

    tuneStation(index, autoPlay = true) {
      this.currentIndex = (index + this.stations.length) % this.stations.length;
      this.currentLoadedKey = '';
      this.synthBed.playStaticBurst();
      if (autoPlay) {
        this.play();
      } else {
        this._syncTick();
      }
    }

    play() {
      this.isPlaying = true;
      this._syncTick();
    }

    pause() {
      this.isPlaying = false;
      this.audioEl.pause();
      this.synthBed.stopBed();
      this._syncTick();
    }

    togglePlay() {
      if (this.isPlaying) this.pause();
      else this.play();
    }

    _syncTick() {
      const st = this.getCurrentStation();
      const live = this.getStationLiveState(st);
      const blockKey = `${st.id}:${live.blockIndex}`;

      if (this.isPlaying) {
        if (this.currentLoadedKey !== blockKey) {
          this.currentLoadedKey = blockKey;
          this.mp3Available = false;
          this.audioEl.src = `${this.basePath}/${st.id}/${live.block.file}`;
          this.audioEl.volume = 0.95;
          this.audioEl.play().catch(() => {});
        }

        // Activa cortina de fondo automáticamente durante los intermedios de PedroDJ
        if (live.block.type === 'intermedio') {
          this.synthBed.startBed(st.genre, !this.mp3Available);
        } else if (!this.mp3Available) {
          // Si todavía no se ha subido la canción MP3, suena la base musical de muestra
          this.synthBed.startBed(st.genre, true);
        } else {
          this.synthBed.stopBed();
        }
      } else {
        this.synthBed.stopBed();
      }

      if (this.bannerRenderer) {
        this.bannerRenderer.updateState({
          id: st.id,
          freq: st.freq,
          name: st.name,
          genre: st.genre,
          slogan: st.slogan,
          presenter: st.presenter,
          isPlaying: this.isPlaying,
          blockType: live.block.type,
          blockIndex: live.blockIndex,
          totalBlocks: st.blocks.length,
          nowPlayingTitle: live.block.title,
          elapsedSec: live.elapsedSec,
          durationSec: live.durationSec
        });
      }

      if (typeof this.onUpdate === 'function') {
        this.onUpdate(st, live, this.isPlaying);
      }
    }
  }

  global.LiveRadioEngine = {
    stations: STATIONS_CONFIG,
    create(options = {}) {
      return new LiveRadioController(options);
    }
  };
})(window);