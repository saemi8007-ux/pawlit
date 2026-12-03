/* ============================================================
   Pawlit — the outdoor world
   ============================================================ */
(function () {
  const THREE = window.THREE;
  const RH = window.RH;
  const U = RH.U;
  const clamp = U.clamp, lerp = U.lerp;

  const TIME_PRESETS = {
    morning: {
      skyTop: '#A7D7F0', skyMid: '#DCEEF6', skyBottom: '#FFF3DF',
      sun: '#FFF6DC', sunInt: 2.3, sunPos: [-62, 40, -120], sunScale: 46,
      hemiSky: '#EAF6FF', hemiGround: '#A9C98B', hemiInt: 1.05,
      fog: '#E6EFE3', fogNear: 95, fogFar: 400, exposure: 1.02,
      cloud: 0.75, stars: 0, fireflies: 0, rainbow: 0.6, petals: 0.5
    },
    day: {
      skyTop: '#5CA8DC', skyMid: '#A9D6F0', skyBottom: '#EFEFD2',
      sun: '#FFF6DE', sunInt: 1.72, sunPos: [-44, 82, -118], sunScale: 40,
      hemiSky: '#DCEFFF', hemiGround: '#93B577', hemiInt: 0.60,
      fog: '#D5E5C9', fogNear: 150, fogFar: 470, exposure: 1.0,
      cloud: 0.92, stars: 0, fireflies: 0, rainbow: 0.34, petals: 0.45
    },
    sunset: {
      skyTop: '#B183C9', skyMid: '#EFA37E', skyBottom: '#FFD9A8',
      sun: '#FFDCA0', sunInt: 2.2, sunPos: [-72, 17, -132], sunScale: 62,
      hemiSky: '#FFE0C6', hemiGround: '#9BC17B', hemiInt: 1.22,
      fog: '#F5D8C2', fogNear: 85, fogFar: 390, exposure: 1.06,
      cloud: 0.85, stars: 0, fireflies: 0.2, rainbow: 0.9, petals: 0.85
    },
    night: {
      skyTop: '#232A55', skyMid: '#4B4677', skyBottom: '#A98BA6',
      sun: '#DEE6FF', sunInt: 0.95, sunPos: [-38, 52, -118], sunScale: 34,
      hemiSky: '#7B86C4', hemiGround: '#3D4A4C', hemiInt: 0.55,
      fog: '#3A3959', fogNear: 65, fogFar: 310, exposure: 1.12,
      cloud: 0.28, stars: 1, fireflies: 1, rainbow: 0.24, petals: 0.35
    }
  };

  /* ---------- v4 — weather textures (snow, blossom) ---------- */
  function snowDotTex() {
    const c = U.canvas(64, 64), x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,253,248,0.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.beginPath(); x.arc(32, 32, 32, 0, Math.PI * 2); x.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function petalTex() {
    const c = U.canvas(64, 64), x = c.getContext('2d');
    x.translate(32, 32); x.rotate(-0.5);
    const g = x.createRadialGradient(-4, 0, 2, 0, 0, 27);
    g.addColorStop(0, 'rgba(255,240,245,0.98)');
    g.addColorStop(1, 'rgba(244,186,203,0.72)');
    x.fillStyle = g;
    x.beginPath(); x.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2); x.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* ---------- geometry helpers ---------- */
  function mergeGeoms(list) {
    let vCount = 0, iCount = 0;
    list.forEach(g => { vCount += g.attributes.position.count; iCount += g.index ? g.index.count : 0; });
    const pos = new Float32Array(vCount * 3);
    const nor = new Float32Array(vCount * 3);
    const col = new Float32Array(vCount * 3);
    const idx = new Uint32Array(iCount);
    let vo = 0, io = 0;
    list.forEach(g => {
      const p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color.array;
      pos.set(p, vo * 3); nor.set(n, vo * 3); col.set(c, vo * 3);
      const gi = g.index.array;
      for (let i = 0; i < gi.length; i++) idx[io + i] = gi[i] + vo;
      vo += g.attributes.position.count; io += gi.length;
      g.dispose();
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    out.computeBoundingSphere();
    return out;
  }

  function paint(geo, color) {
    const n = geo.attributes.position.count;
    const arr = new Float32Array(n * 3);
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return geo;
  }

  /* a single grass blade as a tapered quad with a bend */
  function bladeGeom(x, z, h, w, lean, col1, col2) {
    const g = new THREE.BufferGeometry();
    const seg = 3;
    const pos = [], nor = [], col = [], idx = [];
    const c1 = new THREE.Color(col1), c2 = new THREE.Color(col2);
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const yy = t * h;
      const ww = w * (1 - t * 0.85);
      const off = lean * t * t * h;
      pos.push(x - ww, yy, z + off, x + ww, yy, z + off);
      nor.push(0, 1, 0, 0, 1, 0);
      const c = c1.clone().lerp(c2, t);
      col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 2, b = i * 2 + 1, c = i * 2 + 2, d = i * 2 + 3;
      idx.push(a, b, c, b, d, c);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    return g;
  }

  RH.Meadow = function () {
    const scene = new THREE.Scene();
    const self = this;
    this.scene = scene;
    this.agents = [];
    this.dogs = [];
    this.timeName = 'sunset';

    scene.fog = new THREE.Fog(0xF5D8C2, 85, 390);

    /* ---------- sky dome ---------- */
    const skyUniforms = {
      topColor: { value: new THREE.Color('#C6A5D6') },
      midColor: { value: new THREE.Color('#F8C6A8') },
      bottomColor: { value: new THREE.Color('#FFEAC8') }
    };
    const skyGeo = new THREE.SphereGeometry(420, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        uniform vec3 topColor, midColor, bottomColor;
        varying vec3 vPos;
        void main(){
          float h = normalize(vPos).y;
          vec3 c = mix(bottomColor, midColor, smoothstep(-0.04, 0.22, h));
          c = mix(c, topColor, smoothstep(0.18, 0.8, h));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    scene.add(sky);
    this.skyUniforms = skyUniforms;

    /* ---------- stars ---------- */
    const starCount = 720;
    const starPos = new Float32Array(starCount * 3);
    const rnd = U.rng(99);
    for (let i = 0; i < starCount; i++) {
      const a = rnd() * Math.PI * 2;
      const el = Math.asin(rnd() * 0.95);
      const r = 380;
      starPos[i * 3] = Math.cos(a) * Math.cos(el) * r;
      starPos[i * 3 + 1] = Math.sin(el) * r + 20;
      starPos[i * 3 + 2] = Math.sin(a) * Math.cos(el) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xFFF6E0, size: 1.9, sizeAttenuation: false, transparent: true,
      opacity: 0, depthWrite: false, fog: false
    });
    this.stars = new THREE.Points(starGeo, starMat);
    scene.add(this.stars);

    /* ---------- sun / moon ---------- */
    const glow = U.glowTex();
    this.sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, color: 0xFFE6BC, transparent: true, depthWrite: false, fog: false,
      blending: THREE.AdditiveBlending, opacity: 0.95
    }));
    this.sunSprite.scale.set(58, 58, 1);
    scene.add(this.sunSprite);
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, color: 0xFFD9A0, transparent: true, depthWrite: false, fog: false,
      blending: THREE.AdditiveBlending, opacity: 0.35
    }));
    this.sunHalo.scale.set(190, 190, 1);
    scene.add(this.sunHalo);

    /* ---------- lights ---------- */
    this.hemi = new THREE.HemisphereLight(0xFFDCC0, 0x9CC07C, 1.35);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xFFE0AE, 2.1);
    this.sun.position.set(46, 22, -135);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1536, 1536);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 220;
    this.sun.shadow.camera.left = -62;
    this.sun.shadow.camera.right = 62;
    this.sun.shadow.camera.top = 62;
    this.sun.shadow.camera.bottom = -62;
    this.sun.shadow.bias = -0.0012;
    this.sun.shadow.normalBias = 0.03;
    this.sun.target.position.set(0, 0, -8);
    scene.add(this.sun, this.sun.target);
    this.rim = new THREE.DirectionalLight(0xFFD7BE, 0.75);
    this.rim.position.set(-50, 18, 60);
    scene.add(this.rim);

    /* ---------- terrain ---------- */
    const SEG = 150, SIZE = 340;
    const tGeo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    tGeo.rotateX(-Math.PI / 2);
    const posAttr = tGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const cBase = new THREE.Color('#8FBF6A');
    const cLight = new THREE.Color('#B2D886');
    const cDark = new THREE.Color('#78AC5A');
    const cWarm = new THREE.Color('#BCD58A');
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i), z = posAttr.getZ(i);
      const y = U.terrainH(x, z);
      posAttr.setY(i, y);
      const n = Math.sin(x * 0.31 + z * 0.17) * 0.5 + Math.sin(x * 0.08 - z * 0.22) * 0.5;
      const t = (n + 1) / 2;
      const c = cBase.clone().lerp(t > 0.5 ? cLight : cDark, Math.abs(t - 0.5) * 1.5);
      // warmer, lighter on the sanctuary hill
      const dS = Math.hypot(x - U.SANCTUARY.x, z - U.SANCTUARY.z);
      c.lerp(cWarm, clamp(1 - dS / 26, 0, 1) * 0.35);
      // subtle patchiness
      const patch = Math.sin(x * 0.9 + z * 0.6) * 0.02;
      colors[i * 3] = c.r + patch;
      colors[i * 3 + 1] = c.g + patch;
      colors[i * 3 + 2] = c.b + patch;
    }
    tGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    tGeo.computeVertexNormals();
    const grassMap = U.grassTex();
    grassMap.wrapS = grassMap.wrapT = THREE.RepeatWrapping;
    grassMap.repeat.set(70, 70);
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.98, metalness: 0, flatShading: false, map: grassMap
    });
    this.terrain = new THREE.Mesh(tGeo, terrainMat);
    this.terrain.receiveShadow = true;
    scene.add(this.terrain);

    /* ---------- grass ---------- */
    const grassGeos = [];
    const grnd = U.rng(4242);
    const GREEN1 = '#7FB253', GREEN2 = '#A8CF74';
    const PATCHES = [
      { x: 0, z: -5, r: 28, n: 1500 },
      { x: U.ZONES.cat.x, z: U.ZONES.cat.z, r: 15, n: 800 },
      { x: U.ZONES.small.x, z: U.ZONES.small.z, r: 15, n: 800 }
    ];
    PATCHES.forEach(patch => {
      for (let i = 0; i < patch.n; i++) {
        const a = grnd() * Math.PI * 2;
        const r = Math.sqrt(grnd()) * patch.r;
        const x = patch.x + Math.cos(a) * r;
        const z = patch.z + Math.sin(a) * r;
        const dS = Math.hypot(x - U.SANCTUARY.x, z - U.SANCTUARY.z);
        if (dS < 11) continue;
        const blades = 2 + Math.floor(grnd() * 3);
        for (let b = 0; b < blades; b++) {
          const bx = x + (grnd() - 0.5) * 0.7;
          const bz = z + (grnd() - 0.5) * 0.7;
          const h = 0.12 + grnd() * 0.19;
          const col = grnd() > 0.55 ? GREEN2 : GREEN1;
          const g = bladeGeom(0, 0, h, 0.020 + grnd() * 0.012, (grnd() - 0.5) * 0.45, '#8FBC66', col);
          g.translate(bx, U.terrainH(bx, bz) - 0.03, bz);
          grassGeos.push(g);
        }
      }
    });
    const grassGeo = mergeGeoms(grassGeos);
    const grassMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x24350f, emissiveIntensity: 0.35 });
    const grassTime = { value: 0 };
    grassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = grassTime;
      shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         #ifdef USE_INSTANCING
         #else
         float swayPh = position.x * 0.35 + position.z * 0.28;
         float bend = clamp(position.y / 0.7, 0.0, 1.0);
         transformed.x += sin(uTime * 1.5 + swayPh) * 0.075 * bend * bend;
         transformed.z += cos(uTime * 1.1 + swayPh * 1.3) * 0.045 * bend * bend;
         #endif`
      );
    };
    this.grassTime = grassTime;
    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.receiveShadow = false;
    scene.add(grass);

    /* ---------- wildflowers ---------- */
    const flowerGeos = [];
    const frnd = U.rng(777);
    const FLOWER_COLORS = ['#FFFFFF', '#FFE7F0', '#FFD3E2', '#FFF0A8', '#E7D6FF', '#FFCBA4'];
    const FLOWER_PATCHES = [
      { x: 0, z: -5, r: 27, n: 420 },
      { x: U.ZONES.cat.x, z: U.ZONES.cat.z, r: 14, n: 220 },
      { x: U.ZONES.small.x, z: U.ZONES.small.z, r: 14, n: 240 }
    ];
    FLOWER_PATCHES.forEach(patch => {
      for (let i = 0; i < patch.n; i++) {
        const a = frnd() * Math.PI * 2;
        const r = Math.sqrt(frnd()) * patch.r;
        const x = patch.x + Math.cos(a) * r, z = patch.z + Math.sin(a) * r;
        if (Math.hypot(x - U.SANCTUARY.x, z - U.SANCTUARY.z) < 12) continue;
        const y = U.terrainH(x, z);
        const stemH = 0.10 + frnd() * 0.18;
        const stem = new THREE.CylinderGeometry(0.005, 0.007, stemH, 3);
        paint(stem, '#6C9A50');
        stem.translate(x, y + stemH / 2, z);
        flowerGeos.push(stem);
        const col = FLOWER_COLORS[Math.floor(frnd() * FLOWER_COLORS.length)];
        const petals = 5;
        const size = 0.048 + frnd() * 0.03;
        for (let p = 0; p < petals; p++) {
          const ang = (p / petals) * Math.PI * 2;
          const pg = new THREE.SphereGeometry(size, 5, 4);
          paint(pg, col);
          pg.scale(1, 0.5, 1);
          pg.translate(x + Math.cos(ang) * size * 0.9, y + stemH, z + Math.sin(ang) * size * 0.9);
          flowerGeos.push(pg);
        }
        const core = new THREE.SphereGeometry(size * 0.45, 5, 4);
        paint(core, '#F6C95E');
        core.translate(x, y + stemH + 0.004, z);
        flowerGeos.push(core);
      }
    });
    function plantFlower(x, z, scale, colOverride) {
      const y = U.terrainH(x, z);
      const stemH = (0.10 + frnd() * 0.18) * (scale || 1);
      const stem = new THREE.CylinderGeometry(0.005 * (scale || 1), 0.007 * (scale || 1), stemH, 3);
      paint(stem, '#6C9A50');
      stem.translate(x, y + stemH / 2, z);
      flowerGeos.push(stem);
      const col = colOverride || FLOWER_COLORS[Math.floor(frnd() * FLOWER_COLORS.length)];
      const petals = 5;
      const size = (0.048 + frnd() * 0.03) * (scale || 1);
      for (let p = 0; p < petals; p++) {
        const ang = (p / petals) * Math.PI * 2;
        const pg = new THREE.SphereGeometry(size, 5, 4);
        paint(pg, col);
        pg.scale(1, 0.5, 1);
        pg.translate(x + Math.cos(ang) * size * 0.9, y + stemH, z + Math.sin(ang) * size * 0.9);
        flowerGeos.push(pg);
      }
      const core = new THREE.SphereGeometry(size * 0.45, 5, 4);
      paint(core, '#F6C95E');
      core.translate(x, y + stemH + 0.004, z);
      flowerGeos.push(core);
    }

    /* ---------- tiered flower beds: a stone ring, a soil bowl,
         and three heights of bloom so the beds read from far away ---------- */
    const BEDS = [
      { x: -8.6, z: 3.2, r: 2.2, cols: ['#FFF1F5', '#FFD9E2', '#FFF0A8'] },
      { x: 9.8, z: 2.0, r: 2.4, cols: ['#E7D6FF', '#FFD3E2', '#FFFFFF'] },
      { x: -5.2, z: 6.4, r: 1.7, cols: ['#FFE0C4', '#FFF0A8', '#FFD9E2'] },
      { x: 5.6, z: 5.9, r: 1.7, cols: ['#FFFFFF', '#E7D6FF', '#FFE0C4'] },
      { x: 15.4, z: -9.0, r: 1.9, cols: ['#FFFFFF', '#E7D6FF', '#FFE0C4'] }
    ];
    const bedStone = [];
    BEDS.forEach((bed, bi) => {
      const by = U.terrainH(bed.x, bed.z);
      // the low stone rim
      const n = Math.round(bed.r * 8);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const rr = bed.r + (frnd() - 0.5) * 0.22;
        const sx = bed.x + Math.cos(a) * rr, sz = bed.z + Math.sin(a) * rr;
        const stone = new THREE.SphereGeometry(0.24 + frnd() * 0.09, 7, 5);
        paint(stone, frnd() > 0.5 ? '#E8DCC6' : '#DCCDB2');
        stone.scale(1.25, 0.58, 1.0);
        stone.rotateY(a);
        stone.translate(sx, U.terrainH(sx, sz) + 0.06, sz);
        bedStone.push(stone);
      }
      // the soil bowl
      const soil = new THREE.CylinderGeometry(bed.r - 0.10, bed.r - 0.02, 0.12, 18);
      paint(soil, '#7E6448');
      soil.translate(bed.x, by + 0.04, bed.z);
      bedStone.push(soil);
      // three tiers of flowers, taller in the middle
      for (let i = 0; i < 34; i++) {
        const a = frnd() * Math.PI * 2;
        const rr = Math.sqrt(frnd()) * (bed.r - 0.30);
        const fx = bed.x + Math.cos(a) * rr, fz = bed.z + Math.sin(a) * rr;
        const centre = 1 - rr / bed.r;
        const tier = centre > 0.55 ? 2 : (centre > 0.28 ? 1 : 0);
        plantFlower(fx, fz, 1.0 + tier * 0.75, bed.cols[tier % bed.cols.length]);
      }
    });
    if (bedStone.length) {
      const bedMesh = new THREE.Mesh(mergeGeoms(bedStone), new THREE.MeshLambertMaterial({ vertexColors: true }));
      bedMesh.receiveShadow = true;
      scene.add(bedMesh);
    }

    const flowerMesh = new THREE.Mesh(mergeGeoms(flowerGeos), new THREE.MeshLambertMaterial({ vertexColors: true }));
    scene.add(flowerMesh);

    /* ---------- rainbow ---------- */
    const rainbowGroup = new THREE.Group();
    rainbowGroup.position.set(0, 1.5, -128);
    const RB = ['#F28F8B', '#F7B378', '#FADF86', '#A9D98C', '#8FCDE6', '#9FB0E6', '#C4A3DE'];
    this.rainbowMats = [];
    RB.forEach((hex, i) => {
      const radius = 47 + i * 2.1;
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(hex), transparent: true, opacity: 0.72,
        depthWrite: false, side: THREE.DoubleSide, fog: false
      });
      const torus = new THREE.Mesh(new THREE.TorusGeometry(radius, 1.15, 6, 90, Math.PI), mat);
      torus.position.y = 0;
      rainbowGroup.add(torus);
      self.rainbowMats.push(mat);
    });
    this.rainbow = rainbowGroup;
    scene.add(rainbowGroup);

    /* ---------- clouds ---------- */
    const puffTex = U.puffTex();
    this.clouds = [];
    const crnd = U.rng(31);
    for (let i = 0; i < 9; i++) {
      const cg = new THREE.Group();
      const puffs = 4 + Math.floor(crnd() * 3);
      for (let p = 0; p < puffs; p++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({
          map: puffTex, transparent: true, opacity: 0.8, depthWrite: false, fog: false,
          color: 0xFFFDF6, blending: THREE.NormalBlending
        }));
        const sc = 16 + crnd() * 26;
        s.scale.set(sc, sc * 0.62, 1);
        s.position.set((p - puffs / 2) * 12 + crnd() * 6, crnd() * 5, crnd() * 8);
        cg.add(s);
        if (!self.cloudSprites) self.cloudSprites = [];
        self.cloudSprites.push(s);
      }
      cg.position.set((crnd() - 0.5) * 260, 40 + crnd() * 26, -110 - crnd() * 90);
      cg.userData.speed = 0.35 + crnd() * 0.5;
      self.clouds.push(cg);
      scene.add(cg);
    }

    /* ---------- trees: layered, leafy canopies with branches ---------- */
    this.trees = [];
    const trnd = U.rng(808);
    const treeSpots = [
      [-24, -20], [26, -14], [-32, -44], [34, -40], [-14, -34], [18, -30],
      [-40, 6], [42, 2], [-30, -62], [30, -66], [10, -70], [-10, -64],
      [-46, 26], [-22, 30], [48, 30], [22, 32], [-16, 20], [16, 22]
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x9A6E4B, roughness: 0.95 });
    const trunkDark = new THREE.MeshStandardMaterial({ color: 0x86603F, roughness: 0.96 });
    const leafMats = [0x5E9C46, 0x6FAE52, 0x4E8C3C, 0x7FBC60, 0x568F42].map(c =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, flatShading: false }));
    const blossomMats = [0xEFAFC2, 0xE79FB4, 0xF5C7D4].map(c =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
    treeSpots.forEach((p, i) => {
      const x = p[0] + (trnd() - 0.5) * 4, z = p[1] + (trnd() - 0.5) * 4;
      const y = U.terrainH(x, z);
      const g = new THREE.Group();
      g.position.set(x, y, z);
      const s = 0.85 + trnd() * 0.6;
      const blossom = i % 5 === 2;
      const trunkH = 2.5 * s;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.28 * s, trunkH, 8), trunkMat);
      trunk.position.y = trunkH / 2;
      trunk.castShadow = true;
      g.add(trunk);
      // two small branches reaching into the canopy
      for (let b = 0; b < 2; b++) {
        const a = trnd() * Math.PI * 2;
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.09 * s, 1.1 * s, 6), trunkDark);
        br.position.set(Math.cos(a) * 0.36 * s, trunkH * 0.82, Math.sin(a) * 0.36 * s);
        br.rotation.z = Math.cos(a) * 0.62;
        br.rotation.x = -Math.sin(a) * 0.62;
        g.add(br);
      }
      const mats = blossom ? blossomMats : leafMats;
      const blobs = 5;
      for (let c = 0; c < blobs; c++) {
        const cr = (0.95 + trnd() * 0.5) * s;
        const a = (c / blobs) * Math.PI * 2 + i;
        const rad = c === 0 ? 0 : 0.72 * s;
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(cr, 12, 10), mats[(i + c) % mats.length]);
        canopy.position.set(
          Math.cos(a) * rad,
          trunkH + (c === 0 ? 0.55 : 0.15 + trnd() * 0.7) * s,
          Math.sin(a) * rad
        );
        canopy.scale.set(1, 0.86, 1);
        canopy.castShadow = true;
        g.add(canopy);
      }
      // a few bright leaves catching the light on top
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 8, 6), mats[1]);
      glint.position.set(0.35 * s, trunkH + 1.15 * s, 0.2 * s);
      glint.scale.set(1, 0.5, 1);
      g.add(glint);
      scene.add(g);
      self.trees.push(g);
    });

    /* ---------- small wooden benches under the trees ---------- */
    [[-12, 8, 0.5], [13.6, -1.5, -0.7]].forEach(bp => {
      const b = new THREE.Group();
      b.position.set(bp[0], U.terrainH(bp[0], bp[1]), bp[1]);
      b.rotation.y = bp[2];
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.10, 0.46), trunkMat);
      seat.position.y = 0.46;
      seat.castShadow = true;
      b.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 0.08), trunkDark);
      back.position.set(0, 0.70, -0.20);
      b.add(back);
      [-1, 1].forEach(sx => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.46, 0.40), trunkDark);
        leg.position.set(sx * 0.60, 0.23, 0);
        b.add(leg);
      });
      scene.add(b);
    });

    /* ---------- stepping stones: an irregular, mossy path ---------- */
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xE6D4B6, roughness: 0.95 });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x9BBE79, roughness: 1 });
    for (let i = 0; i < 18; i++) {
      const z = 1.5 - i * 2.05;
      const x = Math.sin(i * 0.55) * 1.35;
      const y = U.terrainH(x, z);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.30 + (i % 3) * 0.045, 0.36 + (i % 3) * 0.05, 0.07, 9), pathMat);
      st.position.set(x, y + 0.012, z);
      st.rotation.y = i * 0.7;
      st.scale.z = 0.80;
      st.receiveShadow = true;
      scene.add(st);
      // a small pebble or a tuft of moss at the edge, so the path looks walked
      if (i % 2 === 0) {
        const peb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 5), pathMat);
        peb.scale.set(1.2, 0.4, 0.9);
        peb.position.set(x + 0.45 * (i % 4 === 0 ? 1 : -1), y + 0.02, z + 0.3);
        scene.add(peb);
      } else {
        const moss = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 5), mossMat);
        moss.scale.set(1.4, 0.24, 1.0);
        moss.position.set(x - 0.42, y + 0.02, z - 0.30);
        scene.add(moss);
      }
    }

    /* ---------- warm little lanterns along the path ---------- */
    this.lanternLamps = [];
    const glowTex = U.glowTex();
    [-1, 1].forEach((sx, si) => {
      for (let i = 0; i < 3; i++) {
        const z = 1.0 - i * 9.5 - si * 4.4;
        const x = sx * (2.9 + (i % 2) * 0.7);
        const y = U.terrainH(x, z);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.15, 7), trunkDark);
        post.position.set(x, y + 0.575, z);
        post.castShadow = true;
        scene.add(post);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.16, 8), trunkMat);
        cap.position.set(x, y + 1.26, z);
        scene.add(cap);
        const lampMat = new THREE.MeshStandardMaterial({
          color: 0xFFF3D2, emissive: 0xFFC97E, emissiveIntensity: 0.55, roughness: 0.55
        });
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), lampMat);
        lamp.position.set(x, y + 1.10, z);
        scene.add(lamp);
        self.lanternLamps.push(lampMat);
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({
          map: glowTex, color: 0xFFD79A, transparent: true, opacity: 0.34, depthWrite: false,
          blending: THREE.AdditiveBlending, fog: false
        }));
        halo.scale.set(1.5, 1.5, 1);
        halo.position.set(x, y + 1.10, z);
        halo.userData.base = 0.34;
        scene.add(halo);
        self.lanternLamps[self.lanternLamps.length - 1].userData.halo = halo;
      }
    });

    /* ---------- sanctuary pavilion ---------- */
    const pav = new THREE.Group();
    pav.position.set(U.SANCTUARY.x, U.SANCTUARY.y, U.SANCTUARY.z);
    pav.scale.setScalar(1.28);
    scene.add(pav);
    this.pavilion = pav;

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xF1E4D2, roughness: 0.85 });
    const stoneDark = new THREE.MeshStandardMaterial({ color: 0xE2D2BC, roughness: 0.9 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xC69A6D, roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xF0C6AC, roughness: 0.8 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 9.2, 1.0, 40), stoneMat);
    base.position.y = -0.3;
    base.castShadow = true; base.receiveShadow = true;
    pav.add(base);
    // steps
    for (let i = 0; i < 3; i++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(2.6 + i * 0.6, 2.8 + i * 0.6, 0.28, 24, 1, false, -1.2, 2.4), stoneDark);
      st.position.set(0, -0.55 - i * 0.26, 8.2 + i * 0.2);
      st.rotation.y = Math.PI;
      pav.add(st);
    }
    // columns
    [[-4.4, 3.6], [4.4, 3.6], [-4.4, -3.2], [4.4, -3.2]].forEach(p => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 5.4, 16), stoneMat);
      col.position.set(p[0], 2.7, p[1]);
      col.castShadow = true;
      pav.add(col);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.22, 16), stoneDark);
      cap.position.set(p[0], 5.45, p[1]);
      pav.add(cap);
    });
    // back wall + side walls (low)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xF7EBD9, roughness: 0.9 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.4, 5.2, 0.5), wallMat);
    backWall.position.set(0, 2.6, -3.6);
    backWall.castShadow = true;
    pav.add(backWall);
    [[-4.6, 0.2], [4.6, 0.2]].forEach(p => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 6.6), wallMat);
      w.position.set(p[0], 2.6, p[1]);
      pav.add(w);
    });
    // entablature
    const ent = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.55, 8.3), stoneMat);
    ent.position.set(0, 5.72, 0.15);
    ent.castShadow = true;
    pav.add(ent);
    const entTrim = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.16, 8.6), stoneDark);
    entTrim.position.set(0, 6.05, 0.15);
    pav.add(entTrim);

    // roof dome
    const dome = new THREE.Mesh(new THREE.SphereGeometry(6.6, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), roofMat);
    dome.scale.set(1, 0.56, 1);
    dome.position.y = 6.05;
    dome.castShadow = true;
    pav.add(dome);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshStandardMaterial({ color: 0xE6C07A, roughness: 0.35, metalness: 0.6 }));
    finial.position.y = 9.75;
    pav.add(finial);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0xE6C07A, roughness: 0.35, metalness: 0.6 }));
    spire.position.y = 10.35;
    pav.add(spire);
    // door — arched warm glow
    const doorShape = new THREE.Shape();
    doorShape.moveTo(-1.25, 0);
    doorShape.lineTo(-1.25, 2.6);
    doorShape.quadraticCurveTo(-1.25, 4.2, 0, 4.2);
    doorShape.quadraticCurveTo(1.25, 4.2, 1.25, 2.6);
    doorShape.lineTo(1.25, 0);
    doorShape.lineTo(-1.25, 0);
    const doorGeo = new THREE.ShapeGeometry(doorShape);
    const doorMat = new THREE.MeshBasicMaterial({ color: 0xFFD79A, transparent: true, opacity: 0.92, fog: false });
    const door = new THREE.Mesh(doorGeo, doorMat);
    door.position.set(0, 0.1, 3.72);
    pav.add(door);
    this.doorMesh = door;
    door.userData.door = true;
    // door glow
    const doorGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, color: 0xFFC98A, transparent: true, opacity: 0.55, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false
    }));
    doorGlow.scale.set(9, 9, 1);
    doorGlow.position.set(0, 2.2, 4.6);
    pav.add(doorGlow);
    this.doorGlow = doorGlow;
    const doorLight = new THREE.PointLight(0xFFC07A, 12, 22, 2);
    doorLight.position.set(0, 2.6, 5.2);
    pav.add(doorLight);
    // hanging lanterns
    this.lanternMats = [];
    [[-3.4, 4.9, 3.5], [3.4, 4.9, 3.5]].forEach(p => {
      const lampMat = new THREE.MeshStandardMaterial({ color: 0xFFF0C0, emissive: 0xFFC978, emissiveIntensity: 1.6, roughness: 0.6 });
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), lampMat);
      lamp.position.set(p[0], p[1], p[2]);
      pav.add(lamp);
      self.lanternMats.push(lampMat);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glow, color: 0xFFD08A, transparent: true, opacity: 0.5, depthWrite: false,
        blending: THREE.AdditiveBlending, fog: false
      }));
      halo.scale.set(3.4, 3.4, 1);
      halo.position.copy(lamp.position);
      pav.add(halo);
    });
    // sign
    this.signSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.textSprite('Sanctuary', { size: 58 }), transparent: true, depthWrite: false, fog: false
    }));
    this.signSprite.scale.set(5.4, 1.68, 1);
    this.signSprite.position.set(0, 5.34, 4.42);
    pav.add(this.signSprite);
    this.signCanvasLabel = 'Sanctuary';

    /* ---------- v12 — 온기 정원 (the warm garden) -------------------
       A small arched greenhouse a few steps off the main path, facing it.
       Wooden ribs, warm glass, a lantern, a pin board of little papers
       and a sign that reads 온기 정원.  Clicking it (or walking close and
       pressing E) opens the story feed. */
    const garden = new THREE.Group();
    const GX = -21.0, GZ = 0.6;
    garden.position.set(GX, U.terrainH(GX, GZ) - 0.06, GZ);
    garden.rotation.y = Math.PI / 2;      // the door faces the walking path
    scene.add(garden);
    this.warmGarden = garden;

    const gWood = new THREE.MeshStandardMaterial({ color: 0xB98A5E, roughness: 0.85 });
    const gWoodDark = new THREE.MeshStandardMaterial({ color: 0x94683F, roughness: 0.9 });
    const gGlass = new THREE.MeshStandardMaterial({
      color: 0xFFF3DA, roughness: 0.32, metalness: 0, transparent: true, opacity: 0.26,
      side: THREE.DoubleSide, depthWrite: false
    });
    const gStone = new THREE.MeshStandardMaterial({ color: 0xE9DCC4, roughness: 0.95 });
    const gPaper = ['#FFF4E0', '#FFE3D2', '#E9F2E0', '#F6E4F0', '#FFF8EA'];

    const GR = 2.6;          // half width, and the radius of the arch
    const GH = 1.7;          // the height where the arch begins
    const GD = 4.6;          // depth

    /* a stone patio the greenhouse stands on */
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.4, 0.34, 36), gStone);
    pad.position.y = 0.02;
    pad.receiveShadow = true;
    garden.add(pad);

    /* wooden ribs: five arches along the depth */
    [-2.2, -1.1, 0, 1.1, 2.2].forEach(z => {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(GR, 0.075, 8, 30, Math.PI), gWoodDark);
      rib.position.set(0, GH, z);
      rib.castShadow = true;
      garden.add(rib);
    });
    /* the spring-line rails */
    [-1, 1].forEach(sx => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, GD), gWood);
      rail.position.set(sx * GR, GH, 0);
      garden.add(rail);
    });
    /* corner posts */
    [[-GR, -2.2], [GR, -2.2], [-GR, 2.2], [GR, 2.2]].forEach(p => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, GH, 0.15), gWood);
      post.position.set(p[0], GH / 2, p[1]);
      post.castShadow = true;
      garden.add(post);
    });

    /* glass panels over the arch */
    const SEGS = 12;
    const arcLen = (Math.PI * GR) / SEGS * 1.02;
    for (let i = 0; i < SEGS; i++) {
      const am = (Math.PI * (i + 0.5)) / SEGS;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(arcLen, 0.035, GD - 0.08), gGlass);
      panel.position.set(Math.cos(am) * GR, GH + Math.sin(am) * GR, 0);
      panel.rotation.z = am - Math.PI / 2;
      garden.add(panel);
    }

    /* the two gable walls (the front one keeps a warm arched door) */
    function archShape(withDoor) {
      const s = new THREE.Shape();
      s.moveTo(-GR, 0);
      s.lineTo(-GR, GH);
      s.absarc(0, GH, GR, Math.PI, 0, true);
      s.lineTo(GR, 0);
      s.lineTo(-GR, 0);
      if (withDoor) {
        const h = new THREE.Path();
        h.moveTo(-1.08, 0);
        h.lineTo(-1.08, 1.42);
        h.absarc(0, 1.42, 1.08, Math.PI, 0, true);
        h.lineTo(1.08, 0);
        h.lineTo(-1.08, 0);
        s.holes.push(h);
      }
      return s;
    }
    const front = new THREE.Mesh(new THREE.ShapeGeometry(archShape(true)), gGlass);
    front.position.z = 2.3;
    garden.add(front);
    const back = new THREE.Mesh(new THREE.ShapeGeometry(archShape(false)), gGlass);
    back.position.z = -2.3;
    garden.add(back);

    /* door frame and a warm doorway */
    const doorArch = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.085, 8, 26, Math.PI), gWood);
    doorArch.position.set(0, 1.42, 2.32);
    garden.add(doorArch);
    [-1, 1].forEach(sx => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.42, 0.14), gWood);
      post.position.set(sx * 1.08, 0.71, 2.32);
      garden.add(post);
    });
    const doorGlowG = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xFFC98A, transparent: true, opacity: 0.42, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false
    }));
    doorGlowG.scale.set(4.6, 4.6, 1);
    doorGlowG.position.set(0, 1.6, 2.9);
    garden.add(doorGlowG);
    this.shareGlow = doorGlowG;
    const doorLightG = new THREE.PointLight(0xFFC07A, 7, 15, 2);
    doorLightG.position.set(0, 2.0, 2.2);
    garden.add(doorLightG);

    /* inside: a low table, a lantern, and a pin board of little papers */
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.1, 20), gWoodDark);
    tableTop.position.set(0, 0.92, 0.15);
    garden.add(tableTop);
    const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.9, 10), gWood);
    tableLeg.position.set(0, 0.45, 0.15);
    garden.add(tableLeg);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({
      color: 0xFFF4D2, emissive: 0xFFC97E, emissiveIntensity: 1.1, roughness: 0.5
    }));
    lantern.position.set(0, 1.18, 0.15);
    garden.add(lantern);
    const lanternHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xFFD79A, transparent: true, opacity: 0.4, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false
    }));
    lanternHalo.scale.set(2.0, 2.0, 1);
    lanternHalo.position.set(0, 1.18, 0.15);
    garden.add(lanternHalo);

    const board = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.25, 0.09), gWood);
    board.position.set(0, 1.95, -2.2);
    garden.add(board);
    /* two legs keep the board standing on the floor, not floating on glass */
    [-0.95, 0.95].forEach(sx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.95, 8), gWoodDark);
      leg.position.set(sx, 0.97, -2.2);
      garden.add(leg);
    });
    /* two little stools around the table */
    [-0.95, 0.95].forEach(sx => {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.44, 12), gWood);
      stool.position.set(sx, 0.24, 0.95);
      garden.add(stool);
    });
    for (let i = 0; i < 6; i++) {
      const paper = new THREE.Mesh(
        new THREE.PlaneGeometry(0.32, 0.4),
        new THREE.MeshStandardMaterial({ color: gPaper[i % gPaper.length], roughness: 0.95, side: THREE.DoubleSide })
      );
      paper.position.set(-0.9 + (i % 3) * 0.9, 2.12 - Math.floor(i / 3) * 0.52, -2.14);
      paper.rotation.z = (i % 2 ? 1 : -1) * 0.06;
      garden.add(paper);
    }

    /* flower boxes beside the door, and a bench to sit on outside */
    [-1.85, 1.85].forEach((sx, si) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 0.46), gWoodDark);
      box.position.set(sx, 0.22, 2.42);
      garden.add(box);
      for (let i = 0; i < 5; i++) {
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 5), new THREE.MeshStandardMaterial({
          color: ['#FFE7F0', '#FFF0A8', '#FFD3E2', '#FFFFFF', '#E7D6FF'][(i + si) % 5], roughness: 0.8
        }));
        bloom.position.set(sx - 0.42 + i * 0.2, 0.46 + (i % 2) * 0.05, 2.42 + (i % 2 ? 0.1 : -0.1));
        garden.add(bloom);
      }
    });
    const benchG = new THREE.Group();
    benchG.position.set(3.35, 0, 1.25);
    benchG.rotation.y = -Math.PI / 2.22;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.46), gWood);
    seat.position.y = 0.46;
    benchG.add(seat);
    const backG = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.32, 0.08), gWoodDark);
    backG.position.set(0, 0.7, -0.2);
    benchG.add(backG);
    [-1, 1].forEach(sx => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.46, 0.4), gWoodDark);
      leg.position.set(sx * 0.6, 0.23, 0);
      benchG.add(leg);
    });
    garden.add(benchG);

    /* the sign over the door */
    this.shareSign = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.textSprite('온기 정원', { size: 58 }), transparent: true, depthWrite: false, fog: false
    }));
    this.shareSign.scale.set(4.4, 1.38, 1);
    this.shareSign.position.set(0, 4.98, 2.45);
    garden.add(this.shareSign);
    this.shareSignLabel = '온기 정원';

    /* stepping stones from the door toward the main path */
    for (let i = 0; i < 8; i++) {
      const lz = 3.3 + i * 0.95;
      const lx = Math.sin(i * 0.7) * 0.42;
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.07, 9), gStone);
      stone.position.set(lx, 0.02, lz);
      stone.rotation.y = i * 0.8;
      stone.scale.z = 0.82;
      garden.add(stone);
    }

    /* every piece of the greenhouse answers a tap */
    garden.traverse(o => {
      if (o.isMesh || o.isSprite) o.userData.shareRoom = true;
    });
    this.shareDoor = new THREE.Vector3(GX + 3.0, U.terrainH(GX + 3.0, GZ), GZ);

    /* ---------- paths to the other two zones ---------- */
    const pathMat2 = new THREE.MeshStandardMaterial({ color: 0xE8DCC4, roughness: 0.95 });
    [U.ZONES.cat, U.ZONES.small].forEach((Zn, zi) => {
      const steps = 15;
      for (let i = 0; i < steps; i++) {
        const k = i / (steps - 1);
        const tx = U.lerp(0.6 * (zi ? 1 : -1), Zn.x, 0.62);
        const tz = U.lerp(6.0, Zn.z, 0.62);
        const x = U.lerp(0.6 * (zi ? 1 : -1), tx, k) + Math.sin(i * 0.9 + zi) * 0.5;
        const z = U.lerp(6.0, tz, k) + Math.cos(i * 0.8 + zi) * 0.6;
        const y = U.terrainH(x, z);
        const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 0.07, 9), pathMat2);
        stone.position.set(x, y + 0.04, z);
        stone.rotation.y = i * 0.9;
        stone.receiveShadow = true;
        scene.add(stone);
      }
    });

    /* ---------- the three outdoor zones ---------- */
    this.zones = RH.buildZones(this);

    /* ---------- the guardian and the small bursts of light ---------- */
    this.fx = new RH.PetFx(scene);
    this.guardian = new RH.GuardianAvatar(scene);
    this.guardianFollow = true;

    /* ---------- fireflies ---------- */
    const FF = 110;
    const ffPos = new Float32Array(FF * 3);
    const ffBase = [];
    const fr2 = U.rng(515);
    for (let i = 0; i < FF; i++) {
      const a = fr2() * Math.PI * 2, r = Math.sqrt(fr2()) * 26;
      const x = Math.cos(a) * r, z = Math.sin(a) * r - 6;
      const y = U.terrainH(x, z) + 0.5 + fr2() * 2.2;
      ffBase.push({ x, y, z, ph: fr2() * 6.28, sp: 0.3 + fr2() * 0.6 });
      ffPos[i * 3] = x; ffPos[i * 3 + 1] = y; ffPos[i * 3 + 2] = z;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const ffMat = new THREE.PointsMaterial({
      color: 0xFFF0B0, size: 0.42, map: glow, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    this.fireflies = new THREE.Points(ffGeo, ffMat);
    this.ffBase = ffBase;
    scene.add(this.fireflies);

    /* ---------- petals ---------- */
    this.petals = [];
    const prnd = U.rng(616);
    for (let i = 0; i < 46; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glow, color: 0xFFD9E2, transparent: true, opacity: 0.55, depthWrite: false, fog: false
      }));
      const sc = 0.16 + prnd() * 0.18;
      s.scale.set(sc, sc, 1);
      s.position.set((prnd() - 0.5) * 40, 1 + prnd() * 6, (prnd() - 0.5) * 40 - 6);
      s.userData = { base: s.position.clone(), ph: prnd() * 6.28, sp: 0.3 + prnd() * 0.5, amp: 1 + prnd() * 2 };
      self.petals.push(s);
      scene.add(s);
    }

    /* ---------- v4 — snow & blossom, one season at a time ---------- */
    this.weatherKind = 'calm';
    this.snowAmt = 0;
    this.blossomAmt = 0;
    this.rainAmt = 0;

    const snowTex = snowDotTex();
    const SN = 540;
    const snPos = new Float32Array(SN * 3);
    this.snowBase = [];
    const srnd = U.rng(404);
    for (let i = 0; i < SN; i++) {
      const x = (srnd() - 0.5) * 56;
      const y = srnd() * 17;
      const z = (srnd() - 0.5) * 56;
      const sp = 0.55 + srnd() * 1.15;
      const ph = srnd() * 6.283;
      this.snowBase.push({ x, y, z, sp, ph });
      snPos[i * 3] = x; snPos[i * 3 + 1] = y; snPos[i * 3 + 2] = z;
    }
    const snGeo = new THREE.BufferGeometry();
    snGeo.setAttribute('position', new THREE.BufferAttribute(snPos, 3));
    this.snow = new THREE.Points(snGeo, new THREE.PointsMaterial({
      color: 0xFBFDFF, size: 0.8, map: snowTex, transparent: true, opacity: 0,
      depthWrite: false, sizeAttenuation: true
    }));
    this.snow.frustumCulled = false;
    scene.add(this.snow);

    const pTex = petalTex();
    this.blossoms = [];
    this.blossomGroup = new THREE.Group();
    scene.add(this.blossomGroup);
    const brnd = U.rng(717);
    for (let i = 0; i < 110; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map: pTex, color: brnd() > 0.5 ? 0xFFF6F9 : 0xFFE1EA,
        transparent: true, opacity: 0, depthWrite: false, rotation: brnd() * 6.28
      }));
      const sc = 0.3 + brnd() * 0.34;
      s.scale.set(sc, sc * 0.72, 1);
      s.position.set((brnd() - 0.5) * 34, brnd() * 12, (brnd() - 0.5) * 34);
      s.userData = {
        sp: 0.35 + brnd() * 0.5, ph: brnd() * 6.28, amp: 0.8 + brnd() * 2.2,
        spin: (brnd() - 0.5) * 0.9, y0: brnd() * 12, top: 12
      };
      this.blossoms.push(s);
      this.blossomGroup.add(s);
    }

    /* ---------- environment state ---------- */
    /* ---------- v8 — rain over the garden (a real rainy day outside) ---------- */
    const RAIN = 720;
    const rainPos = new Float32Array(RAIN * 6);
    this.rainBase = [];
    const rrnd = U.rng(909);
    for (let i = 0; i < RAIN; i++) {
      const x = (rrnd() - 0.5) * 54;
      const y = rrnd() * 21;
      const z = (rrnd() - 0.5) * 54;
      const sp = 9 + rrnd() * 7;
      const len = 0.5 + rrnd() * 0.55;
      this.rainBase.push({ x, y, z, sp, len });
      rainPos[i * 6] = x; rainPos[i * 6 + 1] = y; rainPos[i * 6 + 2] = z;
      rainPos[i * 6 + 3] = x + 0.14; rainPos[i * 6 + 4] = y - len; rainPos[i * 6 + 5] = z + 0.07;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({
      color: 0xD9EAF6, transparent: true, opacity: 0, depthWrite: false
    }));
    this.rain.frustumCulled = false;
    this.rain.visible = false;
    scene.add(this.rain);

    /* ---------- v8 — 함께 빛나는 밤: warm bulbs in the trees,
         and the candles the guardians lit, gathered in the sky ---------- */
    this.festiveOn = false;
    this.festiveAmt = 0;
    this.festiveGathered = 0;
    this.festiveGroup = new THREE.Group();
    this.festiveGroup.visible = false;
    scene.add(this.festiveGroup);
    this.festiveBulbs = [];
    const bulbPos = [];
    const bulbPh = [];

    /* one draw call for every bulb: a warm lit dot that reads in daylight too */
    const bulbTex = (() => {
      const c = U.canvas(64, 64), x = c.getContext('2d');
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 31);
      g.addColorStop(0, 'rgba(255,253,244,1)');
      g.addColorStop(0.30, 'rgba(255,238,190,1)');
      g.addColorStop(0.58, 'rgba(255,201,128,0.72)');
      g.addColorStop(1, 'rgba(255,186,104,0)');
      x.fillStyle = g;
      x.beginPath(); x.arc(32, 32, 31, 0, Math.PI * 2); x.fill();
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();

    const addBulb = (x, y, z) => {
      bulbPos.push(x, y, z);
      bulbPh.push(((x * 13.7 + z * 7.3) % 6.283 + 6.283) % 6.283);
    };

    // strings of bulbs between neighbouring trees, sagging a little
    const used = new Set();
    let strings = 0;
    for (let i = 0; i < this.trees.length && strings < 12; i++) {
      if (used.has(i)) continue;
      let best = -1, bestD = 1e9;
      for (let j = i + 1; j < this.trees.length; j++) {
        if (used.has(j)) continue;
        const d = this.trees[i].position.distanceTo(this.trees[j].position);
        if (d > 9 && d < 27 && d < bestD) { bestD = d; best = j; }
      }
      if (best < 0) continue;
      used.add(i); used.add(best); strings += 1;
      const a = this.trees[i].position, b = this.trees[best].position;
      const n = Math.max(7, Math.round(bestD / 1.5));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const x = lerp(a.x, b.x, t);
        const z = lerp(a.z, b.z, t);
        const sag = Math.sin(Math.PI * t) * (1.1 + bestD * 0.03);
        const y = lerp(a.y + 3.2, b.y + 3.2, t) - sag;
        addBulb(x, y, z);
      }
    }

    // one small decorated tree beside the path up to the sanctuary
    const fx = -8.6, fz = -25.4;
    const fy = U.terrainH(fx, fz);
    const festiveTree = new THREE.Group();
    festiveTree.position.set(fx, fy, fz);
    const fTrunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.24, 1.9, 7),
      new THREE.MeshStandardMaterial({ color: 0x9A6E4B, roughness: 0.95 })
    );
    fTrunk.position.y = 0.95;
    fTrunk.castShadow = true;
    festiveTree.add(fTrunk);
    const fTiers = [
      { y: 1.5, r: 1.55, h: 1.7, c: 0x4E7A52 },
      { y: 2.5, r: 1.2, h: 1.5, c: 0x568457 },
      { y: 3.4, r: 0.85, h: 1.25, c: 0x5E8B5C }
    ];
    fTiers.forEach(tier => {
      const m = new THREE.Mesh(
        new THREE.ConeGeometry(tier.r, tier.h, 12),
        new THREE.MeshStandardMaterial({ color: tier.c, roughness: 0.94, flatShading: true })
      );
      m.position.y = tier.y;
      m.castShadow = true;
      festiveTree.add(m);
    });
    scene.add(festiveTree);
    this.festiveTree = festiveTree;
    // a golden spiral of bulbs around the little tree
    for (let i = 0; i < 46; i++) {
      const t = i / 46;
      const yy = 0.7 + t * 3.6;
      const rr = (1.62 * (1 - t) + 0.07) * 1.02;
      const ang = t * Math.PI * 7.4;
      addBulb(fx + Math.cos(ang) * rr, fy + yy, fz + Math.sin(ang) * rr);
    }

    /* all the bulbs as one Points cloud, twinkling through vertex colours */
    const bulbGeo = new THREE.BufferGeometry();
    bulbGeo.setAttribute('position', new THREE.Float32BufferAttribute(bulbPos, 3));
    const bulbCol = new Float32Array(bulbPos.length);
    for (let i = 0; i < bulbCol.length; i++) bulbCol[i] = 1;
    bulbGeo.setAttribute('color', new THREE.BufferAttribute(bulbCol, 3));
    this.festivePoints = new THREE.Points(bulbGeo, new THREE.PointsMaterial({
      size: 0.86, map: bulbTex, vertexColors: true, transparent: true, opacity: 0,
      depthWrite: false, sizeAttenuation: true, alphaTest: 0.02, fog: false
    }));
    this.festivePoints.frustumCulled = false;
    this.festiveGroup.add(this.festivePoints);
    /* a soft halo over the same dots, so the night reads as light, not dots */
    this.festiveHalo = new THREE.Points(bulbGeo, new THREE.PointsMaterial({
      size: 2.6, map: glow, color: 0xFFD79A, transparent: true, opacity: 0,
      depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending, fog: false
    }));
    this.festiveHalo.frustumCulled = false;
    this.festiveGroup.add(this.festiveHalo);
    this.festiveBulbs = new Array(bulbPh.length);
    this.festivePh = bulbPh;

    // the star at its top
    this.festiveStar = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, color: 0xFFF2C8, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    this.festiveStar.scale.setScalar(1.9);
    this.festiveStar.position.set(fx, fy + 4.62, fz);
    this.festiveGroup.add(this.festiveStar);

    // the gathered lights, up in the night sky
    const SKY = 320;
    const skyGatherPos = new Float32Array(SKY * 3);
    const grnd2 = U.rng(2024);
    for (let i = 0; i < SKY; i++) {
      const a0 = grnd2() * Math.PI * 2;
      const el = Math.asin(0.05 + grnd2() * 0.92);
      const r = 300;
      skyGatherPos[i * 3] = Math.cos(a0) * Math.cos(el) * r;
      skyGatherPos[i * 3 + 1] = Math.sin(el) * r + 12;
      skyGatherPos[i * 3 + 2] = Math.sin(a0) * Math.cos(el) * r;
    }
    const skyGatherGeo = new THREE.BufferGeometry();
    skyGatherGeo.setAttribute('position', new THREE.BufferAttribute(skyGatherPos, 3));
    skyGatherGeo.setDrawRange(0, 1);
    this.festiveSky = new THREE.Points(skyGatherGeo, new THREE.PointsMaterial({
      color: 0xFFE6B4, size: 3.0, sizeAttenuation: false, map: glow,
      transparent: true, opacity: 0, depthWrite: false, fog: false,
      blending: THREE.AdditiveBlending
    }));
    this.festiveSky.frustumCulled = false;
    scene.add(this.festiveSky);

    /* ---------- environment state ---------- */
    this.env = Object.assign({}, TIME_PRESETS.sunset);
    this.env.sunPos = TIME_PRESETS.sunset.sunPos.slice();
    this.target = Object.assign({}, TIME_PRESETS.sunset);
    this.target.sunPos = TIME_PRESETS.sunset.sunPos.slice();
    this.colors = {
      skyTop: new THREE.Color(TIME_PRESETS.sunset.skyTop),
      skyMid: new THREE.Color(TIME_PRESETS.sunset.skyMid),
      skyBottom: new THREE.Color(TIME_PRESETS.sunset.skyBottom),
      sun: new THREE.Color(TIME_PRESETS.sunset.sun),
      hemiSky: new THREE.Color(TIME_PRESETS.sunset.hemiSky),
      hemiGround: new THREE.Color(TIME_PRESETS.sunset.hemiGround),
      fog: new THREE.Color(TIME_PRESETS.sunset.fog)
    };
    this.targetColors = {
      skyTop: new THREE.Color(), skyMid: new THREE.Color(), skyBottom: new THREE.Color(),
      sun: new THREE.Color(), hemiSky: new THREE.Color(), hemiGround: new THREE.Color(), fog: new THREE.Color()
    };

    /* ---------- dog handling ----------
       the companions a guardian placed, and a small band of hill friends
       who simply live here — resting, ambling, dozing in the sun ---------- */
    this.world = {
      scene,
      agents: this.agents,
      terrainH: U.terrainH,
      area: 15,
      center: new THREE.Vector2(0, -5)
    };
    this.ambient = [];
    this.addHillFriends();
  };

  /* ============================================================
     v11 — the hill friends: a few small animals who are simply at
     peace here. They are not memorials and carry no name plate; a
     visitor can only watch them breathe, stretch and nap.
     ============================================================ */
  RH.Meadow.prototype.addHillFriends = function () {
    const friends = [
      { species: 'dog', breed: 'maltese', fur: '#F6E6CB', shade: '#E4CEA9', pos: [-7.0, -5.0], energy: 0.46, seed: 21 },
      { species: 'cat', breed: 'koshort', fur: '#C9CBD2', shade: '#A9ACB6', pos: [8.4, -7.5], energy: 0.42, seed: 22 },
      { species: 'rabbit', breed: 'lop', fur: '#FBF6EC', shade: '#E9DFD0', pos: [-5.0, -12.5], energy: 0.50, seed: 23 },
      { species: 'hamster', breed: 'golden', fur: '#EBC089', shade: '#D3A268', pos: [3.6, -13.6], energy: 0.52, seed: 24 },
      { species: 'dog', breed: 'retriever', fur: '#E8C07A', shade: '#CDA057', pos: [-11.0, -9.5], energy: 0.38, seed: 25 },
      { species: 'cat', breed: 'persian', fur: '#E7B98E', shade: '#CE9C6E', pos: [10.5, -14.5], energy: 0.44, seed: 26 }
    ];
    const world = {
      scene: this.scene,
      agents: this.ambient,
      terrainH: U.terrainH,
      area: 13,
      center: new THREE.Vector2(0, -6),
      zoneKey: 'dog'
    };
    friends.forEach((f, i) => {
      const built = RH.buildPet({ species: f.species, breed: f.breed, fur: f.fur, shade: f.shade, seed: f.seed });
      const pseudo = {
        id: 'hillfriend' + i, species: f.species, breed: f.breed,
        fur: f.fur, shade: f.shade, pos: f.pos, energy: f.energy, seed: f.seed
      };
      const agent = new RH.PetAgent(pseudo, built, world);
      agent.group.scale.setScalar(f.species === 'hamster' ? 1.06 : f.species === 'rabbit' ? 1.14 : 1.24);
      /* no name, no badge, no memorial — a hand reaching for them only
         finds grass, so a curious visitor never mistakes them for a place */
      delete agent.group.userData.dogId;
      delete agent.group.userData.petId;
      agent.hillFriend = true;
      if (f.lie) { agent.state = 'nap'; agent.timer = 40 + i * 7; }
      this.ambient.push(agent);
    });
  };

  RH.Meadow.prototype.setTime = function (name, instant) {
    const p = TIME_PRESETS[name] || TIME_PRESETS.sunset;
    this.timeName = name;
    this.target = Object.assign({}, p);
    this.target.sunPos = p.sunPos.slice();
    Object.keys(this.targetColors).forEach(k => {
      this.targetColors[k].set(p[k === 'hemiSky' ? 'hemiSky' : k]);
    });
    if (instant) this.applyInstant();
  };

  RH.Meadow.prototype.applyInstant = function () {
    Object.keys(this.colors).forEach(k => this.colors[k].copy(this.targetColors[k]));
    this.env = Object.assign({}, this.target);
    this.syncEnv();
    this.syncColors();
  };

  RH.Meadow.prototype.syncColors = function () {
    this.skyUniforms.topColor.value.copy(this.colors.skyTop);
    this.skyUniforms.midColor.value.copy(this.colors.skyMid);
    this.skyUniforms.bottomColor.value.copy(this.colors.skyBottom);
    this.sunSprite.material.color.copy(this.colors.sun);
    this.sunHalo.material.color.copy(this.colors.sun);
    this.hemi.color.copy(this.colors.hemiSky);
    this.hemi.groundColor.copy(this.colors.hemiGround);
    this.sun.color.copy(this.colors.sun);
    this.scene.fog.color.copy(this.colors.fog);
  };

  RH.Meadow.prototype.syncEnv = function () {
    const e = this.env;
    /* a rainy day asks for a softer light, so the garden feels the weather too */
    const wet = 1 - 0.24 * (this.rainAmt || 0);
    this.hemi.intensity = e.hemiInt * wet;
    this.sun.intensity = e.sunInt * wet;
    this.sun.position.set(e.sunPos[0], e.sunPos[1], e.sunPos[2]);
    this.sunSprite.position.set(e.sunPos[0], e.sunPos[1], e.sunPos[2]);
    this.sunHalo.position.copy(this.sunSprite.position);
    this.sunSprite.scale.setScalar(e.sunScale);
    this.sunHalo.scale.setScalar(e.sunScale * 1.45);
    this.scene.fog.near = e.fogNear;
    this.scene.fog.far = e.fogFar;
    this.stars.material.opacity = e.stars;
    this.fireflies.material.opacity = e.fireflies * 0.95;
    this.rainbowMats.forEach((m, i) => { m.opacity = e.rainbow * (0.8 - i * 0.04); });
    if (this.cloudSprites) this.cloudSprites.forEach(s => { s.material.opacity = e.cloud; });
    /* the little lanterns wake up as the light goes down */
    if (this.lanternLamps) {
      const dusk = this.timeName === 'night' ? 1 : this.timeName === 'sunset' ? 0.5 : 0.08;
      this.lanternLamps.forEach(m => {
        m.emissiveIntensity = 0.20 + dusk * 1.45;
        if (m.userData && m.userData.halo) m.userData.halo.material.opacity = 0.10 + dusk * 0.55;
      });
    }
    this.petals.forEach(s => { s.material.opacity = e.petals * 0.6 * (1 - (this.snowAmt || 0)) * (1 - (this.rainAmt || 0)); });
    if (this.sunSprite.material.opacity !== undefined) {
      this.sunSprite.material.opacity = this.timeName === 'night' ? 0.9 : 0.95;
      this.sunHalo.material.opacity = this.timeName === 'night' ? 0.12 : 0.16;
    }
  };

  RH.Meadow.prototype.update = function (dt, t, camera) {
    // smooth env transitions
    const k = 1 - Math.exp(-1.6 * dt);
    const e = this.env, tg = this.target;
    ['sunInt', 'hemiInt', 'cloud', 'stars', 'fireflies', 'rainbow', 'petals', 'fogNear', 'fogFar', 'exposure', 'sunScale'].forEach(key => {
      e[key] = lerp(e[key], tg[key], k);
    });
    e.sunPos[0] = lerp(e.sunPos[0], tg.sunPos[0], k);
    e.sunPos[1] = lerp(e.sunPos[1], tg.sunPos[1], k);
    e.sunPos[2] = lerp(e.sunPos[2], tg.sunPos[2], k);
    Object.keys(this.colors).forEach(key => {
      this.colors[key].lerp(this.targetColors[key], k);
    });
    /* v8 — the weather settles in before the light is synced, so rain can dim it */
    const wk = this.weatherKind;
    const wk2 = 1 - Math.exp(-3.0 * dt);
    this.rainAmt = this.rainAmt + ((wk === 'rain' ? 1 : 0) - this.rainAmt) * wk2;
    this.snowAmt = this.snowAmt + ((wk === 'snow' ? 1 : 0) - this.snowAmt) * wk2;
    this.blossomAmt = this.blossomAmt + ((wk === 'blossom' ? 1 : 0) - this.blossomAmt) * wk2;
    this.syncColors();
    this.syncEnv();

    this.grassTime.value = t;

    // clouds drift
    this.clouds.forEach(c => {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 170) c.position.x = -170;
    });

    // rainbow shimmer
    this.rainbowMats.forEach((m, i) => {
      m.opacity += Math.sin(t * 0.6 + i * 0.5) * 0.004;
    });

    // fireflies
    if (this.env.fireflies > 0.02) {
      const arr = this.fireflies.geometry.attributes.position.array;
      for (let i = 0; i < this.ffBase.length; i++) {
        const b = this.ffBase[i];
        arr[i * 3] = b.x + Math.sin(t * b.sp + b.ph) * 1.1;
        arr[i * 3 + 1] = b.y + Math.sin(t * b.sp * 0.8 + b.ph * 1.7) * 0.5;
        arr[i * 3 + 2] = b.z + Math.cos(t * b.sp * 0.7 + b.ph) * 1.1;
      }
      this.fireflies.geometry.attributes.position.needsUpdate = true;
    }

    // petals drift
    this.petals.forEach(s => {
      const d = s.userData;
      s.position.x = d.base.x + Math.sin(t * 0.25 * d.sp + d.ph) * d.amp;
      s.position.y = d.base.y + Math.sin(t * 0.4 * d.sp + d.ph * 2) * 0.8;
      s.position.z = d.base.z + Math.cos(t * 0.2 * d.sp + d.ph) * d.amp;
    });

    /* ---------- v4 — weather ---------- */
    this.snow.material.opacity = this.snowAmt * 1.0;
    this.snow.visible = this.snowAmt > 0.01;
    if (this.snow.visible && camera) {
      this.snow.position.set(camera.position.x, 0, camera.position.z);
      const arr = this.snow.geometry.attributes.position.array;
      for (let i = 0; i < this.snowBase.length; i++) {
        const b = this.snowBase[i];
        b.y -= b.sp * dt;
        if (b.y < -0.2) { b.y = 16.5; b.x = (U.rand(i * 7.3 + t * 0.01) - 0.5) * 56; }
        arr[i * 3] = b.x + Math.sin(t * 0.55 + b.ph) * 0.7;
        arr[i * 3 + 1] = b.y;
        arr[i * 3 + 2] = b.z + Math.cos(t * 0.45 + b.ph * 1.3) * 0.7;
      }
      this.snow.geometry.attributes.position.needsUpdate = true;
    }
    this.blossomGroup.visible = this.blossomAmt > 0.01;
    if (this.blossomGroup.visible && camera) {
      this.blossomGroup.position.set(camera.position.x, 0, camera.position.z);
      this.blossoms.forEach(s => {
        const d = s.userData;
        s.material.opacity = this.blossomAmt * 0.92;
        d.y0 -= d.sp * 0.62 * dt;
        if (d.y0 < 0.1) d.y0 = d.top;
        s.position.x += Math.sin(t * 0.7 + d.ph) * d.amp * dt;
        s.position.z += Math.cos(t * 0.55 + d.ph) * d.amp * dt;
        s.position.y = d.y0 + Math.sin(t * 0.9 + d.ph) * 0.5;
        s.material.rotation += d.spin * dt;
      });
    }

    // door glow pulse
    if (this.doorGlow) {
      this.doorGlow.material.opacity = 0.42 + Math.sin(t * 1.6) * 0.1;
    }

    /* ---------- v8 — rain, and a night we shine together ---------- */
    this.rain.material.opacity = this.rainAmt * 0.62;
    this.rain.visible = this.rainAmt > 0.01;
    if (this.rain.visible && camera) {
      this.rain.position.set(camera.position.x, 0, camera.position.z);
      const arr = this.rain.geometry.attributes.position.array;
      for (let i = 0; i < this.rainBase.length; i++) {
        const b = this.rainBase[i];
        b.y -= b.sp * dt;
        if (b.y < -0.4) {
          b.y = 19 + U.rand(i * 5.1 + t * 0.02) * 2;
          b.x = (U.rand(i * 9.7 + t * 0.013) - 0.5) * 54;
          b.z = (U.rand(i * 3.3 + t * 0.017) - 0.5) * 54;
        }
        arr[i * 6] = b.x; arr[i * 6 + 1] = b.y; arr[i * 6 + 2] = b.z;
        arr[i * 6 + 3] = b.x + 0.14; arr[i * 6 + 4] = b.y - b.len; arr[i * 6 + 5] = b.z + 0.07;
      }
      this.rain.geometry.attributes.position.needsUpdate = true;
    }

    const fk = 1 - Math.exp(-2.0 * dt);
    this.festiveAmt += ((this.festiveOn ? 1 : 0) - this.festiveAmt) * fk;
    const fa = this.festiveAmt;
    this.festiveGroup.visible = fa > 0.01;
    if (this.festiveGroup.visible) {
      if (this.festivePoints) this.festivePoints.material.opacity = fa * 0.95;
      if (this.festiveHalo) this.festiveHalo.material.opacity = fa * 0.34;
      if (this.festivePh && this.festivePoints) {
        const col = this.festivePoints.geometry.attributes.color;
        for (let i = 0; i < this.festivePh.length; i++) {
          const tw = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.8 + this.festivePh[i]));
          col.array[i * 3] = tw;
          col.array[i * 3 + 1] = tw * 0.93;
          col.array[i * 3 + 2] = tw * 0.8;
        }
        col.needsUpdate = true;
      }
      if (this.festiveStar) this.festiveStar.material.opacity = fa * (0.72 + 0.28 * Math.sin(t * 1.1));
      this.festiveSky.material.opacity = fa * 0.8;
      this.festiveSky.rotation.y = t * 0.006;
    }
    if (this.festiveTree) {
      const s = 1 + Math.sin(t * 0.8) * 0.01 * fa;
      this.festiveTree.scale.setScalar(s);
    }

    // dogs
    for (let i = 0; i < this.agents.length; i++) {
      this.agents[i].update(dt, t, { camera, guardian: this.guardian });
    }
    // the hill friends, left to their own quiet rhythm
    for (let i = 0; i < this.ambient.length; i++) {
      this.ambient[i].update(dt, t, { camera, guardian: null });
    }
    // the guardian walks beside the chosen companion, and hearts rise from a stroke
    if (this.fx) this.fx.update(dt, t);
    if (this.guardian) {
      this.guardian.setFollow(!!this.guardianFollow);
      this.guardian.update(dt, t, camera, this.agents);
    }
    // zone life: the rolling ball, butterflies, bubbles, blooming trees
    if (this.zones) this.zones.update(dt, t, camera);
  };

  /* v4 — the hill's weather: 'calm' | 'snow' | 'blossom' · v8 adds 'rain' */
  RH.Meadow.prototype.setWeather = function (kind, instant) {
    this.weatherKind = (kind === 'snow' || kind === 'blossom' || kind === 'rain') ? kind : 'calm';
    if (instant) {
      this.snowAmt = this.weatherKind === 'snow' ? 1 : 0;
      this.blossomAmt = this.weatherKind === 'blossom' ? 1 : 0;
      this.rainAmt = this.weatherKind === 'rain' ? 1 : 0;
      if (this.snow) { this.snow.material.opacity = this.snowAmt; this.snow.visible = this.snowAmt > 0.01; }
      if (this.blossoms) this.blossoms.forEach(s => { s.material.opacity = this.blossomAmt * 0.92; });
      if (this.blossomGroup) this.blossomGroup.visible = this.blossomAmt > 0.01;
      if (this.rain) { this.rain.material.opacity = this.rainAmt * 0.62; this.rain.visible = this.rainAmt > 0.01; }
    }
  };

  /* v8 — 함께 빛나는 밤: the season's lights, and the candles gathered above */
  RH.Meadow.prototype.setFestive = function (on, gathered, instant) {
    this.festiveOn = !!on;
    if (typeof gathered === 'number' && Number.isFinite(gathered)) {
      this.festiveGathered = Math.max(0, Math.round(gathered));
      const n = Math.max(1, Math.min(320, this.festiveGathered));
      if (this.festiveSky) this.festiveSky.geometry.setDrawRange(0, n);
    }
    if (instant) {
      this.festiveAmt = this.festiveOn ? 1 : 0;
      this.festiveGroup.visible = this.festiveAmt > 0.01;
      if (this.festiveSky) this.festiveSky.material.opacity = this.festiveAmt * 0.8;
      if (this.festivePoints) this.festivePoints.material.opacity = this.festiveAmt * 0.95;
      if (this.festiveHalo) this.festiveHalo.material.opacity = this.festiveAmt * 0.34;
      if (this.festiveStar) this.festiveStar.material.opacity = this.festiveAmt * 0.8;
    }
  };

  RH.Meadow.prototype.weatherInfo = function () {
    return {
      kind: this.weatherKind,
      snow: +this.snowAmt.toFixed(3),
      blossom: +this.blossomAmt.toFixed(3),
      rain: +(this.rainAmt || 0).toFixed(3),
      snowVisible: !!(this.snow && this.snow.visible),
      blossomVisible: !!(this.blossomGroup && this.blossomGroup.visible),
      rainVisible: !!(this.rain && this.rain.visible),
      rainDrops: this.rainBase ? this.rainBase.length : 0,
      snowFlakes: this.snowBase ? this.snowBase.length : 0,
      blossomPetals: this.blossoms ? this.blossoms.length : 0,
      festive: !!this.festiveOn,
      festiveAmt: +(this.festiveAmt || 0).toFixed(3),
      festiveBulbs: this.festivePh ? this.festivePh.length : 0,
      festiveGathered: this.festiveGathered || 0,
      festiveSkyDrawn: this.festiveSky ? this.festiveSky.geometry.drawRange.count : 0
    };
  };

  RH.Meadow.prototype.nearestDoor = function (camPos) {
    const p = new THREE.Vector3(U.SANCTUARY.x, U.SANCTUARY.y, U.SANCTUARY.z + 3.8);
    return camPos.distanceTo(p);
  };

  /* how close the visitor is to the warm garden's door */
  RH.Meadow.prototype.nearestShare = function (camPos) {
    if (!this.shareDoor) return 1e9;
    return camPos.distanceTo(this.shareDoor);
  };

  RH.Meadow.prototype.addDog = function (dog) {
    const sp = dog.species || 'dog';
    const built = RH.buildPet({
      species: sp, breed: dog.breed, fur: dog.fur, shade: dog.shade,
      seed: dog.seed || 1, collar: dog.collar
    });
    RH.attachOutfit(built, dog.outfit || 'none');
    const zoneKey = RH.speciesOf(sp).zone;
    const agent = new RH.PetAgent(dog, built, Object.assign({}, this.world, { zoneKey }));
    agent.zone = U.ZONES[zoneKey];
    // name plate
    const labelTex = U.textSprite(dog.name, { size: 62 });
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTex, transparent: true, depthWrite: false, opacity: 0, fog: false
    }));
    label.scale.set(1.05, 0.33, 1);
    label.userData.dogId = dog.id;
    agent.group.add(label);
    agent.setLabel(label);
    this.agents.push(agent);
    this.dogs.push(dog);
    this.world.agents = this.agents;
    return agent;
  };

  RH.Meadow.prototype.attachBadge = function (agent, img, dog) {
    const canvas = U.badgeCanvas(img, dog.name, { ring: '#E8C9A0' });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, transparent: true, depthWrite: false, opacity: 0, fog: false
    }));
    sprite.scale.set(0.78, 0.78, 1);
    sprite.userData.dogId = dog.id;
    agent.group.add(sprite);
    agent.setBadge(sprite);
    if (agent.nameLabel) agent.nameLabel.visible = false;
    return sprite;
  };

  RH.Meadow.prototype.setSignLanguage = function (lang) {
    const text = lang === 'ko' ? '추모당' : 'Sanctuary';
    if (this.signCanvasLabel !== text) {
      this.signCanvasLabel = text;
      const t = U.textSprite(text, { size: 58 });
      this.signSprite.material.map.dispose();
      this.signSprite.material.map = t;
      this.signSprite.material.needsUpdate = true;
    }
    this.setShareSign(lang);
  };

  /* 온기 정원 · Warm Garden — the same sign, two languages */
  RH.Meadow.prototype.setShareSign = function (lang) {
    const text = lang === 'en' ? 'Warm Garden' : '온기 정원';
    if (this.shareSignLabel === text || !this.shareSign) return;
    this.shareSignLabel = text;
    const t = U.textSprite(text, { size: 58 });
    this.shareSign.material.map.dispose();
    this.shareSign.material.map = t;
    this.shareSign.material.needsUpdate = true;
  };

  RH.Meadow.prototype.timePresets = TIME_PRESETS;
})();
