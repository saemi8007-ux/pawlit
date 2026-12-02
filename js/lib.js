/* ============================================================
   Pawlit — small utilities, procedural textures,
   shared terrain, storage helpers
   ============================================================ */
(function () {
  const THREE = window.THREE;
  window.RH = window.RH || {};
  const RH = window.RH;

  const U = {};

  U.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.smoothstep = (a, b, x) => {
    const t = U.clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  U.damp = (a, b, lambda, dt) => U.lerp(a, b, 1 - Math.exp(-lambda * dt));
  U.rand = (seed) => {
    let s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  U.angleLerp = (a, b, t) => {
    let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  };
  U.$ = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* seeded pseudo-random generator (mulberry32) */
  U.rng = (seed) => {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* ---------- shared terrain ---------- */
  const SANCTUARY_Z = -38;
  const SANCTUARY_TOP = 7.4;
  U.SANCTUARY = { x: 0, z: SANCTUARY_Z, y: SANCTUARY_TOP };

  /* three outdoor zones — each species plays in its own corner of the hill */
  U.ZONES = {
    dog:   { key: 'dog',   x: 0,   z: -8, r: 19, y: 0.05, hub: [0, 5.0] },
    cat:   { key: 'cat',   x: -34, z: 18, r: 15, y: 1.25, hub: [-27.0, 13.5] },
    small: { key: 'small', x: 34,  z: 18, r: 15, y: 0.85, hub: [27.0, 13.5] }
  };
  U.ZONE_LIST = [U.ZONES.dog, U.ZONES.cat, U.ZONES.small];

  U.terrainH = function (x, z) {
    const base =
      Math.sin(x * 0.055) * 1.55 +
      Math.cos(z * 0.05) * 1.3 +
      Math.sin((x + z) * 0.032) * 1.0 +
      Math.cos(x * 0.15 + z * 0.09) * 0.33;
    const r = Math.hypot(x, z + 3);
    const open = U.smoothstep(7, 30, r);          // flat, open play area
    let h = base * (0.30 + 0.7 * open);
    // each zone is levelled into a gentle meadow of its own
    U.ZONE_LIST.forEach(Zn => {
      const dz = Math.hypot(x - Zn.x, z - Zn.z);
      const p = 1 - U.smoothstep(Zn.r * 0.45, Zn.r * 1.5, dz);
      if (p > 0.001) {
        const g = Zn.y +
          Math.sin((x - Zn.x) * 0.10) * 0.38 +
          Math.cos((z - Zn.z) * 0.12) * 0.32 +
          Math.sin((x + z) * 0.05) * 0.18;
        h = h * (1 - p) + g * p;
      }
    });
    // sanctuary hill
    const d = Math.hypot(x, z - SANCTUARY_Z);
    const plateau = 1 - U.smoothstep(14, 34, d);
    h = h * (1 - plateau) + SANCTUARY_TOP * plateau;
    // gentle path ridge toward the sanctuary
    const path = Math.exp(-Math.pow(x / 7, 2)) * U.smoothstep(-10, -24, z) * U.smoothstep(-44, -36, z);
    h += path * 0.6;
    return h;
  };

  /* ---------- canvas helpers ---------- */
  U.canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  };

  U.tex = (canvas, repeat) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  };

  U.glowTex = function () {
    const c = U.canvas(128, 128), x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,248,225,0.85)');
    g.addColorStop(0.55, 'rgba(255,231,180,0.35)');
    g.addColorStop(1, 'rgba(255,220,160,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  };

  U.puffTex = function () {
    const c = U.canvas(256, 256), x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 10, 128, 128, 126);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.45, 'rgba(255,252,246,0.6)');
    g.addColorStop(0.75, 'rgba(255,246,236,0.22)');
    g.addColorStop(1, 'rgba(255,240,230,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  };

  U.marbleTex = function () {
    const c = U.canvas(1024, 1024), x = c.getContext('2d');
    x.fillStyle = '#F7F1E7'; x.fillRect(0, 0, 1024, 1024);
    const rnd = U.rng(7);
    for (let i = 0; i < 26; i++) {
      const y0 = rnd() * 1024, sway = 60 + rnd() * 160;
      x.beginPath();
      x.moveTo(-20, y0);
      for (let px = 0; px <= 1024; px += 64) {
        x.lineTo(px, y0 + Math.sin((px / 1024) * Math.PI * 2 + i) * sway * 0.35 + (rnd() - 0.5) * 26);
      }
      x.strokeStyle = i % 3 === 0 ? 'rgba(196,178,152,0.28)' : 'rgba(214,199,177,0.16)';
      x.lineWidth = 1 + rnd() * 3;
      x.stroke();
    }
    for (let i = 0; i < 40; i++) {
      const gx = rnd() * 1024, gy = rnd() * 1024, r = 20 + rnd() * 90;
      const g = x.createRadialGradient(gx, gy, 0, gx, gy, r);
      g.addColorStop(0, 'rgba(236,225,207,0.20)');
      g.addColorStop(1, 'rgba(236,225,207,0)');
      x.fillStyle = g; x.fillRect(gx - r, gy - r, r * 2, r * 2);
    }
    return U.tex(c);
  };

  U.woodTex = function (base, dark) {
    const c = U.canvas(512, 512), x = c.getContext('2d');
    x.fillStyle = base; x.fillRect(0, 0, 512, 512);
    const rnd = U.rng(21);
    for (let i = 0; i < 190; i++) {
      const y = rnd() * 512;
      x.beginPath();
      x.moveTo(0, y);
      for (let px = 0; px <= 512; px += 32) {
        x.lineTo(px, y + Math.sin(px * 0.02 + i) * 3 + (rnd() - 0.5) * 2);
      }
      x.strokeStyle = i % 4 === 0 ? dark : 'rgba(120,80,48,0.10)';
      x.globalAlpha = 0.12 + rnd() * 0.22;
      x.lineWidth = 0.6 + rnd() * 1.8;
      x.stroke();
    }
    x.globalAlpha = 1;
    return U.tex(c);
  };

  U.plasterTex = function () {
    const c = U.canvas(512, 512), x = c.getContext('2d');
    x.fillStyle = '#F8EFDF'; x.fillRect(0, 0, 512, 512);
    const rnd = U.rng(3);
    for (let i = 0; i < 5000; i++) {
      x.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(206,188,164,0.16)';
      x.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    return U.tex(c);
  };

  U.grassTex = function () {
    const c = U.canvas(512, 512), x = c.getContext('2d');
    x.fillStyle = '#B2D48C'; x.fillRect(0, 0, 512, 512);
    const rnd = U.rng(313);
    for (let i = 0; i < 260; i++) {
      const gx = rnd() * 512, gy = rnd() * 512, r = 18 + rnd() * 60;
      const g = x.createRadialGradient(gx, gy, 0, gx, gy, r);
      const light = rnd() > 0.45;
      g.addColorStop(0, light ? 'rgba(224,242,180,0.55)' : 'rgba(118,160,86,0.45)');
      g.addColorStop(1, 'rgba(180,215,140,0)');
      x.fillStyle = g;
      x.beginPath(); x.arc(gx, gy, r, 0, Math.PI * 2); x.fill();
    }
    for (let i = 0; i < 2600; i++) {
      const gx = rnd() * 512, gy = rnd() * 512;
      x.strokeStyle = rnd() > 0.5 ? 'rgba(160,200,120,0.5)' : 'rgba(120,160,86,0.35)';
      x.lineWidth = 0.8;
      x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + (rnd() - 0.5) * 3, gy - 2 - rnd() * 4); x.stroke();
    }
    return U.tex(c);
  };

  U.pawPlaceholder = function (name, fur) {
    const c = U.canvas(512, 512), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#FBEEDC'); g.addColorStop(0.5, '#F6E2C8'); g.addColorStop(1, '#EFD3B4');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.save();
    x.translate(256, 250);
    x.fillStyle = fur || '#E2BE93';
    x.globalAlpha = 0.55;
    x.beginPath(); x.ellipse(0, 40, 92, 78, 0, 0, Math.PI * 2); x.fill();
    [[-96, -30, 30, 40], [-34, -78, 30, 42], [34, -78, 30, 42], [96, -30, 30, 40]].forEach(p => {
      x.beginPath(); x.ellipse(p[0], p[1], p[2], p[3], 0, 0, Math.PI * 2); x.fill();
    });
    x.restore();
    x.globalAlpha = 1;
    x.fillStyle = 'rgba(120,92,64,0.55)';
    x.font = '600 40px Pretendard, sans-serif';
    x.textAlign = 'center';
    x.fillText((name || '').slice(0, 12), 256, 440);
    return U.tex(c);
  };

  /* ---------- image loading ---------- */
  const imgCache = new Map();
  /* Supabase Storage photos come from another origin. They are requested with
     CORS so the pixels can be used as a WebGL texture — an image that would
     taint the canvas is refused instead of breaking the whole 3D scene. */
  U.loadImage = function (src) {
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    imgCache.set(src, p);
    return p;
  };

  U.photoTexture = function (img) {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };

  /* circular portrait badge: photo + name plate, drawn on one canvas */
  U.badgeCanvas = function (img, name, opts) {
    const S = 512;
    const c = U.canvas(S, S), x = c.getContext('2d');
    const cx = S / 2, cy = 210, r = 150;
    x.clearRect(0, 0, S, S);
    // soft halo
    const halo = x.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 1.42);
    halo.addColorStop(0, 'rgba(255,250,240,0.55)');
    halo.addColorStop(1, 'rgba(255,250,240,0)');
    x.fillStyle = halo; x.fillRect(0, 0, S, S);
    // ring
    x.beginPath(); x.arc(cx, cy, r + 13, 0, Math.PI * 2);
    x.fillStyle = 'rgba(255,252,246,0.94)'; x.fill();
    x.beginPath(); x.arc(cx, cy, r + 4, 0, Math.PI * 2);
    x.strokeStyle = (opts && opts.ring) || '#E8C9A0'; x.lineWidth = 6; x.stroke();
    // photo
    x.save();
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.clip();
    if (img) {
      const s = Math.max(img.width, img.height);
      x.drawImage(img, cx - (img.width / s) * r, cy - (img.height / s) * r, (img.width / s) * r * 2, (img.height / s) * r * 2);
    } else {
      const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      g.addColorStop(0, '#FBEAD2'); g.addColorStop(1, '#EFC9A4');
      x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
      x.fillStyle = 'rgba(160,120,80,0.45)';
      x.font = '700 120px Pretendard, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText((name || '?').slice(0, 1).toUpperCase(), cx, cy);
    }
    x.restore();
    // name plate
    const label = name || '';
    x.font = '700 54px Pretendard, sans-serif';
    const tw = Math.min(S - 40, x.measureText(label).width + 76);
    const bx = cx - tw / 2, by = 380, bh = 82, br = 41;
    x.beginPath();
    x.roundRect ? x.roundRect(bx, by, tw, bh, br) : x.rect(bx, by, tw, bh);
    x.fillStyle = 'rgba(255,251,244,0.95)'; x.fill();
    x.strokeStyle = 'rgba(214,178,136,0.65)'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#5A4436';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(label, cx, by + bh / 2 + 3);
    return c;
  };

  /* wood plank sign with a name carved on it */
  U.plaqueCanvas = function (title, sub, opts) {
    const o = opts || {};
    const S = 512, H = 192;
    const c = U.canvas(S, H), x = c.getContext('2d');
    x.clearRect(0, 0, S, H);
    x.fillStyle = o.bg || '#EFE0C4';
    const r = 18;
    x.beginPath();
    x.roundRect ? x.roundRect(14, 14, S - 28, H - 28, r) : x.rect(14, 14, S - 28, H - 28);
    x.fill();
    x.strokeStyle = o.border || 'rgba(150,112,72,0.6)'; x.lineWidth = 4; x.stroke();
    // grain
    const rnd = U.rng(41);
    x.save();
    x.globalAlpha = 0.12;
    for (let i = 0; i < 26; i++) {
      const y = 20 + rnd() * (H - 40);
      x.beginPath(); x.moveTo(20, y);
      for (let px = 20; px < S - 20; px += 40) x.lineTo(px, y + Math.sin(px * 0.03 + i) * 2.4);
      x.strokeStyle = '#8A6A48'; x.lineWidth = 1 + rnd() * 1.6; x.stroke();
    }
    x.restore();
    x.fillStyle = o.ink || '#5A4436';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 ' + (o.size || 56) + 'px Pretendard, sans-serif';
    x.fillText(title, S / 2, sub ? 78 : H / 2);
    if (sub) {
      x.font = '500 ' + (o.subSize || 26) + 'px Pretendard, sans-serif';
      x.fillStyle = o.subInk || 'rgba(110,86,64,0.85)';
      x.fillText(sub, S / 2, 132);
    }
    return c;
  };

  U.textSprite = function (text, opts) {
    const o = opts || {};
    const S = 512, H = 160;
    const c = U.canvas(S, H), x = c.getContext('2d');
    x.font = '700 ' + (o.size || 62) + 'px Pretendard, sans-serif';
    const tw = Math.min(S - 24, x.measureText(text).width + 70);
    const bx = (S - tw) / 2, by = 30, bh = 96, br = 48;
    x.beginPath();
    x.roundRect ? x.roundRect(bx, by, tw, bh, br) : x.rect(bx, by, tw, bh);
    x.fillStyle = o.bg || 'rgba(255,251,243,0.86)'; x.fill();
    x.strokeStyle = o.border || 'rgba(214,178,136,0.5)'; x.lineWidth = 3; x.stroke();
    x.fillStyle = o.color || '#5A4436';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, S / 2, by + bh / 2 + 2);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  /* ---------- zone helpers ---------- */
  U.zoneAt = function (x, z) {
    let best = null, bestD = 1e9;
    U.ZONE_LIST.forEach(Zn => {
      const d = Math.hypot(x - Zn.x, z - Zn.z);
      if (d < Zn.r * 1.2 && d < bestD) { best = Zn; bestD = d; }
    });
    return best;
  };
  U.zoneOfKey = k => U.ZONES[k] || U.ZONES.dog;

  /* ---------- petal / leaf / clover textures ---------- */
  U.checkerTex = function (a, b, n) {
    const S = 256, c = U.canvas(S, S), x = c.getContext('2d');
    const cells = n || 8;
    for (let i = 0; i < cells; i++) {
      for (let j = 0; j < cells; j++) {
        x.fillStyle = (i + j) % 2 ? a : b;
        x.fillRect(i * S / cells, j * S / cells, S / cells, S / cells);
      }
    }
    return U.tex(c);
  };
  U.petalTex = function (color) {
    const c = U.canvas(64, 64), x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.42, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.ellipse(32, 32, 30, 22, 0, 0, Math.PI * 2); x.fill();
    return new THREE.CanvasTexture(c);
  };

  /* ---------- storage ---------- */
  const READY = {
    dogs: 'rh.dogs.v1',
    gb: 'rh.guestbook.v1',
    offer: 'rh.offerings.v1',
    prefs: 'rh.prefs.v1',
    pass: 'rh.pass.v1',
    decor: 'rh.decor.v1',
    outfits: 'rh.outfits.v1',
    paws: 'rh.paws.v1',
    wall: 'rh.wall.v1',
    rest: 'rh.rest.v1',
    album: 'rh.album.v1',
    bloom: 'rh.bloom.v1',
    trees: 'rh.trees.v1',
    habits: 'rh.habits.v1',
    easel: 'rh.easel.v1',
    mailbox: 'rh.mailbox.v1'
  };
  U.KEYS = READY;
  U.load = (k, fb) => {
    try {
      const raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fb;
    } catch (e) { return fb; }
  };
  U.save = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  };

  RH.U = U;
})();
