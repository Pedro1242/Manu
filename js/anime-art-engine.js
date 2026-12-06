/**
 * AnimeArtEngine v5.2.0
 * Motor de ilustración procedural estilo Anime / Webtoon Lo-Fi:
 * - Rostros anime 3/4 armoniosos con inercia secundaria, cacheo offscreen y tinte ambiental
 * - Siluetas vistas desde atrás e interior de auto ilustrados con volumen, ropa y rim-light
 * - Promesa de meñiques anatómica e infinito vectorial luminoso
 * - Layer baking, sprite atlas offscreen, física independiente de framerate (dt) y parallax 2.5D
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
      haze: 'rgba(56, 189, 248, 0.2)',
      hazeWarm: 'rgba(244, 114, 182, 0.22)',
      ambientTint: 'rgba(56, 189, 248, 0.08)'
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
      ambientTint: 'rgba(251, 113, 133, 0.11)'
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
      ambientTint: 'rgba(251, 191, 36, 0.12)'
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
      ambientTint: 'rgba(245, 158, 11, 0.11)'
    },
    aurora_infinite: {
      skyTop: '#040b1a',
      skyMid: '#0c2340',
      skyBottom: '#1e1b4b',
      accent: '#34d399',
      warm: '#38bdf8',
      rimLeft: '#6ee7b7',
      rimRight: '#a5b4fc',
      haze: 'rgba(52, 211, 153, 0.2)',
      hazeWarm: 'rgba(129, 140, 248, 0.2)',
      ambientTint: 'rgba(52, 211, 153, 0.11)'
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
  // 1. RENDERIZADOR DE ESCENAS ANIME / NOVELA GRÁFICA (v5.2.0)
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

      // 1. Oreja externa proporcionada
      hctx.fillStyle = skinShadow;
      hctx.strokeStyle = lineart;
      hctx.lineWidth = 1.3;
      hctx.beginPath();
      hctx.ellipse(-dir * 29.5, -2.5, 4.4, 7.6, dir * 0.12, 0, Math.PI * 2);
      hctx.fill();
      hctx.stroke();

      // 2. Silueta facial 3/4 armoniosa
      hctx.save();
      hctx.beginPath();
      hctx.moveTo(-dir * 29, -32);
      hctx.bezierCurveTo(-dir * 31, -12, -dir * 27, 7, -dir * 13, 18.5);
      hctx.quadraticCurveTo(-dir * 2, 26.5, dir * 5.5, 26.5);
      hctx.quadraticCurveTo(dir * 13, 26.5, dir * 22.5, 17.5);
      hctx.bezierCurveTo(dir * 30, 8, dir * 31, -12, dir * 28, -32);
      hctx.closePath();

      hctx.fillStyle = skinBase;
      hctx.fill();

      hctx.save();
      hctx.clip();

      // Sombra lateral cel-shaded
      hctx.fillStyle = skinShadow;
      hctx.globalAlpha = 0.62;
      hctx.beginPath();
      hctx.moveTo(-dir * 35, -36);
      hctx.lineTo(-dir * 21, -36);
      hctx.quadraticCurveTo(-dir * 23, 2, -dir * 6, 28);
      hctx.lineTo(-dir * 35, 28);
      hctx.closePath();
      hctx.fill();

      // Sombra proyectada por el flequillo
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

      // Rubor bajo ambos ojos
      if (blush) {
        const bSprite = blushStrong ? this._sprites.blushStrong : this._sprites.blushSoft;
        hctx.drawImage(bSprite, dir * 14.5 - 15, -1.5, 30, 14);
        hctx.drawImage(bSprite, -dir * 11 - 13, -2, 26, 12);
      }

      // Tinte ambiental de la escena para integrar la piel al entorno nocturno
      hctx.fillStyle = ambientTint;
      hctx.fillRect(-38, -38, 76, 70);

      // Rim light sutil en el borde iluminado del rostro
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

      // 3. Corona superior del cabello (estática; las puntas con viento se dibujan encima)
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

      hctx.fillStyle = hairBase;
      hctx.fill();

      hctx.save();
      hctx.clip();

      hctx.fillStyle = hairShadow;
      hctx.beginPath();
      hctx.ellipse(-dir * 21, -34, 24, 34, -dir * 0.18, 0, Math.PI * 2);
      hctx.fill();

      hctx.fillStyle = ambientTint;
      hctx.fillRect(-40, -68, 80, 62);

      // Halo anime suave en la coronilla
      hctx.strokeStyle = isFemale ? 'rgba(244, 114, 182, 0.48)' : 'rgba(255, 255, 255, 0.78)';
      hctx.lineWidth = 2.8;
      hctx.lineCap = 'round';
      hctx.beginPath();
      hctx.arc(dir * 1, -32, 22, Math.PI * 1.2, Math.PI * 1.38);
      hctx.stroke();
      hctx.beginPath();
      hctx.arc(dir * 1, -32, 22, Math.PI * 1.45, Math.PI * 1.64);
      hctx.stroke();

      // Luz de borde en la coronilla
      hctx.globalCompositeOperation = 'screen';
      hctx.strokeStyle = rimColor;
      hctx.lineWidth = 2.1;
      hctx.beginPath();
      hctx.arc(dir * 1, -32, 29, Math.PI * 1.56, Math.PI * 1.94);
      hctx.stroke();
      hctx.restore();

      // Contorno exterior de la coronilla (sin cerrar la línea inferior del flequillo)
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

      if (env !== 'cafe_window') {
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
          this.isVisible = entries[0].isIntersecting;
        }, { threshold: 0.05 });
        this._observer.observe(this.canvas);
      }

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

      this.canvas.addEventListener('pointermove', this._onPointerMove, { passive: true });
      this.canvas.addEventListener('pointerleave', this._onPointerLeave, { passive: true });
    }

    setScene(newConfig = {}, options = {}) {
      const resolved = newConfig.preset
        ? { ...(SCENE_PRESETS[newConfig.preset] || {}), ...newConfig }
        : newConfig;

      const useFade = options.transition !== false;
      if (useFade && this.canvas.width > 0) {
        this._prevFrameCtx.clearRect(0, 0, this._prevFrameCanvas.width, this._prevFrameCanvas.height);
        this._prevFrameCtx.drawImage(this.canvas, 0, 0);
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
      if (this.rafId) return;
      this._lastNow = performance.now();
      const loop = (now) => {
        this.rafId = requestAnimationFrame(loop);
        const dt = Math.min(Math.max((now - this._lastNow) * 0.001, 0), 0.05);
        this._lastNow = now;
        if (!this.isVisible) return;

        const t = (now - this.startTime) * 0.001;
        const lerp = 1 - Math.exp(-5.0 * dt);
        this._pointer.x += (this._targetPointer.x - this._pointer.x) * lerp;
        this._pointer.y += (this._targetPointer.y - this._pointer.y) * lerp;

        this._updateBlink(dt);
        this._updateSaccades(dt);
        this._updateShootingStar(dt);
        this.render(t, dt, now);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this._observer) this._observer.disconnect();
      clearTimeout(this._emoteTimeout);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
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

      this._drawSky(ctx, w, h, pal, t, px * 4, py * 2.5);
      this._drawEnvironment(ctx, w, h, pal, t, px * 8, py * 3);

      if (this.config.fireworks) this._drawFireworks(ctx, w, h, t);
      if (this.config.fairyLights) this._drawFairyLights(ctx, w, t, px * 10);

      this._drawSubject(ctx, w, h, pal, t, px * 12, py * 4);

      this._drawParticles(ctx, w, h, t, dt, px * 16);
      this._drawForeground(ctx, w, h, t, dt, px * 18);
      if (this.config.bokeh) this._drawBokeh(ctx, w, h, t, dt, px * 22);

      if (typeof this.config.customOverlay === 'function') {
        this.config.customOverlay(ctx, w, h, t, pal);
      }

      if (this._transitionAlpha > 0) {
        const elapsed = now - this._transitionStart;
        this._transitionAlpha = Math.max(0, 1 - elapsed / this._transitionDuration);
        if (this._transitionAlpha > 0) {
          ctx.save();
          ctx.globalAlpha = this._transitionAlpha;
          ctx.drawImage(this._prevFrameCanvas, 0, 0, w, h);
          ctx.restore();
        }
      }

      this._drawPostProcessing(ctx, w, h);
      ctx.restore();
    }

    _drawSky(ctx, w, h, pal, t, ox, oy) {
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

      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x + ox, s.y + oy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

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

      if (env !== 'cafe_window') {
        ctx.drawImage(
          this._envLayer,
          ox - this._envPadX,
          oy - this._envPadY,
          w + this._envPadX * 2,
          h + this._envPadY * 2
        );
      }

      if (env === 'city_lake') {
        const horizonY = h * 0.74 + oy;
        ctx.fillStyle = this._cachedGradients.waterGrad;
        ctx.fillRect(0, horizonY, w, h - horizonY);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const moonX = w * 0.8 + ox * 1.2;
        const waterH = h - horizonY;

        // 1. Pasada de reflejo lunar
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

        // 2. Pasada agrupada de reflejos cálidos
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

        // 3. Pasada agrupada de reflejos fríos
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

        // Soportes metálicos de la pantalla gigante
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

        // Escena romántica proyectada en la pantalla gigante (despejada sobre las cabezas)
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
    // 1. PRIMER PLANO ANIME ARMONIOSO (v5.2.0 — Inercia secundaria + Cache HiDPI)
    // =========================================================================
    _drawAnimeCloseupCouple(ctx, w, h, pal, t, breath, ox, oy) {
      const closeShift = (this.config.closeness || 0) * 26;
      const leftX = w * 0.335 + closeShift + ox;
      const rightX = w * 0.665 - closeShift + ox;
      const baseY = h * 0.56 + breath + oy;
      const bottomExt = Math.max(138, h - baseY + 28);
      const expr = this.config.expression;

      const headLagL = Math.sin(t * 2.1 - 0.38) * 1.4;
      const headTiltL = Math.sin(t * 1.35) * 0.014;
      const headLagR = Math.sin(t * 2.1 - 0.45) * 1.45;
      const headTiltR = -Math.sin(t * 1.35 + 0.5) * 0.014;

      // Resplandores ambientales agrupados
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(leftX, baseY - 12);
      ctx.fillStyle = this._cachedGradients.glowL;
      ctx.fillRect(-160, -160, 320, 320);
      ctx.translate(rightX - leftX, 0);
      ctx.fillStyle = this._cachedGradients.glowR;
      ctx.fillRect(-160, -160, 320, 320);
      ctx.restore();

      // ==================== 1. ÉL (Izquierda, mirando hacia Ella) ====================
      ctx.save();
      ctx.translate(leftX, baseY);

      // Torso con chaqueta abierta y camiseta
      this._drawMaleBust(ctx, pal.rimLeft, pal.ambientTint, bottomExt);

      // Cuello limpio con sombra suave de barbilla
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

      // Cabeza con inercia secundaria
      ctx.save();
      ctx.translate(0, headLagL);
      ctx.rotate(headTiltL);

      // Cabello trasero (nuca)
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
        expr,
        t
      });
      ctx.restore();
      ctx.restore();

      // ==================== 2. ELLA (Derecha, mirando hacia Él) ====================
      ctx.save();
      ctx.translate(rightX, baseY + 7);

      // Cabello largo trasero cayendo sobre la espalda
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

      // Torso con suéter suave
      this._drawFemaleBust(ctx, pal.rimRight, pal.ambientTint, bottomExt);

      // Cuello estilizado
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

      // Cabeza con inercia secundaria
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
        expr,
        t
      });

      // Mechones frontales largos cayendo con fluidez sobre los hombros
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

      // Integración cromática ambiental en camiseta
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
      const { headSprite, dir, isFemale, lineart, hairBase, hairLine, irisGrad, expr, t } = opts;
      const { w, h, ox, oy } = this._headSpriteSize;

      // 1. Sprite pre-horneado (oreja, rostro cel-shaded, rubor, tinte, corona cabello y rim-lights)
      ctx.drawImage(headSprite, -ox, -oy, w, h);

      // 2. Ojos en perspectiva 3/4 equilibrada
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

      // 3. Nariz delicada alineada con el eje facial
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

      // 4. Boca expresiva y armoniosa
      const mouthX = dir * 2.4;
      const mouthY = 13.8;
      ctx.strokeStyle = lineart;
      ctx.lineWidth = 1.55;
      ctx.lineCap = 'round';

      if (expr === 'surprised') {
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

      // 5. Puntas dinámicas del flequillo y mechón superior (ahoge) con viento suave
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

      // 6. Cejas expresivas
      const browTilt = expr === 'playful' ? -1.8 : (expr === 'tender' || expr === 'blush' ? 1.2 : 0);
      ctx.save();
      ctx.globalAlpha = 0.86;
      ctx.strokeStyle = hairLine;
      ctx.lineWidth = isFemale ? 1.45 : 1.9;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(-dir * 15.2, -16.2 + browTilt * 0.5);
      ctx.quadraticCurveTo(-dir * 10.2, -18.2, -dir * 5.0, -16.4 - browTilt * 0.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(dir * 7.2, -16.4 - browTilt * 0.5);
      ctx.quadraticCurveTo(dir * 13.8, -18.4, dir * 20.2, -15.8 + browTilt);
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

      // Pliegue sutil del párpado superior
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

      // Sombra suave proyectada por las pestañas superiores
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-rx - 2, -ry - 1, (rx + 2) * 2, ry * 0.56 + lidDrop);

      // Iris ovalado vertical mirando hacia su pareja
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

      // Pupila centrada
      ctx.fillStyle = '#090d1a';
      ctx.beginPath();
      ctx.ellipse(0, -0.1, irisRx * 0.46, irisRy * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();

      // Reflejo luminoso inferior
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0.3, irisRx * 0.7, irisRy * 0.68, 0, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();

      ctx.restore();

      // Brillos especulares anclados a la córnea (desplazamiento reducido al 20% para volumen 3D)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lookX * 0.2 + dir * irisRx * 0.42, lookY * 0.2 - irisRy * 0.34, irisRx * 0.38, 0, Math.PI * 2);
      ctx.arc(lookX * 0.2 - dir * irisRx * 0.35, lookY * 0.2 + irisRy * 0.36, irisRx * 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore(); // Fin clip apertura ocular

      // Línea de pestaña superior expresiva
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

      // Línea inferior muy delicada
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
    // 2. SILUETAS VISTAS DESDE ATRÁS ILUSTRADAS (v5.2.0)
    // =========================================================================
    _drawCoupleSceneryView(ctx, w, h, pal, t, breath, ox, oy) {
      const cx = w * 0.5 + ox;
      const baseY = h * 0.72 + breath + oy;
      const bottomExt = Math.max(96, h - baseY + 24);
      const sway = Math.sin(t * 2.1) * 3.5;

      // Resplandor ambiental detrás de ambos
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(cx, baseY - 22);
      ctx.fillStyle = this._cachedGradients.glowL;
      ctx.fillRect(-155, -155, 310, 310);
      ctx.restore();

      // Baranda del mirador con reflejo sutil
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, baseY + 34);
      ctx.lineTo(w, baseY + 34);
      ctx.stroke();

      // ==================== ÉL (Izquierda, de espaldas) ====================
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

      // Cabeza y cabello plateado-ceniza visto desde atrás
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

      // ==================== ELLA (Derecha, de espaldas) ====================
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

      // Melena larga oscura en capas cayendo sobre la espalda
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

      // Brazos y manos entrelazadas entre ambos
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
    // 3. INTERIOR DEL AUTO ILUSTRADO (v5.2.0 — Encuadre despejado con pantalla)
    // =========================================================================
    _drawCarInteriorCouple(ctx, w, h, pal, t, breath, ox, oy) {
      const cx = w * 0.5 + ox;
      const baseY = h * 0.78 + breath + oy;
      const hairSway = Math.sin(t * 2.0) * 1.8;

      // Pilares A inclinados del parabrisas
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

      // Techo superior y espejo retrovisor central compacto
      ctx.fillRect(0, 0, w, 12);
      ctx.fillRect(cx - 3, 12, 6, 8);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = 1.4;
      roundedRectPath(ctx, cx - 32, 18, 64, 14, 5);
      ctx.fill();
      ctx.stroke();

      // Respaldos de asientos y reposacabezas
      ctx.fillStyle = '#090c1d';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1.2;
      roundedRectPath(ctx, cx - 96, baseY - 38, 72, 120, 18);
      ctx.fill();
      ctx.stroke();
      roundedRectPath(ctx, cx + 24, baseY - 36, 72, 120, 18);
      ctx.fill();
      ctx.stroke();

      // --- ÉL (Asiento izquierdo) ---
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

      // --- ELLA (Asiento derecho) ---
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

      // Tablero del auto + volante + radio FM iluminada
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
      ctx.fillText('FM EN VIVO • PEDRODJ', cx, h - 17);
    }

    // =========================================================================
    // 4. PROMESA DE MEÑIQUES + INFINITO VECTORIAL LUMINOSO (v5.2.0)
    // =========================================================================
    _drawHandsPromise(ctx, w, h, pal, t, ox, oy) {
      const cx = w * 0.5 + ox;
      const cy = h * 0.58 + oy;
      const pulse = 1 + Math.sin(t * 2.8) * 0.06;
      const claspBob = Math.sin(t * 2.1) * 1.5;

      // Halo cálido detrás de la unión
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(this._sprites.gold, cx - 140 * pulse, cy - 150 * pulse, 280 * pulse, 280 * pulse);
      ctx.restore();

      ctx.save();
      ctx.translate(0, claspBob);

      // --- 1. ANTEBRAZO Y MANO IZQUIERDA (Él) ---
      ctx.fillStyle = '#edd1c2';
      ctx.strokeStyle = '#8c584c';
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Palma y muñeca izquierda
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.92);
      ctx.bezierCurveTo(w * 0.27, h * 0.78, cx - 54, cy + 8, cx - 22, cy - 2);
      ctx.quadraticCurveTo(cx - 11, cy - 5, cx - 8, cy + 4);
      ctx.quadraticCurveTo(cx - 10, cy + 16, cx - 26, cy + 16);
      ctx.bezierCurveTo(cx - 52, cy + 20, w * 0.30, h * 0.86, w * 0.20, h * 1.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dedos cerrados de la mano izquierda (índice, medio, anular recogidos con volumen)
      ctx.fillStyle = '#e2beac';
      for (let i = 0; i < 3; i++) {
        const fx = cx - 21 + i * 3.5;
        const fy = cy + 6 + i * 3.6;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 6.2, 3.3, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Meñique izquierdo extendido y curvado hacia arriba formando el gancho inferior
      ctx.fillStyle = '#edd1c2';
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy - 1);
      ctx.bezierCurveTo(cx - 8, cy - 7, cx + 2, cy - 6, cx + 5, cy + 1);
      ctx.bezierCurveTo(cx + 6, cy + 6, cx - 1, cy + 8, cx - 6, cy + 4);
      ctx.quadraticCurveTo(cx - 11, cy + 1, cx - 16, cy + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Manga oscura izquierda con puño suavizado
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

      // --- 2. ANTEBRAZO Y MANO DERECHA (Ella) ---
      ctx.fillStyle = '#f8e2d6';
      ctx.strokeStyle = '#8c584c';

      // Palma y muñeca derecha
      ctx.beginPath();
      ctx.moveTo(w * 0.86, h * 0.92);
      ctx.bezierCurveTo(w * 0.73, h * 0.78, cx + 54, cy + 8, cx + 22, cy - 2);
      ctx.quadraticCurveTo(cx + 11, cy - 5, cx + 8, cy + 4);
      ctx.quadraticCurveTo(cx + 10, cy + 16, cx + 26, cy + 16);
      ctx.bezierCurveTo(cx + 52, cy + 20, w * 0.70, h * 0.86, w * 0.80, h * 1.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dedos cerrados de la mano derecha
      ctx.fillStyle = '#ebd0c3';
      for (let i = 0; i < 3; i++) {
        const fx = cx + 21 - i * 3.5;
        const fy = cy + 6 + i * 3.6;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 6.2, 3.3, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Meñique derecho enganchado por encima del izquierdo (promesa sellada)
      ctx.fillStyle = '#f8e2d6';
      ctx.beginPath();
      ctx.moveTo(cx + 16, cy - 2);
      ctx.bezierCurveTo(cx + 8, cy - 9, cx - 3, cy - 8, cx - 5, cy - 1);
      ctx.bezierCurveTo(cx - 6, cy + 4, cx + 1, cy + 5, cx + 6, cy + 2);
      ctx.quadraticCurveTo(cx + 11, cy, cx + 16, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Manga ciruela derecha con puño suavizado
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

      // Destello puntual en el cruce de ambos meñiques
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(this._sprites.star, cx - 14, cy - 16, 28, 28);
      ctx.restore();

      ctx.restore(); // Fin claspBob

      // --- 3. INFINITO VECTORIAL LUMINOSO (Lemniscata Bézier + Partícula orbital) ---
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

      // Halo dorado exterior
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
      ctx.lineWidth = 6.5;
      drawInfinityPath();
      ctx.stroke();

      // Trazo principal luminoso
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.4;
      drawInfinityPath();
      ctx.stroke();

      // Destello recorriendo la curva lemniscata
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
          ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + p.phase));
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

    _drawPostProcessing(ctx, w, h) {
      ctx.drawImage(this._vignetteCanvas, 0, 0, w, h);

      if (this.config.cinemaBars) {
        ctx.fillStyle = 'rgba(4, 5, 14, 0.88)';
        ctx.fillRect(0, 0, w, 14);
        ctx.fillRect(0, h - 14, w, 14);
      }
    }
  }

  // =========================================================================
  // 2. RENDERIZADOR DE BANNERS DE EMISORAS EN VIVO (Audio Reactivo)
  // =========================================================================
  const GENRE_THEMES = {
    perreo: {
      bg1: '#150526',
      bg2: '#3b0764',
      bg3: '#701a75',
      primary: '#f43f5e',
      secondary: '#d946ef',
      highlight: '#fde047',
      badgeText: 'URBANO & PERREO INTENSO'
    },
    pop: {
      bg1: '#051329',
      bg2: '#0c2d5e',
      bg3: '#1e1b4b',
      primary: '#38bdf8',
      secondary: '#818cf8',
      highlight: '#fef08a',
      badgeText: 'HITS & VIBRAS UNIVERSITARIAS'
    },
    merengue: {
      bg1: '#1f0b05',
      bg2: '#5c1d0c',
      bg3: '#78350f',
      primary: '#fb923c',
      secondary: '#fbbf24',
      highlight: '#fef08a',
      badgeText: 'MERENGUE CLÁSICO & TROPICAL'
    },
    romantic: {
      bg1: '#09061f',
      bg2: '#240b36',
      bg3: '#4c1138',
      primary: '#fb7185',
      secondary: '#c084fc',
      highlight: '#fde68a',
      badgeText: 'BALADAS & DEDICATORIAS'
    }
  };

  class RadioBannerRenderer {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.logicalWidth = options.width || canvas.width || 680;
      this.logicalHeight = options.height || canvas.height || 235;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.logicalWidth * this.dpr);
      this.canvas.height = Math.round(this.logicalHeight * this.dpr);

      this.startTime = performance.now();
      this.rafId = null;
      this.isVisible = true;

      this.analyser = null;
      this._freqData = null;
      this._bands = new Float32Array(12);
      this._idleBands = new Float32Array(12).fill(0.12);

      this._staticUntil = 0;
      this._bgCache = {};
      this._glowSprites = {};
      this._rng = mulberry32(1337);

      this.onTogglePlay = options.onTogglePlay || null;
      this.onSelectBlock = options.onSelectBlock || null;

      this.state = {
        id: 'manu-fm',
        freq: '88.9 FM',
        name: 'Manu FM',
        genre: 'perreo',
        slogan: 'La mejor música con perreo intenso',
        presenter: 'PedroDJ',
        isPlaying: false,
        blockType: 'intermedio',
        blockIndex: 0,
        totalBlocks: 9,
        nowPlayingTitle: 'Intermedio 1 • Bienvenida en vivo',
        elapsedSec: 0,
        durationSec: 18
      };

      this._buildBannerCaches();

      if ('IntersectionObserver' in window) {
        this._observer = new IntersectionObserver((entries) => {
          this.isVisible = entries[0].isIntersecting;
        }, { threshold: 0.05 });
        this._observer.observe(this.canvas);
      }

      this._onCanvasClick = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const mx = ((e.clientX - rect.left) / rect.width) * this.logicalWidth;
        const my = ((e.clientY - rect.top) / rect.height) * this.logicalHeight;
        const sy = this.logicalHeight / 235;

        if (my >= 196 * sy && my <= 220 * sy && mx >= 30 && mx <= this.logicalWidth - 30) {
          const totalBarW = this.logicalWidth - 60;
          const idx = Math.min(
            this.state.totalBlocks - 1,
            Math.max(0, Math.floor(((mx - 30) / totalBarW) * this.state.totalBlocks))
          );
          if (typeof this.onSelectBlock === 'function') {
            this.onSelectBlock(idx);
          }
          return;
        }

        if (mx >= this.logicalWidth - 190 && my <= 150 * sy) {
          if (typeof this.onTogglePlay === 'function') {
            this.onTogglePlay();
          }
        }
      };

      this.canvas.style.cursor = 'pointer';
      this.canvas.addEventListener('click', this._onCanvasClick);
      this.start();
    }

    _buildBannerCaches() {
      const w = this.logicalWidth;
      const h = this.logicalHeight;
      const keys = Object.keys(GENRE_THEMES);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const theme = GENRE_THEMES[key];
        const grad = this.ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, theme.bg1);
        grad.addColorStop(0.55, theme.bg2);
        grad.addColorStop(1, theme.bg3);
        this._bgCache[key] = grad;
        this._glowSprites[key] = createGlowSprite(140, theme.primary + '66', theme.secondary + '22');
      }
    }

    attachAnalyser(analyserNode) {
      this.analyser = analyserNode;
      if (analyserNode) {
        this._freqData = new Uint8Array(analyserNode.frequencyBinCount);
      }
    }

    triggerStaticGlitch(durationMs = 240) {
      this._staticUntil = performance.now() + durationMs;
    }

    updateState(patch = {}) {
      this.state = { ...this.state, ...patch };
    }

    start() {
      if (this.rafId) return;
      const loop = (now) => {
        this.rafId = requestAnimationFrame(loop);
        if (!this.isVisible) return;
        const t = (now - this.startTime) * 0.001;
        this.render(t, now);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this._observer) this._observer.disconnect();
      this.canvas.removeEventListener('click', this._onCanvasClick);
    }

    _getAudioEnergy(t) {
      if (!this.state.isPlaying) {
        return { bass: 0.12, bands: this._idleBands };
      }

      if (this.analyser && this._freqData) {
        this.analyser.getByteFrequencyData(this._freqData);
        let bassSum = 0;
        for (let i = 0; i < 6; i++) bassSum += this._freqData[i];
        const bass = bassSum / (6 * 255);

        if (bass > 0.02) {
          const step = Math.max(1, Math.floor(this._freqData.length / 24));
          for (let b = 0; b < 12; b++) {
            this._bands[b] = this._freqData[b * step] / 255;
          }
          return { bass, bands: this._bands };
        }
      }

      // Síntesis multi-armónica para streams externos sin acceso CORS al AnalyserNode
      const kick = Math.pow(Math.max(0, Math.sin(t * 4.7)), 3);
      const snare = Math.pow(Math.max(0, Math.sin(t * 7.3 + 1.1)), 2);
      const bass = 0.22 + 0.55 * kick + 0.18 * snare;
      for (let i = 0; i < 12; i++) {
        const wave = 0.5 * Math.abs(Math.sin(t * 6.4 + i * 0.75)) +
          0.35 * Math.abs(Math.cos(t * 11.1 - i * 0.45)) +
          0.15 * kick;
        this._bands[i] = Math.min(1, 0.14 + wave * 0.78);
      }
      return { bass, bands: this._bands };
    }

    _drawFittedText(ctx, text, x, y, maxWidth, ellipsis = true) {
      if (ctx.measureText(text).width <= maxWidth) {
        ctx.fillText(text, x, y);
        return;
      }
      if (!ellipsis) {
        ctx.fillText(text, x, y, maxWidth);
        return;
      }
      let trimmed = text;
      while (trimmed.length > 3 && ctx.measureText(trimmed + '…').width > maxWidth) {
        trimmed = trimmed.slice(0, -1);
      }
      ctx.fillText(trimmed + '…', x, y);
    }

    _drawMarqueeText(ctx, text, x, y, maxWidth, t) {
      const fullW = ctx.measureText(text).width;
      if (fullW <= maxWidth) {
        ctx.fillText(text, x, y);
        return;
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y - 16, maxWidth, 24);
      ctx.clip();
      const travel = fullW + 48;
      const offset = (t * 36) % travel;
      ctx.fillText(text, x - offset, y);
      ctx.fillText(text, x - offset + travel, y);
      ctx.restore();
    }

    render(t, now) {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.logicalHeight;
      const sy = h / 235;
      const st = this.state;
      const genreKey = GENRE_THEMES[st.genre] ? st.genre : 'perreo';
      const theme = GENRE_THEMES[genreKey];
      const energy = this._getAudioEnergy(t);

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      ctx.fillStyle = this._bgCache[genreKey];
      ctx.fillRect(0, 0, w, h);

      this._drawGenreArtwork(ctx, w, sy, genreKey, theme, t, st.isPlaying, energy);

      const livePulse = st.isPlaying ? (0.55 + 0.45 * Math.sin(t * 5)) : 0.4;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      roundedRectPath(ctx, 18, 16 * sy, 152, 26, 13);
      ctx.fill();

      ctx.fillStyle = st.isPlaying ? '#ef4444' : '#94a3b8';
      ctx.globalAlpha = st.isPlaying ? livePulse : 1;
      ctx.beginPath();
      ctx.arc(33, 16 * sy + 13, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${st.isPlaying ? 'EN VIVO' : 'EN ESPERA'} • ${st.freq}`, 44, 16 * sy + 17);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      roundedRectPath(ctx, 180, 16 * sy, 214, 26, 13);
      ctx.fill();
      ctx.fillStyle = theme.highlight;
      ctx.font = 'bold 10px Plus Jakarta Sans, sans-serif';
      this._drawFittedText(ctx, theme.badgeText, 192, 16 * sy + 17, 192);

      const leftMaxW = w - 220;
      const titleUpper = st.name.toUpperCase();
      ctx.font = '800 30px Cinzel, serif';
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = theme.primary;
      this._drawFittedText(ctx, titleUpper, 21, 83 * sy, leftMaxW);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      this._drawFittedText(ctx, titleUpper, 20, 82 * sy, leftMaxW);

      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'italic 500 13.5px Plus Jakarta Sans, sans-serif';
      this._drawFittedText(ctx, `«${st.slogan}»`, 20, 106 * sy, leftMaxW);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.strokeStyle = theme.secondary;
      ctx.lineWidth = 1.2;
      roundedRectPath(ctx, 20, 118 * sy, 224, 26, 13);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText(`🎙️ Presentada por: ${st.presenter}`, 32, 118 * sy + 17);

      const dockY = 156 * sy;
      const dockH = Math.max(60, h - dockY - 15 * sy);
      ctx.fillStyle = 'rgba(6, 8, 20, 0.82)';
      roundedRectPath(ctx, 18, dockY, w - 36, dockH, 14);
      ctx.fill();

      const isTalk = st.blockType === 'intermedio';
      ctx.fillStyle = isTalk ? '#fde047' : theme.primary;
      ctx.font = 'bold 10.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText(
        isTalk ? '🎙️ INTERMEDIO DE LOCUCIÓN (CORTINA ACTIVA)' : '🎵 CANCIÓN AL AIRE',
        30,
        dockY + 19
      );

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px Plus Jakarta Sans, sans-serif';
      this._drawMarqueeText(ctx, st.nowPlayingTitle, 30, dockY + 38, w - 135, t);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`${formatTimeMMSS(st.elapsedSec)} / ${formatTimeMMSS(st.durationSec)}`, w - 30, dockY + 19);
      ctx.textAlign = 'left';

      const barX = 30;
      const barY = dockY + dockH - 16;
      const totalBarW = w - 60;
      const gap = 4;
      const segW = (totalBarW - gap * (st.totalBlocks - 1)) / st.totalBlocks;
      const blockProgress = st.durationSec > 0 ? Math.min(1, st.elapsedSec / st.durationSec) : 0;

      for (let b = 0; b < st.totalBlocks; b++) {
        const sx = barX + b * (segW + gap);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        roundedRectPath(ctx, sx, barY, segW, 6, 3);
        ctx.fill();

        if (b < st.blockIndex) {
          ctx.fillStyle = theme.secondary;
          roundedRectPath(ctx, sx, barY, segW, 6, 3);
          ctx.fill();
        } else if (b === st.blockIndex) {
          ctx.fillStyle = theme.highlight;
          roundedRectPath(ctx, sx, barY, Math.max(4, segW * blockProgress), 6, 3);
          ctx.fill();
        }
      }

      if (now < this._staticUntil) {
        this._drawStaticOverlay(ctx, w, h);
      }

      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 1.5;
      roundedRectPath(ctx, 1, 1, w - 2, h - 2, 18);
      ctx.stroke();

      ctx.restore();
    }

    _drawStaticOverlay(ctx, w, h) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let i = 0; i < 18; i++) {
        const sy = this._rng() * h;
        const sh = 2 + this._rng() * 6;
        ctx.fillRect(0, sy, w, sh);
      }
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fillRect(0, this._rng() * h, w, 10);
      ctx.restore();
    }

    _drawGenreArtwork(ctx, w, sy, genreKey, theme, t, isPlaying, energy) {
      const cx = w - 115;
      const cy = 84 * sy;
      const beat = energy.bass;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(this._glowSprites[genreKey], cx - 70, cy - 70, 140, 140);
      ctx.globalCompositeOperation = 'source-over';

      if (genreKey === 'perreo') {
        for (let r = 1; r <= 3; r++) {
          ctx.strokeStyle = r % 2 === 0 ? theme.secondary : theme.primary;
          ctx.globalAlpha = 0.22 + beat * 0.45;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 20 + r * 13 + beat * 12, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        for (let i = 0; i < 12; i++) {
          const val = energy.bands[i] || 0.15;
          const bh = 8 + val * 48;
          ctx.fillStyle = i % 2 === 0 ? theme.primary : theme.secondary;
          ctx.fillRect(cx - 54 + i * 9, cy + 28 - bh, 6, bh);
        }
      } else if (genreKey === 'pop') {
        ctx.translate(cx, cy);
        ctx.rotate(isPlaying ? t * (1.2 + beat * 0.6) : 0.3);
        ctx.fillStyle = '#090d1e';
        ctx.beginPath();
        ctx.arc(0, 0, 50 + beat * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = theme.primary;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.beginPath();
        ctx.arc(0, 0, 35, 0, Math.PI * 1.2);
        ctx.stroke();

        ctx.fillStyle = theme.secondary;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (genreKey === 'merengue') {
        for (let i = 0; i < 10; i++) {
          const ang = (Math.PI * 2 * i) / 10 + t * 0.6;
          const bandVal = energy.bands[i % energy.bands.length] || 0.2;
          const len = 20 + bandVal * 26;
          ctx.strokeStyle = i % 2 === 0 ? '#fbbf24' : '#fb923c';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 16);
          ctx.lineTo(cx + Math.cos(ang) * (16 + len), cy + Math.sin(ang) * (16 + len));
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx - 18, cy, 17 + beat * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 18, cy, 17 + beat * 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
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
    }
  };

  const _mountedStages = new Set();

  global.AnimeArtEngine = {
    version: '5.2.0',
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
      const origDestroy = stage.destroy.bind(stage);
      stage.destroy = () => {
        _mountedStages.delete(stage);
        origDestroy();
      };
      return stage;
    },
    mountBanner(canvasOrId, options = {}) {
      const el = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
      if (!el) return null;
      return new RadioBannerRenderer(el, options);
    },
    presets: SCENE_PRESETS
  };
})(window);