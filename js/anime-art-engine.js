/**
 * AnimeArtEngine v1.0
 * Motor de ilustración procedural estilo Anime / Webtoon Lo-Fi con iluminación atmosférica,
 * renderizado HiDPI, animación en tiempo real y composiciones románticas.
 */
(function (global) {
  'use strict';

  // Generador pseudoaleatorio determinista (evita parpadeos entre frames)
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

  const PALETTES = {
    starlight: {
      skyTop: '#06071a',
      skyMid: '#131842',
      skyBottom: '#2d1b4e',
      accent: '#38bdf8',
      warm: '#fbbf24',
      rimLeft: '#38bdf8',
      rimRight: '#f472b6',
      haze: 'rgba(56, 189, 248, 0.16)'
    },
    drive_in_sunset: {
      skyTop: '#0b0620',
      skyMid: '#2b1045',
      skyBottom: '#6b1d4a',
      accent: '#fb7185',
      warm: '#fde047',
      rimLeft: '#60a5fa',
      rimRight: '#fb7185',
      haze: 'rgba(251, 113, 133, 0.2)'
    },
    lantern_velitas: {
      skyTop: '#090518',
      skyMid: '#260d2e',
      skyBottom: '#591c27',
      accent: '#fbbf24',
      warm: '#fb923c',
      rimLeft: '#fbbf24',
      rimRight: '#fb7185',
      haze: 'rgba(251, 191, 36, 0.22)'
    },
    cafe_cozy: {
      skyTop: '#120a18',
      skyMid: '#2b1726',
      skyBottom: '#4a252c',
      accent: '#f59e0b',
      warm: '#fde68a',
      rimLeft: '#fbbf24',
      rimRight: '#f43f5e',
      haze: 'rgba(245, 158, 11, 0.18)'
    },
    aurora_infinite: {
      skyTop: '#040b1a',
      skyMid: '#0c2340',
      skyBottom: '#1e1b4b',
      accent: '#34d399',
      warm: '#38bdf8',
      rimLeft: '#34d399',
      rimRight: '#818cf8',
      haze: 'rgba(52, 211, 153, 0.18)'
    }
  };

  class SceneRenderer {
    constructor(canvas, initialConfig = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.logicalWidth = initialConfig.width || canvas.width || 680;
      this.logicalHeight = initialConfig.height || canvas.height || 340;
      this.dpr = 1;
      this.rafId = null;
      this.isVisible = true;
      this.startTime = performance.now();
      this.blinkTimer = 0;
      this.isBlinking = false;

      this.config = {
        palette: 'starlight',
        environment: 'city_lake',     // 'city_lake' | 'mountain_overlook' | 'drive_in' | 'cafe_window' | 'deep_sky'
        subject: 'couple_closeup',    // 'couple_closeup' | 'couple_back_view' | 'car_interior' | 'hands_promise' | 'none'
        particles: 'fireflies',       // 'fireflies' | 'lanterns' | 'petals' | 'stars_shooting' | 'steam'
        moon: true,
        milkyWay: true,
        fairyLights: false,
        fireworks: false,
        constellation: false,
        cinemaBars: true,
        blush: true,
        eyeContact: true,
        holdingHands: false,
        seed: 20261206,
        customOverlay: null,
        ...initialConfig
      };

      this._setupHiDPI();
      this._buildStaticCache();
      this._bindVisibility();
      this.start();
    }

    _setupHiDPI() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.logicalWidth * this.dpr);
      this.canvas.height = Math.round(this.logicalHeight * this.dpr);
    }

    _bindVisibility() {
      if ('IntersectionObserver' in window) {
        this._observer = new IntersectionObserver((entries) => {
          this.isVisible = entries[0].isIntersecting;
        }, { threshold: 0.05 });
        this._observer.observe(this.canvas);
      }
    }

    setScene(newConfig = {}) {
      const prevSeed = this.config.seed;
      this.config = { ...this.config, ...newConfig };
      if (newConfig.seed !== undefined && newConfig.seed !== prevSeed) {
        this._buildStaticCache();
      }
    }

    _buildStaticCache() {
      const rand = mulberry32(this.config.seed);
      const w = this.logicalWidth;
      const h = this.logicalHeight;

      this.stars = Array.from({ length: 75 }, () => ({
        x: rand() * w,
        y: rand() * (h * 0.68),
        r: 0.6 + rand() * 1.7,
        phase: rand() * Math.PI * 2,
        speed: 1.5 + rand() * 2.5,
        tint: rand() > 0.75 ? '#fde047' : (rand() > 0.5 ? '#bae6fd' : '#ffffff')
      }));

      this.buildings = Array.from({ length: 22 }, (_, i) => {
        const bw = 26 + rand() * 34;
        const bh = 36 + rand() * 78;
        const windows = [];
        for (let wy = 10; wy < bh - 12; wy += 11) {
          for (let wx = 6; wx < bw - 8; wx += 9) {
            if (rand() > 0.45) {
              windows.push({
                wx,
                wy,
                color: rand() > 0.3 ? 'rgba(253, 224, 71, 0.55)' : 'rgba(56, 189, 248, 0.45)'
              });
            }
          }
        }
        return {
          x: i * (w / 20) - 10,
          w: bw,
          h: bh,
          windows
        };
      });

      this.floatingParticles = Array.from({ length: 26 }, () => ({
        x: rand() * w,
        y: rand() * h,
        r: 2 + rand() * 4.5,
        vy: -(0.25 + rand() * 0.65),
        vx: (rand() - 0.5) * 0.35,
        phase: rand() * Math.PI * 2,
        warm: rand() > 0.45
      }));
    }

    start() {
      if (this.rafId) return;
      const loop = (now) => {
        this.rafId = requestAnimationFrame(loop);
        if (!this.isVisible) return;
        const t = (now - this.startTime) * 0.001;
        this._updateBlink();
        this.render(t);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this._observer) this._observer.disconnect();
    }

    _updateBlink() {
      this.blinkTimer += 1;
      if (!this.isBlinking && this.blinkTimer > 210) {
        this.isBlinking = true;
        this.blinkTimer = 0;
      } else if (this.isBlinking && this.blinkTimer > 9) {
        this.isBlinking = false;
        this.blinkTimer = 0;
      }
    }

    render(t) {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.logicalHeight;
      const pal = PALETTES[this.config.palette] || PALETTES.starlight;

      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Cielo + Vía Láctea + Luna
      this._drawSky(ctx, w, h, pal, t);

      // 2. Entorno de fondo
      this._drawEnvironment(ctx, w, h, pal, t);

      // 3. Guirnaldas o fuegos artificiales si están activos
      if (this.config.fireworks) this._drawFireworks(ctx, w, h, t);
      if (this.config.fairyLights) this._drawFairyLights(ctx, w, t);

      // 4. Sujeto principal (Pareja, Primer Plano, Manos o Interior de Auto)
      this._drawSubject(ctx, w, h, pal, t);

      // 5. Partículas atmosféricas y Bokeh
      this._drawParticles(ctx, w, h, pal, t);

      // 6. Hook personalizado opcional para objetos específicos de cada día
      if (typeof this.config.customOverlay === 'function') {
        this.config.customOverlay(ctx, w, h, t, pal);
      }

      // 7. Viñeta cinematográfica y barras panorámicas
      this._drawPostProcessing(ctx, w, h);

      ctx.restore();
    }

    _drawSky(ctx, w, h, pal, t) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, pal.skyTop);
      grad.addColorStop(0.55, pal.skyMid);
      grad.addColorStop(1, pal.skyBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Banda diagonal de Vía Láctea
      if (this.config.milkyWay) {
        ctx.save();
        ctx.translate(w * 0.5, h * 0.35);
        ctx.rotate(-0.32);
        const mwGrad = ctx.createLinearGradient(0, -55, 0, 55);
        mwGrad.addColorStop(0, 'transparent');
        mwGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.11)');
        mwGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = mwGrad;
        ctx.fillRect(-w, -55, w * 2, 110);
        ctx.restore();
      }

      // Estrellas centelleantes
      for (const s of this.stars) {
        const alpha = 0.25 + 0.75 * Math.abs(Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Constelación Infinito + Corazón en el cielo
      if (this.config.constellation) {
        this._drawConstellation(ctx, w, h, t);
      }

      // Luna luminosa con halo atmosférico
      if (this.config.moon) {
        const mx = w * 0.8;
        const my = h * 0.22;
        const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 95);
        halo.addColorStop(0, 'rgba(254, 249, 195, 0.48)');
        halo.addColorStop(0.45, 'rgba(186, 230, 253, 0.14)');
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, 95, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(mx, my, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawConstellation(ctx, w, h, t) {
      const cx = w * 0.32;
      const cy = h * 0.24;
      const pts = [
        [cx - 48, cy - 12], [cx - 24, cy - 22], [cx, cy],
        [cx + 24, cy - 22], [cx + 48, cy - 12], [cx + 24, cy + 16],
        [cx, cy], [cx - 24, cy + 16], [cx - 48, cy - 12]
      ];
      ctx.save();
      ctx.strokeStyle = `rgba(125, 211, 252, ${0.42 + 0.2 * Math.sin(t * 2)})`;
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

    _drawEnvironment(ctx, w, h, pal, t) {
      const env = this.config.environment;

      // Montañas lejanas en todos los exteriores
      if (env !== 'cafe_window') {
        ctx.fillStyle = 'rgba(15, 12, 36, 0.72)';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.64);
        ctx.quadraticCurveTo(w * 0.22, h * 0.46, w * 0.45, h * 0.62);
        ctx.quadraticCurveTo(w * 0.72, h * 0.44, w, h * 0.6);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      }

      if (env === 'city_lake' || env === 'mountain_overlook') {
        const horizonY = env === 'city_lake' ? h * 0.74 : h * 0.84;

        // Silueta de ciudad iluminada
        for (const b of this.buildings) {
          ctx.fillStyle = '#09071a';
          ctx.fillRect(b.x, horizonY - b.h, b.w, b.h);
          for (const win of b.windows) {
            ctx.fillStyle = win.color;
            ctx.fillRect(b.x + win.wx, horizonY - b.h + win.wy, 4, 4);
          }
        }

        // Reflejos en el agua si es city_lake
        if (env === 'city_lake') {
          const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
          waterGrad.addColorStop(0, '#090d24');
          waterGrad.addColorStop(1, '#040612');
          ctx.fillStyle = waterGrad;
          ctx.fillRect(0, horizonY, w, h - horizonY);

          for (let r = 0; r < 18; r++) {
            const ry = horizonY + 6 + r * 5;
            const shift = Math.sin(t * 2.2 + r) * 14;
            ctx.fillStyle = r % 2 === 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(251, 191, 36, 0.16)';
            ctx.fillRect(w * 0.18 + shift, ry, w * 0.64, 1.8);
          }
        }
      } else if (env === 'drive_in') {
        // Pantalla gigante de autocine iluminando la escena
        const scrW = 280;
        const scrH = 148;
        const scrX = (w - scrW) / 2;
        const scrY = 34;

        // Halo de luz proyectada desde la pantalla
        const projGlow = ctx.createRadialGradient(w / 2, scrY + scrH / 2, 20, w / 2, scrY + scrH / 2, 250);
        projGlow.addColorStop(0, 'rgba(253, 224, 71, 0.25)');
        projGlow.addColorStop(0.5, 'rgba(244, 63, 94, 0.14)');
        projGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = projGlow;
        ctx.fillRect(0, 0, w, h);

        // Estructura de la pantalla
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

        // Escena romántica dentro de la pantalla de cine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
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
        // Interior acogedor de cafetería nocturna
        ctx.fillStyle = '#1c0f1d';
        ctx.fillRect(0, 0, w, h);

        // Ventanal grande con luces bokeh afuera
        const winGrad = ctx.createLinearGradient(0, 20, 0, h * 0.75);
        winGrad.addColorStop(0, '#0c122e');
        winGrad.addColorStop(1, '#2b1338');
        ctx.fillStyle = winGrad;
        roundedRectPath(ctx, 40, 22, w - 80, h * 0.68, 16);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 6;
        ctx.stroke();

        // Mesa de madera en primer plano
        ctx.fillStyle = '#291518';
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(0, h * 0.78, w, 2);
      }
    }

    _drawFairyLights(ctx, w, t) {
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.quadraticCurveTo(w * 0.5, 58, w, 18);
      ctx.stroke();

      for (let i = 1; i <= 15; i++) {
        const u = i / 16;
        const bx = u * w;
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

    _drawSubject(ctx, w, h, pal, t) {
      const subj = this.config.subject;
      const breath = Math.sin(t * 2.1) * 2.2;

      if (subj === 'couple_closeup') {
        this._drawAnimeCloseupCouple(ctx, w, h, pal, t, breath);
      } else if (subj === 'couple_back_view') {
        this._drawCoupleSceneryView(ctx, w, h, pal, breath);
      } else if (subj === 'car_interior') {
        this._drawCarInteriorCouple(ctx, w, h, pal, breath);
      } else if (subj === 'hands_promise') {
        this._drawHandsPromise(ctx, w, h, pal, t);
      }
    }

    _drawAnimeCloseupCouple(ctx, w, h, pal, t, breath) {
      const leftX = w * 0.34;
      const rightX = w * 0.66;
      const baseY = h * 0.56 + breath;

      // Auras de contraluz detrás de cada personaje
      const glowL = ctx.createRadialGradient(leftX, baseY - 10, 10, leftX, baseY - 10, 145);
      glowL.addColorStop(0, pal.haze);
      glowL.addColorStop(1, 'transparent');
      ctx.fillStyle = glowL;
      ctx.fillRect(0, 0, w * 0.55, h);

      const glowR = ctx.createRadialGradient(rightX, baseY - 10, 10, rightX, baseY - 10, 145);
      glowR.addColorStop(0, 'rgba(244, 114, 182, 0.22)');
      glowR.addColorStop(1, 'transparent');
      ctx.fillStyle = glowR;
      ctx.fillRect(w * 0.45, 0, w * 0.55, h);

      // --- PERSONAJE IZQUIERDA (ÉL - Estilo anime con cabello claro y ojos azules) ---
      ctx.save();
      ctx.translate(leftX, baseY);

      // Hombros y chaqueta oscura con rim-light azul
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = pal.rimLeft;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-78, 140);
      ctx.quadraticCurveTo(-72, 54, -22, 46);
      ctx.lineTo(24, 46);
      ctx.quadraticCurveTo(68, 56, 76, 140);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cuello
      ctx.fillStyle = '#e2c6b8';
      ctx.fillRect(-13, 18, 26, 34);

      // Cabeza perfil 3/4 mirando hacia la derecha
      ctx.fillStyle = '#f3d9ca';
      ctx.beginPath();
      ctx.moveTo(-34, -36);
      ctx.quadraticCurveTo(-38, 12, -8, 26);
      ctx.quadraticCurveTo(22, 34, 34, 12);
      ctx.quadraticCurveTo(40, -10, 34, -36);
      ctx.closePath();
      ctx.fill();

      // Cabello plateado/blanco estilizado con mechones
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

      // Ojo anime azul brillante
      this._drawAnimeEye(ctx, 18, -12, '#38bdf8', 1, this.isBlinking);

      // Sonrisa sutil
      ctx.strokeStyle = '#9f6b5c';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(16, 10, 8, 0.15 * Math.PI, 0.75 * Math.PI);
      ctx.stroke();
      ctx.restore();

      // --- PERSONAJE DERECHA (ELLA - Perfil 3/4 mirando hacia él) ---
      ctx.save();
      ctx.translate(rightX, baseY + 6);

      // Cabello largo oscuro/castaño cayendo por los hombros
      const girlSway = Math.sin(t * 2.4 + 1) * 2.5;
      ctx.fillStyle = '#1e1326';
      ctx.beginPath();
      ctx.arc(2, -32, 41, Math.PI * 0.9, Math.PI * 0.1);
      ctx.quadraticCurveTo(54 + girlSway, 45, 48 + girlSway, 135);
      ctx.lineTo(-42, 135);
      ctx.quadraticCurveTo(-48, 45, -38, -22);
      ctx.closePath();
      ctx.fill();

      // Hombros con suéter cálido y rim-light rosa
      ctx.fillStyle = '#2d1536';
      ctx.strokeStyle = pal.rimRight;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-68, 135);
      ctx.quadraticCurveTo(-60, 52, -18, 44);
      ctx.lineTo(20, 44);
      ctx.quadraticCurveTo(62, 52, 70, 135);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cuello y rostro suave
      ctx.fillStyle = '#e6c8b8';
      ctx.fillRect(-11, 16, 22, 32);

      ctx.fillStyle = '#f6ddd0';
      ctx.beginPath();
      ctx.moveTo(32, -34);
      ctx.quadraticCurveTo(35, 10, 8, 24);
      ctx.quadraticCurveTo(-20, 32, -31, 10);
      ctx.quadraticCurveTo(-36, -12, -30, -34);
      ctx.closePath();
      ctx.fill();

      // Flequillo suave con brillo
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

      // Rubor cálido en mejilla
      if (this.config.blush) {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.34)';
        ctx.beginPath();
        ctx.ellipse(-15, 2, 10, 5, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ojo anime ámbar/dorado brillante mirando hacia él
      this._drawAnimeEye(ctx, -16, -11, '#fbbf24', -1, this.isBlinking);

      // Sonrisa tierna
      ctx.strokeStyle = '#a86464';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-14, 9, 7, 0.25 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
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

      // Esclerótica
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iris con degradado
      const irisGrad = ctx.createRadialGradient(dir * 1.2, -1, 1, dir * 1.2, 0, 5);
      irisGrad.addColorStop(0, '#ffffff');
      irisGrad.addColorStop(0.35, irisColor);
      irisGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(dir * 1.2, 0, 4.6, 0, Math.PI * 2);
      ctx.fill();

      // Pestaña superior y brillo (catchlight)
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(dir * 2.4, -1.8, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawCoupleSceneryView(ctx, w, h, pal, breath) {
      const cx = w * 0.5;
      const baseY = h * 0.72 + breath;

      // Resplandor detrás de ambos
      const halo = ctx.createRadialGradient(cx, baseY - 20, 12, cx, baseY - 20, 140);
      halo.addColorStop(0, pal.haze);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.fillRect(cx - 160, baseY - 140, 320, 220);

      // Él (izquierda, vista trasera/lateral)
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

      // Ella (derecha, ligeramente inclinada hacia él)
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

    _drawCarInteriorCouple(ctx, w, h, pal, breath) {
      // Siluetas vistas desde el interior del auto mirando hacia la pantalla del autocine
      const cx = w * 0.5;
      const baseY = h * 0.76 + breath;

      // Cabezas y respaldos de asientos
      ctx.fillStyle = '#070917';
      roundedRectPath(ctx, cx - 95, baseY - 46, 72, 130, 18);
      roundedRectPath(ctx, cx + 23, baseY - 42, 72, 126, 18);
      ctx.fill();

      // Silueta Él + Ella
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

      // Marco del parabrisas y tablero con luz de radio FM
      ctx.strokeStyle = '#05060f';
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, w, h);

      ctx.fillStyle = '#0a0d1f';
      ctx.fillRect(0, h - 38, w, 38);

      // Dial luminoso de la radio del carro
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      roundedRectPath(ctx, cx - 54, h - 30, 108, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FM 104.5 • ∞ LOVE', cx, h - 17);
    }

    _drawHandsPromise(ctx, w, h, pal, t) {
      const cx = w * 0.5;
      const cy = h * 0.54;
      const pulse = 1 + Math.sin(t * 3) * 0.08;

      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 170 * pulse);
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.34)');
      glow.addColorStop(0.5, pal.haze);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Antebrazo izquierdo (Él)
      ctx.strokeStyle = '#e2c6b8';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.84);
      ctx.quadraticCurveTo(w * 0.32, h * 0.62, cx - 12, cy);
      ctx.stroke();

      // Antebrazo derecho (Ella)
      ctx.strokeStyle = '#f6ddd0';
      ctx.beginPath();
      ctx.moveTo(w * 0.86, h * 0.84);
      ctx.quadraticCurveTo(w * 0.68, h * 0.62, cx + 12, cy);
      ctx.stroke();

      // Hilo luminoso infinito uniendo ambos meñiques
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

    _drawParticles(ctx, w, h, pal, t) {
      const mode = this.config.particles;
      for (const p of this.floatingParticles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * 1.5 + p.phase) * 0.25;
        if (p.y < -20) {
          p.y = h + 15;
          p.x = (p.x + 97) % w;
        }

        ctx.save();
        if (mode === 'lanterns') {
          ctx.translate(p.x, p.y);
          ctx.fillStyle = p.warm ? '#fbbf24' : '#fb7185';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 14;
          roundedRectPath(ctx, -7, -9, 14, 18, 4);
          ctx.fill();
        } else if (mode === 'petals') {
          ctx.translate(p.x, p.y);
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
          ctx.arc(p.x, p.y, p.r * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawPostProcessing(ctx, w, h) {
      // Viñeta suave
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.68);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(3, 4, 12, 0.58)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Barras cinematográficas estilo anime/película
      if (this.config.cinemaBars) {
        ctx.fillStyle = 'rgba(4, 5, 14, 0.88)';
        ctx.fillRect(0, 0, w, 14);
        ctx.fillRect(0, h - 14, w, 14);
      }
    }
  }

  // Presets listos para usar en cualquier capítulo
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
    presets: SCENE_PRESETS
  };
})(window);