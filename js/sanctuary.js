/* ============================================================
   Pawlit — the indoor sanctuary (bright, warm, peaceful)
   ============================================================ */
(function () {
  const THREE = window.THREE;
  const RH = window.RH;
  const U = RH.U;
  const clamp = U.clamp, lerp = U.lerp;

  const ROOM = { w: 20, d: 24, h: 9, wallZ: -10.6 };

  /* ============================================================
     Decor catalogues — frame finishes, urn finishes, keepsakes
     ============================================================ */
  const FRAME_STYLES = {
    wood:   { ko: '따뜻한 원목', en: 'Warm wood',       color: 0xC9925E, rough: 0.66, metal: 0.03, swatch: '#C9925E', grain: true },
    gold:   { ko: '클래식 골드', en: 'Classic gold',    color: 0xE8BF76, rough: 0.26, metal: 0.62, swatch: '#E8BF76' },
    ivory:  { ko: '화이트 아이보리', en: 'White ivory',  color: 0xFCF5E7, rough: 0.50, metal: 0.04, swatch: '#FCF5E7' },
    pastel: { ko: '파스텔 우드', en: 'Pastel wood',     color: 0xEAC3AE, rough: 0.68, metal: 0.02, swatch: '#EAC3AE', grain: true }
  };

  const URN_STYLES = {
    cream:   { ko: '크림 도자', en: 'Cream porcelain', body: 0xFBF4E7, rough: 0.38, metal: 0.08, band: 0xE2B977, bandH: 1.0, swatch: '#F6EEDF' },
    celadon: { ko: '연하늘 청자', en: 'Pale celadon',   body: 0xC9DFE2, rough: 0.30, metal: 0.06, band: 0xAFCCD0, bandH: 1.3, swatch: '#C9DFE2' },
    rose:    { ko: '로즈 파스텔', en: 'Rose pastel',    body: 0xF3D3CD, rough: 0.28, metal: 0.06, band: 0xE2B977, bandH: 1.0, swatch: '#F3D3CD' },
    goldrim: { ko: '골드 림', en: 'Gold rim',           body: 0xFFF8EC, rough: 0.22, metal: 0.12, band: 0xDEB063, bandH: 2.4, swatch: '#DEB063' }
  };

  const DECOR_CATS = [
    { id: 'treat', ko: '간식·식사', en: 'Food & water' },
    { id: 'toy',   ko: '장난감·소품', en: 'Toys & keepsakes' },
    { id: 'bloom', ko: '꽃·촛불',   en: 'Flowers & light' }
  ];

  /* every keepsake has its own reserved spot on the shelf so none overlap */
  const DECOR_ITEMS = [
    { id: 'bowl',        cat: 'treat', emoji: '🥣', ko: '물·사료 그릇',    en: 'Bowls',        intl: { ko: '물·간식 그릇' }, x: -0.60, y: 0.004, z: 0.60, rot: 0.10 },
    { id: 'cupcake',     cat: 'treat', emoji: '🧁', ko: '생일 컵케이크',  en: 'Cupcake',      x: -0.28, y: 0,     z: 0.59, rot: 0.35 },
    { id: 'fruit',       cat: 'treat', emoji: '🍓', ko: '과일 접시',      en: 'Fruit plate',  x: 0.02,  y: 0,     z: 0.61, rot: -0.2 },
    { id: 'sweetpotato', cat: 'treat', emoji: '🍠', ko: '군고구마',       en: 'Sweet potato', x: 0.62,  y: 0,     z: 0.60, rot: 0.7 },
    { id: 'treat',       cat: 'treat', emoji: '🦴', ko: '뼈다귀 간식',    en: 'Treat',        x: 0.14,  y: 0,     z: 0.94, rot: -0.25 },
    { id: 'ball',        cat: 'toy',   emoji: '🎾', ko: '테니스공',       en: 'Tennis ball',  x: 0.74,  y: 0,     z: 0.95, rot: 0 },
    { id: 'teddy',       cat: 'toy',   emoji: '🧸', ko: '곰인형',         en: 'Teddy bear',   x: 0.32,  y: 0,     z: 0.62, rot: -0.3 },
    { id: 'letter',      cat: 'toy',   emoji: '💌', ko: '손편지',         en: 'Handwritten letter', x: -0.18, y: 0.016, z: 0.95, rot: 0.18 },
    { id: 'rainbow',     cat: 'toy',   emoji: '🌈', ko: '무지개 오브제',  en: 'Rainbow keepsake', x: 0.46, y: 0, z: 0.95, rot: 0.12 },
    { id: 'fish',        cat: 'treat', emoji: '🐟', ko: '생선·츄르',    en: 'Fish & churu', x: -0.86, y: 0.004, z: 0.94, rot: 0.3 },
    { id: 'seedbowl',    cat: 'treat', emoji: '🥕', ko: '당근·해바라기씨 그릇', en: 'Carrot & seed bowl', x: 0.98, y: 0.004, z: 0.72, rot: -0.2 },
    { id: 'feather',     cat: 'toy',   emoji: '🪶', ko: '깃털 장난감',   en: 'Feather toy', x: 0.06, y: 0.004, z: 0.78, rot: 0.5 },
    { id: 'flower',      cat: 'bloom', emoji: '🌼', ko: '꽃다발',         en: 'Flowers',      x: -1.0,  y: 0,     z: 0.62, rot: 0.5 },
    { id: 'candle',      cat: 'bloom', emoji: '🕯️', ko: '촛불',           en: 'Candle',       x: -0.55, y: 0,     z: 0.95, rot: 0 },
    { id: 'wreath',      cat: 'bloom', emoji: '🎀', ko: '리스 장식',      en: 'Wreath',       x: -0.55, y: 1.44,  z: 0.10, rot: 0 },
  ];
  const DECOR_BY_ID = {};
  DECOR_ITEMS.forEach(d => { DECOR_BY_ID[d.id] = d; });

  RH.FRAME_STYLES = FRAME_STYLES;
  RH.URN_STYLES = URN_STYLES;
  RH.DECOR_CATS = DECOR_CATS;
  RH.DECOR_ITEMS = DECOR_ITEMS;

  function roundRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function archShape(w, h) {    const s = new THREE.Shape();
    const r = w / 2;
    s.moveTo(-r, 0);
    s.lineTo(-r, h - r);
    s.absarc(0, h - r, r, Math.PI, 0, true);
    s.lineTo(r, 0);
    s.lineTo(-r, 0);
    return s;
  }

  /* a neutral date for the easel plaque — readable in either language */
  function easelDate(iso) {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return '';
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  RH.Sanctuary = function () {
    const scene = new THREE.Scene();
    this.scene = scene;
    this.niches = [];
    this.timeName = 'sunset';
    /* v11 — the columbarium has four halls; one is open at a time */
    this.hallId = 'hall1';
    this.hallSlot = {};
    this.hallSign = null;

    scene.fog = new THREE.Fog(0xF3E2CB, 17, 58);
    scene.background = new THREE.Color(0xF3E2CB);

    /* ---------- textures ---------- */
    const marble = U.marbleTex();
    marble.wrapS = marble.wrapT = THREE.RepeatWrapping;
    marble.repeat.set(3, 3.6);
    const wallTex = U.plasterTex();
    wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
    wallTex.repeat.set(4, 2);
    const woodTex = U.woodTex('#C9A379', 'rgba(120,78,44,0.55)');
    woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
    woodTex.repeat.set(2, 1);
    const woodLight = U.woodTex('#E0BE96', 'rgba(150,104,64,0.4)');
    woodLight.wrapS = woodLight.wrapT = THREE.RepeatWrapping;

    const M = {
      floor: new THREE.MeshStandardMaterial({ map: marble, color: 0xFFFBF4, roughness: 0.38, metalness: 0.02 }),
      wall: new THREE.MeshStandardMaterial({ map: wallTex, color: 0xFFFAF1, roughness: 1 }),
      wood: new THREE.MeshStandardMaterial({ map: woodTex, color: 0xE8C9A4, roughness: 0.72 }),
      woodLight: new THREE.MeshStandardMaterial({ map: woodLight, color: 0xF3D9B8, roughness: 0.7 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xE9C27C, roughness: 0.3, metalness: 0.72 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xC9A265, roughness: 0.42, metalness: 0.6 }),
      ceramic: new THREE.MeshStandardMaterial({ color: 0xFBF3E6, roughness: 0.35, metalness: 0.05 }),
      ivory: new THREE.MeshStandardMaterial({ color: 0xFFF8EC, roughness: 0.9 }),
      linen: new THREE.MeshStandardMaterial({ color: 0xF3E7D5, roughness: 1 }),
      green: new THREE.MeshStandardMaterial({ color: 0x8FB877, roughness: 0.9 })
    };

    this.M = M;
    /* ---------- floor & ceiling ---------- */
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.d), M.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    this.floorMesh = floor;

    const rug = new THREE.Mesh(new THREE.CircleGeometry(4.4, 48), new THREE.MeshStandardMaterial({ color: 0xE8D3B6, roughness: 1 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.012, 2.6);
    rug.receiveShadow = true;
    scene.add(rug);
    const rugRing = new THREE.Mesh(new THREE.RingGeometry(3.7, 4.05, 48), new THREE.MeshStandardMaterial({ color: 0xD9BE99, roughness: 1 }));
    rugRing.rotation.x = -Math.PI / 2;
    rugRing.position.set(0, 0.014, 2.6);
    scene.add(rugRing);

    // woven medallion at the centre of the rug
    const mCanvas = U.canvas(512, 512), mx = mCanvas.getContext('2d');
    mx.clearRect(0, 0, 512, 512);
    mx.translate(256, 256);
    [236, 214, 150, 132].forEach((r, i) => {
      mx.beginPath(); mx.arc(0, 0, r, 0, Math.PI * 2);
      mx.strokeStyle = i % 2 ? 'rgba(196,154,106,0.5)' : 'rgba(214,178,132,0.38)';
      mx.lineWidth = i === 0 ? 4 : 2; mx.stroke();
    });
    // small rainbow arc
    const rb = ['#F2A6A2', '#F7C08E', '#F7E29C', '#B6DCA0', '#A6CFE0', '#B2C0E8'];
    rb.forEach((c, i) => {
      mx.beginPath(); mx.arc(0, 34, 96 + i * 9, Math.PI * 1.15, Math.PI * 1.85);
      mx.strokeStyle = c; mx.globalAlpha = 0.55; mx.lineWidth = 8; mx.stroke();
    });
    mx.globalAlpha = 1;
    // paw print
    mx.fillStyle = 'rgba(180,136,92,0.55)';
    mx.beginPath(); mx.ellipse(0, 46, 26, 22, 0, 0, Math.PI * 2); mx.fill();
    [[-34, 8, 9, 12], [-12, -8, 9, 12], [12, -8, 9, 12], [34, 8, 9, 12]].forEach(p => {
      mx.beginPath(); mx.ellipse(p[0], p[1], p[2], p[3], 0, 0, Math.PI * 2); mx.fill();
    });
    const medTex = new THREE.CanvasTexture(mCanvas);
    medTex.colorSpace = THREE.SRGBColorSpace;
    const medallion = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 6.6), new THREE.MeshBasicMaterial({
      map: medTex, transparent: true, depthWrite: false, opacity: 0.9
    }));
    medallion.rotation.x = -Math.PI / 2;
    medallion.position.set(0, 0.02, 2.6);
    scene.add(medallion);

    // ceiling with skylight opening handled by 4 slabs around a hole
    const ceilY = ROOM.h;
    const hole = { w: 5.6, d: 6.4, x: 0, z: 1.2 };
    const slab = (w, d, x, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), M.wall);
      m.position.set(x, ceilY, z);
      scene.add(m);
    };
    const halfW = ROOM.w / 2;
    // left of hole
    slab(halfW + hole.x - hole.w / 2, ROOM.d, -(halfW - (halfW + hole.x - hole.w / 2) / 2), 1);
    slab(halfW - hole.x - hole.w / 2, ROOM.d, halfW - (halfW - hole.x - hole.w / 2) / 2, 1);
    slab(hole.w, (ROOM.d / 2) + hole.z - hole.d / 2, 0, -(ROOM.d / 2 - ((ROOM.d / 2) + hole.z - hole.d / 2) / 2));
    slab(hole.w, (ROOM.d / 2) - hole.z - hole.d / 2, 0, ROOM.d / 2 - ((ROOM.d / 2) - hole.z - hole.d / 2) / 2);

    // beams
    for (let i = -3; i <= 3; i++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(ROOM.w, 0.2, 0.26), M.woodLight);
      beam.position.set(0, ceilY - 0.28, i * 3.2);
      scene.add(beam);
    }

    // skylight frame + light shaft
    const skyFrame = new THREE.Mesh(new THREE.BoxGeometry(hole.w + 0.4, 0.4, hole.d + 0.4), M.woodLight);
    skyFrame.position.set(hole.x, ceilY + 0.12, hole.z);
    scene.add(skyFrame);
    const skyGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(hole.w, hole.d),
      new THREE.MeshBasicMaterial({ color: 0xFFF4DA, transparent: true, opacity: 0.96 })
    );
    skyGlass.rotation.x = Math.PI / 2;
    skyGlass.position.set(hole.x, ceilY + 0.3, hole.z);
    scene.add(skyGlass);

    const shaftMat = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0.16 }, uColor: { value: new THREE.Color(0xFFEABF) } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, fog: false,
      vertexShader: `
        varying vec3 vN; varying vec3 vP; varying vec2 vUv;
        void main(){
          vUv = uv;
          vN = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vP = mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uOpacity; uniform vec3 uColor;
        varying vec3 vN; varying vec3 vP; varying vec2 vUv;
        void main(){
          float f = 1.0 - abs(dot(normalize(vN), normalize(-vP)));
          float vert = smoothstep(0.02, 0.45, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
          float a = uOpacity * pow(clamp(1.0 - f, 0.0, 1.0), 1.4) * vert;
          gl_FragColor = vec4(uColor, a);
        }`
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 2.2, 8.6, 24, 1, true), shaftMat);
    shaft.position.set(hole.x, 4.4, hole.z);
    scene.add(shaft);
    this.shaft = shaft;

    /* ---------- walls ---------- */
    const back = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.h), M.wall);
    back.position.set(0, ROOM.h / 2, ROOM.wallZ);
    back.receiveShadow = true;
    scene.add(back);

    [-1, 1].forEach(sx => {
      const side = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.d, ROOM.h), M.wall);
      side.position.set(sx * ROOM.w / 2, ROOM.h / 2, 1);
      side.rotation.y = -sx * Math.PI / 2;
      side.receiveShadow = true;
      scene.add(side);
      // wainscot
      const wain = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, ROOM.d), M.wood);
      wain.position.set(sx * (ROOM.w / 2 - 0.09), 1.2, 1);
      scene.add(wain);
      // arched window with warm daylight
      const win = new THREE.Mesh(new THREE.ShapeGeometry(archShape(3.2, 5), 24), new THREE.MeshBasicMaterial({ color: 0xFFF1D2, fog: false }));
      win.position.set(sx * (ROOM.w / 2 - 0.06), 2.6, -2.5);
      win.rotation.y = -sx * Math.PI / 2;
      scene.add(win);
      const winFrame = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.12, 8, 24, Math.PI), M.woodLight);
      winFrame.position.set(sx * (ROOM.w / 2 - 0.1), 6.0, -2.5);
      winFrame.rotation.y = -sx * Math.PI / 2;
      scene.add(winFrame);
      // mullions
      for (let i = -1; i <= 1; i++) {
        const mull = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.4, 0.1), M.woodLight);
        mull.position.set(sx * (ROOM.w / 2 - 0.12), 4.4, -2.5 + i * 0.9);
        scene.add(mull);
      }
      // window glow
      const g = new THREE.Sprite(new THREE.SpriteMaterial({
        map: U.glowTex(), color: 0xFFE3B4, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
      }));
      g.scale.set(11, 11, 1);
      g.position.set(sx * (ROOM.w / 2 - 1), 4.4, -2.5);
      scene.add(g);
    });

    // front wall with the doorway back to the meadow
    const front = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.h), M.wall);
    front.position.set(0, ROOM.h / 2, 13);
    front.rotation.y = Math.PI;
    scene.add(front);
    const doorGlowMat = new THREE.MeshBasicMaterial({ color: 0xFFE2AE, transparent: true, opacity: 0.9, fog: false });
    const doorway = new THREE.Mesh(new THREE.ShapeGeometry(archShape(3.4, 5.4), 24), doorGlowMat);
    doorway.position.set(0, 0.02, 12.94);
    doorway.rotation.y = Math.PI;
    scene.add(doorway);
    this.doorway = doorway;

    /* ---------- niches ---------- */
    this.wallZ = ROOM.wallZ;
    this.slotIndex = 0;

    /* the hall's name, hung above the places */
    this.hallSign = this.makeHallSign();
    scene.add(this.hallSign.mesh);

    /* twelve compartments, like a real columbarium — the ones that hold a
       companion are filled by its niche, the others wait quietly */
    this.compartments = [];
    this.buildCompartments();

    /* ---------- central altar ---------- */
    const altar = new THREE.Group();
    altar.position.set(6.15, 0, 0.9);
    altar.rotation.y = -0.32;
    scene.add(altar);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.86, 32), M.floor);
    pedestal.position.y = 0.43;
    pedestal.castShadow = true; pedestal.receiveShadow = true;
    altar.add(pedestal);
    const pedTop = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.11, 32), M.ivory);
    pedTop.position.y = 0.9;
    altar.add(pedTop);
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1.19, 1.19, 0.09, 32), M.woodLight);
    tableTop.position.y = 0.97;
    altar.add(tableTop);

    // large family urn on the altar
    const bigUrn = this.makeUrn(1.25);
    bigUrn.position.set(0, 1.01, 0);
    altar.add(bigUrn);
    // candles on the altar
    this.altarCandles = [];
    [-0.78, 0.78].forEach(x => {
      const c = this.makeCandle(0.95);
      c.position.set(x, 1.01, 0.28);
      altar.add(c);
      this.altarCandles.push(c);
    });
    // flowers
    const bouquet = this.makeBouquet(0.95);
    bouquet.position.set(-0.62, 1.01, -0.42);
    altar.add(bouquet);

    // benches
    [[-4.2, 6.2], [4.2, 6.2]].forEach(p => {
      const b = new THREE.Group();
      b.position.set(p[0], 0, p[1]);
      b.rotation.y = p[0] > 0 ? -0.25 : 0.25;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.9), M.wood);
      seat.position.y = 0.52;
      seat.castShadow = true;
      b.add(seat);
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 0.8), M.linen);
      cushion.position.y = 0.66;
      b.add(cushion);
      [-1.35, 1.35].forEach(x => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.7), M.wood);
        leg.position.set(x, 0.26, 0);
        b.add(leg);
      });
      const backRest = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.14), M.wood);
      backRest.position.set(0, 1.05, -0.4);
      b.add(backRest);
      scene.add(b);
    });

    /* ---------- v4 — today's easel, one side of the room ---------- */
    this.easel = this.buildEasel();

    // plants
    [[-8.7, 0, 3.2], [8.7, 0, 10.6], [-8.7, 0, 10.6], [8.7, 0, -7.4]].forEach((p, i) => {
      const plant = new THREE.Group();
      plant.position.set(p[0], 0, p[1]);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.34, 0.7, 16), M.woodLight);
      pot.position.y = 0.35;
      plant.add(pot);
      for (let k = 0; k < 7; k++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), M.green);
        leaf.scale.set(1, 2.1, 0.5);
        const a = (k / 7) * Math.PI * 2;
        leaf.position.set(Math.cos(a) * 0.2, 1.2 + Math.sin(k) * 0.3, Math.sin(a) * 0.2);
        leaf.rotation.z = Math.cos(a) * 0.5;
        leaf.rotation.x = Math.sin(a) * 0.3;
        plant.add(leaf);
      }
      scene.add(plant);
    });

    // hanging lanterns
    this.lanternLights = [];
    [[-7.2, 6.4, -4], [7.2, 6.4, -4], [-7.2, 6.4, 8], [7.2, 6.4, 8]].forEach(p => {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), new THREE.MeshStandardMaterial({
        color: 0xFFF6DC, emissive: 0xFFCE86, emissiveIntensity: 1.5, roughness: 0.6
      }));
      lamp.position.set(p[0], p[1], p[2]);
      scene.add(lamp);
      const g = new THREE.Sprite(new THREE.SpriteMaterial({
        map: U.glowTex(), color: 0xFFD79A, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
      }));
      g.scale.set(3.4, 3.4, 1);
      g.position.copy(lamp.position);
      scene.add(g);
    });

    /* ---------- dust motes ---------- */
    const DN = 220;
    const dPos = new Float32Array(DN * 3);
    this.dustBase = [];
    const drnd = U.rng(1234);
    for (let i = 0; i < DN; i++) {
      const x = (drnd() - 0.5) * 12;
      const y = 0.6 + drnd() * 8;
      const z = (drnd() - 0.5) * 12 + 1;
      dPos[i * 3] = x; dPos[i * 3 + 1] = y; dPos[i * 3 + 2] = z;
      this.dustBase.push({ x, y, z, ph: drnd() * 6.28, sp: 0.1 + drnd() * 0.25 });
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    this.dust = new THREE.Points(dGeo, new THREE.PointsMaterial({
      color: 0xFFF0D0, size: 0.055, map: U.glowTex(), transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    scene.add(this.dust);

    /* ---------- lights: a warm room with depth, not a white box ---------- */
    this.hemi = new THREE.HemisphereLight(0xFFF2DE, 0xDCC4A4, 0.86);
    scene.add(this.hemi);
    this.key = new THREE.DirectionalLight(0xFFE7BE, 1.85);
    this.key.position.set(3, 14, 4);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.camera.near = 1;
    this.key.shadow.camera.far = 40;
    this.key.shadow.camera.left = -14;
    this.key.shadow.camera.right = 14;
    this.key.shadow.camera.top = 14;
    this.key.shadow.camera.bottom = -14;
    this.key.shadow.bias = -0.0015;
    scene.add(this.key);

    this.fill1 = new THREE.PointLight(0xFFD49A, 14, 22, 2);
    this.fill1.position.set(-6.5, 4.2, 2);
    scene.add(this.fill1);
    this.fill2 = new THREE.PointLight(0xFFD49A, 14, 22, 2);
    this.fill2.position.set(6.5, 4.2, 2);
    scene.add(this.fill2);
    this.altarLight = new THREE.PointLight(0xFFC078, 7, 12, 2);
    this.altarLight.position.set(0, 2.2, 2.6);
    scene.add(this.altarLight);

    /* a quiet pool of light on the back wall, so the niches read as lit rooms */
    [[-6, 3.4], [0, 3.4], [6, 3.4]].forEach(p => {
      const wallGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: U.glowTex(), color: 0xFFE0B4, transparent: true, opacity: 0.22, depthWrite: false,
        blending: THREE.AdditiveBlending, fog: false
      }));
      wallGlow.scale.set(7.5, 7.5, 1);
      wallGlow.position.set(p[0], p[1], -9.9);
      scene.add(wallGlow);
    });

    this.env = { exposure: 1.0, shaft: 0.075, lamp: 14, key: 1.85, hemi: 0.86, fog: new THREE.Color('#F3E2CB') };
    this.target = { exposure: 1.0, shaft: 0.075, lamp: 14, key: 1.85, hemi: 0.86, fog: new THREE.Color('#F3E2CB') };
  };

  /* ---------- builders for urns, candles, flowers, treats ---------- */
  RH.Sanctuary.prototype.makeUrn = function (scale, styleKey, name) {
    const s = scale || 1;
    const st = URN_STYLES[styleKey] || URN_STYLES.cream;
    const pts = [];
    const prof = [
      [0.00, 0.00], [0.17, 0.00], [0.22, 0.05], [0.26, 0.18], [0.27, 0.30],
      [0.22, 0.42], [0.15, 0.48], [0.17, 0.55], [0.20, 0.58], [0.19, 0.62], [0.10, 0.63], [0.00, 0.63]
    ];
    prof.forEach(p => pts.push(new THREE.Vector2(p[0] * s, p[1] * s)));
    const geo = new THREE.LatheGeometry(pts, 32);
    const mat = new THREE.MeshStandardMaterial({ color: st.body, roughness: st.rough, metalness: st.metal });
    const urn = new THREE.Mesh(geo, mat);
    urn.castShadow = true;
    const g = new THREE.Group();
    g.add(urn);
    const bandMat = new THREE.MeshStandardMaterial({ color: st.band, roughness: 0.3, metalness: 0.8 });
    // gold collar at the neck
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.2 * s, 0.012 * s * st.bandH, 10, 28), bandMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.5 * s;
    g.add(band);
    // a second, finer rim just under the lid for the gold-rim finish
    if (styleKey === 'goldrim') {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105 * s, 0.008 * s, 8, 24), bandMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.615 * s;
      g.add(rim);
      const foot = new THREE.Mesh(new THREE.TorusGeometry(0.175 * s, 0.007 * s, 8, 26), bandMat);
      foot.rotation.x = Math.PI / 2;
      foot.position.y = 0.004 * s;
      g.add(foot);
    }
    // lid knob
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045 * s, 12, 10), bandMat.clone());
    knob.position.y = 0.66 * s;
    g.add(knob);
    // the companion's name, etched onto the porcelain
    const plate = this.makeUrnNamePlate(name, s);
    if (plate) { g.add(plate); g.userData.namePlate = plate; }
    g.userData.style = styleKey || 'cream';
    g.userData.body = urn;
    g.userData.name = name || '';
    return g;
  };

  /* warm, gold-leaf lettering curved onto the front of the urn */
  RH.Sanctuary.prototype.makeUrnNamePlate = function (name, s) {
    const nm = (name || '').toString().trim().slice(0, 14);
    if (!nm) return null;
    const W = 512, H = 256;
    const c = U.canvas(W, H), x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    // faint ivory haze so the letters sit on porcelain
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(255,252,244,0)');
    g.addColorStop(0.5, 'rgba(255,251,240,0.30)');
    g.addColorStop(1, 'rgba(255,248,232,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // lettering
    const draw = (fill, blur, dy, withStroke) => {
      x.save();
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      let size = 150;
      do {
        x.font = '600 ' + size + 'px "Iowan Old Style", Palatino, Georgia, Pretendard, serif';
        size -= 4;
      } while (x.measureText(nm).width > W - 110 && size > 40);
      if (blur) { x.shadowColor = 'rgba(96,70,30,0.55)'; x.shadowBlur = blur; x.shadowOffsetY = 3; }
      if (withStroke) { x.lineWidth = 2; x.strokeStyle = 'rgba(120,86,36,0.45)'; x.strokeText(nm, W / 2, H / 2 + dy); }
      x.fillStyle = fill;
      x.fillText(nm, W / 2, H / 2 + dy);
      x.restore();
    };
    draw('rgba(52,34,12,0.62)', 14, 6);         // shadow sunk into the glaze
    draw('#6B4611', 2, 1, true);                // deep gold leaf, with a soft outline
    draw('rgba(214,176,104,0.55)', 0, -1.6);    // a thin warm highlight
    // delicate flourish under the name
    x.save();
    x.strokeStyle = 'rgba(201,162,84,0.9)'; x.lineWidth = 3; x.lineCap = 'round';
    const yy = H / 2 + 62;
    x.beginPath(); x.moveTo(W / 2 - 96, yy); x.quadraticCurveTo(W / 2, yy + 16, W / 2 + 96, yy); x.stroke();
    [['#E3BE79', W / 2 - 108, yy - 4], ['#E3BE79', W / 2 + 108, yy - 4]].forEach(p => {
      x.beginPath(); x.arc(p[1], p[2], 4.2, 0, Math.PI * 2); x.fillStyle = p[0]; x.fill();
    });
    x.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    // a shallow arc of the urn's belly, just proud of the glaze
    const arc = 1.55;
    const geo = new THREE.CylinderGeometry(0.2865 * s, 0.2865 * s, 0.235 * s, 24, 1, true, -arc / 2, arc);
    const mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, depthWrite: false, side: THREE.FrontSide,
      opacity: 1, fog: false
    });
    const plate = new THREE.Mesh(geo, mat);
    plate.position.y = 0.285 * s;
    plate.userData.urnName = nm;
    plate.userData.isUrnName = true;
    return plate;
  };

  RH.Sanctuary.prototype.makeCandle = function (scale, lit) {
    const s = scale || 1;
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055 * s, 0.06 * s, 0.34 * s, 14),
      new THREE.MeshStandardMaterial({ color: 0xFFF6E2, roughness: 0.65, emissive: 0x3A2A18, emissiveIntensity: 0.15 })
    );
    body.position.y = 0.17 * s;
    g.add(body);
    // little drawn wick
    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004 * s, 0.005 * s, 0.03 * s, 5),
      new THREE.MeshStandardMaterial({ color: 0x3B2B1C, roughness: 1 })
    );
    wick.position.y = 0.35 * s;
    g.add(wick);
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09 * s, 0.09 * s, 0.02 * s, 16),
      new THREE.MeshStandardMaterial({ color: 0xE4C083, roughness: 0.35, metalness: 0.7 })
    );
    dish.position.y = 0.01 * s;
    g.add(dish);
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.032 * s, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xFFD48A, transparent: true, opacity: 0.95, fog: false })
    );
    flame.scale.set(0.7, 1.7, 0.7);
    flame.position.y = 0.385 * s;
    if (lit === false) flame.visible = false;
    g.add(flame);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.glowTex(), color: 0xFFC078, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    glow.scale.set(0.9 * s, 0.9 * s, 1);
    glow.position.y = 0.385 * s;
    g.add(glow);
    if (lit === false) glow.visible = false;
    g.userData.flame = flame;
    g.userData.glow = glow;
    g.userData.base = 0.385 * s;
    g.userData.s = s;
    return g;
  };

  RH.Sanctuary.prototype.makeBouquet = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const vase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09 * s, 0.07 * s, 0.2 * s, 14),
      new THREE.MeshStandardMaterial({ color: 0xF2E3CC, roughness: 0.4 })
    );
    vase.position.y = 0.1 * s;
    g.add(vase);
    const colors = [0xFFE9F0, 0xFFD9A8, 0xFFFFFF, 0xFFC9D6, 0xE7D6FF, 0xFFE2B8];
    const rnd = U.rng(17);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x83AA63, roughness: 1 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.5;
      const h = (0.2 + rnd() * 0.2) * s;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005 * s, 0.007 * s, h, 5),
        new THREE.MeshStandardMaterial({ color: 0x7FA85F, roughness: 1 })
      );
      stem.position.set(Math.cos(a) * 0.04 * s, 0.16 * s + h / 2, Math.sin(a) * 0.04 * s);
      stem.rotation.z = Math.cos(a) * 0.2;
      stem.rotation.x = Math.sin(a) * 0.2;
      g.add(stem);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.05 * s, 9, 7),
        new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.85 })
      );
      head.scale.set(1, 0.72, 1);
      head.position.set(Math.cos(a) * (0.04 + h * 0.22) * s, 0.16 * s + h, Math.sin(a) * (0.04 + h * 0.22) * s);
      g.add(head);
      if (i % 3 === 0) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 7, 5), leafMat);
        leaf.scale.set(1.7, 0.35, 0.9);
        leaf.position.set(Math.cos(a) * 0.075 * s, 0.16 * s + h * 0.55, Math.sin(a) * 0.075 * s);
        leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5);
        g.add(leaf);
      }
    }
    return g;
  };

  RH.Sanctuary.prototype.makeSweetPotato = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const skin = new THREE.MeshStandardMaterial({ color: 0x7A4433, roughness: 0.88 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.095 * s, 18, 14), skin);
    body.scale.set(0.82, 0.78, 1.85);
    body.rotation.z = 0.32;
    body.position.y = 0.08 * s;
    body.castShadow = true;
    g.add(body);
    const flesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.052 * s, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xF3B85C, roughness: 0.55, emissive: 0x40260A, emissiveIntensity: 0.22 })
    );
    flesh.scale.set(0.45, 0.32, 1.7);
    flesh.position.set(0.028 * s, 0.135 * s, 0.01 * s);
    flesh.rotation.z = 0.32;
    g.add(flesh);
    // tiny steam wisp
    const steam = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.glowTex(), color: 0xFFF0D8, transparent: true, opacity: 0.35, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false
    }));
    steam.scale.set(0.22 * s, 0.22 * s, 1);
    steam.position.set(0, 0.24 * s, 0);
    g.add(steam);
    return g;
  };

  RH.Sanctuary.prototype.makeBall = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.072 * s, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0xDCE377, roughness: 0.65 })
    );
    ball.position.y = 0.072 * s;
    ball.castShadow = true;
    g.add(ball);
    const seam = new THREE.Mesh(
      new THREE.TorusGeometry(0.072 * s, 0.008 * s, 6, 24),
      new THREE.MeshStandardMaterial({ color: 0xFFFDF2, roughness: 0.8 })
    );
    seam.position.y = 0.072 * s;
    seam.rotation.x = Math.PI / 2.6;
    g.add(seam);
    return g;
  };

  RH.Sanctuary.prototype.makeTreat = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xF0D9B0, roughness: 0.85 });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.16 * s, 8), mat);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 0.05 * s;
    g.add(bar);
    [-1, 1].forEach(sx => {
      [-1, 1].forEach(sy => {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045 * s, 10, 8), mat);
        knob.position.set(sx * 0.09 * s, 0.05 * s + sy * 0.03 * s, 0);
        knob.scale.set(1, 0.9, 0.8);
        g.add(knob);
      });
    });
    return g;
  };

  /* ---------- keepsake builders (new decor items) ---------- */
  RH.Sanctuary.prototype.makeBowlSet = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.165 * s, 0.012 * s, 30),
      new THREE.MeshStandardMaterial({ color: 0xE6D2AC, roughness: 1 }));
    mat.position.y = 0.006 * s;
    mat.receiveShadow = true;
    g.add(mat);
    const weave = new THREE.Mesh(new THREE.TorusGeometry(0.138 * s, 0.006 * s, 6, 30),
      new THREE.MeshStandardMaterial({ color: 0xC7A87B, roughness: 1 }));
    weave.rotation.x = Math.PI / 2;
    weave.position.y = 0.014 * s;
    g.add(weave);

    const bowlOf = (r, h, color) => {
      const pts = [
        new THREE.Vector2(0.001, 0),
        new THREE.Vector2(r * 0.58, 0),
        new THREE.Vector2(r * 0.9, h * 0.5),
        new THREE.Vector2(r, h * 0.92),
        new THREE.Vector2(r * 0.95, h)
      ];
      return new THREE.Mesh(new THREE.LatheGeometry(pts, 22),
        new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.04, side: THREE.DoubleSide }));
    };
    const water = bowlOf(0.075 * s, 0.05 * s, 0xEAF3F3);
    water.position.set(-0.072 * s, 0.012 * s, 0.028 * s);
    water.castShadow = true;
    g.add(water);
    const surf = new THREE.Mesh(new THREE.CircleGeometry(0.062 * s, 20),
      new THREE.MeshStandardMaterial({ color: 0xAED3E0, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.9 }));
    surf.rotation.x = -Math.PI / 2;
    surf.position.set(-0.072 * s, 0.054 * s, 0.028 * s);
    g.add(surf);

    const food = bowlOf(0.068 * s, 0.05 * s, 0xE9C7B4);
    food.position.set(0.078 * s, 0.012 * s, -0.026 * s);
    food.castShadow = true;
    g.add(food);
    const kib = new THREE.MeshStandardMaterial({ color: 0x9C6335, roughness: 0.95 });
    const rnd = U.rng(29);
    for (let i = 0; i < 9; i++) {
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.011 * s, 7, 6), kib);
      const a = rnd() * Math.PI * 2, r = rnd() * 0.042 * s;
      k.position.set(0.078 * s + Math.cos(a) * r, 0.052 * s + rnd() * 0.006, -0.026 * s + Math.sin(a) * r);
      g.add(k);
    }
    return g;
  };

  RH.Sanctuary.prototype.makeCupcake = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xF0AEB8, roughness: 0.85 });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.056 * s, 0.04 * s, 0.056 * s, 18), cupMat);
    cup.position.y = 0.028 * s;
    cup.castShadow = true;
    g.add(cup);
    // pleats
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.006 * s, 0.05 * s, 0.006 * s),
        new THREE.MeshStandardMaterial({ color: 0xE297A3, roughness: 0.9 }));
      pl.position.set(Math.cos(a) * 0.05 * s, 0.028 * s, Math.sin(a) * 0.05 * s);
      pl.rotation.y = -a;
      g.add(pl);
    }
    const cake = new THREE.Mesh(new THREE.SphereGeometry(0.062 * s, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xE8BE86, roughness: 0.9 }));
    cake.scale.set(1, 0.5, 1);
    cake.position.y = 0.058 * s;
    g.add(cake);
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xFFF4E4, roughness: 0.7 });
    [[0.05, 0.078, 0.046], [0.038, 0.104, 0.036], [0.024, 0.126, 0.026]].forEach((f, i) => {
      const sw = new THREE.Mesh(new THREE.SphereGeometry(f[2] * s, 14, 10), creamMat);
      sw.scale.set(1, 0.72, 1);
      sw.position.set(Math.sin(i * 1.1) * 0.008 * s, f[1] * s, Math.cos(i * 1.1) * 0.008 * s);
      g.add(sw);
    });
    // sprinkle dots
    const dot = new THREE.MeshStandardMaterial({ color: 0xF2A9B6, roughness: 0.6 });
    [[-0.03, 0.095, 0.02], [0.028, 0.1, -0.012], [0.004, 0.112, 0.028]].forEach(p => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.006 * s, 6, 5), dot);
      d.position.set(p[0] * s, p[1] * s, p[2] * s);
      g.add(d);
    });
    // tiny bone topper
    const bone = this.makeTreat(0.34);
    bone.position.y = 0.145 * s;
    bone.rotation.z = 0.5;
    g.add(bone);
    return g;
  };

  RH.Sanctuary.prototype.makeFruitPlate = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.085 * s, 0.012 * s, 26),
      new THREE.MeshStandardMaterial({ color: 0xFFFBF2, roughness: 0.28, metalness: 0.04 }));
    plate.position.y = 0.006 * s;
    plate.receiveShadow = true;
    g.add(plate);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.098 * s, 0.005 * s, 6, 28),
      new THREE.MeshStandardMaterial({ color: 0xEAD9C0, roughness: 0.4 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.012 * s;
    g.add(rim);

    const berry = (x, z, r) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r * s, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xE4555E, roughness: 0.5 }));
      b.scale.set(1, 1.22, 1);
      b.position.set(x * s, r * 1.2 * s + 0.012 * s, z * s);
      g.add(b);
      const cal = new THREE.Mesh(new THREE.ConeGeometry(r * 0.62 * s, r * 0.6 * s, 6),
        new THREE.MeshStandardMaterial({ color: 0x6E9C51, roughness: 0.9 }));
      cal.position.set(x * s, r * 2.35 * s + 0.012 * s, z * s);
      g.add(cal);
      const seed = new THREE.MeshStandardMaterial({ color: 0xFFE7B8, roughness: 0.7 });
      for (let i = 0; i < 4; i++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09 * s, 5, 4), seed);
        const a = i * 1.9;
        d.position.set(x * s + Math.cos(a) * r * 0.45 * s, r * 1.4 * s + 0.012 * s + Math.sin(i) * r * 0.3 * s, z * s + Math.sin(a) * r * 0.45 * s);
        g.add(d);
      }
    };
    berry(-0.042, 0.014, 0.024);
    berry(0.004, -0.026, 0.022);
    berry(0.038, 0.022, 0.021);
    // little apple
    const apple = new THREE.Mesh(new THREE.SphereGeometry(0.033 * s, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xD9524F, roughness: 0.42 }));
    apple.scale.set(1, 0.94, 1);
    apple.position.set(-0.008 * s, 0.046 * s, 0.048 * s);
    apple.castShadow = true;
    g.add(apple);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0032 * s, 0.0038 * s, 0.024 * s, 5),
      new THREE.MeshStandardMaterial({ color: 0x6B4A2C, roughness: 1 }));
    stem.position.set(-0.008 * s, 0.078 * s, 0.048 * s);
    stem.rotation.z = 0.2;
    g.add(stem);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.012 * s, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x7FA85F, roughness: 1 }));
    leaf.scale.set(1.6, 0.4, 0.9);
    leaf.position.set(0.006 * s, 0.086 * s, 0.05 * s);
    leaf.rotation.z = -0.5;
    g.add(leaf);
    return g;
  };

  RH.Sanctuary.prototype.makeTeddy = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xD9AE82, roughness: 0.95 });
    const softMat = new THREE.MeshStandardMaterial({ color: 0xF3E2CC, roughness: 1 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x4A3427, roughness: 0.6 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.072 * s, 16, 12), furMat);
    body.scale.set(1, 1.08, 0.88);
    body.position.y = 0.082 * s;
    body.castShadow = true;
    g.add(body);
    const tummy = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 14, 10), softMat);
    tummy.scale.set(1, 1.05, 0.5);
    tummy.position.set(0, 0.076 * s, 0.052 * s);
    g.add(tummy);
    [-1, 1].forEach(sx => {
      const arm = new THREE.Mesh(new THREE.SphereGeometry(0.026 * s, 10, 8), furMat);
      arm.scale.set(0.85, 1.35, 0.85);
      arm.position.set(sx * 0.074 * s, 0.086 * s, 0.012 * s);
      arm.rotation.z = sx * 0.5;
      g.add(arm);
      const leg = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 10, 8), furMat);
      leg.scale.set(1, 0.85, 1.1);
      leg.position.set(sx * 0.038 * s, 0.026 * s, 0.022 * s);
      g.add(leg);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026 * s, 10, 8), furMat);
      ear.scale.set(1, 1, 0.62);
      ear.position.set(sx * 0.048 * s, 0.196 * s, -0.004 * s);
      g.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.015 * s, 8, 6), softMat);
      inner.scale.set(1, 1, 0.5);
      inner.position.set(sx * 0.048 * s, 0.194 * s, 0.01 * s);
      g.add(inner);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0075 * s, 8, 6), darkMat);
      eye.position.set(sx * 0.024 * s, 0.172 * s, 0.047 * s);
      g.add(eye);
    });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.058 * s, 16, 12), furMat);
    head.position.y = 0.166 * s;
    head.castShadow = true;
    g.add(head);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.026 * s, 12, 10), softMat);
    muzzle.scale.set(1.15, 0.9, 0.8);
    muzzle.position.set(0, 0.152 * s, 0.045 * s);
    g.add(muzzle);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0085 * s, 8, 6), darkMat);
    nose.scale.set(1.25, 0.9, 0.9);
    nose.position.set(0, 0.156 * s, 0.066 * s);
    g.add(nose);
    // ribbon at the neck
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.036 * s, 0.0085 * s, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xE9A2AE, roughness: 0.7 }));
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.y = 0.13 * s;
    g.add(ribbon);
    const bow = new THREE.Mesh(new THREE.SphereGeometry(0.017 * s, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xF2B7C1, roughness: 0.7 }));
    bow.scale.set(1.5, 0.8, 0.7);
    bow.position.set(0, 0.126 * s, 0.05 * s);
    g.add(bow);
    return g;
  };

  RH.Sanctuary.prototype.makeWreath = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x7C9C58, roughness: 1 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.128 * s, 0.026 * s, 10, 26), leafMat);
    ring.castShadow = true;
    g.add(ring);
    const rnd = U.rng(53);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + rnd() * 0.12;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.024 * s, 8, 6), i % 3 === 0 ? new THREE.MeshStandardMaterial({ color: 0x92B46C, roughness: 1 }) : leafMat);
      leaf.scale.set(1.5, 0.62, 0.45);
      leaf.position.set(Math.cos(a) * 0.122 * s, Math.sin(a) * 0.122 * s, 0.02 * s + rnd() * 0.008 * s);
      leaf.rotation.z = a + 0.9;
      g.add(leaf);
    }
    const berryMat = new THREE.MeshStandardMaterial({ color: 0xDE7C74, roughness: 0.45 });
    [[0.1, 0.08], [-0.11, 0.05], [0.055, -0.12], [-0.06, -0.115], [0.12, -0.05]].forEach(p => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.015 * s, 8, 6), berryMat);
      b.position.set(p[0] * s, p[1] * s, 0.032 * s);
      g.add(b);
    });
    // bow at the bottom
    const bowMat = new THREE.MeshStandardMaterial({ color: 0xF0C3B4, roughness: 0.7 });
    [-1, 1].forEach(sx => {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 10, 8), bowMat);
      loop.scale.set(1.25, 0.7, 0.5);
      loop.position.set(sx * 0.03 * s, -0.142 * s, 0.035 * s);
      loop.rotation.z = sx * 0.4;
      g.add(loop);
    });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.014 * s, 8, 6), bowMat);
    knot.position.set(0, -0.142 * s, 0.042 * s);
    g.add(knot);
    // ribbon up to the little brass pin that holds it on the wall
    const ribMat = new THREE.MeshStandardMaterial({ color: 0xEFC7B6, roughness: 0.75 });
    [-1, 1].forEach(sx => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.008 * s, 0.24 * s, 0.004 * s), ribMat);
      rib.position.set(sx * 0.024 * s, 0.2 * s, 0.012 * s);
      rib.rotation.z = sx * 0.08;
      g.add(rib);
    });
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.011 * s, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xD8B173, roughness: 0.3, metalness: 0.7 }));
    pin.position.set(0, 0.325 * s, 0.012 * s);
    g.add(pin);
    return g;
  };

  RH.Sanctuary.prototype.makeLetter = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const paper = new THREE.MeshStandardMaterial({ color: 0xFDF4E2, roughness: 0.9 });
    const env = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.13 * s, 0.006 * s), paper);
    env.castShadow = true;
    g.add(env);
    // flap
    const fl = new THREE.Shape();
    fl.moveTo(-0.1, 0.065);
    fl.lineTo(0.1, 0.065);
    fl.lineTo(0, -0.012);
    fl.lineTo(-0.1, 0.065);
    const flap = new THREE.Mesh(new THREE.ShapeGeometry(fl), new THREE.MeshStandardMaterial({ color: 0xF6E7CE, roughness: 0.92 }));
    flap.scale.setScalar(s);
    flap.position.set(0, 0, 0.004 * s);
    g.add(flap);
    // wax seal
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * s, 0.02 * s, 0.007 * s, 14),
      new THREE.MeshStandardMaterial({ color: 0xC96A63, roughness: 0.4, metalness: 0.1 }));
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, -0.008 * s, 0.009 * s);
    g.add(seal);
    // a pressed little heart beside the seal
    const hs = new THREE.Shape();
    hs.moveTo(0, 0.01);
    hs.bezierCurveTo(0, 0.02, -0.02, 0.02, -0.02, 0.008);
    hs.bezierCurveTo(-0.02, -0.002, 0, -0.012, 0, -0.018);
    hs.bezierCurveTo(0, -0.012, 0.02, -0.002, 0.02, 0.008);
    hs.bezierCurveTo(0.02, 0.02, 0, 0.02, 0, 0.01);
    const heart = new THREE.Mesh(new THREE.ShapeGeometry(hs), new THREE.MeshBasicMaterial({ color: 0xDE9B92 }));
    heart.scale.setScalar(1.3);
    heart.position.set(-0.045 * s, 0.02 * s, 0.006 * s);
    g.add(heart);
    g.rotation.x = -0.42;
    g.position.y = 0.03 * s;
    return g;
  };

  RH.Sanctuary.prototype.makeRainbowCrystal = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * s, 0.08 * s, 0.026 * s, 20),
      new THREE.MeshStandardMaterial({ color: 0xDCC3A2, roughness: 0.55, metalness: 0.05 }));
    base.position.y = 0.013 * s;
    base.receiveShadow = true;
    g.add(base);
    const cap = new THREE.Mesh(new THREE.TorusGeometry(0.072 * s, 0.006 * s, 6, 24),
      new THREE.MeshStandardMaterial({ color: 0xEAD4B6, roughness: 0.3, metalness: 0.55 }));
    cap.rotation.x = Math.PI / 2;
    cap.position.y = 0.027 * s;
    g.add(cap);
    const cols = [0xF3A7A7, 0xF8D699, 0xB6DBA6, 0xA7CFE6, 0xC4B6E4];
    cols.forEach((c, i) => {
      const r = (0.082 - i * 0.011) * s;
      const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0085 * s, 7, 26, Math.PI),
        new THREE.MeshStandardMaterial({
          color: c, roughness: 0.16, metalness: 0.28, transparent: true, opacity: 0.92,
          emissive: new THREE.Color(c), emissiveIntensity: 0.16
        }));
      arc.position.set(0, 0.03 * s, i * 0.006 * s);
      g.add(arc);
    });
    return g;
  };

  RH.Sanctuary.prototype.makeDecorItem = function (id) {
    switch (id) {
      case 'flower': return this.makeBouquet(0.9);
      case 'sweetpotato': { const o = this.makeSweetPotato(0.8); return o; }
      case 'treat': return this.makeTreat(0.95);
      case 'ball': return this.makeBall(0.95);
      case 'candle': return this.makeCandle(0.78);
      case 'bowl': return this.makeBowlSet(1.0);
      case 'cupcake': return this.makeCupcake(1.0);
      case 'fruit': return this.makeFruitPlate(1.0);
      case 'teddy': return this.makeTeddy(1.0);
      case 'wreath': return this.makeWreath(1.0);
      case 'letter': return this.makeLetter(1.0);
      case 'rainbow': return this.makeRainbowCrystal(1.0);
      case 'fish': return this.makeFishPlate(1.0);
      case 'seedbowl': return this.makeSeedBowl(1.0);
      case 'feather': return this.makeFeatherToy(1.0);
      default: return null;
    }
  };

  /* a little fish supper for the cats */
  RH.Sanctuary.prototype.makeFishPlate = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.105 * s, 0.09 * s, 0.012 * s, 24),
      new THREE.MeshStandardMaterial({ color: 0xCFE2E6, roughness: 0.3, metalness: 0.05 }));
    plate.position.y = 0.006 * s;
    plate.receiveShadow = true;
    g.add(plate);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.101 * s, 0.005 * s, 6, 26),
      new THREE.MeshStandardMaterial({ color: 0xEAF3F4, roughness: 0.25 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.013 * s;
    g.add(rim);
    // fish body
    const silver = new THREE.MeshStandardMaterial({ color: 0xB9CBD4, roughness: 0.35, metalness: 0.35 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.062 * s, 16, 12), silver);
    body.scale.set(0.55, 0.9, 1.7);
    body.position.set(-0.005 * s, 0.05 * s, 0.0);
    body.rotation.x = 0.08;
    body.castShadow = true;
    g.add(body);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04 * s, 0.07 * s, 4), silver);
    tail.scale.z = 0.35;
    tail.rotation.x = Math.PI / 2;
    tail.position.set(-0.005 * s, 0.055 * s, -0.10 * s);
    g.add(tail);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.009 * s, 8, 6), new THREE.MeshStandardMaterial({ color: 0x2C2622, roughness: 0.3 }));
    eye.position.set(0.022 * s, 0.062 * s, 0.075 * s);
    g.add(eye);
    // a churu stick beside it
    const churu = new THREE.Mesh(new THREE.CapsuleGeometry(0.016 * s, 0.14 * s, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0xF3E2C6, roughness: 0.55 }));
    churu.rotation.z = Math.PI / 2;
    churu.rotation.y = 0.45;
    churu.position.set(0.03 * s, 0.02 * s, 0.09 * s);
    g.add(churu);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.016 * s, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xD98F6A, roughness: 0.5 }));
    tip.position.set(0.11 * s, 0.02 * s, 0.055 * s);
    g.add(tip);
    return g;
  };

  /* carrot slices and sunflower seeds in a shallow dish */
  RH.Sanctuary.prototype.makeSeedBowl = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector2(0.001, 0), new THREE.Vector2(0.05 * s, 0),
      new THREE.Vector2(0.085 * s, 0.018 * s), new THREE.Vector2(0.10 * s, 0.042 * s),
      new THREE.Vector2(0.096 * s, 0.048 * s)
    ];
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 22),
      new THREE.MeshStandardMaterial({ color: 0xF6EEDC, roughness: 0.34, side: THREE.DoubleSide }));
    bowl.castShadow = true;
    g.add(bowl);
    const foot = new THREE.Mesh(new THREE.TorusGeometry(0.052 * s, 0.006 * s, 6, 20),
      new THREE.MeshStandardMaterial({ color: 0xD9C6A6, roughness: 0.4 }));
    foot.rotation.x = Math.PI / 2;
    foot.position.y = 0.006 * s;
    g.add(foot);
    const carrotMat = new THREE.MeshStandardMaterial({ color: 0xE8913F, roughness: 0.55 });
    [[-0.028, 0.03, 0.01], [0.006, 0.028, -0.02], [0.036, 0.026, 0.014]].forEach(p => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.020 * s, 0.020 * s, 0.010 * s, 12), carrotMat);
      c.position.set(p[0] * s, p[1] * s, p[2] * s);
      c.rotation.x = 0.3;
      g.add(c);
    });
    const seedMat = new THREE.MeshStandardMaterial({ color: 0x43382C, roughness: 0.7 });
    const rnd = U.rng(87);
    for (let i = 0; i < 14; i++) {
      const a = rnd() * Math.PI * 2, r = rnd() * 0.055 * s;
      const seed = new THREE.Mesh(new THREE.SphereGeometry(0.007 * s, 6, 5), seedMat);
      seed.scale.set(1.5, 0.6, 1);
      seed.position.set(Math.cos(a) * r, 0.036 * s + rnd() * 0.004, Math.sin(a) * r);
      seed.rotation.y = a;
      g.add(seed);
    }
    return g;
  };

  /* a feather wand leaning against the frame */
  RH.Sanctuary.prototype.makeFeatherToy = function (scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * s, 0.010 * s, 0.44 * s, 7),
      new THREE.MeshStandardMaterial({ color: 0xC9A265, roughness: 0.6 }));
    stick.position.set(0, 0.22 * s, 0);
    stick.rotation.z = 0.22;
    g.add(stick);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.003 * s, 0.003 * s, 0.10 * s, 4),
      new THREE.MeshStandardMaterial({ color: 0xEFE3D0 }));
    cord.position.set(0.05 * s, 0.455 * s, 0);
    g.add(cord);
    const feather = new THREE.Group();
    feather.position.set(0.055 * s, 0.30 * s, 0.01 * s);
    const plume = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x9FC9D2, roughness: 0.7 }));
    plume.scale.set(0.45, 1.9, 0.16);
    feather.add(plume);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.016 * s, 0.016 * s, 0.02 * s, 8),
      new THREE.MeshStandardMaterial({ color: 0xE7A6B4, roughness: 0.7 }));
    band.position.y = 0.075 * s;
    feather.add(band);
    feather.rotation.z = -0.25;
    g.add(feather);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.020 * s, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xE4B65E, roughness: 0.3, metalness: 0.7 }));
    bell.position.set(0.05 * s, 0.40 * s, 0);
    g.add(bell);
    return g;
  };

  RH.Sanctuary.prototype.makePhotoTexture = function (dog) {    if (dog.photo) {
      return new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(U.photoTexture(img));
        img.onerror = () => resolve(U.pawPlaceholder(dog.name, dog.fur));
        img.src = dog.photo;
      });
    }
    return Promise.resolve(U.pawPlaceholder(dog.name, dog.fur));
  };

  /* ============================================================
     v11 — the wall of compartments: twelve places, each numbered
     ============================================================ */
  RH.Sanctuary.prototype.numberPlateTex = function (label) {
    const W = 256, H = 96;
    const c = U.canvas(W, H), x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    x.fillStyle = 'rgba(247, 233, 210, 0.92)';
    x.beginPath();
    x.roundRect ? x.roundRect(6, 10, W - 12, H - 20, 14) : x.rect(6, 10, W - 12, H - 20);
    x.fill();
    x.strokeStyle = 'rgba(176, 139, 96, 0.45)';
    x.lineWidth = 2;
    x.stroke();
    x.fillStyle = '#9A7B57';
    x.font = '600 40px Pretendard, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(label, W / 2, H / 2 + 2);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  RH.Sanctuary.prototype.buildCompartments = function () {
    const scene = this.scene;
    const recessMat = new THREE.MeshStandardMaterial({ color: 0xE7D2B4, roughness: 1 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xD8BC96, roughness: 0.85 });
    this.compartmentMats = { recess: recessMat, frame: frameMat };
    for (let i = 0; i < RH.SLOTS_PER_HALL; i++) {
      const pose = this.slotPose(i);
      const g = new THREE.Group();
      g.position.set(pose.x, pose.y, pose.z);
      const recess = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.4), recessMat);
      recess.position.set(0, 0.02, -0.06);
      g.add(recess);
      [-1, 1].forEach(sx => {
        const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.56, 0.16), frameMat);
        side.position.set(sx * 1.2, 0.02, 0.04);
        g.add(side);
      });
      [1, -1].forEach(sy => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.09, 0.16), frameMat);
        bar.position.set(0, sy * 1.28 + 0.02, 0.04);
        g.add(bar);
      });
      const plate = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.27),
        new THREE.MeshBasicMaterial({ map: this.numberPlateTex(String(i + 1).padStart(2, '0')), transparent: true })
      );
      plate.position.set(0, -1.12, 0.09);
      g.add(plate);
      g.userData.slot = i;
      scene.add(g);
      this.compartments.push(g);
    }
    /* the two visible rows sit in front of a soft wooden backdrop */
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(19.4, 7.4),
      new THREE.MeshStandardMaterial({ color: 0xEAD6B8, roughness: 1 })
    );
    backdrop.position.set(0, 4.5, ROOM.wallZ - 0.14);
    scene.add(backdrop);
    this.compartmentBackdrop = backdrop;
  };

  /* ============================================================
     v11 — the halls of the columbarium
     ============================================================ */
  RH.Sanctuary.prototype.makeHallSign = function () {
    const W = 1024, H = 220;
    const c = U.canvas(W, H), x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    /* a slim wooden plaque with a gold line, hung over the places */
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#F7E7CB');
    g.addColorStop(0.55, '#EFD8B6');
    g.addColorStop(1, '#E4C79F');
    x.fillStyle = g;
    x.beginPath();
    x.roundRect ? x.roundRect(12, 16, W - 24, H - 32, 22) : x.rect(12, 16, W - 24, H - 32);
    x.fill();
    x.strokeStyle = 'rgba(184, 141, 90, 0.55)';
    x.lineWidth = 3;
    x.stroke();
    x.strokeStyle = 'rgba(255, 250, 238, 0.6)';
    x.lineWidth = 1.5;
    x.beginPath();
    x.roundRect ? x.roundRect(22, 26, W - 44, H - 52, 16) : x.rect(22, 26, W - 44, H - 52);
    x.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.42), mat);
    mesh.position.set(0, 8.12, ROOM.wallZ + 0.08);
    const out = { mesh: mesh, canvas: c, ctx: x, tex: tex };
    this.paintHallSign(out, RH.HALLS[0]);
    return out;
  };

  RH.Sanctuary.prototype.paintHallSign = function (sign, hall) {
    const x = sign.ctx, W = sign.canvas.width, H = sign.canvas.height;
    x.clearRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#F9EBD2');
    g.addColorStop(0.55, '#F0DAB9');
    g.addColorStop(1, '#E6CBA4');
    x.fillStyle = g;
    x.beginPath();
    x.roundRect ? x.roundRect(10, 14, W - 20, H - 28, 22) : x.rect(10, 14, W - 20, H - 28);
    x.fill();
    x.strokeStyle = 'rgba(184, 141, 90, 0.5)';
    x.lineWidth = 3;
    x.stroke();
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const lang = (document.documentElement.lang === 'en') ? 'en' : 'ko';
    x.fillStyle = '#8A6A48';
    x.font = '700 62px Pretendard, sans-serif';
    x.fillText(lang === 'en' ? (hall.no.en + ' · ' + hall.en) : (hall.no.ko + ' · ' + hall.ko), W / 2, 92);
    x.fillStyle = 'rgba(122, 94, 66, 0.78)';
    x.font = '500 34px Pretendard, sans-serif';
    x.fillText(hall.line[lang], W / 2, 158);
    sign.tex.needsUpdate = true;
  };

  RH.Sanctuary.prototype.nichesInHall = function (hallId) {
    const h = RH.hallKey(hallId || this.hallId);
    return this.niches.filter(n => (n.hall || 'hall1') === h);
  };

  RH.Sanctuary.prototype.hallCount = function (hallId) {
    return this.nichesInHall(hallId).length;
  };

  RH.Sanctuary.prototype.setHall = function (hallId) {
    const hall = RH.hallKey(hallId);
    this.hallId = hall;
    const H = RH.hallById(hall);
    this.niches.forEach(n => { n.group.visible = (n.hall || 'hall1') === hall; });
    if (this.M) {
      if (this.M.wall && this.M.wall.color) this.M.wall.color.set(H.wall);
      if (this.M.floor && this.M.floor.color) this.M.floor.color.set(H.floor);
    }
    if (this.hemi) this.hemi.color.set(H.light);
    if (this.compartmentMats) {
      this.compartmentMats.recess.color.set(H.wall);
      this.compartmentMats.frame.color.set(H.accent);
    }
    if (this.compartmentBackdrop) this.compartmentBackdrop.material.color.set(H.wall);
    if (this.hallSign) this.paintHallSign(this.hallSign, H);
    return hall;
  };

  /* ============================================================
     Niche creation
     ============================================================ */
  RH.Sanctuary.prototype.slotPose = function (i) {
    const cols = 6;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = -7.5 + col * 3.0;
    const y = row === 0 ? 2.25 : 5.75;
    return { x, y, z: ROOM.wallZ };
  };

  RH.Sanctuary.prototype.addNiche = function (dog) {
    const hall = RH.hallOf(dog);
    const used = this.hallSlot[hall] || 0;
    const idx = used % RH.SLOTS_PER_HALL;
    this.hallSlot[hall] = used + 1;
    this.slotIndex++;
    const pose = this.slotPose(idx);
    const g = new THREE.Group();
    g.position.set(pose.x, pose.y, pose.z);
    g.userData.nicheId = dog.id;
    this.scene.add(g);

    const N = { dogId: dog.id, dog, hall: hall, group: g, center: new THREE.Vector3(pose.x, pose.y, pose.z + 0.5), index: idx, offerings: {} };
    g.visible = hall === this.hallId;

    // recess (warm interior)
    const bpCanvas = U.canvas(256, 256);
    const bpCtx = bpCanvas.getContext('2d');
    const bpg = bpCtx.createRadialGradient(128, 120, 10, 128, 130, 190);
    bpg.addColorStop(0, '#FFF8EA');
    bpg.addColorStop(0.55, '#F1DFC4');
    bpg.addColorStop(1, '#D9BC97');
    bpCtx.fillStyle = bpg; bpCtx.fillRect(0, 0, 256, 256);
    const backPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.34, 2.44),
      new THREE.MeshStandardMaterial({ map: U.tex(bpCanvas), color: 0xffffff, roughness: 1 })
    );
    backPanel.position.set(0, 0.02, 0.02);
    g.add(backPanel);

    const recessMat = new THREE.MeshStandardMaterial({ color: 0xD3B58E, roughness: 1 });
    [-1, 1].forEach(sx => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.44, 1.04), recessMat);
      w.position.set(sx * 1.17, 0.02, 0.52);
      g.add(w);
    });
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.10, 1.04), recessMat);
    top.position.set(0, 1.24, 0.52);
    g.add(top);

    // frame — the niche carcass keeps its warm plaster tone
    const structMat = new THREE.MeshStandardMaterial({ color: 0xF0DCBC, roughness: 0.74 });
    const mkBar = (w, h, x, y, d) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d || 0.17), structMat);
      b.position.set(x, y, 0.52);
      b.castShadow = true;
      g.add(b);
    };
    mkBar(2.62, 0.19, 0, 1.35);
    mkBar(0.19, 2.66, -1.215, 0.02);
    mkBar(0.19, 2.66, 1.215, 0.02);
    // shelf
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.10, 1.06), structMat);
    shelf.position.set(0, -1.25, 0.52);
    shelf.receiveShadow = true;
    g.add(shelf);
    N.shelf = shelf;
    mkBar(2.62, 0.17, 0, -1.36, 0.19);

    // urn — held in its own group so its finish can be swapped
    const urnHolder = new THREE.Group();
    urnHolder.position.set(-0.82, -1.20, 0.24);
    g.add(urnHolder);
    N.urnHolder = urnHolder;
    const urn0 = this.makeUrn(1.18, 'cream', dog.name);
    urnHolder.add(urn0);
    N.urnStyle = 'cream';

    // photo frames — one for the companion, one for the family, one small memory frame
    const frameMat = new THREE.MeshStandardMaterial({
      color: FRAME_STYLES.wood.color, roughness: FRAME_STYLES.wood.rough, metalness: FRAME_STYLES.wood.metal
    });
    frameMat.map = this.frameGrainTex();
    N.frameMat = frameMat;
    N.frameStyle = 'wood';

    const makeFrame = (w, h, x, z, opts) => {
      const o = opts || {};
      const fg = new THREE.Group();
      fg.position.set(x, -1.195 + h / 2, z);
      if (o.rotY) fg.rotation.y = o.rotY;
      if (o.lean) fg.rotation.x = o.lean;
      g.add(fg);
      const border = new THREE.Mesh(new THREE.BoxGeometry(w + 0.13, h + 0.13, 0.05), frameMat);
      border.castShadow = true;
      fg.add(border);
      const mat = new THREE.MeshStandardMaterial({ map: o.placeholder || U.pawPlaceholder(dog.name, dog.fur), roughness: 0.8 });
      const inner = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      inner.position.z = 0.03;
      fg.add(inner);
      if (!o.noStand) {
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.04, Math.min(0.2, h * 0.3), 0.04), new THREE.MeshStandardMaterial({ color: 0xB08E68, roughness: 0.7 }));
        stand.position.set(0, -h / 2 - 0.04, -0.03);
        fg.add(stand);
      }
      return { group: fg, mesh: inner };
    };
    const dogFrame = makeFrame(0.84, 1.04, -0.02, 0.14);
    const famFrame = makeFrame(0.46, 0.60, 0.76, 0.17);
    const miniFrame = makeFrame(0.26, 0.34, 0.97, 0.72, { lean: -0.16, rotY: -0.32, noStand: true, placeholder: this.miniPlaceholder(dog) });
    N.frameMesh = dogFrame.mesh;
    N.frameGroup = dogFrame.group;
    N.familyMesh = famFrame.mesh;
    N.familyGroup = famFrame.group;
    N.miniMesh = miniFrame.mesh;
    N.miniGroup = miniFrame.group;

    /* a little picture light over the portrait, so the photo is the first thing seen */
    const picLampMat = new THREE.MeshStandardMaterial({
      color: 0xFFF3D4, emissive: 0xFFC276, emissiveIntensity: 1.25, roughness: 0.45
    });
    const picBar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.04), picLampMat);
    picBar.position.set(-0.02, -0.06, 0.30);
    g.add(picBar);
    const picGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.glowTex(), color: 0xFFDCA8, transparent: true, opacity: 0.34, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false
    }));
    picGlow.scale.set(1.5, 1.5, 1);
    picGlow.position.set(-0.02, -0.16, 0.34);
    g.add(picGlow);
    N.picGlow = picGlow;

    // nameplate
    const plateCanvas = U.canvas(512, 128);
    const pc = plateCanvas.getContext('2d');
    pc.fillStyle = '#F4E4CB'; pc.fillRect(0, 0, 512, 128);
    pc.strokeStyle = 'rgba(180,140,90,0.55)'; pc.lineWidth = 4; pc.strokeRect(6, 6, 500, 116);
    pc.fillStyle = '#6B4E34';
    pc.font = '700 56px Pretendard, sans-serif';
    pc.textAlign = 'center'; pc.textBaseline = 'middle';
    pc.fillText((dog.name || '').slice(0, 14), 256, 68);
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.155),
      new THREE.MeshStandardMaterial({ map: U.tex(plateCanvas), roughness: 0.55 })
    );
    plate.position.set(0, -1.55, 0.58);
    g.add(plate);

    // hanging lantern inside the niche
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0x8A6B4A, roughness: 0.9 }));
    cord.position.set(0, 1.0, 0.42);
    g.add(cord);
    const lampBall = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), new THREE.MeshStandardMaterial({
      color: 0xFFF6DC, emissive: 0xFFC978, emissiveIntensity: 1.5, roughness: 0.6
    }));
    lampBall.position.set(0, 0.79, 0.42);
    g.add(lampBall);
    const lampHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.glowTex(), color: 0xFFD49A, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    lampHalo.scale.set(1.15, 1.15, 1);
    lampHalo.position.copy(lampBall.position);
    g.add(lampHalo);

    // soft halo above the niche
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.glowTex(), color: 0xFFD9A0, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    halo.scale.set(3.0, 3.0, 1);
    halo.position.set(0, 1.1, 0.7);
    g.add(halo);

    // keepsakes container (the shelf surface holds every placed item)
    const decor = new THREE.Group();
    decor.position.set(0, -1.195, 0);
    g.add(decor);
    N.decorGroup = decor;
    N.offeringGroup = decor;

    N.center.set(pose.x, pose.y - 0.12, pose.z + 0.62);
    this.niches.push(N);
    return N;
  };

  /* ---------- decor: keepsakes, finishes ---------- */
  RH.Sanctuary.prototype.clearGroup = function (g) {
    while (g.children.length) {
      const c = g.children.pop();
      // geometry is owned by the keepsake; materials are shared/cached by three.js
      // and disposing them would force WebGL programs to recompile on every change
      if (c.traverse) c.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      g.remove(c);
    }
  };

  RH.Sanctuary.prototype.applyDecor = function (N, items) {
    const g = N.decorGroup || N.offeringsGroup;
    if (!g) return;
    this.clearGroup(g);
    N.candles = [];
    const list = Array.isArray(items) ? items : [];
    const placed = [];
    list.forEach(id => {
      const spec = DECOR_BY_ID[id];
      if (!spec) return;
      const obj = this.makeDecorItem(id);
      if (!obj) return;
      obj.position.set(spec.x, spec.y, spec.z);
      obj.rotation.y = spec.rot || 0;
      obj.traverse(o => { if (o.isMesh) o.castShadow = true; });
      g.add(obj);
      if (id === 'candle') N.candles.push(obj);
      placed.push(id);
    });
    N.decorItems = placed;
    N.counts = placed.reduce((m, id) => { m[id] = (m[id] || 0) + 1; return m; }, {});
  };

  /* legacy offering counts → keepsake ids (kept for older saved state) */
  RH.Sanctuary.prototype.applyOfferings = function (N, counts) {
    const c = counts || {};
    const ids = [];
    Object.keys(DECOR_BY_ID).forEach(id => { if ((c[id] || 0) > 0) ids.push(id); });
    this.applyDecor(N, ids);
  };

  RH.Sanctuary.prototype.frameGrainTex = function () {
    if (!this._frameGrain) {
      const t = U.woodTex('#EFE7DA', 'rgba(150,120,90,0.40)');
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(1, 1);
      this._frameGrain = t;
    }
    return this._frameGrain;
  };

  RH.Sanctuary.prototype.miniPlaceholder = function (dog) {
    const c = U.canvas(256, 320), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 256, 320);
    g.addColorStop(0, '#FFF6E6'); g.addColorStop(1, '#F0DCC2');
    x.fillStyle = g; x.fillRect(0, 0, 256, 320);
    x.strokeStyle = 'rgba(190,150,105,0.35)'; x.lineWidth = 3;
    x.strokeRect(14, 14, 228, 292);
    // little heart
    x.save();
    x.translate(128, 140);
    x.fillStyle = 'rgba(206,146,132,0.55)';
    x.beginPath();
    x.moveTo(0, 34);
    x.bezierCurveTo(-52, -6, -34, -58, 0, -26);
    x.bezierCurveTo(34, -58, 52, -6, 0, 34);
    x.fill();
    x.restore();
    x.fillStyle = 'rgba(140,106,76,0.75)';
    x.font = '600 26px Pretendard, sans-serif';
    x.textAlign = 'center';
    x.fillText((dog && dog.name ? dog.name : '').slice(0, 10), 128, 240);
    x.font = '500 18px Pretendard, sans-serif';
    x.fillStyle = 'rgba(140,106,76,0.55)';
    x.fillText('memory', 128, 270);
    return U.tex(c);
  };

  RH.Sanctuary.prototype.setFrameStyle = function (N, key) {
    if (!N || !N.frameMat) return;
    const st = FRAME_STYLES[key] || FRAME_STYLES.wood;
    const m = N.frameMat;
    m.color.setHex(st.color);
    m.roughness = st.rough;
    m.metalness = st.metal;
    m.map = st.grain ? this.frameGrainTex() : null;
    m.needsUpdate = true;
    N.frameStyle = key;
  };

  RH.Sanctuary.prototype.setUrnStyle = function (N, key) {
    if (!N || !N.urnHolder) return;
    const holder = N.urnHolder;
    this.clearGroup(holder);
    const nm = N.dog && N.dog.name ? N.dog.name : (N.dogId || '');
    holder.add(this.makeUrn(1.18, key, nm));
    N.urnStyle = key;
  };

  /* re-letter the urn after a companion is renamed */
  RH.Sanctuary.prototype.refreshUrnName = function (N, name) {
    if (!N || !N.urnHolder) return;
    const holder = N.urnHolder;
    const urn = holder.children[0];
    if (!urn) return;
    if (urn.userData.namePlate) {
      urn.remove(urn.userData.namePlate);
      if (urn.userData.namePlate.material.map) urn.userData.namePlate.material.map.dispose();
      urn.userData.namePlate.material.dispose();
      urn.userData.namePlate.geometry.dispose();
    }
    const plate = this.makeUrnNamePlate(name, 1.18);
    if (plate) { urn.add(plate); urn.userData.namePlate = plate; }
    urn.userData.name = name || '';
  };

  RH.Sanctuary.prototype.setMiniTexture = function (N, tex) {
    if (!N || !N.miniMesh) return;
    N.miniMesh.material.map = tex;
    N.miniMesh.material.needsUpdate = true;
  };

  RH.Sanctuary.prototype.setFrameTexture = function (N, tex) {
    if (!N || !N.frameMesh) return;
    N.frameMesh.material.map = tex;
    N.frameMesh.material.needsUpdate = true;
  };

  RH.Sanctuary.prototype.focusPose = function (dogId) {
    const N = this.niches.find(n => n.dogId === dogId);
    if (!N) return null;
    const c = N.center;
    const ox = Math.max(-8.2, Math.min(8.2, c.x + 0.6));
    return {
      pos: new THREE.Vector3(ox, c.y - 0.02, c.z + 2.75),
      look: new THREE.Vector3(ox, c.y - 0.20, c.z)
    };
  };

  /* ============================================================
     v4 — today's easel: a wooden stand holding one companion's
     photograph for the day, with small candles anyone may add.
     ============================================================ */
  RH.Sanctuary.prototype.makeEaselName = function (name, when) {
    const W = 512, H = 200;
    const c = U.canvas(W, H), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#F3E1BE');
    g.addColorStop(0.5, '#E7CB9B');
    g.addColorStop(1, '#D2B078');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(130,92,48,0.55)'; x.lineWidth = 6;
    x.strokeRect(9, 9, W - 18, H - 18);
    const nm = (name || '').toString().trim().slice(0, 16);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    let size = 94;
    do {
      x.font = '600 ' + size + 'px "Iowan Old Style", Palatino, Georgia, Pretendard, serif';
      size -= 3;
    } while (x.measureText(nm).width > W - 96 && size > 32);
    x.fillStyle = 'rgba(92,60,22,0.94)';
    x.fillText(nm, W / 2, when ? H / 2 - 14 : H / 2 + 4);
    if (when) {
      x.font = '500 30px Pretendard, sans-serif';
      x.fillStyle = 'rgba(110,78,40,0.80)';
      x.fillText(when, W / 2, H / 2 + 52);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  RH.Sanctuary.prototype.buildEasel = function () {
    const scene = this.scene;
    const g = new THREE.Group();
    g.position.set(-4.4, 0, -1.5);
    g.rotation.y = 0.44;
    g.scale.setScalar(1.14);
    g.userData.easel = true;

    const wood = new THREE.MeshStandardMaterial({ color: 0xC79A6A, roughness: 0.74 });
    const woodDark = new THREE.MeshStandardMaterial({ color: 0x9E7448, roughness: 0.82 });

    // three legs
    const legGeo = new THREE.BoxGeometry(0.085, 2.5, 0.085);
    [-1, 1].forEach(sx => {
      const leg = new THREE.Mesh(legGeo, wood);
      leg.position.set(sx * 0.45, 1.2, 0.18);
      leg.rotation.z = -sx * 0.055;
      leg.rotation.x = 0.1;
      leg.castShadow = true;
      g.add(leg);
    });
    const backLeg = new THREE.Mesh(legGeo, woodDark);
    backLeg.position.set(0, 1.16, -0.5);
    backLeg.rotation.x = -0.26;
    backLeg.castShadow = true;
    g.add(backLeg);

    // cross bar and the little shelf the picture rests on
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.075, 0.075), woodDark);
    bar.position.set(0, 0.86, 0.24);
    g.add(bar);
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.09, 0.32), wood);
    ledge.position.set(0, 1.16, 0.3);
    ledge.castShadow = true;
    g.add(ledge);

    // the framed photograph
    const frame = new THREE.Group();
    frame.position.set(0, 1.98, 0.22);
    frame.rotation.x = -0.075;
    g.add(frame);
    const frameW = 1.28, frameH = 1.56, bd = 0.1;
    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(frameW - 0.02, frameH - 0.02, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xF6EEDF, roughness: 0.95 })
    );
    frame.add(backing);
    [[0, frameH / 2 - bd / 2], [0, -frameH / 2 + bd / 2]].forEach(p => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(frameW, bd, 0.09), woodDark);
      b.position.set(p[0], p[1], 0.03);
      b.castShadow = true;
      frame.add(b);
    });
    [-1, 1].forEach(sx => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bd, frameH, 0.09), woodDark);
      b.position.set(sx * (frameW / 2 - bd / 2), 0, 0.03);
      frame.add(b);
    });
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW - bd * 2.4, frameH - bd * 2.4),
      new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.92, emissive: 0x2B1C0E, emissiveIntensity: 0.12 })
    );
    photo.position.z = 0.032;
    frame.add(photo);

    // the little name plate on the shelf
    const plateCanvas = this.makeEaselName('');
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.22, 0.34),
      new THREE.MeshStandardMaterial({ map: plateCanvas, roughness: 0.5, metalness: 0.16, color: 0xFFF4E0, fog: false })
    );
    plaque.position.set(0, 1.20, 0.49);
    plaque.rotation.x = -0.16;
    g.add(plaque);

    // a warm halo around the photograph
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.glowTex(), color: 0xFFD9A4, transparent: true, opacity: 0.26, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    glow.scale.set(5.4, 5.4, 1);
    glow.position.set(0, 1.95, 0.1);
    g.add(glow);

    const light = new THREE.PointLight(0xFFC888, 3.2, 8.5, 2);
    light.position.set(0, 1.9, 1.2);
    g.add(light);

    // the tray of small candles at the foot
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.36), wood);
    tray.position.set(0, 0.03, 0.92);
    g.add(tray);
    const candles = [];
    for (let i = 0; i < 12; i++) {
      const c = this.makeCandle(0.5);
      const row = i < 6 ? 0 : 1;
      const k = i % 6;
      c.position.set(-0.62 + k * 0.248, 0.05, 0.86 + row * 0.14);
      c.visible = false;
      g.add(c);
      candles.push(c);
    }

    scene.add(g);
    return Object.assign(g, { photo, plaque, glow, light, candles, name: '', dogId: null, lights: 0, bursts: [] });
  };

  /* the easel picture is a portrait mount, so a square photo sits
     on soft paper instead of being stretched */
  RH.Sanctuary.prototype.easelPhotoTexture = function (img) {
    const W = 512, H = 640;
    const c = U.canvas(W, H), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FCF4E6');
    g.addColorStop(1, '#EFDDC4');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const pad = 2;
    const s = Math.max((W - pad * 2) / img.width, (H - pad * 2) / img.height);
    const w = img.width * s, h = img.height * s;
    x.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    x.strokeStyle = 'rgba(150,112,70,0.28)';
    x.lineWidth = 3;
    x.strokeRect(1.5, 1.5, W - 3, H - 3);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  RH.Sanctuary.prototype.setEaselDog = function (dog) {
    const E = this.easel;
    if (!E || !dog) return;
    E.dogId = dog.id;
    E.name = dog.name;
    const tex = dog.img ? this.easelPhotoTexture(dog.img) : U.pawPlaceholder(dog.name, dog.fur);
    const old = E.photo.material.map;
    E.photo.material.map = tex;
    E.photo.material.needsUpdate = true;
    if (old && old !== tex) { try { old.dispose(); } catch (e) {} }
    const pOld = E.plaque.material.map;
    const when = easelDate(dog.date);
    E.plaque.material.map = this.makeEaselName(dog.name, when);
    E.plaque.material.needsUpdate = true;
    if (pOld) { try { pOld.dispose(); } catch (e) {} }
  };

  RH.Sanctuary.prototype.setEaselLights = function (n) {
    const E = this.easel;
    if (!E) return 0;
    n = Math.max(0, Math.min(E.candles.length, n | 0));
    E.candles.forEach((c, i) => { c.visible = i < n; });
    E.lights = n;
    E.glow.material.opacity = 0.22 + Math.min(0.42, n * 0.045);
    E.light.intensity = 2.2 + Math.min(5.5, n * 0.6);
    return n;
  };

  RH.Sanctuary.prototype.addEaselLight = function () {
    const E = this.easel;
    if (!E) return 0;
    const n = this.setEaselLights(E.lights + 1);
    const c = E.candles[Math.max(0, n - 1)];
    if (!c) return n;
    const burst = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.glowTex(), color: 0xFFE3B0, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    burst.scale.set(1.1, 1.1, 1);
    const v = new THREE.Vector3();
    c.getWorldPosition(v);
    burst.position.copy(v);
    this.scene.add(burst);
    (E.bursts = E.bursts || []).push(burst);
    return n;
  };

  RH.Sanctuary.prototype.easelWorld = function () {
    const E = this.easel;
    if (!E) return null;
    const v = new THREE.Vector3();
    E.photo.getWorldPosition(v);
    return v;
  };

  RH.Sanctuary.prototype.setTime = function (name) {
    this.timeName = name;
    const t = {
      morning: { exposure: 1.02, shaft: 0.10, lamp: 10, key: 2.25, hemi: 0.82, fog: '#F7E8D3' },
      day: { exposure: 1.00, shaft: 0.11, lamp: 9, key: 2.35, hemi: 0.84, fog: '#F6E9D6' },
      sunset: { exposure: 0.98, shaft: 0.08, lamp: 14, key: 1.85, hemi: 0.80, fog: '#F3E1CA' },
      night: { exposure: 0.96, shaft: 0.045, lamp: 22, key: 1.30, hemi: 0.64, fog: '#E9D8C2' }
    }[name] || { exposure: 1.0, shaft: 0.075, lamp: 14, key: 1.85, hemi: 0.86, fog: '#F3E2CB' };
    this.target = { exposure: t.exposure, shaft: t.shaft, lamp: t.lamp, key: t.key, hemi: t.hemi, fog: new THREE.Color(t.fog) };
  };

  RH.Sanctuary.prototype.update = function (dt, t) {
    const k = 1 - Math.exp(-2 * dt);
    const e = this.env, tg = this.target;
    e.exposure = lerp(e.exposure, tg.exposure, k);
    e.shaft = lerp(e.shaft, tg.shaft, k);
    e.lamp = lerp(e.lamp, tg.lamp, k);
    e.key = lerp(e.key, tg.key, k);
    e.hemi = lerp(e.hemi, tg.hemi, k);
    e.fog.lerp(tg.fog, k);

    this.hemi.intensity = e.hemi;
    this.key.intensity = e.key;
    this.fill1.intensity = e.lamp;
    this.fill2.intensity = e.lamp;
    this.shaft.material.uniforms.uOpacity.value = e.shaft * 2.0 + Math.sin(t * 0.6) * 0.012;

    // candle flicker
    this.altarCandles.forEach((c, i) => {
      const f = 0.85 + Math.sin(t * 7 + i * 2) * 0.1 + Math.sin(t * 13.7 + i) * 0.05;
      if (c.userData.flame) { c.userData.flame.scale.set(0.7 * f, 1.7 * f, 0.7 * f); }
      if (c.userData.glow) { c.userData.glow.material.opacity = 0.55 * f; }
    });
    this.niches.forEach(N => {
      (N.candles || []).forEach((c, i) => {
        const f = 0.85 + Math.sin(t * 6.4 + i * 1.7 + N.index) * 0.12;
        if (c.userData.flame) c.userData.flame.scale.set(0.7 * f, 1.7 * f, 0.7 * f);
        if (c.userData.glow) c.userData.glow.material.opacity = 0.6 * f;
      });
    });
    this.altarLight.intensity = 7 + Math.sin(t * 8.3) * 1.4;

    // the easel's small candles, and the glow of a light just added
    if (this.easel) {
      const E = this.easel;
      E.candles.forEach((c, i) => {
        if (!c.visible) return;
        const f = 0.85 + Math.sin(t * 6.8 + i * 1.9) * 0.12 + Math.sin(t * 14.3 + i) * 0.05;
        if (c.userData.flame) c.userData.flame.scale.set(0.7 * f, 1.7 * f, 0.7 * f);
        if (c.userData.glow) c.userData.glow.material.opacity = 0.55 * f;
      });
      if (E.bursts && E.bursts.length) {
        E.bursts = E.bursts.filter(s => {
          s.material.opacity -= dt * 0.85;
          s.scale.multiplyScalar(1 + dt * 0.6);
          if (s.material.opacity <= 0) { this.scene.remove(s); return false; }
          return true;
        });
      }
    }

    // dust drift
    const arr = this.dust.geometry.attributes.position.array;
    for (let i = 0; i < this.dustBase.length; i++) {
      const b = this.dustBase[i];
      arr[i * 3] = b.x + Math.sin(t * b.sp + b.ph) * 0.5;
      arr[i * 3 + 1] = b.y + Math.sin(t * b.sp * 0.6 + b.ph * 1.4) * 0.35;
      arr[i * 3 + 2] = b.z + Math.cos(t * b.sp * 0.8 + b.ph) * 0.5;
    }
    this.dust.geometry.attributes.position.needsUpdate = true;
  };
})();
