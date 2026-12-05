/* ============================================================
   Pawlit (포우릿) — application shell
   ============================================================ */
(function () {
  const THREE = window.THREE;
  const RH = window.RH;
  const U = RH.U;
  const $ = U.$, $$ = U.$$;
  const clamp = U.clamp, lerp = U.lerp;

  const state = {
    lang: 'ko',
    time: 'sunset',
    space: 'meadow',
    zone: 'dog',
    dogs: [],
    agents: new Map(),
    gb: {},
    offers: {},
    decor: {},
    decorCat: 'treat',
    pass: null,
    activeId: null,
    nicheId: null,
    ready: false,
    focus: null,
    panelPhotos: {},
    outfits: {},
    paws: null,
    wall: {},
    rest: null,
    album: {},
    bloom: { items: [] },
    memTab: 'guestbook',
    wallReply: null,
    albumDog: null,
    albumDraft: null,
    species: 'dog',
    memorial: 'both',
    nickname: '',
    audioOn: false,
    paused: false,
    /* v3 */
    walkFollow: true,
    walkPetId: null,
    petCard: null,
    petCount: 0,
    passChoice: 'monthly',
    pawsTab: 'paws',
    /* v4 */
    season: 'calm',
    habits: {},
    wish: null,
    easel: null,
    easelDogId: null,
    candle: null,
    /* v5 — Pawlit: the real community, and the sample companions */
    showDemo: true,
    demoPref: null,
    community: null,
    cloudReady: false,
    /* v7 — invitation, candle relay, quiet thank-you */
    relay: null,
    relayId: null,
    inviteId: null,
    /* v8 — the weather outside, the heart mailbox, a night of lights */
    wxMode: 'actual',
    wx: { kind: 'clear', live: false, place: 'seoul', at: 0, loading: false, code: null },
    mailbox: null,
    mailboxDogId: null,
    festiveMode: 'auto',
    festive: false,
    /* v10 — an optional account (email · Kakao), never required to use the hill */
    account: { view: 'form', email: '', error: '', busy: false, claimed: 0, after: null },
    /* v11 — how large the reader wants the words */
    textSize: 'normal',
    hall: 'hall1',
    /* v13 — which bay of the corridor the visitor is standing in */
    bay: -1
  };

  let renderer, camera, meadow, sanctuary, raycaster, clock;
  const ndc = new THREE.Vector2();
  const view = {
    yaw: 0, pitch: -0.02,
    pos: new THREE.Vector3(0.8, 0, 6.5),
    bob: 0, walkPhase: 0
  };
  const keys = {};
  const focusAnim = { active: false, pos: new THREE.Vector3(), look: new THREE.Vector3(), k: 0 };

  let preview = null; // small 3D preview in register sheet

  /* ---------- i18n ---------- */
  /* outside Korea the shared pawprints grow a tree instead of buying
     shelter food; the market is decided by the connection, not by the
     KO/EN button, so the copy follows the price region the visitor sees */
  function treeGift() {
    return typeof RH.pricingRegion === 'function' && RH.pricingRegion() === 'intl';
  }

  function t(key, vars) {
    const dict = RH.I18N[state.lang] || RH.I18N.en;
    let s = dict[key];
    if (treeGift() && RH.I18N_TREE) {
      const alt = RH.I18N_TREE[state.lang] || RH.I18N_TREE.en;
      if (alt && alt[key] != null) s = alt[key];
    }
    if (s == null) s = (RH.I18N.en && RH.I18N.en[key]) || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }
  function breedLabel(breedId) {
    const b = RH.breedOf(breedId);
    return b ? (b[state.lang] || b.en) : breedId;
  }
  function speciesOf(dog) { return RH.speciesOf(dog && dog.species); }
  function speciesLabel(sp) { const s = RH.speciesOf(sp); return s[state.lang] || s.en; }
  function breedsFor(sp) { return RH.breedsFor(sp); }
  function zoneName(k) { return t('zone.' + (U.ZONES[k] ? k : 'hub')); }
  function furOf(id) { return RH.FURS.find(f => f.id === id) || RH.FURS[0]; }

  function letterOf(dog) {
    if (!dog || !dog.letter) return '';
    if (typeof dog.letter === 'string') return dog.letter;
    return dog.letter[state.lang] || dog.letter.en || '';
  }

  function fmtDate(iso) {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return iso;
    if (state.lang === 'ko') return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
    const m = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return `${d.getDate()} ${m[d.getMonth()]} ${d.getFullYear()}`;
  }

  /* ============================================================
     v4 — a remembered habit, seasons & anniversaries, the quiet
     minute by candlelight, and today's easel
     ============================================================ */

  /* ---------- one thing they are missed for ---------- */
  function habitOf(dog) {
    if (!dog) return '';
    const o = state.habits[dog.id];
    if (typeof o === 'string') return o;
    if (typeof dog.habit === 'string') return dog.habit;
    if (dog.habit) return dog.habit[state.lang] || dog.habit.en || '';
    return '';
  }

  /* ---------- the small things that make them sound like themselves ---------- */
  function traitsOf(dog) {
    if (!dog) return [];
    const list = Array.isArray(dog.traits) ? dog.traits : [];
    return RH.cleanTraits ? RH.cleanTraits(list) : list.slice(0, 3);
  }

  function habitPatch(dog) {
    return RH.encodeHabit ? RH.encodeHabit(habitOf(dog), traitsOf(dog)) : (habitOf(dog) || null);
  }

  function setTraits(id, list) {
    const dog = dogById(id);
    if (!dog) return [];
    const next = RH.cleanTraits ? RH.cleanTraits(list) : list.slice(0, 3);
    dog.traits = next.slice();
    if (dog.custom) saveDogs();
    cloudSaveDog(dog, { habit: habitPatch(dog) });
    if (state.activeId === id) renderMemorialTraits(dog);
    if (state.nicheId === id) renderNicheTraits(dog);
    if (state.petCard && state.petCard.id === id) renderPetCardText();
    if (state.wish && state.wish.dogId === id) renderWish();
    toast(t('toast.traits', { name: dog.name }));
    return next;
  }

  function renderTraitChips(wrap, selected, onPick, compact) {
    const el = typeof wrap === 'string' ? $(wrap) : wrap;
    if (!el) return;
    const picked = selected || [];
    el.innerHTML = '';
    RH.TRAITS.forEach(tr => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.trait = tr.id;
      b.className = 'trait-chip' + (picked.indexOf(tr.id) >= 0 ? ' is-active' : '') + (compact ? ' is-compact' : '');
      b.setAttribute('aria-pressed', picked.indexOf(tr.id) >= 0 ? 'true' : 'false');
      const ico = document.createElement('span');
      ico.className = 'tc-ico'; ico.setAttribute('aria-hidden', 'true'); ico.textContent = tr.ico;
      const tx = document.createElement('span');
      tx.className = 'tc-tx'; tx.textContent = tr[state.lang] || tr.en;
      b.appendChild(ico); b.appendChild(tx);
      if (onPick) b.addEventListener('click', () => onPick(tr.id));
      else b.disabled = true;
      el.appendChild(b);
    });
  }

  function toggleRegTrait(id) {
    const i = regState.traits.indexOf(id);
    if (i >= 0) regState.traits.splice(i, 1);
    else if (regState.traits.length >= 3) { toast(t('trait.max')); return; }
    else regState.traits.push(id);
    renderTraitChips('#traitRow', regState.traits, toggleRegTrait);
  }

  function renderMemorialTraits(dog) {
    if (!dog) return;
    renderTraitChips('#memTraitRow', traitsOf(dog), (id) => {
      const cur = traitsOf(dog);
      const i = cur.indexOf(id);
      if (i >= 0) cur.splice(i, 1);
      else if (cur.length >= 3) { toast(t('trait.max')); return; }
      else cur.push(id);
      setTraits(dog.id, cur);
    });
  }

  function renderNicheTraits(dog) {
    const wrap = $('#nicheTraits');
    if (!wrap) return;
    const list = traitsOf(dog);
    wrap.innerHTML = '';
    if (!list.length) { wrap.hidden = true; return; }
    wrap.hidden = false;
    list.forEach(id => {
      const tr = RH.traitById ? RH.traitById(id) : null;
      if (!tr) return;
      const b = document.createElement('span');
      b.className = 'trait-chip is-compact is-static';
      const ico = document.createElement('span'); ico.className = 'tc-ico'; ico.textContent = tr.ico;
      const tx = document.createElement('span'); tx.className = 'tc-tx'; tx.textContent = tr[state.lang] || tr.en;
      b.appendChild(ico); b.appendChild(tx);
      wrap.appendChild(b);
    });
  }

  function setHabit(id, text) {
    const dog = dogById(id);
    if (!dog) return '';
    text = (text || '').trim().slice(0, 60);
    if (text) state.habits[id] = text; else delete state.habits[id];
    U.save(U.KEYS.habits, state.habits);
    if (dog.custom) { dog.habit = text; saveDogs(); }
    if (state.activeId === id) fillMemorialHabit(dog);
    if (state.nicheId === id) renderNichePanel();
    if (state.petCard && state.petCard.id === id) renderPetCardText();
    cloudSaveDog(dog, { habit: habitPatch(dog) });
    toast(t('toast.habit', { name: dog.name }));
    return text;
  }

  /* ---------- days: birthdays, the day they crossed ---------- */
  function isoToday() {
    const n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }
  function dayParts(iso) {
    if (!iso) return null;
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return null;
    return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() };
  }
  function isTodayISO(iso) {
    const p = dayParts(iso);
    if (!p) return false;
    const n = new Date();
    return p.m === n.getMonth() + 1 && p.d === n.getDate();
  }
  function daysUntilISO(iso) {
    const p = dayParts(iso);
    if (!p) return null;
    const now = new Date(); now.setHours(12, 0, 0, 0);
    let t = new Date(now.getFullYear(), p.m - 1, p.d, 12, 0, 0);
    if (t.getTime() < now.getTime()) t = new Date(now.getFullYear() + 1, p.m - 1, p.d, 12, 0, 0);
    return Math.round((t.getTime() - now.getTime()) / 86400000);
  }
  function anniversaryOf(dog) {
    if (!dog) return null;
    if (isTodayISO(dog.birth)) return 'birth';
    if (isTodayISO(dog.date)) return 'cross';
    return null;
  }
  function todaysAnniversaries() {
    return state.dogs.map(d => ({ dog: d, kind: anniversaryOf(d) })).filter(x => !!x.kind);
  }
  function nextAnniversary() {
    let best = null;
    state.dogs.forEach(d => {
      [['birth', d.birth], ['cross', d.date]].forEach(pair => {
        const days = daysUntilISO(pair[1]);
        if (days == null || days === 0) return;
        if (!best || days < best.days || (days === best.days && pair[0] === 'birth' && best.kind === 'cross')) {
          best = { dog: d, kind: pair[0], days };
        }
      });
    });
    return best;
  }
  function anniversaryText(dog, kind, short) {
    if (kind === 'birth') return t(short ? 'season.anniv.birth' : 'easel.meta.birth', { name: dog.name });
    if (kind === 'cross') return t(short ? 'season.anniv.cross' : 'easel.meta.cross', { name: dog.name });
    return t('easel.meta.plain');
  }

  /* ---------- the hill's weather ---------- */
  const SEASONS = ['calm', 'snow', 'blossom'];
  function seasonIcon(k) { return k === 'snow' ? '❄️' : k === 'blossom' ? '🌸' : '🍂'; }
  function seasonLabel(k) { return t('season.' + (k || 'calm')); }

  function renderSeason() {
    const chip = $('#seasonChip');
    if (!chip) return;
    const ico = $('#seasonIco'), tx = $('#seasonTx');
    if (ico) ico.textContent = seasonIcon(state.season);
    if (tx) tx.textContent = seasonLabel(state.season);
    chip.title = t('season.chipTitle');
    chip.setAttribute('aria-pressed', state.season === 'calm' ? 'false' : 'true');
    $$('#seasonGrid .season-opt').forEach(b => {
      const on = b.dataset.season === state.season;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.body.classList.remove('season-calm', 'season-snow', 'season-blossom');
    document.body.classList.add('season-' + state.season);
  }

  function setSeason(kind, opts) {
    opts = opts || {};
    if (SEASONS.indexOf(kind) < 0) kind = 'calm';
    state.season = kind;
    savePrefs();
    renderSeason();
    syncMeadowWeather(!!opts.instant);
    if (!opts.silent) toast(t('season.changed', { season: seasonLabel(kind) }));
    if (opts.note) setTimeout(() => openWish(null), 620);
  }

  /* ---------- the note a companion left for today ---------- */
  function featuredDog() {
    const ann = todaysAnniversaries();
    if (ann.length) return ann[0].dog;
    if (!state.dogs.length) return null;
    return state.dogs[Math.floor(Date.now() / 86400000) % state.dogs.length];
  }

  function wishLine(dog) {
    const a = anniversaryOf(dog);
    if (a === 'birth') return t('wish.birth');
    if (a === 'cross') return t('wish.cross');
    const seed = (dog.id || '').split('').reduce((n, c) => n + c.charCodeAt(0), 0);
    const traits = traitsOf(dog);
    if (traits.length) {
      const trait = traits[Math.abs(seed) % traits.length];
      const key = 'wish.trait.' + trait + '.' + (state.season || 'calm');
      const line = t(key);
      if (line && line !== key) return line;
    }
    return t('wish.note.' + state.season + (Math.abs(seed) % 3 + 1));
  }

  function openWish(id) {
    const dog = (id && dogById(id)) || featuredDog();
    if (!dog) return;
    hidePetCard();
    state.wish = { dogId: dog.id, season: state.season };
    $('#wishKicker').textContent = t('wish.kicker', { season: seasonLabel(state.season) });
    $('#wishBody').textContent = wishLine(dog);
    $('#wishSign').textContent = t('wish.sign', { name: dog.name });
    const card = $('#wishCard');
    card.hidden = false;
    void card.offsetWidth;
    card.classList.add('is-on');
  }

  function hideWish() {
    const card = $('#wishCard');
    if (!card || card.hidden) return;
    card.classList.remove('is-on');
    setTimeout(() => { if (!card.classList.contains('is-on')) card.hidden = true; }, 340);
  }

  function renderWish() {
    if (!state.wish) return;
    const dog = dogById(state.wish.dogId);
    if (!dog) return;
    $('#wishKicker').textContent = t('wish.kicker', { season: seasonLabel(state.season) });
    $('#wishBody').textContent = wishLine(dog);
    $('#wishSign').textContent = t('wish.sign', { name: dog.name });
  }

  function openSeason() {
    renderSeasonSheet();
    openModalEl($('#mSeason'));
  }

  function renderSeasonSheet() {
    renderSeason();
    const dEl = $('#seasonDate');
    if (dEl) dEl.textContent = fmtDate(isoToday());
    const list = $('#seasonNotes');
    if (!list) return;
    list.innerHTML = '';
    const ann = todaysAnniversaries();
    const rows = ann.slice();
    if (!rows.length) {
      const f = featuredDog();
      if (f) rows.push({ dog: f, kind: null });
    }
    rows.forEach(r => {
      const dog = r.dog;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'season-note' + (r.kind ? ' is-today' : '');
      btn.dataset.dog = dog.id;
      const img = document.createElement('img');
      img.src = dog.photo || 'assets/dog-bori.jpg'; img.alt = '';
      const tx = document.createElement('span');
      tx.className = 'sn-tx';
      const b = document.createElement('b'); b.textContent = dog.name;
      const sp = document.createElement('span');
      sp.textContent = r.kind ? anniversaryText(dog, r.kind, true) : t('season.anniv.plain');
      tx.appendChild(b); tx.appendChild(sp);
      const em = document.createElement('em');
      em.textContent = r.kind ? t('season.anniv.today') : t('season.openNote');
      btn.appendChild(img); btn.appendChild(tx); btn.appendChild(em);
      btn.addEventListener('click', () => { closeModal($('#mSeason')); openWish(dog.id); });
      list.appendChild(btn);
    });
    if (!rows.length) {
      const p = document.createElement('p');
      p.className = 'gb-empty';
      p.textContent = t('season.anniv.none');
      list.appendChild(p);
    }
    const next = $('#seasonNext');
    if (next) {
      const nx = ann.length ? null : nextAnniversary();
      next.textContent = nx ? t('season.anniv.next', { name: nx.dog.name, days: nx.days }) : '';
    }
    renderWxSection();
    renderFestiveSection();
  }

  /* ---------- today's easel, inside the sanctuary ---------- */
  function todayEaselDog() {
    const ann = todaysAnniversaries();
    if (ann.length) return ann[0].dog;
    if (!state.dogs.length) return null;
    return state.dogs[Math.floor(Date.now() / 86400000) % state.dogs.length];
  }

  function loadEasel() {
    const dog = todayEaselDog();
    const s = U.load(U.KEYS.easel, null);
    if (!s || s.day !== isoToday() || s.dogId !== (dog && dog.id)) {
      return { day: isoToday(), dogId: dog ? dog.id : null, lit: 0, mine: false };
    }
    return { day: s.day, dogId: s.dogId, lit: s.lit || 0, mine: !!s.mine };
  }
  function saveEasel() { U.save(U.KEYS.easel, state.easel); }

  function easelBase(dog) {
    if (!dog) return 12;
    const s = (dog.id + isoToday()).split('').reduce((n, c) => n + c.charCodeAt(0), 0);
    return 11 + (Math.abs(s) % 17);
  }

  function updateEasel() {
    const dog = todayEaselDog();
    if (!dog || !sanctuary) return;
    if (state.easelDogId !== dog.id) {
      state.easelDogId = dog.id;
      sanctuary.setEaselDog(dog);
      state.easel = loadEasel();
      sanctuary.setEaselLights(state.easel.lit || 0);
    } else if (!state.easel) {
      state.easel = loadEasel();
    }
    if ($('#easelPanel').classList.contains('is-open')) renderEaselPanel();
  }

  function updateEaselChip() {
    const b = $('#easelChip');
    if (!b) return;
    b.hidden = state.space !== 'sanctuary';
    b.title = t('easel.chip');
  }

  function openEasel(focus) {
    if (state.space !== 'sanctuary') return;
    updateEasel();
    const dog = dogById(state.easelDogId);
    if (!dog) return;
    closeNiche(true);
    hideWish();
    hidePetCard();
    renderEaselPanel();
    const p = $('#easelPanel');
    p.classList.add('is-open');
    p.setAttribute('aria-hidden', 'false');
    if (focus !== false) focusEasel();
  }

  function closeEasel() {
    const p = $('#easelPanel');
    if (!p) return;
    p.classList.remove('is-open');
    p.setAttribute('aria-hidden', 'true');
  }

  function easelCountFor(dog) {
    if (cloudOn() && dog && dog.cloud) return Math.max(0, Number(dog.candleCount) || 0);
    return easelBase(dog) + ((state.easel && state.easel.lit) || 0);
  }

  function renderEaselPanel() {
    const dog = dogById(state.easelDogId);
    if (!dog) return;
    const r = anniversaryOf(dog) || 'plain';
    const ph = $('#easelPhoto');
    ph.src = dog.photo || 'assets/dog-bori.jpg';
    ph.alt = dog.name;
    $('#easelName').textContent = dog.name;
    $('#easelMeta').textContent = anniversaryText(dog, r, false);
    const quote = $('#easelQuote');
    if (quote) {
      const h = habitOf(dog);
      const line = h ? '“' + h + '”' : wishLine(dog);
      quote.textContent = line || '';
      quote.hidden = !line;
    }
    if (!state.easel) state.easel = loadEasel();
    $('#easelCount').textContent = t('easel.count', { n: easelCountFor(dog) });
    const btn = $('#easelLightBtn'), tx = $('#easelLightTx'), th = $('#easelThanks');
    const lit = !!state.easel.mine;
    btn.classList.toggle('is-lit', lit);
    btn.disabled = lit;
    tx.textContent = lit ? t('easel.lit') : t('easel.light');
    th.hidden = !lit;
    if (lit) th.textContent = t('easel.thanks', { name: dog.name });
    const nx = nextAnniversary();
    $('#easelNext').textContent = nx ? t('easel.next', { name: nx.dog.name, days: nx.days }) : '';
    const mbTx = $('#easelMailboxTx');
    if (mbTx) mbTx.textContent = t('mb.focusSend', { name: dog.name });
  }

  function lightEasel() {
    if (!state.easel) state.easel = loadEasel();
    if (state.easel.mine) return false;
    state.easel.lit = (state.easel.lit || 0) + 1;
    state.easel.mine = true;
    saveEasel();
    if (sanctuary) sanctuary.addEaselLight();
    const dog = dogById(state.easelDogId);
    if (cloudOn() && dog && dog.remoteId) {
      RH.Cloud.addCandle(dog.remoteId).then(n => {
        if (n != null) { dog.candleCount = n; renderEaselPanel(); }
      }).catch(e => cloudWarn('addCandle', e));
    }
    renderEaselPanel();
    toast(t('easel.toast', { name: dog ? dog.name : '' }));
    return true;
  }

  function focusEasel() {
    const v = sanctuary && sanctuary.easelWorld && sanctuary.easelWorld();
    if (!v) return;
    const pos = new THREE.Vector3(v.x + 3.0, 1.8, v.z + 3.7);
    focusCameraOn(pos, new THREE.Vector3(v.x, v.y - 0.1, v.z));
  }

  /* ---------- one quiet minute by candlelight ---------- */
  const candleState = { open: false, left: 60, total: 60, timer: null, last: 0, prevTime: null, done: false };

  function candleEls() {
    return {
      veil: $('#candleVeil'), ring: $('#candleRing'), time: $('#candleTime'),
      line: $('#candleLine'), breath: $('#candleBreath')
    };
  }

  function openCandle() {
    if (candleState.open) return;
    candleState.open = true;
    candleState.left = 60;
    candleState.done = false;
    candleState.prevTime = state.time;
    hideWish(); hidePetCard(); closeEasel();
    document.body.classList.add('candle-mode');
    const veil = $('#candleVeil');
    veil.hidden = false;
    void veil.offsetWidth;
    veil.classList.add('is-on');
    if (state.time !== 'night') applyTime('night', false);
    updateCandleMusic();
    candleState.last = performance.now();
    if (candleState.timer) clearInterval(candleState.timer);
    candleState.timer = setInterval(tickCandle, 150);
    renderCandle();
    toast(t('candle.toast'));
  }

  function tickCandle() {
    if (!candleState.open) return;
    const now = performance.now();
    const dt = Math.min(1, (now - candleState.last) / 1000);
    candleState.last = now;
    if (!candleState.done) {
      candleState.left = Math.max(0, candleState.left - dt);
      if (candleState.left <= 0) candleState.done = true;
    }
    renderCandle();
  }

  function candleAdvance(sec) {
    if (!candleState.open) return 0;
    candleState.left = Math.max(0, candleState.left - Number(sec || 0));
    if (candleState.left <= 0) candleState.done = true;
    renderCandle();
    return candleState.left;
  }

  function renderCandle() {
    const els = candleEls();
    const C = 2 * Math.PI * 54;
    if (els.ring) {
      els.ring.style.strokeDasharray = C.toFixed(2);
      els.ring.style.strokeDashoffset = (C * (1 - candleState.left / candleState.total)).toFixed(2);
    }
    if (els.time) {
      const s = Math.ceil(candleState.left);
      els.time.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }
    if (els.line) els.line.textContent = candleState.done ? t('candle.line2') : t('candle.line');
    if (els.breath) {
      if (candleState.done) els.breath.textContent = t('candle.done');
      else els.breath.textContent = ((performance.now() / 1000) % 8) < 4 ? t('candle.breathIn') : t('candle.breathOut');
    }
  }

  function closeCandle() {
    if (!candleState.open) return;
    candleState.open = false;
    if (candleState.timer) { clearInterval(candleState.timer); candleState.timer = null; }
    const veil = $('#candleVeil');
    if (veil) {
      veil.classList.remove('is-on');
      setTimeout(() => { if (!candleState.open) veil.hidden = true; }, 900);
    }
    document.body.classList.remove('candle-mode');
    if (candleState.prevTime && candleState.prevTime !== state.time) {
      /* back to the visitor's own hour — not the one from before the candle */
      applyTime(timeManual ? candleState.prevTime : localTimeName(), false);
    }
  }

  function updateCandleMusic() {
    const b = $('#candleMusic'), tx = $('#candleMusicTx');
    if (!b) return;
    b.classList.toggle('is-on', !!state.audioOn);
    if (tx) tx.textContent = state.audioOn ? t('candle.musicOn') : t('candle.music');
  }

  function toggleCandleMusic() {
    if (state.audioOn) {
      if (audioBox) audioBox.stop();
      state.audioOn = false;
    } else {
      const box = ensureAudio();
      state.audioOn = !!box.start();
    }
    savePrefs();
    updateAudioButton();
    updateCandleMusic();
  }

  /* prices follow the visitor's connection region, not the KO/EN button,
     so switching the language never shows the other market's price */
  function priceText(kind) {
    if (RH.priceText) return RH.priceText(kind, state.lang);
    return t(kind === 'custom' ? 'pass.customPrice' : (kind === 'annual' ? 'pass.annualPrice' : 'pass.monthlyPrice'));
  }
  function applyPriceI18n() {
    const plan = $('#planPrice');
    if (plan) plan.textContent = priceText(state.passChoice === 'annual' ? 'annual' : 'monthly');
    const custom = $('#customPrice');
    if (custom) custom.textContent = priceText('custom');
  }

  /* ---------- the overseas checkout ----------
     Outside Korea the paid buttons go to Polar's hosted checkout, in a new
     tab so the hill stays where the visitor left it. A Korean connection
     gets no URL at all and keeps the preview the sheet already shows. */
  function checkoutUrlFor(kind) {
    return (typeof RH.checkoutUrl === 'function' && RH.checkoutUrl(kind)) || '';
  }
  function openCheckout(kind) {
    const url = checkoutUrlFor(kind);
    if (!url) return false;
    const win = window.open(url, '_blank');
    if (!win) { location.href = url; return true; }
    toast(t('pass.redirect'));
    return true;
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    $$('[data-i18n]').forEach(el => {
      const v = t(el.dataset.i18n);
      if (v) el.textContent = v;
    });
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $$('#langSeg button').forEach(b => b.classList.toggle('is-active', b.dataset.lang === state.lang));
    applyPriceI18n();
    if (meadow) meadow.setSignLanguage(state.lang);
    if (meadow && meadow.zones) meadow.zones.setLanguage(state.lang);
    renderRail();
    renderZoneBar();
    renderPawChip();
    /* the relay strip's resting copy, so an English page never carries a
       Korean line before a memorial is opened */
    if (!state.activeId || !$('#mMemorial') || !$('#mMemorial').classList.contains('open')) {
      const pet0 = $('#mrPet');
      if (pet0) pet0.textContent = relayPetLine(0);
      const shared0 = $('#mrShared');
      if (shared0) shared0.textContent = t('relay.shared', { n: '0', goal: (1000).toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US') });
    }
    updateAudioButton();
    if (state.nicheId) renderNichePanel();
    renderSpeciesChips();
    renderBreedChips();
    renderGuardianChips();
    renderMemorialChips();
    renderTraitChips('#traitRow', regState.traits, toggleRegTrait);
    if (state.activeId && $('#mMemorial').classList.contains('open')) fillMemorial(state.activeId);
    if ($('#mRelay').classList.contains('open')) renderRelaySheet();
    if ($('#mInvite').classList.contains('open')) renderInvite(dogById(state.inviteId));
    if (state.relayId) renderRelay(state.relayId);
    if ($('#mRest').classList.contains('open')) renderRest();
    if ($('#mPaws').classList.contains('open')) { renderPaws(); renderAdopt(); switchPawsTab(state.pawsTab); }
    if ($('#mAlbum').classList.contains('open')) renderAlbum();
    if ($('#mPass').classList.contains('open')) renderPass();
    updateWalkChip();
    renderHallBar();
    if ($('#mRegister').classList.contains('open')) renderHallPicker();
    if (state.textSize) applyTextSize(state.textSize, { silent: true });
    renderPetCardText();
    /* v4 */
    renderSeason();
    updateEaselChip();
    if (state.wish) renderWish();
    if ($('#mSeason').classList.contains('open')) renderSeasonSheet();
    if ($('#easelPanel').classList.contains('is-open')) renderEaselPanel();
    if (candleState.open) { renderCandle(); updateCandleMusic(); }
    /* v8 */
    renderWeatherNote();
    renderWxSection();
    renderFestiveChip();
    renderFestiveSection();
    if (state.mailbox) renderMailboxButton(state.activeId);
    if ($('#mMailbox').classList.contains('open')) renderMailbox();
    /* v10 */
    renderAccount();
    /* v12 — 온기 정원 */
    if (RH.Share) RH.Share.setLang(state.lang);
  }

  /* ---------- storage ---------- */
  function loadPrefs() {
    const p = U.load(U.KEYS.prefs, {});
    const nav = (navigator.language || 'en').toLowerCase();
    state.lang = p.lang || (nav.startsWith('ko') ? 'ko' : 'en');
    state.time = p.time || 'sunset';
    state.nickname = p.nickname || '';
    state.audioOn = !!p.audio;
    state.walkFollow = p.walk !== false;
    state.passChoice = p.plan === 'annual' ? 'annual' : 'monthly';
    state.season = (p.season === 'snow' || p.season === 'blossom') ? p.season : 'calm';
    state.wxMode = (p.wx === 'rain' || p.wx === 'snow' || p.wx === 'calm') ? p.wx : 'actual';
    state.festiveMode = (p.festive === 'on' || p.festive === 'off') ? p.festive : 'auto';
    state.demoPref = typeof p.demo === 'boolean' ? p.demo : null;
    state.textSize = (p.textSize === 'large' || p.textSize === 'xlarge') ? p.textSize : 'normal';
    state.hall = p.hall || 'hall1';
    if (state.demoPref !== null) state.showDemo = state.demoPref;
    state.pass = U.load(U.KEYS.pass, null);
    // a pass saved by v2 (tier: 'keepsake') becomes the monthly Steady Pass
    if (state.pass && !state.pass.plan) {
      const t0 = state.pass.t || state.pass.since || Date.now();
      state.pass = {
        tier: 'steady', plan: 'monthly', since: new Date(t0).toISOString(),
        renew: addMonths(new Date(t0), 1).toISOString(), canceled: false
      };
    }
  }
  function savePrefs() {
    U.save(U.KEYS.prefs, {
      lang: state.lang, time: state.time, nickname: state.nickname, audio: state.audioOn,
      walk: state.walkFollow, plan: state.passChoice, season: state.season,
      wx: state.wxMode, festive: state.festiveMode,
      textSize: state.textSize, hall: state.hall,
      demo: state.demoPref === true ? true : (state.demoPref === false ? false : undefined)
    });
  }
  function saveDogs() {
    const minimal = state.dogs.filter(d => d.custom && !d.cloud).map(d => ({
      id: d.id, name: d.name, species: d.species, breed: d.breed, fur: d.fur, shade: d.shade,
      date: d.date, letter: d.letter, photo: d.photo, seed: d.seed, pos: d.pos, energy: d.energy,
      memorial: d.memorial, guardian: d.guardian, habit: d.habit, birth: d.birth,
      traits: (d.traits || []).slice(), visibility: d.visibility || 'public',
      hall: d.hall || 'hall1',
      remoteId: d.remoteId || null, userToken: d.userToken || null
    }));
    /* a memorial that lives in the database is read from there, never copied
       into this browser — only the ones placed here keep a local copy */
    U.save(U.KEYS.dogs, minimal);
  }

  function seedGuestbook() {
    state.gb = U.load(U.KEYS.gb, null);
    if (!state.gb) {
      state.gb = {};
      RH.SAMPLE_DOGS.forEach((d, i) => {
        const notes = (RH.SEED_NOTES[d.id] || []).map((n, j) => ({
          who: RH.SEED_NAMES[(i + j) % RH.SEED_NAMES.length],
          text: n[state.lang] || n.en,
          t: Date.now() - (i * 3 + j + 1) * 3600 * 1000
        }));
        state.gb[d.id] = {
          flowers: 9 + i * 6,
          treats: 4 + i * 3,
          sweetpotato: i % 2 === 0 ? 2 : 0,
          notes
        };
      });
      U.save(U.KEYS.gb, state.gb);
    }
    state.offers = U.load(U.KEYS.offer, {});
  }
  function gbFor(id) {
    if (!state.gb[id]) state.gb[id] = { flowers: 0, treats: 0, sweetpotato: 0, notes: [] };
    return state.gb[id];
  }
  function saveGb() { U.save(U.KEYS.gb, state.gb); }
  function offersFor(id) {
    if (!state.offers[id]) state.offers[id] = { flower: 0, sweetpotato: 0, treat: 0, ball: 0, candle: 0 };
    return state.offers[id];
  }
  function saveOffers() { U.save(U.KEYS.offer, state.offers); }

  /* ---------- niche decor state (frames, urn, keepsakes, extra photos) ---------- */
  const DECOR_DEFAULT = ['flower', 'candle', 'teddy', 'bowl'];
  function decorFor(id) {
    if (!state.decor || typeof state.decor !== 'object') state.decor = {};
    let d = state.decor[id];
    if (!d) {
      const seeded = [];
      const of = state.offers[id] || {};
      Object.keys(of).forEach(k => {
        if (of[k] > 0 && RH.DECOR_ITEMS.some(x => x.id === k)) seeded.push(k);
      });
      d = state.decor[id] = {
        frameStyle: 'wood',
        urnStyle: 'cream',
        items: seeded.length ? seeded : DECOR_DEFAULT.slice(),
        photos: {}
      };
    }
    d.frameStyle = d.frameStyle || 'wood';
    d.urnStyle = d.urnStyle || 'cream';
    if (!Array.isArray(d.items)) d.items = [];
    if (!d.photos || typeof d.photos !== 'object') d.photos = {};
    return d;
  }
  function saveDecor() { U.save(U.KEYS.decor, state.decor); }
  function nicheOf(id) { return sanctuary.niches.find(n => n.dogId === id); }

  /* ---------- outfits worn on the hill ---------- */
  function outfitFor(id) { return state.outfits[id] || 'none'; }
  function saveOutfits() { U.save(U.KEYS.outfits, state.outfits); }
  function setOutfit(id, outfitId) {
    const dog = dogById(id);
    if (!dog) return;
    state.outfits[id] = outfitId;
    saveOutfits();
    dog.outfit = outfitId;
    const agent = state.agents.get(id);
    if (agent) RH.attachOutfit(agent.built, outfitId);
    renderOutfitRow();
    const item = RH.OUTFITS.find(o => o.id === outfitId);
    toast(t(outfitId === 'none' ? 'toast.outfitOff' : 'toast.outfit', {
      name: dog.name, item: item ? (item[state.lang] || item.en) : ''
    }));
  }

  /* ---------- pawprints of love ---------- */
  const PAW_GOAL = 1000;
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function loadPaws() {
    let p = U.load(U.KEYS.paws, null);
    if (!p) {
      p = { total: RH.SEED_PAWS.base, days: {}, water: {}, names: RH.SEED_PAWS.names.slice(), log: [] };
      U.save(U.KEYS.paws, p);
    }
    p.days = p.days || {}; p.water = p.water || {}; p.names = p.names || []; p.log = p.log || [];
    p.total = p.total || 0;
    return p;
  }
  function pawDay() {
    const k = todayKey();
    if (!state.paws.days[k]) state.paws.days[k] = {};
    return state.paws.days[k];
  }
  function savePaws() {
    state.paws.names = state.paws.names.slice(0, 24);
    U.save(U.KEYS.paws, state.paws);
  }
  function addPawName(name) {
    if (!name) return;
    if (state.paws.names.indexOf(name) < 0) state.paws.names.push(name);
  }
  function awardPaws(kind) {
    const day = pawDay();
    if (day[kind]) return false;
    day[kind] = 1;
    state.paws.total += 1;
    state.paws.log.push({ kind, t: Date.now() });
    if (state.paws.log.length > 80) state.paws.log.splice(0, state.paws.log.length - 80);
    if (state.nickname) addPawName(state.nickname);
    savePaws();
    addBloomFlower();
    renderPawChip();
    if ($('#mPaws').classList.contains('open')) renderPaws();
    if (cloudOn()) {
      RH.Cloud.addPaws(kind, 1).then(total => {
        if (total == null || !state.paws) return;
        state.paws.total = total;
        savePaws();
        renderPawChip();
        if ($('#mPaws').classList.contains('open')) renderPaws();
      }).catch(e => cloudWarn('addPaws', e));
    }
    toast(t('paws.gain'));
    return true;
  }

  /* ---------- wildflowers that bloom with every pawprint ---------- */
  function addBloomFlower(zoneKey) {
    if (!meadow || !meadow.zones) return;
    const Z = zoneKey
      ? (U.ZONES[zoneKey] || U.ZONES.dog)
      : (state.space === 'meadow' ? (U.zoneAt(camera.position.x, camera.position.z) || U.ZONES[state.zone] || U.ZONES.dog) : (U.ZONES[state.zone] || U.ZONES.dog));
    const item = { zone: Z.key, i: state.bloom.items.length };
    state.bloom.items.push(item);
    U.save(U.KEYS.bloom, state.bloom);
    meadow.zones.addWildflower(item.zone, item.i);
  }
  function restoreBloom() {
    state.bloom = U.load(U.KEYS.bloom, { items: [] }) || { items: [] };
    if (!Array.isArray(state.bloom.items)) state.bloom.items = [];
    state.bloom.items.forEach((it, n) => {
      const m = meadow.zones.addWildflower(it.zone, it.i != null ? it.i : n);
      if (m) { m.userData.grow = 1; m.scale.setScalar(1.2); }
    });
  }

  /* ---------- family wall ---------- */
  function seedWall() {
    const out = {};
    Object.keys(RH.SEED_WALL).forEach(id => {
      out[id] = RH.SEED_WALL[id].map((p, i) => ({
        id: 's' + i, who: p.who, text: p.text,
        t: Date.now() + p.t * 3600 * 1000, replies: []
      }));
    });
    return out;
  }
  function wallFor(id) {
    if (!state.wall[id]) state.wall[id] = [];
    return state.wall[id];
  }
  function saveWall() { U.save(U.KEYS.wall, state.wall); }
  function wallNick() { return (state.nickname || '').trim() || t('wall.nick'); }

  /* ---------- the guardian rest corner ---------- */
  function seedRest() {
    return {
      posts: RH.SEED_REST.map((p, i) => ({
        id: 'r' + i, who: p.who, text: p.text,
        t: Date.now() + p.t * 3600 * 1000, candles: p.candles || 0,
        replies: (p.replies || []).map((r, j) => ({ who: r.who, text: r.text, t: Date.now() + r.t * 3600 * 1000 }))
      }))
    };
  }
  function saveRest() { U.save(U.KEYS.rest, state.rest); }

  /* ---------- the memory album ---------- */
  function albumFor(id) {
    if (!state.album[id]) state.album[id] = [];
    return state.album[id];
  }
  function saveAlbum() { U.save(U.KEYS.album, state.album); }
  function albumLimit() { return hasPass() ? Infinity : 3; }

  /* ---------- the Steady Pass ---------- */
  function hasPass() { return !!state.pass; }
  function passPlanKey() {
    if (!state.pass) return state.passChoice;
    return state.pass.plan === 'annual' ? 'annual' : 'monthly';
  }
  function passPlanName() { return t(passPlanKey() === 'annual' ? 'pass.annual' : 'pass.monthly'); }
  function passRenewISO() {
    if (!state.pass) return null;
    return state.pass.renew || state.pass.cancelAt || null;
  }
  function fmtShortDay(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d)) return '';
    if (state.lang === 'ko') return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return m[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }
  function addMonths(base, n) {
    const d = new Date(base.getTime());
    d.setMonth(d.getMonth() + n);
    return d;
  }
  function seedAlbum() {
    const out = {};
    Object.keys(RH.SEED_ALBUM).forEach(id => {
      out[id] = RH.SEED_ALBUM[id].map((p, i) => ({ id: 'a' + i, src: p.src, date: p.date, memo: p.memo, t: Date.now() - (i + 1) * 86400000 }));
    });
    return out;
  }

  /* a companion is looked up by its local id, or by the row id it has in the
     database (a memorial registered just now is still keyed locally) */
  function dogById(id) {
    if (!id) return undefined;
    return state.dogs.find(d => d.id === id) || state.dogs.find(d => d.remoteId === id);
  }

  /* ============================================================
     v5 — Pawlit: the real community (Supabase) beside the samples
     ============================================================ */

  function cloudOn() { return !!(RH.Cloud && RH.Cloud.configured); }

  function cloudWarn(where, e) {
    console.warn('[pawlit] ' + where + ' failed: ' + (e && e.message ? e.message : e));
  }

  function realDogs() { return state.dogs.filter(d => !d.demo); }
  function visibleDogs() { return state.dogs.filter(d => !d.demo || state.showDemo); }

  /* the real places come first; the sample companions sit after them */
  async function bootCloud() {
    if (!RH.Cloud) return null;
    try { state.cloudReady = !!RH.Cloud.init(); } catch (e) { cloudWarn('init', e); return null; }
    if (!state.cloudReady) return null;
    /* the account is optional: revive a stored sign-in, then carry the places
       this browser made onto the account before the hill is read back */
    try { await RH.Cloud.restoreSession(); } catch (e) { cloudWarn('restoreSession', e); }
    if (RH.Cloud.session) {
      try {
        const claimed = await RH.Cloud.claimMemorials();
        if (claimed) state.account.claimed = Number(claimed) || 0;
      } catch (e) { cloudWarn('claimMemorials', e); }
    }
    try {
      return await RH.Cloud.loadCommunity();
    } catch (e) {
      cloudWarn('loadCommunity', e);
      return null;
    }
  }

  function mergeCommunityDogs(community) {
    if (!community || !Array.isArray(community.memorials)) return 0;
    const photosBy = {};
    (community.photos || []).forEach(p => {
      if (!p || !p.memorial_id) return;
      (photosBy[p.memorial_id] = photosBy[p.memorial_id] || []).push(p);
    });
    const byRemote = new Map();
    state.dogs.forEach(d => { if (d.remoteId) byRemote.set(d.remoteId, d); });
    const fresh = [];
    const hidden = new Set();
    community.memorials.forEach(row => {
      if (!row || !row.id) return;
      const dog = RH.Cloud.toDog(row, photosBy[row.id] || [], (community.stats || {})[row.id], state.lang);
      if (!dog) return;
      /* who may see this place: everyone, an invited guest, or only the guardian */
      if (!canSeeDog(dog)) { hidden.add(row.id); return; }
      const local = byRemote.get(row.id);
      if (local) {
        const keepId = local.id, keepPos = local.pos;
        Object.assign(local, dog, { id: keepId, pos: keepPos });
        local.cloud = true;
        local.demo = false;
      } else {
        fresh.push(dog);
      }
    });
    if (hidden.size) {
      /* a place that became private (or invite-only) leaves this hill */
      state.dogs = state.dogs.filter(d => !(d.remoteId && hidden.has(d.remoteId)));
    }
    if (fresh.length) state.dogs = fresh.concat(state.dogs);
    state.community = community;
    /* real data first: samples are hidden until the visitor asks for them */
    if (state.demoPref === true) state.showDemo = true;
    else if (state.demoPref === false) state.showDemo = false;
    else state.showDemo = fresh.length === 0;
    return fresh.length;
  }

  function applyCloudDecor() {
    let touched = false;
    state.dogs.filter(d => d.cloud).forEach(d => {
      const D = decorFor(d.id);
      if (d.frameStyle) D.frameStyle = d.frameStyle;
      if (d.urnStyle) D.urnStyle = d.urnStyle;
      if (d.familyPhoto) D.photos.family = d.familyPhoto;
      if (d.memoryPhoto) D.photos.mini = d.memoryPhoto;
      touched = true;
      const albumRows = (d.photos || []).filter(p => (p.kind || '') === 'album' || Number(p.slot_idx) >= 3);
      if (albumRows.length) {
        state.album[d.id] = albumRows.map(p => ({
          id: p.id, remoteId: p.id, src: RH.Cloud.photoUrl(p),
          date: p.taken_on || '', memo: p.caption || '',
          t: p.created_at ? Date.parse(p.created_at) : Date.now()
        }));
      }
    });
    if (touched) { saveDecor(); saveAlbum(); }
  }

  function mergeCloudNotes(community) {
    if (!community || !Array.isArray(community.notes)) return;
    const gbNew = {}, wallNew = {}, restNew = [];
    community.notes.forEach(row => {
      if (!row || !row.id) return;
      const n = RH.Cloud.toNote(row);
      if (row.surface === 'rest') { restNew.push(n); return; }
      if (row.surface === 'wall') (wallNew[row.memorial_id] = wallNew[row.memorial_id] || []).push(n);
      else (gbNew[row.memorial_id] = gbNew[row.memorial_id] || []).push(n);
    });
    Object.keys(gbNew).forEach(id => {
      if (!dogById(id)) return;
      const gb = gbFor(id);
      const seen = new Set((gb.notes || []).map(n => n.remoteId || ''));
      gbNew[id].slice().reverse().forEach(n => { if (!seen.has(n.remoteId)) gb.notes.push(n); });
    });
    Object.keys(wallNew).forEach(id => {
      if (!dogById(id)) return;
      const list = wallFor(id);
      const seen = new Set(list.map(p => p.remoteId || ''));
      wallNew[id].slice().reverse().forEach(n => {
        if (seen.has(n.remoteId)) return;
        if (n.parentId) {
          const post = list.find(p => p.remoteId === n.parentId);
          if (post) { post.replies = post.replies || []; post.replies.push({ who: n.who, text: n.text, t: n.t }); return; }
        }
        list.push({ id: n.id, remoteId: n.remoteId, who: n.who, text: n.text, t: n.t, replies: [] });
      });
    });
    if (restNew.length) {
      const seen = new Set((state.rest.posts || []).map(p => p.remoteId || ''));
      restNew.slice().reverse().forEach(n => {
        if (seen.has(n.remoteId)) return;
        state.rest.posts.push({ id: n.id, remoteId: n.remoteId, who: n.who, text: n.text, t: n.t, candles: 0, replies: [] });
      });
    }
    saveGb(); saveWall(); saveRest();
  }

  function mergeCloudPaws(community) {
    if (!community || community.pawTotal == null || !state.paws) return;
    state.paws.total = Number(community.pawTotal) || 0;
    U.save(U.KEYS.paws, state.paws);
    renderPawChip();
  }

  /* live updates: candles, notes, the shared pawprint counter */
  function subscribeCloud() {
    if (!cloudOn()) return;
    try {
      RH.Cloud.subscribePaws(payload => {
        const rec = payload && payload.record;
        if (!rec || rec.total_paws == null || !state.paws) return;
        state.paws.total = Number(rec.total_paws) || 0;
        renderPawChip();
        if ($('#mPaws').classList.contains('open')) renderPaws();
      });
      RH.Cloud.subscribeCandles(payload => {
        const rec = payload && payload.record;
        if (!rec || !rec.memorial_id) return;
        if (RH.Cloud.wasMine(rec.id)) return;
        const dog = dogById(rec.memorial_id);
        if (!dog) return;
        dog.candleCount = (Number(dog.candleCount) || 0) + 1;
        if (state.easelDogId === dog.id) renderEaselPanel();
      });
      RH.Cloud.subscribeNotes(payload => {
        const rec = payload && payload.record;
        if (!rec || !rec.id || rec.surface === 'rest') return;
        const dogId = rec.memorial_id;
        if (!dogId || !dogById(dogId)) return;
        const n = RH.Cloud.toNote(rec);
        if (rec.surface === 'wall') {
          const list = wallFor(dogId);
          if (list.some(p => p.remoteId === n.remoteId)) return;
          if (n.parentId) {
            const post = list.find(p => p.remoteId === n.parentId);
            if (post) { post.replies = post.replies || []; post.replies.push({ who: n.who, text: n.text, t: n.t }); saveWall(); renderWall(dogId); return; }
          }
          list.push({ id: n.id, remoteId: n.remoteId, who: n.who, text: n.text, t: n.t, replies: [] });
          saveWall();
          renderWall(dogId);
          if (state.nicheId === dogId) renderNicheWall();
          return;
        }
        const gb = gbFor(dogId);
        if ((gb.notes || []).some(x => x.remoteId === n.remoteId)) return;
        gb.notes.push(n);
        saveGb();
        if (state.activeId === dogId) renderGuestbook(dogId);
        if (state.nicheId === dogId) renderNichePanel();
      });
    } catch (e) { cloudWarn('subscribe', e); }
  }

  /* v8 — a new heart-mailbox letter arrives while the sheet is open */
  function subscribeLettersLive() {
    if (!cloudOn() || !RH.Cloud.subscribeLetters) return;
    RH.Cloud.subscribeLetters(payload => {
      const rec = payload && payload.record;
      if (!rec || !rec.id || !rec.memorial_id) return;
      const dog = dogById(rec.memorial_id);
      if (!dog) return;
      const list = mailboxFor(dog.id);
      if (list.some(l => l.remoteId === rec.id)) return;
      list.push(RH.Cloud.toLetter(rec));
      saveMailbox();
      renderMailboxButton(dog.id);
      if (state.mailboxDogId === dog.id && $('#mMailbox').classList.contains('open')) renderMailbox();
    });
  }

  /* pushing a change made here to the shared copy — quietly, never blocking */
  function cloudSaveDog(dog, patch) {
    if (!cloudOn() || !dog || !dog.remoteId) return;
    RH.Cloud.updateMemorial(dog.remoteId, patch).catch(e => cloudWarn('updateMemorial', e));
  }

  function cloudAddNote(dog, surface, text, extra) {
    if (!cloudOn() || !dog || !dog.remoteId) return;
    /* the second net: even a caller that forgot to mask cannot store a number */
    const safe = maskBeforeSave(text, { quiet: true });
    RH.Cloud.addNote(Object.assign({
      memorialId: dog.remoteId, surface: surface,
      authorLabel: (extra && extra.authorLabel) || (state.nickname || '').trim() || t('guest.you'),
      message: safe
    }, extra || {})).then(row => {
      if (row && row.id) {
        const note = (extra && extra.onLocal) || null;
        if (note) note.remoteId = row.id;
      }
    }).catch(e => cloudWarn('addNote', e));
  }

  /* ---------- 텍스트 마스킹 — 저장 전에 한 번 (2026-12-05) ----------
     글·댓글·쪽지 어디서든 연락처로 보이는 것은 가리고, 가렸다고 한 줄 알린다. */
  function maskBeforeSave(raw, opts) {
    const s = raw == null ? '' : String(raw);
    if (!RH.Privacy || !RH.Privacy.mask) return s;
    const r = RH.Privacy.mask(s);
    if (r.masked && !(opts && opts.quiet)) toast(RH.Privacy.maskNote(r.hits, state.lang));
    return r.text;
  }

  /* ---------- demo companions, clearly marked ---------- */
  function renderRailCounts() {
    const real = realDogs().length;
    const demo = state.dogs.length - real;
    const el = $('#railCounts');
    if (el) el.textContent = t('rail.counts', { real: real, demo: demo });
    const btn = $('#demoToggle');
    if (!btn) return;
    btn.classList.toggle('is-on', !!state.showDemo);
    btn.setAttribute('aria-pressed', state.showDemo ? 'true' : 'false');
    btn.title = state.showDemo ? t('rail.hideDemo') : t('rail.showDemo');
    const lbl = btn.querySelector('[data-i18n]');
    if (lbl) lbl.textContent = state.showDemo ? t('rail.hideDemo') : t('rail.showDemo');
  }

  function applyDemoVisibility() {
    state.dogs.forEach(d => {
      if (!d.demo) return;
      const agent = state.agents.get(d.id);
      if (agent) agent.group.visible = !!state.showDemo;
      if (meadow && meadow.zones && meadow.zones.trees[d.id]) meadow.zones.trees[d.id].obj.visible = !!state.showDemo;
      const N = sanctuary && sanctuary.niches ? sanctuary.niches.find(n => n.dogId === d.id) : null;
      if (N && N.group) N.group.visible = !!state.showDemo && (N.hall === sanctuary.hallId);
    });
    if (state.petCard) {
      const dog = dogById(state.petCard.id);
      if (dog && dog.demo && !state.showDemo) hidePetCard();
    }
    renderRail();
  }

  function toggleDemo() {
    state.showDemo = !state.showDemo;
    state.demoPref = state.showDemo;
    savePrefs();
    applyDemoVisibility();
    toast(t(state.showDemo ? 'rail.showDemo' : 'rail.hideDemo'));
  }

  /* ---------- toast ---------- */
  function toast(msg) {
    const wrap = $('#toastWrap');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    while (wrap.children.length >= 3) wrap.removeChild(wrap.firstChild);
    wrap.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 420); }, 2600);
    const live = $('#live'); if (live) live.textContent = msg;
  }

  /* ============================================================
     v10 — 선택형 로그인 (an optional account)

     The hill asks nobody to sign up; every act still works without it.
     Signing in is only for a guardian who wants the companions they
     placed to follow them to another phone or computer.
     ============================================================ */

  function accountSession() { return (RH.Cloud && RH.Cloud.session) || null; }
  function accountSignedIn() { return !!accountSession(); }
  function accountEmail() { const s = accountSession(); return (s && s.email) || ''; }

  function authRedirectUrl() {
    try { return window.location.origin + window.location.pathname; } catch (e) { return undefined; }
  }

  function renderAccount() {
    const btn = $('#btnAccount');
    if (!btn) return;
    const email = accountEmail();
    const signed = accountSignedIn();
    btn.classList.toggle('is-signed', signed);
    const mail = $('#acChipMail');
    const label = btn.querySelector('.ac-label');
    if (mail) { mail.textContent = email; mail.hidden = !signed || !email; }
    if (label) { label.hidden = signed; label.textContent = t('account.open'); }
    const who = signed ? (email || t('account.signedInPlain')) : t('account.open');
    btn.setAttribute('aria-label', signed ? t('account.signedInAria', { email: who }) : who);
    btn.title = who;
    renderAccountSheet();
  }

  function renderAccountSheet() {
    if (!$('#mAccount')) return;
    const st = state.account;
    const signed = accountSignedIn();
    const view = signed ? 'in' : (st.view === 'sent' ? 'sent' : 'form');
    const form = $('#acForm'), sent = $('#acSent'), inn = $('#acIn');
    if (form) form.hidden = view !== 'form';
    if (sent) sent.hidden = view !== 'sent';
    if (inn) inn.hidden = view !== 'in';
    /* signed in, the kicker and the pitch describe the account, not the offer */
    const kicker = $('#acKicker');
    if (kicker) kicker.textContent = t(signed ? 'account.signedInPlain' : 'account.kicker');
    const sub = $('#acSub');
    if (sub) sub.textContent = t(signed ? 'account.inSub' : (st.gate ? 'gate.sub' : 'account.sub'));
    const gateEl = $('#acGate');
    const showGate = !signed && !!st.gate;
    if (gateEl) {
      gateEl.hidden = !showGate;
      gateEl.textContent = showGate ? t('gate.note') : '';
    }
    /* the way into registration speaks in the hill's own warm paper */
    document.body.classList.toggle('acct-gate', showGate);
    const kakaoOn = !!(RH.Cloud && RH.Cloud.kakaoEnabled);
    const kakao = $('#acKakao'), or = $('#acOr');
    if (kakao) kakao.hidden = !kakaoOn;
    if (or) or.hidden = !kakaoOn;
    const send = $('#acSend');
    if (send) send.disabled = !!st.busy;
    const sendLabel = send && send.querySelector('span');
    if (sendLabel) sendLabel.textContent = t(st.busy ? 'account.sending' : 'account.send');
    const sentLine = $('#acSentLine');
    if (sentLine) sentLine.textContent = t('account.sent', { email: st.email || '' });
    const shown = $('#acEmailShown');
    if (shown) shown.textContent = accountEmail() || t('account.signedInPlain');
    const err = $('#acError');
    if (err) { err.hidden = !st.error; err.textContent = st.error || ''; }
    const input = $('#acEmail');
    if (input && !input.value && st.email) input.value = st.email;
  }

  function openAccount() {
    state.account.error = '';
    if (!RH.Cloud || !RH.Cloud.configured) state.account.error = t('account.needCloud');
    if (!accountSignedIn() && state.account.view !== 'sent') state.account.view = 'form';
    if (accountSignedIn()) state.account.gate = false;
    renderAccount();
    openModalEl($('#mAccount'));
    const input = $('#acEmail');
    if (input && !accountSignedIn() && state.account.view === 'form') {
      setTimeout(() => { try { if (window.innerWidth > 780) input.focus(); } catch (e) {} }, 320);
    }
  }

  /* v11 — 등록은 로그인한 보호자만. 둘러보기와 촛불은 그대로 열려 있어요. */
  function needsAccountForRegister() {
    return !!(RH.Cloud && RH.Cloud.configured) && !accountSignedIn();
  }
  function openAccountGate() {
    state.account.after = 'register';
    state.account.gate = true;
    try { sessionStorage.setItem('rh.after', 'register'); } catch (e) {}
    openAccount();
  }
  function resumeAfterAccount() {
    if (!accountSignedIn()) return;
    let after = state.account.after;
    try {
      if (!after) after = sessionStorage.getItem('rh.after');
      sessionStorage.removeItem('rh.after');
    } catch (e) {}
    state.account.after = null;
    state.account.gate = false;
    if (after === 'register') setTimeout(() => {
      if (!accountSignedIn()) return;
      const ac = $('#mAccount');
      if (ac && ac.classList.contains('open')) closeModal(ac);
      openRegisterSheet();
    }, 420);
  }

  async function submitAccount(resend) {
    const st = state.account;
    if (!RH.Cloud || !RH.Cloud.configured) { st.error = t('account.needCloud'); renderAccountSheet(); return; }
    const input = $('#acEmail');
    const email = String((resend ? st.email : (input && input.value)) || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      st.error = t('account.invalidEmail');
      renderAccountSheet();
      if (input && !resend) { try { input.focus(); } catch (e) {} }
      return;
    }
    st.email = email;
    st.error = '';
    st.busy = true;
    renderAccountSheet();
    try {
      await RH.Cloud.signInWithEmail(email, authRedirectUrl());
      st.busy = false;
      st.view = 'sent';
      renderAccountSheet();
    } catch (e) {
      st.busy = false;
      const status = e && e.status;
      st.error = status === 429 ? t('account.rateLimited')
        : (status === 400 || status === 422 ? t('account.invalidEmail') : t('account.sendFailed'));
      cloudWarn('signInWithEmail', e);
      renderAccountSheet();
    }
  }

  async function startKakao() {
    if (!RH.Cloud || !RH.Cloud.configured) return;
    state.account.error = '';
    renderAccountSheet();
    try {
      await RH.Cloud.signInWithKakao(authRedirectUrl());
    } catch (e) {
      state.account.error = t('account.sendFailed');
      cloudWarn('signInWithKakao', e);
      renderAccountSheet();
    }
  }

  /* ---------- 계정 삭제 = 실제 파기 (2026-12-05) ----------
     Two taps, then the rows, the photos, the storage files and this browser's
     copy all go. The promise in the policy is exactly this function. */
  function resetDeleteConfirm() {
    const box = $('#acDeleteConfirm');
    const start = $('#btnDeleteStart');
    const status = $('#acDeleteStatus');
    if (box) box.hidden = true;
    if (start) start.hidden = false;
    if (status) { status.hidden = true; status.textContent = ''; status.classList.remove('is-error'); }
  }

  async function deleteEverything() {
    const go = $('#btnDeleteGo');
    const status = $('#acDeleteStatus');
    if (go) { go.disabled = true; go.textContent = t('acct.deleting'); }
    if (status) { status.hidden = false; status.classList.remove('is-error'); status.textContent = t('acct.deleting'); }
    let result = { memorials: 0, storage: 0, errors: [], authDeleted: false, configured: false };
    try {
      if (RH.Cloud && RH.Cloud.deleteAccount) result = await RH.Cloud.deleteAccount();
    } catch (e) {
      result.errors = (result.errors || []).concat(['cloud']);
    }
    /* this browser's own copy: the device token, the draft dogs, the notes */
    try {
      if (RH.Cloud && RH.Cloud.signOut) { try { await RH.Cloud.signOut(); } catch (e) {} }
      const kill = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.indexOf('rh.') === 0) kill.push(k);
        }
      } catch (e) {}
      kill.forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
      try { sessionStorage.clear(); } catch (e) {}
    } catch (e) { result.errors.push('local'); }
    const failed = (result.errors || []).filter(k => k !== 'auth');
    if (status) {
      if (failed.length) {
        status.classList.add('is-error');
        status.textContent = t('acct.failed');
      } else {
        status.textContent = result.configured ? t('acct.deleted') : t('acct.deletedLocal');
      }
    }
    if (go) { go.disabled = false; go.textContent = t('acct.deleteGo'); }
    if (!failed.length) setTimeout(() => { try { window.location.reload(); } catch (e) {} }, 1400);
  }

  async function signOutAccount() {
    if (!RH.Cloud) return;
    try { await RH.Cloud.signOut(); } catch (e) { cloudWarn('signOut', e); }
    state.account.view = 'form';
    state.account.error = '';
    state.account.claimed = 0;
    renderAccount();
    renderRail();
    if (state.activeId && $('#mMemorial') && $('#mMemorial').classList.contains('open')) fillMemorial(state.activeId);
    if (state.relayId) renderRelay(state.relayId);
    toast(t('account.loggedOut'));
  }

  /* a sign-in link comes back to this page; say hello once, then forget it */
  function greetAccount() {
    if (!RH.Cloud || !RH.Cloud.authReturn) return;
    const came = RH.Cloud.authReturn;
    RH.Cloud.authReturn = null;
    if (came === 'error') {
      state.account.view = 'form';
      state.account.error = t('account.authError');
      setTimeout(() => toast(t('account.authError')), 1300);
      return;
    }
    state.account.view = 'in';
    state.account.email = accountEmail() || state.account.email;
    const email = accountEmail();
    setTimeout(() => {
      if (email) toast(t('account.signedInToast', { email: email }));
      if (state.account.claimed) setTimeout(() => toast(t('account.claimed', { n: state.account.claimed })), 950);
    }, 1300);
    resumeAfterAccount();
  }

  /* ---------- boot ---------- */
  async function boot() {
    /* an invitation skips the intro — the guest came to see one companion */
    const invited = inviteFromLocation();
    if (invited) {
      state.inviteId = invited;
      document.body.classList.remove('is-intro');
    }
    loadPrefs();
    state.audioOn = false;
    seedGuestbook();
    setupRenderer();
    setupUI();

    meadow = new RH.Meadow();
    sanctuary = new RH.Sanctuary();

    // the real community first (empty until Supabase is configured)
    const community = await bootCloud();

    // sample companions — fictional, and marked as such in the lists
    RH.SAMPLE_DOGS.forEach(d => {
      state.dogs.push(Object.assign({}, d, {
        photo: d.photo || ('assets/dog-' + d.id + '.jpg'),
        custom: false,
        demo: true
      }));
    });
    // saved companions — the ones this browser placed
    const mine = U.load(U.KEYS.dogs, []);
    (Array.isArray(mine) ? mine : []).forEach(d => state.dogs.push(Object.assign({ custom: true, demo: false, energy: 0.9 }, d)));

    // the shared memorials come before the samples
    if (community) mergeCommunityDogs(community);

    /* a guardian who just followed a sign-in link came back for their own
       companions — the welcome screen would only stand in the way */
    if (RH.Cloud && RH.Cloud.authReturn === 'signed-in') document.body.classList.remove('is-intro');

    // saved outfits, pawprints, wall, rest corner, album
    state.outfits = U.load(U.KEYS.outfits, {}) || {};
    state.paws = loadPaws();
    state.relay = loadRelay();
    state.wall = U.load(U.KEYS.wall, null) || seedWall();
    U.save(U.KEYS.wall, state.wall);
    state.rest = U.load(U.KEYS.rest, null) || seedRest();
    U.save(U.KEYS.rest, state.rest);
    state.album = U.load(U.KEYS.album, null) || seedAlbum();
    U.save(U.KEYS.album, state.album);
    state.dogs.forEach(d => {
      d.species = d.species || 'dog';
      d.memorial = d.memorial || 'both';
      d.outfit = state.outfits[d.id] || 'none';
      if (!d.hall) d.hall = RH.HALLS[state.dogs.indexOf(d) % RH.HALLS.length].id;
      d.hall = RH.hallKey(d.hall);
    });

    // saved niche decor (frame / urn finish, keepsakes, uploaded photos)
    state.decor = U.load(U.KEYS.decor, {}) || {};
    state.habits = U.load(U.KEYS.habits, {}) || {};
    state.dogs.forEach(d => {
      const D = decorFor(d.id);
      if (D.photos && D.photos.dog) d.photo = D.photos.dog;
      if (D.photos && D.photos.family) d.familyPhoto = D.photos.family;
    });

    // the shared copy settles in: niche finishes, album, notes, pawprints
    if (community) {
      applyCloudDecor();
      mergeCloudNotes(community);
      mergeCloudPaws(community);
    }

    applyTime(localTimeName(), true);
    startTimeFollow();
    applyI18n();
    greetAccount();
    handleCheckoutReturn();
    setSeason(state.season, { silent: true, instant: true });
    seedMailbox();
    applyFestive(null, { silent: true, instant: true });
    applyWeatherMode(state.wxMode, { silent: true, instant: true });
    /* the weather keeps following the sky, quietly, a few times an hour */
    setInterval(() => {
      if (state.wxMode === 'actual' && document.visibilityState !== 'hidden') refreshActualWeather({ force: true });
    }, 20 * 60 * 1000);
    state.easel = loadEasel();
    updateEaselChip();

    // fonts first so canvas labels are crisp
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}

    // images
    await Promise.all(state.dogs.map(async d => {
      try { d.img = await U.loadImage(d.photo); } catch (e) { d.img = null; }
      return d;
    }));

    // build meadow dogs
    state.dogs.forEach((dog, i) => {
      const agent = meadow.addDog(dog);
      agent.group.scale.setScalar(dog.custom ? 1.15 : 1.2);
      state.agents.set(dog.id, agent);
      if (dog.img && dog.custom) meadow.attachBadge(agent, dog.img, dog);
    });

    // two companions walk over to greet each other as the visitor arrives
    const list = state.dogs.map(d => state.agents.get(d.id)).filter(Boolean);
    if (list.length >= 4) {
      [0, 2].forEach((i, k) => {
        const a = list[i], b = list[i + 1];
        if (!a || !b) return;
        a.partner = b; a.state = 'seek'; a.timer = 20;
        b.partner = a; b.state = 'idle'; b.timer = 0.4 + k * 0.6;
      });
    }

    // the guardian who walks beside them
    if (meadow.guardian) {
      meadow.guardianFollow = !!state.walkFollow;
      meadow.guardian.setFollow(state.walkFollow);
      const first = state.dogs[0] ? state.agents.get(state.dogs[0].id) : null;
      if (first) {
        meadow.guardian.setFocus(first);
        state.walkPetId = state.dogs[0].id;
        meadow.guardian.pos.set(first.pos.x + 1.3, first.pos.y + 1.1);
        meadow.guardian.grounded = U.terrainH(meadow.guardian.pos.x, meadow.guardian.pos.y);
        meadow.guardian.group.position.set(meadow.guardian.pos.x, meadow.guardian.grounded, meadow.guardian.pos.y);
      }
    }
    updateWalkChip();

    // niches — only for companions remembered in the sanctuary
    state.dogs.forEach(dog => {
      if (dog.memorial === 'tree') return;
      const N = sanctuary.addNiche(dog);
      const D = decorFor(dog.id);
      sanctuary.setFrameStyle(N, D.frameStyle);
      sanctuary.setUrnStyle(N, D.urnStyle);
      sanctuary.applyDecor(N, D.items);
      if (dog.img) {
        N.frameTexture = U.photoTexture(dog.img);
        sanctuary.setFrameTexture(N, N.frameTexture);
      }
      applyPhotoVisibility(N, dog);
    });

    // memory trees in the meadow where each companion plays
    state.dogs.forEach(dog => {
      if (dog.memorial === 'niche') return;
      meadow.zones.plantTree(dog);
    });

    // today's easel, on one side of the sanctuary
    updateEasel();
    applyHall(state.hall, { silent: true, toast: false });
    renderHallBar();
    // blossoms from water given on earlier days
    Object.keys(state.paws.water || {}).forEach(id => {
      const w = state.paws.water[id];
      if (w && meadow.zones.trees[id]) meadow.zones.waterTree(id, (w.level || 1));
    });

    // wildflowers that already bloomed
    restoreBloom();
    // the flowers friends opened by visiting
    restoreInviteFlowers();

    // uploaded photos kept from a previous visit
    await Promise.all(state.dogs.map(async dog => {
      const N = sanctuary.niches.find(n => n.dogId === dog.id);
      const p = (decorFor(dog.id).photos) || {};
      if (!N) return;
      if (p.family) {
        const img = await U.loadImage(p.family).catch(() => null);
        if (img && N.familyMesh) { N.familyMesh.material.map = U.photoTexture(img); N.familyMesh.material.needsUpdate = true; }
      }
      if (p.mini) {
        const img = await U.loadImage(p.mini).catch(() => null);
        if (img) sanctuary.setMiniTexture(N, U.photoTexture(img));
      }
    }));

    // restore focus links
    window.addEventListener('resize', onResize);
    onResize();

    // cloud companions: their memory tree, their engraved urn, their place first
    state.dogs.filter(d => d.cloud).forEach(d => {
      if (d.treeLevel && meadow.zones.trees[d.id]) meadow.zones.waterTree(d.id, d.treeLevel);
      const N = sanctuary.niches.find(n => n.dogId === d.id);
      if (N && d.urnName && d.urnName !== d.name) sanctuary.refreshUrnName(N, d.urnName);
    });
    if (community) {
      applyDemoVisibility();
      subscribeCloud();
      subscribeLettersLive();
      renderRailCounts();
    }

    state.ready = true;
    $('#introNote').textContent = t('intro.dragHint');

    animate();
    exposeDebug();

    // an invitation opens the companion's memorial, then the candle
    if (state.inviteId) {
      setTimeout(() => openInvitation(state.inviteId), 320);
    }
  }

  function setupRenderer() {
    const canvas = $('#scene');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 1200);
    camera.rotation.order = 'YXZ';

    const startZ = window.innerWidth < 720 ? 11.5 : 6.5;
    const start = meadowStartPose();
    view.pos.set(start.x, U.terrainH(start.x, startZ) + 1.68, startZ);
    camera.position.copy(view.pos);
    camera.rotation.set(view.pitch, view.yaw, 0);

    raycaster = new THREE.Raycaster();
    clock = new THREE.Clock();
  }

  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 720 ? 70 : 56;
    camera.updateProjectionMatrix();
    if (preview) {
      const c = $('#dogPreview');
      const r = c.getBoundingClientRect();
      preview.renderer.setSize(r.width, r.height, false);
      preview.camera.aspect = r.width / Math.max(1, r.height);
      preview.camera.updateProjectionMatrix();
    }
    document.body.classList.toggle('show-touch', window.matchMedia('(hover: none)').matches);
  }

  function applyTime(name, instant) {
    state.time = name;
    document.body.classList.remove('theme-morning', 'theme-day', 'theme-sunset', 'theme-night');
    document.body.classList.add('theme-' + name);
    $$('#timeSeg button').forEach(b => b.classList.toggle('is-active', b.dataset.time === name));
    if (meadow) meadow.setTime(name, instant);
    if (sanctuary) sanctuary.setTime(name);
    savePrefs();
  }

  /* ---------- the hill keeps the visitor's own time ----------
     morning · day · sunset · night follow the device clock, so there is
     nothing to switch by hand. Noon in Seoul is noon on the hill. */
  function localTimeName(d) {
    const now = d || new Date();
    const h = now.getHours() + now.getMinutes() / 60;
    if (h >= 5 && h < 9) return 'morning';
    if (h >= 9 && h < 16.5) return 'day';
    if (h >= 16.5 && h < 19.5) return 'sunset';
    return 'night';
  }

  let timeManual = false;
  function followLocalTime() {
    if (timeManual) return;
    const want = localTimeName();
    if (want !== state.time) applyTime(want);
  }

  function startTimeFollow() {
    followLocalTime();
    setTimeout(followLocalTime, 1200);
    setInterval(followLocalTime, 60000);
  }

  /* ---------- UI wiring ---------- */
  /* v11 — 글씨 크기: 보통 · 크게 · 아주 크게, remembered on this device */
  const TEXT_SIZES = ['normal', 'large', 'xlarge'];
  function textSizeLabel(size) {
    return t(size === 'xlarge' ? 'type.xlarge' : size === 'large' ? 'type.large' : 'type.normal');
  }
  function applyTextSize(size, opts) {
    const s = TEXT_SIZES.indexOf(size) >= 0 ? size : 'normal';
    const done = { ...opts };
    state.textSize = s;
    const html = document.documentElement;
    TEXT_SIZES.forEach(k => html.classList.toggle('text-' + k, k === s));
    const btn = $('#textSizeBtn');
    if (btn) {
      btn.dataset.size = s;
      btn.setAttribute('aria-label', t('type.aria', { size: textSizeLabel(s) }));
      btn.title = t('type.aria', { size: textSizeLabel(s) });
      const plus = $('#textSizePlus');
      if (plus) plus.textContent = s === 'xlarge' ? '+' : s === 'large' ? '+' : '';
    }
    const chip = $('#textSizeChipLabel');
    if (chip) chip.textContent = textSizeLabel(s);
    if (!done.silent) {
      savePrefs();
      if (done.toast !== false) toast(t('type.changed', { size: textSizeLabel(s) }));
    }
  }
  function cycleTextSize() {
    const i = TEXT_SIZES.indexOf(state.textSize || 'normal');
    applyTextSize(TEXT_SIZES[(i + 1) % TEXT_SIZES.length]);
  }

  function setupUI() {
    $$('#langSeg button').forEach(b => b.addEventListener('click', () => {
      state.lang = b.dataset.lang; savePrefs(); applyI18n();
    }));

    const tsBtn = $('#textSizeBtn');
    if (tsBtn) tsBtn.addEventListener('click', cycleTextSize);
    const tsChip = $('#textSizeChip');
    if (tsChip) tsChip.addEventListener('click', cycleTextSize);
    applyTextSize(state.textSize || 'normal', { silent: true });

    /* v10 — the optional account */
    const btnAccount = $('#btnAccount');
    if (btnAccount) btnAccount.addEventListener('click', openAccount);
    const acForm = $('#acForm');
    if (acForm) acForm.addEventListener('submit', e => { e.preventDefault(); submitAccount(false); });
    const acResend = $('#acResend');
    if (acResend) acResend.addEventListener('click', () => submitAccount(true));
    const acSignOut = $('#acSignOut');
    if (acSignOut) acSignOut.addEventListener('click', signOutAccount);
    const delStart = $('#btnDeleteStart');
    if (delStart) delStart.addEventListener('click', () => {
      resetDeleteConfirm();
      const box = $('#acDeleteConfirm');
      const start = $('#btnDeleteStart');
      if (box) box.hidden = false;
      if (start) start.hidden = true;
    });
    const delCancel = $('#btnDeleteCancel');
    if (delCancel) delCancel.addEventListener('click', resetDeleteConfirm);
    const delGo = $('#btnDeleteGo');
    if (delGo) delGo.addEventListener('click', deleteEverything);
    const acKakao = $('#acKakao');
    if (acKakao) acKakao.addEventListener('click', startKakao);

    $$('.space-tab').forEach(tab => tab.addEventListener('click', () => {
      if (tab.dataset.space === 'sanctuary') enterSanctuary();
      else leaveSanctuary();
    }));

    $('#btnEnter').addEventListener('click', enterWorld);
    $('#btnPlace').addEventListener('click', openRegister);
    $('#btnList').addEventListener('click', () => $('#dogRail').classList.toggle('is-open'));
    $('#railClose').addEventListener('click', () => $('#dogRail').classList.remove('is-open'));
    $('#demoToggle').addEventListener('click', toggleDemo);

    // the public contact address lives in one place (js/supabase-config.js)
    const mail = $('#supportMail');
    if (mail) {
      const addr = (RH.Cloud && RH.Cloud.support) || (RH.BRAND && RH.BRAND.support) || '';
      if (addr) { mail.textContent = addr; mail.href = 'mailto:' + addr; }
    }
    $('#btnPass').addEventListener('click', openPass);
    $('#doorPrompt').addEventListener('click', enterSanctuary);

    // zones — quick jumps
    $$('#zoneBar .zone-chip').forEach(b => b.addEventListener('click', () => jumpToZone(b.dataset.zone)));

    // one quiet tray for the little comforts beside the companion
    const toolToggle = $('#toolToggle');
    const toolTray = $('#toolTray');
    if (toolToggle && toolTray) {
      const setTray = (open) => {
        toolTray.hidden = !open;
        toolToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toolToggle.classList.toggle('is-on', open);
      };
      toolToggle.addEventListener('click', (e) => { e.stopPropagation(); setTray(toolTray.hidden); });
      toolTray.addEventListener('click', (e) => { if (e.target.closest('.tray-item')) setTray(false); });
      document.addEventListener('click', (e) => {
        if (!toolTray.hidden && !toolTray.contains(e.target) && e.target !== toolToggle) setTray(false);
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setTray(false); });
      setTray(false);
    }

    // pawprints, rest corner, music box
    $('#pawChip').addEventListener('click', openPaws);
    $('#btnRest').addEventListener('click', openRest);
    /* v12 — 온기 정원: the story greenhouse on the hill */
    const shareTray = $('#btnShareRoom');
    if (shareTray) shareTray.addEventListener('click', openShare);
    const shareDock = $('#btnShareRoom2');
    if (shareDock) shareDock.addEventListener('click', openShare);
    const sharePromptBtn = $('#sharePrompt');
    if (sharePromptBtn) sharePromptBtn.addEventListener('click', openShare);
    if (RH.Share) {
      RH.Share.mount({
        openModal: openModalEl,
        closeModal: closeModal,
        toast: toast,
        award: () => awardPaws('share'),
        awardNote: () => awardPaws('shareNote'),
        lang: () => state.lang,
        nickname: () => state.nickname,
        myDogs: () => state.dogs.filter(d => !d.demo)
      });
    }
    $('#btnAudio').addEventListener('click', toggleAudio);
    $('#walkChip').addEventListener('click', toggleWalk);

    // v4 — seasons & anniversaries, a note, today's easel, the candle
    $('#seasonChip').addEventListener('click', openSeason);
    $$('#seasonGrid .season-opt').forEach(b => b.addEventListener('click', () => {
      setSeason(b.dataset.season, { note: true });
      closeModal($('#mSeason'));
    }));
    $('#seasonNoteOpen').addEventListener('click', () => {
      closeModal($('#mSeason'));
      openWish(null);
    });
    $('#wishClose').addEventListener('click', hideWish);
    $('#wishX').addEventListener('click', hideWish);
    $('#wishMemorial').addEventListener('click', () => {
      const id = state.wish && state.wish.dogId;
      hideWish();
      if (!id) return;
      if (state.space === 'sanctuary' && sanctuary.niches.find(n => n.dogId === id)) focusNiche(id);
      else openMemorial(id);
    });
    $('#btnCandle').addEventListener('click', openCandle);
    $('#candleClose').addEventListener('click', closeCandle);
    $('#candleMusic').addEventListener('click', toggleCandleMusic);
    $('#easelChip').addEventListener('click', () => openEasel());
    $('#easelClose').addEventListener('click', closeEasel);
    $('#easelLightBtn').addEventListener('click', lightEasel);
    $('#easelMemorial').addEventListener('click', () => {
      const id = state.easelDogId;
      closeEasel();
      if (!id) return;
      if (sanctuary.niches.find(n => n.dogId === id)) focusNiche(id);
      else openMemorial(id);
    });
    $('#memHabitEdit').addEventListener('click', () => {
      const dog = dogById(state.activeId);
      if (!dog) return;
      const form = $('#memHabitForm');
      form.hidden = false;
      const inp = $('#memHabitInput');
      inp.value = habitOf(dog);
      inp.focus();
    });
    $('#memHabitCancel').addEventListener('click', () => { $('#memHabitForm').hidden = true; });
    $('#memHabitForm').addEventListener('submit', e => {
      e.preventDefault();
      setHabit(state.activeId, $('#memHabitInput').value);
    });

    // v8 — the weather outside, the heart mailbox, a night of lights
    $$('#wxGrid [data-wx]').forEach(b => b.addEventListener('click', () => applyWeatherMode(b.dataset.wx)));
    const wxOpen = $('#weatherNoteOpen');
    if (wxOpen) wxOpen.addEventListener('click', openSeason);
    const wxCalm = $('#weatherNoteCalm');
    if (wxCalm) wxCalm.addEventListener('click', () => applyWeatherMode('calm'));
    const festiveChip = $('#festiveChip');
    if (festiveChip) festiveChip.addEventListener('click', toggleFestive);
    $$('#festiveSeg [data-fest]').forEach(b => b.addEventListener('click', () => applyFestive(b.dataset.fest, { silent: true })));
    const mbOpen = $('#btnMailboxOpen');
    if (mbOpen) mbOpen.addEventListener('click', () => openMailbox(state.activeId));
    const mbNiche = $('#btnNicheMailbox');
    if (mbNiche) mbNiche.addEventListener('click', () => openMailbox(state.nicheId));
    const mbEasel = $('#easelMailbox');
    if (mbEasel) mbEasel.addEventListener('click', () => {
      const id = state.easelDogId;
      closeEasel();
      openMailbox(id, true);
    });
    const mbSend = $('#mbSend');
    if (mbSend) mbSend.addEventListener('click', sendMailboxLetter);
    const mbInput = $('#mbInput');
    if (mbInput) {
      mbInput.addEventListener('input', updateLetterCount);
      mbInput.addEventListener('keydown', e => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); sendMailboxLetter(); }
      });
    }

    // sitting beside a companion
    $('#petCardStroke').addEventListener('click', () => { if (state.petCard) petCompanion(state.petCard.id, 'stroke'); });
    $('#petCardPat').addEventListener('click', () => { if (state.petCard) petCompanion(state.petCard.id, 'pat'); });
    $('#petCardMemorial').addEventListener('click', () => {
      const id = state.petCard && state.petCard.id;
      hidePetCard();
      if (id) openMemorial(id);
    });
    $('#petCardClose').addEventListener('click', hidePetCard);

    // the Steady Pass
    $$('#mPass [data-plan]').forEach(b => b.addEventListener('click', () => pickPlan(b.dataset.plan)));
    $('#btnCancelPass').addEventListener('click', cancelPass);

    // pawprint / adoption tabs
    $$('#mPaws [data-pawtab]').forEach(b => b.addEventListener('click', () => switchPawsTab(b.dataset.pawtab)));

    // memorial tabs
    $$('#mMemorial .mem-tab').forEach(b => b.addEventListener('click', () => {
      state.memTab = b.dataset.memtab;
      syncMemTabs();
      if (state.memTab === 'wall') renderWall(state.activeId);
    }));

    // family wall
    $('#wallForm').addEventListener('submit', e => { e.preventDefault(); submitWallPost('modal'); });
    $('#nicheWallForm').addEventListener('submit', e => { e.preventDefault(); submitWallPost('niche'); });
    $('#wallReplyCancel').addEventListener('click', () => { state.wallReply = null; renderWall(state.activeId); });

    // the guardian rest corner
    $('#restForm').addEventListener('submit', e => { e.preventDefault(); submitRest(); });

    // memory album
    $('#btnAlbum').addEventListener('click', () => openAlbum(state.activeId));
    $('#albumInput').addEventListener('change', onAlbumPhoto);
    $('#albumForm').addEventListener('submit', e => { e.preventDefault(); submitAlbumPhoto(); });
    $('#btnToSanctuary').addEventListener('click', () => {
      const id = state.activeId;
      closeModal($('#mMemorial'));
      enterSanctuary(id);
    });

    $$('[data-close]').forEach(b => b.addEventListener('click', () => {
      closeModal($('#' + b.dataset.close));
    }));
    $$('.modal').forEach(m => m.addEventListener('click', e => {
      if (e.target !== m) return;
      // the tap that opened the modal must not close it
      if (Date.now() - Number(m.dataset.opened || 0) < 600) return;
      closeModal(m);
    }));

    // memorial
    $$('#mMemorial [data-offer]').forEach(b => b.addEventListener('click', () => addOffering(state.activeId, b.dataset.offer, false)));
    $('#gbForm').addEventListener('submit', e => { e.preventDefault(); submitGuestNote(); });
    $('#btnKeepsake').addEventListener('click', () => downloadKeepsake(state.activeId));
    // v7 — invitation & the candle relay
    const relayOpen = $('#btnRelayOpen');
    if (relayOpen) relayOpen.addEventListener('click', () => openRelay(state.activeId));
    const inviteOpen = $('#btnInviteOpen');
    if (inviteOpen) inviteOpen.addEventListener('click', () => openInvite(state.activeId));
    const quietPat = $('#btnQuietPat');
    if (quietPat) quietPat.addEventListener('click', () => giveQuietPat(state.activeId));
    const relayForm = $('#relayForm');
    if (relayForm) relayForm.addEventListener('submit', e => { e.preventDefault(); submitRelay(); });
    /* the overseas refund promise, folded into a small sheet */
    const termsBtn = $('#btnTerms');
    if (termsBtn) termsBtn.addEventListener('click', () => openModalEl($('#mTerms')));
    const copyLink = $('#btnCopyLink');
    if (copyLink) copyLink.addEventListener('click', () => relayCopy($('#inviteLink').value, 'invite.copied'));
    const copyMsg = $('#btnCopyMsg');
    if (copyMsg) copyMsg.addEventListener('click', () => {
      const dog = dogById(state.inviteId);
      if (dog) relayCopy(inviteMessageFor(dog), 'invite.copied');
    });
    const shareBtn = $('#btnShareInvite');
    if (shareBtn) shareBtn.addEventListener('click', shareInvite);

    // register
    $('#regForm').addEventListener('submit', submitRegister);
    $('#photoInput').addEventListener('change', onPhotoPicked);
    $$('#mRegister [data-close]').forEach(b => b.addEventListener('click', closeRegister));

    // pass
    $$('#mPass [data-tier]').forEach(b => b.addEventListener('click', () => chooseTier(b.dataset.tier)));
    $('#btnCopyInvite').addEventListener('click', copyInvite);
    const licenseForm = $('#licenseForm');
    if (licenseForm) licenseForm.addEventListener('submit', submitLicense);
    $('#btnNicheReply') && $('#btnNicheReply').addEventListener('click', () => openReply(state.nicheId));
    $('#replyToMemorial') && $('#replyToMemorial').addEventListener('click', () => {
      const id = $('#mReply').dataset.dog || state.nicheId;
      closeModal($('#mReply'));
      if (state.space === 'sanctuary') closeNiche(true);
      openMemorial(id);
    });

    // niche panel
    $('#nicheClose').addEventListener('click', closeNiche);
    $('#btnStepBack').addEventListener('click', closeNiche);
    $('#nicheNoteForm') && $('#nicheNoteForm').addEventListener('submit', e => { e.preventDefault(); submitNicheNote(); });
    $('#nichePrev') && $('#nichePrev').addEventListener('click', () => stepNiche(-1));
    $('#nicheNext') && $('#nicheNext').addEventListener('click', () => stepNiche(1));
    $('#slotDogPhoto') && $('#slotDogPhoto').addEventListener('click', () => pickNichePhoto('dog'));
    $('#slotFamilyPhoto') && $('#slotFamilyPhoto').addEventListener('click', () => pickNichePhoto('family'));
    $('#slotMiniPhoto') && $('#slotMiniPhoto').addEventListener('click', () => pickNichePhoto('mini'));
    $('#nicheDogInput') && $('#nicheDogInput').addEventListener('change', e => onNichePhoto(e, 'dog'));
    $('#nicheFamilyInput') && $('#nicheFamilyInput').addEventListener('change', e => onNichePhoto(e, 'family'));
    $('#nicheMiniInput') && $('#nicheMiniInput').addEventListener('change', e => onNichePhoto(e, 'mini'));
    $('#decorDefault') && $('#decorDefault').addEventListener('click', () => resetDecor('default'));
    $('#decorClear') && $('#decorClear').addEventListener('click', () => resetDecor('clear'));

    // controls
    const canvas = $('#scene');
    let dragging = false, lastX = 0, lastY = 0, moved = 0, pid = null;

    canvas.addEventListener('pointerdown', e => {
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; pid = e.pointerId;
      try { canvas.setPointerCapture(pid); } catch (err) {}
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      view.yaw -= dx * 0.0031;
      view.pitch = clamp(view.pitch - dy * 0.0027, -1.1, 1.02);
      if (focusAnim.active) cancelFocus();
    });
    const endDrag = e => {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = '';
      if (moved < 7 && state.space === 'meadow' && state.ready) pickAt(e.clientX, e.clientY);
      if (moved < 7 && state.space === 'sanctuary' && state.ready) pickAt(e.clientX, e.clientY);
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    window.addEventListener('keydown', e => {
      const k = e.key.toLowerCase();
      keys[k] = true;
      if (k === 'escape') {
        if (candleState.open) { closeCandle(); return; }
        hideWish();
        closeEasel();
        closeTopModal();
        if (state.nicheId) closeNiche();
      }
      if (k === 'e' && state.space === 'meadow') {
        if (meadow.nearestShare && meadow.nearestShare(camera.position) < 7.5) openShare();
        else if (meadow.nearestDoor(camera.position) < 9) enterSanctuary();
      }
    });
    window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

    /* ---------- v13 — the bay bar and the place finder ---------- */
    const findBtn = $('#btnFindSeat');
    if (findBtn) findBtn.addEventListener('click', () => {
      const box = $('#seatFinder');
      if (box && box.classList.contains('is-on')) closeSeatFinder();
      else openSeatFinder();
    });
    const seatQuery = $('#seatQuery');
    if (seatQuery) {
      seatQuery.addEventListener('input', () => renderSeatResults(seatQuery.value));
      seatQuery.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const first = $('#seatList .sf-item');
          if (first) first.click();
        }
      });
    }
    const seatCloseBtn = $('#seatClose');
    if (seatCloseBtn) seatCloseBtn.addEventListener('click', closeSeatFinder);

    // touch pad
    $$('#dpad button').forEach(b => {
      const dir = b.dataset.move;
      const on = e => { e.preventDefault(); keys['__' + dir] = true; };
      const off = e => { e.preventDefault(); keys['__' + dir] = false; };
      b.addEventListener('pointerdown', on);
      b.addEventListener('pointerup', off);
      b.addEventListener('pointerleave', off);
      b.addEventListener('pointercancel', off);
    });

    document.body.classList.toggle('show-touch', window.matchMedia('(hover: none)').matches);
    window.addEventListener('beforeunload', () => {
      // stop drawing while the page goes away, so the next load is not starved
      state.paused = true;
      if (state.activeId) savePrefs();
    });
  }

  /* the camera starts here on the first paint; the sanctuary lets the visitor
     step back out onto exactly this front view of the hill */
  function meadowStartPose() {
    const z = window.innerWidth < 720 ? 11.5 : 6.5;
    return { x: 0.8, z: z, yaw: 0, pitch: -0.02 };
  }

  function enterWorld() {
    document.body.classList.remove('is-intro');
    const c = $('#scene');
    if (c) { c.focus && c.focus(); }
    if (state.space === 'meadow') toast(t('brand.tag'));
  }

  /* ---------- v11 — the halls of the columbarium ---------- */
  function hallSpaceLeft(hallId) {
    return Math.max(0, RH.SLOTS_PER_HALL - sanctuary.hallCount(hallId));
  }
  function firstHallWithSpace() {
    const open = RH.HALLS.find(h => hallSpaceLeft(h.id) > 0);
    return open ? open.id : RH.HALLS[0].id;
  }
  function capText(n) { return Number(n).toLocaleString('en-US'); }
  function renderHallBar() {
    const list = $('#hallList');
    if (!list || !sanctuary) return;
    const lang = state.lang === 'en' ? 'en' : 'ko';
    list.innerHTML = '';
    RH.HALLS.forEach(h => {
      const n = sanctuary.hallCount(h.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.hall = h.id;
      btn.className = 'hall-chip' + (state.hall === h.id ? ' is-active' : '') +
        (n >= RH.SLOTS_PER_HALL ? ' is-full' : '');
      btn.title = RH.hallName(h.id, state.lang) + ' · ' + capText(n) + '/' + capText(RH.SLOTS_PER_HALL);
      btn.setAttribute('aria-pressed', state.hall === h.id ? 'true' : 'false');
      const num = document.createElement('b');
      num.textContent = h.no[lang];
      const nm = document.createElement('em');
      nm.textContent = h[lang];
      const cnt = document.createElement('span');
      cnt.className = 'hc-count';
      cnt.textContent = capText(n) + '/' + capText(RH.SLOTS_PER_HALL);
      btn.appendChild(num); btn.appendChild(nm); btn.appendChild(cnt);
      btn.addEventListener('click', () => applyHall(h.id));
      list.appendChild(btn);
    });
    renderColBar();
  }

  /* ---------- v13 — the bays of the corridor ---------- */
  function renderColBar() {
    const list = $('#colList');
    if (!list) return;
    const C = RH.COLUMBARIUM;
    if (list.children.length !== C.bays) {
      list.innerHTML = '';
      for (let b = 0; b < C.bays; b++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.bay = String(b);
        btn.className = 'col-chip';
        btn.textContent = String.fromCharCode(65 + b);
        btn.title = String.fromCharCode(65 + b) + (state.lang === 'en' ? ' bay' : '열');
        btn.addEventListener('click', () => jumpToBay(b));
        list.appendChild(btn);
      }
    }
    markBayChip(state.bay);
  }

  function markBayChip(b) {
    const list = $('#colList');
    if (!list) return;
    Array.prototype.forEach.call(list.children, el => {
      el.classList.toggle('is-active', Number(el.dataset.bay) === b);
    });
  }

  function jumpToBay(b) {
    if (!sanctuary) return;
    closeNiche(true);
    const pose = sanctuary.bayPose(b);
    camera.position.copy(pose.pos);
    const d = new THREE.Vector3().subVectors(pose.look, pose.pos);
    view.yaw = Math.atan2(-d.x, -d.z);
    view.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    camera.rotation.set(view.pitch, view.yaw, 0);
    focusAnim.active = false;
    hidePetCard();
    state.bay = b;
    markBayChip(b);
    toast(t('col.arrive', { bay: String.fromCharCode(65 + b) }));
  }

  /* an empty place, tapped in the corridor */
  function pickSeat(idx) {
    const seats = sanctuary.hallSeat[sanctuary.hallId] || [];
    const dogId = seats[idx];
    if (dogId && dogById(dogId)) { focusNiche(dogId); return; }
    if (state.nicheId) closeNiche(true);
    sanctuary.highlightSeat(idx);
    toast(t('seat.empty', { seat: RH.seatLabel(idx, state.lang) }));
  }

  function goToSeat(idx) {
    if (!sanctuary) return;
    const c = RH.cellOf(idx);
    closeNiche(true);
    const px = c.side < 0 ? 0.62 : -0.62;
    camera.position.set(px, 1.62, c.z + 0.1);
    const d = new THREE.Vector3(c.x - px, c.y - 1.62, -0.1);
    view.yaw = Math.atan2(-d.x, -d.z);
    view.pitch = Math.asin(clamp(d.y / d.length(), -1, 1));
    camera.rotation.set(view.pitch, view.yaw, 0);
    focusAnim.active = false;
    state.bay = c.bay;
    markBayChip(c.bay);
    sanctuary.highlightSeat(idx);
  }

  /* ---------- v13 — find a place by name or by its number ---------- */
  function seatMatches(q) {
    const s = (q || '').trim();
    const out = [];
    if (!s) return out;
    const m = s.match(/^([a-jA-J])\s*[-–]?\s*(\d{1,3})$/);
    if (m) {
      const bay = m[1].toUpperCase().charCodeAt(0) - 65;
      const num = parseInt(m[2], 10);
      if (num >= 1 && num <= 100) {
        const idx = bay * 100 + (num - 1);
        const owner = (sanctuary.hallSeat[sanctuary.hallId] || [])[idx];
        out.push({ idx: idx, dogId: owner || null, name: owner ? (dogById(owner) || {}).name : null, mine: true });
      }
    }
    const low = s.toLowerCase();
    sanctuary.niches.forEach(n => {
      if (out.length >= 8) return;
      if (!n.dog) return;
      const names = [n.dog.name, n.dog.nameKo].filter(Boolean).map(x => String(x).toLowerCase());
      if (!names.some(x => x.indexOf(low) >= 0)) return;
      if (out.some(r => r.dogId === n.dogId)) return;
      out.push({ idx: n.index, dogId: n.dogId, name: n.dog.name, nameKo: n.dog.nameKo, hall: n.hall });
    });
    return out;
  }

  function renderSeatResults(q) {
    const list = $('#seatList');
    if (!list) return;
    list.innerHTML = '';
    const rows = seatMatches(q);
    if (!rows.length) {
      const p = document.createElement('p');
      p.className = 'sf-empty';
      p.textContent = q ? t('col.none') : '';
      list.appendChild(p);
      return;
    }
    rows.forEach(r => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sf-item';
      const nm = document.createElement('b');
      const shown = state.lang === 'ko' ? (r.nameKo || r.name) : (r.name || r.nameKo);
      nm.textContent = shown || t('seat.empty', { seat: RH.seatLabel(r.idx, state.lang) });
      const seat = document.createElement('span');
      const hallId = r.hall || sanctuary.hallId;
      seat.textContent = RH.hallName(hallId, state.lang) + ' · ' + RH.seatLabel(r.idx, state.lang);
      b.appendChild(nm);
      b.appendChild(seat);
      b.addEventListener('click', () => {
        if (hallId !== sanctuary.hallId) applyHall(hallId, { silent: true, toast: false });
        if (r.dogId) focusNiche(r.dogId);
        else goToSeat(r.idx);
        closeSeatFinder();
      });
      list.appendChild(b);
    });
  }

  function openSeatFinder() {
    const box = $('#seatFinder');
    if (!box) return;
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add('is-on'));
    const inp = $('#seatQuery');
    if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 60); }
    renderSeatResults('');
  }

  function closeSeatFinder() {
    const box = $('#seatFinder');
    if (!box) return;
    box.classList.remove('is-on');
    setTimeout(() => { if (!box.classList.contains('is-on')) box.hidden = true; }, 220);
  }

  function applyHall(hallId, opts) {
    if (!sanctuary) return;
    const o = opts || {};
    const id = sanctuary.setHall(hallId);
    state.hall = id;
    if (!o.silent) savePrefs();
    renderHallBar();
    if (state.nicheId) {
      const N = sanctuary.niches.find(n => n.dogId === state.nicheId);
      if (!N || N.hall !== id) closeNiche(true);
    }
    if (!o.silent) {
      /* a new hall opens from its own doorway, facing the corridor */
      closeSeatFinder();
      const e = sanctuary.entryPose();
      camera.position.copy(e.pos);
      const d = new THREE.Vector3().subVectors(e.look, e.pos);
      view.yaw = Math.atan2(-d.x, -d.z);
      view.pitch = Math.asin(clamp(d.y / d.length(), -1, 1));
      camera.rotation.set(view.pitch, view.yaw, 0);
      focusAnim.active = false;
      state.bay = -1;
      markBayChip(-1);
    }
    if (!o.silent && o.toast !== false) toast(t('hall.open', { name: RH.hallName(id, state.lang) }));
  }

  /* ---------- camera & space switching ---------- */
  function enterSanctuary(focusDogId) {
    if (state.space === 'sanctuary' && !focusDogId) return;
    hidePetCard();
    const fade = $('#fade');
    fade.classList.add('is-on');
    setTimeout(() => {
      state.space = 'sanctuary';
      document.body.classList.add('in-sanctuary');
      $$('.space-tab').forEach(b => b.classList.toggle('is-active', b.dataset.space === 'sanctuary'));
      $('#dogRail').classList.remove('is-open');
      const dp = $('#doorPrompt');
      if (dp) { dp.classList.remove('is-visible'); dp.hidden = true; }
      applyHall(state.hall, { silent: true });
      renderHallBar();
      state.bay = -1;
      markBayChip(-1);
      /* a phone's narrower frame steps a little closer to the places */
      camera.position.set(0, 1.66, window.innerWidth < 720 ? 8.7 : 10.6);
      view.yaw = 0; view.pitch = -0.02;
      view.pos.copy(camera.position);
      camera.rotation.set(view.pitch, view.yaw, 0);
      updateEaselChip();
      updateEasel();
      if (focusDogId) {
        setTimeout(() => { focusNiche(focusDogId); }, 120);
      } else {
        toast(t('san.title'));
      }
      fade.classList.remove('is-on');
    }, 520);
  }

  function leaveSanctuary() {
    if ( state.space === 'meadow') return;
    const fade = $('#fade');
    fade.classList.add('is-on');
    closeNiche(true);
    closeEasel();
    cancelFocus();
    hidePetCard();
    setTimeout(() => {
      state.space = 'meadow';
      document.body.classList.remove('in-sanctuary');
      updateEaselChip();
      $$('.space-tab').forEach(b => b.classList.toggle('is-active', b.dataset.space === 'meadow'));
      /* out of the hall, straight back to the front of the hill the visitor
         first walked into — never a side angle or a half-turned view */
      const start = meadowStartPose();
      camera.position.set(start.x, U.terrainH(start.x, start.z) + 1.68, start.z);
      view.pos.copy(camera.position);
      view.yaw = start.yaw; view.pitch = start.pitch;
      camera.rotation.set(view.pitch, view.yaw, 0);
      state.focus = null;
      focusGuardian(firstPetOfZone(state.zone));
      fade.classList.remove('is-on');
    }, 520);
  }

  function cancelFocus() {
    focusAnim.active = false;
  }

  /* ---------- travelling between the three meadows ---------- */
  function jumpToZone(key) {
    const Zn = U.ZONES[key];
    if (!Zn) return;
    if (state.space === 'sanctuary') {
      state.space = 'meadow';
      document.body.classList.remove('in-sanctuary');
      updateEaselChip();
      closeEasel();
      $$('.space-tab').forEach(b => b.classList.toggle('is-active', b.dataset.space === 'meadow'));
      closeNiche(true);
    }
    const fade = $('#fade');
    fade.classList.add('is-on');
    setTimeout(() => {
      const hx = Zn.hub[0], hz = Zn.hub[1];
      camera.position.set(hx, U.terrainH(hx, hz) + 1.68, hz);
      view.pos.copy(camera.position);
      view.yaw = Math.atan2(-(Zn.x - hx), -(Zn.z - hz));
      view.pitch = -0.03;
      camera.rotation.set(view.pitch, view.yaw, 0);
      focusAnim.active = false;
      state.zone = key;
      renderZoneBar();
      focusGuardian(firstPetOfZone(key));
      hidePetCard();
      fade.classList.remove('is-on');
      toast(t('zone.arrive', { zone: zoneName(key) }));
    }, 480);
  }

  function waterTree(dogId) {
    const dog = dogById(dogId);
    if (!dog) return;
    const w = state.paws.water[dogId] || { last: '', level: 0 };
    if (w.last === todayKey()) {
      toast(t('tree.already'));
      return;
    }
    w.last = todayKey();
    w.level = Math.min(3, (w.level || 0) + 1);
    state.paws.water[dogId] = w;
    savePaws();
    meadow.zones.waterTree(dogId, w.level);
    cloudSaveDog(dog, { tree_level: w.level });
    awardPaws('water');
    ownerDailyPaw(dogId);
    toast(t('tree.watered', { name: dog.name }));
  }

  function focusCameraOn(pos, look) {
    focusAnim.active = true;
    focusAnim.pos.copy(pos);
    focusAnim.look.copy(look);
    view.pos.copy(camera.position);
    const d = new THREE.Vector3().subVectors(look, pos);
    focusAnim.targetYaw = Math.atan2(-d.x, -d.z);
    focusAnim.targetPitch = Math.asin(clamp(d.y / d.length(), -1, 1));
  }

  function updateCamera(dt) {
    const onTouch = document.body.classList.contains('show-touch');
    let fwd = 0, side = 0;
    if (keys['w'] || keys['arrowup'] || keys['__fwd']) fwd += 1;
    if (keys['s'] || keys['arrowdown'] || keys['__back']) fwd -= 1;
    if (keys['a'] || keys['arrowleft'] || keys['__left']) side -= 1;
    if (keys['d'] || keys['arrowright'] || keys['__right']) side += 1;
    const running = keys['shift'];
    let speed = (running ? 7.4 : 4.0) * (onTouch ? 0.9 : 1);

    if (focusAnim.active) {
      // glide to the niche
      camera.position.lerp(focusAnim.pos, 1 - Math.exp(-3.2 * dt));
      view.yaw = U.angleLerp(view.yaw, focusAnim.targetYaw, 1 - Math.exp(-3.6 * dt));
      view.pitch = lerp(view.pitch, focusAnim.targetPitch, 1 - Math.exp(-3.6 * dt));
      camera.rotation.set(view.pitch, view.yaw, 0);
      if (camera.position.distanceTo(focusAnim.pos) < 0.03) focusAnim.active = false;
      return;
    }

    if (state.space === 'meadow') {
      const dir = new THREE.Vector3(-Math.sin(view.yaw), 0, -Math.cos(view.yaw));
      const right = new THREE.Vector3(Math.cos(view.yaw), 0, -Math.sin(view.yaw));
      const move = new THREE.Vector3();
      move.addScaledVector(dir, fwd);
      move.addScaledVector(right, side);
      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed * dt);
        camera.position.x += move.x;
        camera.position.z += move.z;
        view.walkPhase += dt * (running ? 11 : 7.6);
      } else {
        view.walkPhase += dt * 1.2;
      }
      const r = Math.hypot(camera.position.x, camera.position.z + 4);
      if (r > 62) {
        camera.position.x *= 62 / r;
        camera.position.z = (camera.position.z + 4) * 62 / r - 4;
      }
      const gy = U.terrainH(camera.position.x, camera.position.z);
      const bob = Math.sin(view.walkPhase) * (move.lengthSq() > 0 ? 0.035 : 0.008);
      camera.position.y = U.damp(camera.position.y, gy + 1.68 + bob, 14, dt);
      view.pos.copy(camera.position);

      // which meadow am I standing in?
      const zn = U.zoneAt(camera.position.x, camera.position.z);
      const zk = zn ? zn.key : 'hub';
      if (zk !== state.zone) { state.zone = zk; renderZoneBar(); }

      const near = meadow.nearestDoor(camera.position);
      const dp = $('#doorPrompt');
      const show = near < 9.5 && state.space === 'meadow';
      if (show && dp.hidden) { dp.hidden = false; requestAnimationFrame(() => dp.classList.add('is-visible')); }
      if (!show && !dp.hidden) { dp.classList.remove('is-visible'); setTimeout(() => { if (!dp.classList.contains('is-visible')) dp.hidden = true; }, 300); }

      /* the warm garden keeps its own small door */
      const spEl = $('#sharePrompt');
      if (spEl) {
        const nearShare = meadow.nearestShare ? meadow.nearestShare(camera.position) : 1e9;
        const showShare = nearShare < 7.5 && state.space === 'meadow' && !show;
        if (showShare && spEl.hidden) { spEl.hidden = false; requestAnimationFrame(() => spEl.classList.add('is-visible')); }
        if (!showShare && !spEl.hidden) { spEl.classList.remove('is-visible'); setTimeout(() => { if (!spEl.classList.contains('is-visible')) spEl.hidden = true; }, 300); }
      }
    } else {
      // sanctuary walking
      const dir = new THREE.Vector3(-Math.sin(view.yaw), 0, -Math.cos(view.yaw));
      const right = new THREE.Vector3(Math.cos(view.yaw), 0, -Math.sin(view.yaw));
      const move = new THREE.Vector3();
      move.addScaledVector(dir, fwd);
      move.addScaledVector(right, side);
      if (move.lengthSq() > 0) {
        if (state.nicheId) closeNiche();
        move.normalize().multiplyScalar(speed * 0.8 * dt);
        camera.position.x += move.x;
        camera.position.z += move.z;
        sanctuary.limitWalk(camera.position);
        view.walkPhase += dt * 7.4;
      }
      camera.position.y = 1.66 + Math.sin(view.walkPhase) * 0.012;
      view.pos.copy(camera.position);
      /* which bay of the corridor am I standing in? */
      const bayNow = sanctuary.bayAt(camera.position.z);
      if (bayNow !== state.bay) { state.bay = bayNow; markBayChip(bayNow); }
    }
    camera.rotation.set(view.pitch, view.yaw, 0);
  }

  /* ---------- picking ---------- */
  function pickAt(cx, cy) {
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const scene = state.space === 'meadow' ? meadow.scene : sanctuary.scene;
    const hits = raycaster.intersectObjects(scene.children, true);
    for (const h of hits) {
      /* one of the thousand places — an instance of the corridor grid */
      if (h.object && h.object.userData && h.object.userData.cellGrid && h.instanceId != null) {
        pickSeat(h.instanceId);
        return;
      }
      let o = h.object;
      while (o) {
        if (o.userData && o.userData.easel) { openEasel(); return; }
        if (o.userData && o.userData.dogId) {
          const hit = dogById(o.userData.dogId);
          if (hit && hit.demo && !state.showDemo) { o = o.parent; continue; }
          if (state.space === 'meadow') petCompanion(o.userData.dogId);
          else focusNiche(o.userData.dogId);
          return;
        }
        if (o.userData && o.userData.memoryTree) {
          const treeDog = dogById(o.userData.memoryTree);
          if (treeDog && treeDog.demo && !state.showDemo) { o = o.parent; continue; }
          waterTree(o.userData.memoryTree); return;
        }
        if (o.userData && o.userData.bench) { openRest(); return; }
        if (o.userData && o.userData.shareRoom) { openShare(); return; }
        if (o.userData && o.userData.nicheId) {
          focusNiche(o.userData.nicheId); return;
        }
        if (o.userData && o.userData.door) { enterSanctuary(); return; }
        o = o.parent;
      }
    }
    hidePetCard();
  }

  /* ---------- v3 — the guardian, and sitting beside them ---------- */
  function focusGuardian(id) {
    state.walkPetId = id || null;
    const a = id ? state.agents.get(id) : null;
    if (a && meadow && meadow.guardian) meadow.guardian.setFocus(a);
  }

  function firstPetOfZone(key) {
    const list = visibleDogs().filter(x => RH.speciesOf(x.species).zone === key);
    const d = list[0] || state.dogs.find(x => RH.speciesOf(x.species).zone === key);
    return d ? d.id : null;
  }

  function guardianPetName() {
    const d = dogById(state.walkPetId) || state.dogs[0];
    return d ? d.name : '';
  }

  function updateWalkChip() {
    const b = $('#walkChip');
    if (!b) return;
    b.classList.toggle('is-on', !!state.walkFollow);
    b.setAttribute('aria-pressed', state.walkFollow ? 'true' : 'false');
    b.title = t(state.walkFollow ? 'walk.together' : 'walk.stay');
    if (meadow) meadow.guardianFollow = !!state.walkFollow;
  }

  function toggleWalk() {
    state.walkFollow = !state.walkFollow;
    savePrefs();
    updateWalkChip();
    if (meadow && meadow.guardian) meadow.guardian.setFollow(state.walkFollow);
    toast(t(state.walkFollow ? 'walk.on' : 'walk.off', { name: guardianPetName() }));
  }

  const STROKE_LINES = ['pet.line.stroke1', 'pet.line.stroke2', 'pet.line.stroke3', 'pet.line.stroke4', 'pet.line.stroke5', 'pet.line.stroke6'];
  const PAT_LINES = ['pet.line.pat1', 'pet.line.pat2', 'pet.line.pat3', 'pet.line.pat4', 'pet.line.pat5'];
  const HABIT_LINES = ['pet.habit1', 'pet.habit2', 'pet.habit3'];

  function warmLine(dog, kind) {
    const keys = kind === 'pat' ? PAT_LINES : STROKE_LINES;
    const seed = (dog.id || '').split('').reduce((n, c) => n + c.charCodeAt(0), 0) + state.petCount;
    const habit = habitOf(dog);
    const traits = traitsOf(dog);
    const trait = traits.length ? traits[Math.abs(seed) % traits.length] : null;
    // every few moments, the small thing the guardian misses comes back
    if (habit && state.petCount % 4 === 0) {
      return t(HABIT_LINES[Math.abs(seed) % HABIT_LINES.length], { name: dog.name, habit: habit });
    }
    // otherwise the companion answers the way they always did
    if (trait) {
      const k = 'pet.trait.' + trait + (1 + (Math.abs(seed) % 2));
      return t(k, { name: dog.name });
    }
    return t(keys[Math.abs(seed) % keys.length], { name: dog.name });
  }

  function showPetCard(dog, line, kind) {
    state.petCard = { id: dog.id, line, kind };
    const card = $('#petCard');
    if (!card) return;
    const ph = $('#petCardPhoto');
    if (ph) { ph.src = dog.photo || 'assets/dog-bori.jpg'; ph.alt = dog.name; }
    const nm = $('#petCardName'); if (nm) nm.textContent = dog.name;
    const ln = $('#petCardLine'); if (ln) ln.textContent = line;
    card.hidden = false;
    // force a style flush so the fade always runs, even on a slow device
    void card.offsetWidth;
    card.classList.add('is-on');
  }

  function hidePetCard() {
    const card = $('#petCard');
    if (!card || card.hidden) return;
    card.classList.remove('is-on');
    setTimeout(() => { if (!card.classList.contains('is-on')) card.hidden = true; }, 260);
  }

  function renderPetCardText() {
    if (!state.petCard) return;
    const dog = dogById(state.petCard.id);
    if (!dog) return;
    state.petCard.line = warmLine(dog, state.petCard.kind);
    const ln = $('#petCardLine');
    if (ln) ln.textContent = state.petCard.line;
  }

  function petCompanion(id, kind) {
    const dog = dogById(id);
    if (!dog) return;
    kind = kind === 'pat' ? 'pat' : 'stroke';
    state.petCount += 1;
    hideWish();
    focusGuardian(id);
    const a = state.agents.get(id);
    if (a) {
      if (a.partner) {
        const p = a.partner;
        a.partner = null; p.partner = null;
        if (p.state === 'play' || p.state === 'bow') { p.state = 'idle'; p.timer = 1; }
      }
      a.state = 'idle'; a.timer = 2.6; a.petHold = 2.6; a.happy = 1;
      a.built.hop(0.16, 0.5);
      if (meadow && meadow.fx) {
        const s = a.group.scale.x || 1;
        meadow.fx.burst(a.pos.x, a.group.position.y + (a.built.height || 0.9) * s * 0.9, a.pos.y, kind);
      }
      if (meadow && meadow.guardian) meadow.guardian.pet(a, kind);
    }
    showPetCard(dog, warmLine(dog, kind), kind);
    awardPaws('pet');
  }

  /* ---------- memorial ---------- */
  function openMemorial(id) {
    const dog = dogById(id);
    if (!dog) return;
    hidePetCard();
    focusGuardian(id);
    state.activeId = id;
    state.memTab = 'guestbook';
    state.wallReply = null;
    fillMemorial(id);
    const m = $('#mMemorial');
    openModalEl(m);
    setTimeout(() => { const el = $('#gbInput'); if (el) el.blur(); }, 50);
    if (state.agents.get(id)) {
      const a = state.agents.get(id);
      a.built.hop(0.3); a.happy = 1; a.state = 'idle'; a.timer = 1.6;
    }
    /* the 30th paw may already be there (a friend lit the last one) */
    setTimeout(() => maybeThanks(dog), 700);
  }

  function fillMemorial(id) {
    const dog = dogById(id);
    if (!dog) return;
    const gb = gbFor(id);
    $('#memPhoto').src = dog.photo || 'assets/dog-bori.jpg';
    $('#memPhoto').alt = dog.name;
    $('#memName').textContent = dog.name;
    $('#memNameKo').textContent = dog.nameKo || (dog.custom ? t('you.tag') : '');
    const bits = [speciesLabel(dog.species), breedLabel(dog.breed)];
    if (dog.date) bits.push(fmtDate(dog.date));
    if (dog.birth) bits.push(t('san.birth') + ' ' + fmtDate(dog.birth));
    $('#memMeta').textContent = bits.join(' · ');
    const demoNote = $('#memDemoNote');
    if (demoNote) {
      demoNote.hidden = !dog.demo;
      demoNote.textContent = dog.demo ? t('demo.note') : '';
    }
    $('#memLetter').textContent = letterOf(dog);
    $('#memLetter').parentElement.style.display = dog.letter ? '' : 'none';
    fillMemorialHabit(dog);
    renderMemorialTraits(dog);
    $('#statFlowers').textContent = gb.flowers || 0;
    $('#statTreats').textContent = (gb.treats || 0) + (gb.sweetpotato || 0);
    $('#statWords').textContent = (gb.notes || []).length;
    // keepsake button state
    const btn = $('#btnKeepsake');
    btn.querySelector('[data-i18n]').textContent = t(state.pass ? 'modal.keepsake' : 'modal.keepsakeLocked');
    renderGuestbook(id);
    renderOutfitRow();
    syncMemTabs();
    renderWall(id);
    renderRelay(id);
    renderMailboxButton(id);

    // niche link label
    const toSan = $('#btnToSanctuary');
    toSan.style.display = '';

    // letter card always visible with a soft placeholder
    if (!dog.letter) {
      $('#memLetter').parentElement.style.display = '';
      $('#memLetter').textContent = '—';
    }
  }

  function fillMemorialHabit(dog) {
    if (!dog) return;
    const h = habitOf(dog);
    const line = $('#memHabit');
    if (line) {
      line.textContent = h ? '“' + h + '”' : t('san.habitEmpty', { name: dog.name });
      line.classList.toggle('is-empty', !h);
    }
    const form = $('#memHabitForm');
    if (form) form.hidden = true;
    const inp = $('#memHabitInput');
    if (inp) inp.value = h;
  }

  function renderGuestbook(id) {
    const list = $('#gbList');
    const gb = gbFor(id);
    const notes = (gb.notes || []).slice().sort((a, b) => (b.t || 0) - (a.t || 0));
    list.innerHTML = '';
    $('#gbCount').textContent = notes.length ? String(notes.length) : '';
    if (!notes.length) {
      const e = document.createElement('p');
      e.className = 'gb-empty';
      e.textContent = t('modal.empty');
      list.appendChild(e);
      return;
    }
    notes.forEach(n => {
      const d = document.createElement('div');
      d.className = 'gb-item';
      const w = document.createElement('span');
      w.className = 'gb-who' + (n.mine ? ' mine' : '');
      w.textContent = n.who || '—';
      const p = document.createElement('p');
      p.textContent = n.text;
      d.appendChild(w); d.appendChild(p);
      list.appendChild(d);
    });
  }

  function submitGuestNote() {
    const id = state.activeId;
    if (!id) return;
    const input = $('#gbInput');
    const text = (input.value || '').trim();
    if (!text) return;
    const gb = gbFor(id);
    const note = { who: t('guest.you'), text, mine: true, t: Date.now() };
    gb.notes.push(note);
    saveGb();
    input.value = '';
    renderGuestbook(id);
    fillMemorial(id);
    cloudAddNote(dogById(id), 'guestbook', text, { onLocal: note });
    toast(t('toast.msg'));
  }

  /* ---------- small time helper ---------- */
  function relTime(ts) {
    const diff = Math.max(0, Date.now() - (ts || 0));
    const m = Math.round(diff / 60000);
    if (m < 1) return state.lang === 'ko' ? '방금' : 'just now';
    if (m < 60) return state.lang === 'ko' ? m + '분 전' : m + 'm ago';
    const h = Math.round(m / 60);
    if (h < 24) return state.lang === 'ko' ? h + '시간 전' : h + 'h ago';
    const d = Math.round(h / 24);
    return state.lang === 'ko' ? d + '일 전' : d + 'd ago';
  }

  /* ---------- outfits in the memorial sheet ---------- */
  function renderOutfitRow() {
    const wrap = $('#outfitRow');
    if (!wrap) return;
    const id = state.activeId;
    if (!id) { wrap.innerHTML = ''; return; }
    const cur = outfitFor(id);
    wrap.innerHTML = '';
    RH.OUTFITS.forEach(o => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'outfit-chip' + (o.id === cur ? ' is-active' : '');
      b.dataset.outfit = o.id;
      b.setAttribute('aria-pressed', o.id === cur ? 'true' : 'false');
      b.title = o[state.lang] || o.en;
      const ic = document.createElement('span'); ic.className = 'oc-ico'; ic.textContent = o.emoji;
      const lb = document.createElement('span'); lb.className = 'oc-lb'; lb.textContent = o[state.lang] || o.en;
      b.appendChild(ic); b.appendChild(lb);
      b.addEventListener('click', () => setOutfit(id, o.id));
      wrap.appendChild(b);
    });
  }

  /* ---------- family wall ---------- */
  function syncMemTabs() {
    $$('#mMemorial .mem-tab').forEach(b => {
      const on = b.dataset.memtab === state.memTab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const gb = $('#gbPane'), wall = $('#wallPane');
    if (gb) gb.hidden = state.memTab !== 'guestbook';
    if (wall) wall.hidden = state.memTab !== 'wall';
  }

  function wallItemEl(post, dogId, compact) {
    const d = document.createElement('div');
    d.className = 'wall-item';
    const head = document.createElement('div');
    head.className = 'wall-who';
    const who = document.createElement('b'); who.textContent = post.who || '—';
    const time = document.createElement('span'); time.textContent = relTime(post.t);
    head.appendChild(who); head.appendChild(time);
    d.appendChild(head);
    const p = document.createElement('p'); p.textContent = post.text; d.appendChild(p);
    if (post.replies && post.replies.length) {
      const rl = document.createElement('div');
      rl.className = 'wall-replies';
      post.replies.forEach(r => {
        const rEl = document.createElement('div'); rEl.className = 'wall-reply';
        const rw = document.createElement('b'); rw.textContent = r.who;
        const rp = document.createElement('span'); rp.textContent = r.text;
        rEl.appendChild(rw); rEl.appendChild(rp);
        rl.appendChild(rEl);
      });
      d.appendChild(rl);
    }
    if (!compact) {
      const row = document.createElement('div');
      row.className = 'wall-acts';
      const rb = document.createElement('button');
      rb.type = 'button';
      rb.className = 'wall-reply-btn';
      rb.textContent = '↩ ' + t('rest.reply');
      rb.addEventListener('click', () => {
        state.wallReply = { dogId, postId: post.id, who: post.who };
        renderWall(dogId);
        const inp = $('#wallInput'); if (inp) inp.focus();
      });
      row.appendChild(rb);
      d.appendChild(row);
    }
    return d;
  }

  function renderWall(dogId) {
    const id = dogId || state.activeId;
    if (!id) return;
    const list = $('#wallList');
    if (!list) return;
    const posts = wallFor(id).slice().sort((a, b) => (b.t || 0) - (a.t || 0));
    list.innerHTML = '';
    const cnt = $('#wallCount'); if (cnt) cnt.textContent = posts.length ? String(posts.length) : '';
    if (!posts.length) {
      const e = document.createElement('p'); e.className = 'gb-empty'; e.textContent = t('wall.empty');
      list.appendChild(e);
    } else {
      posts.forEach(p => list.appendChild(wallItemEl(p, id, false)));
    }
    const hint = $('#wallReplyHint');
    const nickEl = $('#wallNick');
    if (nickEl && !nickEl.value) nickEl.value = state.nickname || '';
    if (hint) {
      const on = state.wallReply && state.wallReply.dogId === id;
      hint.hidden = !on;
      if (on) {
        const whoEl = $('#wallReplyWho');
        if (whoEl) whoEl.textContent = t('wall.replyTo', { who: state.wallReply.who });
        const inp = $('#wallInput'); if (inp) inp.placeholder = t('wall.replyPh');
      } else {
        const inp = $('#wallInput'); if (inp) inp.placeholder = t('wall.placeholder');
      }
    }
    renderNicheWall();
  }

  function renderNicheWall() {
    const list = $('#nicheWallList');
    if (!list) return;
    const id = state.nicheId;
    if (!id) { list.innerHTML = ''; return; }
    const posts = wallFor(id).slice().sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 3);
    list.innerHTML = '';
    if (!posts.length) {
      const e = document.createElement('p'); e.className = 'gb-empty'; e.textContent = t('wall.empty');
      list.appendChild(e);
      return;
    }
    posts.forEach(p => list.appendChild(wallItemEl(p, id, true)));
  }

  function submitWallPost(where) {
    const id = where === 'niche' ? state.nicheId : state.activeId;
    if (!id) return;
    const input = where === 'niche' ? $('#nicheWallInput') : $('#wallInput');
    const nickEl = where === 'niche' ? null : $('#wallNick');
    const rawText = (input.value || '').trim();
    if (!rawText) return;
    const text = maskBeforeSave(rawText);
    const who = ((nickEl && nickEl.value) || state.nickname || '').trim() || t('wall.nick');
    state.nickname = who;
    savePrefs();
    addPawName(who);
    const list = wallFor(id);
    const rep = state.wallReply && state.wallReply.dogId === id ? state.wallReply : null;
    let replyParent = null;
    if (rep) {
      const post = list.find(p => p.id === rep.postId);
      if (post) {
        post.replies = post.replies || [];
        post.replies.push({ who, text, t: Date.now() });
        replyParent = post;
      }
      state.wallReply = null;
    } else {
      const post = { id: 'w' + Date.now().toString(36), who, text, t: Date.now(), replies: [] };
      list.push(post);
      cloudAddNote(dogById(id), 'wall', text, { authorLabel: who, onLocal: post });
    }
    if (replyParent && replyParent.remoteId) {
      cloudAddNote(dogById(id), 'wall', text, { authorLabel: who, parentId: replyParent.remoteId });
    }
    saveWall();
    input.value = '';
    renderWall(id);
    toast(t('wall.posted'));
    awardPaws('note');
    ownerDailyPaw(id);
    if (where === 'niche') renderNichePanel();
  }

  /* ---------- pawprints ---------- */
  function renderPawChip() {
    if (!state.paws) return;
    const total = state.paws.total || 0;
    const pct = clamp(total / PAW_GOAL, 0, 1);
    const el = $('#pawTotal');
    if (el) el.textContent = total.toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US');
    const goal = $('#pawGoal');
    if (goal) goal.textContent = '/ ' + PAW_GOAL.toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US');
    const fill = $('#pawFill');
    if (fill) fill.style.width = (pct * 100).toFixed(1) + '%';
    const chip = $('#pawChip');
    if (chip) {
      chip.setAttribute('aria-label', t('paws.title') + ' ' + total);
      chip.title = t('paws.title');
    }
  }

  function drawBowlGauge() {
    const c = $('#bowlCanvas');
    if (!c) return;
    const x = c.getContext('2d');
    const W = c.width, H = c.height;
    x.clearRect(0, 0, W, H);
    const total = (state.paws && state.paws.total) || 0;
    const lvl = clamp(total / PAW_GOAL, 0, 1);
    // soft floor
    const bgGrad = x.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, 'rgba(251,240,224,0.0)');
    bgGrad.addColorStop(1, 'rgba(240,219,192,0.55)');
    x.fillStyle = bgGrad;
    x.fillRect(0, 0, W, H);
    const cx = W / 2, cy = 152, rw = 128, rh = 34;
    // shadow
    x.beginPath(); x.ellipse(cx, cy + 56, rw * 0.94, 18, 0, 0, Math.PI * 2);
    x.fillStyle = 'rgba(120,90,60,0.10)'; x.fill();
    // bowl body
    x.beginPath();
    x.moveTo(cx - rw, cy);
    x.bezierCurveTo(cx - rw + 6, cy + 62, cx + rw - 6, cy + 62, cx + rw, cy);
    x.closePath();
    const bowlGrad = x.createLinearGradient(cx - rw, cy, cx + rw, cy + 50);
    bowlGrad.addColorStop(0, '#F7EAD6');
    bowlGrad.addColorStop(0.5, '#FFF9EE');
    bowlGrad.addColorStop(1, '#EBD7BA');
    x.fillStyle = bowlGrad; x.fill();
    x.strokeStyle = 'rgba(190,155,110,0.55)'; x.lineWidth = 3; x.stroke();
    // food mound
    x.save();
    x.beginPath();
    x.moveTo(cx - rw + 6, cy + 2);
    x.bezierCurveTo(cx - rw + 8, cy + 54, cx + rw - 8, cy + 54, cx + rw - 6, cy + 2);
    x.closePath();
    x.clip();
    const foodTop = cy + 12 - lvl * 26;
    const foodGrad = x.createLinearGradient(0, foodTop, 0, cy + 50);
    foodGrad.addColorStop(0, '#C99A5E');
    foodGrad.addColorStop(1, '#A9763F');
    x.fillStyle = foodGrad;
    x.beginPath();
    x.moveTo(cx - rw, cy + 60);
    x.lineTo(cx - rw, foodTop + 6);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const px = cx - rw + t * rw * 2;
      const py = foodTop + 6 + Math.sin(t * Math.PI) * -7 + (i % 2 ? 3 : -2);
      x.lineTo(px, py);
    }
    x.lineTo(cx + rw, cy + 60);
    x.closePath();
    x.fill();
    // kibble
    const kRnd = U.rng(11);
    for (let i = 0; i < 46; i++) {
      const t = kRnd();
      const px = cx - rw + 12 + t * (rw * 2 - 24);
      const depth = cy + 8 + kRnd() * 34;
      if (depth < foodTop + 4) continue;
      x.beginPath(); x.ellipse(px, depth, 4.2, 3.2, kRnd(), 0, Math.PI * 2);
      x.fillStyle = kRnd() > 0.5 ? '#B78748' : '#8F6130';
      x.fill();
    }
    x.restore();
    // rim
    x.beginPath(); x.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    x.strokeStyle = 'rgba(190,155,110,0.75)'; x.lineWidth = 5; x.stroke();
    x.beginPath(); x.ellipse(cx, cy, rw - 8, rh - 7, 0, 0, Math.PI * 2);
    x.fillStyle = 'rgba(120,86,52,0.16)'; x.fill();
    // tiny paws climbed along the bowl
    const paws = Math.round(lvl * 7);
    for (let i = 0; i < paws; i++) {
      const a = Math.PI * (0.18 + (i / 7) * 0.64);
      const px = cx - Math.cos(a) * (rw - 16);
      const py = cy + 22 + Math.sin(a) * 16;
      x.fillStyle = 'rgba(190,120,90,0.55)';
      x.beginPath(); x.ellipse(px, py, 4.4, 3.6, 0, 0, Math.PI * 2); x.fill();
      [[-4, -5], [0, -6], [4, -5]].forEach(p => {
        x.beginPath(); x.ellipse(px + p[0], py + p[1], 1.7, 2.2, 0, 0, Math.PI * 2); x.fill();
      });
    }
    // label
    x.textAlign = 'center';
    x.fillStyle = 'rgba(90,68,50,0.85)';
    x.font = '700 22px Pretendard, sans-serif';
    x.fillText(t('paws.bowl'), cx, H - 22);
    x.font = '800 20px Pretendard, sans-serif';
    x.fillStyle = '#B0763F';
    x.fillText(total.toLocaleString() + ' / ' + PAW_GOAL.toLocaleString(), cx, 40);
  }

  /* the same gauge overseas, drawn as a tree that grows with the pawprints:
     a sprout at zero, a full blossoming tree at 1,000 */
  function drawTreeGauge() {
    const c = $('#bowlCanvas');
    if (!c) return;
    const x = c.getContext('2d');
    const W = c.width, H = c.height;
    x.clearRect(0, 0, W, H);
    const total = (state.paws && state.paws.total) || 0;
    const lvl = clamp(total / PAW_GOAL, 0, 1);

    // a soft sky and the ground it stands on
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, 'rgba(255, 250, 238, 0)');
    sky.addColorStop(1, 'rgba(243, 226, 194, 0.55)');
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const groundY = 196;
    x.beginPath(); x.ellipse(W / 2, groundY + 14, 150, 17, 0, 0, Math.PI * 2);
    x.fillStyle = 'rgba(138, 160, 108, 0.20)'; x.fill();

    const cx = W / 2, base = groundY;
    const trunkH = 22 + 92 * lvl;
    const trunkW = 4.5 + 8 * lvl;
    const trunkTop = base - trunkH;
    const trunkGrad = x.createLinearGradient(cx - trunkW, base, cx + trunkW, trunkTop);
    trunkGrad.addColorStop(0, '#A2784E');
    trunkGrad.addColorStop(1, '#C89A67');
    x.fillStyle = trunkGrad;
    x.beginPath();
    x.moveTo(cx - trunkW, base);
    x.quadraticCurveTo(cx - trunkW * 0.65, base - trunkH * 0.55, cx - trunkW * 0.34, trunkTop);
    x.lineTo(cx + trunkW * 0.34, trunkTop);
    x.quadraticCurveTo(cx + trunkW * 0.65, base - trunkH * 0.55, cx + trunkW, base);
    x.closePath(); x.fill();

    // two branches once it has grown a little
    if (lvl > 0.16) {
      x.strokeStyle = 'rgba(162, 118, 76, 0.85)';
      x.lineWidth = Math.max(1.8, trunkW * 0.38);
      x.lineCap = 'round';
      const by = trunkTop + trunkH * 0.34;
      x.beginPath(); x.moveTo(cx, by); x.lineTo(cx - (22 + 14 * lvl), by - trunkH * 0.16); x.stroke();
      x.beginPath(); x.moveTo(cx, by - trunkH * 0.12); x.lineTo(cx + (20 + 12 * lvl), by - trunkH * 0.30); x.stroke();
    }

    // three leafy clusters, painted back to front
    const crownR = 8 + 38 * lvl;
    const blobs = [
      [cx - crownR * 0.68, trunkTop - crownR * 0.02, crownR * 0.74, '#8FB26C'],
      [cx + crownR * 0.68, trunkTop - crownR * 0.04, crownR * 0.72, '#9CBF7A'],
      [cx, trunkTop - crownR * 0.52, crownR * 0.98, '#A8C784']
    ];
    blobs.forEach(b => {
      x.beginPath(); x.arc(b[0], b[1], b[2], 0, Math.PI * 2);
      x.fillStyle = b[3]; x.fill();
    });

    // blossoms open as the pawprints gather
    const rnd = U.rng(31);
    const blooms = Math.round(lvl * 18);
    for (let i = 0; i < blooms; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * crownR * 0.92;
      const px = cx + Math.cos(a) * r;
      const py = trunkTop - crownR * 0.30 + Math.sin(a) * r * 0.72;
      x.beginPath(); x.arc(px, py, 2.4 + rnd() * 1.8, 0, Math.PI * 2);
      x.fillStyle = rnd() > 0.45 ? '#FFE3EC' : '#FFF6D8'; x.fill();
    }

    // the pawprints themselves, resting at the foot of the tree
    const steps = Math.round(lvl * 6);
    for (let i = 0; i < steps; i++) {
      const px = cx - 96 + i * 32 - (i > 2 ? 6 : 0);
      const py = base + 22 + (i % 2 ? 3 : -2);
      x.fillStyle = 'rgba(180, 132, 96, 0.45)';
      x.beginPath(); x.ellipse(px, py, 4.6, 3.6, 0, 0, Math.PI * 2); x.fill();
      [[-4.4, -5], [0, -6], [4.4, -5]].forEach(p => {
        x.beginPath(); x.ellipse(px + p[0], py + p[1], 1.7, 2.2, 0, 0, Math.PI * 2); x.fill();
      });
    }

    x.textAlign = 'center';
    x.fillStyle = 'rgba(90, 100, 66, 0.85)';
    x.font = '700 22px Pretendard, sans-serif';
    x.fillText(t('paws.bowl'), cx, H - 14);
    x.textAlign = 'left';
    x.font = '800 20px Pretendard, sans-serif';
    x.fillStyle = '#6E9153';
    x.fillText(total.toLocaleString() + ' / ' + PAW_GOAL.toLocaleString(), 16, 36);
  }

  function drawPawGauge() {
    if (treeGift()) drawTreeGauge(); else drawBowlGauge();
  }

  function renderPaws() {
    if (!state.paws) return;
    renderPawChip();
    const eyebrow = $('#pawsEyebrow');
    if (eyebrow) eyebrow.textContent = '🐾';
    const big = $('#pawTotalBig');
    if (big) big.textContent = (state.paws.total || 0).toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US');
    const fill = $('#pawFillBig');
    if (fill) fill.style.width = (clamp((state.paws.total || 0) / PAW_GOAL, 0, 1) * 100).toFixed(1) + '%';
    const line = $('#pawGoalLine');
    if (line) {
      const left = Math.max(0, PAW_GOAL - (state.paws.total || 0));
      line.textContent = left > 0 ? t('paws.remaining', { n: left.toLocaleString() }) : t('paws.done');
    }
    /* outside Korea the pawprints are only footsteps taken together: no
       donation sentence, no gauge, no delivery ledger (2026-12-05) */
    const intl = treeGift();
    const goalBox = document.querySelector('#pawPane .paws-goal');
    const bowlBox = document.querySelector('#pawPane .paws-bowl');
    const foodBox = document.querySelector('#pawPane .paws-food');
    [goalBox, bowlBox, foodBox].forEach(el => { if (el) el.hidden = intl; });
    const ds = $('#donateState');
    if (ds && intl) { ds.hidden = true; }
    else if (ds) { ds.hidden = false;
      const total = state.paws.total || 0;
      const left = Math.max(0, PAW_GOAL - total);
      const loc = n => n.toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US');
      ds.textContent = left > 0
        ? t('paws.donateState', { have: loc(total), goal: loc(PAW_GOAL), left: loc(left) })
        : t('paws.donateDone');
      ds.classList.toggle('is-done', left === 0);
    }
    // today's four gentle steps
    const acts = $('#pawActs');
    if (acts) {
      const day = pawDay();
      acts.innerHTML = '';
      [['note', 'paws.act.note', '✍️'], ['flower', 'paws.act.flower', '🌼'],
       ['water', 'paws.act.water', '💧'], ['pet', 'paws.act.pet', '🤲']].forEach(([k, key, ico]) => {
        const d = document.createElement('div');
        d.className = 'paw-act' + (day[k] ? ' is-done' : '');
        d.dataset.act = k;
        const i = document.createElement('span'); i.className = 'pa-ico'; i.textContent = ico;
        const lb = document.createElement('span'); lb.className = 'pa-lb'; lb.textContent = t(key);
        const mk = document.createElement('i'); mk.className = 'pa-mark'; mk.textContent = day[k] ? '✓' : '+1';
        d.appendChild(i); d.appendChild(lb); d.appendChild(mk);
        acts.appendChild(d);
      });
    }
    const names = $('#pawNames');
    if (names) {
      names.innerHTML = '';
      (state.paws.names || []).forEach(n => {
        const s = document.createElement('span'); s.textContent = n; names.appendChild(s);
      });
    }
    const fl = $('#pawFlowers');
    if (fl) fl.textContent = '🌼 ' + t('paws.flowers') + ' · ' + (state.bloom.items.length || 0);
    drawPawGauge();
    renderFood();
  }

  /* ---------- the shelter food ledger (v12, made honest 2026-12-05) ----
     A full 1,000 pawprints used to write itself into this list as if a bag
     had already gone out. It never had. Now the list holds only what was
     really sent — RH.FOOD_DELIVERIES — and until something is sent it stays
     empty with one true line: the pawprints are still gathering. */
  function foodDeliveries() {
    const list = (RH.FOOD_DELIVERIES || []).filter(r => r && r.date && r.shelter);
    return list.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function syncFoodRecords() {
    return foodDeliveries();
  }

  function renderFood() {
    if (!state.paws) return;
    const wrap = $('#foodRounds');
    const line = $('#foodProgress');
    const totalEl = $('#foodTotal');
    if (!wrap) return;
    const rec = foodDeliveries();
    wrap.innerHTML = '';
    if (!rec.length) {
      const e = document.createElement('p');
      e.className = 'pf-empty';
      e.textContent = t('paws.food.empty');
      wrap.appendChild(e);
    } else {
      rec.forEach(r => {
        const row = document.createElement('div');
        row.className = 'pf-round';
        const badge = document.createElement('span');
        badge.className = 'pfr-badge';
        badge.textContent = '🍚';
        const body = document.createElement('div');
        body.className = 'pfr-body';
        const top = document.createElement('b');
        top.textContent = t('paws.food.round', { shelter: r.shelter });
        const meta = document.createElement('span');
        meta.textContent = r.date ? t('paws.food.at', { date: fmtDate(r.date) }) : '';
        body.appendChild(top);
        body.appendChild(meta);
        const bags = document.createElement('em');
        bags.className = 'pfr-bags';
        bags.textContent = r.kg ? t('paws.food.bagsMany', { n: r.kg }) : '';
        /* after a real delivery only: the receipt, without anyone's personal details */
        if (r.proof) {
          const pr = document.createElement('a');
          pr.className = 'pfr-proof';
          pr.href = r.proof;
          pr.target = '_blank';
          pr.rel = 'noopener';
          pr.textContent = t('paws.food.proof');
          body.appendChild(pr);
        }
        row.appendChild(badge);
        row.appendChild(body);
        row.appendChild(bags);
        wrap.appendChild(row);
      });
    }
    if (totalEl) {
      totalEl.textContent = rec.length ? t('paws.food.total', { n: rec.length }) : '';
      totalEl.hidden = !rec.length;
    }
    /* no estimate, no "next bag": only what already happened */
    if (line) { line.textContent = ''; line.hidden = true; }
  }

  function openPaws() {
    switchPawsTab('paws');
    renderPaws();
    renderAdopt();
    openModalEl($('#mPaws'));
  }

  /* ---------- v12 — 온기 정원 ---------- */
  function openShare() {
    if (RH.Share) RH.Share.open();
  }

  function switchPawsTab(tab) {
    state.pawsTab = tab === 'adopt' ? 'adopt' : 'paws';
    $$('#mPaws [data-pawtab]').forEach(b => {
      const on = b.dataset.pawtab === state.pawsTab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const pane = $('#pawPane'), adopt = $('#adoptPane');
    if (pane) pane.hidden = state.pawsTab !== 'paws';
    if (adopt) adopt.hidden = state.pawsTab !== 'adopt';
    if (state.pawsTab === 'adopt') renderAdopt();
  }

  /* ---------- the quiet adoption corner ---------- */
  function renderAdopt() {
    const grid = $('#adoptGrid');
    if (!grid) return;
    if (grid.dataset.lang === state.lang && grid.children.length) return;
    grid.dataset.lang = state.lang;
    grid.innerHTML = '';
    RH.SHELTER_PETS.forEach(pet => {
      const card = document.createElement('article');
      card.className = 'adopt-card';
      card.dataset.pet = pet.id;

      const badge = document.createElement('span');
      badge.className = 'adopt-badge';
      badge.textContent = t('adopt.seed');
      card.appendChild(badge);

      const face = document.createElement('div');
      face.className = 'adopt-face';
      face.textContent = pet.emoji;
      card.appendChild(face);

      const name = document.createElement('h4');
      name.textContent = pet.name[state.lang] || pet.name.en;
      card.appendChild(name);

      const meta = document.createElement('p');
      meta.className = 'adopt-meta';
      meta.textContent = [t('adopt.age', { n: pet.age }), pet.size[state.lang] || pet.size.en].join(' · ');
      card.appendChild(meta);

      const note = document.createElement('p');
      note.className = 'adopt-note-line';
      note.textContent = pet.note[state.lang] || pet.note.en;
      card.appendChild(note);

      const traits = document.createElement('div');
      traits.className = 'adopt-traits';
      (pet.traits[state.lang] || pet.traits.en).forEach(tr => {
        const s = document.createElement('span');
        s.textContent = tr;
        traits.appendChild(s);
      });
      card.appendChild(traits);

      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'adopt-more';
      more.textContent = '▾ ' + t('adopt.details');
      more.setAttribute('aria-expanded', 'false');
      const detail = document.createElement('div');
      detail.className = 'adopt-detail';
      detail.hidden = true;
      const rows = [
        [t('adopt.shelter'), pet.shelter[state.lang] || pet.shelter.en],
        [t('adopt.region'), pet.region[state.lang] || pet.region.en],
        [t('adopt.contact'), t('adopt.contactBody')]
      ];
      rows.forEach(([k, v]) => {
        const row = document.createElement('p');
        const b = document.createElement('b');
        b.textContent = k;
        row.appendChild(b);
        row.appendChild(document.createTextNode(' ' + v));
        detail.appendChild(row);
      });
      more.addEventListener('click', () => {
        detail.hidden = !detail.hidden;
        more.setAttribute('aria-expanded', detail.hidden ? 'false' : 'true');
        more.classList.toggle('is-open', !detail.hidden);
      });
      card.appendChild(more);
      card.appendChild(detail);
      grid.appendChild(card);
    });
  }

  /* ---------- v11 — 보호자끼리 조용히 서로를 보듬는 온기 ----------
     one tap: a candle for their word, a quiet pat for their heart.
     Nothing is shown to anyone but the two of them, and never twice a day. */
  const PAT_KEY = 'rh.pat.v1';
  function patStore() {
    const o = U.load(PAT_KEY, null);
    return (o && typeof o === 'object') ? o : {};
  }
  function patDone(key) {
    return patStore()[key] === todayKey();
  }
  function patMark(key) {
    const o = patStore();
    o[key] = todayKey();
    U.save(PAT_KEY, o);
  }
  function patLine(id) {
    const seed = String(id || 'pat').split('').reduce((n, c) => n + c.charCodeAt(0), 0);
    return t('pat.line' + (1 + (seed % 3)));
  }
  function warmthCount(id) {
    const gb = gbFor(id);
    const day = todayKey();
    const seen = {};
    (gb.notes || []).forEach(n => {
      if (n.pat) return;
      const d = n.t ? new Date(n.t) : null;
      if (d && d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') === day) {
        seen[n.who || '—'] = 1;
      }
    });
    const rel = relayFor(id), dr = relayToday(id);
    if (dr.owner || Object.keys(dr.guests || {}).length) seen['__relay'] = 1;
    return Object.keys(seen).length;
  }
  function giveQuietPat(id) {
    const dog = dogById(id);
    if (!dog) return;
    const key = 'dog:' + id;
    if (patDone(key)) { toast(t('pat.already')); return; }
    const gb = gbFor(id);
    const entry = { who: t('pat.who'), text: patLine(id), t: Date.now(), pat: true };
    gb.notes.push(entry);
    saveGb();
    patMark(key);
    if (state.activeId === id) renderGuestbook(id);
    cloudAddNote(dog, 'guestbook', entry.text, { onLocal: entry });
    renderRelay(id);
    toast(t('pat.toast', { name: dog.name }));
  }

  /* ---------- the guardian rest corner ---------- */
  let restReply = null;
  function renderRest() {
    const list = $('#restList');
    if (!list || !state.rest) return;
    const posts = (state.rest.posts || []).slice().sort((a, b) => (b.t || 0) - (a.t || 0));
    list.innerHTML = '';
    if (!posts.length) {
      const e = document.createElement('p'); e.className = 'gb-empty'; e.textContent = t('rest.empty');
      list.appendChild(e);
      return;
    }
    posts.forEach(p => {
      const el = document.createElement('div');
      el.className = 'rest-item';
      const head = document.createElement('div');
      head.className = 'rest-who';
      const who = document.createElement('b'); who.textContent = p.who || '—';
      const time = document.createElement('span'); time.textContent = relTime(p.t);
      head.appendChild(who); head.appendChild(time);
      el.appendChild(head);
      const tx = document.createElement('p'); tx.textContent = p.text; el.appendChild(tx);
      // candles
      const row = document.createElement('div');
      row.className = 'rest-row';
      const cb = document.createElement('button');
      cb.type = 'button'; cb.className = 'candle-btn';
      cb.innerHTML = '<span>🕯️</span><b>' + (p.candles || 0) + '</b>';
      cb.setAttribute('aria-label', t('rest.candle'));
      cb.addEventListener('click', () => {
        p.candles = (p.candles || 0) + 1;
        saveRest(); renderRest();
        toast(t('rest.candleToast'));
      });
      row.appendChild(cb);
      const rb = document.createElement('button');
      rb.type = 'button'; rb.className = 'reply-btn';
      rb.textContent = '↩ ' + t('rest.reply');
      rb.addEventListener('click', () => { restReply = restReply === p.id ? null : p.id; renderRest(); });
      row.appendChild(rb);
      const pb = document.createElement('button');
      pb.type = 'button';
      pb.className = 'pat-btn' + (patDone('rest:' + p.id) ? ' is-done' : '');
      pb.textContent = '🫳 ' + t('pat.rest');
      pb.setAttribute('aria-label', t('pat.rest'));
      pb.addEventListener('click', () => {
        if (patDone('rest:' + p.id)) { toast(t('pat.already')); return; }
        p.replies = p.replies || [];
        p.replies.push({ who: state.nickname || t('guest.you'), text: patLine(p.id), t: Date.now() });
        patMark('rest:' + p.id);
        saveRest();
        renderRest();
        toast(t('pat.restToast'));
      });
      row.appendChild(pb);
      el.appendChild(row);
      if (p.replies && p.replies.length) {
        const rl = document.createElement('div');
        rl.className = 'wall-replies';
        p.replies.forEach(r => {
          const rEl = document.createElement('div'); rEl.className = 'wall-reply';
          const rw = document.createElement('b'); rw.textContent = r.who;
          const rp = document.createElement('span'); rp.textContent = r.text;
          rEl.appendChild(rw); rEl.appendChild(rp);
          rl.appendChild(rEl);
        });
        el.appendChild(rl);
      }
      if (restReply === p.id) {
        const form = document.createElement('form');
        form.className = 'rest-reply-form';
        const inp = document.createElement('input');
        inp.type = 'text'; inp.maxLength = 120; inp.placeholder = t('rest.replyPh');
        const send = document.createElement('button');
        send.type = 'submit'; send.textContent = t('modal.send');
        form.appendChild(inp); form.appendChild(send);
        form.addEventListener('submit', ev => {
          ev.preventDefault();
          const text = (inp.value || '').trim();
          if (!text) return;
          p.replies = p.replies || [];
          p.replies.push({ who: state.nickname || t('guest.you'), text, t: Date.now() });
          saveRest(); restReply = null; renderRest();
          toast(t('rest.thanks'));
        });
        el.appendChild(form);
        setTimeout(() => inp.focus(), 30);
      }
      list.appendChild(el);
    });
    const warm = $('#restWarmth');
    if (warm) {
      const candles = posts.reduce((n, p) => n + (p.candles || 0), 0);
      const people = new Set();
      posts.forEach(p => {
        if (p.who) people.add(p.who);
        (p.replies || []).forEach(r => { if (r.who) people.add(r.who); });
      });
      warm.textContent = t('rest.warmth', { n: people.size, c: candles });
      warm.hidden = !people.size;
    }
  }

  function openRest() {
    hidePetCard();
    if (!state.rest) state.rest = seedRest();
    const nick = $('#restNick');
    if (nick && !nick.value) nick.value = state.nickname || '';
    renderRest();
    openModalEl($('#mRest'));
    setTimeout(() => { const el = $('#restInput'); if (el) el.focus(); }, 260);
  }

  function submitRest() {
    const input = $('#restInput');
    const nick = $('#restNick');
    const raw = (input.value || '').trim();
    if (!raw) return;
    const text = maskBeforeSave(raw);
    const who = ((nick && nick.value) || state.nickname || '').trim() || t('guest.you');
    state.nickname = who;
    savePrefs();
    addPawName(who);
    state.rest.posts.push({ id: 'p' + Date.now().toString(36), who, text, t: Date.now(), candles: 0, replies: [] });
    saveRest();
    if (cloudOn()) {
      RH.Cloud.addNote({ surface: 'rest', authorLabel: who, message: text }).catch(e => cloudWarn('addNote:rest', e));
    }
    input.value = '';
    renderRest();
    toast(t('rest.thanks'));
    awardPaws('note');
  }

  /* ---------- memory album ---------- */
  function openAlbum(id) {
    if (!id) return;
    state.albumDog = id;
    state.albumDraft = null;
    const prev = $('#albumPreview');
    if (prev) { prev.hidden = true; prev.src = ''; }
    const dt = $('#albumDate');
    if (dt) dt.value = todayKey();
    const memo = $('#albumMemo'); if (memo) memo.value = '';
    const inp = $('#albumInput'); if (inp) inp.value = '';
    renderAlbum();
    openModalEl($('#mAlbum'));
  }

  function renderAlbum() {
    const id = state.albumDog || state.activeId;
    if (!id) return;
    const dog = dogById(id);
    const sub = $('#albumSub');
    if (sub) sub.textContent = (dog ? dog.name + ' · ' : '') + (state.pass ? t('album.pass') : t('album.free'));
    const grid = $('#albumGrid');
    if (!grid) return;
    const photos = albumFor(id);
    grid.innerHTML = '';
    if (!photos.length) {
      const e = document.createElement('p'); e.className = 'gb-empty'; e.textContent = t('album.empty');
      grid.appendChild(e);
    }
    photos.forEach(p => {
      const fig = document.createElement('figure');
      fig.className = 'album-card';
      const img = document.createElement('img'); img.src = p.src; img.alt = p.memo || '';
      fig.appendChild(img);
      const cap = document.createElement('figcaption');
      const dt = document.createElement('time'); dt.textContent = p.date ? fmtDate(p.date) : '';
      const memo = document.createElement('p'); memo.textContent = p.memo || '';
      cap.appendChild(dt); cap.appendChild(memo);
      fig.appendChild(cap);
      const del = document.createElement('button');
      del.type = 'button'; del.className = 'album-del'; del.textContent = '✕';
      del.title = t('album.delete');
      del.addEventListener('click', () => {
        const at = photos.indexOf(p);
        if (at >= 0) photos.splice(at, 1);
        saveAlbum(); renderAlbum();
      });
      fig.appendChild(del);
      /* one answer per photo: who may see this one */
      const vis = document.createElement('button');
      vis.type = 'button';
      vis.className = 'album-vis' + (p.visibility === 'private' ? ' is-private' : '');
      vis.textContent = p.visibility === 'private' ? '🔒' : '🌍';
      vis.title = t('pvis.' + (p.visibility === 'private' ? 'private' : 'public'));
      vis.setAttribute('aria-label', vis.title);
      vis.addEventListener('click', () => {
        const at = photos.indexOf(p);
        const was = p.visibility === 'private' ? 'private' : 'public';
        const next = was === 'private' ? 'public' : 'private';
        p.visibility = next;
        saveAlbum(); renderAlbum();
        if (!(cloudOn() && dog && dog.remoteId)) {
          toast(t('pvis.changed', { k: t('pvis.memory'), v: t('pvis.' + next) }));
          return;
        }
        /* the file moves with the answer; put the photo back if it could not */
        RH.Cloud.setPhotoVisibility(dog.remoteId, 'album', next, 3 + at).then(res => {
          if (!res) {
            p.visibility = was; saveAlbum(); renderAlbum();
            toast(t('pvis.failed'));
            return;
          }
          if (res.url) { p.src = res.url; saveAlbum(); renderAlbum(); }
          toast(t('pvis.changed', { k: t('pvis.memory'), v: t('pvis.' + next) }));
        }).catch(() => {
          p.visibility = was; saveAlbum(); renderAlbum();
          toast(t('pvis.failed'));
        });
      });
      fig.appendChild(vis);
      grid.appendChild(fig);
    });
    const lock = $('#albumLock');
    if (lock) {
      const over = photos.length >= albumLimit() && !state.pass;
      lock.hidden = !over;
      if (over) lock.textContent = t('album.locked');
    }
  }

  async function onAlbumPhoto(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const dataUrl = await shrinkImage(file, 720);
    if (!dataUrl) return;
    state.albumDraft = dataUrl;
    const prev = $('#albumPreview');
    if (prev) { prev.src = dataUrl; prev.hidden = false; }
  }

  function submitAlbumPhoto() {
    const id = state.albumDog || state.activeId;
    if (!id) return;
    if (!state.albumDraft) { toast(t('album.needPhoto')); return; }
    const photos = albumFor(id);
    if (!state.pass && photos.length >= 3) { toast(t('album.full')); renderAlbum(); return; }
    const date = ($('#albumDate').value || todayKey());
    const memo = maskBeforeSave(($('#albumMemo').value || '').trim());
    const dataUrl = state.albumDraft;
    const slotIdx = 3 + photos.length;
    const photo = { id: 'p' + Date.now().toString(36), src: dataUrl, date, memo, visibility: 'public', t: Date.now() };
    photos.push(photo);
    saveAlbum();
    const albumDog = dogById(id);
    if (cloudOn() && albumDog && albumDog.remoteId && dataUrl) {
      RH.Cloud.uploadPhoto({ memorialId: albumDog.remoteId, kind: 'album', slotIdx: slotIdx, dataUrl: dataUrl, caption: memo, takenOn: date, visibility: photo.visibility })
        .then(res => { if (res) { photo.remoteId = res.path; saveAlbum(); } })
        .catch(e => cloudWarn('uploadPhoto:album', e));
    }
    state.albumDraft = null;
    const prev = $('#albumPreview'); if (prev) { prev.hidden = true; prev.src = ''; }
    const inp = $('#albumInput'); if (inp) inp.value = '';
    const memoEl = $('#albumMemo'); if (memoEl) memoEl.value = '';
    renderAlbum();
    toast(t('album.added'));
  }

  /* ---------- music box ---------- */
  let audioBox = null;
  function ensureAudio() {
    if (!audioBox) audioBox = new RH.AudioBox();
    return audioBox;
  }
  function updateAudioButton() {
    const ico = $('#audioIco');
    if (ico) ico.textContent = state.audioOn ? '🎵' : '🔇';
    const b = $('#btnAudio');
    if (b) {
      b.setAttribute('aria-pressed', state.audioOn ? 'true' : 'false');
      b.classList.toggle('is-on', !!state.audioOn);
      b.title = t(state.audioOn ? 'audio.off' : 'audio.on');
    }
  }
  function toggleAudio() {
    const box = ensureAudio();
    const on = box.toggle();
    state.audioOn = !!on;
    savePrefs();
    updateAudioButton();
    toast(t(on ? 'audio.started' : 'audio.muted'));
  }

  /* ---------- which meadow ---------- */
  function renderZoneBar() {
    $$('#zoneBar .zone-chip').forEach(b => {
      const k = b.dataset.zone;
      const here = state.space === 'meadow' && state.zone === k;
      b.classList.toggle('is-here', here);
      b.setAttribute('aria-current', here ? 'true' : 'false');
    });
    document.body.dataset.zone = state.zone;
  }

  /* ---------- offerings ---------- */
  const OFFER_LABEL = {
    flower: 'toast.flower', sweetpotato: 'toast.treat', treat: 'toast.treat',
    ball: 'toast.treat', candle: 'toast.candle'
  };

  function addOffering(dogId, kind, inSanctuary) {
    if (!dogId) return;
    const dog = dogById(dogId);
    if (!dog) return;
    const of = offersFor(dogId);
    of[kind] = (of[kind] || 0) + 1;
    const gb = gbFor(dogId);
    if (kind === 'flower') gb.flowers = (gb.flowers || 0) + 1;
    if (kind === 'treat' || kind === 'sweetpotato' || kind === 'ball') {
      if (kind === 'sweetpotato') gb.sweetpotato = (gb.sweetpotato || 0) + 1;
      else gb.treats = (gb.treats || 0) + 1;
    }
    saveOffers(); saveGb();

    const N = nicheOf(dogId);
    const D = decorFor(dogId);
    if (D.items.indexOf(kind) < 0) D.items.push(kind);
    saveDecor();
    if (N) sanctuary.applyDecor(N, D.items);

    toast(t(OFFER_LABEL[kind] || 'toast.msg', { name: dog.name }));
    if (kind === 'flower') awardPaws('flower');
    /* the guardian's first little act of the day is one paw here — but a candle
       offering already lights its own light, so it is never posted twice */
    ownerDailyPaw(dogId, kind === 'candle' ? { noCandle: true } : null);
    if (kind === 'candle' && cloudOn() && dog.remoteId) {
      RH.Cloud.addCandle(dog.remoteId).then(n => { if (n != null) dog.candleCount = n; }).catch(e => cloudWarn('addCandle', e));
    }
    if (state.activeId === dogId) fillMemorial(dogId);
    if (state.nicheId === dogId) renderNichePanel();
    if (state.agents.get(dogId)) {
      const a = state.agents.get(dogId);
      a.built.hop(0.32); a.happy = 1;
    }
  }

  /* ---------- niche panel ---------- */
  function focusNiche(dogId) {
    const N = sanctuary.niches.find(n => n.dogId === dogId);
    if (!N) return;
    if (N.hall && N.hall !== sanctuary.hallId) applyHall(N.hall, { silent: true, toast: false });
    state.nicheId = dogId;
    const pose = sanctuary.focusPose(dogId);
    if (pose) {
      /* a place far down the corridor: step to its bay first, then walk up */
      if (camera.position.distanceTo(pose.pos) > 13) {
        const ap = sanctuary.approachPose(dogId);
        if (ap) {
          camera.position.copy(ap.pos);
          const d0 = new THREE.Vector3().subVectors(ap.look, ap.pos);
          view.yaw = Math.atan2(-d0.x, -d0.z);
          view.pitch = -0.02;
          camera.rotation.set(view.pitch, view.yaw, 0);
        }
      }
      focusCameraOn(pose.pos, pose.look);
    }
    const panel = $('#nichePanel');
    panel.classList.add('is-open');
    document.body.classList.add('panel-open');
    panel.setAttribute('aria-hidden', 'false');
    renderNichePanel();
  }

  function closeNiche(silent) {
    state.nicheId = null;
    const panel = $('#nichePanel');
    panel.classList.remove('is-open');
    document.body.classList.remove('panel-open');
    panel.setAttribute('aria-hidden', 'true');
    focusAnim.active = false;
    if (!silent) {
      // step back into the corridor and turn to walk on
      const px = clamp(camera.position.x, -1.0, 1.0);
      const p = new THREE.Vector3(px, 1.62, camera.position.z);
      sanctuary.limitWalk(p);
      focusCameraOn(p, new THREE.Vector3(px, 1.55, p.z - 6));
    }
  }

  function stepNiche(dir) {
    const list = sanctuary.nichesInHall();
    let i = list.findIndex(n => n.dogId === state.nicheId);
    if (i < 0) i = 0;
    i = (i + dir + list.length) % list.length;
    focusNiche(list[i].dogId);
  }

  function renderNichePanel() {
    const id = state.nicheId;
    const dog = dogById(id);
    if (!dog) return;
    const N = sanctuary.niches.find(n => n.dogId === id);
    const gb = gbFor(id);
    const of = offersFor(id);
    $('#nichePhoto').src = dog.photo || 'assets/dog-bori.jpg';
    $('#nicheName').textContent = dog.name;
    $('#nicheMeta').textContent = [breedLabel(dog.breed), dog.date ? fmtDate(dog.date) : ''].filter(Boolean).join(' · ');
    const hb = $('#nicheHabit');
    if (hb) {
      const h = habitOf(dog);
      hb.textContent = h ? '“' + h + '”' : '';
      hb.hidden = !h;
    }
    renderNicheTraits(dog);
    $('#nicheLetter').textContent = letterOf(dog) || '—';
    const indexEl = $('#nicheIndex');
    if (indexEl) indexEl.textContent = N ? RH.seatLabel(N.index, state.lang) : '—';
    const notesEl = $('#nicheNotes');
    if (notesEl) {
      const notes = (gb.notes || []).slice().sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 3);
      notesEl.innerHTML = '';
      if (!notes.length) {
        const p = document.createElement('p');
        p.className = 'gb-empty';
        p.textContent = t('modal.empty');
        notesEl.appendChild(p);
      } else {
        notes.forEach(n => {
          const d = document.createElement('div');
          d.className = 'gb-item';
          const w = document.createElement('span');
          w.className = 'gb-who' + (n.mine ? ' mine' : '');
          w.textContent = n.who || '—';
          const p = document.createElement('p');
          p.textContent = n.text;
          d.appendChild(w); d.appendChild(p);
          notesEl.appendChild(d);
        });
      }
    }
    // photo slots
    const dogSlot = $('#slotDogPhoto img');
    if (dogSlot) dogSlot.src = canSeePhoto(dog, 'portrait') ? (dog.photo || '') : '';
    const famSlot = $('#slotFamilyPhoto img');
    if (famSlot) {
      const fam = (state.panelPhotos[id] && state.panelPhotos[id].family) || (dog.familyPhoto || '');
      const show = canSeePhoto(dog, 'family') ? fam : '';
      famSlot.src = show || '';
      famSlot.style.opacity = show ? '1' : '0';
    }
    const miniSlot = $('#slotMiniPhoto img');
    if (miniSlot) {
      const mini = decorFor(id).photos.mini || '';
      const showMini = canSeePhoto(dog, 'memory') ? mini : '';
      miniSlot.src = showMini;
      miniSlot.style.opacity = showMini ? '1' : '0';
    }
    renderPhotoVisRow(dog);
    renderDecorControls(id);
    renderVisibilityPanel(dog);
    renderNicheWall();
  }

  /* one chip per photo, only for the guardian: tap to change who may see it */
  function renderPhotoVisRow(dog) {
    const row = $('#photoVisRow');
    if (!row) return;
    const owner = isOwnerOf(dog);
    row.hidden = !owner;
    row.innerHTML = '';
    if (!owner || !dog) return;
    const ico = { portrait: '🐾', family: '👨‍👩‍👧', memory: '💫' };
    PHOTO_KINDS.forEach(kind => {
      const v = photoVisOf(dog, kind);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'photo-vis-chip ' + (v === 'private' ? 'is-private' : 'is-public');
      b.dataset.kind = kind;
      b.setAttribute('aria-pressed', v === 'private' ? 'true' : 'false');
      b.textContent = ico[kind] + ' ' + t('pvis.' + kind) + ' · ' + t('pvis.' + v);
      b.addEventListener('click', () => setPhotoVis(dog, kind, v === 'private' ? 'public' : 'private'));
      row.appendChild(b);
    });
  }

  /* a private photo leaves the 3D frames too, not just the list */
  function applyPhotoVisibility(N, dog) {
    if (!N || !dog) return;
    const place = (mesh, src, kind) => {
      if (!mesh || !mesh.material) return;
      if (!canSeePhoto(dog, kind) || !src) {
        mesh.material.map = U.pawPlaceholder(dog.name, dog.fur);
        mesh.material.needsUpdate = true;
        return;
      }
      U.loadImage(src).then(img => {
        if (!img) return;
        mesh.material.map = U.photoTexture(img);
        mesh.material.needsUpdate = true;
      }).catch(() => {});
    };
    place(N.frameMesh, dog.photo, 'portrait');
    place(N.familyMesh, dog.familyPhoto, 'family');
    place(N.miniMesh, dog.memoryPhoto || (decorFor(dog.id).photos || {}).mini, 'memory');
  }

  /* ---------- decorating panel ---------- */
  function renderDecorControls(id) {
    const D = decorFor(id);
    const lang = state.lang;

    const frameRow = $('#frameStyleRow');
    if (frameRow) {
      frameRow.innerHTML = '';
      Object.keys(RH.FRAME_STYLES).forEach(k => {
        const st = RH.FRAME_STYLES[k];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'style-chip' + (D.frameStyle === k ? ' is-active' : '');
        b.dataset.frame = k;
        b.setAttribute('aria-pressed', D.frameStyle === k ? 'true' : 'false');
        const sw = document.createElement('span');
        sw.className = 'sw';
        sw.style.background = st.swatch;
        const lb = document.createElement('span');
        lb.className = 'lb';
        lb.textContent = st[lang] || st.en;
        b.appendChild(sw); b.appendChild(lb);
        b.addEventListener('click', () => {
          D.frameStyle = k;
          saveDecor();
          const N = nicheOf(id);
          if (N) sanctuary.setFrameStyle(N, k);
          cloudSaveDog(dogById(id), { frame_style: k });
          renderNichePanel();
          toast(t('toast.frame', { name: st[lang] || st.en }));
        });
        frameRow.appendChild(b);
      });
    }

    const urnRow = $('#urnStyleRow');
    if (urnRow) {
      urnRow.innerHTML = '';
      Object.keys(RH.URN_STYLES).forEach(k => {
        const st = RH.URN_STYLES[k];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'style-chip' + (D.urnStyle === k ? ' is-active' : '');
        b.dataset.urn = k;
        b.setAttribute('aria-pressed', D.urnStyle === k ? 'true' : 'false');
        const sw = document.createElement('span');
        sw.className = 'sw';
        sw.style.background = st.swatch;
        sw.style.borderRadius = '50% 50% 40% 40%';
        const lb = document.createElement('span');
        lb.className = 'lb';
        lb.textContent = st[lang] || st.en;
        b.appendChild(sw); b.appendChild(lb);
        b.addEventListener('click', () => {
          D.urnStyle = k;
          saveDecor();
          const N = nicheOf(id);
          if (N) sanctuary.setUrnStyle(N, k);
          cloudSaveDog(dogById(id), { urn_color: k });
          renderNichePanel();
          toast(t('toast.urn', { name: st[lang] || st.en }));
        });
        urnRow.appendChild(b);
      });
    }

    const cats = $('#decorCats');
    if (cats) {
      cats.innerHTML = '';
      RH.DECOR_CATS.forEach(c => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = state.decorCat === c.id ? 'is-active' : '';
        b.dataset.cat = c.id;
        b.textContent = c[lang] || c.en;
        b.addEventListener('click', () => { state.decorCat = c.id; renderDecorControls(id); });
        cats.appendChild(b);
      });
    }

    const grid = $('#decorGrid');
    if (grid) {
      grid.innerHTML = '';
      RH.DECOR_ITEMS.filter(item => item.cat === state.decorCat).forEach(item => {
        const on = D.items.indexOf(item.id) >= 0;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'decor-item' + (on ? ' is-on' : '');
        b.dataset.decor = item.id;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.title = decorLabel(item, lang);
        const ico = document.createElement('span');
        ico.className = 'di-ico';
        ico.textContent = item.emoji;
        const lb = document.createElement('span');
        lb.className = 'di-lb';
        lb.textContent = decorLabel(item, lang);
        const mark = document.createElement('i');
        mark.className = 'di-mark';
        mark.textContent = '✓';
        b.appendChild(ico); b.appendChild(lb); b.appendChild(mark);
        b.addEventListener('click', () => toggleDecor(item.id));
        grid.appendChild(b);
      });
    }

    const cnt = $('#decorCount');
    if (cnt) cnt.textContent = D.items.length ? String(D.items.length) : '';
  }

  function decorLabel(item, lang) {
    if (!item) return '';
    /* a water-and-treat bowl is still a bowl overseas; only the Korean
       word for kibble is left out of the overseas wording */
    if (treeGift() && item.intl && item.intl[lang]) return item.intl[lang];
    return item[lang] || item.en;
  }

  function toggleDecor(itemId) {
    const id = state.nicheId;
    const dog = dogById(id);
    if (!dog) return;
    const D = decorFor(id);
    const at = D.items.indexOf(itemId);
    if (at >= 0) D.items.splice(at, 1); else D.items.push(itemId);
    saveDecor();
    const N = nicheOf(id);
    if (N) sanctuary.applyDecor(N, D.items);
    renderNichePanel();
    const item = RH.DECOR_ITEMS.find(x => x.id === itemId);
    toast(t(at >= 0 ? 'toast.decorOff' : 'toast.decorOn', { name: decorLabel(item, state.lang) }));
  }

  function resetDecor(mode) {
    const id = state.nicheId;
    if (!id) return;
    const D = decorFor(id);
    D.items = mode === 'default' ? DECOR_DEFAULT.slice() : [];
    saveDecor();
    const N = nicheOf(id);
    if (N) sanctuary.applyDecor(N, D.items);
    renderNichePanel();
    toast(t(mode === 'default' ? 'toast.decorDefault' : 'toast.decorClear'));
  }

  function submitNicheNote() {
    const id = state.nicheId;
    if (!id) return;
    const input = $('#nicheNoteInput');
    const raw = (input.value || '').trim();
    if (!raw) return;
    const text = maskBeforeSave(raw);
    const dog = dogById(id);
    const gb = gbFor(id);
    const note = { who: t('guest.you'), text, mine: true, t: Date.now() };
    gb.notes.push(note);
    saveGb();
    input.value = '';
    renderNichePanel();
    cloudAddNote(dog, 'guestbook', text, { onLocal: note });
    toast(t('toast.msg'));
  }

  function pickNichePhoto(kind) {
    const input = kind === 'dog' ? $('#nicheDogInput') : kind === 'mini' ? $('#nicheMiniInput') : $('#nicheFamilyInput');
    if (input) input.click();
  }

  async function onNichePhoto(e, kind) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const dataUrl = await preparePhoto(file, { max: kind === 'mini' ? 480 : 640, prefix: kind });
    e.target.value = '';
    if (!dataUrl) return;
    const dog = dogById(state.nicheId);
    if (!dog) return;
    /* a photo with a guardian in it starts private, every time */
    if (kind === 'family') {
      dog.photoVis = Object.assign({}, dog.photoVis || {});
      if (dog.photoVis.family !== 'public') dog.photoVis.family = 'private';
    }
    const D = decorFor(dog.id);
    const N = nicheOf(dog.id);
    if (kind === 'dog') {
      dog.photo = dataUrl;
      D.photos.dog = dataUrl;
      saveDecor();
      if (dog.custom) saveDogs();
      const img = await U.loadImage(dataUrl);
      if (N && img) {
        N.frameTexture = U.photoTexture(img);
        sanctuary.setFrameTexture(N, N.frameTexture);
      }
      const agent = state.agents.get(dog.id);
      if (agent && img && dog.custom) {
        if (agent.badge) { agent.group.remove(agent.badge); agent.badge.material.map.dispose(); }
        meadow.attachBadge(agent, img, dog);
      }
    } else if (kind === 'mini') {
      D.photos.mini = dataUrl;
      dog.memoryPhoto = dataUrl;
      saveDecor();
      const img = await U.loadImage(dataUrl).catch(() => null);
      if (N && img) sanctuary.setMiniTexture(N, U.photoTexture(img));
    } else {
      state.panelPhotos[dog.id] = state.panelPhotos[dog.id] || {};
      state.panelPhotos[dog.id].family = dataUrl;
      dog.familyPhoto = dataUrl;
      D.photos.family = dataUrl;
      saveDecor();
      if (dog.custom) saveDogs();
      const img = await U.loadImage(dataUrl);
      if (N && img && N.familyMesh) {
        N.familyMesh.material.map = U.photoTexture(img);
        N.familyMesh.material.needsUpdate = true;
      }
    }
    renderNichePanel();
    if (cloudOn() && dog.remoteId) {
      const kindMap = { dog: 'portrait', family: 'family', mini: 'memory' };
      const mapKind = kindMap[kind] || 'portrait';
      RH.Cloud.uploadPhoto({ memorialId: dog.remoteId, kind: mapKind, dataUrl: dataUrl, visibility: photoVisOf(dog, mapKind) })
        .then(res => { if (res) dog.cloudPhotos = Object.assign({}, dog.cloudPhotos, { [kind]: res.path }); })
        .catch(err => cloudWarn('uploadPhoto:' + kind, err));
    }
    toast(t('toast.photos'));
  }

  /* ---------- register ---------- */
  /* 나만 보기 is where every new place starts: the guardian has to choose to be
     seen, not to be hidden (2026-12-05) */
  let regState = { species: 'dog', breed: 'maltese', fur: 'cream', guardian: 'mom', memorial: 'both', photo: null, photoVis: 'public', traits: [], visibility: 'private' };

  function openRegister() {
    if (needsAccountForRegister()) { openAccountGate(); return; }
    openRegisterSheet();
  }

  function openRegisterSheet() {
    openModalEl($('#mRegister'));
    $('#regName').value = '';
    $('#regLetter').value = '';
    $('#regDate').value = new Date().toISOString().slice(0, 10);
    if ($('#regHabit')) $('#regHabit').value = '';
    if ($('#regBirth')) $('#regBirth').value = '';
    $('#photoPreview').hidden = true;
    $('#uploadEmpty').style.display = '';
    $('#photoInput').value = '';
    const startHall = hallSpaceLeft(state.hall) > 0 ? state.hall : firstHallWithSpace();
    regState = { species: 'dog', breed: 'maltese', fur: 'cream', guardian: 'mom', memorial: 'both', photo: null, photoVis: 'public', traits: [], visibility: 'private', hall: startHall };
    renderSpeciesChips();
    renderHallPicker();
    renderBreedChips();
    renderGuardianChips();
    renderMemorialChips();
    renderVisibilityChips();
    renderPhotoVisChips();
    renderSwatches();
    renderTraitChips('#traitRow', regState.traits, toggleRegTrait);
    initPreview();
    setTimeout(() => { $('#regName').focus(); }, 260);
  }

  function closeRegister() {
    closeModal($('#mRegister'));
    if (preview) { preview.dog = null; }
  }

  /* v11 — 어느 관에 모실지: the hall a new companion will rest in */
  function renderHallPicker() {
    const wrap = $('#hallPicker');
    if (!wrap || !sanctuary) return;
    const lang = state.lang === 'en' ? 'en' : 'ko';
    wrap.innerHTML = '';
    RH.HALLS.forEach(h => {
      const used = sanctuary.hallCount(h.id);
      const full = used >= RH.SLOTS_PER_HALL;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.hall = h.id;
      btn.className = 'hall-opt' + (regState.hall === h.id ? ' is-active' : '') + (full ? ' is-full' : '');
      btn.disabled = full;
      const b = document.createElement('b');
      b.textContent = h.no[lang] + ' · ' + h[lang];
      const em = document.createElement('em');
      em.textContent = h.line[lang];
      const sp = document.createElement('span');
      sp.textContent = t(full ? 'hall.full' : 'hall.left', { n: Math.max(0, RH.SLOTS_PER_HALL - used) });
      btn.appendChild(b); btn.appendChild(em); btn.appendChild(sp);
      btn.addEventListener('click', () => {
        if (full) return;
        regState.hall = h.id;
        renderHallPicker();
      });
      wrap.appendChild(btn);
    });
    const hint = $('#hallPickHint');
    if (hint) hint.textContent = t('reg.hallHint', { name: RH.hallName(regState.hall, state.lang) });
  }

  function renderSpeciesChips() {
    const wrap = $('#speciesRow');
    if (!wrap) return;
    wrap.innerHTML = '';
    RH.SPECIES.forEach(s => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.species = s.id;
      if (regState.species === s.id) btn.classList.add('is-active');
      const ico = document.createElement('span');
      ico.className = 'sp-emoji'; ico.textContent = s.emoji;
      const lb = document.createElement('span');
      lb.textContent = speciesLabel(s.id);
      btn.appendChild(ico); btn.appendChild(lb);
      btn.addEventListener('click', () => {
        if (regState.species === s.id) return;
        regState.species = s.id;
        const list = breedsFor(s.id);
        regState.breed = list.length ? list[0].id : 'maltese';
        if (s.furs && s.furs.indexOf(regState.fur) < 0) regState.fur = s.furs[0];
        renderSpeciesChips();
        renderBreedChips();
        renderSwatches();
        rebuildPreviewDog();
      });
      wrap.appendChild(btn);
    });
  }

  function renderMemorialChips() {
    const wrap = $('#memorialRow');
    if (!wrap) return;
    wrap.innerHTML = '';
    [['niche', '🏛️', 'memorial.niche'], ['tree', '🌳', 'memorial.tree'], ['both', '✨', 'memorial.both']].forEach(([k, ico, key]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.memorial = k;
      if (regState.memorial === k) btn.classList.add('is-active');
      btn.textContent = ico + ' ' + t(key);
      btn.addEventListener('click', () => {
        regState.memorial = k;
        $$('#memorialRow button').forEach(x => x.classList.toggle('is-active', x.dataset.memorial === k));
      });
      wrap.appendChild(btn);
    });
  }

  function renderVisibilityChips() {
    const wrap = $('#visibilityRow');
    if (!wrap) return;
    wrap.innerHTML = '';
    [['private', '🔒'], ['invite', '💌'], ['public', '🌍']].forEach(([v, ico]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.vis = v;
      btn.setAttribute('aria-pressed', regState.visibility === v ? 'true' : 'false');
      if (regState.visibility === v) btn.classList.add('is-active');
      btn.textContent = ico + ' ' + t('vis.' + v);
      btn.addEventListener('click', () => {
        regState.visibility = v;
        $$('#visibilityRow button').forEach(x => {
          const on = x.dataset.vis === v;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        const hint = $('#visHint');
        if (hint) hint.textContent = t('vis.hint.' + v);
      });
      wrap.appendChild(btn);
    });
    const hint = $('#visHint');
    if (hint) hint.textContent = t('vis.hint.' + regState.visibility);
  }

  /* ---------- one photo, one answer: who may see it ---------- */
  function renderPhotoVisChips() {
    const wrap = $('#regPhotoVisRow');
    if (!wrap) return;
    wrap.innerHTML = '';
    [['public', '🌍'], ['private', '🔒']].forEach(([v, ico]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.pvis = v;
      btn.setAttribute('aria-pressed', regState.photoVis === v ? 'true' : 'false');
      if (regState.photoVis === v) btn.classList.add('is-active');
      btn.textContent = ico + ' ' + t('pvis.' + v);
      btn.addEventListener('click', () => {
        regState.photoVis = v;
        $$('#regPhotoVisRow button').forEach(x => {
          const on = x.dataset.pvis === v;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        const h = $('#regPhotoVisHint');
        if (h) h.textContent = t('reg.photoVisHint.' + v);
      });
      wrap.appendChild(btn);
    });
    const h = $('#regPhotoVisHint');
    if (h) h.textContent = t('reg.photoVisHint.' + regState.photoVis);
  }

  function renderBreedChips() {
    const wrap = $('#breedRow');
    if (!wrap) return;
    wrap.innerHTML = '';
    breedsFor(regState.species).forEach(b => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = b[state.lang] || b.en;
      btn.dataset.breed = b.id;
      if (regState.breed === b.id) btn.classList.add('is-active');
      btn.addEventListener('click', () => {
        regState.breed = b.id;
        $$('#breedRow button').forEach(x => x.classList.toggle('is-active', x.dataset.breed === b.id));
        rebuildPreviewDog();
      });
      wrap.appendChild(btn);
    });
  }

  function renderGuardianChips() {
    const wrap = $('#guardianRow');
    if (!wrap) return;
    wrap.innerHTML = '';
    RH.GUARDIANS.forEach(g => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = g[state.lang] || g.en;
      btn.dataset.guardian = g.id;
      if (regState.guardian === g.id) btn.classList.add('is-active');
      btn.addEventListener('click', () => {
        regState.guardian = g.id;
        $$('#guardianRow button').forEach(x => x.classList.toggle('is-active', x.dataset.guardian === g.id));
      });
      wrap.appendChild(btn);
    });
  }

  function openReply(id) {
    const dog = dogById(id);
    if (!dog) return;
    const g = RH.GUARDIANS.find(x => x.id === (dog.guardian || 'family')) || RH.GUARDIANS[4];
    const title = g[state.lang] || g.en;
    let body = t('reply.body', { title });
    const habit = habitOf(dog);
    if (habit) body += '\n\n' + t('reply.habit', { name: dog.name, habit: habit });
    const traits = traitsOf(dog);
    if (traits.length) {
      const key = 'reply.trait.' + traits[0];
      const line = t(key);
      if (line && line !== key) body += '\n\n' + line;
    }
    $('#replyBody').textContent = body;
    $('#replySign').textContent = t('reply.sign', { name: dog.name });
    const m = $('#mReply');
    m.dataset.dog = id;
    openModalEl(m);
  }

  function renderSwatches() {
    const wrap = $('#furRow');
    if (!wrap) return;
    wrap.innerHTML = '';
    const sp = RH.speciesOf(regState.species);
    const ids = sp.furs || null;
    RH.FURS.filter(f => !ids || ids.indexOf(f.id) >= 0).forEach(f => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.background = f.hex;
      btn.title = f[state.lang];
      btn.dataset.fur = f.id;
      if (regState.fur === f.id) btn.classList.add('is-active');
      btn.addEventListener('click', () => {
        regState.fur = f.id;
        $$('#furRow button').forEach(x => x.classList.toggle('is-active', x.dataset.fur === f.id));
        rebuildPreviewDog();
      });
      wrap.appendChild(btn);
    });
  }

  async function onPhotoPicked(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    /* redrawn on a canvas, so no EXIF (GPS · camera · time) travels with it */
    const dataUrl = await preparePhoto(file, { max: 640, prefix: 'portrait' });
    e.target.value = '';
    if (!dataUrl) return;
    regState.photo = dataUrl;
    const img = $('#photoPreview');
    img.src = dataUrl; img.hidden = false;
    $('#uploadEmpty').style.display = 'none';
    if (preview) preview.photoImg = await U.loadImage(dataUrl);
  }

  /* one door for every photo a guardian hands us: type and size checked, EXIF
     gone, a random name instead of theirs (RH.Privacy.prepareImage) */
  async function preparePhoto(file, opts) {
    if (!file) return null;
    if (!RH.Privacy) return null;
    const ready = await RH.Privacy.prepareImage(file, opts || {});
    if (ready.error) {
      const key = ready.error === 'size' ? 'photo.tooBig' : ready.error === 'type' ? 'photo.badType' : 'photo.readFail';
      toast(t(key));
      return null;
    }
    return ready.dataUrl;
  }

  /* kept for older callers: same promise, one shape */
  function shrinkImage(file, max) {
    return preparePhoto(file, { max: max || 640, prefix: 'paw' });
  }

  function initPreview() {
    const canvas = $('#dogPreview');
    if (!canvas || preview) { rebuildPreviewDog(); return; }
    const r = canvas.getBoundingClientRect();
    const pr = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    pr.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    pr.setSize(Math.max(120, r.width), Math.max(120, r.height), false);
    pr.outputColorSpace = THREE.SRGBColorSpace;
    pr.toneMapping = THREE.ACESFilmicToneMapping;
    pr.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, Math.max(0.4, r.width / Math.max(1, r.height)), 0.1, 30);
    cam.position.set(0, 1.05, 3.0);
    cam.lookAt(0, 0.58, 0);
    scene.add(new THREE.HemisphereLight(0xFFF3E0, 0xC9A98A, 1.5));
    const d = new THREE.DirectionalLight(0xFFE6C4, 2.2);
    d.position.set(2, 4, 3);
    scene.add(d);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshStandardMaterial({ color: 0xF3DDC4, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    scene.add(floor);
    preview = { renderer: pr, scene, camera: cam, dog: null, yaw: 0.18, dragging: false, lastX: 0, photoImg: null };
    canvas.addEventListener('pointerdown', e => { preview.dragging = true; preview.lastX = e.clientX; });
    canvas.addEventListener('pointermove', e => {
      if (!preview.dragging) return;
      preview.yaw += (e.clientX - preview.lastX) * 0.01;
      preview.lastX = e.clientX;
    });
    window.addEventListener('pointerup', () => { if (preview) preview.dragging = false; });
    rebuildPreviewDog();
  }

  function rebuildPreviewDog() {
    if (!preview) return;
    if (preview.dog) { preview.scene.remove(preview.dog.group); disposeGroup(preview.dog.group); }
    const fur = furOf(regState.fur);
    const built = RH.buildPet({ species: regState.species, breed: regState.breed, fur: fur.hex, shade: fur.shade, seed: 4 });
    built.group.scale.setScalar(regState.species === 'hamster' ? 1.5 : regState.species === 'bird' ? 1.35 : 1.22);
    built.group.position.y = 0.02;
    preview.scene.add(built.group);
    preview.dog = built;
  }

  function disposeGroup(g) {
    g.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map && o.material.map.dispose) { try { o.material.map.dispose(); } catch (e) {} }
        o.material.dispose && o.material.dispose();
      }
    });
  }

  function submitRegister(e) {
    e.preventDefault();
    const name = ($('#regName').value || '').trim();
    if (!name) {
      $('#regName').focus();
      toast(t('reg.needName'));
      return;
    }
    const fur = furOf(regState.fur);
    const sp = RH.speciesOf(regState.species);
    const Zn = U.ZONES[sp.zone] || U.ZONES.dog;
    const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 99);
    const pos = [Zn.x + (Math.random() - 0.5) * 9, Zn.z + (Math.random() - 0.5) * 9];
    const dog = {
      id, name, nameKo: '', species: sp.id, breed: regState.breed, fur: fur.hex, shade: fur.shade,
      date: $('#regDate').value, letter: maskBeforeSave(($('#regLetter').value || '').trim()),
      habit: maskBeforeSave(($('#regHabit').value || '').trim()), birth: ($('#regBirth').value || ''),
      traits: regState.traits.slice(),
      photo: regState.photo, custom: true, demo: false, cloud: false, pos, energy: 0.9, seed: Math.random() * 100,
      guardian: regState.guardian, memorial: regState.memorial, visibility: regState.visibility,
      photoVis: { portrait: regState.photoVis === 'private' ? 'private' : 'public' },
      outfit: outfitFor(id), zone: sp.zone,
      hall: hallSpaceLeft(regState.hall) > 0 ? regState.hall : firstHallWithSpace()
    };
    state.dogs.push(dog);

    const agent = meadow.addDog(dog);
    agent.group.scale.setScalar(1.15);
    state.agents.set(dog.id, agent);
    if (regState.photo) {
      U.loadImage(regState.photo).then(img => { if (img) meadow.attachBadge(agent, img, dog); }).catch(() => {});
      U.loadImage(regState.photo).then(img => {
        if (!img) return;
        const N = sanctuary.niches.find(n => n.dogId === dog.id);
        if (N) { N.frameTexture = U.photoTexture(img); sanctuary.setFrameTexture(N, N.frameTexture); }
      }).catch(() => {});
    }

    if (dog.memorial !== 'tree') {
      const N = sanctuary.addNiche(dog);
      const regDecor = decorFor(dog.id);
      sanctuary.setFrameStyle(N, regDecor.frameStyle);
      sanctuary.setUrnStyle(N, regDecor.urnStyle);
      sanctuary.applyDecor(N, regDecor.items);
      applyPhotoVisibility(N, dog);
    }
    if (dog.memorial !== 'niche') {
      meadow.zones.plantTree(dog);
    }

    // sparkle welcome
    for (let i = 0; i < 3; i++) setTimeout(() => { agent.built.hop(0.34); agent.happy = 1; }, i * 260);

    saveDogs();
    state.hall = dog.hall;
    savePrefs();
    renderHallBar();
    if (cloudOn()) {
      RH.Cloud.saveMemorial(dog, { photoDataUrl: regState.photo, photoVisibility: dog.photoVis.portrait, lang: state.lang }).then(row => {
        if (row && row.id) {
          dog.remoteId = row.id;
          dog.userToken = row.user_token || RH.Cloud.userToken;
          dog.cloud = true;
          saveDogs();
        }
      }).catch(e => cloudWarn('saveMemorial', e));
    }
    saveGbForNewDog(dog);
    updateEasel();
    closeRegister();
    renderRail();
    toast(t('toast.registered', { name }));
    if (dog.memorial !== 'niche') setTimeout(() => toast(t('toast.treePlanted', { name })), 900);
    applyI18n();
    setTimeout(() => openReply(dog.id), 900);

    // gently turn the visitor toward the newcomer
    const dx = agent.pos.x - camera.position.x, dz = agent.pos.y - camera.position.z;
    const targetYaw = Math.atan2(-dx, -dz);
    const from = view.yaw;
    let t0 = performance.now();
    (function turn() {
      const k = Math.min(1, (performance.now() - t0) / 1200);
      view.yaw = U.angleLerp(from, targetYaw, k * k * (3 - 2 * k));
      if (k < 1) requestAnimationFrame(turn);
    })();
  }

  function saveGbForNewDog(dog) {
    const gb = gbFor(dog.id);
    if (!gb.notes.length) {
      gb.notes.push({ who: t('you.tag'), text: letterOf(dog) || '—', mine: true, t: Date.now() });
    }
    saveGb();
  }

  /* ---------- the Steady Pass ---------- */
  function openPass() {
    openModalEl($('#mPass'));
    renderPass();
  }

  function renderPass() {
    $$('#mPass [data-plan]').forEach(b => {
      const on = b.dataset.plan === state.passChoice;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const price = $('#planPrice');
    if (price) price.textContent = priceText(state.passChoice === 'annual' ? 'annual' : 'monthly');
    const customPrice = $('#customPrice');
    if (customPrice) customPrice.textContent = priceText('custom');
    const note = $('#planNote');
    if (note) note.textContent = state.passChoice === 'annual' ? t('pass.annualNote') : '';
    /* the small print under the tiers tells the truth about this visitor's
       market: a hosted Polar checkout overseas, the free preview in Korea */
    const demoNote = $('#passNote');
    if (demoNote) demoNote.textContent = t(checkoutUrlFor('monthly') ? 'pass.polarNote' : 'pass.demo');
    const termsBtn = $('#btnTerms');
    if (termsBtn) termsBtn.hidden = !treeGift();

    const active = hasPass();
    const st = $('#passStatus');
    if (st) {
      st.hidden = !active;
      if (active) {
        const renew = fmtShortDay(passRenewISO());
        let line = state.pass.license
          ? t('lic.active')
          : t('pass.active', { plan: passPlanName(), date: renew });
        if (!state.pass.license && state.pass.canceled) line += ' · ' + t('pass.canceled', { date: renew });
        const stText = $('#passStatusText');
        if (stText) stText.textContent = line;
      }
    }
    /* cancelling a subscription belongs on the receipt / the Polar portal,
       so the local cancel button is only for the Korean preview pass */
    const cancelBtn = $('#btnCancelPass');
    if (cancelBtn) cancelBtn.hidden = !active || !!state.pass.canceled || !!state.pass.license;

    /* the key box exists only where a paid product does, and disappears once
       a pass is open on this browser */
    const licBox = $('#licenseBox');
    if (licBox) licBox.hidden = !RH.licenseAvailable() || active;

    $$('#mPass [data-tier]').forEach(b => {
      const tier = b.dataset.tier;
      if (tier === 'free') {
        b.disabled = true;
        b.textContent = t('pass.current');
      } else if (tier === 'keepsake') {
        const settled = active && !state.pass.canceled;
        b.disabled = settled;
        b.textContent = settled ? t('pass.owned') : t('pass.start');
      } else if (tier === 'custom') {
        b.disabled = false;
        b.textContent = checkoutUrlFor('custom') ? t('pass.order') : t('pass.inquiry');
      }
    });
  }

  function pickPlan(plan) {
    state.passChoice = plan === 'annual' ? 'annual' : 'monthly';
    savePrefs();
    renderPass();
  }

  function choosePlan(plan) {
    const key = plan === 'annual' ? 'annual' : 'monthly';
    /* overseas this is a real purchase: hand the visitor to Polar and wait
       for the payment before anything is switched on here */
    if (openCheckout(key)) return;
    const months = RH.PASS_PLANS[key].months;
    const now = new Date();
    state.pass = {
      tier: 'steady', plan: key,
      since: now.toISOString(),
      renew: addMonths(now, months).toISOString(),
      canceled: false
    };
    U.save(U.KEYS.pass, state.pass);
    renderPass();
    toast(t('toast.pass'));
    setTimeout(() => closeModal($('#mPass')), 700);
    if (state.activeId) fillMemorial(state.activeId);
    if ($('#mAlbum').classList.contains('open')) renderAlbum();
  }

  function cancelPass() {
    if (!state.pass) return;
    state.pass.canceled = true;
    state.pass.cancelAt = state.pass.renew;
    U.save(U.KEYS.pass, state.pass);
    renderPass();
    toast(t('pass.canceled', { date: fmtShortDay(state.pass.cancelAt) }));
  }

  function customInquiry() {
    if (openCheckout('custom')) return;
    toast(t('pass.customToast'));
  }

  /* ---------- a license key the buyer already has ----------
     Polar emails a PAWLIT-… key with every Pawlit Plus receipt. Entering it
     here validates the key with Polar's public customer-portal endpoint and
     opens the pass on this browser. The box only exists on an overseas
     connection, because only that market has a product to sell. */
  function licenseStatus(stateName, text) {
    const el = $('#licenseStatus');
    if (!el) return;
    el.dataset.state = stateName || '';
    el.textContent = text || '';
  }

  function licensePost(url, body) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), 12000) : null;
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: ctl ? ctl.signal : undefined
    }).then(res => {
      if (timer) clearTimeout(timer);
      return res.text().then(text => {
        let data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) {}
        return { ok: res.ok, status: res.status, data: data };
      });
    }).catch(err => {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function checkLicenseKey(key) {
    const cfg = RH.LICENSE || {};
    const api = cfg.api || {};
    return licensePost(api.validate, {
      key: key, organization_id: cfg.organizationId
    }).then(res => {
      if (res.status === 404) return { ok: false, message: t('lic.invalid') };
      if (!res.ok) return { ok: false, message: t('lic.server') };
      const data = res.data || {};
      if (data.status !== 'granted') return { ok: false, message: t('lic.invalid') };
      /* one organization can hold other products' keys (Reportly, portraits):
         only the Pawlit Plus benefit opens this pass */
      if (cfg.benefitId && data.benefit_id && data.benefit_id !== cfg.benefitId) {
        return { ok: false, message: t('lic.other') };
      }
      if (data.expires_at && Date.parse(data.expires_at) <= Date.now()) {
        return { ok: false, message: t('lic.expired', { date: fmtShortDay(data.expires_at) }) };
      }
      return licensePost(api.activate, {
        key: key, organization_id: cfg.organizationId, label: 'Pawlit web'
      }).then(act => {
        if (act.status === 400) return { ok: false, message: t('lic.limited') };
        return {
          ok: true,
          data: data,
          activationId: act.ok && act.data && act.data.id ? act.data.id : ''
        };
      });
    }).catch(() => ({ ok: false, message: t('lic.offline') }));
  }

  function submitLicense(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!RH.licenseAvailable()) return;
    const input = $('#licenseKey');
    const btn = $('#licenseSubmit');
    const key = input ? String(input.value || '').trim().toUpperCase() : '';
    if (!key) {
      licenseStatus('error', t('lic.empty'));
      if (input) input.focus();
      return;
    }
    licenseStatus('checking', t('lic.checking'));
    if (btn) btn.disabled = true;
    checkLicenseKey(key).then(res => {
      if (btn) btn.disabled = false;
      if (!res.ok) {
        licenseStatus('error', res.message);
        if (input) input.focus();
        return;
      }
      const d = res.data || {};
      state.pass = {
        tier: 'steady', plan: 'monthly',
        since: new Date().toISOString(),
        renew: d.expires_at || null,
        canceled: false,
        license: {
          key: key,
          displayKey: d.display_key || key,
          benefitId: d.benefit_id || '',
          customerId: d.customer_id || '',
          activationId: res.activationId || '',
          validatedAt: new Date().toISOString()
        }
      };
      U.save(U.KEYS.pass, state.pass);
      if (input) input.value = '';
      licenseStatus('ok', t('lic.ok'));
      renderPass();
      toast(t('lic.ok'));
      if (state.activeId) fillMemorial(state.activeId);
      if ($('#mAlbum').classList.contains('open')) renderAlbum();
    });
  }

  /* legacy entry point — older notes and the v2 suite call this 'keepsake' */
  function chooseTier(tier) {
    if (tier === 'free') return;
    if (tier === 'custom') return customInquiry();
    return choosePlan(state.passChoice);
  }

  /* ---------- back from the overseas checkout ----------
     Polar returns the buyer to https://pawlit.kr/?checkout=success. Nothing
     on this device proves the payment by itself, so the redirect thanks them
     and points at the receipt instead of switching the pass on. */
  function handleCheckoutReturn() {
    let q = null;
    try { q = new URLSearchParams(location.search || ''); } catch (e) { return; }
    if (!q || q.get('checkout') !== 'success') return;
    if (!checkoutUrlFor('monthly')) return;
    try { history.replaceState(null, '', location.pathname + (location.hash || '')); } catch (e) {}
    setTimeout(() => toast(t('pass.thanks')), 1100);
  }
  function copyInvite() {
    const url = location.origin + location.pathname + '#invite=' + (state.activeId || 'meadow');
    const done = () => toast(t('pass.copied'));
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(() => fallbackCopy(url, done));
    } else fallbackCopy(url, done);
  }
  function fallbackCopy(text, done) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove(); done();
    } catch (e) { toast(text); }
  }

  /* ============================================================
     v7 — an invitation, a candle relay and a quiet thank-you
     A friend opens the link, lights one candle a day, and the paw
     goes to the companion and to the shared shelter-food gauge.
     ============================================================ */
  const RELAY_KEY = 'rh.relay.v1';
  const RELAY_THANKS_AT = 30;

  function loadRelay() {
    const r = U.load(RELAY_KEY, null) || {};
    r.pets = r.pets && typeof r.pets === 'object' ? r.pets : {};
    if (!r.guestId) r.guestId = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    if (!('passGift' in r)) r.passGift = null;
    if (!r.flowers || typeof r.flowers !== 'object') r.flowers = {};
    U.save(RELAY_KEY, r);
    return r;
  }
  function saveRelay() { U.save(RELAY_KEY, state.relay); }

  function relayFor(id) {
    if (!state.relay.pets[id]) state.relay.pets[id] = { total: 0, days: {}, thanks: false };
    const p = state.relay.pets[id];
    p.days = p.days && typeof p.days === 'object' ? p.days : {};
    p.total = Number(p.total) || 0;
    return p;
  }

  function relayToday(id) {
    const p = relayFor(id), k = todayKey();
    if (!p.days[k]) p.days[k] = { guests: {} };
    if (!p.days[k].guests) p.days[k].guests = {};
    return p.days[k];
  }

  /* the guardian is the device that placed this companion — or the account
     that signed in to carry it to another device (owner_id) */
  function isOwnerOf(dog) {
    if (!dog || !dog.custom) return false;
    if (!dog.cloud) return true;
    return !!(RH.Cloud && RH.Cloud.isMine && RH.Cloud.isMine(dog));
  }

  /* ---------- who may see a place ----------
     public  → everyone on the hill
     invite  → the guardian, or someone holding the invitation link
     private → the guardian only (this device, or the signed-in account) */
  const VIS_VALUES = ['public', 'invite', 'private'];

  function visibilityOf(dog) {
    if (!dog) return 'public';
    if (dog.visibility === 'private' || dog.visibility === 'invite') return dog.visibility;
    if (dog.isPublic === false) return 'private';
    return 'public';
  }

  function invitedToDog(dog) {
    const inv = state.inviteId;
    if (!inv || !dog) return false;
    return dog.id === inv || dog.remoteId === inv;
  }

  function canSeeDog(dog) {
    if (!dog) return false;
    const v = visibilityOf(dog);
    if (v === 'public') return true;
    if (isOwnerOf(dog)) return true;
    if (v === 'invite' && invitedToDog(dog)) return true;
    return false;
  }

  /* ---------- who may see a photo ----------
     one answer per photo, not one per place:
       portrait · 아이 사진   → 공개가 기본 (추모관에 걸리는 사진)
       family   · 가족사진   → 비공개가 기본 (사람이 나온 사진, 2026-12-05)
       memory   · 추억 사진 → 공개가 기본
     비공개 사진은 보호자에게만 보이고, 언덕·추모당·온기 정원 어디에도 그리지 않는다. */
  const PHOTO_KINDS = ['portrait', 'family', 'memory'];

  function defaultPhotoVis(kind) { return kind === 'family' ? 'private' : 'public'; }

  function photoVisOf(dog, kind) {
    const v = dog && dog.photoVis && dog.photoVis[kind];
    if (v === 'private' || v === 'public') return v;
    return defaultPhotoVis(kind);
  }

  function canSeePhoto(dog, kind) {
    return photoVisOf(dog, kind) === 'public' || isOwnerOf(dog);
  }

  function setPhotoVis(dog, kind, v) {
    if (!dog || PHOTO_KINDS.indexOf(kind) < 0) return;
    const was = photoVisOf(dog, kind);
    const next = v === 'private' ? 'private' : 'public';
    if (next === was) return;
    paintPhotoVis(dog, kind, next);
    if (!cloudOn() || !dog.remoteId || !RH.Cloud.setPhotoVisibility) {
      toast(t('pvis.changed', { k: t('pvis.' + kind), v: t('pvis.' + next) }));
      return;
    }
    /* the file moves with the answer (public bucket ↔ private bucket).
       If it could not move, the chip goes back and we say so — a chip that
       says 'private' while the file is still public would be a lie. */
    RH.Cloud.setPhotoVisibility(dog.remoteId, kind, next).then(res => {
      if (!res) {
        paintPhotoVis(dog, kind, was);
        toast(t('pvis.failed'));
        return;
      }
      if (res.url) {
        const field = { portrait: 'photo', family: 'familyPhoto', memory: 'memoryPhoto' }[kind];
        if (field) dog[field] = res.url;
        const N = nicheOf(dog.id);
        if (N) applyPhotoVisibility(N, dog);
        renderNichePanel();
      }
      toast(t('pvis.changed', { k: t('pvis.' + kind), v: t('pvis.' + next) }));
    }).catch(e => {
      cloudWarn('setPhotoVisibility', e);
      paintPhotoVis(dog, kind, was);
      toast(t('pvis.failed'));
    });
  }

  function paintPhotoVis(dog, kind, next) {
    dog.photoVis = Object.assign({}, dog.photoVis || {});
    dog.photoVis[kind] = next;
    if (dog.custom) saveDogs();
    renderNichePanel();
    const N = nicheOf(dog.id);
    if (N) applyPhotoVisibility(N, dog);
  }

  function setDogVisibility(dog, v) {
    if (!dog) return 'public';
    if (VIS_VALUES.indexOf(v) < 0) v = 'public';
    dog.visibility = v;
    if (dog.custom) saveDogs();
    cloudSaveDog(dog, { visibility: v, is_public: v === 'public' });
    if (state.nicheId === dog.id) renderVisibilityPanel(dog);
    toast(t('vis.changed', { v: t('vis.' + v) }));
    return v;
  }

  function renderVisibilityPanel(dog) {
    const group = $('#visGroup'), row = $('#visRow'), note = $('#visNote');
    if (!group || !row) return;
    const owner = isOwnerOf(dog);
    group.hidden = !owner;
    if (!owner) return;
    const cur = visibilityOf(dog);
    row.innerHTML = '';
    [['public', '🌍'], ['invite', '💌'], ['private', '🔒']].forEach(([v, ico]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'style-chip' + (cur === v ? ' is-active' : '');
      b.dataset.vis = v;
      b.setAttribute('aria-pressed', cur === v ? 'true' : 'false');
      b.textContent = ico + ' ' + t('vis.' + v);
      b.addEventListener('click', () => setDogVisibility(dog, v));
      row.appendChild(b);
    });
    if (note) note.textContent = t('vis.hint.' + cur);
  }

  function relayLitToday(id, owner) {
    const d = relayToday(id);
    return owner ? !!d.owner : !!d.guests[state.relay.guestId];
  }

  function relayCount(id) {
    const p = relayFor(id);
    return p.total || 0;
  }

  /* ---------- the invitation flower ----------
     A friend who opens an invitation and lights their first candle opens a
     flower in that companion's own meadow. It is drawn a little larger and
     warmer than the wildflowers a guardian grows with pawprints, and it
     stays on this device so the garden looks the same next time. */
  function inviteFlowersFor(id) {
    const all = (state.relay && state.relay.flowers) || {};
    const list = all[id];
    return Array.isArray(list) ? list : [];
  }

  function inviteFlowerCount(id) { return inviteFlowersFor(id).length; }

  function bloomInviteFlower(dog) {
    if (!dog || !state.relay || !meadow || !meadow.zones) return false;
    const p = relayFor(dog.id);
    p.flowerGuests = p.flowerGuests && typeof p.flowerGuests === 'object' ? p.flowerGuests : {};
    if (p.flowerGuests[state.relay.guestId]) return false;   // one flower per friend
    const zone = (RH.speciesOf(dog.species) || {}).zone || 'dog';
    p.flowerGuests[state.relay.guestId] = Date.now();
    if (!Array.isArray(state.relay.flowers[dog.id])) state.relay.flowers[dog.id] = [];
    const i = state.relay.flowers[dog.id].length;
    state.relay.flowers[dog.id].push({ t: Date.now(), zone: zone, i: i });
    saveRelay();
    meadow.zones.addInviteFlower(zone, i);
    return true;
  }

  function restoreInviteFlowers() {
    if (!state.relay || !state.relay.flowers || !meadow || !meadow.zones) return;
    Object.keys(state.relay.flowers).forEach(id => {
      (state.relay.flowers[id] || []).forEach((it, n) => {
        const m = meadow.zones.addInviteFlower((it && it.zone) || 'dog', it && it.i != null ? it.i : n);
        if (m) { m.userData.grow = 1; m.scale.setScalar(m.userData.baseScale || 2.2); }
      });
    });
  }

  function renderRelayFlowers(id) {
    const n = inviteFlowerCount(id);
    const line = $('#mrFlower');
    if (line) {
      const show = treeGift() && n > 0;
      line.hidden = !show;
      line.textContent = show ? '🌸 ' + t(n === 1 ? 'flower.stripOne' : 'flower.strip', { n: n }) : '';
    }
  }

  /* any first act of the guardian's day — a flower, a watering, a word, a candle —
     carries the day's single paw for this companion */
  function ownerDailyPaw(id, opts) {
    const dog = dogById(id);
    if (!dog || !isOwnerOf(dog)) return false;
    if (relayLitToday(id, true)) return false;
    const res = relayAdd(id, 'owner', '', Object.assign({ shared: false }, opts || {}));
    return !!res.ok;
  }

  function relayShared() {
    return (state.paws && state.paws.total) || 0;
  }

  /* one paw, once a day, for one companion — and the shared gauge rises with it */
  function relayAdd(id, who, note, opts) {
    const dog = dogById(id);
    if (!dog) return { ok: false, reason: 'missing' };
    note = note ? maskBeforeSave(note) : note;
    const p = relayFor(id), d = relayToday(id);
    if (who === 'owner') {
      if (d.owner) return { ok: false, reason: 'today' };
      d.owner = 1;
    } else {
      if (d.guests[state.relay.guestId]) return { ok: false, reason: 'today' };
      d.guests[state.relay.guestId] = 1;
    }
    p.total += 1;
    /* a flower or a watering already moved the shared gauge through awardPaws,
       so that act only fills this companion's own count */
    const shared = !(opts && opts.shared === false);
    if (shared) state.paws.total = relayShared() + 1;
    savePaws();
    saveRelay();
    renderPawChip();
    if ($('#mPaws').classList.contains('open')) renderPaws();
    renderRelay(id);

    if (note) {
      const gb = gbFor(id);
      const entry = { who: t(who === 'owner' ? 'relay.whoOwner' : 'relay.whoGuest'), text: note, mine: who === 'owner', t: Date.now() };
      gb.notes.push(entry);
      saveGb();
      if (state.activeId === id) renderGuestbook(id);
      cloudAddNote(dog, 'guestbook', note, { onLocal: entry });
    }

    if (cloudOn()) {
      /* the shared counter is capped at one relay paw per device per day;
         the per-companion count stays on this device, so the two agree */
      const day = todayKey();
      if (shared && state.relay.cloudDay !== day) {
        state.relay.cloudDay = day;
        saveRelay();
        RH.Cloud.addPaws('relay', 1).catch(e => cloudWarn('relayPaws', e));
      }
      if (dog.remoteId && !(opts && opts.noCandle)) {
        RH.Cloud.addCandle(dog.remoteId).catch(e => cloudWarn('relayCandle', e));
      }
    }

    const thanks = maybeThanks(dog);
    const flower = (who !== 'owner' && treeGift()) ? bloomInviteFlower(dog) : false;
    if (flower) renderRelayFlowers(id);
    return { ok: true, total: p.total, shared: relayShared(), thanks: thanks, flower: flower };
  }

  function maybeThanks(dog) {
    if (!dog) return false;
    const p = relayFor(dog.id);
    if (p.total < RELAY_THANKS_AT || p.thanks) return false;
    if (state.relay.passGift) return false;              // one quiet gift per device
    if (!isOwnerOf(dog)) return false;                   // the letter belongs to the guardian
    p.thanks = true;
    saveRelay();
    grantRelayGift(dog);
    openThanks(dog);
    return true;
  }

  function grantRelayGift(dog) {
    const now = new Date();
    if (state.pass) {
      const base = new Date(state.pass.renew || state.pass.since || Date.now());
      state.pass.renew = addMonths(isNaN(base) ? now : base, 1).toISOString();
      state.pass.gift = true;
    } else {
      state.pass = {
        tier: 'steady', plan: 'monthly', gift: true, giftPet: dog.id,
        since: now.toISOString(), renew: addMonths(now, 1).toISOString(), canceled: false
      };
    }
    state.relay.passGift = { petId: dog.id, at: now.toISOString(), until: state.pass.renew };
    saveRelay();
    U.save(U.KEYS.pass, state.pass);
    renderPass();
    if (state.activeId) fillMemorial(state.activeId);
    if ($('#mAlbum').classList.contains('open')) renderAlbum();
    toast(t('thanks.toast'));
  }

  function openThanks(dog) {
    const until = fmtShortDay(state.pass && state.pass.renew);
    const el = $('#thanksUntil');
    if (el) el.textContent = until ? t('thanks.until', { date: until }) : '';
    openModalEl($('#mThanks'));
  }

  function relayPetLine(n) {
    const key = (state.lang === 'en' && n === 1) ? 'relay.petLineOne' : 'relay.petLine';
    return t(key, { n: Number(n || 0).toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US') });
  }

  /* ---------- the relay strip in the memorial ---------- */
  function renderRelay(id) {
    if (!id) return;
    const dog = dogById(id);
    if (!dog) return;
    const loc = v => Number(v || 0).toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US');
    const n = relayCount(id), total = relayShared();
    const petEl = $('#mrPet');
    if (petEl) petEl.textContent = relayPetLine(n);
    const shared = $('#mrShared');
    if (shared) shared.textContent = t('relay.shared', { n: loc(total), goal: loc(PAW_GOAL) });
    const fill = $('#mrFill');
    if (fill) fill.style.width = (clamp(total / PAW_GOAL, 0, 1) * 100).toFixed(1) + '%';
    const bar = $('#mrBar');
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(clamp(total / PAW_GOAL, 0, 1) * 100)));
    const ico = $('#mrIco');
    if (ico) ico.textContent = treeGift() ? '🌱' : '🕯️';
    renderRelayFlowers(id);
    const owner = isOwnerOf(dog);
    const lit = relayLitToday(id, owner);
    const label = $('#mrCandleLabel');
    if (label) label.textContent = t(owner ? 'relay.ownerAction' : 'relay.open');
    const btn = $('#btnRelayOpen');
    if (btn) btn.classList.toggle('is-lit', lit);
    /* the guardian's own quiet pat is for a friend's place, not their own */
    const pat = $('#btnQuietPat');
    if (pat) {
      const done = patDone('dog:' + id);
      pat.hidden = owner;
      pat.classList.toggle('is-done', done);
      pat.setAttribute('aria-disabled', done ? 'true' : 'false');
    }
    const warm = $('#mrWarmth');
    if (warm) {
      const n = warmthCount(id);
      warm.hidden = n <= 0;
      warm.textContent = n > 0 ? t('relay.warmth', { n: n }) : '';
    }
    if ($('#mRelay').classList.contains('open') && state.relayId === id) renderRelaySheet();
  }

  function renderRelaySheet() {
    const id = state.relayId;
    const dog = dogById(id);
    if (!dog) return;
    const owner = isOwnerOf(dog);
    const lit = relayLitToday(id, owner);
    const kicker = $('#relayKicker');
    if (kicker) kicker.textContent = t(owner ? 'relay.ownerKicker' : 'relay.guestKicker');
    const name = $('#relaySheetName');
    if (name) name.textContent = state.lang === 'ko' ? (dog.nameKo || dog.name) : (dog.name || dog.nameKo);
    const sub = $('#relaySub');
    if (sub) sub.textContent = t(owner ? 'relay.ownerLine' : 'relay.guestLine');
    const cta = $('#relayCta');
    if (cta) cta.textContent = t(owner ? 'relay.ownerAction' : 'relay.light');
    const note = $('#relayNote');
    if (note) { note.disabled = lit; note.placeholder = t('relay.notePh'); }
    const light = $('#btnRelayLight');
    if (light) light.disabled = lit;
    const today = $('#relayToday');
    if (today) {
      today.hidden = !lit;
      today.textContent = lit ? t('relay.already') : '';
    }
    const foot = $('#relayFoot');
    if (foot) foot.textContent = t('relay.sub');
    const fl = $('#relayFlower');
    if (fl) {
      const mine = !owner && treeGift() && !!((relayFor(id).flowerGuests || {})[state.relay.guestId]);
      fl.hidden = !mine;
      fl.textContent = mine ? t('flower.guestLine', { name: state.lang === 'ko' ? (dog.nameKo || dog.name) : (dog.name || dog.nameKo) }) : '';
    }
    const photo = $('#relayPhoto');
    if (photo) { photo.src = dog.photo || 'assets/dog-bori.jpg'; photo.alt = dog.name; }
  }

  function openRelay(id) {
    const dog = dogById(id || state.activeId || state.nicheId);
    if (!dog) return;
    state.relayId = dog.id;
    renderRelay(dog.id);
    renderRelaySheet();
    const note = $('#relayNote');
    if (note) note.value = '';
    openModalEl($('#mRelay'));
  }

  function submitRelay() {
    const dog = dogById(state.relayId);
    if (!dog) return;
    const owner = isOwnerOf(dog);
    const noteEl = $('#relayNote');
    const note = ((noteEl && noteEl.value) || '').trim().slice(0, 120);
    const res = relayAdd(dog.id, owner ? 'owner' : 'guest', note);
    if (!res.ok) {
      renderRelaySheet();
      toast(t('relay.already'));
      return;
    }
    if (noteEl) noteEl.value = '';
    renderRelaySheet();
    const noun = (state.lang === 'en' && res.total === 1) ? 'relay.gainOne' : 'relay.gain';
    toast(t(noun, { n: Number(res.total).toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US') }));
    if (res.flower) {
      const name = state.lang === 'ko' ? (dog.nameKo || dog.name) : (dog.name || dog.nameKo);
      setTimeout(() => toast(t('flower.bloomToast', { name: name })), 1200);
    }
  }

  /* ---------- the invitation ---------- */
  function inviteUrlFor(id) {
    const base = location.origin + location.pathname;
    if (!/^https?:\/\//.test(base)) return location.pathname + '#invite=' + encodeURIComponent(id);
    return base + '?invite=' + encodeURIComponent(id);
  }

  function inviteMessageFor(dog) {
    const name = state.lang === 'ko' ? (dog.nameKo || dog.name) : (dog.name || dog.nameKo);
    return t('invite.message', { name: name, url: inviteUrlFor(dog.id) });
  }

  function openInvite(id) {
    const dog = dogById(id || state.activeId || state.nicheId);
    if (!dog) return;
    state.inviteId = dog.id;
    renderInvite(dog);
    openModalEl($('#mInvite'));
  }

  function renderInvite(dog) {
    if (!dog) return;
    const link = $('#inviteLink');
    if (link) link.value = inviteUrlFor(dog.id);
    const prev = $('#invitePreview');
    if (prev) prev.textContent = inviteMessageFor(dog);
    const note = $('#inviteFlowerNote');
    if (note) {
      const on = treeGift();
      note.hidden = !on;
      if (on) {
        const name = state.lang === 'ko' ? (dog.nameKo || dog.name) : (dog.name || dog.nameKo);
        const n = inviteFlowerCount(dog.id);
        const key = n === 0 ? 'flower.inviteNoteNone' : (n === 1 ? 'flower.inviteNoteOne' : 'flower.inviteNote');
        note.textContent = '🌸 ' + t(key, { name: name, n: n });
      }
    }
  }

  function relayCopy(text, doneKey) {
    const done = () => toast(t(doneKey));
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }

  function shareInvite() {
    const dog = dogById(state.inviteId);
    if (!dog) return;
    const url = inviteUrlFor(dog.id);
    const text = inviteMessageFor(dog);
    if (navigator.share) {
      navigator.share({ title: t('invite.title'), text: text, url: url }).catch(() => {});
    } else {
      relayCopy(text, 'invite.copied');
    }
  }

  /* an invitation opens straight into the companion — no sign-in, no intro */
  function inviteFromLocation() {
    try {
      const q = new URLSearchParams(location.search || '');
      let id = q.get('invite');
      if (!id && location.hash) {
        const h = location.hash.replace(/^#/, '');
        const hp = new URLSearchParams(h);
        id = hp.get('invite');
        if (!id && h.indexOf('invite=') === 0) id = decodeURIComponent(h.slice(7));
      }
      id = id ? String(id).trim() : '';
      return id || null;
    } catch (e) { return null; }
  }

  function openInvitation(id) {
    const dog = dogById(id);
    if (!dog) { toast(t('invite.missing')); return false; }
    enterWorld();
    openMemorial(dog.id);
    setTimeout(() => { if (dogById(id)) openRelay(dog.id); }, 520);
    return true;
  }

  /* ============================================================
     v8 — the weather outside, a heart mailbox between guardians,
     and the season's night of lights
     ============================================================ */

  /* ---------- the weather outside (Open-Meteo, no key, no sign-in) ---------- */
  const WX_URL = 'https://api.open-meteo.com/v1/forecast';
  const WX_SEOUL = { lat: 37.5665, lon: 126.9780 };
  const WX_TTL = 10 * 60 * 1000;
  const WX_SNOW_CODES = [71, 73, 75, 77, 85, 86];
  const WX_RAIN_CODES = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99];

  function wxKindOf(payload) {
    const cur = (payload && payload.current) || {};
    const code = Number(cur.weather_code);
    const snow = Number(cur.snowfall) || 0;
    const rain = (Number(cur.rain) || 0) + (Number(cur.showers) || 0);
    const precip = Number(cur.precipitation) || 0;
    if (snow > 0 || WX_SNOW_CODES.indexOf(code) >= 0) return 'snow';
    if (rain > 0 || precip > 0 || WX_RAIN_CODES.indexOf(code) >= 0) return 'rain';
    return 'clear';
  }

  function fetchWeatherNow(lat, lon) {
    const url = WX_URL + '?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) +
      '&current=weather_code,precipitation,rain,showers,snowfall,temperature_2m&timezone=auto';
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => { try { ctl.abort(); } catch (e) {} }, 9000) : null;
    return fetch(url, { mode: 'cors', cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(res => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  /* the hill keeps the season it was given; real rain or snow sits on top of it */
  function syncMeadowWeather(instant) {
    if (!meadow) return 'calm';
    const real = (state.wx && state.wx.kind) || 'clear';
    const kind = (state.wxMode !== 'calm' && (real === 'rain' || real === 'snow'))
      ? real
      : state.season;
    meadow.setWeather(kind, !!instant);
    return kind;
  }

  function applyWeatherMode(mode, opts) {
    opts = opts || {};
    if (['actual', 'rain', 'snow', 'calm'].indexOf(mode) < 0) mode = 'actual';
    state.wxMode = mode;
    savePrefs();
    if (mode === 'actual') {
      refreshActualWeather(opts);
    } else {
      state.wx = { kind: mode === 'calm' ? 'clear' : mode, live: false, place: state.wx.place, at: 0, loading: false };
      syncMeadowWeather(!!opts.instant);
    }
    renderWeatherNote();
    renderWxSection();
    if (!opts.silent && mode !== 'actual') {
      toast(t('wx.changed', { weather: t('wx.' + (mode === 'calm' ? 'clear' : mode)) }));
    }
  }

  /* a failure here is never shown as an error — the garden simply stays quiet */
  function refreshActualWeather(opts) {
    opts = opts || {};
    const fresh = state.wx && state.wx.at && (Date.now() - state.wx.at < WX_TTL);
    if (fresh && !opts.force) { renderWeatherNote(); renderWxSection(); return Promise.resolve(state.wx); }
    const place = state.wx.place === 'here' && state.wx.lat != null ? state.wx : null;
    const lat = place ? place.lat : WX_SEOUL.lat;
    const lon = place ? place.lon : WX_SEOUL.lon;
    state.wx.loading = true;
    renderWxSection();
    return fetchWeatherNow(lat, lon).then(data => {
      state.wx = {
        kind: wxKindOf(data), live: true, place: place ? 'here' : 'seoul',
        lat: lat, lon: lon, at: Date.now(), loading: false,
        code: data && data.current ? data.current.weather_code : null,
        temp: data && data.current ? data.current.temperature_2m : null
      };
      syncMeadowWeather(!!opts.instant);
      renderWeatherNote();
      renderWxSection();
      return state.wx;
    }).catch(() => {
      /* quiet fallback: the hill goes back to its own calm weather */
      state.wx = { kind: 'clear', live: false, place: place ? 'here' : 'seoul', at: 0, loading: false, failed: true };
      syncMeadowWeather(!!opts.instant);
      renderWeatherNote();
      renderWxSection();
      return state.wx;
    });
  }

  /* the one warm line at the top of the hill, only when the sky is doing something */
  function renderWeatherNote() {
    const bar = $('#weatherNote');
    if (!bar) return;
    const kind = (state.wx && state.wx.kind) || 'clear';
    const show = state.wxMode !== 'calm' && (kind === 'rain' || kind === 'snow');
    bar.hidden = !show;
    document.body.classList.toggle('has-hill-note', show);
    if (!show) return;
    const ico = $('#weatherNoteIco');
    if (ico) ico.textContent = kind === 'snow' ? '❄️' : '🌧';
    const tx = $('#weatherNoteTx');
    if (tx) tx.textContent = t(kind === 'snow' ? 'wx.snowNote' : 'wx.rainNote');
    const live = state.wxMode === 'actual' && state.wx.live;
    bar.classList.toggle('is-live', !!live);
  }

  function renderWxSection() {
    const grid = $('#wxGrid');
    if (!grid) return;
    $$('#wxGrid [data-wx]').forEach(b => {
      const on = b.dataset.wx === state.wxMode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const live = $('#wxLive');
    if (live) {
      const kind = (state.wx && state.wx.kind) || 'clear';
      let line = state.wxMode === 'actual'
        ? (state.wx.loading ? t('wx.locating')
          : state.wx.live ? t('wx.live') + ' · ' + t('wx.' + kind) + (state.wx.place === 'here' ? ' · ' + t('wx.here') : ' · ' + t('wx.seoul'))
            : t('wx.unknownNote'))
        : t('wx.sample');
      live.textContent = line;
    }
    const loc = $('#wxLocBtn');
    if (loc) loc.hidden = state.wxMode !== 'actual';
    const stateEl = $('#wxState');
    if (stateEl) {
      stateEl.textContent = t('wx.mode.' + (state.wxMode === 'actual' ? 'actual' : state.wxMode));
    }
  }

  /* 2026-12-05: the hill no longer asks a browser where it is. The weather is
     Seoul's sky, every time — and the privacy policy says exactly that.
     (촛불 화면의 '내 위치로 확인' 버튼은 없앴습니다.) */

  /* ---------- 함께 빛나는 밤 ---------- */
  function festiveSeasonNow() {
    const d = new Date();
    const m = d.getMonth() + 1, day = d.getDate();
    return m === 12 || (m === 1 && day <= 6);
  }

  function festiveIsOn() {
    if (state.festiveMode === 'on') return true;
    if (state.festiveMode === 'off') return false;
    return festiveSeasonNow();
  }

  function gatheredLights() {
    const total = (state.paws && state.paws.total) || 0;
    return Math.max(1, Math.min(320, Math.round(total / 3)));
  }

  function applyFestive(mode, opts) {
    opts = opts || {};
    if (mode) state.festiveMode = (mode === 'on' || mode === 'off') ? mode : 'auto';
    state.festive = festiveIsOn();
    savePrefs();
    if (meadow) meadow.setFestive(state.festive, gatheredLights(), !!opts.instant);
    document.body.classList.toggle('is-festive', !!state.festive);
    renderFestiveChip();
    renderFestiveSection();
    if (!opts.silent) toast(t(state.festive ? 'festive.toastOn' : 'festive.toastOff'));
  }

  function renderFestiveChip() {
    const b = $('#festiveChip');
    if (!b) return;
    b.classList.toggle('is-on', !!state.festive);
    b.setAttribute('aria-pressed', state.festive ? 'true' : 'false');
    b.title = t('festive.title') + ' · ' + t(state.festive ? 'festive.on' : 'festive.off');
  }

  function renderFestiveSection() {
    $$('#festiveSeg [data-fest]').forEach(b => {
      const on = b.dataset.fest === state.festiveMode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const el = $('#festiveState');
    if (el) el.textContent = t(state.festive ? 'festive.on' : 'festive.off');
    const cnt = $('#festiveCount');
    if (cnt) {
      const n = gatheredLights();
      cnt.textContent = t(n === 1 ? 'festive.gatheredOne' : 'festive.gathered', { n: n.toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US') });
    }
  }

  function toggleFestive() {
    /* a season night can be previewed on a clear day, and put back to rest */
    applyFestive(state.festive ? 'off' : 'on');
  }

  /* ---------- 마음 우체통: a warm line, left without a name ---------- */
  const LETTER_MAX = 90;
  const LETTER_BAN = [
    'http', 'https', 'www.', '.com', '.net', '.kr', '.ly', 't.me', '카톡', '카카오톡', '오픈채팅',
    '텔레그램', '광고', '홍보', '판매', '대출', '도박', '카지노', '성인', '야동', '계좌', '입금', '송금',
    '연락처', '전화번호', '상담문의', '무료상담'
  ];

  function loadMailbox() {
    const raw = U.load(U.KEYS.mailbox, null);
    const box = (raw && typeof raw === 'object') ? raw : {};
    box.received = (box.received && typeof box.received === 'object') ? box.received : {};
    box.sent = Array.isArray(box.sent) ? box.sent : [];
    box.loaded = (box.loaded && typeof box.loaded === 'object') ? box.loaded : {};
    box.seeded = !!box.seeded;
    return box;
  }

  function saveMailbox() { U.save(U.KEYS.mailbox, state.mailbox); }

  /* the sample companions already have one or two warm lines waiting */
  function seedMailbox() {
    state.mailbox = loadMailbox();
    if (state.mailbox.seeded) return;
    Object.keys(RH.SEED_MAILBOX || {}).forEach(id => {
      if (!dogById(id) || !dogById(id).demo) return;
      const list = state.mailbox.received[id] || (state.mailbox.received[id] = []);
      RH.SEED_MAILBOX[id].forEach((s, i) => {
        if (list.some(l => l.seed != null && l.seed === i)) return;
        list.push({ id: id + '-s' + i, seed: i, ko: s.ko, en: s.en || s.ko, anon: true, t: Date.now() + (s.t || -1) * 3600 * 1000 });
      });
    });
    state.mailbox.seeded = true;
    saveMailbox();
  }

  function mailboxFor(id) {
    if (!state.mailbox) state.mailbox = loadMailbox();
    if (!state.mailbox.received[id]) state.mailbox.received[id] = [];
    return state.mailbox.received[id];
  }

  function letterTextOf(l) {
    if (!l) return '';
    if (l.ko || l.en) return (state.lang === 'ko' ? (l.ko || l.en) : (l.en || l.ko)) || '';
    return l.text || '';
  }

  function validateLetter(text) {
    const s = (text || '').trim();
    /* any letter, digit or Hangul syllable counts as words — Korean is not \W */
    if (!/[0-9A-Za-z\uAC00-\uD7A3\u3131-\u318E]/.test(s)) return 'short';
    if (s.length < 2) return 'short';
    if (s.length > LETTER_MAX) return 'blocked';
    if (/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|kr|ly|me|io|co)\b/i.test(s)) return 'blocked';
    const low = s.toLowerCase();
    for (let i = 0; i < LETTER_BAN.length; i++) {
      if (low.indexOf(LETTER_BAN[i].toLowerCase()) >= 0) return 'blocked';
    }
    return 'ok';
  }

  function renderMailboxButton(id) {
    const btn = $('#btnMailboxOpen');
    if (!btn) return;
    const dog = dogById(id || state.activeId);
    const n = dog ? mailboxFor(dog.id).length : 0;
    const cnt = $('#mbBtnCount');
    if (cnt) cnt.textContent = n ? t(n === 1 ? 'mb.countOne' : 'mb.count', { n: n }) : t('mb.chipTitle');
    btn.disabled = !dog;
  }

  function openMailbox(id, focusSend) {
    const dog = dogById(id || state.activeId || state.easelDogId);
    if (!dog) { toast(t('mb.needTarget')); return; }
    state.mailboxDogId = dog.id;
    const input = $('#mbInput');
    if (input) input.value = '';
    renderMailbox();
    openModalEl($('#mMailbox'));
    if (focusSend) {
      setTimeout(() => { const el = $('#mbInput'); if (el) el.focus(); }, 240);
    }
    pullCloudLetters(dog);
  }

  /* cloud letters are fetched for the one companion being opened, never all at once */
  function pullCloudLetters(dog) {
    if (!cloudOn() || !dog || !dog.remoteId || !RH.Cloud.loadLetters) return;
    const fresh = dog.cloudLettersAt && (Date.now() - dog.cloudLettersAt < 60000);
    if (fresh) return;
    dog.cloudLettersAt = Date.now();
    RH.Cloud.loadLetters({ memorialId: dog.remoteId, limit: 40 }).then(rows => {
      if (!Array.isArray(rows) || !rows.length) return;
      const list = mailboxFor(dog.id);
      const seen = new Set(list.map(l => l.remoteId).filter(Boolean));
      rows.slice().reverse().forEach(row => {
        const n = RH.Cloud.toLetter(row);
        if (seen.has(n.remoteId)) return;
        list.push(n);
      });
      saveMailbox();
      if (state.mailboxDogId === dog.id) renderMailbox();
      renderMailboxButton(dog.id);
    }).catch(e => cloudWarn('loadLetters', e));
  }

  function renderMailbox() {
    const dog = dogById(state.mailboxDogId);
    if (!dog) return;
    const to = $('#mbTo');
    if (to) {
      to.textContent = t('mb.openFor', { name: dog.name });
    }
    const ph = $('#mbPhoto');
    if (ph) { ph.src = dog.photo || 'assets/dog-bori.jpg'; ph.alt = dog.name; }
    const nm = $('#mbName');
    if (nm) nm.textContent = dog.name;
    renderMailboxLetters();
    const target = $('#mbTargetLine');
    if (target) target.textContent = t('mb.target', { name: dog.name });
    const sub = $('#mbLetterSub');
    if (sub) sub.textContent = t('mb.foot', { name: dog.name });
    renderMailboxPresets();
  }

  function renderMailboxPresets() {
    const wrap = $('#mbPresets');
    if (!wrap) return;
    wrap.innerHTML = '';
    (RH.MAILBOX_PRESETS || []).forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mb-preset';
      b.dataset.preset = p.key;
      b.textContent = p[state.lang] || p.ko || p.en;
      b.addEventListener('click', () => {
        const input = $('#mbInput');
        if (!input) return;
        input.value = p[state.lang] || p.ko || p.en;
        input.focus();
        $$('#mbPresets .mb-preset').forEach(x => x.classList.toggle('is-on', x === b));
        updateLetterCount();
      });
      wrap.appendChild(b);
    });
  }

  function updateLetterCount() {
    const input = $('#mbInput');
    const el = $('#mbCount');
    if (!input || !el) return;
    el.textContent = String((input.value || '').length) + ' / ' + LETTER_MAX;
  }

  function renderMailboxLetters() {
    const list = $('#mbLetters');
    if (!list) return;
    const dog = dogById(state.mailboxDogId);
    if (!dog) return;
    const letters = mailboxFor(dog.id).slice().sort((a, b) => (b.t || 0) - (a.t || 0));
    list.innerHTML = '';
    const cnt = $('#mbReceivedCount');
    if (cnt) cnt.textContent = letters.length ? t(letters.length === 1 ? 'mb.countOne' : 'mb.count', { n: letters.length }) : '';
    if (!letters.length) {
      const e = document.createElement('p');
      e.className = 'gb-empty mb-empty';
      e.textContent = t('mb.empty');
      list.appendChild(e);
      return;
    }
    letters.forEach(l => list.appendChild(mailLetterEl(l, dog)));
  }

  function mailLetterEl(letter, dog) {
    const card = document.createElement('article');
    card.className = 'mb-letter' + (letter.mine ? ' is-mine' : '');
    const paper = document.createElement('div');
    paper.className = 'ml-paper';
    const stamp = document.createElement('span');
    stamp.className = 'ml-stamp';
    stamp.textContent = '🕊';
    const tx = document.createElement('p');
    tx.className = 'ml-text';
    tx.textContent = letterTextOf(letter);
    const foot = document.createElement('div');
    foot.className = 'ml-foot';
    const from = document.createElement('span');
    from.className = 'ml-from';
    from.textContent = letter.mine ? t('mb.mine') : (letter.who || t('mb.anon'));
    const time = document.createElement('time');
    time.textContent = relTime(letter.t);
    foot.appendChild(from); foot.appendChild(time);
    paper.appendChild(stamp); paper.appendChild(tx); paper.appendChild(foot);
    card.appendChild(paper);
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'ml-save';
    save.textContent = '⤓ ' + t('mb.saveImage');
    save.addEventListener('click', () => saveLetterImage(letter, dog));
    card.appendChild(save);
    return card;
  }

  function sendMailboxLetter() {
    const dog = dogById(state.mailboxDogId);
    if (!dog) { toast(t('mb.needTarget')); return false; }
    const input = $('#mbInput');
    const raw = ((input && input.value) || '').replace(/\s+/g, ' ').trim().slice(0, LETTER_MAX);
    const text = maskBeforeSave(raw);
    const verdict = validateLetter(text);
    if (verdict !== 'ok') {
      toast(t(verdict === 'short' ? 'mb.tooShort' : 'mb.blocked'));
      return false;
    }
    const letter = { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), text, mine: true, anon: true, t: Date.now() };
    mailboxFor(dog.id).push(letter);
    state.mailbox.sent.unshift({ dogId: dog.id, name: dog.name, text, t: letter.t });
    if (state.mailbox.sent.length > 40) state.mailbox.sent.length = 40;
    saveMailbox();
    if (cloudOn() && dog.remoteId && RH.Cloud.addLetter) {
      RH.Cloud.addLetter({ memorialId: dog.remoteId, message: text }).then(row => {
        if (row && row.id) { letter.remoteId = row.id; saveMailbox(); }
      }).catch(e => cloudWarn('addLetter', e));
    }
    if (input) input.value = '';
    updateLetterCount();
    $$('#mbPresets .mb-preset').forEach(x => x.classList.remove('is-on'));
    renderMailbox();
    renderMailboxButton(dog.id);
    toast(t('mb.sent'));
    return true;
  }

  /* a letter as a clean 4:5 sheet, ready for Threads or a story */
  function saveLetterImage(letter, dog) {
    const text = letterTextOf(letter).trim();
    if (!text) { toast(t('mb.emptyLetter')); return; }
    const cv = U.canvas(1080, 1350);
    const x = cv.getContext('2d');
    const bg = x.createLinearGradient(0, 0, 0, 1350);
    bg.addColorStop(0, '#FFFCF5');
    bg.addColorStop(0.55, '#FDF1DF');
    bg.addColorStop(1, '#F6E0C6');
    x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);

    // a quiet sun and a few drifting lights
    const sun = x.createRadialGradient(880, 200, 10, 880, 200, 260);
    sun.addColorStop(0, 'rgba(255,231,182,0.85)');
    sun.addColorStop(1, 'rgba(255,231,182,0)');
    x.fillStyle = sun; x.fillRect(560, 0, 520, 520);
    const rnd = U.rng(88);
    for (let i = 0; i < 26; i++) {
      const px = rnd() * 1080, py = rnd() * 1350, r = 2 + rnd() * 4;
      x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2);
      x.fillStyle = 'rgba(255,214,150,' + (0.10 + rnd() * 0.22).toFixed(2) + ')'; x.fill();
    }

    // the paper: dashed edge, like a letter kept in a drawer
    x.save();
    x.strokeStyle = 'rgba(196,152,106,0.55)';
    x.lineWidth = 3;
    if (x.setLineDash) x.setLineDash([14, 12]);
    const P = 72;
    x.strokeRect(P, P, 1080 - P * 2, 1350 - P * 2);
    x.restore();

    // stamp
    x.save();
    x.translate(872, 168);
    x.rotate(-0.08);
    x.fillStyle = 'rgba(255,255,255,0.72)';
    x.fillRect(-58, -58, 116, 116);
    x.strokeStyle = 'rgba(196,152,106,0.7)';
    x.lineWidth = 3;
    x.strokeRect(-58, -58, 116, 116);
    x.font = '64px serif';
    x.textAlign = 'center';
    x.fillStyle = '#C08A55';
    x.fillText('✉', 0, 22);
    x.restore();

    // kicker
    x.textAlign = 'left';
    x.fillStyle = 'rgba(150,112,76,0.9)';
    x.font = '600 26px Pretendard, sans-serif';
    const kick = t('mb.paperKicker');
    x.fillText(kick.split('').join(' '), 132, 258);

    // the words
    x.fillStyle = '#4A3A2E';
    x.font = '500 46px Pretendard, sans-serif';
    const lines = wrapLines(x, text, 816, 11);
    const startY = 470 - Math.max(0, (lines.length - 4)) * 24;
    lines.forEach((ln, i) => x.fillText(ln, 132, startY + i * 78));

    // a small paw under the words
    x.font = '40px serif';
    x.fillStyle = 'rgba(192,138,85,0.55)';
    x.fillText('🐾', 132, startY + lines.length * 78 + 60);

    // footer
    x.fillStyle = 'rgba(140,104,70,0.75)';
    x.font = '500 26px Pretendard, sans-serif';
    x.fillText(RH.BRAND.ko + ' · ' + t('mb.paperFoot'), 132, 1216);
    x.font = '400 22px Pretendard, sans-serif';
    x.fillStyle = 'rgba(140,104,70,0.55)';
    const stampDate = new Date(letter.t || Date.now());
    x.fillText(stampDate.getFullYear() + '.' + String(stampDate.getMonth() + 1).padStart(2, '0') + '.' + String(stampDate.getDate()).padStart(2, '0'), 132, 1258);
    x.textAlign = 'right';
    x.fillText('pawlit.kr', 948, 1258);

    const fname = 'pawlit-letter-' + String(dog && dog.name ? dog.name : 'friend').toLowerCase().replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-+|-+$/g, '') + '.png';
    const fire = (href, revoke) => {
      const a = document.createElement('a');
      a.href = href; a.download = fname; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      if (revoke) setTimeout(() => URL.revokeObjectURL(href), 4000);
      toast(t('mb.saved'));
    };
    try {
      if (cv.toBlob) {
        cv.toBlob(b => {
          if (!b) { fire(cv.toDataURL('image/png')); return; }
          fire(URL.createObjectURL(b), true);
        }, 'image/png');
      } else fire(cv.toDataURL('image/png'));
    } catch (e) {
      toast(t('mb.emptyLetter'));
    }
  }

  /* ---------- keepsake poster ---------- */
  function posterFileName(name) {
    const slug = String(name || 'friend').toLowerCase().replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-+|-+$/g, '');
    return 'pawlit-' + (slug || 'friend') + '.png';
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = text.split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach(w => {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      lines.length = maxLines;
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, '') + ' …';
    }
    return lines;
  }

  async function downloadKeepsake(id) {
    const dog = dogById(id);
    if (!dog) return;
    if (!state.pass) {
      toast(t('toast.needPass'));
      openPass();
      return;
    }
    const img = dog.img || (dog.photo ? await U.loadImage(dog.photo).catch(() => null) : null);
    const canvas = U.canvas(1080, 1350);
    const ctx = canvas.getContext('2d');
    // background
    const bg = ctx.createLinearGradient(0, 0, 0, 1350);
    bg.addColorStop(0, '#FFF9EC');
    bg.addColorStop(0.55, '#FDEFD9');
    bg.addColorStop(1, '#F7DCC0');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1350);
    // rainbow
    const rb = ['#F6A6A2', '#F8C79A', '#FBE6A2', '#BFE3A6', '#A9D7E8', '#B3C2EC', '#D3B6E6'];
    ctx.save();
    ctx.translate(540, 1075);
    ctx.lineWidth = 34;
    ctx.globalAlpha = 0.42;
    rb.forEach((c, i) => {
      ctx.beginPath();
      ctx.strokeStyle = c;
      ctx.arc(0, 0, 620 + i * 34, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
    });
    ctx.restore();
    // soft sun
    const sun = ctx.createRadialGradient(878, 168, 6, 878, 168, 220);
    sun.addColorStop(0, 'rgba(255,236,190,0.95)');
    sun.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = sun; ctx.fillRect(560, 0, 520, 520);
    // photo
    const cx = 540, cy = 430, r = 215;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if (img) {
      const s = Math.max(img.width, img.height);
      ctx.drawImage(img, cx - (img.width / s) * r, cy - (img.height / s) * r, (img.width / s) * r * 2, (img.height / s) * r * 2);
    } else {
      const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      g.addColorStop(0, '#FBEAD2'); g.addColorStop(1, '#EFC9A4');
      ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(214,172,108,0.85)'; ctx.lineWidth = 5; ctx.stroke();

    // name
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4A3A2E';
    ctx.font = '800 86px Pretendard, sans-serif';
    ctx.fillText(dog.name, 540, 740);
    ctx.font = '500 30px Pretendard, sans-serif';
    ctx.fillStyle = 'rgba(122,100,84,0.9)';
    const meta = [breedLabel(dog.breed), dog.date ? fmtDate(dog.date) : ''].filter(Boolean).join('   ·   ');
    ctx.fillText(meta, 540, 796);
    if (dog.nick) {
      ctx.font = 'italic 30px Georgia, serif';
      ctx.fillStyle = 'rgba(150,110,80,0.85)';
      ctx.fillText(dog.nick[state.lang] || dog.nick.en, 540, 850);
    }
    // divider
    ctx.beginPath(); ctx.moveTo(390, 892); ctx.lineTo(690, 892);
    ctx.strokeStyle = 'rgba(180,140,100,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    // letter
    ctx.font = '500 31px Pretendard, sans-serif';
    ctx.fillStyle = 'rgba(74,58,46,0.9)';
    const lines = wrapLines(ctx, letterOf(dog), 720, 5);
    lines.forEach((ln, i) => ctx.fillText(ln, 540, 950 + i * 50));
    // footer
    ctx.font = '700 24px Pretendard, sans-serif';
    ctx.fillStyle = 'rgba(150,115,80,0.9)';
    ctx.fillText(RH.BRAND.mark + '  ' + RH.BRAND.ko + ' · ' + RH.BRAND.en, 540, 1256);
    ctx.font = '400 20px Pretendard, sans-serif';
    ctx.fillStyle = 'rgba(150,115,80,0.6)';
    ctx.fillText(RH.BRAND.tagline[state.lang] || RH.BRAND.tagline.en, 540, 1290);

    const fname = posterFileName(dog.name);
    const fire = (href, revoke) => {
      const a = document.createElement('a');
      a.href = href; a.download = fname; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      if (revoke) setTimeout(() => URL.revokeObjectURL(href), 4000);
      toast(t('toast.poster'));
    };
    try {
      if (canvas.toBlob) {
        canvas.toBlob((blob) => {
          if (!blob) { fire(canvas.toDataURL('image/png')); return; }
          fire(URL.createObjectURL(blob), true);
        }, 'image/png');
      } else {
        fire(canvas.toDataURL('image/png'));
      }
    } catch (e) {
      console.error('keepsake failed', e);
      toast(t('toast.needPass'));
    }
  }

  /* ---------- rail ---------- */
  function renderRail() {
    const list = $('#railList');
    if (!list) return;
    list.innerHTML = '';
    /* the companions placed here come first, the samples after them */
    const dogs = visibleDogs().slice().sort((a, b) => (a.demo ? 1 : 0) - (b.demo ? 1 : 0));
    dogs.forEach(d => {
      const gb = gbFor(d.id);
      const btn = document.createElement('button');
      btn.className = 'rail-item' + (d.demo ? ' is-demo' : '');
      btn.dataset.dog = d.id;
      const img = document.createElement('img');
      img.src = d.photo || 'assets/dog-bori.jpg';
      img.alt = d.name;
      const meta = document.createElement('div');
      meta.className = 'ri-meta';
      meta.textContent = speciesLabel(d.species) + ' · ' + breedLabel(d.breed);
      const nm = document.createElement('div');
      nm.className = 'ri-name';
      nm.textContent = d.name;
      const wrap = document.createElement('div');
      wrap.appendChild(nm); wrap.appendChild(meta);
      if (d.demo) {
        const tag = document.createElement('em');
        tag.className = 'ri-demo';
        tag.textContent = t('demo.badge');
        wrap.appendChild(tag);
      }
      const fl = document.createElement('span');
      fl.className = 'ri-flower';
      fl.textContent = '🌼 ' + (gb.flowers || 0);
      btn.appendChild(img); btn.appendChild(wrap); btn.appendChild(fl);
      btn.addEventListener('click', () => {
        if (state.space === 'sanctuary') { focusNiche(d.id); }
        else openMemorial(d.id);
      });
      list.appendChild(btn);
    });
    if (!dogs.length) {
      const e = document.createElement('p');
      e.className = 'gb-empty';
      e.textContent = t('rail.empty');
      list.appendChild(e);
    }
    renderRailCounts();
  }

  /* ---------- modal helpers ---------- */
  function openModalEl(m) {
    if (!m) return;
    if (m.id !== 'mPass') hidePetCard();
    m.dataset.opened = String(Date.now());
    m.classList.add('open');
    document.body.classList.add('modal-open');
  }

  function closeModal(m) {
    if (!m) return;
    m.classList.remove('open');
    if (!$('.modal.open')) document.body.classList.remove('modal-open');
  }
  function closeTopModal() {
    const open = $$('.modal.open');
    if (open.length) { closeModal(open[open.length - 1]); return true; }
    return false;
  }

  /* ---------- price safety: no money on the 3D screens ----------
     Every price lives inside the support & pass sheet. This helper is used by
     the verification pass (and by hand) to prove nothing leaks onto the hill. */
  function visiblePriceLeaks() {
    const out = [];
    if (!document.body) return out;
    const pass = document.getElementById('mPass');
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    const re = /(?:\u20a9\s?\d)|(?:\$\s?\d)|(?:\d[\d,.]*\s?\uC6D0)|(?:\d+\uB9CC\s?\uC6D0)|(?:\d[\d,.]*\s?\uB2EC\uB7EC)/;
    while ((node = walker.nextNode())) {
      const text = (node.nodeValue || '').trim();
      if (!text || !re.test(text)) continue;
      const el = node.parentElement;
      if (!el) continue;
      if (pass && pass.contains(el)) continue;
      if (el.closest('script, style')) continue;
      const modal = el.closest('.modal');
      if (modal && !modal.classList.contains('open')) continue;
      out.push(text.slice(0, 60));
    }
    return out;
  }

  /* ---------- frame loop ---------- */
  let lastT = 0;
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.1, clock.getDelta());
    // a hidden tab (or a page being left) should not burn the device
    if (document.hidden) return;
    const time = clock.elapsedTime;

    updateCamera(dt);
    if (state.paused) return;

    if (state.space === 'meadow') {
      meadow.update(dt, time, camera);
      renderer.toneMappingExposure = meadow.env.exposure;
      renderer.render(meadow.scene, camera);
    } else {
      sanctuary.update(dt, time);
      renderer.toneMappingExposure = sanctuary.env.exposure;
      renderer.render(sanctuary.scene, camera);
    }

    if (preview && $('#mRegister').classList.contains('open')) {
      preview.renderer.render(preview.scene, preview.camera);
      if (preview.dog) {
        preview.yaw += dt * 0.14;
        preview.dog.group.rotation.y = preview.yaw;
        preview.dog.update(dt, time, { speed: 0, playful: 0.8, happy: 0.5 });
      }
    }
  }

  /* ---------- debug ---------- */
  function exposeDebug() {
    window.RH_DEBUG = {
      state,
      meadow,
      sanctuary,
      camera,
      renderer,
      view,
      dogCount: () => state.dogs.length,
      agentCount: () => state.agents.size,
      nicheCount: () => sanctuary.niches.length,
      offeringObjects: (id) => {
        const N = sanctuary.niches.find(n => n.dogId === id);
        return N && (N.decorGroup || N.offeringsGroup) ? (N.decorGroup || N.offeringsGroup).children.length : -1;
      },
      decor: (id) => decorFor(id),
      decorObjects: (id) => {
        const N = sanctuary.niches.find(n => n.dogId === id);
        return N && N.decorGroup ? N.decorGroup.children.length : -1;
      },
      frameStyle: (id) => { const N = sanctuary.niches.find(n => n.dogId === id); return N ? N.frameStyle : null; },
      urnStyle: (id) => { const N = sanctuary.niches.find(n => n.dogId === id); return N ? N.urnStyle : null; },
      setDecor: (id, items) => {
        const D = decorFor(id);
        D.items = items.slice();
        saveDecor();
        const N = sanctuary.niches.find(n => n.dogId === id);
        if (N) sanctuary.applyDecor(N, D.items);
      },
      frameMaps: (id) => {
        const N = sanctuary.niches.find(n => n.dogId === id);
        return N ? { dog: !!N.frameMesh.material.map, family: !!(N.familyMesh && N.familyMesh.material.map && N.familyMesh.material.map.image) } : null;
      },
      guestbook: (id) => gbFor(id),
      screenOfDog: (id) => {
        const a = state.agents.get(id);
        if (!a) return null;
        const v = a.group.position.clone();
        v.y += 0.55;
        v.project(camera);
        return [(v.x * 0.5 + 0.5) * window.innerWidth, (-v.y * 0.5 + 0.5) * window.innerHeight];
      },
      screenOfNiche: (id) => {
        const N = sanctuary.niches.find(n => n.dogId === id);
        if (!N) return null;
        const v = N.center.clone();
        v.project(camera);
        return [(v.x * 0.5 + 0.5) * window.innerWidth, (-v.y * 0.5 + 0.5) * window.innerHeight];
      },
      offers: (id) => offersFor(id),
      /* —— v2 —— */
      zones: () => meadow.zones,
      zoneOf: (id) => { const d = dogById(id); return d ? RH.speciesOf(d.species).zone : null; },
      zoneAt: (x, z) => { const z0 = U.zoneAt(x, z); return z0 ? z0.key : 'hub'; },
      currentZone: () => state.zone,
      jumpToZone,
      species: (id) => { const d = dogById(id); return d ? d.species : null; },
      memorial: (id) => { const d = dogById(id); return d ? d.memorial : null; },
      memoryTrees: () => meadow.zones.treeList.map(t => ({ id: t.petId, zone: t.zone, stage: t.obj.userData.bloom || 0, x: t.obj.position.x, z: t.obj.position.z })),
      treeBloom: (id) => { const t = meadow.zones.trees[id]; return t ? (t.obj.userData.bloom || 0) : -1; },
      treePetals: (id) => {
        const t = meadow.zones.trees[id];
        if (!t) return -1;
        return (t.obj.userData.petals || []).filter(s => s.material.opacity > 0.05).length;
      },
      waterTree,
      outfit: (id) => outfitFor(id),
      setOutfit,
      outfits: () => RH.OUTFITS.map(o => o.id),
      outfitObjects: (id) => {
        const a = state.agents.get(id);
        if (!a) return -1;
        const g = a.built.outfitGroup ? a.built.outfitGroup.children.length : 0;
        const n = (a.built.outfitNodes || []).length;
        return g + n;
      },
      paws: () => ({ total: state.paws.total, today: pawDay(), goal: PAW_GOAL, names: state.paws.names.length }),
      pawsSeed: (n) => {
        state.paws.total = Math.max(0, Number(n) || 0);
        savePaws();
        renderPawChip();
        if ($('#mPaws').classList.contains('open')) renderPaws();
        return state.paws.total;
      },
      awardPaws,
      /* v12 — 온기 정원 & the food ledger */
      share: () => ({ open: !!($('#mShare') && $('#mShare').classList.contains('open')), top: RH.Share ? RH.Share.debug().top() : [], posts: RH.Share ? RH.Share.debug().posts().length : 0 }),
      openShare,
      shareTop: (tab) => (RH.Share ? RH.Share.debug().top(tab) : []),
      sharePosts: () => (RH.Share ? RH.Share.debug().posts() : []),
      shareReset: () => (RH.Share ? RH.Share.debug().reset() : null),
      shareAdd: (name, text) => (RH.Share ? RH.Share.debug().add(name, text) : null),
      food: () => syncFoodRecords().map(r => ({ round: r.round, at: r.at, bags: r.bags })),
      shareSign: () => (meadow && meadow.shareSignLabel) || '',
      shareMeshes: () => {
        let n = 0;
        if (meadow && meadow.warmGarden) meadow.warmGarden.traverse(o => { if (o.userData && o.userData.shareRoom) n++; });
        return n;
      },
      shareDoor: () => (meadow && meadow.shareDoor) ? { x: meadow.shareDoor.x, y: meadow.shareDoor.y, z: meadow.shareDoor.z } : null,
      flowers: () => (meadow.zones.flowerCount ? meadow.zones.flowerCount() : 0),
      bloomItems: () => state.bloom.items.length,
      treeGift: () => treeGift(),
      inviteFlowers: (id) => (id ? inviteFlowerCount(id) : JSON.parse(JSON.stringify(state.relay.flowers || {}))),
      bloomGauge: () => {
        const c = $('#bowlCanvas');
        if (!c) return null;
        const x = c.getContext('2d');
        const d = x.getImageData(0, 0, c.width, c.height).data;
        let painted = 0, green = 0, brown = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 12) continue;
          painted++;
          if (d[i + 1] > d[i] + 8 && d[i + 1] > d[i + 2] + 8) green++;
          if (d[i] > d[i + 2] + 20 && d[i] > 110 && d[i] < 210) brown++;
        }
        return { painted: painted, green: green, brown: brown };
      },
      wall: (id) => wallFor(id),
      rest: () => state.rest,
      album: (id) => albumFor(id),
      openAlbum, openPaws, openRest,
      audioOn: () => state.audioOn,
      toggleAudio,
      readNickname: () => state.nickname,
      pass: () => state.pass,
      setPaused: (v) => { state.paused = !!v; },
      setTime: (name) => { timeManual = true; applyTime(name, true); return state.time; },
      setAutoTime: () => { timeManual = false; followLocalTime(); return state.time; },
      localTime: () => ({ name: localTimeName(), hour: new Date().getHours(), theme: 'theme-' + state.time }),
      visibility: (id) => { const d = dogById(id); return d ? { value: visibilityOf(d), owner: isOwnerOf(d), canSee: canSeeDog(d) } : null; },
      setVisibility: (id, v) => { const d = dogById(id); return d ? setDogVisibility(d, v) : null; },
      canSee: (id) => canSeeDog(dogById(id)),
      isPaused: () => !!state.paused,
      urnName: (id) => {
        const N = sanctuary.niches.find(n => n.dogId === id);
        if (!N) return null;
        let out = null;
        N.urnHolder.traverse(o => { if (o.userData && o.userData.isUrnName) out = o.userData.urnName; });
        return out;
      },
      setName: (id, name) => {
        const d = dogById(id);
        if (!d) return false;
        d.name = name;
        const N = sanctuary.niches.find(n => n.dogId === id);
        if (N) { N.dog.name = name; sanctuary.refreshUrnName(N, name); }
        if (d.custom) saveDogs();
        return true;
      },
      snapFocus: (id) => {
        const pose = sanctuary.focusPose(id);
        if (!pose) return false;
        camera.position.copy(pose.pos);
        const d = new THREE.Vector3().subVectors(pose.look, pose.pos);
        view.yaw = Math.atan2(-d.x, -d.z);
        view.pitch = Math.asin(clamp(d.y / d.length(), -1, 1));
        camera.rotation.set(view.pitch, view.yaw, 0);
        focusAnim.active = false;
        return true;
      },
      openMemorial, focusNiche, addOffering, enterSanctuary, leaveSanctuary, downloadKeepsake, openReply,
      openPaws, openRest, setTextSize: (sz) => applyTextSize(sz), applyHall,
      /* —— v7 — invitation & the candle relay —— */
      relay: (id) => {
        const pid = id || state.activeId || state.relayId;
        if (!pid) return null;
        const p = relayFor(pid), dog = dogById(pid);
        return {
          petId: pid, owner: isOwnerOf(dog), total: p.total, shared: relayShared(),
          litToday: relayLitToday(pid, isOwnerOf(dog)), guestId: state.relay.guestId,
          thanks: !!p.thanks, passGift: state.relay.passGift,
          flowers: inviteFlowerCount(pid), flowerMine: !!(p.flowerGuests || {})[state.relay.guestId],
          stripPaws: $('#mrPet') ? $('#mrPet').textContent : null,
          stripShared: $('#mrShared') ? $('#mrShared').textContent : null,
          stripDonate: $('.mr-donate') ? $('.mr-donate').textContent : null,
          stripFlower: $('#mrFlower') && !$('#mrFlower').hidden ? $('#mrFlower').textContent : null,
          fill: $('#mrFill') ? $('#mrFill').style.width : null
        };
      },
      openRelay, submitRelay, openInvite, shareInvite,
      inviteUrl: (id) => inviteUrlFor(id),
      inviteMessage: (id) => { const d = dogById(id); return d ? inviteMessageFor(d) : null; },
      relaySeed: (id, n, clearToday) => {
        const p = relayFor(id);
        p.total = Math.max(0, Number(n) || 0);
        if (clearToday) delete p.days[todayKey()];
        saveRelay();
        renderRelay(id);
        return p.total;
      },
      thanksState: () => ({
        open: $('#mThanks').classList.contains('open'),
        until: $('#thanksUntil') ? $('#thanksUntil').textContent : null
      }),
      startPlay: (a, b) => { const A = state.agents.get(a), B = state.agents.get(b); if (A && B) A.startPlay(B); },
      /* —— v8 — the weather outside, the heart mailbox, a shining night —— */
      weather: () => ({
        mode: state.wxMode, kind: state.wx.kind, live: !!state.wx.live, place: state.wx.place,
        at: state.wx.at, loading: !!state.wx.loading, failed: !!state.wx.failed,
        garden: meadow ? meadow.weatherInfo() : null,
        noteVisible: $('#weatherNote') ? !$('#weatherNote').hidden : false,
        noteText: $('#weatherNoteTx') ? $('#weatherNoteTx').textContent : null,
        liveLine: $('#wxLive') ? $('#wxLive').textContent : null,
        activeChip: (() => { const b = $('#wxGrid .season-opt.is-active'); return b ? b.dataset.wx : null; })(),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      }),
      setWeatherMode: (m, opts) => { applyWeatherMode(m, Object.assign({ silent: true }, opts || {})); return state.wxMode; },
      refreshWeather: (force, instant) => refreshActualWeather({ force: !!force, instant: !!instant }),
      festive: () => ({
        mode: state.festiveMode, on: !!state.festive, season: festiveSeasonNow(),
        gathered: gatheredLights(),
        chipPressed: $('#festiveChip') ? $('#festiveChip').getAttribute('aria-pressed') : null,
        chipText: $('#festiveChip') ? $('#festiveChip').textContent.trim() : null,
        state: $('#festiveState') ? $('#festiveState').textContent : null,
        count: $('#festiveCount') ? $('#festiveCount').textContent : null,
        garden: meadow ? meadow.weatherInfo() : null
      }),
      setFestive: (m, instant) => { applyFestive(m, { silent: true, instant: !!instant }); return state.festive; },
      toggleFestive,
      mailbox: (id) => {
        const pid = id || state.mailboxDogId || state.activeId;
        const dog = dogById(pid);
        const list = dog ? mailboxFor(dog.id) : [];
        return {
          dogId: pid, name: dog ? dog.name : null, count: list.length,
          sent: state.mailbox ? state.mailbox.sent.length : 0,
          open: $('#mMailbox').classList.contains('open'),
          button: $('#mbBtnCount') ? $('#mbBtnCount').textContent : null,
          letters: list.map(l => ({ id: l.id, text: letterTextOf(l), mine: !!l.mine, seed: l.seed != null, remoteId: l.remoteId || null }))
        };
      },
      openMailbox, sendMailboxLetter, saveLetterImage, validateLetter,
      mailboxSeedFor: (id) => !!(RH.SEED_MAILBOX && RH.SEED_MAILBOX[id]),
      /* —— v3 —— */
      guardian: () => {
        const g = meadow && meadow.guardian;
        if (!g) return null;
        const a = g.focus;
        return {
          x: +g.pos.x.toFixed(2), z: +g.pos.y.toFixed(2),
          follow: !!g.follow, mode: g.mode, petT: +g.petT.toFixed(2),
          focus: a ? a.dog.id : null,
          dist: a ? +Math.hypot(g.pos.x - a.pos.x, g.pos.y - a.pos.y).toFixed(2) : null,
          height: g.built.height
        };
      },
      guardianPos: () => (meadow && meadow.guardian ? { x: meadow.guardian.pos.x, z: meadow.guardian.pos.y } : null),
      walk: () => !!state.walkFollow,
      toggleWalk,
      guide: (id) => focusGuardian(id),
      pet: (id, kind) => {
        petCompanion(id, kind);
        return state.petCard ? { id: state.petCard.id, line: state.petCard.line, kind: state.petCard.kind } : null;
      },
      petFx: () => (meadow && meadow.fx ? meadow.fx.items.length : 0),
      petCard: () => state.petCard,
      hidePetCard,
      priceLeaks: () => visiblePriceLeaks(),
      passPlan: () => (state.pass ? Object.assign({}, state.pass) : null),
      choosePlan, cancelPass, pickPlan, renderPass,
      adoptCards: () => RH.SHELTER_PETS.length,
      pawsTab: () => state.pawsTab,
      /* —— v4 —— */
      habit: (id) => habitOf(dogById(id)),
      setHabit,
      traits: (id) => traitsOf(dogById(id)).slice(),
      setTraits,
      traitIds: () => RH.TRAITS.map(t => t.id),
      trayOpen: () => { const t = $('#toolTray'); return !!(t && !t.hidden); },
      season: () => ({ kind: state.season, label: seasonLabel(state.season), weather: meadow ? meadow.weatherInfo() : null }),
      setSeason: (k) => { setSeason(k, { silent: true }); return state.season; },
      openSeason, renderSeasonSheet, openWish, hideWish,
      wish: () => (state.wish ? {
        dogId: state.wish.dogId, season: state.wish.season,
        kicker: $('#wishKicker').textContent, body: $('#wishBody').textContent,
        sign: $('#wishSign').textContent, open: $('#wishCard').classList.contains('is-on')
      } : null),
      anniversaries: () => todaysAnniversaries().map(x => ({ id: x.dog.id, name: x.dog.name, kind: x.kind })),
      nextAnniversary: () => {
        const n = nextAnniversary();
        return n ? { id: n.dog.id, name: n.dog.name, kind: n.kind, days: n.days } : null;
      },
      setDay: (id, field, iso) => {
        const d = dogById(id);
        if (!d || (field !== 'birth' && field !== 'date')) return false;
        d[field] = iso;
        if (d.custom) saveDogs();
        return true;
      },
      easel: () => {
        const dog = dogById(state.easelDogId);
        return {
          dogId: state.easelDogId, name: dog ? dog.name : null,
          reason: dog ? (anniversaryOf(dog) || 'plain') : null,
          lights: sanctuary && sanctuary.easel ? sanctuary.easel.lights : -1,
          count: $('#easelCount').textContent,
          mine: !!(state.easel && state.easel.mine),
          open: $('#easelPanel').classList.contains('is-open'),
          chipVisible: !$('#easelChip').hidden
        };
      },
      easelScreen: () => {
        const v = sanctuary.easelWorld();
        if (!v) return null;
        const p = v.clone().project(camera);
        return [(p.x * 0.5 + 0.5) * window.innerWidth, (-p.y * 0.5 + 0.5) * window.innerHeight];
      },
      openEasel, closeEasel, lightEasel,
      candle: () => ({
        open: candleState.open, left: +candleState.left.toFixed(1), done: candleState.done,
        time: $('#candleTime').textContent, line: $('#candleLine').textContent,
        breath: $('#candleBreath').textContent, night: state.time,
        veil: $('#candleVeil').classList.contains('is-on'),
        bodyClass: document.body.classList.contains('candle-mode'),
        music: state.audioOn
      }),
      openCandle, closeCandle, candleAdvance,
      /* —— v5 — 포우릿 · Pawlit: brand + the shared community —— */
      brand: () => RH.BRAND,
      posterSpec: () => ({
        footer: RH.BRAND.mark + '  ' + RH.BRAND.ko + ' · ' + RH.BRAND.en,
        tagline: RH.BRAND.tagline[state.lang] || RH.BRAND.tagline.en,
        filename: posterFileName((state.dogs[0] || {}).name || 'Bori')
      }),
      cloud: () => ({
        configured: cloudOn(),
        mode: RH.Cloud ? RH.Cloud.mode : 'local',
        bucket: RH.Cloud ? RH.Cloud.bucket : null,
        support: RH.Cloud ? RH.Cloud.support : (RH.BRAND && RH.BRAND.support),
        userToken: RH.Cloud ? RH.Cloud.userToken : null,
        session: !!(RH.Cloud && RH.Cloud.session),
        pending: RH.Cloud ? RH.Cloud.pendingCount() : 0,
        pawTotal: RH.Cloud ? RH.Cloud._pawTotal : null,
        realtime: !!(RH.Cloud && (RH.Cloud._ws || RH.Cloud._polling)),
        polling: !!(RH.Cloud && RH.Cloud._polling),
        lastError: RH.Cloud && RH.Cloud.lastError ? String(RH.Cloud.lastError.message || RH.Cloud.lastError) : null
      }),
      demo: () => ({
        show: !!state.showDemo,
        pref: state.demoPref,
        real: realDogs().length,
        demo: state.dogs.length - realDogs().length,
        order: state.dogs.map(d => ({ id: d.id, name: d.name, demo: !!d.demo, cloud: !!d.cloud, remoteId: d.remoteId || null })),
        railItems: $$('#railList .rail-item').length,
        railDemos: $$('#railList .rail-item.is-demo').length
      }),
      toggleDemo,
      /* v11 — a hand for the verification pass: pretend the guardian signed in */
      fakeSignIn: (email) => {
        if (!RH.Cloud) return false;
        RH.Cloud.session = { email: email || 'guardian@example.com', access_token: 'test-session', uid: 'test-uid' };
        renderAccount();
        resumeAfterAccount();
        return true;
      },
      hallCounts: () => RH.HALLS.map(h => ({ id: h.id, n: sanctuary.hallCount(h.id) })),
      hillFriends: () => (meadow.ambient || []).length,
      easelCount: () => easelCountFor(dogById(state.easelDogId)),
      cloudAddNote,
      cloudSaveDog,
      mergeCommunityDogs
    };
  }

  document.addEventListener('DOMContentLoaded', boot);
  window.RH_APP = { state, get camera() { return camera; }, get meadow() { return meadow; }, get sanctuary() { return sanctuary; } };
})();
