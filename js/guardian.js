/* ============================================================
   Pawlit — the guardian who walks beside them
     · a simple, warm 3D guardian figure (no face details beyond eyes)
     · follows the chosen companion, or stays close and watches
     · kneels in to stroke a companion, while hearts and starlight rise
   ============================================================ */
(function () {
  const THREE = window.THREE;
  const RH = window.RH;
  const U = RH.U;
  const clamp = U.clamp, lerp = U.lerp;

  const MAT = (c, o) => new THREE.MeshStandardMaterial(Object.assign({
    color: new THREE.Color(c), roughness: 0.93, metalness: 0
  }, o || {}));

  /* ---------- soft sprite textures ---------- */
  function heartTex() {
    const c = U.canvas(128, 128), x = c.getContext('2d');
    x.clearRect(0, 0, 128, 128);
    x.save();
    x.translate(64, 70);
    x.beginPath();
    x.moveTo(0, 36);
    x.bezierCurveTo(-54, 4, -42, -46, -2, -22);
    x.bezierCurveTo(0, -21, 0, -21, 2, -22);
    x.bezierCurveTo(42, -46, 54, 4, 0, 36);
    x.closePath();
    const g = x.createRadialGradient(-12, -8, 4, 0, 6, 56);
    g.addColorStop(0, 'rgba(255,255,255,0.98)');
    g.addColorStop(0.38, 'rgba(255,214,224,0.96)');
    g.addColorStop(1, 'rgba(236,132,156,0.82)');
    x.fillStyle = g;
    x.fill();
    x.restore();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function starTex() {
    const c = U.canvas(128, 128), x = c.getContext('2d');
    x.clearRect(0, 0, 128, 128);
    x.save();
    x.translate(64, 64);
    const g = x.createRadialGradient(0, 0, 2, 0, 0, 62);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.30, 'rgba(255,240,196,0.85)');
    g.addColorStop(1, 'rgba(255,220,150,0)');
    x.fillStyle = g;
    x.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 62 : 17;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.closePath();
    x.fill();
    x.restore();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* ============================================================
     PetFx — hearts & starlight that rise when a companion is stroked
     ============================================================ */
  RH.PetFx = function (scene) {
    this.scene = scene;
    this.items = [];
    this.heart = heartTex();
    this.star = starTex();
  };

  RH.PetFx.prototype.burst = function (x, y, z, kind) {
    const pat = kind === 'pat';
    const hearts = pat ? 9 : 14;
    const stars = pat ? 12 : 9;
    for (let i = 0; i < hearts; i++) this.spawn('heart', x, y, z, i);
    for (let i = 0; i < stars; i++) this.spawn('star', x, y, z, i + 40);
    if (this.items.length > 260) {
      const drop = this.items.splice(0, this.items.length - 260);
      drop.forEach(it => {
        this.scene.remove(it.sprite);
        if (it.sprite.material) it.sprite.material.dispose();
      });
    }
  };

  RH.PetFx.prototype.spawn = function (type, x, y, z, i) {
    const isHeart = type === 'heart';
    const mat = new THREE.SpriteMaterial({
      map: isHeart ? this.heart : this.star,
      transparent: true, depthWrite: false, opacity: 0,
      color: isHeart ? 0xFFFFFF : 0xFFE9BC,
      blending: THREE.NormalBlending, fog: false
    });
    const s = new THREE.Sprite(mat);
    const rnd = U.rng(((i + 1) * 31 + (isHeart ? 7 : 19) + Math.floor(Math.random() * 9991)) >>> 0);
    const sc = isHeart ? 0.19 + rnd() * 0.10 : 0.10 + rnd() * 0.09;
    s.position.set(
      x + (rnd() - 0.5) * 0.55,
      y + (rnd() - 0.5) * 0.22,
      z + (rnd() - 0.5) * 0.55
    );
    s.scale.setScalar(sc);
    s.material.rotation = rnd() * Math.PI * 2;
    this.scene.add(s);
    this.items.push({
      sprite: s, base: s.position.clone(), sc,
      life: 0, ttl: (isHeart ? 1.5 : 1.9) + rnd() * 0.7,
      up: (isHeart ? 0.55 : 0.8) + rnd() * 0.5,
      drift: (rnd() - 0.5) * 0.5, ph: rnd() * 6.28,
      spin: (rnd() - 0.5) * 2.2, isHeart, dead: false
    });
  };

  RH.PetFx.prototype.update = function (dt, t) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.life += dt;
      const k = it.life / it.ttl;
      if (k >= 1) {
        this.scene.remove(it.sprite);
        it.sprite.material.dispose();
        this.items.splice(i, 1);
        continue;
      }
      const rise = 1 - Math.pow(1 - k, 2);
      it.sprite.position.y = it.base.y + it.up * rise;
      it.sprite.position.x = it.base.x + Math.sin(k * 6 + it.ph) * 0.14 + it.drift * k;
      it.sprite.position.z = it.base.z + Math.cos(k * 5 + it.ph) * 0.12;
      const grow = k < 0.18 ? 0.5 + (k / 0.18) * 0.5 : 1;
      const fade = k > 0.55 ? (1 - (k - 0.55) / 0.45) : 1;
      it.sprite.scale.setScalar(it.sc * grow * (0.9 + 0.1 * (1 - k)));
      it.sprite.material.opacity = clamp(0.95 * fade, 0, 1);
      it.sprite.material.rotation += it.spin * dt;
    }
  };

  /* ============================================================
     the guardian figure
     ============================================================ */
  function buildFigure() {
    const g = new THREE.Group();          // world anchor
    const root = new THREE.Group();       // this is what leans / bobs
    g.add(root);

    const parts = {};

    const skin = MAT('#F4D6BB');
    const skinWarm = MAT('#EDC7A9');
    const hair = MAT('#5E4436', { roughness: 0.82 });
    const knit = MAT('#E9C3B6', { roughness: 0.98 });
    const knitLight = MAT('#F2D8C4', { roughness: 0.98 });
    const skirt = MAT('#D9C2A6', { roughness: 0.98 });
    const trouser = MAT('#8E7C6B', { roughness: 0.96 });
    const shoe = MAT('#6E5747', { roughness: 0.9 });
    const scarf = MAT('#D98F7F', { roughness: 0.95 });
    const eyeMat = MAT('#3A2E28', { roughness: 0.3 });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xE8A091, transparent: true, opacity: 0.32 });

    /* legs + shoes */
    [-1, 1].forEach((sx, i) => {
      const hip = new THREE.Group();
      hip.position.set(sx * 0.095, 0.46, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.050, 0.44, 12), trouser);
      leg.position.y = -0.22;
      leg.castShadow = true;
      hip.add(leg);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), shoe);
      foot.scale.set(1.0, 0.55, 1.5);
      foot.position.set(0, -0.44, 0.035);
      hip.add(foot);
      hip.userData.front = sx < 0;
      root.add(hip);
      parts.legs = parts.legs || [];
      parts.legs.push(hip);
    });

    /* the long, soft coat */
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.335, 0.64, 22, 1, true), skirt);
    coat.position.y = 0.67;
    coat.castShadow = true;
    coat.material.side = THREE.DoubleSide;
    root.add(coat);
    const coatHem = new THREE.Mesh(new THREE.TorusGeometry(0.328, 0.022, 8, 30), knitLight);
    coatHem.rotation.x = Math.PI / 2;
    coatHem.position.y = 0.36;
    root.add(coatHem);

    /* body */
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.185, 0.30, 10, 20), knit);
    torso.position.y = 1.06;
    torso.scale.set(1, 1, 0.86);
    torso.castShadow = true;
    root.add(torso);
    parts.torso = torso;
    // soft shoulders, so the arms read as arms
    [-1, 1].forEach(sx => {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), knit);
      sh.scale.set(1, 0.9, 0.95);
      sh.position.set(sx * 0.155, 1.235, 0);
      root.add(sh);
    });

    /* a soft scarf */
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.046, 10, 26), scarf);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.y = 1.34;
    root.add(scarfRing);
    const scarfEnd = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.20, 6, 10), scarf);
    scarfEnd.position.set(0.075, 1.18, 0.12);
    scarfEnd.rotation.z = 0.18;
    scarfEnd.rotation.x = 0.12;
    root.add(scarfEnd);

    /* neck + head */
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.10, 12), skinWarm);
    neck.position.y = 1.40;
    root.add(neck);

    const head = new THREE.Group();
    head.position.y = 1.555;
    root.add(head);
    parts.head = head;

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.163, 26, 20), skin);
    skull.scale.set(1, 1.06, 0.98);
    skull.castShadow = true;
    head.add(skull);
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.132, 20, 16), skin);
    jaw.scale.set(0.98, 0.92, 0.94);
    jaw.position.set(0, -0.055, 0.012);
    head.add(jaw);

    // hair — a soft cap and a low bun
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.172, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), hair);
    cap.position.set(0, 0.018, -0.008);
    cap.rotation.x = -0.12;
    head.add(cap);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 12), hair);
    bun.position.set(0, 0.006, -0.165);
    bun.scale.set(1, 0.92, 0.9);
    head.add(bun);
    [-1, 1].forEach(sx => {
      const side = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), hair);
      side.scale.set(0.7, 1.15, 0.85);
      side.position.set(sx * 0.135, -0.045, 0.02);
      head.add(side);
    });

    // eyes, a small nose, warm cheeks
    [-1, 1].forEach(sx => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), eyeMat);
      eye.scale.set(1, 1.15, 0.7);
      eye.position.set(sx * 0.062, 0.012, 0.146);
      head.add(eye);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      glint.position.set(sx * 0.062 + 0.006, 0.022, 0.158);
      head.add(glint);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), blushMat);
      blush.scale.set(1.2, 0.7, 0.3);
      blush.position.set(sx * 0.098, -0.045, 0.128);
      head.add(blush);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), skinWarm);
    nose.scale.set(1, 0.9, 1);
    nose.position.set(0, -0.032, 0.155);
    head.add(nose);
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 5, 12, Math.PI), MAT('#B4776B', { roughness: 0.7 }));
    smile.position.set(0, -0.062, 0.148);
    smile.rotation.set(Math.PI * 0.5, 0, Math.PI);
    head.add(smile);

    /* arms — pivots at the shoulders so they can reach down to a companion */
    const arms = {};
    [-1, 1].forEach(sx => {
      const pivot = new THREE.Group();
      pivot.position.set(sx * 0.235, 1.225, 0);
      pivot.rotation.z = sx * 0.14;
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.24, 8, 12), knit);
      sleeve.position.y = -0.145;
      sleeve.castShadow = true;
      pivot.add(sleeve);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), skin);
      hand.scale.set(1, 0.92, 1);
      hand.position.y = -0.31;
      pivot.add(hand);
      root.add(pivot);
      arms[sx < 0 ? 'left' : 'right'] = pivot;
    });
    parts.armL = arms.left;
    parts.armR = arms.right;

    /* soft contact shadow */
    const sc = U.canvas(128, 128), sx2 = sc.getContext('2d');
    const rg = sx2.createRadialGradient(64, 64, 4, 64, 64, 62);
    rg.addColorStop(0, 'rgba(60,50,35,0.34)');
    rg.addColorStop(0.6, 'rgba(60,50,35,0.12)');
    rg.addColorStop(1, 'rgba(60,50,35,0)');
    sx2.fillStyle = rg; sx2.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.15),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    g.add(shadow);
    parts.shadow = shadow;

    return { group: g, root, parts, height: 1.72 };
  }

  RH.GuardianAvatar = function (scene) {
    const built = buildFigure();
    this.built = built;
    this.group = built.group;
    this.pos = new THREE.Vector2(1.9, 1.4);
    this.heading = Math.PI;
    this.focus = null;
    this.follow = true;
    this.mode = 'stand';       // stand · walk · pet · wave
    this.phase = 0;
    this.petT = 0;
    this.petKind = 'stroke';
    this.waveT = 0;
    this.nextWave = 6;
    this.moveAmt = 0;
    this.grounded = U.terrainH(this.pos.x, this.pos.y);
    this.group.position.set(this.pos.x, this.grounded, this.pos.y);
    this.group.rotation.y = this.heading;
    scene.add(this.group);
  };

  RH.GuardianAvatar.prototype.setFocus = function (agent) {
    if (!agent || agent === this.focus) return;
    this.focus = agent;
  };

  RH.GuardianAvatar.prototype.setFollow = function (v) {
    this.follow = !!v;
  };

  /* lean in and stroke: the companion is where the hand goes */
  RH.GuardianAvatar.prototype.pet = function (agent, kind) {
    if (agent) this.focus = agent;
    this.petT = 2.4;
    this.petKind = kind === 'pat' ? 'pat' : 'stroke';
  };

  RH.GuardianAvatar.prototype.nearPet = function () {
    if (!this.focus) return null;
    return { x: this.focus.pos.x, z: this.focus.pos.y };
  };

  RH.GuardianAvatar.prototype.update = function (dt, t, camera, agents) {
    const p = this.built.parts;

    /* choose a companion if none is set yet */
    if (!this.focus && agents && agents.length) {
      let best = null, bd = 1e9;
      agents.forEach(a => {
        const d = camera ? Math.hypot(camera.position.x - a.pos.x, camera.position.z - a.pos.y) : 0;
        if (d < bd) { bd = d; best = a; }
      });
      this.focus = best;
    }

    let target = null;
    if (this.focus) {
      const px = this.focus.pos.x, pz = this.focus.pos.y;
      let ang = 2.3;
      if (camera) ang = Math.atan2(camera.position.x - px, camera.position.z - pz) + 2.05;
      target = { x: px + Math.sin(ang) * 1.55, z: pz + Math.cos(ang) * 1.55 };
    }

    let moving = false;
    if (target) {
      const dx = target.x - this.pos.x, dz = target.z - this.pos.y;
      const d = Math.hypot(dx, dz);
      if (d > 34) {
        // the visitor walked to another meadow — step across the hill at once
        this.pos.set(target.x, target.z);
        this.moveAmt = 0;
      } else if (d > 0.45) {
        const shouldWalk = this.follow || d > 2.6;
        if (shouldWalk) {
          const speed = d > 8 ? 3.4 : clamp(d * 1.25, 1.4, 3.2);
          const step = Math.min(d, speed * dt);
          this.pos.x += (dx / d) * step;
          this.pos.y += (dz / d) * step;
          this.heading = U.angleLerp(this.heading, Math.atan2(dx, dz), 1 - Math.exp(-6 * dt));
          moving = true;
        }
      }
      // face the companion when standing beside them
      if (!moving) {
        const fa = Math.atan2(this.focus.pos.x - this.pos.x, this.focus.pos.y - this.pos.y);
        this.heading = U.angleLerp(this.heading, fa, 1 - Math.exp(-3 * dt));
      }
    }

    /* never stand on top of the companion */
    if (this.focus) {
      const dx = this.pos.x - this.focus.pos.x, dz = this.pos.y - this.focus.pos.y;
      const d = Math.hypot(dx, dz);
      if (d < 0.85 && d > 0.001) {
        this.pos.x = this.focus.pos.x + (dx / d) * 0.85;
        this.pos.y = this.focus.pos.y + (dz / d) * 0.85;
      }
    }

    /* petting timer */
    if (this.petT > 0) this.petT = Math.max(0, this.petT - dt);

    /* an occasional small wave when standing still */
    this.nextWave -= dt;
    if (!moving && this.petT <= 0 && this.nextWave <= 0) {
      this.waveT = 1.5;
      this.nextWave = 9 + Math.random() * 10;
    }
    if (this.waveT > 0) this.waveT = Math.max(0, this.waveT - dt);

    this.moveAmt = U.damp(this.moveAmt, moving ? 1 : 0, 8, dt);
    this.phase += dt * (moving ? 7.6 : 1.6);
    this.mode = this.petT > 0 ? 'pet' : moving ? 'walk' : this.waveT > 0 ? 'wave' : 'stand';

    /* ground & placement */
    const gy = U.terrainH(this.pos.x, this.pos.y);
    this.grounded = U.damp(this.grounded, gy, 10, dt);
    this.group.position.set(this.pos.x, this.grounded, this.pos.y);
    this.group.rotation.y = this.heading;

    /* ---- pose ---- */
    const bob = Math.abs(Math.sin(this.phase)) * 0.022 * this.moveAmt;
    const breathe = Math.sin(t * 1.5) * 0.006;
    const lean = this.petT > 0 ? 0.30 * Math.sin(clamp((2.4 - this.petT) / 0.35, 0, 1) * Math.PI * 0.5) : 0;
    this.built.root.position.y = bob + breathe * 0.4;
    this.built.root.rotation.x = lerp(this.built.root.rotation.x, lean, 1 - Math.exp(-8 * dt));
    this.built.root.rotation.z = Math.sin(t * 0.8) * 0.012;

    p.legs.forEach((hip, i) => {
      const swing = Math.sin(this.phase + (i ? Math.PI : 0)) * 0.52 * this.moveAmt;
      hip.rotation.x = lerp(hip.rotation.x, swing, 1 - Math.exp(-12 * dt));
    });

    // arms: swing while walking, reach down while petting, wave when still
    const swingL = Math.sin(this.phase + Math.PI) * 0.34 * this.moveAmt;
    const swingR = Math.sin(this.phase) * 0.34 * this.moveAmt;
    let armLX = swingL, armRX = swingR, armLZ = -0.14, armRZ = 0.14;
    if (this.petT > 0) {
      const stroke = Math.sin(t * (this.petKind === 'pat' ? 9.5 : 5.2)) * (this.petKind === 'pat' ? 0.10 : 0.07);
      armRX = -1.32 + stroke;
      armRZ = 0.10;
      armLX = -0.28;
      armLZ = -0.06;
    } else if (this.waveT > 0) {
      const w = Math.sin(this.waveT * 9) * 0.22;
      armRX = -0.15;
      armRZ = 2.15 + w;
    }
    p.armL.rotation.x = lerp(p.armL.rotation.x, armLX, 1 - Math.exp(-9 * dt));
    p.armR.rotation.x = lerp(p.armR.rotation.x, armRX, 1 - Math.exp(-9 * dt));
    p.armL.rotation.z = lerp(p.armL.rotation.z, armLZ, 1 - Math.exp(-9 * dt));
    p.armR.rotation.z = lerp(p.armR.rotation.z, armRZ, 1 - Math.exp(-9 * dt));

    // head: watch the companion, bow a little while petting
    const headTilt = this.petT > 0 ? 0.30 : Math.sin(t * 0.7) * 0.05;
    p.head.rotation.x = lerp(p.head.rotation.x, headTilt, 1 - Math.exp(-6 * dt));
    p.head.rotation.y = lerp(p.head.rotation.y, Math.sin(t * 0.5) * 0.10, 1 - Math.exp(-4 * dt));

    p.shadow.material.opacity = 0.5;
    p.shadow.position.y = 0.012 - this.built.root.position.y;
  };

  /* small helper for the app: how far is the guardian from a companion */
  RH.GuardianAvatar.prototype.distanceTo = function (agent) {
    if (!agent) return Infinity;
    return Math.hypot(this.pos.x - agent.pos.x, this.pos.y - agent.pos.y);
  };
})();
