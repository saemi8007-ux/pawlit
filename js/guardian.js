/* ============================================================
   Pawlit — the guardian who walks beside them
     · a soft, storybook figure: round head, little coat, mittens
     · walks with a real gait (thigh · knee · boot, swinging arms,
       a gentle sway), waves, and kneels in to stroke a companion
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
     the guardian figure — proportions of a little figurine
       total height ~1.42 · head is one quarter of it, body soft
     ============================================================ */
  function buildFigure() {
    const g = new THREE.Group();          // world anchor
    const root = new THREE.Group();       // this is what leans / bobs
    g.add(root);

    const parts = {};

    const skin = MAT('#F7DCC2');
    const skinWarm = MAT('#EFC9AB');
    const hair = MAT('#5B4334', { roughness: 0.76 });
    const hairLight = MAT('#775741', { roughness: 0.78 });
    const coat = MAT('#C98D78', { roughness: 0.97 });          // dusty rose coat
    const coatDark = MAT('#B77A66', { roughness: 0.98 });
    const knit = MAT('#F6E8D6', { roughness: 1 });             // cream sweater
    const trouser = MAT('#8A7A69', { roughness: 0.97 });
    const boot = MAT('#5E4838', { roughness: 0.9 });
    const scarf = MAT('#E7B2A2', { roughness: 0.95 });
    const eyeMat = MAT('#372B26', { roughness: 0.22 });
    const browMat = MAT('#4A372C', { roughness: 0.7 });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xE8A091, transparent: true, opacity: 0.30 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xD9B473, roughness: 0.4, metalness: 0.55 });

    /* ---------- legs: thigh · knee · shin · little boot ---------- */
    const HIP_Y = 0.56, HIP_X = 0.075;
    parts.legs = [];
    parts.knees = [];
    [-1, 1].forEach((sx) => {
      const hip = new THREE.Group();
      hip.position.set(sx * HIP_X, HIP_Y, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.14, 6, 12), trouser);
      thigh.position.y = -0.10;
      thigh.castShadow = true;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.y = -0.22;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.13, 6, 12), trouser);
      shin.position.y = -0.085;
      shin.castShadow = true;
      knee.add(shin);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 10), boot);
      foot.scale.set(0.92, 0.62, 1.35);
      foot.position.set(0, -0.185, 0.028);
      foot.castShadow = true;
      knee.add(foot);
      hip.add(knee);
      root.add(hip);
      parts.legs.push(hip);
      parts.knees.push(knee);
    });

    /* ---------- the soft coat (A-line, hem above the boots) ---------- */
    const coatPts = [
      [0.001, 0.00], [0.155, 0.00], [0.168, 0.06], [0.176, 0.16],
      [0.180, 0.26], [0.170, 0.35], [0.148, 0.42], [0.140, 0.46]
    ].map(p => new THREE.Vector2(p[0], p[1]));
    const coatMesh = new THREE.Mesh(new THREE.LatheGeometry(coatPts, 28), coat);
    coatMesh.position.y = 0.62;
    coatMesh.castShadow = true;
    root.add(coatMesh);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.007, 7, 30), coatDark);
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.625;
    root.add(hem);
    // three little buttons down the front
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 10, 8), goldMat);
      b.position.set(0, 0.80 + i * 0.10, 0.168 - i * 0.008);
      root.add(b);
    }
    // a pocket on either side
    [-1, 1].forEach(sx => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 9), coatDark);
      p.scale.set(1, 0.85, 0.35);
      p.position.set(sx * 0.115, 0.76, 0.125);
      root.add(p);
    });

    /* ---------- body & shoulders ---------- */
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 18), knit);
    torso.scale.set(1.0, 1.22, 0.82);
    torso.position.y = 1.02;
    torso.castShadow = true;
    root.add(torso);
    parts.torso = torso;
    [-1, 1].forEach(sx => {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), knit);
      sh.scale.set(1.05, 0.95, 0.95);
      sh.position.set(sx * 0.135, 1.13, 0);
      root.add(sh);
    });
    // ribbed neckline of the sweater
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.016, 8, 22), knit);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.175;
    root.add(collar);

    /* ---------- a soft scarf ---------- */
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.079, 0.030, 9, 24), scarf);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.y = 1.175;
    root.add(scarfRing);
    const scarfEnd = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.10, 5, 9), MAT('#DCA294', { roughness: 0.95 }));
    scarfEnd.position.set(0.082, 1.055, 0.030);
    scarfEnd.rotation.z = 0.42;
    scarfEnd.rotation.x = 0.10;
    root.add(scarfEnd);

    /* ---------- neck + head ---------- */
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.050, 0.06, 12), skinWarm);
    neck.position.y = 1.20;
    root.add(neck);

    const head = new THREE.Group();
    head.position.y = 1.285;
    root.add(head);
    parts.head = head;

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.166, 30, 24), skin);
    skull.scale.set(1.0, 0.99, 0.95);
    skull.castShadow = true;
    head.add(skull);
    // a gently rounded jaw so the face is not a perfect ball
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.135, 22, 16), skin);
    jaw.scale.set(0.93, 0.86, 0.9);
    jaw.position.set(0, -0.055, 0.012);
    head.add(jaw);
    // cheeks
    [-1, 1].forEach(sx => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), skin);
      cheek.scale.set(1, 0.85, 0.7);
      cheek.position.set(sx * 0.072, -0.048, 0.108);
      head.add(cheek);
    });

    /* ---------- hair: soft cap, fringe, side locks, low bun ---------- */
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.175, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.60), hair);
    cap.position.set(0, 0.020, -0.006);
    cap.rotation.x = -0.10;
    head.add(cap);
    // a full back of hair, tucked behind the ears
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.172, 24, 18), hair);
    backHair.scale.set(1.0, 0.98, 0.82);
    backHair.position.set(0, -0.012, -0.058);
    head.add(backHair);
    // fringe: soft, flattened locks across the brow
    const fringe = [
      [-0.108, 0.062, 0.126, -0.36, 0.052],
      [-0.055, 0.078, 0.146, -0.16, 0.056],
      [0.002, 0.082, 0.152, 0.01, 0.058],
      [0.058, 0.077, 0.144, 0.18, 0.054],
      [0.110, 0.060, 0.124, 0.38, 0.050]
    ];
    fringe.forEach((f, i) => {
      const strand = new THREE.Mesh(new THREE.SphereGeometry(f[4], 14, 12), i % 2 ? hairLight : hair);
      strand.scale.set(1.25, 0.62, 0.62);
      strand.position.set(f[0], f[1], f[2]);
      strand.rotation.z = f[3];
      strand.rotation.x = 0.30;
      head.add(strand);
    });
    // side locks framing the face, hugging the head
    [-1, 1].forEach(sx => {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.13, 6, 12), hair);
      lock.position.set(sx * 0.146, -0.030, 0.042);
      lock.rotation.z = sx * 0.06;
      lock.rotation.x = -0.04;
      head.add(lock);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.033, 12, 10), hair);
      tip.scale.set(0.9, 1.05, 0.9);
      tip.position.set(sx * 0.150, -0.120, 0.040);
      head.add(tip);
    });
    // low bun at the back, tied with a tiny ribbon
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 14), hair);
    bun.scale.set(1, 0.95, 0.9);
    bun.position.set(0, -0.048, -0.158);
    head.add(bun);
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 6, 14), MAT('#D9907F', { roughness: 0.8 }));
    ribbon.position.set(0, -0.004, -0.160);
    ribbon.rotation.x = 0.25;
    head.add(ribbon);

    /* ---------- face ---------- */
    [-1, 1].forEach(sx => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.030, 14, 12), eyeMat);
      eye.scale.set(1, 1.18, 0.62);
      eye.position.set(sx * 0.060, 0.000, 0.148);
      head.add(eye);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      glint.position.set(sx * 0.060 + 0.010, 0.014, 0.166);
      head.add(glint);
      const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      glint2.position.set(sx * 0.060 - 0.008, -0.010, 0.164);
      head.add(glint2);
      // a soft brow
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.030, 4, 6), browMat);
      brow.position.set(sx * 0.061, 0.062, 0.150);
      brow.rotation.z = Math.PI / 2 + sx * 0.14;
      head.add(brow);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 9), blushMat);
      blush.scale.set(1.25, 0.62, 0.30);
      blush.position.set(sx * 0.094, -0.058, 0.128);
      head.add(blush);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 10, 8), skinWarm);
    nose.scale.set(1, 0.85, 1);
    nose.position.set(0, -0.036, 0.160);
    head.add(nose);
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0055, 5, 14, Math.PI), MAT('#B07A6C', { roughness: 0.65 }));
    smile.position.set(0, -0.062, 0.150);
    smile.rotation.set(Math.PI * 0.5, 0, Math.PI);
    head.add(smile);

    /* ---------- arms: shoulder · elbow · mitten ---------- */
    const arms = {};
    [-1, 1].forEach(sx => {
      const pivot = new THREE.Group();
      pivot.position.set(sx * 0.152, 1.115, 0);
      pivot.rotation.z = sx * 0.20;
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.13, 6, 12), knit);
      sleeve.position.y = -0.095;
      sleeve.castShadow = true;
      pivot.add(sleeve);
      const elbow = new THREE.Group();
      elbow.position.y = -0.175;
      const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.10, 6, 12), coat);
      fore.position.y = -0.06;
      fore.castShadow = true;
      elbow.add(fore);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.009, 6, 14), knit);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.112;
      elbow.add(cuff);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), skin);
      hand.scale.set(1, 0.94, 1.05);
      hand.position.y = -0.168;
      hand.castShadow = true;
      elbow.add(hand);
      pivot.add(elbow);
      root.add(pivot);
      arms[sx < 0 ? 'left' : 'right'] = { pivot, elbow };
    });
    parts.armL = arms.left.pivot;
    parts.armR = arms.right.pivot;
    parts.elbowL = arms.left.elbow;
    parts.elbowR = arms.right.elbow;

    /* ---------- soft contact shadow ---------- */
    const sc = U.canvas(128, 128), sx2 = sc.getContext('2d');
    const rg = sx2.createRadialGradient(64, 64, 4, 64, 64, 62);
    rg.addColorStop(0, 'rgba(60,50,35,0.34)');
    rg.addColorStop(0.6, 'rgba(60,50,35,0.12)');
    rg.addColorStop(1, 'rgba(60,50,35,0)');
    sx2.fillStyle = rg; sx2.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    g.add(shadow);
    parts.shadow = shadow;

    return { group: g, root, parts, height: 1.45 };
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
    this.speed = 0;
    this.grounded = U.terrainH(this.pos.x, this.pos.y);
    this.group.position.set(this.pos.x, this.grounded, this.pos.y);
    this.group.rotation.y = this.heading;
    this._look = 0;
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
    let speedNow = 0;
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
          // a calm stroll, never a sprint — the character keeps pace softly
          const speed = d > 8 ? 2.2 : clamp(d * 0.85, 0.75, 1.55);
          const step = Math.min(d, speed * dt);
          this.pos.x += (dx / d) * step;
          this.pos.y += (dz / d) * step;
          this.heading = U.angleLerp(this.heading, Math.atan2(dx, dz), 1 - Math.exp(-5 * dt));
          moving = true;
          speedNow = step / Math.max(dt, 0.0001);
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
      if (d < 0.95 && d > 0.001) {
        this.pos.x = this.focus.pos.x + (dx / d) * 0.95;
        this.pos.y = this.focus.pos.y + (dz / d) * 0.95;
      }
    }

    /* petting timer */
    if (this.petT > 0) this.petT = Math.max(0, this.petT - dt);

    /* an occasional small wave when standing still */
    this.nextWave -= dt;
    if (!moving && this.petT <= 0 && this.nextWave <= 0) {
      this.waveT = 1.6;
      this.nextWave = 10 + Math.random() * 12;
    }
    if (this.waveT > 0) this.waveT = Math.max(0, this.waveT - dt);

    this.speed = U.damp(this.speed, speedNow, 8, dt);
    this.moveAmt = U.damp(this.moveAmt, moving ? clamp(speedNow / 1.4, 0.5, 1) : 0, 8, dt);
    this.phase += dt * (moving ? 5.4 : 1.2);
    this.mode = this.petT > 0 ? 'pet' : moving ? 'walk' : this.waveT > 0 ? 'wave' : 'stand';

    /* ground & placement */
    const gy = U.terrainH(this.pos.x, this.pos.y);
    this.grounded = U.damp(this.grounded, gy, 10, dt);
    this.group.position.set(this.pos.x, this.grounded, this.pos.y);
    this.group.rotation.y = this.heading;

    /* ---- pose ---- */
    const w = this.moveAmt;
    const step = Math.sin(this.phase);
    const bob = (1 - Math.cos(this.phase * 2)) * 0.014 * w;
    const breathe = Math.sin(t * 1.6) * 0.005 * (1 - w);
    const leanPet = this.petT > 0 ? 0.34 * Math.sin(clamp((2.4 - this.petT) / 0.35, 0, 1) * Math.PI * 0.5) : 0;
    const leanWalk = 0.055 * w;
    this.built.root.position.y = bob + breathe;
    this.built.root.rotation.x = lerp(this.built.root.rotation.x, leanPet + leanWalk, 1 - Math.exp(-8 * dt));
    this.built.root.rotation.z = lerp(this.built.root.rotation.z, Math.sin(this.phase) * 0.030 * w + Math.sin(t * 0.8) * 0.008, 1 - Math.exp(-6 * dt));

    /* legs: thigh swings, the knee bends as the leg travels back */
    p.legs.forEach((hip, i) => {
      const ph = this.phase + (i ? Math.PI : 0);
      const swing = Math.sin(ph) * 0.52 * w;
      const lift = Math.max(0, Math.sin(ph)) * 0.72 * w;
      let hipX = swing, kneeX = -lift;
      if (this.petT > 0) { hipX = -0.42; kneeX = 0.95; }
      hip.rotation.x = lerp(hip.rotation.x, hipX, 1 - Math.exp(-12 * dt));
      p.knees[i].rotation.x = lerp(p.knees[i].rotation.x, kneeX, 1 - Math.exp(-12 * dt));
      hip.rotation.z = lerp(hip.rotation.z, (i ? 1 : -1) * 0.02 + Math.sin(ph) * 0.03 * w, 1 - Math.exp(-8 * dt));
    });
    // when petting, the whole body settles down a little to kneel
    if (this.petT > 0) this.built.root.position.y -= 0.10;

    /* arms: counter-swing, reach down to the companion, wave hello */
    const swingL = Math.sin(this.phase + Math.PI) * 0.40 * w;
    const swingR = Math.sin(this.phase) * 0.40 * w;
    let armLX = swingL, armRX = swingR, armLZ = -0.20, armRZ = 0.20;
    let elbowL = 0.10 + Math.max(0, -swingL) * 0.5;
    let elbowR = 0.10 + Math.max(0, -swingR) * 0.5;
    if (this.petT > 0) {
      const stroke = Math.sin(t * (this.petKind === 'pat' ? 9.5 : 5.2)) * (this.petKind === 'pat' ? 0.10 : 0.07);
      armRX = -1.45 + stroke;
      armRZ = 0.12;
      elbowR = 0.45 + Math.sin(t * 5) * 0.06;
      armLX = -0.30;
      armLZ = -0.10;
      elbowL = 0.30;
    } else if (this.waveT > 0) {
      const wv = Math.sin(this.waveT * 9) * 0.24;
      armRX = -0.30;
      armRZ = 2.30 + wv;
      elbowR = 0.55;
    }
    p.armL.rotation.x = lerp(p.armL.rotation.x, armLX, 1 - Math.exp(-9 * dt));
    p.armR.rotation.x = lerp(p.armR.rotation.x, armRX, 1 - Math.exp(-9 * dt));
    p.armL.rotation.z = lerp(p.armL.rotation.z, armLZ, 1 - Math.exp(-9 * dt));
    p.armR.rotation.z = lerp(p.armR.rotation.z, armRZ, 1 - Math.exp(-9 * dt));
    if (p.elbowL) p.elbowL.rotation.x = lerp(p.elbowL.rotation.x, -elbowL, 1 - Math.exp(-9 * dt));
    if (p.elbowR) p.elbowR.rotation.x = lerp(p.elbowR.rotation.x, -elbowR, 1 - Math.exp(-9 * dt));

    /* head: watch the companion (or the visitor), bow a little while petting */
    let look = 0;
    if (camera) {
      const ang = Math.atan2(camera.position.x - this.pos.x, camera.position.z - this.pos.y);
      look = Math.max(-0.55, Math.min(0.55, ((ang - this.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI));
    }
    this._look = U.damp(this._look, look, 4, dt);
    const headTilt = this.petT > 0 ? 0.34 : Math.sin(t * 0.7) * 0.035;
    p.head.rotation.x = lerp(p.head.rotation.x, headTilt, 1 - Math.exp(-6 * dt));
    p.head.rotation.y = lerp(p.head.rotation.y, this._look * 0.7 + Math.sin(t * 0.5) * 0.05, 1 - Math.exp(-4 * dt));
    p.head.rotation.z = lerp(p.head.rotation.z, Math.sin(t * 0.6) * 0.02, 1 - Math.exp(-4 * dt));

    p.shadow.material.opacity = 0.46 - this.built.root.position.y * 2.2;
    p.shadow.position.y = 0.012 - this.built.root.position.y;
  };

  /* small helper for the app: how far is the guardian from a companion */
  RH.GuardianAvatar.prototype.distanceTo = function (agent) {
    if (!agent) return Infinity;
    return Math.hypot(this.pos.x - agent.pos.x, this.pos.y - agent.pos.y);
  };
})();
