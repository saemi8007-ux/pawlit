/* ============================================================
   Pawlit — the three outdoor zones
     · Sunny Hill   (dogs)   agility tunnel, ball, picnic, bubbles
     · Sunlit Garden (cats)  cat tower, cushion, catnip, fence
     · Clover Wood  (small)  clover field, treehouse, mushrooms
   plus memory trees, wildflowers that bloom with pawprints,
   butterflies, and the bench that opens the rest corner
   ============================================================ */
(function () {
  const THREE = window.THREE;
  const RH = window.RH;
  const U = RH.U;
  const clamp = U.clamp;

  const MAT = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(c), roughness: 0.9, metalness: 0 }, o || {}));

  /* merge a list of {geo, color} into one vertex-coloured geometry */
  function mergeColored(list) {
    const parts = list.map(({ geo, color, matrix }) => {
      let g = geo.index ? geo.toNonIndexed() : geo;
      if (matrix) g.applyMatrix4(matrix);
      const n = g.attributes.position.count;
      const col = new THREE.Color(color);
      const arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      return g;
    });
    let total = 0;
    parts.forEach(p => { total += p.attributes.position.count; });
    const pos = new Float32Array(total * 3);
    const nor = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);
    let o = 0;
    parts.forEach(p => {
      pos.set(p.attributes.position.array, o * 3);
      nor.set(p.attributes.normal.array, o * 3);
      col.set(p.attributes.color.array, o * 3);
      o += p.attributes.position.count;
      p.dispose();
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.computeBoundingSphere();
    return out;
  }

  const M4 = (x, y, z, ry, s) => new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry || 0, 0)),
    new THREE.Vector3(s || 1, s || 1, s || 1)
  );

  /* ---------------- shared little builders ---------------- */

  function makeButterfly(color) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.85, side: THREE.DoubleSide, emissive: new THREE.Color(color), emissiveIntensity: 0.06 });
    const wingGeo = new THREE.CircleGeometry(0.12, 10);
    const wings = [];
    [-1, 1].forEach(sx => {
      const pivot = new THREE.Group();
      const upper = new THREE.Mesh(wingGeo, mat);
      upper.scale.set(1, 1.35, 1);
      upper.position.set(sx * 0.11, 0.03, 0);
      upper.rotation.y = sx * 0.3;
      const lower = new THREE.Mesh(wingGeo, mat);
      lower.scale.set(0.78, 0.9, 1);
      lower.position.set(sx * 0.085, -0.08, 0);
      lower.rotation.y = sx * 0.3;
      pivot.add(upper); pivot.add(lower);
      g.add(pivot);
      wings.push(pivot);
    });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.010, 0.08, 4, 6), MAT('#4A3A2E'));
    body.rotation.x = Math.PI / 2;
    g.add(body);
    g.scale.setScalar(0.42);
    g.userData.wings = wings;
    return g;
  }

  function makeBubble() {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), new THREE.MeshBasicMaterial({
      color: 0xFFFFFF, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide
    }));
    g.add(shell);
    const hi = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.glowTex(), color: 0xFFFFFF, transparent: true, opacity: 0.5,
      depthWrite: false, blending: THREE.AdditiveBlending
    }));
    hi.scale.set(0.7, 0.7, 1);
    hi.position.set(-0.22, 0.22, 0.3);
    g.add(hi);
    return g;
  }

  function makeBall() {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18), MAT('#F6F1E2', { roughness: 0.55 }));
    b.castShadow = true;
    g.add(b);
    [-1, 1].forEach(k => {
      const seam = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.012, 6, 30, Math.PI), MAT('#D9705F', { roughness: 0.6 }));
      seam.rotation.y = Math.PI / 2;
      seam.rotation.z = k > 0 ? 0 : Math.PI;
      g.add(seam);
    });
    g.userData.ball = b;
    return g;
  }

  function makeBench() {
    const g = new THREE.Group();
    const wood = MAT('#C08A58', { roughness: 0.85 });
    const woodD = MAT('#A9713F', { roughness: 0.9 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.66), wood);
    seat.position.y = 0.46; seat.castShadow = true;
    g.add(seat);
    for (let i = 0; i < 3; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.10, 0.12), wood);
      slat.position.set(0, 0.66 + i * 0.17, -0.30);
      slat.rotation.x = -0.12;
      g.add(slat);
    }
    [-0.92, 0.92].forEach(x => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.56), woodD);
      leg.position.set(x, 0.23, 0);
      g.add(leg);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.09), woodD);
      post.position.set(x, 0.72, -0.32);
      post.rotation.x = -0.12;
      g.add(post);
    });
    // soft cushion
    const cush = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.10, 0.52), MAT('#F3E3CF', { roughness: 1 }));
    cush.position.set(0, 0.57, 0.02);
    g.add(cush);
    g.userData.bench = true;
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }

  function makeTunnel() {
    const g = new THREE.Group();
    /* a pet-sized tunnel in soft sages and cream — it used to be a giant
       yellow-and-blue barrel that pulled the eye away from the companions */
    const cols = ['#CBD9B5', '#F1E3CB', '#C2D3AC', '#F1E3CB', '#CBD9B5'];
    const seg = 0.50;
    cols.forEach((c, i) => {
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.62, seg + 0.01, 22, 1, true),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.8, side: THREE.DoubleSide })
      );
      tube.rotation.z = Math.PI / 2;
      tube.position.x = (i - (cols.length - 1) / 2) * seg;
      tube.position.y = 0.64;
      g.add(tube);
    });
    // end rims
    [-1, 1].forEach(sx => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.045, 8, 30), MAT('#E8E0CE', { roughness: 0.8 }));
      rim.rotation.y = Math.PI / 2;
      rim.position.set(sx * (cols.length * seg) / 2, 0.64, 0);
      g.add(rim);
    });
    g.rotation.y = 0.42;
    return g;
  }

  function makePicnic() {
    const g = new THREE.Group();
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.3), new THREE.MeshStandardMaterial({
      map: U.checkerTex('#F6DCD2', '#FFF7EC', 9), roughness: 0.95
    }));
    cloth.rotation.x = -Math.PI / 2;
    cloth.position.y = 0.02;
    cloth.receiveShadow = true;
    g.add(cloth);
    // basket
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.26, 0.30, 16), MAT('#C99A62', { roughness: 0.95 }));
    basket.position.set(0.62, 0.16, -0.35);
    basket.castShadow = true;
    g.add(basket);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 6, 20, Math.PI), MAT('#B0824C', { roughness: 0.95 }));
    handle.position.set(0.62, 0.30, -0.35);
    handle.rotation.y = Math.PI / 2;
    g.add(handle);
    // a little bowl and a book
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.07, 16), MAT('#F3E7D8', { roughness: 0.5 }));
    bowl.position.set(-0.45, 0.05, 0.28);
    g.add(bowl);
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.035, 0.22), MAT('#D9A9A0', { roughness: 0.8 }));
    book.position.set(-0.25, 0.035, -0.42);
    book.rotation.y = 0.4;
    g.add(book);
    return g;
  }

  function makeCatTower() {
    const g = new THREE.Group();
    const wood = MAT('#C9A074', { roughness: 0.85 });
    const carpet = MAT('#E7D6C0', { roughness: 1 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 1.3), carpet);
    base.position.y = 0.08; base.castShadow = true; base.receiveShadow = true;
    g.add(base);
    const posts = [
      [-0.55, 0.95, -0.4], [0.55, 0.95, -0.4], [0.0, 1.55, 0.35]
    ];
    posts.forEach(p => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, p[1], 12), wood);
      post.position.set(p[0], p[1] / 2 + 0.16, p[2]);
      post.castShadow = true;
      g.add(post);
    });
    const plat1 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.13, 22), carpet);
    plat1.position.set(-0.42, 1.14, -0.05);
    plat1.castShadow = true;
    g.add(plat1);
    const plat2 = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.13, 22), carpet);
    plat2.position.set(0.5, 1.62, 0.2);
    g.add(plat2);
    // little house on top
    const house = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.60, 0.68), MAT('#EAD3B8', { roughness: 0.95 }));
    house.position.set(-0.05, 2.18, 0.05);
    house.castShadow = true;
    g.add(house);
    const door = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), new THREE.MeshBasicMaterial({ color: 0x6B4E34 }));
    door.position.set(-0.05, 2.14, 0.395);
    g.add(door);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.36, 4), MAT('#DDA8A0', { roughness: 0.8 }));
    roof.position.set(-0.05, 2.66, 0.05);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
    // dangling toy from the top platform
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 5), MAT('#E4D6C2'));
    string.position.set(0.62, 1.90, 0.34);
    g.add(string);
    const toy = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), MAT('#E9B06A', { roughness: 0.9 }));
    toy.position.set(0.62, 1.63, 0.34);
    toy.castShadow = true;
    g.add(toy);
    g.userData.toy = toy;
    g.userData.toyBase = toy.position.clone();
    return g;
  }

  function makeCushion() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.15, 26), MAT('#EBC9C6', { roughness: 1 }));
    base.position.y = 0.075;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.060, 10, 28), MAT('#F3DAD6', { roughness: 1 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.145;
    g.add(rim);
    // a soft dent, as if a cat just left
    const dent = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), MAT('#E4BDB9', { roughness: 1 }));
    dent.scale.set(1, 0.18, 1);
    dent.position.y = 0.148;
    g.add(dent);
    return g;
  }

  function makeFence(len, color) {
    const g = new THREE.Group();
    const mat = MAT(color || '#F4E7D2', { roughness: 0.95 });
    const n = Math.max(2, Math.round(len / 0.55));
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (i / (n - 1)) * len;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.09), mat);
      p.position.set(x, 0.31, 0);
      p.castShadow = true;
      g.add(p);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.10, 4), mat);
      cap.position.set(x, 0.66, 0);
      cap.rotation.y = Math.PI / 4;
      g.add(cap);
    }
    [0.28, 0.50].forEach(y => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.05), mat);
      rail.position.set(0, y, 0);
      g.add(rail);
    });
    return g;
  }

  function makeSunflower(h) {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, h, 7), MAT('#7FA85F'));
    stem.position.y = h / 2;
    g.add(stem);
    const head = new THREE.Group();
    head.position.set(0, h, 0);
    const disc = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), MAT('#7A5327', { roughness: 0.95 }));
    disc.scale.set(1, 0.32, 1);
    head.add(disc);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), MAT('#F5C445', { roughness: 0.85 }));
      petal.scale.set(1, 0.3, 1.7);
      petal.position.set(Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17);
      petal.rotation.y = -a;
      head.add(petal);
    }
    head.rotation.x = 0.5;
    head.rotation.y = 0.4;
    g.add(head);
    return g;
  }

  function makeTreehouse() {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.58, 4.3, 12), MAT('#A87A50', { roughness: 0.95 }));
    trunk.position.y = 2.15;
    trunk.castShadow = true;
    g.add(trunk);
    // branches as a canopy
    const leafCols = ['#8FBF74', '#A6CF87', '#7DAE68'];
    for (let i = 0; i < 6; i++) {
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95 + (i % 3) * 0.20, 1), MAT(leafCols[i % 3], { roughness: 0.95, flatShading: true }));
      const a = (i / 6) * Math.PI * 2;
      c.position.set(Math.cos(a) * 1.15, 4.05 + Math.sin(i) * 0.30, Math.sin(a) * 1.15);
      c.castShadow = true;
      g.add(c);
    }
    // platform
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.16, 18), MAT('#C79A67', { roughness: 0.9 }));
    plat.position.y = 2.05;
    plat.castShadow = true;
    g.add(plat);
    // little house
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 1.0), MAT('#F2DFC4', { roughness: 0.95 }));
    wall.position.set(-0.35, 2.62, -0.1);
    wall.castShadow = true;
    g.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.02, 0.62, 4), MAT('#8FB3C9', { roughness: 0.8 }));
    roof.position.set(-0.35, 3.38, -0.1);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
    const door = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), new THREE.MeshBasicMaterial({ color: 0x7A5836 }));
    door.position.set(-0.35, 2.52, 0.41);
    g.add(door);
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), new THREE.MeshBasicMaterial({ color: 0xFFE8B8 }));
    win.position.set(0.12, 2.72, 0.41);
    g.add(win);
    // railing
    for (let i = 0; i < 7; i++) {
      const a = -0.4 + (i / 6) * 2.6;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.4, 0.07), MAT('#C08A58', { roughness: 0.9 }));
      post.position.set(Math.cos(a) * 1.36, 2.33, Math.sin(a) * 1.36);
      g.add(post);
    }
    const rail = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.035, 6, 24, 2.6), MAT('#C08A58', { roughness: 0.9 }));
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = -0.4;
    rail.position.y = 2.52;
    g.add(rail);
    // ladder
    [-0.18, 0.18].forEach(x => {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.1, 0.05), MAT('#B98454', { roughness: 0.95 }));
      r.position.set(x, 1.05, 1.3);
      g.add(r);
    });
    for (let i = 0; i < 6; i++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.05), MAT('#B98454', { roughness: 0.95 }));
      rung.position.set(0, 0.3 + i * 0.33, 1.3);
      g.add(rung);
    }
    // lantern on the platform
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshStandardMaterial({
      color: 0xFFF3D0, emissive: 0xFFC978, emissiveIntensity: 1.5, roughness: 0.6
    }));
    lamp.position.set(0.95, 2.32, 0.8);
    g.add(lamp);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: U.glowTex(), color: 0xFFD08A, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    halo.scale.set(1.5, 1.5, 1);
    halo.position.copy(lamp.position);
    g.add(halo);
    return g;
  }

  function makeMushroom(s) {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.09 * s, 0.22 * s, 8), MAT('#F6EFE0'));
    stem.position.y = 0.11 * s;
    g.add(stem);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18 * s, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), MAT('#D9705F', { roughness: 0.8 }));
    cap.position.y = 0.22 * s;
    cap.scale.y = 0.8;
    g.add(cap);
    [[0.06, 0.03], [-0.07, 0.02], [0.0, -0.06]].forEach(p => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.022 * s, 6, 5), MAT('#FFF6E8'));
      d.position.set(p[0] * s, (0.30 + p[1]) * s, 0.06 * s);
      g.add(d);
    });
    return g;
  }

  function makeSign(labelCanvas) {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.5, 8), MAT('#B08050', { roughness: 0.9 }));
    post.position.y = 0.75;
    post.castShadow = true;
    g.add(post);
    const tex = new THREE.CanvasTexture(labelCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.56, 0.07), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    board.position.set(0, 1.45, 0.02);
    board.castShadow = true;
    g.add(board);
    return { group: g, board, tex };
  }

  /* ============================================================ */

  RH.buildZones = function (meadow) {
    const scene = meadow.scene;
    const Z = U.ZONES;
    const api = {
      zoneGroups: {}, butterflies: [], bubbles: [], balls: [], trees: {}, treeList: [], signMats: [],
      flowerGroups: {}, memoryTrees: []
    };

    const zoneGroup = (k) => {
      const g = new THREE.Group();
      g.name = 'zone-' + k;
      scene.add(g);
      api.zoneGroups[k] = g;
      return g;
    };
    const G = { dog: zoneGroup('dog'), cat: zoneGroup('cat'), small: zoneGroup('small') };

    const place = (obj, k, x, z, yOff, ry) => {
      obj.position.set(x, U.terrainH(x, z) + (yOff || 0), z);
      if (ry != null) obj.rotation.y = ry;
      G[k].add(obj);
      return obj;
    };

    /* ---------------- dog hill ---------------- */
    place(makeTunnel(), 'dog', 7.0, -10.4, 0, 0);
    const ball = makeBall();
    api.balls.push(place(ball, 'dog', 2.0, -12.6, 0.38));
    place(makePicnic(), 'dog', -6.4, -5.2, 0, 0.25);
    const bench = makeBench();
    bench.userData.bench = true;
    bench.scale.setScalar(0.9);
    api.bench = place(bench, 'dog', -5.2, -0.4, 0, 0.5);

    // butterflies + bubbles on the hill
    const bcols = ['#E79AAE', '#E9B96A', '#8FBBD8', '#C4A6DC', '#E49C7E'];
    const brnd = U.rng(1234);
    for (let i = 0; i < 7; i++) {
      const b = makeButterfly(bcols[i % bcols.length]);
      G.dog.add(b);
      api.butterflies.push({
        obj: b, zone: Z.dog, cx: brnd() * 12 - 6, cz: -8 + brnd() * 12 - 6,
        r: 1.4 + brnd() * 3.4, h: 1.0 + brnd() * 1.6, sp: 0.25 + brnd() * 0.4, ph: brnd() * 6.28
      });
    }
    for (let i = 0; i < 14; i++) {
      const b = makeBubble();
      const s = 0.10 + brnd() * 0.20;
      b.scale.setScalar(s);
      G.dog.add(b);
      api.bubbles.push({ obj: b, x: brnd() * 16 - 8, z: -8 + brnd() * 14 - 7, y: 0.2 + brnd() * 2.4, sp: 0.18 + brnd() * 0.28, ph: brnd() * 6.28 });
    }

    /* ---------------- cat garden ---------------- */
    place(makeCatTower(), 'cat', -38.2, 20.8, 0, 0.35);
    place(makeCushion(), 'cat', -31.4, 20.6, 0, 0.2);
    api.catTower = G.cat.children[0];
    // fence arc on the garden's far side
    [[-42.0, 11.8, 0.5], [-37.0, 10.6, 0.2], [-27.0, 17.6, -0.6]].forEach(p => {
      const f = makeFence(3.0, '#F7EBD7');
      place(f, 'cat', p[0], p[1], 0, p[2]);
    });
    // sunflowers
    [[-40.6, 24.4, 1.5], [-40.9, 25.6, 1.7], [-26.8, 20.2, 1.35]].forEach(p => {
      place(makeSunflower(p[2]), 'cat', p[0], p[1], 0, 0);
    });
    // catnip (foxtail) clusters — instanced
    {
      const tuft = mergeColored([
        { geo: new THREE.CylinderGeometry(0.010, 0.013, 0.40, 5), color: '#8FB46A', matrix: M4(0, 0.20, 0) },
        { geo: new THREE.SphereGeometry(0.030, 7, 5), color: '#CDBF96', matrix: M4(0, 0.42, 0, 0, 1).multiply(new THREE.Matrix4().makeScale(1, 2.0, 1)) },
        { geo: new THREE.CylinderGeometry(0.008, 0.011, 0.30, 5), color: '#7FA85C', matrix: M4(0.075, 0.15, 0.04, 0.6) },
        { geo: new THREE.SphereGeometry(0.026, 7, 5), color: '#C7B98F', matrix: M4(0.075, 0.32, 0.04, 0, 1).multiply(new THREE.Matrix4().makeScale(1, 1.9, 1)) }
      ]);
      const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
      const N = 120;
      const inst = new THREE.InstancedMesh(tuft, mat, N);
      const irnd = U.rng(909);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < N; i++) {
        const a = irnd() * Math.PI * 2;
        const r = 2.2 + Math.sqrt(irnd()) * 11.5;
        const x = Z.cat.x + Math.cos(a) * r * 0.95;
        const z = Z.cat.z + Math.sin(a) * r * 0.85;
        dummy.position.set(x, U.terrainH(x, z), z);
        dummy.rotation.set(0, irnd() * 6.28, 0);
        dummy.scale.setScalar(0.85 + irnd() * 0.5);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      inst.frustumCulled = false;
      G.cat.add(inst);
      api.catnip = inst;
    }
    // a second wave of butterflies in the garden
    for (let i = 0; i < 5; i++) {
      const b = makeButterfly(bcols[(i + 2) % bcols.length]);
      G.cat.add(b);
      api.butterflies.push({
        obj: b, zone: Z.cat, cx: Z.cat.x + (brnd() - 0.5) * 10, cz: Z.cat.z + (brnd() - 0.5) * 8,
        r: 1.2 + brnd() * 2.6, h: 0.9 + brnd() * 1.4, sp: 0.3 + brnd() * 0.35, ph: brnd() * 6.28
      });
    }

    /* ---------------- clover wood ---------------- */
    place(makeTreehouse(), 'small', 39.0, 22.2, 0, -0.4);
    // four-leaf clover field — instanced
    {
      const leaves = [];
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        leaves.push({
          geo: new THREE.SphereGeometry(0.050, 7, 5), color: i % 2 ? '#7FBF63' : '#93CC74',
          matrix: M4(Math.cos(a) * 0.050, 0.135, Math.sin(a) * 0.050, -a, 1)
            .multiply(new THREE.Matrix4().makeRotationZ(0.32))
            .multiply(new THREE.Matrix4().makeScale(1.0, 0.18, 1.45))
        });
      }
      leaves.push({ geo: new THREE.CylinderGeometry(0.007, 0.010, 0.14, 4), color: '#6EA457', matrix: M4(0, 0.065, 0) });
      const clover = mergeColored(leaves);
      const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
      const N = 210;
      const inst = new THREE.InstancedMesh(clover, mat, N);
      const crnd = U.rng(1717);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < N; i++) {
        const a = crnd() * Math.PI * 2;
        const r = 1.6 + Math.sqrt(crnd()) * 12.0;
        const x = Z.small.x + Math.cos(a) * r * 0.96;
        const z = Z.small.z + Math.sin(a) * r * 0.9;
        dummy.position.set(x, U.terrainH(x, z), z);
        dummy.rotation.set(0, crnd() * 6.28, 0);
        dummy.scale.setScalar(0.8 + crnd() * 0.55);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      inst.frustumCulled = false;
      G.small.add(inst);
      api.clover = inst;
    }
    // mushrooms in the shade of the treehouse
    const mrnd = U.rng(555);
    for (let i = 0; i < 12; i++) {
      const a = mrnd() * Math.PI * 2;
      const r = 2.2 + mrnd() * 7.5;
      const x = Z.small.x + Math.cos(a) * r, z = Z.small.z + Math.sin(a) * r;
      place(makeMushroom(0.7 + mrnd() * 0.7), 'small', x, z, 0, mrnd() * 6.28);
    }
    // a low wooden stump seat
    {
      const stump = new THREE.Group();
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.42, 14), MAT('#B08050', { roughness: 0.95 }));
      s.position.y = 0.21;
      s.castShadow = true;
      stump.add(s);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.05, 14), MAT('#E0C39C', { roughness: 0.9 }));
      top.position.y = 0.43;
      stump.add(top);
      place(stump, 'small', 26.4, 24.6, 0, 0);
    }
    for (let i = 0; i < 6; i++) {
      const b = makeButterfly(bcols[(i + 3) % bcols.length]);
      G.small.add(b);
      api.butterflies.push({
        obj: b, zone: Z.small, cx: Z.small.x + (brnd() - 0.5) * 11, cz: Z.small.z + (brnd() - 0.5) * 9,
        r: 1.3 + brnd() * 2.8, h: 0.8 + brnd() * 1.5, sp: 0.28 + brnd() * 0.4, ph: brnd() * 6.28
      });
    }

    /* ---------------- signs ---------------- */
    const signSpots = {
      dog: [9.6, 1.6, -0.55],
      cat: [-25.2, 10.6, 0.9],
      small: [25.4, 10.8, -0.9]
    };
    api.signs = {};
    Object.keys(signSpots).forEach(k => {
      const p = signSpots[k];
      const canvas = U.plaqueCanvas(RH.I18N.ko['zone.' + k], '', { size: 44 });
      const s = makeSign(canvas);
      s.group.scale.setScalar(0.82);
      place(s.group, k, p[0], p[1], 0, p[2]);
      api.signs[k] = s;
    });

    /* ---------------- wildflowers that bloom with pawprints ---------------- */
    const wildflowerGeo = (() => {
      const petals = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        petals.push({
          geo: new THREE.SphereGeometry(0.035, 6, 5), color: '#FFFDF4',
          matrix: M4(Math.cos(a) * 0.032, 0.17, Math.sin(a) * 0.032, -a, 1).multiply(new THREE.Matrix4().makeScale(1, 0.45, 1.2))
        });
      }
      petals.push({ geo: new THREE.SphereGeometry(0.016, 6, 5), color: '#F6C95E', matrix: M4(0, 0.185, 0) });
      petals.push({ geo: new THREE.CylinderGeometry(0.005, 0.007, 0.17, 4), color: '#6C9A50', matrix: M4(0, 0.085, 0) });
      return mergeColored(petals);
    })();
    const flowerMats = ['#FFFDF4', '#FFE7F0', '#FFF0A8', '#E7D6FF', '#FFCBA4'];
    api.addWildflower = function (zoneKey, idx) {
      const k = Z[zoneKey] ? zoneKey : 'dog';
      if (!api.flowerGroups[k]) {
        const g = new THREE.Group();
        G[k].add(g);
        api.flowerGroups[k] = g;
      }
      const rnd = U.rng(4000 + (idx || 0) * 13 + k.length * 7);
      const a = rnd() * Math.PI * 2;
      const r = 2.0 + Math.sqrt(rnd()) * (Z[k].r * 0.62);
      const x = Z[k].x + Math.cos(a) * r, z = Z[k].z + Math.sin(a) * r;
      const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(flowerMats[idx % flowerMats.length]), roughness: 0.85 });
      const m = new THREE.Mesh(wildflowerGeo, mat);
      m.position.set(x, U.terrainH(x, z), z);
      m.rotation.y = rnd() * 6.28;
      m.scale.setScalar(0.9 + rnd() * 0.5);
      api.flowerGroups[k].add(m);
      // a tiny pop of growth
      m.scale.setScalar(0.01);
      m.userData.grow = 0;
      api.blooming = api.blooming || [];
      api.blooming.push(m);
      return m;
    };
    api.flowerCount = function () {
      return Object.keys(api.flowerGroups).reduce((n, k) => n + api.flowerGroups[k].children.length, 0);
    };

    /* a flower a friend opened by visiting — a little larger and warmer
       than a wildflower, so a guardian can find it in their garden */
    const inviteMats = ['#FFD3DF', '#FFE2B8', '#F7C2D2'];
    api.addInviteFlower = function (zoneKey, idx) {
      const k = Z[zoneKey] ? zoneKey : 'dog';
      if (!api.flowerGroups[k]) {
        const g = new THREE.Group();
        G[k].add(g);
        api.flowerGroups[k] = g;
      }
      const n = idx || 0;
      const rnd = U.rng(9100 + n * 19 + k.length * 5);
      const a = rnd() * Math.PI * 2;
      const r = 1.3 + Math.sqrt(rnd()) * (Z[k].r * 0.42);
      const x = Z[k].x + Math.cos(a) * r, z = Z[k].z + Math.sin(a) * r;
      /* a small cluster of three, so a friend’s visit reads as a planted
         little corner instead of a single speck of colour */
      const group = new THREE.Group();
      const spot = [[0, 0, 0, 1.0], [0.26, 0, 0.18, 0.82], [-0.22, 0, 0.26, 0.74]];
      spot.forEach((o, i) => {
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(inviteMats[(n + i) % inviteMats.length]),
          roughness: 0.62, emissive: new THREE.Color('#FFD9C4'), emissiveIntensity: 0.22
        });
        const f = new THREE.Mesh(wildflowerGeo, mat);
        const fx = x + o[0], fz = z + o[2];
        f.position.set(fx, U.terrainH(fx, fz), fz);
        f.rotation.y = rnd() * 6.28;
        f.scale.setScalar(o[3]);
        group.add(f);
      });
      group.userData.baseScale = 2.35 + rnd() * 0.5;
      group.scale.setScalar(0.01);
      group.userData.grow = 0;
      api.flowerGroups[k].add(group);
      api.inviteBlooming = api.inviteBlooming || [];
      api.inviteBlooming.push(group);
      return group;
    };

    /* ---------------- memory trees ---------------- */
    const slots = {
      dog: [[-9.4, -12.2], [-11.6, -2.4], [10.2, -3.0], [11.4, -13.6], [-7.0, -14.6], [13.0, -7.0]],
      cat: [[-38.6, 14.0], [-28.6, 22.0], [-40.4, 24.6], [-26.4, 16.6]],
      small: [[27.4, 21.4], [41.4, 15.4], [30.0, 12.2], [42.0, 24.0]]
    };
    const used = { dog: 0, cat: 0, small: 0 };

    function makeMemoryTree(pet) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.34, 2.7, 10), MAT('#A87A50', { roughness: 0.95 }));
      trunk.position.y = 1.35;
      trunk.castShadow = true;
      g.add(trunk);
      // two low branches
      [-1, 1].forEach(sx => {
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, 1.0, 7), MAT('#A87A50', { roughness: 0.95 }));
        br.position.set(sx * 0.34, 2.05, 0);
        br.rotation.z = sx * 0.9;
        g.add(br);
      });
      /* a flowering memory tree: mostly leaf with a few soft blossoms, so the
         hill stays green and each planted tree still reads as theirs */
      const blossomCols = ['#EFB4C6', '#F6CBD8', '#E7A6BA'];
      const leafCols = ['#5E9C46', '#6FAE52', '#4E8C3C'];
      const canopyG = new THREE.Group();
      canopyG.position.y = 2.80;
      g.add(canopyG);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const cr = (0.56 + (i % 3) * 0.13);
        const blossom = i % 3 === 1;
        const c = new THREE.Mesh(
          new THREE.SphereGeometry(cr, 12, 10),
          MAT(blossom ? blossomCols[i % blossomCols.length] : leafCols[i % leafCols.length], { roughness: 0.92 })
        );
        c.position.set(Math.cos(a) * 0.52, (i === 0 ? 0.5 : Math.sin(i * 1.7) * 0.32), Math.sin(a) * 0.52);
        c.scale.set(1, 0.9, 1);
        c.castShadow = true;
        canopyG.add(c);
      }
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.50, 12, 10), MAT(blossomCols[1], { roughness: 0.92 }));
      top.position.y = 0.78;
      top.castShadow = true;
      canopyG.add(top);
      // plaque with the companion's name
      const canvas = U.plaqueCanvas(pet.name, RH.I18N.ko['tree.sign'],
        { bg: '#F6E8D2', size: 54, sub: RH.I18N.ko['tree.sign'], subSize: 24 });
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 0.06), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
      plaque.position.set(0, 0.62, 0.44);
      plaque.rotation.x = -0.18;
      g.add(plaque);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.62, 6), MAT('#B08A5E'));
      post.position.set(0, 0.31, 0.44);
      g.add(post);
      // ribbon around the trunk
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.032, 6, 18), MAT('#E08A86', { roughness: 0.8 }));
      ribbon.rotation.x = Math.PI / 2;
      ribbon.position.y = 0.92;
      g.add(ribbon);
      const bow = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), MAT('#E9A29C', { roughness: 0.8 }));
      bow.scale.set(1.4, 0.8, 0.7);
      bow.position.set(0, 0.92, 0.30);
      g.add(bow);
      // hidden blossoms that open when watered
      const petalTexA = U.petalTex('#F9C7D3');
      const petals = [];
      const prnd = U.rng((pet.id || 'x').length * 31 + 7);
      for (let i = 0; i < 40; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({
          map: petalTexA, color: prnd() > 0.5 ? 0xFFE3EC : 0xFFD2E0, transparent: true, opacity: 0, depthWrite: false
        }));
        const a = prnd() * Math.PI * 2;
        const r = 0.95 + prnd() * 1.25;
        s.position.set(Math.cos(a) * r, 2.4 + prnd() * 1.9, Math.sin(a) * r);
        const sc = 0.20 + prnd() * 0.16;
        s.scale.set(sc, sc * 0.8, 1);
        s.userData = { base: s.position.clone(), ph: prnd() * 6.28, sp: 0.25 + prnd() * 0.5, fall: prnd() };
        canopyG.add(s);
        petals.push(s);
      }
      g.userData.memoryTree = pet.id;
      g.userData.petName = pet.name;
      g.userData.petals = petals;
      g.userData.bloom = 0;
      g.traverse(o => { if (o.isMesh) { o.userData.memoryTree = pet.id; o.castShadow = true; } });
      return g;
    }

    api.plantTree = function (pet) {
      const k = RH.speciesOf(pet.species).zone;
      const list = slots[k] || slots.dog;
      let spot = list[used[k] % list.length];
      if (used[k] >= list.length) {
        const a = (used[k] * 2.4) % (Math.PI * 2);
        spot = [Z[k].x + Math.cos(a) * (Z[k].r * 0.55), Z[k].z + Math.sin(a) * (Z[k].r * 0.55)];
      }
      used[k]++;
      const x = spot[0] + (U.rand(used[k] * 7.3) - 0.5) * 1.6;
      const z = spot[1] + (U.rand(used[k] * 3.1) - 0.5) * 1.6;
      const g = makeMemoryTree(pet);
      g.position.set(x, U.terrainH(x, z), z);
      g.rotation.y = Math.atan2(-x + Z[k].x, -z + Z[k].z) + Math.PI;
      G[k].add(g);
      const rec = { petId: pet.id, name: pet.name, zone: k, obj: g, stage: 0 };
      api.trees[pet.id] = rec;
      api.treeList.push(rec);
      return rec;
    };

    api.waterTree = function (petId, level) {
      const rec = api.trees[petId];
      if (!rec) return null;
      rec.stage = level == null ? rec.stage + 1 : level;
      rec.obj.userData.bloom = rec.stage;
      return rec;
    };

    api.updateBloom = function (dt, t) {
      // wildflowers grow in
      (api.blooming || []).forEach(m => {
        if (m.userData.grow < 1) {
          m.userData.grow = Math.min(1, m.userData.grow + dt * 0.9);
          const k = m.userData.grow;
          m.scale.setScalar((0.7 + 0.5 * k) * k);
        }
      });
      // a visiting friend's flower opens a little slower, a little wider
      (api.inviteBlooming || []).forEach(m => {
        if (m.userData.grow < 1) {
          m.userData.grow = Math.min(1, m.userData.grow + dt * 0.55);
          const k = m.userData.grow;
          const ease = 1 - Math.pow(1 - k, 3);
          m.scale.setScalar((m.userData.baseScale || 2.2) * ease);
        }
      });
      // memory tree petals
      api.treeList.forEach(rec => {
        const lvl = rec.obj.userData.bloom || 0;
        const petals = rec.obj.userData.petals || [];
        if (lvl > 0) {
          petals.forEach((s, i) => {
            const target = lvl >= 3 ? 0.95 : lvl === 2 ? 0.72 : 0.52;
            s.material.opacity = U.damp(s.material.opacity, target * (0.6 + 0.4 * ((i * 7) % 10) / 10), 1.4, dt);
            const d = s.userData;
            // slow drift, and a petal falling from the crown to the grass
            const fall = ((t * (0.10 + d.sp * 0.10) + d.fall) % 1);
            s.position.x = d.base.x + Math.sin(t * d.sp + d.ph) * 0.30;
            s.position.y = d.base.y - fall * (d.base.y - 0.35);
            s.position.z = d.base.z + Math.cos(t * d.sp * 0.7 + d.ph) * 0.30;
          });
        }
      });
    };

    api.setLanguage = function (lang) {
      Object.keys(api.signs).forEach(k => {
        const s = api.signs[k];
        const canvas = U.plaqueCanvas(RH.I18N[lang]['zone.' + k], '', { size: 44 });
        s.tex.dispose();
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        s.tex = tex;
        s.board.material.map = tex;
        s.board.material.needsUpdate = true;
      });
      api.treeList.forEach(rec => {
        // plaques are drawn once in Korean at plant time; refresh keeps the name legible either way
        rec.obj.userData.petName = rec.name;
      });
    };

    api.update = function (dt, t) {
      // ball rolls a slow circle on the hill
      api.balls.forEach(b => {
        const a = t * 0.32;
        const cx = 2.0, cz = -12.6, r = 3.1;
        const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        b.position.set(x, U.terrainH(x, z) + 0.36, z);
        b.rotation.z = -a * 2.4;
        b.rotation.x = a * 1.1;
      });
      // butterflies
      api.butterflies.forEach((b, i) => {
        const a = t * b.sp + b.ph;
        const x = b.cx + Math.cos(a) * b.r;
        const z = b.cz + Math.sin(a * 0.8 + b.ph) * b.r;
        const y = U.terrainH(x, z) + b.h + Math.sin(t * 1.3 + b.ph) * 0.22;
        b.obj.position.set(x, y, z);
        b.obj.rotation.y = -a + Math.PI / 2;
        const flap = Math.sin(t * 11 + i) * 0.75;
        b.obj.userData.wings.forEach((w, wi) => { w.rotation.z = (wi ? 1 : -1) * (0.25 + flap * 0.5); });
      });
      // soap bubbles
      api.bubbles.forEach(b => {
        b.y = b.y + b.sp * dt;
        if (b.y > 3.6) b.y = 0.25;
        const x = b.x + Math.sin(t * 0.5 + b.ph) * 0.4;
        const z = b.z + Math.cos(t * 0.4 + b.ph) * 0.4;
        b.obj.position.set(x, U.terrainH(x, z) + b.y, z);
        b.obj.material && (b.obj.material.opacity = 0.3);
      });
      // the dangling cat toy sways
      if (api.catTower && api.catTower.userData.toy) {
        const toy = api.catTower.userData.toy;
        toy.position.x = api.catTower.userData.toyBase.x + Math.sin(t * 1.4) * 0.10;
        toy.position.z = api.catTower.userData.toyBase.z + Math.cos(t * 1.1) * 0.07;
      }
      api.updateBloom(dt, t);
    };

    return api;
  };
})();
