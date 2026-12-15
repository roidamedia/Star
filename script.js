(function () {
  'use strict';

  /* ============================================
     STAR STORY STUDIO — Dynamic Celestial Engine
     ============================================ */

  const E = window.AstroEphemeris;
  const C = window.StarCatalog;

  const COL = {
    bg:        '#0D0518',
    bgDeep:    '#070210',
    gold:      '#E8C58B',
    starlight: '#FFF0D5',
    lavender:  '#B9A4CB',
    purple:    '#2A1542',
    blueWhite: '#DCEBFF',
    warmAmber: '#FFD29D',
  };

  const D2R = Math.PI / 180;
  const OBLIQUITY = 23.4393 * D2R;

  // ── Procedural Star Fields ───────────────────
  function seededRNG(seed) {
    let s = seed | 0;
    return function () {
      s = (s * 1664525 + 1013904223) & 0x7FFFFFFF;
      return s / 0x7FFFFFFF;
    };
  }

  function generateFieldStars(count, seed) {
    const rng = seededRNG(seed);
    const stars = [];
    for (let i = 0; i < count; i++) {
      const u = rng(), v = rng();
      stars.push({
        ra:  u * 24,
        dec: Math.asin(2 * v - 1) * 180 / Math.PI,
        mag: 2.9 + rng() * 3.8,
        t:   rng() < 0.14 ? 'blue' : (rng() < 0.12 ? 'gold' : 'white'),
      });
    }
    return stars;
  }

  function generateDeepField(cra, cdec, radiusDeg, count, seed) {
    const rng = seededRNG(seed);
    const stars = [];
    const cosDec = Math.max(0.2, Math.cos(cdec * D2R));
    for (let i = 0; i < count; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * radiusDeg;
      const dDec = rad * Math.sin(ang);
      const dRa  = (rad * Math.cos(ang)) / (15 * cosDec);
      stars.push({
        ra:  ((cra + dRa) % 24 + 24) % 24,
        dec: Math.max(-89.5, Math.min(89.5, cdec + dDec)),
        mag: 2.6 + rng() * 3.6,
        t:   rng() < 0.25 ? 'blue' : (rng() < 0.15 ? 'gold' : 'white'),
      });
    }
    return stars;
  }

  function generateGalaxyParticles(count) {
    const rng = seededRNG(2026);
    const pts = [];
    for (let i = 0; i < count; i++) {
      const isCore = i < count * 0.22;
      if (isCore) {
        const ang = rng() * Math.PI * 2;
        const rad = Math.pow(rng(), 1.6) * 0.22;
        pts.push({
          x: Math.cos(ang) * rad * 1.4,
          y: Math.sin(ang) * rad * 0.85,
          z: (rng() - 0.5) * 0.06,
          r: 0.7 + rng() * 1.6,
          col: rng() < 0.7 ? COL.gold : COL.starlight,
          a: 0.35 + rng() * 0.55,
        });
      } else {
        const arm = i % 2;
        const dist = 0.08 + Math.pow(rng(), 0.75) * 0.92;
        const twist = dist * 4.2 + arm * Math.PI + (rng() - 0.5) * (0.48 + dist * 0.45);
        const jitter = (rng() - 0.5) * 0.09;
        pts.push({
          x: Math.cos(twist) * dist + jitter,
          y: Math.sin(twist) * dist + jitter,
          z: (rng() - 0.5) * 0.04 * (1 - dist * 0.6),
          r: 0.55 + rng() * 1.45,
          col: rng() < 0.32 ? COL.gold : (rng() < 0.55 ? COL.lavender : COL.starlight),
          a: (0.2 + rng() * 0.65) * (1.05 - dist * 0.55),
        });
      }
    }
    return pts;
  }

  function generateMilkyWayNodes() {
    const rng = seededRNG(2022);
    const nodes = [];
    for (let i = 0; i < 36; i++) {
      const frac = i / 35;
      const dec = 38 - frac * 72 + (rng() - 0.5) * 9;
      const ra  = 5.25 + frac * 2.3 + (rng() - 0.5) * 0.65;
      nodes.push({
        ra, dec,
        radiusDeg: 7 + rng() * 9,
        alpha: 0.024 + rng() * 0.025,
        hue: rng() < 0.4 ? 'lavender' : 'purple',
      });
    }
    return nodes;
  }

  const FIELD      = generateFieldStars(2200, 42);
  const MILKY_WAY  = generateMilkyWayNodes();
  const GALAXY_PTS = generateGalaxyParticles(1100);
  const ALL_BASE   = C.CAT.concat(FIELD);
  let DEEP_STAR_FIELD = [];

  // ── Stereographic Projection ─────────────────
  function project(raH, decD, cRaH, cDecD, fov, w, h) {
    const ra  = raH   * 15 * D2R;
    const dec = decD  * D2R;
    const ra0 = cRaH  * 15 * D2R;
    const dc0 = cDecD * D2R;

    const dRA  = ra - ra0;
    const sinD = Math.sin(dec);
    const cosD = Math.cos(dec);
    const sin0 = Math.sin(dc0);
    const cos0 = Math.cos(dc0);
    const cosR = Math.cos(dRA);

    const cosC = sin0 * sinD + cos0 * cosD * cosR;
    if (cosC < -0.15) return null;

    const k = 2 / (1 + Math.max(cosC, -0.14));
    const x = k * cosD * Math.sin(dRA);
    const y = k * (cos0 * sinD - sin0 * cosD * cosR);

    const scale = Math.min(w, h) / (4 * Math.tan(fov * 0.25 * D2R));
    const px = w * 0.5 - x * scale;
    const py = h * 0.5 - y * scale;

    if (px < -240 || px > w + 240 || py < -240 || py > h + 240) return null;
    return { x: px, y: py, scale };
  }

  // ── Color & Drawing Primitives ───────────────
  function rgba(hex, a) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;
  }

  function starColorHex(tint, highlighted) {
    if (highlighted) return COL.gold;
    if (tint === 'blue') return COL.blueWhite;
    if (tint === 'warm') return COL.warmAmber;
    if (tint === 'gold') return COL.gold;
    return COL.starlight;
  }

  function starRadius(mag) {
    return Math.max(0.55, 3.6 - mag * 0.48);
  }

  function drawStar(ctx, x, y, mag, tint, highlighted, twinkle) {
    const r  = starRadius(mag);
    const br = Math.max(0.24, Math.min(1, 1 - (mag + 1.5) / 8.2));
    const a  = br * (twinkle != null ? twinkle : 1);
    const hex = starColorHex(tint, highlighted);

    if (mag < 2.1) {
      const gr = r * (mag < 0 ? 7.5 : 4.8);
      const g  = ctx.createRadialGradient(x, y, 0, x, y, gr);
      g.addColorStop(0, rgba(hex, a * 0.36));
      g.addColorStop(1, rgba(hex, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = rgba(hex, highlighted ? Math.max(0.88, a) : a);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMoon(ctx, cx, cy, r, illum, sunPA) {
    const halo = ctx.createRadialGradient(cx, cy, r * 0.75, cx, cy, r * 3.8);
    halo.addColorStop(0, 'rgba(255, 240, 213, 0.16)');
    halo.addColorStop(0.45, 'rgba(232, 197, 139, 0.06)');
    halo.addColorStop(1, 'rgba(255, 240, 213, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 3.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    const sunScreenAngle = (-90 - sunPA) * D2R;
    ctx.rotate(sunScreenAngle);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#181028';
    ctx.fillRect(-r, -r, r * 2, r * 2);

    const litGrad = ctx.createRadialGradient(r * 0.25, -r * 0.15, r * 0.08, 0, 0, r);
    litGrad.addColorStop(0, '#FFFFF2');
    litGrad.addColorStop(0.65, '#FFF0D5');
    litGrad.addColorStop(1, '#DFCBA0');

    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
    const termRx = Math.abs(2 * illum - 1) * r;
    const anticlockwise = illum < 0.5;
    if (termRx < 0.5) {
      ctx.closePath();
    } else {
      ctx.ellipse(0, 0, termRx, r, 0, Math.PI / 2, -Math.PI / 2, anticlockwise);
    }
    ctx.fillStyle = litGrad;
    ctx.fill();

    ctx.fillStyle = 'rgba(130, 112, 96, 0.14)';
    ctx.beginPath();
    ctx.ellipse(r * 0.18, -r * 0.22, r * 0.32, r * 0.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-r * 0.05, r * 0.25, r * 0.24, r * 0.16, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 240, 213, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawCelestialGrid(ctx, cra, cdec, fov, w, h) {
    ctx.save();
    ctx.strokeStyle = rgba(COL.lavender, 0.055);
    ctx.lineWidth = 0.7;

    for (let dec = -60; dec <= 60; dec += 15) {
      ctx.beginPath();
      let started = false;
      for (let ra = 0; ra <= 24; ra += 0.4) {
        const p = project(ra, dec, cra, cdec, fov, w, h);
        if (p) {
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    for (let ra = 0; ra < 24; ra += 1) {
      ctx.beginPath();
      let started = false;
      for (let dec = -75; dec <= 75; dec += 3) {
        const p = project(ra, dec, cra, cdec, fov, w, h);
        if (p) {
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEcliptic(ctx, cra, cdec, fov, w, h) {
    ctx.save();
    ctx.strokeStyle = rgba(COL.gold, 0.14);
    ctx.lineWidth = 0.9;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    let started = false;
    for (let lon = 0; lon <= 360; lon += 2) {
      const l = lon * D2R;
      const dec = Math.asin(Math.sin(OBLIQUITY) * Math.sin(l)) / D2R;
      const raRad = Math.atan2(Math.sin(l) * Math.cos(OBLIQUITY), Math.cos(l));
      const ra = ((raRad / D2R / 15) + 24) % 24;
      const p = project(ra, dec, cra, cdec, fov, w, h);
      if (p) {
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      } else {
        started = false;
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawMilkyWay(ctx, cra, cdec, fov, w, h) {
    const scale = Math.min(w, h) / (4 * Math.tan(fov * 0.25 * D2R));
    for (let i = 0; i < MILKY_WAY.length; i++) {
      const node = MILKY_WAY[i];
      const p = project(node.ra, node.dec, cra, cdec, fov, w, h);
      if (!p) continue;
      const pxR = node.radiusDeg * D2R * scale * 2;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, pxR);
      const baseHex = node.hue === 'lavender' ? COL.lavender : COL.purple;
      g.addColorStop(0, rgba(baseHex, node.alpha));
      g.addColorStop(1, rgba(baseHex, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, pxR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ── Sky Map Renderer ─────────────────────────
  function renderSkyMap(canvas, view, cam, time, enterTime) {
    const ctx = canvas.getContext('2d');
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;

    const dRa = ((cam.targetRa - cam.ra + 36) % 24) - 12;
    cam.ra   = ((cam.ra + dRa * 0.14) % 24 + 24) % 24;
    cam.dec += (cam.targetDec - cam.dec) * 0.14;
    cam.fov += (cam.targetFov - cam.fov) * 0.14;

    const cra  = cam.ra;
    const cdec = cam.dec;
    const fov  = cam.fov;
    const activeHL = cam.activeHL || view.highlight;

    const chapterAge = enterTime != null ? Math.max(0, time - enterTime) : 10;
    const rawDraw = Math.max(0, Math.min(1, (chapterAge - 0.3) / 2.2));
    const drawProg = 1 - Math.pow(1 - rawDraw, 3);

    ctx.fillStyle = COL.bgDeep;
    ctx.fillRect(0, 0, w, h);

    const vig = ctx.createRadialGradient(
      w / 2, h / 2, Math.min(w, h) * 0.22,
      w / 2, h / 2, Math.max(w, h) * 0.78
    );
    vig.addColorStop(0, 'rgba(20, 9, 36, 0.28)');
    vig.addColorStop(1, 'rgba(4, 1, 10, 0.72)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    if (view.showMilkyWay) drawMilkyWay(ctx, cra, cdec, fov, w, h);
    drawCelestialGrid(ctx, cra, cdec, fov, w, h);
    if (view.showEcliptic) drawEcliptic(ctx, cra, cdec, fov, w, h);

    for (let i = 0; i < FIELD.length; i++) {
      const s = FIELD[i];
      const p = project(s.ra, s.dec, cra, cdec, fov, w, h);
      if (!p) continue;
      const tw = 0.55 + 0.45 * Math.sin(time * 2.2 + i * 0.73);
      drawStar(ctx, p.x, p.y, s.mag, s.t, false, tw);
    }

    if (view.cons) {
      for (let ci = 0; ci < view.cons.length; ci++) {
        const key = view.cons[ci];
        const con = C.CONS[key];
        if (!con) continue;
        const hl = activeHL && activeHL.indexOf(key) !== -1;
        const segCount = con.lines.length;
        const segFloat = drawProg * segCount;

        ctx.save();
        ctx.strokeStyle = hl ? rgba(COL.gold, 0.36) : rgba(COL.lavender, 0.16);
        ctx.lineWidth   = hl ? 1.2 : 0.7;
        ctx.setLineDash(hl ? [6, 5] : [3, 6]);

        for (let li = 0; li < segCount; li++) {
          const segFrac = Math.max(0, Math.min(1, segFloat - li));
          if (segFrac <= 0) continue;

          const pair = con.lines[li];
          const pa = project(C.CAT[pair[0]].ra, C.CAT[pair[0]].dec, cra, cdec, fov, w, h);
          const pb = project(C.CAT[pair[1]].ra, C.CAT[pair[1]].dec, cra, cdec, fov, w, h);
          if (pa && pb) {
            const ex = pa.x + (pb.x - pa.x) * segFrac;
            const ey = pa.y + (pb.y - pa.y) * segFrac;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(ex, ey);
            ctx.stroke();

            if (hl && segFrac < 0.99) {
              const tipGlow = ctx.createRadialGradient(ex, ey, 0, ex, ey, 9);
              tipGlow.addColorStop(0, rgba(COL.starlight, 0.85));
              tipGlow.addColorStop(0.5, rgba(COL.gold, 0.35));
              tipGlow.addColorStop(1, rgba(COL.gold, 0));
              ctx.fillStyle = tipGlow;
              ctx.beginPath();
              ctx.arc(ex, ey, 9, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.restore();

        const labelAlpha = Math.max(0, Math.min(1, (drawProg - 0.45) / 0.55));
        const lp = project(con.lra, con.ldec, cra, cdec, fov, w, h);
        if (lp && labelAlpha > 0.01) {
          ctx.font = hl ? '500 11px "IBM Plex Mono", monospace' : '400 10px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = hl ? rgba(COL.gold, 0.68 * labelAlpha) : rgba(COL.lavender, 0.34 * labelAlpha);
          ctx.fillText(con.label || key.toUpperCase(), lp.x, lp.y);
        }
      }
    }

    if (view.prevMoon && view.moon) {
      const p1 = project(view.prevMoon.ra, view.prevMoon.dec, cra, cdec, fov, w, h);
      const p2 = project(view.moon.ra, view.moon.dec, cra, cdec, fov, w, h);
      if (p1 && p2) {
        const trailFrac = Math.max(0, Math.min(1, (chapterAge - 0.55) / 1.8));
        if (trailFrac > 0.01) {
          const tx = p1.x + (p2.x - p1.x) * trailFrac;
          const ty = p1.y + (p2.y - p1.y) * trailFrac;
          ctx.save();
          ctx.strokeStyle = rgba(COL.gold, 0.34);
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 5]);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.restore();
        }

        const ghostR = Math.max(7, Math.min(18, Math.min(w, h) * 0.014 * (58 / fov)));
        ctx.save();
        ctx.strokeStyle = rgba(COL.lavender, 0.38);
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, ghostR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '9px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = rgba(COL.lavender, 0.55);
        ctx.fillText(view.prevMoon.label, p1.x, p1.y - ghostR - 7);
        ctx.restore();
      }
    }

    for (let si = 0; si < C.CAT.length; si++) {
      const cs = C.CAT[si];
      const cp = project(cs.ra, cs.dec, cra, cdec, fov, w, h);
      if (!cp) continue;

      const skipHL = view.skipHighlight && view.skipHighlight.indexOf(cs.n) !== -1;
      const inHL   = !skipHL && activeHL && activeHL.indexOf(cs.c) !== -1;
      const stw    = 0.78 + 0.22 * Math.sin(time * 2.8 + si * 1.7);
      drawStar(ctx, cp.x, cp.y, cs.mag, cs.t, inHL, stw);

      const skipLbl = view.skipLabels && view.skipLabels.indexOf(cs.n) !== -1;
      const shouldLabel = !skipLbl && view.labelStars && view.labelStars.indexOf(cs.c) !== -1 && cs.mag < 2.2;
      if (shouldLabel) {
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = rgba(inHL ? COL.gold : COL.lavender, 0.72);
        ctx.fillText(cs.n, cp.x + starRadius(cs.mag) + 7, cp.y + 3);
      }
    }

    if (view.moon) {
      const mp = project(view.moon.ra, view.moon.dec, cra, cdec, fov, w, h);
      if (mp) {
        const baseR = Math.max(14, Math.min(w, h) * 0.028);
        const moonR = Math.max(11, Math.min(54, baseR * Math.pow(56 / fov, 0.55)));
        drawMoon(ctx, mp.x, mp.y, moonR, view.moon.illum, view.moon.sunPA);
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = rgba(COL.gold, 0.72);
        ctx.fillText(view.moon.label, mp.x, mp.y + moonR + 17);
      }
    }
  }

  // ── Persistent 3-D Parallax Background Starfield ─
  class BGStarfield {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.stars = [];
      this.ox = 0; this.oy = 0;
      this.tx = 0; this.ty = 0;

      for (let i = 0; i < 550; i++) {
        this.stars.push({
          bx: Math.random(),
          by: Math.random(),
          z:  Math.random(),
          r:  0.35 + Math.random() * 1.35,
          ph: Math.random() * Math.PI * 2,
          sp: 0.7 + Math.random() * 2.2,
        });
      }
    }

    setShift(chapterId) {
      const idx = { studio: 0, ch1: 0, ch2: 1, ch3: 2, ch4: 3, ch5: 4, ch6: 5 }[chapterId] || 0;
      this.tx = idx * -85;
      this.ty = idx * -26;
    }

    render(t) {
      const ctx = this.ctx;
      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      this.ox += (this.tx - this.ox) * 0.02;
      this.oy += (this.ty - this.oy) * 0.02;

      for (let i = 0; i < this.stars.length; i++) {
        const s   = this.stars[i];
        const par = 0.15 + s.z * 0.85;
        const x   = ((s.bx * w + this.ox * par) % w + w) % w;
        const y   = ((s.by * h + this.oy * par) % h + h) % h;
        const tw  = 0.45 + 0.55 * Math.sin(t * s.sp + s.ph);
        const a   = (0.22 + s.z * 0.55) * tw;
        const sz  = s.r * (0.5 + s.z * 0.55);

        ctx.beginPath();
        ctx.arc(x, y, sz, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,240,213,${a})`;
        ctx.fill();
      }
    }
  }

  // ── Dedicated Star Glow & Lock-On Reticle ────
  function drawFeaturedStarGlow(ctx, x, y, intensity, tint) {
    const coreTint = tint === 'warm' ? COL.warmAmber : (tint === 'gold' ? COL.gold : COL.blueWhite);
    for (let i = 4; i >= 0; i--) {
      const r = 22 + i * 24;
      const a = intensity * 0.22 / (i + 1);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0,   rgba(coreTint, a * 1.1));
      g.addColorStop(0.35,rgba(COL.starlight, a * 0.8));
      g.addColorStop(0.65,rgba(COL.gold, a * 0.35));
      g.addColorStop(1,   rgba(COL.gold, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (intensity > 0.25) {
      const sa = ((intensity - 0.25) / 0.75) * 0.52;
      ctx.save();
      ctx.lineWidth = 1.1;
      for (let ang = 0; ang < Math.PI; ang += Math.PI / 3) {
        const len = 46 + 62 * intensity;
        const grad = ctx.createLinearGradient(
          x - Math.cos(ang) * len, y - Math.sin(ang) * len,
          x + Math.cos(ang) * len, y + Math.sin(ang) * len
        );
        grad.addColorStop(0,    rgba(COL.starlight, 0));
        grad.addColorStop(0.35, rgba(coreTint, sa * 0.7));
        grad.addColorStop(0.5,  rgba(COL.starlight, sa));
        grad.addColorStop(0.65, rgba(coreTint, sa * 0.7));
        grad.addColorStop(1,    rgba(COL.starlight, 0));
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(ang) * len, y - Math.sin(ang) * len);
        ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }

  function drawTargetReticle(ctx, x, y, t, alpha) {
    if (alpha <= 0.01) return;
    const r = 34 * (1 + 0.04 * Math.sin(t * 2));

    ctx.save();
    ctx.strokeStyle = rgba(COL.gold, 0.38 * alpha);
    ctx.lineWidth = 0.9;

    for (let q = 0; q < 4; q++) {
      ctx.beginPath();
      ctx.arc(x, y, r, q * (Math.PI / 2) + 0.22, (q + 1) * (Math.PI / 2) - 0.22);
      ctx.stroke();
    }

    const tickIn = r + 5;
    const tickOut = r + 11;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i = 0; i < dirs.length; i++) {
      ctx.beginPath();
      ctx.moveTo(x + dirs[i][0] * tickIn, y + dirs[i][1] * tickIn);
      ctx.lineTo(x + dirs[i][0] * tickOut, y + dirs[i][1] * tickOut);
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderFinalStar(canvas, cam, star, time, revealAge) {
    const ctx = canvas.getContext('2d');
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;

    const dRa = ((cam.targetRa - cam.ra + 36) % 24) - 12;
    cam.ra   = ((cam.ra + dRa * 0.12) % 24 + 24) % 24;
    cam.dec += (cam.targetDec - cam.dec) * 0.12;
    cam.fov += (cam.targetFov - cam.fov) * 0.12;

    const cra = cam.ra, cdec = cam.dec, fov = cam.fov;

    ctx.fillStyle = COL.bgDeep;
    ctx.fillRect(0, 0, w, h);

    const vig = ctx.createRadialGradient(
      w / 2, h / 2, Math.min(w, h) * 0.15,
      w / 2, h / 2, Math.max(w, h) * 0.7
    );
    vig.addColorStop(0, 'rgba(22, 10, 40, 0.32)');
    vig.addColorStop(1, 'rgba(3, 1, 8, 0.72)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    drawCelestialGrid(ctx, cra, cdec, fov, w, h);

    for (let i = 0; i < DEEP_STAR_FIELD.length; i++) {
      const s = DEEP_STAR_FIELD[i];
      const p = project(s.ra, s.dec, cra, cdec, fov, w, h);
      if (!p) continue;
      const tw = 0.45 + 0.55 * Math.sin(time * 2 + i * 0.37);
      drawStar(ctx, p.x, p.y, s.mag, s.t, false, tw);
    }

    for (let fi = 0; fi < FIELD.length; fi++) {
      const fs = FIELD[fi];
      const fp = project(fs.ra, fs.dec, cra, cdec, fov, w, h);
      if (!fp) continue;
      const ftw = 0.5 + 0.5 * Math.sin(time * 2.2 + fi * 0.5);
      drawStar(ctx, fp.x, fp.y, fs.mag, fs.t, false, ftw);
    }

    for (let ci = 0; ci < C.CAT.length; ci++) {
      const cs = C.CAT[ci];
      if (cs.n === star.name) continue;
      const cp = project(cs.ra, cs.dec, cra, cdec, fov, w, h);
      if (!cp) continue;
      drawStar(ctx, cp.x, cp.y, cs.mag, cs.t, false, 0.9);
    }

    const sp = project(star.ra, star.dec, cra, cdec, fov, w, h);
    if (sp) {
      const breathe = 0.84 + 0.16 * Math.sin(time * 1.6);
      drawFeaturedStarGlow(ctx, sp.x, sp.y, breathe, star.tint);

      const reticleAlpha = Math.min(1, revealAge / 0.8);
      drawTargetReticle(ctx, sp.x, sp.y, time, reticleAlpha);

      ctx.font = '500 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = rgba(COL.gold, 0.85 * reticleAlpha);
      ctx.fillText(star.name.toUpperCase(), sp.x, sp.y + 56);

      ctx.font = '300 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = rgba(COL.lavender, 0.65 * reticleAlpha);
      ctx.fillText(star.bayer, sp.x, sp.y + 72);
    }
  }

  // ── Chapter 5 Multi-Stage Cosmic Journey ─────
  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function stageEnvelope(p, fadeInEnd, fadeOutStart) {
    if (p <= 0 || p >= 1) return 0;
    if (p < fadeInEnd) return p / fadeInEnd;
    if (p > fadeOutStart) return (1 - p) / (1 - fadeOutStart);
    return 1;
  }

  function drawEarthStage(ctx, cx, cy, minDim, p, time) {
    const alpha = p < 0.72 ? 1 : 1 - (p - 0.72) / 0.28;
    if (alpha <= 0.01) return;

    const ease = p * p * (3 - 2 * p);
    const maxR = Math.min(135, minDim * 0.19);
    const r = Math.max(1.8, maxR * Math.pow(0.015, ease));

    ctx.save();
    ctx.globalAlpha = alpha;

    const atmo = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 2.1);
    atmo.addColorStop(0, 'rgba(130, 195, 255, 0.36)');
    atmo.addColorStop(0.45, 'rgba(90, 140, 235, 0.14)');
    atmo.addColorStop(1, 'rgba(13, 5, 24, 0)');
    ctx.fillStyle = atmo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    const ocean = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.28, r * 0.08, cx, cy, r * 1.15);
    ocean.addColorStop(0, '#5FA8FF');
    ocean.addColorStop(0.42, '#2255A4');
    ocean.addColorStop(0.78, '#10224C');
    ocean.addColorStop(1, '#070D24');
    ctx.fillStyle = ocean;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    if (r > 6) {
      ctx.fillStyle = 'rgba(116, 182, 166, 0.32)';
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.18, cy - r * 0.12, r * 0.34, r * 0.22, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + r * 0.28, cy + r * 0.16, r * 0.26, r * 0.2, -0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 248, 238, 0.24)';
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.1, cy - r * 0.44, r * 0.55, r * 0.09, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + r * 0.05, cy + r * 0.38, r * 0.5, r * 0.08, 0.12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = rgba(COL.gold, 0.55);
      const lights = [[0.35, -0.1], [0.46, 0.12], [0.22, 0.34], [0.55, -0.22]];
      for (let i = 0; i < lights.length; i++) {
        ctx.beginPath();
        ctx.arc(cx + r * lights[i][0], cy + r * lights[i][1], Math.max(0.8, r * 0.018), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = 'rgba(190, 225, 255, 0.42)';
    ctx.lineWidth = Math.max(0.8, r * 0.03);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (r > 3) {
      const moonOrbit = r * 2.45;
      const moonAng = -0.45 + time * 0.12;
      ctx.fillStyle = rgba(COL.starlight, 0.85);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(moonAng) * moonOrbit, cy + Math.sin(moonAng) * moonOrbit * 0.42, Math.max(1.2, r * 0.16), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSolarSystemStage(ctx, cx, cy, minDim, p, time) {
    const alpha = stageEnvelope(p, 0.18, 0.78);
    if (alpha <= 0.01) return;

    const scaleCurve = p < 0.45 ? 0.25 + 1.15 * (p / 0.45) : 1.4 * Math.pow(0.012, (p - 0.45) / 0.55);
    const baseR = minDim * 0.38 * scaleCurve;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(-0.22);

    const sunR = Math.max(2.5, 18 * Math.min(1.2, scaleCurve));
    const sunHalo = ctx.createRadialGradient(0, 0, 0, 0, 0, sunR * 5.2);
    sunHalo.addColorStop(0, '#FFFFFF');
    sunHalo.addColorStop(0.22, rgba(COL.starlight, 0.9));
    sunHalo.addColorStop(0.5, rgba(COL.gold, 0.35));
    sunHalo.addColorStop(1, rgba(COL.gold, 0));
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(0, 0, sunR * 5.2, 0, Math.PI * 2);
    ctx.fill();

    const planets = [
      { r: 0.18, sz: 2.2, col: '#C8B8A6', sp: 1.8, ph: 0.6 },
      { r: 0.28, sz: 3.1, col: '#EBD3A8', sp: 1.3, ph: 2.1 },
      { r: 0.40, sz: 3.5, col: '#78B6FF', sp: 1.0, ph: 4.0 },
      { r: 0.52, sz: 2.6, col: '#E58F6B', sp: 0.8, ph: 1.1 },
      { r: 0.75, sz: 6.2, col: '#E6C29F', sp: 0.45, ph: 5.2 },
      { r: 0.98, sz: 5.2, col: '#E8C58B', sp: 0.3, ph: 2.8, ring: true },
    ];

    for (let i = 0; i < planets.length; i++) {
      const pl = planets[i];
      const rx = baseR * pl.r;
      const ry = rx * 0.42;
      if (rx < 2) continue;

      ctx.strokeStyle = rgba(pl.r === 0.40 ? COL.blueWhite : COL.gold, 0.24);
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      const ang = pl.ph + time * pl.sp * 0.45;
      const px = Math.cos(ang) * rx;
      const py = Math.sin(ang) * ry;
      const pr = Math.max(1.1, pl.sz * Math.min(1.1, scaleCurve));

      if (pl.ring && pr > 2) {
        ctx.strokeStyle = rgba(COL.gold, 0.55);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(px, py, pr * 2.1, pr * 0.68, 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = pl.col;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawGalaxyStage(ctx, cx, cy, minDim, p, time) {
    const alpha = stageEnvelope(p, 0.2, 0.72);
    if (alpha <= 0.01) return;

    const galScale = minDim * (0.04 + Math.pow(p, 1.55) * 1.65);
    const spin = time * 0.08 + p * 0.35;
    const cosS = Math.cos(spin), sinS = Math.sin(spin);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(-0.28);

    const coreR = galScale * 0.42;
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR);
    core.addColorStop(0, rgba(COL.starlight, 0.5));
    core.addColorStop(0.28, rgba(COL.gold, 0.24));
    core.addColorStop(0.65, rgba(COL.purple, 0.2));
    core.addColorStop(1, rgba(COL.purple, 0));
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(0, 0, coreR * 1.4, coreR * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < GALAXY_PTS.length; i++) {
      const pt = GALAXY_PTS[i];
      const rx = pt.x * cosS - pt.y * sinS;
      const ry = pt.x * sinS + pt.y * cosS;
      const sx = rx * galScale;
      const sy = (ry * 0.45 + pt.z) * galScale;

      if (Math.abs(sx) > cx + 60 || Math.abs(sy) > cy + 60) continue;
      ctx.fillStyle = rgba(pt.col, pt.a);
      ctx.beginPath();
      ctx.arc(sx, sy, pt.r * (0.65 + p * 0.65), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function runCosmicJourney(canvas, startView, targetStar, runId, isActiveRun, onDone) {
    const ctx = canvas.getContext('2d');
    const hud = document.getElementById('journey-hud');
    const stageText = document.getElementById('journey-stage');

    const SRA = startView.cra;
    const SDEC = startView.cdec;
    const SFOV = startView.fov;
    const ERA = targetStar.ra;
    const EDEC = targetStar.dec;
    const EFOV = 4.2;
    const DUR = 7600;

    // Shortest angular RA interpolation
    const dRaArc = ((ERA - SRA + 36) % 24) - 12;

    const start = performance.now();
    const prevPos = new Map();
    const allDeep = ALL_BASE.concat(DEEP_STAR_FIELD);
    let lastStage = '';

    if (hud) hud.classList.add('visible');

    function frame(now) {
      if (!isActiveRun(runId)) {
        if (hud) hud.classList.remove('visible');
        return;
      }

      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const minDim = Math.min(w, h);
      const t = Math.min((now - start) / DUR, 1);
      const timeSec = now * 0.001;

      let stageLabel = 'Leaving Earth';
      if (t >= 0.74) stageLabel = `Approaching ${targetStar.name}`;
      else if (t >= 0.50) stageLabel = 'Milky Way Galaxy';
      else if (t >= 0.24) stageLabel = 'Solar System';

      if (stageText && stageLabel !== lastStage) {
        stageText.textContent = stageLabel;
        lastStage = stageLabel;
      }
      if (hud && t > 0.94) hud.classList.remove('visible');

      ctx.fillStyle = COL.bgDeep;
      ctx.fillRect(0, 0, w, h);

      if (t < 0.78) {
        const bgAlpha = t < 0.65 ? 0.85 : 0.85 * (1 - (t - 0.65) / 0.13);
        for (let i = 0; i < 240; i++) {
          const s = FIELD[i];
          const px = ((s.ra / 24) * w + (t * 40 * (i % 3 + 1))) % w;
          const py = ((s.dec + 90) / 180) * h;
          const tw = 0.5 + 0.5 * Math.sin(timeSec * 2 + i);
          drawStar(ctx, px, py, s.mag, s.t, false, tw * bgAlpha);
        }
      }

      if (t < 0.32) drawEarthStage(ctx, w * 0.5, h * 0.48, minDim, clamp01(t / 0.30), timeSec);
      if (t >= 0.20 && t <= 0.58) drawSolarSystemStage(ctx, w * 0.5, h * 0.48, minDim, clamp01((t - 0.20) / 0.36), timeSec);
      if (t >= 0.48 && t <= 0.82) drawGalaxyStage(ctx, w * 0.5, h * 0.48, minDim, clamp01((t - 0.48) / 0.32), timeSec);

      if (t >= 0.66) {
        const zt = clamp01((t - 0.66) / 0.34);
        const e = zt < 0.5 ? 8 * zt * zt * zt * zt : 1 - Math.pow(-2 * zt + 2, 4) / 2;
        const fieldFade = Math.min(1, zt / 0.25);

        const cra  = ((SRA + dRaArc * e) % 24 + 24) % 24;
        const cdec = SDEC + (EDEC - SDEC) * e;
        const fov  = SFOV * Math.pow(EFOV / SFOV, e);

        const pool = fov < 22 ? allDeep : ALL_BASE;

        for (let i = 0; i < pool.length; i++) {
          const s = pool[i];
          const p = project(s.ra, s.dec, cra, cdec, fov, w, h);
          if (!p) { prevPos.delete(i); continue; }

          const prev = prevPos.get(i);
          const tw = (0.6 + 0.4 * Math.sin(now * 0.003 + i * 0.37)) * fieldFade;
          const br = Math.max(0.18, 1 - s.mag / 7.2);

          if (prev && zt > 0.06 && zt < 0.96) {
            const dx  = p.x - prev.x;
            const dy  = p.y - prev.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len > 2.2) {
              ctx.beginPath();
              ctx.moveTo(prev.x, prev.y);
              ctx.lineTo(p.x, p.y);
              ctx.strokeStyle = rgba(COL.starlight, br * Math.min(0.55, len / 70) * fieldFade);
              ctx.lineWidth   = Math.max(0.35, 1.25 - s.mag * 0.14);
              ctx.stroke();
            }
          }

          drawStar(ctx, p.x, p.y, s.mag, s.t, false, tw);
          prevPos.set(i, { x: p.x, y: p.y });
        }

        if (zt > 0.52) {
          const sp = project(ERA, EDEC, cra, cdec, fov, w, h);
          if (sp) drawFeaturedStarGlow(ctx, sp.x, sp.y, (zt - 0.52) / 0.48, targetStar.tint);
        }
      }

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        if (hud) hud.classList.remove('visible');
        onDone();
      }
    }

    requestAnimationFrame(frame);
  }

  // ── Chapter 6 Finale Renderer ────────────────
  function renderFinaleCanvas(canvas, mode, time) {
    const ctx = canvas.getContext('2d');
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const cx = w * 0.5, cy = h * 0.5;
    const minDim = Math.min(w, h);

    ctx.clearRect(0, 0, w, h);

    const rx = Math.min(340, minDim * 0.42);
    const ry = rx * 0.56;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);

    ctx.strokeStyle = rgba(COL.gold, 0.12);
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 9]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const ang1 = time * 0.22;
    const stars = mode === 'solo'
      ? [{ x: Math.cos(ang1) * rx, y: Math.sin(ang1) * ry, col: COL.gold }]
      : [
          { x: Math.cos(ang1) * rx, y: Math.sin(ang1) * ry, col: COL.gold },
          { x: Math.cos(ang1 + Math.PI) * rx, y: Math.sin(ang1 + Math.PI) * ry, col: COL.blueWhite },
        ];

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const halo = ctx.createRadialGradient(st.x, st.y, 0, st.x, st.y, 34);
      halo.addColorStop(0, rgba(st.col, 0.55));
      halo.addColorStop(0.35, rgba(st.col, 0.18));
      halo.addColorStop(1, rgba(st.col, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(st.x, st.y, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(st.x, st.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ── Dynamic Story & Astronomical Builder ─────
  let activeStory = null;
  let VIEWS = {};
  let CON_LORE = {};
  let CHAPTER_ORDER = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'];

  function formatDisplayDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const mIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${day} ${months[mIdx] || parts[1]} ${parts[0]}`;
  }

  function resolveLocation(cfg) {
    if (cfg.city === 'custom') {
      const lat = parseFloat(cfg.lat);
      const lon = parseFloat(cfg.lon);
      const safeLon = isNaN(lon) ? 73.8158 : Math.max(-180, Math.min(180, lon));
      const safeLat = isNaN(lat) ? 18.6231 : Math.max(-90, Math.min(90, lat));
      const approxTz = Math.round((safeLon / 15) * 2) / 2;
      return {
        label: (cfg.place || '').trim() || `${safeLat.toFixed(2)}°, ${safeLon.toFixed(2)}°`,
        lat: safeLat,
        lon: safeLon,
        tz: isNaN(cfg.tz) ? approxTz : cfg.tz,
      };
    }
    return E.CITIES.find((c) => c.id === cfg.city) || E.CITIES[0];
  }

  function buildLoreMap(consList, whoLabel, customNotes) {
    const out = {};
    for (let i = 0; i < consList.length; i++) {
      const key = consList[i];
      const con = C.CONS[key];
      if (!con) continue;
      const override = customNotes && customNotes[key];
      out[key] = {
        title: (override && override.title) || con.title,
        represents: (override && override.represents) || con.represents,
        road: (override && override.road) || con.road(whoLabel),
        focus: (override && override.focus) || { ra: con.lra, dec: Math.max(-65, Math.min(65, con.ldec - 6)), fov: 62 },
        hl: (override && override.hl) || [key],
      };
    }
    return out;
  }

  function formatMoonPhrase(phaseName) {
    const low = (phaseName || '').toLowerCase();
    return low.indexOf('moon') !== -1 ? low : `${low} moon`;
  }

  function formatLatLon(lat, lon) {
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lon >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(4)}° ${ns}, ${Math.abs(lon).toFixed(4)}° ${ew}`;
  }

  function buildStory(cfg) {
    const mode = cfg.mode === 'solo' ? 'solo' : 'couple';
    const p1Name = (cfg.p1Name || '').trim() || 'Alex';
    const p2Name = (cfg.p2Name || '').trim() || 'Sam';
    const p1Date = cfg.p1Date || '2000-06-15';
    const p2Date = cfg.p2Date || '2001-09-22';
    const msDate = cfg.msDate || '2024-02-14';
    const msTime = cfg.msTime || '20:00';
    const msTitle = (cfg.msTitle || '').trim() || (mode === 'couple' ? 'Written in the Stars' : 'A Defining Sky');
    const loc = resolveLocation(cfg);

    const whoLabel = mode === 'couple' ? `${p1Name} & ${p2Name}` : p1Name;
    const sender = (cfg.sender || '').trim() || (mode === 'couple' ? 'With Endless Love' : 'A Friend Across the Stars');

    // Compute real Moon ephemeris for each date
    const p1Moon = E.getMoonPosition(p1Date, '21:00', loc.tz);
    const p2Moon = mode === 'couple' ? E.getMoonPosition(p2Date, '21:00', loc.tz) : null;
    const msMoon = E.getMoonPosition(msDate, msTime, loc.tz);

    // Compute real overhead Zenith & horizon visibility at milestone date/time/location
    const lstH = E.getLocalSiderealHours(msMoon.utc, loc.lon);
    const msMoonAA = E.altAz(msMoon.ra, msMoon.dec, lstH, loc.lat);
    const moonVisible = msMoonAA.alt > 2;

    // Resolve dedicated star
    let starObj = C.FEATURED_STARS.find((s) => s.id === cfg.starId);
    if (!starObj || cfg.starId === 'auto') {
      starObj = C.autoPickBrightestStar(lstH, loc.lat);
    }

    // Regenerate dense deep star field around chosen star
    DEEP_STAR_FIELD = generateDeepField(starObj.ra, starObj.dec, 6.5, 950, 7777);

    // Pick real constellations around each Moon / Zenith
    const ch2Cons = C.getConstellationsNear(p1Moon.ra, p1Moon.dec, p1Moon.constellation, 4);
    const ch4Info = C.getVisibleSkyConstellations(lstH, loc.lat, msMoon.constellation, 6);

    // Frame ch4 around zenith / brightest overhead constellation (NEVER centered on dedicated star!)
    const primaryCon = C.CONS[ch4Info.primary[0]] || C.CONS.Orion;
    let msRa = lstH;
    let msDec = Math.max(-45, Math.min(45, loc.lat - 14));
    // If chosen star sits very close to exact frame center, gently offset center ~14 deg so it stays off-center
    if (E.angularSeparationDeg(msRa, msDec, starObj.ra, starObj.dec) < 9) {
      msRa = E.normHours(msRa - 1.0);
      msDec = Math.max(-45, Math.min(45, msDec + 8));
    }

    const ch2View = {
      cra: E.normHours(p1Moon.ra - 0.65),
      cdec: Math.max(-55, Math.min(55, p1Moon.dec - 6)),
      fov: 62,
      minFov: 16,
      maxFov: 95,
      cons: ch2Cons,
      highlight: [p1Moon.constellation],
      labelStars: [p1Moon.constellation],
      showEcliptic: true,
      moon: {
        ra: p1Moon.ra,
        dec: p1Moon.dec,
        illum: p1Moon.illum,
        sunPA: p1Moon.sunPA,
        label: `MOON · ${p1Moon.phaseName.toUpperCase()} (${p1Moon.illumPct}%)`,
      },
    };

    let ch3View = null;
    let ch3Cons = [];
    if (mode === 'couple' && p2Moon) {
      ch3Cons = C.getConstellationsNear(p2Moon.ra, p2Moon.dec, p2Moon.constellation, 4);
      const sep = E.angularSeparationDeg(p1Moon.ra, p1Moon.dec, p2Moon.ra, p2Moon.dec);
      ch3View = {
        cra: E.normHours(p2Moon.ra - 0.65),
        cdec: Math.max(-55, Math.min(55, p2Moon.dec - 6)),
        fov: 64,
        minFov: 16,
        maxFov: 95,
        cons: ch3Cons,
        highlight: [p2Moon.constellation],
        labelStars: [p2Moon.constellation],
        showEcliptic: true,
        prevMoon: sep < 75 ? { ra: p1Moon.ra, dec: p1Moon.dec, label: formatDisplayDate(p1Date).toUpperCase().slice(0, 6) } : null,
        moon: {
          ra: p2Moon.ra,
          dec: p2Moon.dec,
          illum: p2Moon.illum,
          sunPA: p2Moon.sunPA,
          label: `MOON · ${p2Moon.phaseName.toUpperCase()} (${p2Moon.illumPct}%)`,
        },
      };
    }

    const ch4View = {
      cra: msRa,
      cdec: msDec,
      fov: 76,
      minFov: 22,
      maxFov: 100,
      cons: ch4Info.cons,
      highlight: ch4Info.primary,
      labelStars: [ch4Info.primary[0]],
      showEcliptic: true,
      showMilkyWay: true,
      moon: {
        ra: msMoon.ra,
        dec: msMoon.dec,
        illum: msMoon.illum,
        sunPA: msMoon.sunPA,
        label: `MOON · ${msMoon.phaseName.toUpperCase()} (${msMoon.illumPct}%)`,
      },
      // Preserve surprise: chosen eternal star must remain anonymous & un-highlighted in Ch4
      skipHighlight: [starObj.name],
      skipLabels: [starObj.name, 'Mintaka', 'Alnitak'],
    };

    VIEWS = { ch2: ch2View, ch4: ch4View };
    if (ch3View) VIEWS.ch3 = ch3View;

    // Build interactive lore maps for each chapter
    const ch4Overrides = {};
    ch4Overrides[ch4Info.primary[0]] = {
      hl: ch4Info.primary,
      focus: { ra: msRa, dec: msDec, fov: 76 },
    };
    ch4Overrides[msMoon.constellation] = {
      title: `${msMoon.constellation} · ${msMoon.phaseName} (${msMoon.illumPct}%)`,
      road: `${C.CONS[msMoon.constellation].road(whoLabel)} (Moon stood at ${msMoon.illumPct}% ${msMoon.phaseName} in ${msMoon.constellation}${moonVisible ? ' above the horizon' : ' below the horizon at ' + msTime}).`,
      focus: { ra: E.normHours(msMoon.ra - 0.65), dec: Math.max(-55, Math.min(55, msMoon.dec - 6)), fov: 56 },
      hl: [msMoon.constellation],
    };

    CON_LORE = {
      ch2: buildLoreMap(ch2Cons, p1Name),
      ch3: mode === 'couple' ? buildLoreMap(ch3Cons, p2Name) : {},
      ch4: buildLoreMap(ch4Info.cons, whoLabel, ch4Overrides),
    };

    CHAPTER_ORDER = mode === 'couple'
      ? ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6']
      : ['ch1', 'ch2', 'ch4', 'ch5', 'ch6'];

    const defaultDedication = (cfg.dedication || '').trim() ||
      `Out of billions of celestial bodies, we chose ${starObj.name} (${starObj.tagline.toLowerCase()}). May ${whoLabel} keep shining together, today and always.`;

    const defaultWish = (cfg.wish || '').trim() ||
      `May every chapter ahead for ${whoLabel} shine brighter than the stars above—filled with endless light, laughter, and a lifetime of happiness.`;

    return {
      mode,
      p1Name, p2Name, p1Date, p2Date,
      msTitle, msDate, msTime, loc,
      whoLabel, sender,
      p1Moon, p2Moon, msMoon, moonVisible,
      ch2Cons, ch3Cons, ch4Info, primaryCon,
      starObj,
      dedication: defaultDedication,
      wish: defaultWish,
    };
  }

  function populateExperienceDOM(story) {
    // Nav dots
    const nav = document.getElementById('chapter-nav');
    nav.textContent = '';
    const dotDefs = [
      { id: 'ch1', label: 'Prologue' },
      { id: 'ch2', label: formatDisplayDate(story.p1Date) },
    ];
    if (story.mode === 'couple') {
      dotDefs.push({ id: 'ch3', label: formatDisplayDate(story.p2Date) });
    }
    dotDefs.push(
      { id: 'ch4', label: formatDisplayDate(story.msDate) },
      { id: 'ch5', label: story.starObj.name },
      { id: 'ch6', label: 'Final Wish' }
    );

    dotDefs.forEach((d, idx) => {
      const btn = document.createElement('button');
      btn.className = 'nav-dot' + (idx === 0 ? ' active' : '');
      btn.dataset.target = d.id;
      btn.dataset.label = d.label;
      btn.setAttribute('aria-label', d.label);
      btn.addEventListener('click', () => goTo(d.id));
      nav.appendChild(btn);
    });

    // Chapter 1
    const ch1Title = document.getElementById('ch1-title');
    ch1Title.textContent = '';
    if (story.mode === 'couple') {
      ch1Title.appendChild(document.createTextNode(story.p1Name + ' '));
      const amp = document.createElement('span');
      amp.className = 'amp';
      amp.textContent = '&';
      ch1Title.appendChild(amp);
      ch1Title.appendChild(document.createTextNode(' ' + story.p2Name));
      document.getElementById('ch1-tagline').textContent = 'Two hearts. One universe.';
    } else {
      ch1Title.textContent = story.p1Name;
      document.getElementById('ch1-tagline').textContent = 'Written across the cosmos.';
    }

    // Chapter 2
    document.getElementById('ch2-label').textContent = `Chapter I · ${story.p1Name}'s Origin`;
    document.getElementById('ch2-title').textContent = `The Night ${story.p1Name} Arrived`;
    document.getElementById('ch2-date').textContent = formatDisplayDate(story.p1Date);
    setTextWithEm(
      document.getElementById('ch2-body'),
      `On this night, a ${formatMoonPhrase(story.p1Moon.phaseName)} (${story.p1Moon.illumPct}%) shone inside `,
      story.p1Moon.constellation,
      `—beginning the celestial road written for ${story.whoLabel}.`
    );
    document.getElementById('ch2-astro').textContent = `☽ ${story.p1Moon.phaseName} (${story.p1Moon.illumPct}%) · ${story.p1Moon.constellation}`;
    document.getElementById('ch2-next').setAttribute('data-next', story.mode === 'couple' ? 'ch3' : 'ch4');
    buildChips('ch2', story.ch2Cons, story.p1Moon.constellation);

    // Chapter 3 (Couple only)
    if (story.mode === 'couple' && story.p2Moon) {
      document.getElementById('ch3-label').textContent = `Chapter II · ${story.p2Name}'s Origin`;
      document.getElementById('ch3-title').textContent = `The Night ${story.p2Name} Arrived`;
      document.getElementById('ch3-date').textContent = formatDisplayDate(story.p2Date);
      setTextWithEm(
        document.getElementById('ch3-body'),
        `Under a ${formatMoonPhrase(story.p2Moon.phaseName)} (${story.p2Moon.illumPct}%) in `,
        story.p2Moon.constellation,
        `, ${story.p2Name}'s timeline joined the sky—guiding two journeys toward one meeting point.`
      );
      document.getElementById('ch3-astro').textContent = `☽ ${story.p2Moon.phaseName} (${story.p2Moon.illumPct}%) · ${story.p2Moon.constellation}`;
      buildChips('ch3', story.ch3Cons, story.p2Moon.constellation);
    }

    // Chapter 4 (Milestone Sky)
    const chNum = story.mode === 'couple' ? 'III' : 'II';
    document.getElementById('ch4-label').textContent = `Chapter ${chNum} · Defining Sky`;
    document.getElementById('ch4-title').textContent = story.msTitle;
    document.getElementById('ch4-date').textContent = `${formatDisplayDate(story.msDate)} · ${story.msTime}`;
    const c1 = C.CONS[story.ch4Info.primary[0]].label;
    const c2 = C.CONS[story.ch4Info.primary[1]].label;
    setTextWithEm(
      document.getElementById('ch4-body'),
      `Above ${story.loc.label}, `,
      `${c1} and ${c2}`,
      ` stood sentinel over this moment beneath a ${formatMoonPhrase(story.msMoon.phaseName)} in ${story.msMoon.constellation}.`
    );
    document.getElementById('ch4-astro').textContent =
      `${formatLatLon(story.loc.lat, story.loc.lon)} · ${story.loc.label} · ☽ ${story.msMoon.illumPct}%`;

    // Chapter 4 Moon Medallion
    document.getElementById('ch4-moon-title').textContent =
      `${story.msMoon.illumPct}% ${story.msMoon.phaseName}`;
    document.getElementById('ch4-moon-sub').textContent =
      `In ${story.msMoon.constellation} (${story.moonVisible ? 'above horizon' : 'below horizon'})`;
    renderMoonInset(story.msMoon.illum, story.msMoon.sunPA);

    // Ensure Capricornus/Moon constellation is included in ch4 chips
    const ch4ChipKeys = story.ch4Info.cons.slice(0, 4);
    if (ch4ChipKeys.indexOf(story.msMoon.constellation) === -1) {
      ch4ChipKeys[ch4ChipKeys.length - 1] = story.msMoon.constellation;
    }
    buildChips('ch4', ch4ChipKeys, story.ch4Info.primary[0], story.msMoon.constellation);

    // Chapter 5 Star Card
    document.getElementById('ch5-title').textContent = story.starObj.name.toUpperCase();
    document.getElementById('ch5-subtitle').textContent = story.starObj.bayer;
    document.getElementById('ch5-ra').textContent = story.starObj.raStr;
    document.getElementById('ch5-dec').textContent = story.starObj.decStr;
    document.getElementById('ch5-mag').textContent = story.starObj.mag;
    document.getElementById('ch5-dedication').textContent = `“${story.dedication}”`;
    document.getElementById('ch5-dedicated-to').textContent = `Dedicated to ${story.whoLabel}`;

    // Chapter 6 Finale Card
    document.getElementById('ch6-wish').textContent = story.wish;
    document.getElementById('ch6-sender').textContent = story.sender;
    document.getElementById('btn-back-sirius').textContent = `Revisit ${story.starObj.name}`;
  }

  function setTextWithEm(el, before, highlightText, after) {
    el.textContent = '';
    el.appendChild(document.createTextNode(before));
    const em = document.createElement('em');
    em.textContent = highlightText;
    el.appendChild(em);
    el.appendChild(document.createTextNode(after));
  }

  function buildChips(chapterId, keys, defaultKey, moonConKey) {
    const container = document.getElementById(`${chapterId}-tabs`);
    container.textContent = '';
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const con = C.CONS[k];
      if (!con) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'con-chip' + (k === defaultKey ? ' active' : '');
      btn.dataset.con = k;
      btn.textContent = k === moonConKey ? `${k} ☽` : k;
      btn.addEventListener('click', () => selectConstellationLore(chapterId, k, false));
      container.appendChild(btn);
    }
  }

  // ── Moon Inset & Lore Switcher ───────────────
  function renderMoonInset(illum, sunPA) {
    const c = document.getElementById('moon-inset-canvas');
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 38;
    c.width = Math.round(size * dpr);
    c.height = Math.round(size * dpr);
    c.style.width = size + 'px';
    c.style.height = size + 'px';
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    drawMoon(ctx, size * 0.5, size * 0.5, size * 0.34, illum, sunPA);
  }

  function updateLocateMoonButton(isViewingMoon) {
    const btn = document.getElementById('btn-locate-moon');
    if (!btn) return;
    btn.textContent = isViewingMoon ? 'Sky ↺' : 'Locate ↗';
  }

  function selectConstellationLore(chapterId, conKey, skipCameraMove) {
    const section = document.getElementById(chapterId);
    const chapterLore = CON_LORE[chapterId];
    if (!section || !chapterLore || !chapterLore[conKey]) return;

    const info = chapterLore[conKey];
    const chips = section.querySelectorAll('.con-chip');
    for (let i = 0; i < chips.length; i++) {
      chips[i].classList.toggle('active', chips[i].dataset.con === conKey);
    }

    const titleEl = section.querySelector('.lore-title');
    const bodyEl  = section.querySelector('.lore-meaning');
    if (titleEl) titleEl.textContent = info.title;
    if (bodyEl) {
      bodyEl.textContent = '';
      const s1 = document.createElement('strong');
      s1.textContent = 'Represents: ';
      const t1 = document.createTextNode(info.represents + ' ');
      const s2 = document.createElement('strong');
      s2.textContent = 'Their road: ';
      const t2 = document.createTextNode(info.road);
      bodyEl.appendChild(s1);
      bodyEl.appendChild(t1);
      bodyEl.appendChild(s2);
      bodyEl.appendChild(t2);
    }

    const cam = cameras[chapterId];
    if (cam) {
      cam.activeHL = info.hl || null;
      if (!skipCameraMove && info.focus) {
        cam.targetRa  = info.focus.ra;
        cam.targetDec = info.focus.dec;
        cam.targetFov = info.focus.fov;
      }
    }

    if (chapterId === 'ch4' && activeStory) {
      updateLocateMoonButton(conKey === activeStory.msMoon.constellation);
    }
  }

  // ── Interactive Pan & Zoom Controller ────────
  const cameras = {};

  function resetCamera(id) {
    if (VIEWS[id]) {
      const v = VIEWS[id];
      cameras[id] = {
        ra: v.cra, dec: v.cdec, fov: v.fov,
        targetRa: v.cra, targetDec: v.cdec, targetFov: v.fov,
        minFov: v.minFov, maxFov: v.maxFov,
      };
    } else if (id === 'ch5' && activeStory) {
      const s = activeStory.starObj;
      cameras.ch5 = {
        ra: s.ra, dec: s.dec, fov: 4.2,
        targetRa: s.ra, targetDec: s.dec, targetFov: 4.2,
        minFov: 1.8, maxFov: 28,
      };
    }
    return cameras[id];
  }

  function attachMapInteraction(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const canvas = section.querySelector('.sky-canvas');
    if (!canvas) return;

    let dragging = false, lastX = 0, lastY = 0;

    canvas.addEventListener('pointerdown', (ev) => {
      if (sectionId === 'ch5' && !canvas.classList.contains('interactive')) return;
      dragging = true;
      lastX = ev.clientX;
      lastY = ev.clientY;
      canvas.classList.add('dragging');
      document.body.style.userSelect = 'none';
      canvas.setPointerCapture(ev.pointerId);
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const cam = cameras[sectionId];
      if (!cam) return;

      const dx = ev.clientX - lastX;
      const dy = ev.clientY - lastY;
      lastX = ev.clientX;
      lastY = ev.clientY;

      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const scale = Math.min(w, h) / (4 * Math.tan(cam.fov * 0.25 * D2R));
      const radPerPx = 1 / scale;
      const cosDec = Math.max(0.25, Math.cos(cam.targetDec * D2R));

      cam.userMoved = true;
      cam.targetRa  = (cam.targetRa + (dx * radPerPx) / (15 * D2R * cosDec) + 24) % 24;
      cam.targetDec = Math.max(-75, Math.min(75, cam.targetDec + (dy * radPerPx) / D2R));
    });

    const endDrag = () => {
      dragging = false;
      canvas.classList.remove('dragging');
      document.body.style.userSelect = '';
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    canvas.addEventListener('wheel', (ev) => {
      if (sectionId === 'ch5' && !canvas.classList.contains('interactive')) return;
      ev.preventDefault();
      const cam = cameras[sectionId];
      if (!cam) return;
      const factor = ev.deltaY > 0 ? 1.12 : 0.89;
      cam.targetFov = Math.max(cam.minFov, Math.min(cam.maxFov, cam.targetFov * factor));
    }, { passive: false });

    const controls = section.querySelector('.map-controls');
    if (controls) {
      controls.addEventListener('click', (ev) => {
        const btn = ev.target.closest('.map-btn');
        if (!btn) return;
        const cam = cameras[sectionId];
        if (!cam) return;
        const action = btn.dataset.action;
        if (action === 'zoom-in') {
          cam.targetFov = Math.max(cam.minFov, cam.targetFov * 0.78);
        } else if (action === 'zoom-out') {
          cam.targetFov = Math.min(cam.maxFov, cam.targetFov * 1.28);
        } else if (action === 'reset') {
          const def = VIEWS[sectionId];
          if (def) {
            cam.targetRa  = def.cra;
            cam.targetDec = def.cdec;
            cam.targetFov = def.fov;
            cam.activeHL  = null;
            const firstKey = def.highlight && def.highlight[0];
            if (firstKey) selectConstellationLore(sectionId, firstKey, true);
          }
        }
      });
    }
  }

  // ── Navigation & Chapter State ───────────────
  let currentCh = 'ch1';
  let activeRenderer = null;
  let bg = null;
  let ch5RunId = 0;
  let ch5Timers = [];

  function clearCh5Timers() {
    while (ch5Timers.length) clearTimeout(ch5Timers.pop());
  }

  function updateNavDots(id) {
    const dots = document.querySelectorAll('.nav-dot');
    for (let i = 0; i < dots.length; i++) {
      dots[i].classList.toggle('active', dots[i].dataset.target === id);
    }
  }

  function resetChapter5UI() {
    clearCh5Timers();
    ch5RunId++;
    const overlay = document.getElementById('zoom-overlay');
    const card    = document.getElementById('star-card');
    const nav     = document.getElementById('chapter-nav');
    const hud     = document.getElementById('journey-hud');
    const pill    = document.getElementById('btn-open-studio');
    const ch5Canvas = document.querySelector('#ch5 .sky-canvas');

    if (overlay) overlay.classList.remove('visible', 'fading');
    if (card) card.classList.remove('visible');
    if (nav) nav.classList.remove('hidden');
    if (hud) hud.classList.remove('visible');
    if (pill) pill.classList.remove('hidden-during-flight');
    if (ch5Canvas) ch5Canvas.classList.remove('interactive');
  }

  function activateStarView(canvas, cam, card, star) {
    const revealStart = performance.now() * 0.001;
    canvas.classList.add('interactive');
    activeRenderer = (t) => {
      if (!cam.userMoved) {
        const narrowOffset = (window.innerWidth <= 900 && card.classList.contains('visible')) ? 1.15 : 0;
        cam.targetDec = star.dec - narrowOffset;
      }
      renderFinalStar(canvas, cam, star, t, Math.max(0, t - revealStart));
    };
  }

  function goTo(id, options) {
    if (!id) return;
    const opts = options || {};
    if (id === currentCh && id !== 'ch5' && !opts.force) return;

    resetChapter5UI();

    document.querySelectorAll('.chapter').forEach((sec) => {
      if (sec.id !== id) sec.classList.remove('active');
    });

    const nxt = document.getElementById(id);
    if (nxt) {
      nxt.classList.add('active');
      nxt.scrollTop = 0;
    }

    updateNavDots(id);
    if (bg) bg.setShift(id);

    if (VIEWS[id]) {
      const canvas = nxt.querySelector('.sky-canvas');
      const cam = resetCamera(id);
      const enterTime = performance.now() * 0.001;
      const defaultLoreKey = VIEWS[id].highlight && VIEWS[id].highlight[0];
      if (defaultLoreKey) selectConstellationLore(id, defaultLoreKey, true);
      if (canvas) {
        sizeCanvas(canvas);
        activeRenderer = (t) => renderSkyMap(canvas, VIEWS[id], cam, t, enterTime);
      }
    } else if (id === 'ch5') {
      activeRenderer = null;
      startChapter5(nxt, Boolean(opts.skipIntro));
    } else if (id === 'ch6') {
      const finaleCanvas = nxt.querySelector('.finale-canvas');
      if (finaleCanvas) {
        sizeCanvas(finaleCanvas);
        activeRenderer = (t) => renderFinaleCanvas(finaleCanvas, activeStory ? activeStory.mode : 'couple', t);
      } else {
        activeRenderer = null;
      }
    } else {
      activeRenderer = null;
    }

    currentCh = id;
  }

  function startChapter5(section, skipIntro) {
    if (!activeStory) return;
    const myRunId = ++ch5RunId;
    const isActiveRun = (id) => id === ch5RunId && currentCh === 'ch5';

    const canvas  = section.querySelector('.sky-canvas');
    const overlay = document.getElementById('zoom-overlay');
    const card    = document.getElementById('star-card');
    const nav     = document.getElementById('chapter-nav');
    const pill    = document.getElementById('btn-open-studio');
    const star    = activeStory.starObj;

    sizeCanvas(canvas);
    const cam = resetCamera('ch5');

    if (skipIntro) {
      activateStarView(canvas, cam, card, star);
      card.classList.add('visible');
      return;
    }

    if (nav) nav.classList.add('hidden');
    if (pill) pill.classList.add('hidden-during-flight');
    overlay.classList.add('visible');

    ch5Timers.push(setTimeout(() => {
      if (!isActiveRun(myRunId)) return;
      overlay.classList.add('fading');

      runCosmicJourney(canvas, VIEWS.ch4, star, myRunId, isActiveRun, () => {
        if (!isActiveRun(myRunId)) return;

        overlay.classList.remove('visible', 'fading');
        if (nav) nav.classList.remove('hidden');
        if (pill) pill.classList.remove('hidden-during-flight');
        activateStarView(canvas, cam, card, star);

        ch5Timers.push(setTimeout(() => {
          if (!isActiveRun(myRunId)) return;
          card.classList.add('visible');
        }, 900));
      });
    }, 1500));
  }

  // ── Studio Mode, URL Serialization & Live Preview ─
  function getFormConfig() {
    const activeModeBtn = document.querySelector('.mode-btn.active');
    const mode = activeModeBtn ? activeModeBtn.dataset.mode : 'couple';
    return {
      mode,
      p1Name: document.getElementById('in-p1-name').value,
      p1Date: document.getElementById('in-p1-date').value,
      p2Name: document.getElementById('in-p2-name').value,
      p2Date: document.getElementById('in-p2-date').value,
      msTitle: document.getElementById('in-ms-title').value,
      msDate: document.getElementById('in-ms-date').value,
      msTime: document.getElementById('in-ms-time').value,
      city: document.getElementById('in-city').value,
      place: document.getElementById('in-custom-place').value,
      lat: document.getElementById('in-custom-lat').value,
      lon: document.getElementById('in-custom-lon').value,
      starId: document.getElementById('in-star').value,
      sender: document.getElementById('in-sender').value,
      dedication: document.getElementById('in-dedication').value,
      wish: document.getElementById('in-wish').value,
    };
  }

  function applyFormConfig(cfg) {
    const mode = cfg.mode === 'solo' ? 'solo' : 'couple';
    document.querySelectorAll('.mode-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    document.getElementById('p2-row').classList.toggle('hidden', mode === 'solo');

    document.getElementById('in-p1-name').value = cfg.p1Name || '';
    document.getElementById('in-p1-date').value = cfg.p1Date || '1999-06-18';
    document.getElementById('in-p2-name').value = cfg.p2Name || '';
    document.getElementById('in-p2-date').value = cfg.p2Date || '2000-09-12';
    document.getElementById('in-ms-title').value = cfg.msTitle || '';
    document.getElementById('in-ms-date').value = cfg.msDate || '2024-02-14';
    document.getElementById('in-ms-time').value = cfg.msTime || '20:00';
    document.getElementById('in-city').value = cfg.city || 'pune';
    document.getElementById('in-custom-place').value = cfg.place || '';
    if (cfg.lat) document.getElementById('in-custom-lat').value = cfg.lat;
    if (cfg.lon) document.getElementById('in-custom-lon').value = cfg.lon;
    document.getElementById('custom-coords-row').classList.toggle('hidden', document.getElementById('in-city').value !== 'custom');
    document.getElementById('in-star').value = cfg.starId || 'auto';
    document.getElementById('in-sender').value = cfg.sender || '';
    document.getElementById('in-dedication').value = cfg.dedication || '';
    document.getElementById('in-wish').value = cfg.wish || '';
  }

  function encodeShareHash(cfg) {
    const json = JSON.stringify(cfg);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return '#g=' + b64;
  }

  function decodeShareHash(hash) {
    if (!hash || !hash.startsWith('#g=')) return null;
    try {
      const b64 = hash.slice(3).replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      const obj = JSON.parse(json);
      return obj && typeof obj === 'object' ? obj : null;
    } catch (_err) {
      return null;
    }
  }

  function updateLivePreview() {
    const cfg = getFormConfig();
    const preview = buildStory(cfg);

    document.getElementById('prev-heading').textContent = preview.whoLabel;
    document.getElementById('prev-tagline').textContent =
      preview.mode === 'couple' ? 'Two Hearts · 6-Chapter Celestial Journey' : 'One Soul · 5-Chapter Celestial Journey';

    const list = document.getElementById('preview-list');
    list.textContent = '';

    const items = [
      {
        label: `${preview.p1Name}'s Origin (${formatDisplayDate(preview.p1Date)})`,
        val: `☽ ${preview.p1Moon.illumPct}% ${preview.p1Moon.phaseName} in ${preview.p1Moon.constellation}`,
      },
    ];
    if (preview.mode === 'couple' && preview.p2Moon) {
      items.push({
        label: `${preview.p2Name}'s Origin (${formatDisplayDate(preview.p2Date)})`,
        val: `☽ ${preview.p2Moon.illumPct}% ${preview.p2Moon.phaseName} in ${preview.p2Moon.constellation}`,
      });
    }
    items.push({
      label: `${preview.msTitle} (${formatDisplayDate(preview.msDate)} · ${preview.msTime})`,
      val: `Overhead in ${preview.loc.label}: ${C.CONS[preview.ch4Info.primary[0]].label} & ${C.CONS[preview.ch4Info.primary[1]].label} · ☽ ${preview.msMoon.illumPct}% ${preview.msMoon.phaseName}`,
    });

    items.forEach((it) => {
      const div = document.createElement('div');
      div.className = 'preview-item';
      const lbl = document.createElement('div');
      lbl.className = 'preview-item-label';
      lbl.textContent = it.label;
      const val = document.createElement('div');
      val.className = 'preview-item-val';
      val.textContent = it.val;
      div.appendChild(lbl);
      div.appendChild(val);
      list.appendChild(div);
    });

    const badge = document.getElementById('prev-star-badge');
    badge.textContent = '';
    const stTitle = document.createElement('strong');
    stTitle.textContent = `✦ ${preview.starObj.name} (${preview.starObj.mag} mag)`;
    const stDesc = document.createElement('span');
    stDesc.textContent = `${preview.starObj.tagline} — ${preview.starObj.meaning}`;
    badge.appendChild(stTitle);
    badge.appendChild(stDesc);
  }

  function launchExperience(cfg, updateHash) {
    activeStory = buildStory(cfg);
    populateExperienceDOM(activeStory);

    if (updateHash) {
      history.replaceState(null, '', encodeShareHash(cfg));
    }

    document.getElementById('studio-screen').classList.remove('active');
    document.getElementById('experience-root').classList.add('active');
    goTo('ch1', { force: true });
  }

  function openStudio() {
    resetChapter5UI();
    activeRenderer = null;
    if (bg) bg.setShift('studio');
    document.getElementById('experience-root').classList.remove('active');
    document.getElementById('studio-screen').classList.add('active');
    updateLivePreview();
  }

  // ── HiDPI Canvas Sizing ──────────────────────
  function sizeCanvas(c) {
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    c.width  = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    c.style.width  = w + 'px';
    c.style.height = h + 'px';
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resizeAll() {
    if (bg) sizeCanvas(bg.canvas);
    document.querySelectorAll('.sky-canvas, .finale-canvas').forEach(sizeCanvas);
  }

  function loop(now) {
    const t = now * 0.001;
    if (bg) bg.render(t);
    if (activeRenderer) activeRenderer(t);
    requestAnimationFrame(loop);
  }

  // ── Initialisation ───────────────────────────
  function init() {
    const bgCanvas = document.getElementById('bg-canvas');
    sizeCanvas(bgCanvas);
    bg = new BGStarfield(bgCanvas);

    // Populate city dropdown
    const citySel = document.getElementById('in-city');
    E.CITIES.forEach((city) => {
      const opt = document.createElement('option');
      opt.value = city.id;
      opt.textContent = city.label;
      citySel.appendChild(opt);
    });
    const customOpt = document.createElement('option');
    customOpt.value = 'custom';
    customOpt.textContent = 'Custom Lat / Lon...';
    citySel.appendChild(customOpt);

    // Populate featured star selector
    const starSel = document.getElementById('in-star');
    const autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = 'Auto-Pick Brightest Star Overhead';
    starSel.appendChild(autoOpt);
    C.FEATURED_STARS.forEach((st) => {
      const opt = document.createElement('option');
      opt.value = st.id;
      opt.textContent = `${st.name} (${st.mag} mag · ${st.constellation})`;
      starSel.appendChild(opt);
    });

    // Studio mode buttons
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('p2-row').classList.toggle('hidden', btn.dataset.mode === 'solo');
        updateLivePreview();
      });
    });

    citySel.addEventListener('change', () => {
      document.getElementById('custom-coords-row').classList.toggle('hidden', citySel.value !== 'custom');
      updateLivePreview();
    });

    document.getElementById('studio-form').addEventListener('input', updateLivePreview);

    document.getElementById('btn-sample').addEventListener('click', () => {
      applyFormConfig({
        mode: 'couple',
        p1Name: 'Ruchi',
        p1Date: '2002-11-25',
        p2Name: 'Prabhat',
        p2Date: '2002-11-27',
        msTitle: 'Written in the Stars',
        msDate: '2022-03-28',
        msTime: '19:00',
        city: 'pune',
        starId: 'sirius',
        sender: 'Rohant',
        dedication: 'Out of billions of celestial bodies, we chose Sirius. It is the absolute brightest star in the night sky. May you prosper and keep shining together, today and always.',
        wish: 'May your journey together be filled with endless light, quiet wonder, and a lifetime of happiness that outshines every star in the sky.',
      });
      updateLivePreview();
    });

    document.getElementById('studio-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      launchExperience(getFormConfig(), true);
    });

    document.getElementById('btn-copy-link').addEventListener('click', () => {
      const cfg = getFormConfig();
      const hash = encodeShareHash(cfg);
      history.replaceState(null, '', hash);
      const url = window.location.href;
      const status = document.getElementById('copy-status');

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => {
          status.textContent = '✓ Gift link copied to clipboard!';
          setTimeout(() => { status.textContent = ''; }, 3500);
        }).catch(() => {
          status.textContent = '✓ Link updated in browser URL bar — copy & share!';
        });
      } else {
        status.textContent = '✓ Link updated in browser URL bar — copy & share!';
      }
    });

    // Experience controls
    document.getElementById('btn-open-studio').addEventListener('click', openStudio);
    document.getElementById('btn-begin').addEventListener('click', () => goTo('ch2'));

    document.querySelectorAll('.btn-next').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-next');
        if (target) goTo(target);
      });
    });

    document.getElementById('btn-replay').addEventListener('click', () => goTo('ch5', { force: true }));
    document.getElementById('btn-back-sirius').addEventListener('click', () => goTo('ch5', { skipIntro: true, force: true }));
    document.getElementById('btn-restart').addEventListener('click', () => goTo('ch1'));

    document.getElementById('btn-locate-moon').addEventListener('click', () => {
      if (!activeStory) return;
      const ch4 = document.getElementById('ch4');
      const activeChip = ch4 && ch4.querySelector('.con-chip.active');
      const moonCon = activeStory.msMoon.constellation;
      const onMoon = activeChip && activeChip.dataset.con === moonCon;
      selectConstellationLore('ch4', onMoon ? activeStory.ch4Info.primary[0] : moonCon, false);
    });

    window.addEventListener('keydown', (ev) => {
      if (!document.getElementById('experience-root').classList.contains('active')) return;
      const idx = CHAPTER_ORDER.indexOf(currentCh);
      if (ev.key === 'ArrowRight' && idx < CHAPTER_ORDER.length - 1) {
        goTo(CHAPTER_ORDER[idx + 1]);
      } else if (ev.key === 'ArrowLeft' && idx > 0) {
        goTo(CHAPTER_ORDER[idx - 1]);
      }
    });

    ['ch2', 'ch3', 'ch4', 'ch5'].forEach(attachMapInteraction);

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeAll, 140);
    });

    // Boot: check URL share payload, otherwise open Studio Builder
    const sharedCfg = decodeShareHash(window.location.hash);
    if (sharedCfg) {
      applyFormConfig(sharedCfg);
      launchExperience(sharedCfg, false);
    } else {
      document.getElementById('studio-screen').classList.add('active');
      applyFormConfig({
        mode: 'couple',
        p1Name: 'Elena',
        p1Date: '1999-06-18',
        p2Name: 'Julian',
        p2Date: '1998-11-04',
        msTitle: 'Written in the Stars',
        msDate: '2024-02-14',
        msTime: '20:00',
        city: 'london',
        starId: 'auto',
        sender: 'Your Forever Friend',
      });
      updateLivePreview();
    }

    requestAnimationFrame(loop);
    document.body.classList.add('ready');
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(init);
  } else {
    window.addEventListener('DOMContentLoaded', init);
  }
})();
