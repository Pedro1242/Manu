/**
 * AnimeArtEngine v3.0
 * Motor de ilustración procedural estilo Anime / Webtoon Lo-Fi con cel-shading,
 * transiciones crossfade, parallax 2.5D, emotes dinámicos y Banners de Radio reactivos al audio.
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

  const PALETTES = {
    starlight: {
      skyTop: '#050617',
      skyMid: '#121842',
      skyBottom: '#2d1a4e',
      accent: '#38bdf8',
      warm: '#fbbf24',
      rimLeft: '#38bdf8',
      rimRight: '#f472b6',
      haze: 'rgba(56, 189, 248, 0.18)'
    },
    drive_in_sunset: {
      skyTop: '#0a051d',
      skyMid: '#2b1045',
      skyBottom: '#6b1d4a',
      accent: '#fb7185',
      warm: '#fde047',
      rimLeft: '#60a5fa',
      rimRight: '#fb7185',
      haze: 'rgba(251, 113, 133, 0.22)'
    },
    lantern_velitas: {
      skyTop: '#080416',
      skyMid: '#260d2e',
      skyBottom: '#591c27',
      accent: '#fbbf24',
      warm: '#fb923c',
      rimLeft: '#fbbf24',
      rimRight: '#fb7185',
      haze: 'rgba(251, 191, 36, 0.24)'
    },
    cafe_cozy: {
      skyTop: '#120a18',
      skyMid: '#2b1726',
      skyBottom: '#4a252c',
      accent: '#f59e0b',
      warm: '#fde68a',
      rimLeft: '#fbbf24',
      rimRight: '#f43f5e',
      haze: 'rgba(245, 158, 11, 0.2)'
    },
    aurora_infinite: {
      skyTop: '#040b1a',
      skyMid: '#0c2340',
      skyBottom: '#1e1b4b',
      accent: '#34d399',
      warm: '#38bdf8',
      rimLeft: '#34d399',
      rimRight: '#818cf8',
      haze: 'rgba(52, 211, 153, 0.2)'
    }
  };

  // =========================================================================
  // 1. RENDERIZADOR DE ESCENAS ANIME / NOVELA GRÁFICA (v3.0)
  // =========================================================================
  class SceneRenderer {
    constructor(canvas, initialConfig = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.logicalWidth = initialConfig.width || canvas.width || 680;
      this.logicalHeight = initialConfig.height || canvas.height || 330;
      this.dpr = 1;
      this.rafId = null;
      this.isVisible = true;
      this.startTime = performance.now();
      this.blinkTimer = 0;
      this.isBlinking = false;

      // Buffer para transiciones crossfade entre escenas
      this._prevFrameCanvas = document.createElement('canvas');
      this._prevFrameCtx = this._prevFrameCanvas.getContext('2d');
      this._transitionAlpha = 0;
      this._transitionStart = 0;
      this._transitionDuration = 420;

      // Parallax 2.5D suave
      this._targetPointer = { x: 0, y: 0 };
      this._pointer = { x: 0, y: 0 };

      // Estrella fugaz ocasional
      this._shootingStar = { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0 };

      // Emote temporal
      this._emoteTimeout = null;

      this.config = {
        palette: 'starlight',
        environment: 'city_lake',
        subject: 'couple_closeup',
        particles: 'fireflies',
        expression: 'smile', // 'smile' | 'blush' | 'playful' | 'tender' | 'surprised'
        emote: null,         // null | 'hearts' | 'sparkles' | 'music' | 'shy'
        closeness: 0.25,     // 0.0 a 1.0 (acerca sutilmente a los personajes)
        moon: true,
        milkyWay: true,
        fairyLights: false,
        fireworks: false,
        constellation: false,
        cinemaBars: true,
        blush: true,
        holdingHands: false,
        seed: 20261206,
        customOverlay: null,
        ...initialConfig
      };

      this._setupHiDPI();
      this._buildStaticCache();
      this._bindEvents();
      this.start();
    }

    _setupHiDPI() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(this.logicalWidth * this.dpr);
      const ph = Math.round(this.logicalHeight * this.dpr);
      this.canvas.width = pw;
      this.canvas.height = ph;
      this._prevFrameCanvas.width = pw;
      this._prevFrameCanvas.height = ph;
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
      const useFade = options.transition !== false;
      if (useFade && this.canvas.width > 0) {
        this._prevFrameCtx.clearRect(0, 0, this._prevFrameCanvas.width, this._prevFrameCanvas.height);
        this._prevFrameCtx.drawImage(this.canvas, 0, 0);
        this._transitionAlpha = 1;
        this._transitionStart = performance.now();
        this._transitionDuration = options.duration || 420;
      }

      const prevSeed = this.config.seed;
      this.config = { ...this.config, ...newConfig };
      if (newConfig.seed !== undefined && newConfig.seed !== prevSeed) {
        this._buildStaticCache();
      }
    }

    setExpression(expression) {
      this.config.expression = expression;
      if (expression === 'blush' || expression === 'tender') {
        this.config.blush = true;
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

      this.floatingParticles = Array.from({ length: 30 }, () => ({
        x: rand() * w,
        y: rand() * h,
        r: 2 + rand() * 4.5,
        vy: -(0.25 + rand() * 0.65),
        vx: (rand() - 0.5) * 0.35,
        phase: rand() * Math.PI * 2,
        warm: rand() > 0.45
      }));

      this.rainDrops = Array.from({ length: 26 }, () => ({
        x: rand() * w,
        y: rand() * h,
        len: 10 + rand() * 18,
        speed: 1.4 + rand() * 1.8,
        alpha: 0.14 + rand() * 0.22
      }));
    }

    start() {
      if (this.rafId) return;
      const loop = (now) => {
        this.rafId = requestAnimationFrame(loop);
        if (!this.isVisible) return;
        const t = (now - this.startTime) * 0.001;

        // Suavizado de parallax
        this._pointer.x += (this._targetPointer.x - this._pointer.x) * 0.08;
        this._pointer.y += (this._targetPointer.y - this._pointer.y) * 0.08;

        this._updateBlink();
        this._updateShootingStar();
        this.render(t, now);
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

    _updateBlink() {
      this.blinkTimer += 1;
      if (!this.isBlinking && this.blinkTimer > 205) {
        this.isBlinking = true;
        this.blinkTimer = 0;
      } else if (this.isBlinking && this.blinkTimer > 8) {
        this.isBlinking = false;
        this.blinkTimer = 0;
      }
    }

    _updateShootingStar() {
      if (!this._shootingStar.active) {
        if (Math.random() < 0.004) {
          this._shootingStar = {
            active: true,
            x: this.logicalWidth * (0.15 + Math.random() * 0.5),
            y: this.logicalHeight * (0.06 + Math.random() * 0.18),
            vx: 5.5 + Math.random() * 3,
            vy: 2.2 + Math.random() * 1.5,
            life: 1.0
          };
        }
      } else {
        this._shootingStar.x += this._shootingStar.vx;
        this._shootingStar.y += this._shootingStar.vy;
        this._shootingStar.life -= 0.025;
        if (this._shootingStar.life <= 0) {
          this._shootingStar.active = false;
        }
      }
    }

    render(t, now) {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.logicalHeight;
      const pal = PALETTES[this.config.palette] || PALETTES.starlight;
      const px = this._pointer.x;
      const py = this._pointer.y;

      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, w, h);

      // Capa 1: Cielo (Parallax leve 0.3x)
      this._drawSky(ctx, w, h, pal, t, px * 4, py * 2.5);

      // Capa 2: Entorno / Ciudad / Autocine (Parallax medio 0.6x)
      this._drawEnvironment(ctx, w, h, pal, t, px * 8, py * 3);

      if (this.config.fireworks) this._drawFireworks(ctx, w, h, t);
      if (this.config.fairyLights) this._drawFairyLights(ctx, w, t, px * 10);

      // Capa 3: Personajes (Parallax principal 1.0x)
      this._drawSubject(ctx, w, h, pal, t, px * 12, py * 4);

      // Capa 4: Partículas y Primer plano atmosférico (Parallax frontal 1.4x)
      this._drawParticles(ctx, w, h, pal, t, px * 16);
      this._drawForeground(ctx, w, h, pal, t, px * 18);

      if (typeof this.config.customOverlay === 'function') {
        this.config.customOverlay(ctx, w, h, t, pal);
      }

      // Crossfade suave si hubo cambio reciente de escena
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
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, pal.skyTop);
      grad.addColorStop(0.55, pal.skyMid);
      grad.addColorStop(1, pal.skyBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (this.config.milkyWay) {
        ctx.save();
        ctx.translate(w * 0.5 + ox, h * 0.35 + oy);
        ctx.rotate(-0.32);
        const mwGrad = ctx.createLinearGradient(0, -58, 0, 58);
        mwGrad.addColorStop(0, 'transparent');
        mwGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.14)');
        mwGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = mwGrad;
        ctx.fillRect(-w, -58, w * 2, 116);
        ctx.restore();
      }

      for (const s of this.stars) {
        const alpha = 0.25 + 0.75 * Math.abs(Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x + ox, s.y + oy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (this._shootingStar.active) {
        const ss = this._shootingStar;
        ctx.save();
        ctx.globalAlpha = ss.life;
        const tail = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 12, ss.y - ss.vy * 12);
        tail.addColorStop(0, '#ffffff');
        tail.addColorStop(1, 'transparent');
        ctx.strokeStyle = tail;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * 12, ss.y - ss.vy * 12);
        ctx.stroke();
        ctx.restore();
      }

      if (this.config.constellation) {
        this._drawConstellation(ctx, w, h, t, ox, oy);
      }

      if (this.config.moon) {
        const mx = w * 0.8 + ox * 1.2;
        const my = h * 0.22 + oy * 1.2;
        const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 100);
        halo.addColorStop(0, 'rgba(254, 249, 195, 0.5)');
        halo.addColorStop(0.45, 'rgba(186, 230, 253, 0.15)');
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, 100, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(mx, my, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawConstellation(ctx, w, h, t, ox, oy) {
      const cx = w * 0.32 + ox;
      const cy = h * 0.24 + oy;
      const pts = [
        [cx - 48, cy - 12], [cx - 24, cy - 22], [cx, cy],
        [cx + 24, cy - 22], [cx + 48, cy - 12], [cx + 24, cy + 16],
        [cx, cy], [cx - 24, cy + 16], [cx - 48, cy - 12]
      ];
      ctx.save();
      ctx.strokeStyle = `rgba(125, 211, 252, ${0.44 + 0.2 * Math.sin(t * 2)})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      pts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      pts.forEach(([px, py]) => {
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    _drawEnvironment(ctx, w, h, pal, t, ox, oy) {
      const env = this.config.environment;

      if (env !== 'cafe_window') {
        ctx.fillStyle = 'rgba(15, 12, 36, 0.78)';
        ctx.beginPath();
        ctx.moveTo(-20, h);
        ctx.lineTo(-20, h * 0.64 + oy);
        ctx.quadraticCurveTo(w * 0.22 + ox, h * 0.46 + oy, w * 0.45 + ox, h * 0.62 + oy);
        ctx.quadraticCurveTo(w * 0.72 + ox, h * 0.44 + oy, w + 20, h * 0.6 + oy);
        ctx.lineTo(w + 20, h);
        ctx.closePath();
        ctx.fill();
      }

      if (env === 'city_lake' || env === 'mountain_overlook') {
        const horizonY = (env === 'city_lake' ? h * 0.74 : h * 0.84) + oy;
        for (const b of this.buildings) {
          ctx.fillStyle = '#09071a';
          ctx.fillRect(b.x + ox, horizonY - b.h, b.w, b.h);
          for (const win of b.windows) {
            ctx.fillStyle = win.color;
            ctx.fillRect(b.x + ox + win.wx, horizonY - b.h + win.wy, 4, 4);
          }
        }

        if (env === 'city_lake') {
          const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
          waterGrad.addColorStop(0, '#090d24');
          waterGrad.addColorStop(1, '#040612');
          ctx.fillStyle = waterGrad;
          ctx.fillRect(0, horizonY, w, h - horizonY);

          for (let r = 0; r < 18; r++) {
            const ry = horizonY + 6 + r * 5;
            const shift = Math.sin(t * 2.2 + r) * 14 + ox * 0.5;
            ctx.fillStyle = r % 2 === 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(251, 191, 36, 0.16)';
            ctx.fillRect(w * 0.18 + shift, ry, w * 0.64, 1.8);
          }
        }
      } else if (env === 'drive_in') {
        const scrW = 284;
        const scrH = 150;
        const scrX = (w - scrW) / 2 + ox * 0.6;
        const scrY = 34 + oy * 0.5;

        const flicker = 0.24 + 0.05 * Math.sin(t * 7);
        const projGlow = ctx.createRadialGradient(w / 2, scrY + scrH / 2, 20, w / 2, scrY + scrH / 2, 270);
        projGlow.addColorStop(0, `rgba(253, 224, 71, ${flicker})`);
        projGlow.addColorStop(0.5, 'rgba(244, 63, 94, 0.16)');
        projGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = projGlow;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = '#0f172a';
        roundedRectPath(ctx, scrX - 8, scrY - 8, scrW + 16, scrH + 16, 10);
        ctx.fill();

        const filmGrad = ctx.createLinearGradient(scrX, scrY, scrX + scrW, scrY + scrH);
        filmGrad.addColorStop(0, '#311042');
        filmGrad.addColorStop(0.5, '#be185d');
        filmGrad.addColorStop(1, '#f59e0b');
        ctx.fillStyle = filmGrad;
        roundedRectPath(ctx, scrX, scrY, scrW, scrH, 6);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(scrX + scrW * 0.5, scrY + 54, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(scrX + scrW * 0.45, scrY + 95, 12, 0, Math.PI * 2);
        ctx.arc(scrX + scrW * 0.55, scrY + 98, 11, 0, Math.PI * 2);
        ctx.fill();
        roundedRectPath(ctx, scrX + scrW * 0.38, scrY + 108, 68, 40, 14);
        ctx.fill();
      } else if (env === 'cafe_window') {
        ctx.fillStyle = '#1c0f1d';
        ctx.fillRect(0, 0, w, h);

        const winGrad = ctx.createLinearGradient(0, 20, 0, h * 0.75);
        winGrad.addColorStop(0, '#0c122e');
        winGrad.addColorStop(1, '#2b1338');
        ctx.fillStyle = winGrad;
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

      for (let i = 1; i <= 15; i++) {
        const u = i / 16;
        const bx = u * w + ox * 0.8;
        const by = 18 + 4 * u * (1 - u) * 40;
        const pulse = 0.65 + 0.35 * Math.sin(t * 3 + i);
        ctx.fillStyle = i % 2 === 0 ? `rgba(253, 224, 71, ${pulse})` : `rgba(251, 113, 133, ${pulse})`;
        ctx.shadowColor = i % 2 === 0 ? '#fbbf24' : '#f43f5e';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(bx, by + 4, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawFireworks(ctx, w, h, t) {
      const bursts = [
        { x: w * 0.2, y: h * 0.24, c: '#fbbf24', offset: 0 },
        { x: w * 0.78, y: h * 0.2, c: '#f43f5e', offset: 1.7 },
        { x: w * 0.5, y: h * 0.16, c: '#38bdf8', offset: 3.1 }
      ];
      ctx.save();
      bursts.forEach(b => {
        const cycle = (t * 0.7 + b.offset) % 2.4;
        if (cycle > 1.6) return;
        const radius = cycle * 44;
        ctx.globalAlpha = Math.max(0, 1 - cycle / 1.6);
        ctx.strokeStyle = b.c;
        ctx.lineWidth = 2;
        for (let r = 0; r < 16; r++) {
          const ang = (Math.PI * 2 * r) / 16;
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(ang) * (radius * 0.25), b.y + Math.sin(ang) * (radius * 0.25));
          ctx.lineTo(b.x + Math.cos(ang) * radius, b.y + Math.sin(ang) * radius);
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    _drawSubject(ctx, w, h, pal, t, ox, oy) {
      const subj = this.config.subject;
      const breath = Math.sin(t * 2.1) * 2.2;

      if (subj === 'couple_closeup') {
        this._drawAnimeCloseupCouple(ctx, w, h, pal, t, breath, ox, oy);
      } else if (subj === 'couple_back_view') {
        this._drawCoupleSceneryView(ctx, w, h, pal, breath, ox, oy);
      } else if (subj === 'car_interior') {
        this._drawCarInteriorCouple(ctx, w, h, pal, breath, ox, oy);
      } else if (subj === 'hands_promise') {
        this._drawHandsPromise(ctx, w, h, pal, t, ox, oy);
      }

      if (this.config.emote) {
        this._drawAnimeEmote(ctx, w, h, t, ox, oy);
      }
    }

    _drawAnimeCloseupCouple(ctx, w, h, pal, t, breath, ox, oy) {
      const closeShift = (this.config.closeness || 0) * 26;
      const leftX = w * 0.34 + closeShift + ox;
      const rightX = w * 0.66 - closeShift + ox;
      const baseY = h * 0.56 + breath + oy;
      const expr = this.config.expression;

      const glowL = ctx.createRadialGradient(leftX, baseY - 10, 10, leftX, baseY - 10, 148);
      glowL.addColorStop(0, pal.haze);
      glowL.addColorStop(1, 'transparent');
      ctx.fillStyle = glowL;
      ctx.fillRect(0, 0, w * 0.55, h);

      const glowR = ctx.createRadialGradient(rightX, baseY - 10, 10, rightX, baseY - 10, 148);
      glowR.addColorStop(0, 'rgba(244, 114, 182, 0.24)');
      glowR.addColorStop(1, 'transparent');
      ctx.fillStyle = glowR;
      ctx.fillRect(w * 0.45, 0, w * 0.55, h);

      // --- ÉL (Izquierda) ---
      ctx.save();
      ctx.translate(leftX, baseY);

      const coatGradL = ctx.createLinearGradient(0, 44, 0, 140);
      coatGradL.addColorStop(0, '#1e293b');
      coatGradL.addColorStop(1, '#090d1a');
      ctx.fillStyle = coatGradL;
      ctx.strokeStyle = pal.rimLeft;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-78, 140);
      ctx.quadraticCurveTo(-72, 54, -22, 46);
      ctx.lineTo(24, 46);
      ctx.quadraticCurveTo(68, 56, 76, 140);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2c6b8';
      ctx.fillRect(-13, 18, 26, 34);
      ctx.fillStyle = 'rgba(130, 88, 78, 0.35)';
      ctx.beginPath();
      ctx.ellipse(2, 24, 13, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f3d9ca';
      ctx.beginPath();
      ctx.moveTo(-34, -36);
      ctx.quadraticCurveTo(-38, 12, -8, 26);
      ctx.quadraticCurveTo(22, 34, 34, 12);
      ctx.quadraticCurveTo(40, -10, 34, -36);
      ctx.closePath();
      ctx.fill();

      const hairSway = Math.sin(t * 2.6) * 2;
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(-2, -34, 42, Math.PI * 0.92, Math.PI * 0.08);
      ctx.lineTo(42 + hairSway, -12);
      ctx.lineTo(24, -22);
      ctx.lineTo(18 + hairSway, -4);
      ctx.lineTo(2, -20);
      ctx.lineTo(-16, -6);
      ctx.lineTo(-38, -14);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-2, -36, 30, Math.PI * 1.15, Math.PI * 1.65);
      ctx.stroke();

      // Ceja dibujada después del flequillo con sutil transparencia estilo anime
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, -21);
      ctx.lineTo(25, expr === 'playful' ? -24 : -20);
      ctx.stroke();
      ctx.restore();

      this._drawAnimeEye(ctx, 18, -12, '#38bdf8', 1, this.isBlinking);

      ctx.strokeStyle = '#9f6b5c';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      if (expr === 'playful') {
        ctx.arc(17, 9, 9, 0.08 * Math.PI, 0.78 * Math.PI);
      } else {
        ctx.arc(16, 10, 8, 0.15 * Math.PI, 0.75 * Math.PI);
      }
      ctx.stroke();
      ctx.restore();

      // --- ELLA (Derecha) ---
      ctx.save();
      ctx.translate(rightX, baseY + 6);

      const girlSway = Math.sin(t * 2.4 + 1) * 2.5;
      ctx.fillStyle = '#1e1326';
      ctx.beginPath();
      ctx.arc(2, -32, 41, Math.PI * 0.9, Math.PI * 0.1);
      ctx.quadraticCurveTo(54 + girlSway, 45, 48 + girlSway, 135);
      ctx.lineTo(-42, 135);
      ctx.quadraticCurveTo(-48, 45, -38, -22);
      ctx.closePath();
      ctx.fill();

      const coatGradR = ctx.createLinearGradient(0, 44, 0, 135);
      coatGradR.addColorStop(0, '#3b1847');
      coatGradR.addColorStop(1, '#180921');
      ctx.fillStyle = coatGradR;
      ctx.strokeStyle = pal.rimRight;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-68, 135);
      ctx.quadraticCurveTo(-60, 52, -18, 44);
      ctx.lineTo(20, 44);
      ctx.quadraticCurveTo(62, 52, 70, 135);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e6c8b8';
      ctx.fillRect(-11, 16, 22, 32);
      ctx.fillStyle = 'rgba(130, 88, 78, 0.32)';
      ctx.beginPath();
      ctx.ellipse(-2, 22, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f6ddd0';
      ctx.beginPath();
      ctx.moveTo(32, -34);
      ctx.quadraticCurveTo(35, 10, 8, 24);
      ctx.quadraticCurveTo(-20, 32, -31, 10);
      ctx.quadraticCurveTo(-36, -12, -30, -34);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#271933';
      ctx.beginPath();
      ctx.arc(2, -34, 39, Math.PI * 0.95, Math.PI * 0.05);
      ctx.lineTo(34, -8);
      ctx.lineTo(14, -18);
      ctx.lineTo(-4, -8);
      ctx.lineTo(-22, -18);
      ctx.lineTo(-34, -10);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(251, 113, 133, 0.45)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(2, -36, 28, Math.PI * 1.25, Math.PI * 1.75);
      ctx.stroke();

      if (this.config.blush || expr === 'blush' || expr === 'tender') {
        ctx.fillStyle = expr === 'blush' ? 'rgba(244, 63, 94, 0.5)' : 'rgba(244, 63, 94, 0.34)';
        ctx.beginPath();
        ctx.ellipse(-15, 2, 10, 5, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#3b244a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-23, -19);
      ctx.lineTo(-9, expr === 'tender' ? -22 : -20);
      ctx.stroke();
      ctx.restore();

      this._drawAnimeEye(ctx, -16, -11, '#fbbf24', -1, this.isBlinking);

      ctx.strokeStyle = '#a86464';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      if (expr === 'surprised') {
        ctx.arc(-14, 10, 3.2, 0, Math.PI * 2);
      } else {
        ctx.arc(-14, 9, 7, 0.25 * Math.PI, 0.85 * Math.PI);
      }
      ctx.stroke();
      ctx.restore();
    }

    _drawAnimeEmote(ctx, w, h, t, ox, oy) {
      const type = this.config.emote;
      const cx = w * 0.5 + ox;
      const cy = h * 0.26 + oy;
      const bob = Math.sin(t * 4) * 5;

      ctx.save();
      if (type === 'hearts') {
        const offsets = [[-36, -6], [0, -18], [36, -4]];
        offsets.forEach(([dx, dy], i) => {
          const s = 0.85 + 0.2 * Math.sin(t * 5 + i);
          ctx.save();
          ctx.translate(cx + dx, cy + dy + bob * (i % 2 === 0 ? 1 : -1));
          ctx.scale(s, s);
          ctx.fillStyle = '#fb7185';
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(0, 4);
          ctx.bezierCurveTo(-8, -4, -14, 4, 0, 14);
          ctx.bezierCurveTo(14, 4, 8, -4, 0, 4);
          ctx.fill();
          ctx.restore();
        });
      } else if (type === 'sparkles') {
        const pts = [[-52, 4], [52, -6], [0, -20]];
        pts.forEach(([dx, dy], i) => {
          const r = 8 + Math.sin(t * 6 + i) * 3;
          ctx.strokeStyle = '#fde047';
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 12;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx + dx - r, cy + dy);
          ctx.lineTo(cx + dx + r, cy + dy);
          ctx.moveTo(cx + dx, cy + dy - r);
          ctx.lineTo(cx + dx, cy + dy + r);
          ctx.stroke();
        });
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

    _drawAnimeEye(ctx, x, y, irisColor, dir, closed) {
      ctx.save();
      ctx.translate(x, y);
      if (closed) {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        ctx.restore();
        return;
      }

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.6, 5.6, 0, 0, Math.PI * 2);
      ctx.fill();

      const irisGrad = ctx.createRadialGradient(dir * 1.2, -1, 1, dir * 1.2, 0, 5.2);
      irisGrad.addColorStop(0, '#ffffff');
      irisGrad.addColorStop(0.35, irisColor);
      irisGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(dir * 1.2, 0, 4.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.arc(0, 0, 7.6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(dir * 2.5, -1.9, 1.7, 0, Math.PI * 2);
      ctx.arc(-dir * 1.4, 1.6, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawCoupleSceneryView(ctx, w, h, pal, breath, ox, oy) {
      const cx = w * 0.5 + ox;
      const baseY = h * 0.72 + breath + oy;

      const halo = ctx.createRadialGradient(cx, baseY - 20, 12, cx, baseY - 20, 140);
      halo.addColorStop(0, pal.haze);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.fillRect(cx - 160, baseY - 140, 320, 220);

      ctx.fillStyle = '#0b1024';
      ctx.strokeStyle = pal.rimLeft;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx - 34, baseY - 42, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      roundedRectPath(ctx, cx - 68, baseY - 18, 66, 115, 22);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = pal.rimRight;
      ctx.beginPath();
      ctx.arc(cx + 28, baseY - 36, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      roundedRectPath(ctx, cx - 2, baseY - 14, 62, 110, 22);
      ctx.fill();
      ctx.stroke();

      if (this.config.holdingHands) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 6, baseY + 34);
        ctx.lineTo(cx + 6, baseY + 34);
        ctx.stroke();
      }
    }

    _drawCarInteriorCouple(ctx, w, h, pal, breath, ox, oy) {
      const cx = w * 0.5 + ox;
      const baseY = h * 0.76 + breath + oy;

      ctx.fillStyle = '#070917';
      roundedRectPath(ctx, cx - 95, baseY - 46, 72, 130, 18);
      roundedRectPath(ctx, cx + 23, baseY - 42, 72, 126, 18);
      ctx.fill();

      ctx.strokeStyle = pal.rimLeft;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx - 58, baseY - 56, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = pal.rimRight;
      ctx.beginPath();
      ctx.arc(cx + 56, baseY - 50, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#05060f';
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, w, h);

      ctx.fillStyle = '#0a0d1f';
      ctx.fillRect(0, h - 38, w, 38);

      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      roundedRectPath(ctx, cx - 64, h - 30, 128, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FM EN VIVO • PEDRODJ', cx, h - 17);
    }

    _drawHandsPromise(ctx, w, h, pal, t, ox, oy) {
      const cx = w * 0.5 + ox;
      const cy = h * 0.54 + oy;
      const pulse = 1 + Math.sin(t * 3) * 0.08;

      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 170 * pulse);
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.34)');
      glow.addColorStop(0.5, pal.haze);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#e2c6b8';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.84);
      ctx.quadraticCurveTo(w * 0.32, h * 0.62, cx - 12, cy);
      ctx.stroke();

      ctx.strokeStyle = '#f6ddd0';
      ctx.beginPath();
      ctx.moveTo(w * 0.86, h * 0.84);
      ctx.quadraticCurveTo(w * 0.68, h * 0.62, cx + 12, cy);
      ctx.stroke();

      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 24 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('∞', cx, cy + 1);
      ctx.restore();
    }

    _drawParticles(ctx, w, h, pal, t, ox) {
      const mode = this.config.particles;
      for (const p of this.floatingParticles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * 1.5 + p.phase) * 0.25;
        if (p.y < -20) {
          p.y = h + 15;
          p.x = (p.x + 97) % w;
        }

        const drawX = p.x + ox * 0.7;
        ctx.save();
        if (mode === 'lanterns') {
          ctx.translate(drawX, p.y);
          ctx.fillStyle = p.warm ? '#fbbf24' : '#fb7185';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 14;
          roundedRectPath(ctx, -7, -9, 14, 18, 4);
          ctx.fill();
        } else if (mode === 'petals') {
          ctx.translate(drawX, p.y);
          ctx.rotate(t + p.phase);
          ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r + 2, p.r * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + p.phase));
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.warm ? pal.warm : pal.accent;
          ctx.shadowColor = p.warm ? pal.warm : pal.accent;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(drawX, p.y, p.r * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawForeground(ctx, w, h, pal, t, ox) {
      const env = this.config.environment;

      if (env === 'drive_in') {
        // Gotas de lluvia resbalando suavemente por el parabrisas
        ctx.save();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.lineWidth = 1.4;
        for (const d of this.rainDrops) {
          d.y += d.speed;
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
        // Dos tazas humeantes en primer plano sobre la mesa
        const mugs = [w * 0.24 + ox, w * 0.76 + ox];
        mugs.forEach((mx, idx) => {
          const my = h - 42;
          ctx.save();
          ctx.fillStyle = idx === 0 ? '#1e293b' : '#4c1d3d';
          roundedRectPath(ctx, mx - 16, my - 18, 32, 24, 6);
          ctx.fill();

          // Vapor ondulante
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx - 4, my - 24);
          ctx.quadraticCurveTo(mx + Math.sin(t * 2 + idx) * 8, my - 36, mx - 2, my - 48);
          ctx.stroke();
          ctx.restore();
        });
      }
    }

    _drawPostProcessing(ctx, w, h) {
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.68);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(3, 4, 12, 0.58)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      if (this.config.cinemaBars) {
        ctx.fillStyle = 'rgba(4, 5, 14, 0.88)';
        ctx.fillRect(0, 0, w, 14);
        ctx.fillRect(0, h - 14, w, 14);
      }
    }
  }

  // =========================================================================
  // 2. RENDERIZADOR DE BANNERS DE EMISORAS EN VIVO (v3.0 — Audio Reactivo)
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
      this.ctx = canvas.getContext('2d');
      this.logicalWidth = options.width || canvas.width || 680;
      this.logicalHeight = options.height || canvas.height || 235;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.logicalWidth * this.dpr);
      this.canvas.height = Math.round(this.logicalHeight * this.dpr);

      this.startTime = performance.now();
      this.rafId = null;
      this.isVisible = true;

      // Audio reactivo (AnalyserNode opcional)
      this.analyser = null;
      this._freqData = null;

      // Efecto de interferencia FM al sintonizar
      this._staticUntil = 0;

      // Callbacks interactivos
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

        // Zona de los 9 segmentos inferiores
        if (my >= 196 && my <= 220 && mx >= 30 && mx <= this.logicalWidth - 30) {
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

        // Zona de arte derecho (tocar vinilo/espectro para Play/Pausa)
        if (mx >= this.logicalWidth - 190 && my <= 150) {
          if (typeof this.onTogglePlay === 'function') {
            this.onTogglePlay();
          }
        }
      };

      this.canvas.style.cursor = 'pointer';
      this.canvas.addEventListener('click', this._onCanvasClick);

      this.start();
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
        return { bass: 0.12, bands: new Array(12).fill(0.12) };
      }

      if (this.analyser && this._freqData) {
        this.analyser.getByteFrequencyData(this._freqData);
        let bassSum = 0;
        for (let i = 0; i < 6; i++) bassSum += this._freqData[i];
        const bass = bassSum / (6 * 255);

        if (bass > 0.02) {
          const bands = [];
          const step = Math.max(1, Math.floor(this._freqData.length / 24));
          for (let b = 0; b < 12; b++) {
            bands.push(this._freqData[b * step] / 255);
          }
          return { bass, bands };
        }
      }

      // Fallback rítmico si aún no hay flujo FFT
      const bass = 0.25 + 0.55 * Math.abs(Math.sin(t * 5.2));
      const bands = Array.from({ length: 12 }, (_, i) => 0.18 + 0.65 * Math.abs(Math.sin(t * 7 + i * 0.85)));
      return { bass, bands };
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
      const st = this.state;
      const theme = GENRE_THEMES[st.genre] || GENRE_THEMES.perreo;
      const energy = this._getAudioEnergy(t);

      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, w, h);

      // Fondo degradado por género
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, theme.bg1);
      bg.addColorStop(0.55, theme.bg2);
      bg.addColorStop(1, theme.bg3);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Arte animado reactivo a la derecha
      this._drawGenreArtwork(ctx, w, h, st.genre, theme, t, st.isPlaying, energy);

      // Barra superior: EN VIVO + Frecuencia + Género
      const livePulse = st.isPlaying ? (0.55 + 0.45 * Math.sin(t * 5)) : 0.4;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      roundedRectPath(ctx, 18, 16, 152, 26, 13);
      ctx.fill();

      ctx.fillStyle = st.isPlaying ? `rgba(239, 68, 68, ${livePulse})` : '#94a3b8';
      ctx.beginPath();
      ctx.arc(33, 29, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${st.isPlaying ? 'EN VIVO' : 'EN ESPERA'} • ${st.freq}`, 44, 33);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      roundedRectPath(ctx, 180, 16, 214, 26, 13);
      ctx.fill();
      ctx.fillStyle = theme.highlight;
      ctx.font = 'bold 10px Plus Jakarta Sans, sans-serif';
      this._drawFittedText(ctx, theme.badgeText, 192, 33, 192);

      // Título de emisora ajustado al espacio izquierdo
      const leftMaxW = w - 220;
      ctx.save();
      ctx.shadowColor = theme.primary;
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 30px Cinzel, serif';
      this._drawFittedText(ctx, st.name.toUpperCase(), 20, 82, leftMaxW);
      ctx.restore();

      // Eslogan con truncado seguro
      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'italic 500 13.5px Plus Jakarta Sans, sans-serif';
      this._drawFittedText(ctx, `«${st.slogan}»`, 20, 106, leftMaxW);

      // Pastilla "Presentada por: PedroDJ"
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.strokeStyle = theme.secondary;
      ctx.lineWidth = 1.2;
      roundedRectPath(ctx, 20, 118, 224, 26, 13);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText(`🎙️ Presentada por: ${st.presenter}`, 32, 135);

      // Caja inferior de transmisión actual + 9 segmentos
      ctx.fillStyle = 'rgba(6, 8, 20, 0.82)';
      roundedRectPath(ctx, 18, 156, w - 36, 64, 14);
      ctx.fill();

      const isTalk = st.blockType === 'intermedio';
      ctx.fillStyle = isTalk ? '#fde047' : theme.primary;
      ctx.font = 'bold 10.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText(
        isTalk ? '🎙️ INTERMEDIO DE LOCUCIÓN (CORTINA ACTIVA)' : '🎵 CANCIÓN AL AIRE',
        30,
        175
      );

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px Plus Jakarta Sans, sans-serif';
      this._drawMarqueeText(ctx, st.nowPlayingTitle, 30, 194, w - 135, t);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`${formatTimeMMSS(st.elapsedSec)} / ${formatTimeMMSS(st.durationSec)}`, w - 30, 175);
      ctx.textAlign = 'left';

      // Barra segmentada de los 9 bloques del programa
      const barX = 30;
      const barY = 204;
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

      // Interferencia CRT/FM breve al cambiar de emisora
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
        const sy = Math.random() * h;
        const sh = 2 + Math.random() * 6;
        ctx.fillRect(0, sy, w, sh);
      }
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fillRect(0, Math.random() * h, w, 10);
      ctx.restore();
    }

    _drawGenreArtwork(ctx, w, h, genre, theme, t, isPlaying, energy) {
      const cx = w - 115;
      const cy = 84;
      const beat = energy.bass;

      ctx.save();
      if (genre === 'perreo') {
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
      } else if (genre === 'pop') {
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
      } else if (genre === 'merengue') {
        const sun = ctx.createRadialGradient(cx, cy, 6, cx, cy, 66);
        sun.addColorStop(0, 'rgba(251, 191, 36, 0.48)');
        sun.addColorStop(1, 'transparent');
        ctx.fillStyle = sun;
        ctx.beginPath();
        ctx.arc(cx, cy, 66, 0, Math.PI * 2);
        ctx.fill();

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
        const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 64);
        glow.addColorStop(0, 'rgba(251, 113, 133, 0.38)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 64, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde68a';
        ctx.shadowColor = '#fb7185';
        ctx.shadowBlur = 16;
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

  global.AnimeArtEngine = {
    mount(canvasOrId, config = {}) {
      const el = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
      if (!el) return null;
      const preset = config.preset ? (SCENE_PRESETS[config.preset] || {}) : {};
      return new SceneRenderer(el, { ...preset, ...config });
    },
    mountBanner(canvasOrId, options = {}) {
      const el = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
      if (!el) return null;
      return new RadioBannerRenderer(el, options);
    },
    presets: SCENE_PRESETS
  };
})(window);