/* ============================================================
   Pawlit — procedural 3D companions (dog / cat / rabbit /
   hamster / small bird) + the playful social agent that runs them
   ============================================================ */
(function () {
  const THREE = window.THREE;
  const RH = window.RH;
  const U = RH.U;
  const clamp = U.clamp, lerp = U.lerp;

  const MAT = (color, opts) => new THREE.MeshStandardMaterial(Object.assign({
    color: new THREE.Color(color), roughness: 0.92, metalness: 0.0
  }, opts || {}));

  /* ---------- per species proportions (dog = 1.0 reference) ---------- */
  const METRICS = {
    dog: {
      bodyR: 0.255, bodyS: [0.92, 0.88, 1.46], bodyY0: 0.44, legLen: 0.30, legR: 0.086,
      legX: 0.145, legZ: 0.21, headR: 0.225, headY: 0.385, headZ: 0.405, headS: 1,
      muzzleR: 0.112, muzzleY: -0.048, muzzleZ: 0.170, muzzleS: [1.0, 0.78, 1.02],
      noseR: 0.042, noseY: -0.012, noseZ: 0.284, noseC: '#3B302C',
      eyeX: 0.090, eyeY: 0.058, eyeZ: 0.190, eyeR: 0.040,
      earY: 0.120, earX: 0.150, earZ: -0.012, neck: 0.20, collar: true, tongue: true,
      whiskers: 0, cheeks: 0, wings: 0, crest: 0
    },
    cat: {
      bodyR: 0.242, bodyS: [0.90, 0.90, 1.40], bodyY0: 0.44, legLen: 0.275, legR: 0.076,
      legX: 0.138, legZ: 0.20, headR: 0.215, headY: 0.365, headZ: 0.385, headS: 1.05,
      muzzleR: 0.092, muzzleY: -0.055, muzzleZ: 0.160, muzzleS: [1.05, 0.72, 0.92],
      noseR: 0.027, noseY: -0.026, noseZ: 0.252, noseC: '#E8A0A6',
      eyeX: 0.086, eyeY: 0.055, eyeZ: 0.186, eyeR: 0.044,
      earY: 0.150, earX: 0.115, earZ: -0.005, neck: 0.16, collar: true, tongue: false,
      whiskers: 1, cheeks: 0, wings: 0, crest: 0
    },
    rabbit: {
      bodyR: 0.262, bodyS: [1.02, 0.98, 1.26], bodyY0: 0.42, legLen: 0.235, legR: 0.092,
      legX: 0.152, legZ: 0.20, headR: 0.225, headY: 0.355, headZ: 0.34, headS: 1.02,
      muzzleR: 0.098, muzzleY: -0.062, muzzleZ: 0.155, muzzleS: [1.1, 0.78, 0.92],
      noseR: 0.026, noseY: -0.040, noseZ: 0.242, noseC: '#E79AA2',
      eyeX: 0.092, eyeY: 0.050, eyeZ: 0.182, eyeR: 0.046,
      earY: 0.165, earX: 0.070, earZ: -0.02, neck: 0.14, collar: true, tongue: false,
      whiskers: 1, cheeks: 0, wings: 0, crest: 0
    },
    hamster: {
      bodyR: 0.215, bodyS: [1.08, 0.96, 1.06], bodyY0: 0.30, legLen: 0.085, legR: 0.048,
      legX: 0.115, legZ: 0.11, headR: 0.180, headY: 0.215, headZ: 0.225, headS: 1.0,
      muzzleR: 0.090, muzzleY: -0.048, muzzleZ: 0.135, muzzleS: [1.15, 0.8, 0.85],
      noseR: 0.024, noseY: -0.028, noseZ: 0.212, noseC: '#D98F92',
      eyeX: 0.082, eyeY: 0.048, eyeZ: 0.160, eyeR: 0.042,
      earY: 0.150, earX: 0.108, earZ: -0.03, neck: 0, collar: false, tongue: false,
      whiskers: 1, cheeks: 1, wings: 0, crest: 0
    },
    bird: {
      bodyR: 0.208, bodyS: [0.95, 0.92, 1.20], bodyY0: 0.40, legLen: 0.15, legR: 0.024,
      legX: 0.075, legZ: 0.06, headR: 0.168, headY: 0.285, headZ: 0.215, headS: 1.0,
      muzzleR: 0.060, muzzleY: -0.010, muzzleZ: 0.150, muzzleS: [0.9, 0.8, 0.9],
      noseR: 0.030, noseY: -0.010, noseZ: 0.255, noseC: '#E9A24F',
      eyeX: 0.080, eyeY: 0.030, eyeZ: 0.132, eyeR: 0.037,
      earY: 0, earX: 0, earZ: 0, neck: 0, collar: false, tongue: false,
      whiskers: 0, cheeks: 0, wings: 1, crest: 1
    }
  };

  function tailPoints(kind) {
    switch (kind) {
      case 'curl': return [[0, 0, 0], [0, 0.13, -0.05], [0, 0.24, 0.04], [0, 0.16, 0.14], [0, 0.07, 0.07]];
      case 'long': return [[0, 0, 0], [0, 0.06, -0.20], [0, 0.02, -0.40]];
      case 'thin': return [[0, 0, 0], [0, 0.10, -0.16], [0, 0.22, -0.22]];
      case 'catlong': return [[0, 0, 0], [0, 0.10, -0.18], [0, 0.22, -0.34], [0, 0.34, -0.42]];
      case 'catplume': return [[0, 0, 0], [0, 0.12, -0.14], [0, 0.26, -0.24], [0, 0.40, -0.22]];
      case 'feather': return [[0, 0, 0], [0, 0.02, -0.16], [0, 0.01, -0.30]];
      case 'feather2': return [[0, 0, 0], [0, 0.04, -0.18], [0, 0.03, -0.36]];
      default: return [[0, 0, 0], [0, 0.16, -0.07], [0, 0.34, 0.03], [0, 0.40, 0.18]];
    }
  }

  /* ============================================================
     buildPet — one procedural body, five species
     ============================================================ */
  RH.buildPet = function (opts) {
    const species = opts.species || 'dog';
    const M = METRICS[species] || METRICS.dog;
    const breed = RH.breedOf(opts.breed);
    const len = opts.lenScale || breed.len || 1;
    /* shorter, rounder legs and a slightly larger head — a figurine, not a deer */
    const legScale = (opts.legScale || breed.leg || 1) * 0.80;
    const headScale = (opts.headScale || breed.head || 1) * (M.headS || 1) * 1.03;
    const fluffy = opts.fluffy != null ? opts.fluffy : (breed.fluffy != null ? breed.fluffy : 0.4);
    const fur = opts.fur || '#F2D9B8';
    const shade = opts.shade || '#E0BE93';

    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const furMat = MAT(fur);
    const shadeMat = MAT(shade);
    const darkMat = MAT('#3B302C', { roughness: 0.55 });
    const eyeMat = MAT('#241E1C', { roughness: 0.28 });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xF2A7B3, transparent: true, opacity: 0.35 });
    const pinkMat = MAT('#EFA6AD', { roughness: 0.75 });
    const collarMat = MAT(opts.collar || '#E9B7A0', { roughness: 0.6 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xE4B65E, roughness: 0.35, metalness: 0.7 });

    const parts = { legs: [], ears: [], puffs: [], eyes: [], wings: [] };

    /* ---------- body ---------- */
    const bodyGeo = new THREE.SphereGeometry(M.bodyR, 28, 20);
    const body = new THREE.Mesh(bodyGeo, furMat);
    body.scale.set(M.bodyS[0], M.bodyS[1], M.bodyS[2] * len);
    const legLen = M.legLen * legScale;
    const bodyY = M.bodyY0 * 0.55 + legLen * 0.72;
    body.position.set(0, bodyY, -0.02);
    body.castShadow = true; body.receiveShadow = true;
    root.add(body);
    parts.body = body;

    // chest fluff — a soft ruff, not a bib
    if (fluffy > 0.45 && species !== 'bird') {
      const chest = new THREE.Mesh(new THREE.SphereGeometry(M.bodyR * 0.42, 18, 14), furMat);
      chest.scale.set(1.05, 0.8, 0.7);
      chest.position.set(0, bodyY - 0.10, M.bodyR * M.bodyS[2] * 0.62);
      root.add(chest);
    }
    // hamster's round cheeks
    if (M.cheeks) {
      [-1, 1].forEach(sx => {
        const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), furMat);
        cheek.scale.set(1.05, 1.0, 0.85);
        cheek.position.set(sx * 0.105, bodyY + 0.175, 0.115);
        root.add(cheek);
      });
    }

    /* ---------- legs ---------- */
    const legPos = species === 'bird'
      ? [[-M.legX, M.legZ], [M.legX, M.legZ]]
      : [
        [-M.legX, M.legZ * len], [M.legX, M.legZ * len],
        [-M.legX - 0.012, -M.legZ * len], [M.legX + 0.012, -M.legZ * len]
      ];
    legPos.forEach((p, i) => {
      const hip = new THREE.Group();
      hip.position.set(p[0], bodyY - M.bodyR * 0.52, p[1]);
      /* a soft shoulder rounding, so no cylinder ever meets the body at an angle */
      /* the leg begins inside the belly, so no joint ball ever shows at the hip */
      const legTop = 0.05;
      const legSpan = legLen + legTop;
      const legH = Math.max(0.01, legSpan - M.legR * 1.96);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(M.legR * 0.98, legH, 6, 12), furMat);
      leg.position.y = legTop - legSpan / 2;
      leg.castShadow = true;
      hip.add(leg);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(M.legR * 1.10, 16, 12), shadeMat);
      paw.scale.set(1.0, 0.54, 1.12);
      paw.position.set(0, -legLen + 0.004, 0.012);
      paw.castShadow = true;
      hip.add(paw);
      // a tiny toe line, so a resting paw reads as a paw (kept flat, not lumpy)
      [-1, 1].forEach(t => {
        const toe = new THREE.Mesh(new THREE.SphereGeometry(M.legR * 0.20, 8, 6), furMat);
        toe.scale.set(0.85, 0.32, 1.0);
        toe.position.set(t * M.legR * 0.42, -legLen + 0.010, 0.050);
        hip.add(toe);
      });
      if (species === 'bird') {
        // three tiny toes
        [-1, 0, 1].forEach(k => {
          const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.06, 5), shadeMat);
          toe.rotation.x = Math.PI / 2;
          toe.rotation.z = k * 0.5;
          toe.position.set(k * 0.02, -legLen + 0.005, 0.035);
          hip.add(toe);
        });
      }
      if (species === 'rabbit' && i >= 2) {
        // big soft hind thighs
        const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.135 * legScale, 16, 12), furMat);
        thigh.scale.set(0.85, 1.05, 1.15);
        thigh.position.set(0, -0.02, -0.02);
        hip.add(thigh);
      }
      hip.userData.phase = i < 2 ? 0 : Math.PI;
      hip.userData.front = i < 2;
      root.add(hip);
      parts.legs.push(hip);
    });

    /* ---------- neck + head ---------- */
    if (M.neck > 0.09 && species !== 'bird') {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(M.headR * 0.46, M.headR * 0.58, M.neck, 14), furMat);
      neck.position.set(0, bodyY + M.headR * 0.62, M.headZ * 0.62 * len);
      neck.rotation.x = 0.35;
      root.add(neck);
    }

    const head = new THREE.Group();
    head.position.set(0, bodyY + M.headY, M.headZ * len);
    head.scale.setScalar(headScale);
    root.add(head);
    parts.head = head;

    const skull = new THREE.Mesh(new THREE.SphereGeometry(M.headR, 26, 20), furMat);
    skull.castShadow = true;
    if (species === 'hamster') skull.scale.set(1.1, 1.0, 1.02);
    if (species === 'bird') skull.scale.set(1.0, 1.0, 1.04);
    head.add(skull);

    // muzzle / cheeks / beak
    if (species === 'bird') {
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.115, 4), MAT('#EFAA52', { roughness: 0.55 }));
      beak.rotation.x = Math.PI / 2;
      beak.rotation.z = Math.PI / 4;
      beak.position.set(0, -0.035, 0.185);
      head.add(beak);
      const beakLow = new THREE.Mesh(new THREE.ConeGeometry(0.040, 0.075, 4), MAT('#E09443', { roughness: 0.6 }));
      beakLow.rotation.x = Math.PI / 2;
      beakLow.rotation.z = Math.PI / 4;
      beakLow.position.set(0, -0.072, 0.168);
      head.add(beakLow);
    } else {
      const muzzle = new THREE.Mesh(new THREE.SphereGeometry(M.muzzleR * 0.90, 22, 16), shadeMat);
      muzzle.scale.set(M.muzzleS[0] * 1.06, M.muzzleS[1], M.muzzleS[2] * 0.88);
      muzzle.position.set(0, M.muzzleY + 0.010, M.muzzleZ * 0.92);
      head.add(muzzle);
      // a soft chin under the muzzle
      const chin = new THREE.Mesh(new THREE.SphereGeometry(M.muzzleR * 0.58, 14, 10), furMat);
      chin.scale.set(1.05, 0.72, 0.8);
      chin.position.set(0, M.muzzleY - M.muzzleR * 0.66, M.muzzleZ * 0.78);
      head.add(chin);
      // a little forehead tuft, sitting close to the crown
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(M.headR * 0.24, 12, 9), furMat);
      tuft.scale.set(1.35, 0.5, 0.95);
      tuft.position.set(0, M.headR * 0.76, M.headR * 0.34);
      tuft.rotation.x = -0.55;
      head.add(tuft);
      // smile — a small curve on the face, not a bar across it
      const smileGeo = new THREE.TorusGeometry(species === 'cat' ? 0.026 : 0.030, 0.0055, 6, 16, Math.PI);
      const smile = new THREE.Mesh(smileGeo, darkMat);
      smile.position.set(0, M.muzzleY - 0.034, M.muzzleZ + 0.094);
      smile.rotation.set(0, 0, Math.PI);
      head.add(smile);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(M.noseR * 0.92, 14, 12), MAT(M.noseC, { roughness: 0.45 }));
      nose.scale.set(species === 'cat' ? 1.25 : 1.15, 0.85, 1);
      nose.position.set(0, M.noseY, M.noseZ * 0.96);
      head.add(nose);
      if (M.tongue) {
        const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10),
          new THREE.MeshStandardMaterial({ color: 0xE88A93, roughness: 0.53 }));
        tongue.scale.set(1, 0.45, 1.1);
        tongue.position.set(0, M.muzzleY - 0.040, M.muzzleZ + 0.098);
        tongue.visible = false;
        head.add(tongue);
        parts.tongue = tongue;
      }
      // whiskers
      if (M.whiskers) {
        const wmat = new THREE.MeshBasicMaterial({ color: 0xF7EFE2, transparent: true, opacity: 0.85 });
        [-1, 1].forEach(sx => {
          [-1, 0, 1].forEach((k, i) => {
            const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0016, 0.10, 4), wmat);
            w.rotation.z = Math.PI / 2 - sx * 0.16;
            w.rotation.y = sx * (0.22 + i * 0.15);
            w.position.set(sx * 0.072, M.muzzleY + 0.004 + k * 0.024, M.muzzleZ + 0.074);
            head.add(w);
          });
        });
      }
    }

    const eyes = [];
    [-1, 1].forEach(sx => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(M.eyeR, 16, 14), eyeMat);
      eye.position.set(sx * M.eyeX, M.eyeY, M.eyeZ);
      eye.scale.set(1.0, 1.08, 0.7);
      head.add(eye);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(M.eyeR * 0.30, 9, 8), glintMat);
      glint.position.set(sx * M.eyeX + 0.011, M.eyeY + 0.017, M.eyeZ + 0.028);
      head.add(glint);
      const glint2 = new THREE.Mesh(new THREE.SphereGeometry(M.eyeR * 0.14, 7, 6), glintMat);
      glint2.position.set(sx * M.eyeX - 0.010, M.eyeY - 0.012, M.eyeZ + 0.030);
      head.add(glint2);
      eyes.push(eye);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(M.eyeR * 1.02, 12, 10), blushMat);
      blush.scale.set(1.25, 0.7, 0.4);
      blush.position.set(sx * (M.eyeX + 0.05), M.eyeY - 0.084, M.eyeZ - 0.026);
      head.add(blush);
    });
    parts.eyes = eyes;

    /* ---------- ears ---------- */
    const earKind = opts.ears || breed.ears;
    const addEar = (sx) => {
      const earGroup = new THREE.Group();
      earGroup.position.set(sx * M.earX, M.earY, M.earZ);
      if (earKind === 'pointy' || earKind === 'perky') {
        const big = earKind === 'pointy';
        const ear = new THREE.Mesh(new THREE.ConeGeometry(big ? 0.080 : 0.066, big ? 0.20 : 0.15, 9), shadeMat);
        ear.scale.z = 0.78;
        ear.position.set(sx * 0.032, 0.118, 0);
        ear.rotation.z = -sx * 0.26;
        ear.rotation.y = 0.2;
        earGroup.add(ear);
        const inner = new THREE.Mesh(new THREE.ConeGeometry((big ? 0.080 : 0.066) * 0.58, (big ? 0.20 : 0.15) * 0.78, 9), blushMat);
        inner.scale.z = 0.62;
        inner.position.set(sx * 0.034, 0.114, 0.018);
        inner.rotation.copy(ear.rotation);
        earGroup.add(inner);
      } else if (earKind === 'catpointy' || earKind === 'cattiny') {
        const tiny = earKind === 'cattiny';
        const w = tiny ? 0.070 : 0.092, h = tiny ? 0.095 : 0.155;
        const ear = new THREE.Mesh(new THREE.ConeGeometry(w, h, 4), shadeMat);
        ear.scale.z = 0.55;
        ear.position.set(sx * 0.022, h * 0.42, 0);
        ear.rotation.z = -sx * 0.22;
        ear.rotation.y = sx * 0.35;
        earGroup.add(ear);
        const inner = new THREE.Mesh(new THREE.ConeGeometry(w * 0.62, h * 0.78, 4), pinkMat);
        inner.scale.z = 0.45;
        inner.position.set(sx * 0.024, h * 0.40, 0.016);
        inner.rotation.copy(ear.rotation);
        earGroup.add(inner);
      } else if (earKind === 'rabbitup' || earKind === 'lop') {
        const lop = earKind === 'lop';
        const earLen = lop ? 0.26 : 0.34;
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, earLen, 6, 12), shadeMat);
        ear.scale.set(1.10, 1.0, 0.58);
        ear.position.set(sx * (lop ? 0.145 : 0.048), lop ? 0.03 : earLen * 0.42, -0.01);
        ear.rotation.z = lop ? sx * 2.52 : -sx * 0.14;
        ear.rotation.x = -0.10;
        ear.castShadow = true;
        earGroup.add(ear);
        const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, earLen * 0.80, 5, 10), pinkMat);
        inner.scale.set(0.80, 1.0, 0.34);
        inner.position.copy(ear.position);
        inner.position.z += 0.026;
        inner.rotation.copy(ear.rotation);
        earGroup.add(inner);
      } else if (earKind === 'tiny') {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), shadeMat);
        ear.scale.set(1, 1, 0.42);
        ear.position.set(sx * 0.02, 0.035, -0.02);
        ear.rotation.z = -sx * 0.15;
        earGroup.add(ear);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), pinkMat);
        inner.scale.set(1, 1, 0.35);
        inner.position.set(sx * 0.02, 0.033, 0.004);
        earGroup.add(inner);
      } else if (earKind !== 'none') {
        const long = earKind === 'longdrop' ? 1.0 : 0.82;
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), shadeMat);
        ear.scale.set(0.70, 1.92 * long, 0.92);
        ear.position.set(sx * 0.045, -0.10 * long, -0.005);
        ear.rotation.z = sx * 0.12;
        ear.castShadow = true;
        earGroup.add(ear);
        /* the inner side of a floppy ear catches the light */
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), pinkMat);
        inner.scale.set(0.42, 1.55 * long, 0.42);
        inner.position.set(sx * 0.060, -0.10 * long, 0.030);
        inner.rotation.z = sx * 0.12;
        earGroup.add(inner);
        if (earKind === 'drop' || earKind === 'longdrop') {
          const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), shadeMat);
          tuft.position.set(sx * 0.045, -0.20 * long, 0.005);
          tuft.scale.set(0.9, 1.2, 0.9);
          earGroup.add(tuft);
        }
      }
      head.add(earGroup);
      parts.ears.push(earGroup);
    };
    if (earKind !== 'none') { addEar(-1); addEar(1); }

    /* ---------- bird crest + wings ---------- */
    if (M.crest) {
      for (let i = 0; i < 3; i++) {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.10 - i * 0.014, 5), shadeMat);
        f.position.set(0, M.headR * 0.94, -0.02 - i * 0.03);
        f.rotation.x = -0.45 - i * 0.12;
        head.add(f);
      }
    }
    if (M.wings) {
      [-1, 1].forEach(sx => {
        const pivot = new THREE.Group();
        pivot.position.set(sx * M.bodyR * 0.86, bodyY + 0.02, -0.02);
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), shadeMat);
        wing.scale.set(0.22, 0.66, 1.05);
        wing.position.set(sx * 0.03, -0.03, -0.04);
        wing.castShadow = true;
        pivot.add(wing);
        // feather tips
        for (let i = 0; i < 3; i++) {
          const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), shadeMat);
          tip.scale.set(0.5, 0.5, 1.3);
          tip.position.set(sx * 0.045, -0.05 - i * 0.02, -0.10 - i * 0.03);
          pivot.add(tip);
        }
        pivot.userData.sx = sx;
        root.add(pivot);
        parts.wings.push(pivot);
      });
    }

    /* ---------- a soft, fluffy silhouette ---------- */
    if (fluffy > 0.55 && species !== 'bird') {
      const puffCount = breed.id === 'poodle' ? 14 : (breed.id === 'persian' ? 16 : 10);
      const rnd = U.rng(opts.seed || 3);
      for (let i = 0; i < puffCount; i++) {
        const a = (i / puffCount) * Math.PI * 2 + rnd() * 0.25;
        const mat = i % 3 === 0 ? shadeMat : furMat;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.048 + rnd() * 0.026, 12, 10), mat);
        if (i % 4 === 0) {
          /* cheek fluff, framing the face */
          const side = i % 8 === 0 ? -1 : 1;
          puff.scale.set(1.15, 0.9, 0.75);
          puff.position.set(side * M.headR * 0.72, -M.headR * 0.20 + rnd() * 0.06, M.headR * 0.30);
          head.add(puff);
        } else {
          /* along the shoulder line and the rump, hugging the body */
          const yy = bodyY + Math.cos(a) * M.bodyR * 0.34;
          puff.position.set(Math.cos(a) * M.bodyR * M.bodyS[0] * 0.92, yy, -0.02 + Math.sin(a) * M.bodyR * M.bodyS[2] * 0.92 * len);
          puff.scale.set(1, 0.9, 1);
          root.add(puff);
        }
        parts.puffs.push(puff);
      }
    }
    if (breed.id === 'terrier') {
      const beard = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), shadeMat);
      beard.scale.set(1.0, 0.9, 0.8);
      beard.position.set(0, -0.1, 0.2);
      head.add(beard);
    }

    /* ---------- collar + tag ---------- */
    if (M.collar) {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(M.headR * 0.68, 0.026, 8, 24), collarMat);
      collar.position.set(0, bodyY + M.headR * 0.56, M.headZ * 0.62 * len);
      collar.rotation.x = 0.42;
      root.add(collar);
      const tag = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), goldMat);
      tag.position.set(0, bodyY + M.headR * 0.34, M.headZ * 0.76 * len);
      root.add(tag);
      parts.tag = tag;
    }

    /* ---------- tail ---------- */
    const tKind = opts.tail || breed.tail;
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, bodyY + M.bodyR * 0.18, -M.bodyS[2] * M.bodyR * 0.92 * (len / 1.0));
    root.add(tailGroup);
    parts.tail = tailGroup;
    if (tKind === 'nub') {
      const nub = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), shadeMat);
      nub.position.set(0, 0.02, -0.03);
      tailGroup.add(nub);
    } else if (tKind === 'pom') {
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), furMat);
      pom.position.set(0, 0.03, -0.05);
      pom.castShadow = true;
      tailGroup.add(pom);
    } else {
      const pts = tailPoints(tKind).map(p => new THREE.Vector3(p[0], p[1], p[2] * len));
      const curve = new THREE.CatmullRomCurve3(pts);
      const tubeR = tKind === 'thin' ? 0.034
        : tKind === 'long' ? 0.046
          : tKind === 'catlong' ? 0.040
            : tKind === 'catplume' ? 0.044
              : tKind === 'feather' || tKind === 'feather2' ? 0.026
                : 0.052;
      const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 26, tubeR, 10, false), tKind === 'feather' || tKind === 'feather2' ? shadeMat : furMat);
      tailMesh.castShadow = true;
      tailGroup.add(tailMesh);
      if (tKind === 'plume' || tKind === 'curl' || tKind === 'catplume') {
        const tip = new THREE.Mesh(new THREE.SphereGeometry(tubeR * 1.7, 12, 10), furMat);
        tip.position.copy(pts[pts.length - 1]);
        tailGroup.add(tip);
      }
      if (tKind === 'long' || tKind === 'catlong') {
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), furMat);
        tip.position.copy(pts[pts.length - 1]);
        tailGroup.add(tip);
      }
      if (tKind === 'feather' || tKind === 'feather2') {
        for (let i = 0; i < 3; i++) {
          const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), shadeMat);
          f.scale.set(0.45, 0.28, 1.5);
          f.position.set((i - 1) * 0.026, 0.02 + i * 0.012, -0.30 - i * 0.03);
          f.rotation.x = -0.15;
          tailGroup.add(f);
        }
      }
    }

    /* ---------- soft contact shadow ---------- */
    const sc = U.canvas(128, 128), sx2 = sc.getContext('2d');
    const rg = sx2.createRadialGradient(64, 64, 4, 64, 64, 62);
    rg.addColorStop(0, 'rgba(60,50,35,0.42)');
    rg.addColorStop(0.6, 'rgba(60,50,35,0.16)');
    rg.addColorStop(1, 'rgba(60,50,35,0)');
    sx2.fillStyle = rg; sx2.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 1.25),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    group.add(shadow);
    parts.shadow = shadow;

    /* ---------- animation state ---------- */
    const st = {
      blink: 0, nextBlink: 1 + Math.random() * 4,
      hop: 0, hopT: 0, hopH: 0,
      mode: 'idle', speed: 0, phase: Math.random() * 6.28,
      look: 0, tongue: 0, bow: 0, flap: 0
    };

    const isBird = species === 'bird';

    function update(dt, t, ctl) {
      const c = ctl || {};
      const speed = c.speed || 0;
      const playful = c.playful == null ? 0.6 : c.playful;
      st.phase += dt * (2.2 + speed * 5.5);

      // legs
      const swing = Math.min(1, speed / 0.9);
      parts.legs.forEach((hip, i) => {
        const ph = st.phase + hip.userData.phase;
        hip.rotation.x = Math.sin(ph) * (isBird ? 0.7 : 0.55) * swing;
        hip.rotation.z = 0;
        if (st.mode === 'nap') { hip.rotation.x = isBird ? 1.5 : 1.35 + i * 0.05; }
      });

      // body bob & lean
      const bob = Math.abs(Math.sin(st.phase)) * (isBird ? 0.045 : 0.022) * swing;
      const breathe = Math.sin(t * 1.6 + (opts.seed || 0)) * 0.006;
      body.position.y = bodyY + bob + breathe;
      if (st.mode === 'nap') body.position.y = bodyY - 0.13;
      body.rotation.x = lerp(body.rotation.x, st.bow > 0 ? -0.22 * st.bow : 0, 0.2);
      body.rotation.z = Math.sin(t * 0.9) * 0.012;

      // head
      const lookTarget = c.lookAt || 0;
      head.position.y = bodyY + M.headY + bob * 1.1 + (st.mode === 'nap' ? -0.12 : 0);
      head.rotation.y = lerp(head.rotation.y, Math.sin(t * 0.7 + (opts.seed || 0)) * 0.12 + lookTarget * 0.5, 0.06);
      head.rotation.x = lerp(head.rotation.x, (st.mode === 'nap' ? 0.42 : 0) + (st.bow > 0 ? 0.35 * st.bow : 0) + Math.sin(t * 0.9) * 0.03, 0.08);
      head.rotation.z = Math.sin(t * 0.6 + 1) * 0.035;

      // ears — cats twitch, rabbits sway, dogs bounce
      parts.ears.forEach((e, i) => {
        if (c.earPerk) e.scale.y = lerp(e.scale.y, 1 + c.earPerk * 0.10, 0.08);
        const side = i === 0 ? -1 : 1;
        if (species === 'rabbit') {
          e.rotation.x = Math.sin(t * 1.5 + i * 0.8) * 0.10 + speed * 0.045 + (st.mode === 'nap' ? 0.5 : 0);
          e.rotation.z = side * (0.03 + Math.sin(t * 1.2 + i) * 0.05);
        } else if (species === 'cat') {
          e.rotation.x = Math.sin(t * 2.0 + i * 1.7) * 0.05 + (st.mode === 'nap' ? 0.1 : 0);
          e.rotation.z = side * (0.04 + Math.sin(t * 1.3 + i * 2.2) * 0.03);
          e.rotation.y = Math.sin(t * 0.9 + i) * 0.05;
        } else if (species === 'hamster') {
          e.rotation.z = side * Math.sin(t * 3.1 + i) * 0.07;
        } else {
          const s = Math.sin(t * 2.4 + i * 1.7) * 0.06 + (c.speed || 0) * 0.05;
          e.rotation.x = s + (st.mode === 'nap' ? 0.15 : 0);
          e.rotation.z = side * (0.06 + Math.sin(t * 1.7 + i) * 0.04);
        }
      });

      // wings flap while running or happy
      parts.wings.forEach(w => {
        const sxw = w.userData.sx;
        w.rotation.z = sxw * (0.12 + Math.sin(t * (6 + playful * 8)) * (0.25 + (c.happy || 0) * 0.35) * (0.4 + swing));
      });

      // tail
      const glad = c.happy || 0;
      const wagSpeed = st.mode === 'nap' ? 0.45 : (2.0 + playful * 2.4 + glad * 2.6);
      const wagAmp = st.mode === 'nap' ? 0.05 : (0.20 + playful * 0.26 + glad * 0.20);
      if (species === 'cat') {
        const amp = st.mode === 'nap' ? 0.08 : 0.34 + playful * 0.2;
        parts.tail.rotation.y = Math.sin(t * 1.5 + (opts.seed || 0)) * amp;
        parts.tail.rotation.x = Math.sin(t * 1.1) * amp * 0.4 - 0.1;
        parts.tail.rotation.z = Math.sin(t * 0.8) * amp * 0.5 + (st.mode === 'nap' ? -0.3 : 0);
      } else if (species === 'rabbit' || species === 'hamster') {
        parts.tail.rotation.y = Math.sin(t * wagSpeed) * wagAmp * 0.5;
        parts.tail.rotation.x = Math.sin(t * wagSpeed * 0.7) * wagAmp * 0.3;
      } else {
        parts.tail.rotation.y = Math.sin(t * wagSpeed + (opts.seed || 0)) * wagAmp;
        parts.tail.rotation.z = Math.sin(t * wagSpeed * 0.5) * wagAmp * 0.3 + (st.mode === 'nap' ? -0.25 : 0);
        if (st.mode === 'nap') { parts.tail.rotation.x = -0.4; } else { parts.tail.rotation.x = lerp(parts.tail.rotation.x, 0, 0.1); }
      }

      // blink
      st.nextBlink -= dt;
      if (st.nextBlink <= 0) { st.blink = 1; st.nextBlink = 2.4 + Math.random() * 4.5; }
      st.blink = Math.max(0, st.blink - dt * 7);
      const eyeY = 1 - st.blink * 0.92;
      parts.eyes.forEach(e => { e.scale.y = 1.05 * eyeY; });

      // tongue shows when happy / playing
      const happy = c.happy || 0;
      if (parts.tongue) {
        st.tongue = lerp(st.tongue, happy, 0.12);
        parts.tongue.visible = st.tongue > 0.25;
        if (parts.tongue.visible) { parts.tongue.position.y = M.muzzleY - 0.062 - 0.01 * Math.sin(t * 8); }
      }

      // hop
      if (st.hopT > 0) {
        st.hopT -= dt;
        const p = 1 - st.hopT / st.hopDur;
        st.hop = Math.sin(Math.PI * clamp(p, 0, 1)) * st.hopH;
      } else st.hop = 0;
      root.position.y = st.hop + (st.mode === 'nap' ? -0.02 : 0);
      root.rotation.x = lerp(root.rotation.x, st.mode === 'nap' ? 0.05 : 0, 0.1);

      // shadow follows ground, fades with hop
      parts.shadow.material.opacity = 0.55 - st.hop * 0.5;
      const shScale = 1 + st.hop * 0.5;
      parts.shadow.scale.set(shScale, shScale, 1);
      parts.shadow.position.y = 0.012 - root.position.y;
    }

    const built = {
      group, root, parts, species, metrics: M, breedId: breed.id,
      bodyY, legLen, height: bodyY + M.headY + M.headR * 1.1,
      bodyMesh: body, head,
      update,
      st,
      hop(h, dur) { st.hopT = dur || 0.55; st.hopDur = dur || 0.55; st.hopH = h || 0.22; },
      setMode(m) { st.mode = m; },
      setBow(v) { st.bow = v; }
    };
    return built;
  };

  /* the old name, so every earlier call keeps working */
  RH.buildDog = function (opts) {
    return RH.buildPet(Object.assign({ species: opts.species || 'dog' }, opts));
  };

  /* ============================================================
     Outfits — a coat, a sweater, a scarf, a flower crown
     ============================================================ */
  RH.attachOutfit = function (built, outfitId) {
    if (!built) return;
    // take off whatever is on (nodes may hang off the head or the legs, not just the group)
    (built.outfitNodes || []).forEach(({ parent, node }) => {
      if (parent) parent.remove(node);
      node.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material && o.material.dispose) o.material.dispose();
      });
    });
    built.outfitNodes = [];
    if (built.outfitGroup) { built.root.remove(built.outfitGroup); built.outfitGroup = null; }
    if (!outfitId || outfitId === 'none') return;

    const M = built.metrics;
    const g = new THREE.Group();
    built.root.add(g);
    built.outfitGroup = g;
    const body = built.bodyMesh;
    const head = built.head;
    const nodes = built.outfitNodes;
    const addTo = (parent, node) => { parent.add(node); nodes.push({ parent, node }); return node; };
    const k = Math.max(0.55, Math.min(1.25, M.headR / 0.225));   // small companions wear small clothes

    const shell = (color, scale, mat) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(M.bodyR * 1.0, 26, 18),
        mat || MAT(color, { roughness: 0.78 }));
      s.scale.set(M.bodyS[0] * scale, M.bodyS[1] * scale, M.bodyS[2] * scale);
      return s;
    };

    if (outfitId === 'raincoat') {
      const coat = shell('#F2C53D', 1.075, MAT('#F2C53D', { roughness: 0.42, metalness: 0.06 }));
      coat.position.copy(body.position);
      coat.castShadow = true;
      g.add(coat);
      // hood behind the neck
      const hood = new THREE.Mesh(new THREE.SphereGeometry(M.headR * 1.12, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
        MAT('#F7D45C', { roughness: 0.45 }));
      hood.rotation.x = Math.PI * 0.94;
      hood.position.set(0, built.bodyY + M.headR * 0.52, M.headZ * 0.62);
      g.add(hood);
      // sleeves on the front legs
      built.parts.legs.forEach((hip, i) => {
        if (i > 1) return;
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(M.legR * 1.7, M.legR * 1.85, built.legLen * 0.7, 12),
          MAT('#F2C53D', { roughness: 0.45 }));
        sleeve.position.y = -built.legLen * 0.34;
        addTo(hip, sleeve);
      });
      // little buttons down the front
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.017 * k, 8, 8), MAT('#FFF3C4', { roughness: 0.4 }));
        b.position.set(0, built.bodyY + 0.08 - i * 0.075, M.bodyS[2] * M.bodyR * 0.94);
        g.add(b);
      }
    } else if (outfitId === 'sweater') {
      const knit = shell('#F3C9C4', 1.055, MAT('#F3C9C4', { roughness: 0.95 }));
      knit.position.copy(body.position);
      g.add(knit);
      // ribbed collar
      const collar = new THREE.Mesh(new THREE.TorusGeometry(M.headR * 0.62, 0.032 * k, 8, 24), MAT('#E9B3AE', { roughness: 1 }));
      collar.position.set(0, built.bodyY + M.headR * 0.50, M.headZ * 0.58);
      collar.rotation.x = 0.42;
      g.add(collar);
      // cuffs on the front legs only, so soft hindquarters stay bare
      built.parts.legs.forEach((hip, i) => {
        if (i > 1) return;
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(M.legR * 1.35, 0.016, 6, 16), MAT('#E9B3AE', { roughness: 1 }));
        cuff.rotation.x = Math.PI / 2;
        cuff.position.y = -built.legLen * 0.72;
        addTo(hip, cuff);
      });
      // a small heart on the chest
      const hs = new THREE.Shape();
      hs.moveTo(0, 0.012);
      hs.bezierCurveTo(0, 0.026, -0.03, 0.026, -0.03, 0.010);
      hs.bezierCurveTo(-0.03, -0.004, 0, -0.020, 0, -0.030);
      hs.bezierCurveTo(0, -0.020, 0.03, -0.004, 0.03, 0.010);
      hs.bezierCurveTo(0.03, 0.026, 0, 0.026, 0, 0.012);
      const heart = new THREE.Mesh(new THREE.ShapeGeometry(hs), new THREE.MeshStandardMaterial({ color: 0xE07C85, roughness: 0.8, side: THREE.DoubleSide }));
      heart.position.set(0, built.bodyY + 0.02, M.bodyS[2] * M.bodyR * 0.96);
      g.add(heart);
    } else if (outfitId === 'scarf') {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(M.headR * 0.70, 0.046 * k, 10, 28), MAT('#D9554F', { roughness: 0.86 }));
      wrap.position.set(0, built.bodyY + M.headR * 0.50, M.headZ * 0.58);
      wrap.rotation.x = 0.42;
      wrap.castShadow = true;
      g.add(wrap);
      // hanging end with a fringe
      const end = new THREE.Mesh(new THREE.BoxGeometry(0.10 * k, 0.24 * k, 0.035 * k), MAT('#CF4A45', { roughness: 0.9 }));
      end.position.set(0.06 * k, built.bodyY - 0.02, M.headZ * 0.70);
      end.rotation.z = -0.18;
      g.add(end);
      for (let i = 0; i < 3; i++) {
        const fr = new THREE.Mesh(new THREE.BoxGeometry(0.014 * k, 0.05 * k, 0.02 * k), MAT('#F2E3D2', { roughness: 1 }));
        fr.position.set((0.03 + i * 0.03) * k, built.bodyY - 0.155 * k, M.headZ * 0.70);
        g.add(fr);
      }
    } else if (outfitId === 'crown') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(M.headR * 0.82, 0.014 * k, 6, 30), MAT('#8FBF74', { roughness: 1 }));
      ring.rotation.x = Math.PI / 2 - 0.12;
      ring.position.set(0, M.headR * 0.74, 0.01);
      addTo(head, ring);
      const cols = ['#FFF1F5', '#FFD9E2', '#FFE6A8', '#F3C9E3'];
      const rnd = U.rng(77);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const fl = new THREE.Group();
        fl.position.set(Math.cos(a) * M.headR * 0.80, M.headR * 0.78 + rnd() * 0.03, Math.sin(a) * M.headR * 0.80);
        for (let p = 0; p < 5; p++) {
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.026 * k, 7, 5), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.75 }));
          petal.scale.set(1, 0.42, 1.35);
          const pa = (p / 5) * Math.PI * 2;
          petal.position.set(Math.cos(pa) * 0.022 * k, 0, Math.sin(pa) * 0.022 * k);
          fl.add(petal);
        }
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.012 * k, 6, 6), MAT('#F2C86A', { roughness: 0.6 }));
        fl.add(core);
        fl.rotation.y = rnd() * 3;
        addTo(head, fl);
      }
    }
  };

  /* ============================================================
     PetAgent — wanders, seeks friends, bows, orbits, chases, naps
     inside its own zone
     ============================================================ */
  RH.PetAgent = class PetAgent {
    constructor(dog, built, world) {
      this.dog = dog;
      this.built = built;
      this.world = world;              // { terrainH, agents, area }
      this.species = dog.species || 'dog';
      this.zone = U.zoneOfKey(world.zoneKey || dog.zone || 'dog');
      this.pos = new THREE.Vector2(dog.pos[0], dog.pos[1]);
      this.heading = Math.random() * Math.PI * 2;
      this.state = 'idle';
      this.timer = 0.6 + Math.random() * 2.4;
      this.target = new THREE.Vector2();
      this.partner = null;
      this.playPhase = 0;
      this.playDir = Math.random() > 0.5 ? 1 : 0.6;
      this.speed = 0;
      const e = dog.energy == null ? 0.7 : dog.energy;
      this.playful = clamp(e * 0.55 + Math.random() * 0.22, 0.12, 0.8);
      this.napLikely = 1 - this.playful;
      if (this.species === 'rabbit') this.playful = Math.min(1, this.playful + 0.06);
      if (this.species === 'hamster') this.playful = Math.min(1, this.playful + 0.04);
      this.greetCool = 1 + Math.random() * 3;
      this.greetWarm = 0;
      this.happy = 0;
      this.petHold = 0;
      this.nameLabel = null;
      this.badge = null;
      this.group = built.group;
      this.group.userData.dogId = dog.id;
      this.group.userData.petId = dog.id;
      this.group.position.set(this.pos.x, world.terrainH(this.pos.x, this.pos.y), this.pos.y);
      world.scene.add(this.group);
    }

    setLabel(sprite) { this.nameLabel = sprite; }
    setBadge(sprite) { this.badge = sprite; }

    faceTo(angle, dt, rate) {
      this.heading = U.angleLerp(this.heading, angle, 1 - Math.exp(-(rate || 5) * dt));
    }

    moveToward(target, dt, speed) {
      const dx = target.x - this.pos.x, dz = target.y - this.pos.y;
      const d = Math.hypot(dx, dz);
      if (d < 0.001) return 0;
      const ang = Math.atan2(dx, dz);
      this.faceTo(ang, dt, 4.5);
      const s = Math.min(speed, d * 2.2);
      const vx = Math.sin(this.heading) * s * dt;
      const vz = Math.cos(this.heading) * s * dt;
      this.pos.x += vx; this.pos.y += vz;
      this.speed = s;
      return d;
    }

    pickWander() {
      const Zn = this.zone;
      const area = Zn.r * 0.62;
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 1.5 + Math.random() * area;
        const px = Zn.x + Math.cos(a) * r, pz = Zn.z + Math.sin(a) * r;
        if (Math.hypot(px - U.SANCTUARY.x, pz - U.SANCTUARY.z) > 14) {
          this.target.set(px, pz); return;
        }
      }
      this.target.set(Zn.x, Zn.z - 3);
    }

    startPlay(other) {
      this.partner = other;
      other.partner = this;
      this.state = 'bow'; other.state = 'bow';
      this.timer = 0.9 + Math.random() * 0.5;
      other.timer = this.timer;
      this.playAngle = Math.atan2(this.pos.y - other.pos.y, this.pos.x - other.pos.x);
      other.playAngle = this.playAngle + Math.PI;
      this.playCenter = new THREE.Vector2((this.pos.x + other.pos.x) / 2, (this.pos.y + other.pos.y) / 2);
      other.playCenter = this.playCenter;
      this.speed = 0; other.speed = 0;
    }

    update(dt, t, ctx) {
      const cam = ctx.camera;
      const guardian = ctx.guardian;
      this.happy = Math.max(0, this.happy - dt * 0.38);
      this.timer -= dt;
      this.greetCool = Math.max(0, this.greetCool - dt);
      let lookAt = 0;

      // held still under a hand: sit quietly, eyes half closed, close to the visitor
      if (this.petHold > 0) {
        this.petHold = Math.max(0, this.petHold - dt);
        this.happy = 1;
        this.speed = 0;
        if (this.state !== 'idle') { this.state = 'idle'; this.timer = 0.6; }
        else this.timer = Math.max(this.timer, this.petHold);
      }

      /* ---------- the guardian comes back ----------
         a companion looks up, turns, and pads over to meet them, then
         stays close for a little while. Never a rush — a warm amble.
         If the owner is right beside them, that wins over a game with a friend. */
      const gd = guardian ? Math.hypot(guardian.pos.x - this.pos.x, guardian.pos.y - this.pos.y) : 99;
      const busy = this.petHold > 0 || (gd > 3.0 && (this.state === 'play' || this.state === 'seek'));
      const alreadyGreeting = this.state === 'greet' || this.state === 'greetStay';
      if (guardian && !alreadyGreeting && !busy && this.greetCool <= 0 && gd < 5.4) {
        if (this.partner && this.partner.state === 'play') this.partner.state = 'idle';
        this.partner = null;
        this.state = 'greet';
        this.timer = 12;
        this.greetWarm = 0;
        this.happy = 1;
      }

      switch (this.state) {
        case 'idle': {
          this.speed = U.damp(this.speed, 0, 8, dt);
          if (this.timer <= 0) {
            const others = this.world.agents.filter(a => a !== this && a.zone === this.zone &&
              (a.state === 'idle' || a.state === 'wander'));
            const near = others.filter(a => Math.hypot(a.pos.x - this.pos.x, a.pos.y - this.pos.y) < 16);
            const r = Math.random();
            if (near.length && r < 0.34) {
              this.partner = near[Math.floor(Math.random() * near.length)];
              this.state = 'seek';
              this.timer = 20;
            } else if (r < 0.62) {
              this.pickWander(); this.state = 'wander'; this.timer = 22;
            } else if (r < 0.62 + this.napLikely * 0.30) {
              this.state = 'nap'; this.timer = 10 + Math.random() * 14;
            } else {
              this.built.hop(this.species === 'rabbit' ? 0.24 : 0.17); this.timer = 2.0 + Math.random(); this.happy = 1;
            }
          }
          break;
        }
        case 'wander': {
          const d = this.moveToward(this.target, dt, 0.58 + this.playful * 0.28);
          if (d < 0.7 || this.timer <= 0) { this.state = 'idle'; this.timer = 2.4 + Math.random() * 4.5; this.speed = 0; }
          break;
        }
        case 'seek': {
          const p = this.partner;
          if (!p || p.state === 'nap' || p.zone !== this.zone) { this.state = 'idle'; this.timer = 1.6; this.partner = null; break; }
          const d = this.moveToward(p.pos, dt, 0.95 + this.playful * 0.35);
          if (Math.random() < dt * 0.45) this.built.hop(0.10, 0.5);
          this.happy = 0.75;
          if (d < 2.5 || this.timer <= 0) {
            if (d < 2.5) this.startPlay(p);
            else { this.state = 'idle'; this.partner = null; this.timer = 1.4; }
          }
          break;
        }
        case 'greet': {
          const p = guardian;
          const d = p ? this.moveToward(p.pos, dt, 0.82 + this.playful * 0.2) : 0;
          this.happy = 1;
          lookAt = 1;
          if (!p) { this.state = 'idle'; this.timer = 1; break; }
          if (d < 1.35) {
            this.state = 'greetStay';
            this.timer = 7 + Math.random() * 5;
            this.greetWarm = 0;
            this.built.hop(0.18, 0.5);
          } else if (this.timer <= 0) {
            this.state = 'idle'; this.timer = 2; this.greetCool = 12;
          }
          break;
        }
        case 'greetStay': {
          this.speed = 0;
          const p = guardian;
          if (!p) { this.state = 'idle'; this.timer = 1; break; }
          const dd = Math.hypot(p.pos.x - this.pos.x, p.pos.y - this.pos.y);
          const ang = Math.atan2(p.pos.x - this.pos.x, p.pos.y - this.pos.y);
          this.faceTo(ang, dt, 4);
          this.happy = 1;
          lookAt = 1;
          this.greetWarm += dt;
          if (Math.random() < dt * 0.55) this.built.hop(0.12, 0.5);
          if (dd > 2.7) { this.state = 'greet'; this.timer = 8; }
          else if (this.timer <= 0) { this.state = 'idle'; this.timer = 2 + Math.random() * 3; this.greetCool = 16; }
          break;
        }
        case 'bow': {
          this.speed = 0;
          this.built.setBow(Math.sin(clamp(1 - this.timer / 0.9, 0, 1) * Math.PI) * 1.0);
          const p = this.partner;
          if (p) {
            const ang = Math.atan2(p.pos.x - this.pos.x, p.pos.y - this.pos.y);
            this.faceTo(ang, dt, 8);
          }
          this.happy = 1;
          if (this.timer <= 0) {
            this.built.setBow(0);
            this.state = 'play'; this.timer = 6 + Math.random() * 5;
            this.playT = 0;
            if (p) { p.state = 'play'; p.timer = this.timer; p.playT = 0; }
          }
          break;
        }
        case 'play': {
          const p = this.partner;
          if (!p || p.state !== 'play') { this.state = 'idle'; this.timer = 1; this.built.setBow(0); this.speed = 0; break; }
          this.playT += dt;
          const center = this.playCenter;
          const radius = 1.7 + Math.sin(this.playT * 1.2) * 0.35;
          this.playAngle += dt * this.playDir * (0.75 + this.playful * 0.55);
          const nx = center.x + Math.cos(this.playAngle) * radius;
          const nz = center.y + Math.sin(this.playAngle) * radius;
          this.pos.x = U.damp(this.pos.x, nx, 6, dt);
          this.pos.y = U.damp(this.pos.y, nz, 6, dt);
          this.speed = 0.85 + this.playful * 0.45;
          const toP = Math.atan2(p.pos.x - this.pos.x, p.pos.y - this.pos.y);
          this.faceTo(toP, dt, 6);
          this.happy = 1;
          if (Math.random() < dt * 0.45) this.built.hop(0.18 + Math.random() * 0.10, 0.55);
          if (Math.random() < dt * 0.35) this.playDir *= -1;
          if (this.timer <= 0) {
            this.state = 'idle'; this.timer = 2 + Math.random() * 3;
            this.built.hop(0.20);
            if (p) { p.state = 'idle'; p.timer = 2 + Math.random() * 3; p.partner = null; }
            this.partner = null;
            this.happy = 1;
          }
          break;
        }
        case 'nap': {
          this.speed = 0;
          if (this.timer <= 0) { this.state = 'idle'; this.timer = 1 + Math.random() * 2; }
          break;
        }
        default: this.state = 'idle';
      }

      // stay inside the companion's own zone
      const Zn = this.zone;
      const kn = Math.hypot(this.pos.x - Zn.x, this.pos.y - Zn.z);
      const maxR = Zn.r * 0.80;
      if (kn > maxR) {
        const a = Math.atan2(this.pos.y - Zn.z, this.pos.x - Zn.x);
        this.pos.x = Zn.x + Math.cos(a) * maxR;
        this.pos.y = Zn.z + Math.sin(a) * maxR;
        if (this.state === 'wander') this.state = 'idle';
      }
      // never drift onto the sanctuary plateau
      const distS = Math.hypot(this.pos.x - U.SANCTUARY.x, this.pos.y - U.SANCTUARY.z);
      if (distS < 13.5) {
        const a = Math.atan2(this.pos.y - U.SANCTUARY.z, this.pos.x - U.SANCTUARY.x);
        this.pos.x = U.SANCTUARY.x + Math.cos(a) * 13.5;
        this.pos.y = U.SANCTUARY.z + Math.sin(a) * 13.5;
      }

      // face the visitor when they come close (not while meeting the guardian)
      if (cam && this.state !== 'play' && this.state !== 'seek' && this.state !== 'greet' && this.state !== 'greetStay') {
        const cd = Math.hypot(cam.position.x - this.pos.x, cam.position.z - this.pos.y);
        if (cd < 4.5) {
          const ang = Math.atan2(cam.position.x - this.pos.x, cam.position.z - this.pos.y);
          this.faceTo(ang, dt, 1.8);
          lookAt = 1;
          this.happy = Math.max(this.happy, 0.7);
        }
      }

      // ground + orientation
      const gy = this.world.terrainH(this.pos.x, this.pos.y);
      this.group.position.x = this.pos.x;
      this.group.position.z = this.pos.y;
      this.group.position.y = U.damp(this.group.position.y, gy, 12, dt);
      this.group.rotation.y = this.heading;

      this.built.setMode(this.state === 'nap' ? 'nap' : 'walk');
      this.built.update(dt, t, {
        speed: this.state === 'nap' ? 0 : this.speed,
        playful: this.playful,
        happy: this.happy,
        earPerk: this.state === 'greet' || this.state === 'greetStay' ? 1 : 0,
        lookAt
      });

      // labels float above head, fade with distance
      const labelY = this.built.height + (this.badge ? 0.62 : 0.30);
      if (this.nameLabel) {
        this.nameLabel.position.set(0, labelY, 0);
        const cd = cam ? Math.hypot(cam.position.x - this.pos.x, cam.position.z - this.pos.y) : 20;
        const target = this.badge ? 1 : U.clamp(1 - (cd - 8) / 10, 0, 1) * 0.9;
        this.nameLabel.material.opacity = U.damp(this.nameLabel.material.opacity, target, 4, dt);
        this.nameLabel.visible = this.nameLabel.material.opacity > 0.02;
      }
      if (this.badge) {
        this.badge.position.set(0, this.built.height + 0.60, 0);
        this.badge.material.opacity = U.damp(this.badge.material.opacity, 1, 3, dt);
      }
    }
  };

  /* back-compat alias */
  RH.DogAgent = RH.PetAgent;
})();
