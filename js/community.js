/* ============================================================
   Pawlit (포우릿) — v12 · 온기 정원 (the warm garden)
   The little greenhouse on the hill where guardians share stories.

   One quiet feed with:
     · 일간 / 주간 / 월간 TOP 3 (the warmest stories of the span)
     · a companion photo + a name to go by (보리 언니, 나비 엄마 …)
     · a photo and a story, six small reactions, comments
     · local storage by default, Supabase when supabase-community.sql
       has been run (the same build works before it is run)

   The room is opened from the meadow building, the quiet tray and the
   bottom dock.  app.js hands over the few things it owns:
     RH.Share.mount({ openModal, closeModal, toast, award, lang,
                      myDogs, nickname })
   ============================================================ */
(function () {
  'use strict';

  const RH = window.RH;
  const U = RH.U;
  const $ = U.$, $$ = U.$$;

  const KEY = 'rh.share.v1';
  const NAME_KEY = 'rh.share.name.v1';
  const MAX_TEXT = 500;
  const MAX_COMMENT = 200;
  const MAX_NAME = 26;
  const DEFAULT_AVATAR = 'assets/pawlit-mark.svg';

  /* six small reactions — the same six everywhere (labels live in data.js) */
  const REACTIONS = [
    { key: 'empathy', ico: '🤍' },
    { key: 'comfort', ico: '🫂' },
    { key: 'cute', ico: '🥺' },
    { key: 'lovely', ico: '💞' },
    { key: 'miss', ico: '🌈' },
    { key: 'remember', ico: '🕯️' }
  ];
  const REACTION_KEYS = REACTIONS.map(r => r.key);

  /* the little words that make a name read like '보리 언니' */
  const SUFFIXES = ['언니', '오빠', '엄마', '아빠', '누나', '형'];

  const store = { posts: [] };
  const ui = {
    lang: 'ko',
    tab: 'day',
    open: false,
    photo: null,
    avatar: '',
    photoBusy: false,
    cloudTried: false,
    cloudFailed: false,
    dirty: false,
    profile: ''
  };
  let hooks = {};

  /* ---------- small helpers ---------- */
  function t(key, vars) {
    const dict = (RH.I18N && (RH.I18N[ui.lang] || RH.I18N.en)) || {};
    let s = dict[key];
    if (s == null) s = (RH.I18N && RH.I18N.en && RH.I18N.en[key]) || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }

  function nowMs() { return Date.now(); }

  function timeOf(p) {
    if (!p) return nowMs();
    if (p.demo && p.ageH != null) return nowMs() - p.ageH * 3600e3;
    return Number(p.t) || nowMs();
  }

  function relTime(ms) {
    const d = Math.max(0, nowMs() - ms);
    const min = Math.floor(d / 60000);
    if (min < 1) return t('share.justNow');
    if (min < 60) return t('share.minAgo', { n: min });
    const h = Math.floor(min / 60);
    if (h < 24) return t('share.hourAgo', { n: h });
    const days = Math.floor(h / 24);
    if (days < 31) return t('share.dayAgo', { n: days });
    return t('share.monthAgo', { n: Math.floor(days / 30) });
  }

  function reactionTotal(p) {
    if (!p || !p.reactions) return 0;
    return REACTION_KEYS.reduce((n, k) => n + (Number(p.reactions[k]) || 0), 0);
  }

  function uid(prefix) {
    return (prefix || 'p') + nowMs().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function esc(s) { return String(s == null ? '' : s); }

  function myName() {
    const saved = (ui.profile || '').trim();
    if (saved) return saved;
    const nick = (hooks.nickname && hooks.nickname()) || '';
    if (nick) return nick;
    return t('share.guestName');
  }

  function defaultAvatar() {
    const dogs = (hooks.myDogs && hooks.myDogs()) || [];
    const withPhoto = dogs.find(d => d && d.photo);
    return withPhoto ? withPhoto.photo : DEFAULT_AVATAR;
  }

  /* ---------- the stories already on the hill -------------------------
     Every one of them is invented. No real person or companion is named. */
  function seedPosts() {
    const R = (empathy, comfort, cute, lovely, miss, remember) => ({
      empathy: empathy, comfort: comfort, cute: cute, lovely: lovely, miss: miss, remember: remember
    });
    return [
      {
        id: 'seed-bori', demo: true, ageH: 1.4, name: '보리 언니', avatar: 'assets/dog-bori.jpg',
        text: '보리가 좋아하던 산책길을 오늘 혼자 걸었어요. 그 자리에 서면 아직도 발소리가 들리는 것 같아요. 천천히, 아주 천천히 걷고 왔습니다.',
        photo: null, reactions: R(26, 14, 3, 4, 15, 11), mine: {},
        comments: [
          { id: 'seedc-bori-1', demo: true, ageH: 1.2, name: '나비 엄마', text: '그 길을 혼자 걷는 마음이 어떤지 알아요. 오늘은 그 발소리와 함께 걸으셨네요.' },
          { id: 'seedc-bori-2', demo: true, ageH: 0.8, name: '두부 아빠', text: '천천히 걸어 주셔서 고마워요. 보리도 분명 옆에서 같이 걸었을 거예요.' }
        ]
      },
      {
        id: 'seed-nabi', demo: true, ageH: 5.2, name: '나비 엄마', avatar: 'assets/pet-nabi.jpg',
        text: '나비가 마지막으로 창가에 앉아 바깥을 보던 오후가 생각나요. 오늘은 그 창가에 작은 화분을 놓았어요. 햇빛이 잘 드는 자리예요.',
        photo: null, reactions: R(17, 19, 4, 6, 12, 7), mine: {},
        comments: [
          { id: 'seedc-nabi-1', demo: true, ageH: 4.1, name: '루나 누나', text: '창가에 화분을 놓는 마음, 참 예쁘다 싶어요. 나비가 그 자리를 좋아할 것 같아요.' }
        ]
      },
      {
        id: 'seed-coco', demo: true, ageH: 27, name: '코코 오빠', avatar: 'assets/dog-coco.jpg',
        text: '코코는 제 신발을 하나씩 숨겨 놓는 아이였어요. 어제 현관에서 그 신발을 찾았습니다. 한참 웃다가 울었어요.',
        photo: 'assets/dog-coco.jpg', reactions: R(28, 12, 21, 8, 18, 9), mine: {},
        comments: [
          { id: 'seedc-coco-1', demo: true, ageH: 24, name: '모모 언니', text: '그 장난이 얼마나 사랑스러웠을지 알 것 같아요. 신발은 잘 돌려 놓으셨어요? 🙂' },
          { id: 'seedc-coco-2', demo: true, ageH: 20, name: '햇살 엄마', text: '웃다가 우는 그 마음, 저도 아주 잘 알아요.' }
        ]
      },
      {
        id: 'seed-tofu', demo: true, ageH: 74, name: '두부 아빠', avatar: 'assets/dog-tofu.jpg',
        text: '처음 집에 온 날, 두부는 하루 종일 제 무릎에서 잤어요. 그날의 온기가 아직도 남아 있어요. 오늘 그 무릎을 오래 두드려 보았습니다.',
        photo: null, reactions: R(19, 16, 9, 6, 14, 8), mine: {},
        comments: []
      },
      {
        id: 'seed-luna', demo: true, ageH: 146, name: '루나 누나', avatar: 'assets/dog-luna.jpg',
        text: '루나와 함께 본 마지막 노을이에요. 사진을 보면 아직도 그때의 바람이 불어요. 오늘은 사진을 한장 더 꺼내 보았습니다.',
        photo: 'assets/intro-sunset.jpg', reactions: R(31, 18, 5, 12, 27, 14), mine: {},
        comments: [
          { id: 'seedc-luna-1', demo: true, ageH: 120, name: '보리 언니', text: '노을이 정말 길어 보여요. 루나가 그 바람을 다 안고 갔을 것 같아요.' }
        ]
      },
      {
        id: 'seed-sunny', demo: true, ageH: 216, name: '햇살 엄마', avatar: 'assets/dog-sunny.jpg',
        text: '햇살이는 비 오는 날이면 꼭 창가에 앉아 빗소리를 들었어요. 오늘 비가 와서 그 애가 생각났어요. 창가 자리는 아직 비워 두었어요.',
        photo: null, reactions: R(15, 13, 6, 3, 11, 6), mine: {},
        comments: []
      },
      {
        id: 'seed-momo', demo: true, ageH: 432, name: '모모 언니', avatar: 'assets/pet-momo.jpg',
        text: '모모가 좋아하던 간식을 오늘 처음으로 다른 아이에게 나눠 줬어요. 이상하게 마음이 조금 가벼워졌어요. 나눠도 사랑은 줄어들지 않더라고요.',
        photo: null, reactions: R(34, 22, 10, 13, 25, 19), mine: {},
        comments: [
          { id: 'seedc-momo-1', demo: true, ageH: 400, name: '코코 오빠', text: '나눠도 사랑은 줄지 않는다는 말, 오늘 제일 좋은 말이에요.' },
          { id: 'seedc-momo-2', demo: true, ageH: 380, name: '나비 엄마', text: '모모가 그 간식을 물고 와서 같이 나눠 먹던 모습이 그려져요.' }
        ]
      },
      {
        id: 'seed-dalkom', demo: true, ageH: 960, name: '달콤 오빠', avatar: 'assets/pet-dalkom.jpg',
        text: '달콤아, 오늘도 잘 지내고 있지? 이곳에 와서 이야기 하나 남기고 갈게. 내일 또 올게.',
        photo: null, reactions: R(12, 9, 4, 5, 16, 8), mine: {},
        comments: []
      }
    ];
  }

  /* ---------- storage ---------- */
  function ensure() {
    let raw = null;
    try { raw = U.load(KEY, null); } catch (e) { raw = null; }
    if (!raw || !Array.isArray(raw.posts) || !raw.posts.length) {
      store.posts = seedPosts();
      save();
      return;
    }
    store.posts = raw.posts.map(p => {
      p.reactions = Object.assign({}, p.reactions || {});
      p.mine = Object.assign({}, p.mine || {});
      p.comments = Array.isArray(p.comments) ? p.comments : [];
      return p;
    });
  }

  function save() {
    try { U.save(KEY, { posts: store.posts, savedAt: nowMs() }); } catch (e) {}
  }

  function findPost(id) {
    return store.posts.find(p => p.id === id || p.remoteId === id) || null;
  }

  /* ---------- the quiet top three ---------- */
  function spanStart(tab) {
    /* a rolling window keeps the little top three alive at any hour */
    if (tab === 'day') return nowMs() - 24 * 3600e3;
    if (tab === 'week') return nowMs() - 7 * 86400e3;
    return nowMs() - 30 * 86400e3;
  }

  function topPosts(tab) {
    const start = spanStart(tab);
    return store.posts
      .filter(p => p && timeOf(p) >= start && reactionTotal(p) > 0)
      .sort((a, b) => reactionTotal(b) - reactionTotal(a))
      .slice(0, 3);
  }

  /* ---------- rendering ---------- */
  function render() {
    renderCount();
    renderTabs();
    renderTop3();
    renderFeed();
  }

  function renderCount() {
    const el = $('#shareCount');
    if (!el) return;
    const n = store.posts.length;
    const r = store.posts.reduce((sum, p) => sum + reactionTotal(p), 0);
    el.textContent = t('share.count', { n: n, r: r });
  }

  function renderTabs() {
    $$('#mShare [data-sharetop]').forEach(b => {
      const on = b.dataset.sharetop === ui.tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function renderTop3() {
    const wrap = $('#shareTop3');
    if (!wrap) return;
    wrap.innerHTML = '';
    const list = topPosts(ui.tab);
    if (!list.length) {
      const p = document.createElement('p');
      p.className = 's3-empty';
      p.textContent = t('share.top.empty');
      wrap.appendChild(p);
      return;
    }
    list.forEach((post, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 's3-card';
      b.dataset.topId = post.id;
      b.setAttribute('aria-label', t('share.topGo'));

      const rank = document.createElement('span');
      rank.className = 's3-rank';
      rank.textContent = t('share.top.badge', { n: i + 1 });

      const av = document.createElement('img');
      av.className = 's3-av';
      av.src = post.avatar || DEFAULT_AVATAR;
      av.alt = '';
      av.loading = 'lazy';

      const body = document.createElement('span');
      body.className = 's3-body';
      const name = document.createElement('b');
      name.className = 's3-name';
      name.textContent = post.name || '';
      const line = document.createElement('span');
      line.className = 's3-text';
      line.textContent = post.text || '';
      body.appendChild(name);
      body.appendChild(line);

      const sum = document.createElement('span');
      sum.className = 's3-sum';
      sum.textContent = '💗 ' + reactionTotal(post);

      b.appendChild(rank);
      b.appendChild(av);
      b.appendChild(body);
      b.appendChild(sum);
      b.addEventListener('click', () => goToPost(post.id));
      wrap.appendChild(b);
    });
  }

  function goToPost(id) {
    const el = document.getElementById('sp-' + id);
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.add('is-flash');
    setTimeout(() => el.classList.remove('is-flash'), 1600);
  }

  function renderFeed() {
    const feed = $('#shareFeed');
    if (!feed) return;
    feed.innerHTML = '';
    const posts = store.posts.slice().sort((a, b) => timeOf(b) - timeOf(a));
    posts.forEach(p => feed.appendChild(postCard(p)));
  }

  function postCard(p) {
    const card = document.createElement('article');
    card.className = 'sp-card' + (p.demo ? ' is-demo' : '') + (p.minePost ? ' is-mine' : '');
    card.id = 'sp-' + p.id;

    const head = document.createElement('header');
    head.className = 'sp-head';
    const av = document.createElement('img');
    av.className = 'sp-av';
    av.src = p.avatar || DEFAULT_AVATAR;
    av.alt = '';
    av.loading = 'lazy';
    const who = document.createElement('div');
    who.className = 'sp-who';
    const nm = document.createElement('b');
    nm.className = 'sp-name';
    nm.textContent = p.name || '';
    const meta = document.createElement('span');
    meta.className = 'sp-meta';
    meta.textContent = relTime(timeOf(p)) + (p.minePost ? ' · ' + t('share.mine') : '');
    who.appendChild(nm);
    who.appendChild(meta);
    who.appendChild(askButton('post', p.id, p));
    if (p.minePost) who.appendChild(ownTools('post', p, null));
    head.appendChild(av);
    head.appendChild(who);

    const text = document.createElement('p');
    text.className = 'sp-text';
    text.textContent = p.text || '';

    card.appendChild(head);
    card.appendChild(text);

    if (p.photo) {
      const fig = document.createElement('div');
      fig.className = 'sp-photo';
      const img = document.createElement('img');
      img.src = p.photo;
      img.alt = '';
      img.loading = 'lazy';
      fig.appendChild(img);
      card.appendChild(fig);
    }

    /* six reactions */
    const react = document.createElement('div');
    react.className = 'sp-react';
    react.setAttribute('role', 'group');
    react.setAttribute('aria-label', t('share.reactions'));
    REACTIONS.forEach(r => {
      const on = !!(p.mine && p.mine[r.key]);
      const n = Number(p.reactions && p.reactions[r.key]) || 0;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-react-btn' + (on ? ' is-on' : '');
      b.dataset.reaction = r.key;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      const ico = document.createElement('span');
      ico.className = 'sr-ico';
      ico.textContent = r.ico;
      const lb = document.createElement('span');
      lb.className = 'sr-lb';
      lb.textContent = t('share.react.' + r.key);
      const ct = document.createElement('b');
      ct.className = 'sr-n';
      ct.textContent = n;
      b.appendChild(ico);
      b.appendChild(lb);
      b.appendChild(ct);
      b.addEventListener('click', () => toggleReaction(p, r.key));
      react.appendChild(b);
    });
    card.appendChild(react);

    /* comments */
    const cwrap = document.createElement('div');
    cwrap.className = 'sp-comments';

    const chead = document.createElement('button');
    chead.type = 'button';
    chead.className = 'sp-c-toggle';
    chead.setAttribute('aria-expanded', p.comments.length ? 'true' : 'false');
    chead.textContent = '💬 ' + t('share.comments') + ' ' + p.comments.length;
    cwrap.appendChild(chead);

    const clist = document.createElement('div');
    clist.className = 'sp-c-list';
    if (!p.comments.length) {
      const e = document.createElement('p');
      e.className = 'sp-c-empty';
      e.textContent = t('share.comment.empty');
      clist.appendChild(e);
    }
    p.comments.forEach(c => clist.appendChild(commentRow(p, c)));
    cwrap.appendChild(clist);

    const form = document.createElement('form');
    form.className = 'sp-c-form';
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = MAX_COMMENT;
    input.autocomplete = 'off';
    input.placeholder = t('share.comment.ph');
    input.setAttribute('aria-label', t('share.comment.ph'));
    const send = document.createElement('button');
    send.type = 'submit';
    send.textContent = t('share.comment.post');
    form.appendChild(input);
    form.appendChild(send);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const text2 = input.value.replace(/\s+/g, ' ').trim();
      if (text2.length < 1) { input.focus(); return; }
      addComment(p, text2);
      input.value = '';
    });
    cwrap.appendChild(form);
    card.appendChild(cwrap);

    return card;
  }

  function commentRow(post, c) {
    const row = document.createElement('div');
    row.className = 'sp-c' + (c.mine ? ' is-mine' : '');
    const who = document.createElement('b');
    who.textContent = c.name || '';
    const body = document.createElement('span');
    body.textContent = c.text || '';
    const meta = document.createElement('em');
    meta.textContent = c.demo && c.ageH != null ? relTime(nowMs() - c.ageH * 3600e3) : relTime(Number(c.t) || nowMs());
    row.appendChild(who);
    row.appendChild(body);
    row.appendChild(meta);
    row.appendChild(askButton('comment', c.remoteId || c.id, post));
    if (c.mine) row.appendChild(ownTools('comment', post, c));
    return row;
  }

  /* ---------- 알려주세요 (1:1 문의 · 2026-12-05) -------------------
     The word '신고' is not used anywhere. Beside every story and comment
     there is one small link: 알려주세요. It opens a one-box enquiry: what is
     uncomfortable, in one or two lines, and an email only if the person
     wants an answer.

     접수
       · content goes to the reports table (supabase-reports.sql)
       · the device token's hash is the only identity kept
       · one device may leave three a day; the same story counts once
     메일
       · only two cases wake the operator by mail — a line about personal
         information, or a request to take something down. Everything else
         waits in the table.
     ─────────────────────────────────────────────────────────────── */
  const ASK_KEY = 'rh.ask.v1';
  const ASK_DAILY = 3;

  function askLog() {
    try {
      const raw = JSON.parse(localStorage.getItem(ASK_KEY) || 'null');
      const today = new Date().toISOString().slice(0, 10);
      if (!raw || raw.day !== today) return { day: today, items: [] };
      return { day: raw.day, items: Array.isArray(raw.items) ? raw.items : [] };
    } catch (e) { return { day: new Date().toISOString().slice(0, 10), items: [] }; }
  }

  function askSave(log) {
    try { localStorage.setItem(ASK_KEY, JSON.stringify(log)); } catch (e) {}
  }

  function askButton(kind, targetId, post) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sp-ask';
    b.textContent = t('share.ask.link');
    b.setAttribute('aria-label', t('share.ask.aria'));
    b.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      openAsk(kind, targetId, post);
    });
    return b;
  }

  function askModal() {
    let el = document.getElementById('mAsk');
    if (el) return el;
    el = document.createElement('div');
    el.className = 'modal';
    el.id = 'mAsk';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'askTitle');
    el.innerHTML = [
      '<div class="sheet ask-sheet">',
      '  <button class="sheet-x" type="button" data-ask-close aria-label="close">✕</button>',
      '  <header class="ask-head">',
      '    <span class="ask-eyebrow" aria-hidden="true">🕊</span>',
      '    <h2 id="askTitle"></h2>',
      '    <p data-ask-sub></p>',
      '  </header>',
      '  <label class="ask-field">',
      '    <span data-ask-label></span>',
      '    <textarea data-ask-body rows="3" maxlength="500"></textarea>',
      '  </label>',
      '  <label class="ask-field">',
      '    <span data-ask-email-label></span>',
      '    <input type="email" data-ask-email inputmode="email" autocomplete="email" maxlength="120" />',
      '  </label>',
      '  <p class="ask-status" data-ask-status role="status"></p>',
      '  <div class="ask-acts">',
      '    <button type="button" class="btn-quiet" data-ask-close></button>',
      '    <button type="button" class="btn-primary" data-ask-send></button>',
      '  </div>',
      '</div>'
    ].join('');
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el) closeAsk(); });
    return el;
  }

  function openAsk(kind, targetId, post) {
    const log = askLog();
    const key = (kind === 'comment' ? 'c:' : 'p:') + String(targetId);
    const el = askModal();
    const body = el.querySelector('[data-ask-body]');
    const email = el.querySelector('[data-ask-email]');
    const status = el.querySelector('[data-ask-status]');
    const send = el.querySelector('[data-ask-send]');
    const limit = log.items.length >= ASK_DAILY;
    const already = log.items.indexOf(key) >= 0;
    el.querySelector('#askTitle').textContent = t('share.ask.title');
    el.querySelector('[data-ask-sub]').textContent = limit
      ? t('share.ask.limit')
      : (already ? t('share.ask.already') : t('share.ask.sub'));
    el.querySelector('[data-ask-label]').textContent = t('share.ask.label');
    el.querySelector('[data-ask-email-label]').textContent = t('share.ask.emailLabel');
    body.placeholder = t('share.ask.placeholder');
    email.placeholder = t('share.ask.emailPh');
    el.querySelector('[data-ask-close]').textContent = t('share.ask.cancel');
    send.textContent = t('share.ask.send');
    body.value = '';
    email.value = '';
    status.textContent = '';
    status.classList.remove('is-error');
    const blocked = limit || already;
    body.disabled = blocked;
    email.disabled = blocked;
    send.disabled = blocked;
    el.classList.add('open');
    document.body.classList.add('modal-open');
    if (!blocked) setTimeout(() => { try { body.focus(); } catch (e) {} }, 160);
    const close = el.querySelectorAll('[data-ask-close]');
    close.forEach(b => { b.onclick = closeAsk; });
    send.onclick = () => sendAsk(el, kind, targetId, post, key);
  }

  function closeAsk() {
    const el = document.getElementById('mAsk');
    if (!el) return;
    el.classList.remove('open');
    document.body.classList.remove('modal-open');
  }

  async function sendAsk(el, kind, targetId, post, key) {
    const bodyEl = el.querySelector('[data-ask-body]');
    const emailEl = el.querySelector('[data-ask-email]');
    const status = el.querySelector('[data-ask-status]');
    const text = (bodyEl.value || '').trim();
    const reply = (emailEl.value || '').trim();
    if (text.length < 2) {
      status.textContent = t('share.ask.needText');
      status.classList.add('is-error');
      bodyEl.focus();
      return;
    }
    if (reply && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(reply)) {
      status.textContent = t('share.ask.badEmail');
      status.classList.add('is-error');
      emailEl.focus();
      return;
    }
    /* the two cases that also go to the operator's mailbox */
    const urgent = /개인정보|전화번호|주소|주민|연락처|신상|얼굴|실명|계좌|private|personal|phone|address|ID number/i.test(text);
    const takedown = /삭제|지워|내려|게시중단|takedown|remove|delete/i.test(text);
    const needsMail = urgent || takedown;
    const payload = {
      kind: kind === 'comment' ? 'comment' : 'post',
      reason: urgent ? 'privacy' : (takedown ? 'takedown' : 'other'),
      postId: kind === 'post' && post && post.remoteId ? post.remoteId : null,
      commentId: kind === 'comment' ? (String(targetId) || null) : null,
      snippet: (post && post.text ? String(post.text) : '').slice(0, 160),
      author: (post && post.name ? String(post.name) : ''),
      message: text.slice(0, 500),
      email: reply || null,
      needsMail: needsMail
    };
    let saved = false;
    if (RH.Cloud && RH.Cloud.configured && RH.Cloud.addReport) {
      try { saved = !!(await RH.Cloud.addReport(payload)); } catch (e) { saved = false; }
    }
    if (needsMail || !saved) askByMail(payload);
    const log = askLog();
    log.items.push(key);
    askSave(log);
    status.textContent = saved ? (needsMail ? t('share.ask.sentMail') : t('share.ask.sent')) : t('share.ask.sentLocal');
    status.classList.remove('is-error');
    bodyEl.disabled = true;
    emailEl.disabled = true;
    el.querySelector('[data-ask-send]').disabled = true;
  }

  function askByMail(p) {
    try {
      const subject = '[포우릿] ' + (p.reason === 'privacy' ? '개인정보 노출 알림' : p.reason === 'takedown' ? '게시중단 요청' : '알려주세요');
      const body = [
        p.message,
        '',
        '— 대상: ' + (p.kind === 'comment' ? '댓글' : '온기 정원 글'),
        '— 글쓴이 표시 이름: ' + (p.author || '—'),
        p.snippet ? '— 글 내용(앞부분): ' + p.snippet : '',
        p.email ? '— 답장 받을 이메일: ' + p.email : '— 답장 이메일: 적지 않음',
        '— 페이지: ' + location.origin + location.pathname,
        '— 시각: ' + new Date().toLocaleString('ko-KR')
      ].filter(Boolean).join('\n');
      location.href = 'mailto:saemi8007@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- 내 글은 내가 고친다 (2026-12-06) ----------------------
     Only the writer sees this: a small 수정 · 삭제 beside their own story
     or comment. Editing keeps the photo, covers contact details again
     before saving, and writes to the same row. Deleting asks once, then
     removes the row — the policy promises both. */
  function ownTools(kind, post, comment) {
    const wrap = document.createElement('span');
    wrap.className = 'sp-own';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'sp-own-btn';
    edit.textContent = t('share.own.edit');
    edit.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openEdit(kind, post, comment); });
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'sp-own-btn is-del';
    del.textContent = t('share.own.delete');
    del.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); askDelete(kind, post, comment, del); });
    wrap.appendChild(edit);
    wrap.appendChild(document.createTextNode(' · '));
    wrap.appendChild(del);
    return wrap;
  }

  let editCtx = null;

  function editModal() {
    let el = document.getElementById('mEdit');
    if (el) return el;
    el = document.createElement('div');
    el.className = 'modal';
    el.id = 'mEdit';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = [
      '<div class="sheet ask-sheet edit-sheet">',
      '  <button class="sheet-x" type="button" data-edit-close aria-label="close">✕</button>',
      '  <header class="ask-head"><h2 data-edit-title></h2><p data-edit-sub></p></header>',
      '  <label class="ask-field"><span data-edit-label></span>',
      '    <textarea data-edit-body rows="4" maxlength="500"></textarea></label>',
      '  <p class="ask-status" data-edit-status role="status"></p>',
      '  <div class="ask-acts">',
      '    <button type="button" class="btn-quiet" data-edit-close></button>',
      '    <button type="button" class="btn-primary" data-edit-save></button>',
      '  </div>',
      '</div>'
    ].join('');
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el) closeEdit(); });
    return el;
  }

  function openEdit(kind, post, comment) {
    editCtx = { kind: kind, post: post, comment: comment || null };
    const el = editModal();
    el.querySelector('[data-edit-title]').textContent = t('share.own.title');
    el.querySelector('[data-edit-sub]').textContent = t('share.own.sub');
    el.querySelector('[data-edit-label]').textContent = t('share.own.label');
    el.querySelector('[data-edit-close]').textContent = t('share.own.cancel');
    el.querySelector('[data-edit-save]').textContent = t('share.own.save');
    const body = el.querySelector('[data-edit-body]');
    body.value = (comment ? comment.text : post.text) || '';
    el.querySelector('[data-edit-status]').textContent = '';
    el.querySelectorAll('[data-edit-close]').forEach(b => { b.onclick = closeEdit; });
    el.querySelector('[data-edit-save]').onclick = saveEdit;
    el.classList.add('open');
    document.body.classList.add('modal-open');
    setTimeout(() => { try { body.focus(); } catch (e) {} }, 150);
  }

  function closeEdit() {
    const el = document.getElementById('mEdit');
    if (!el) return;
    el.classList.remove('open');
    document.body.classList.remove('modal-open');
    editCtx = null;
  }

  async function saveEdit() {
    if (!editCtx) return;
    const el = document.getElementById('mEdit');
    const bodyEl = el.querySelector('[data-edit-body]');
    const status = el.querySelector('[data-edit-status]');
    let text = (bodyEl.value || '').replace(/\s+/g, ' ').trim();
    const min = editCtx.kind === 'comment' ? 1 : 2;
    if (text.length < min) {
      status.textContent = t('share.needMore');
      status.classList.add('is-error');
      bodyEl.focus();
      return;
    }
    if (RH.Privacy && RH.Privacy.mask) {
      const r = RH.Privacy.mask(text);
      if (r.masked) { text = r.text; if (hooks.toast) hooks.toast(RH.Privacy.maskNote(r.hits, ui.lang)); }
    }
    const { kind, post, comment } = editCtx;
    const row = comment || post;
    const limit = kind === 'comment' ? MAX_COMMENT : MAX_TEXT;
    row.text = text.slice(0, limit);
    save();
    render();
    closeEdit();
    if (hooks.toast) hooks.toast(t('share.own.updated'));
    if (RH.Cloud && RH.Cloud.configured && row.remoteId) {
      try {
        if (kind === 'comment') await RH.Cloud.updateShareComment(row.remoteId, row.text);
        else await RH.Cloud.updateSharePost(row.remoteId, row.text);
      } catch (e) { if (hooks.toast) hooks.toast(t('share.own.fail')); }
    }
  }

  function askDelete(kind, post, comment, btn) {
    if (btn.dataset.armed === '1') { doDelete(kind, post, comment); return; }
    btn.dataset.armed = '1';
    btn.textContent = t('share.own.confirmYes');
    btn.classList.add('is-armed');
    setTimeout(() => {
      if (!btn.isConnected) return;
      btn.dataset.armed = '';
      btn.textContent = t('share.own.delete');
      btn.classList.remove('is-armed');
    }, 4000);
  }

  async function doDelete(kind, post, comment) {
    if (kind === 'comment') {
      const at = post.comments.indexOf(comment);
      if (at >= 0) post.comments.splice(at, 1);
      if (comment.remoteId && RH.Cloud && RH.Cloud.configured) {
        RH.Cloud.deleteShareComment(comment.remoteId).catch(() => {});
      }
    } else {
      const at = store.posts.indexOf(post);
      if (at >= 0) store.posts.splice(at, 1);
      if (post.remoteId && RH.Cloud && RH.Cloud.configured) {
        RH.Cloud.deleteSharePost(post.remoteId).catch(() => {});
      }
    }
    save();
    render();
    if (hooks.toast) hooks.toast(t('share.own.deleted'));
  }

  /* ---------- the small acts ---------- */
  function toggleReaction(p, key) {
    if (REACTION_KEYS.indexOf(key) < 0) return;
    p.reactions = p.reactions || {};
    p.mine = p.mine || {};
    const on = !!p.mine[key];
    if (on) {
      p.mine[key] = false;
      p.reactions[key] = Math.max(0, (Number(p.reactions[key]) || 0) - 1);
    } else {
      p.mine[key] = true;
      p.reactions[key] = (Number(p.reactions[key]) || 0) + 1;
    }
    save();
    render();
    if (RH.Cloud && RH.Cloud.configured && p.remoteId) {
      RH.Cloud.toggleShareReaction(p.remoteId, key, !on).catch(() => {});
    }
    if (!on && hooks.toast) hooks.toast(t('share.reactToast'));
  }

  function addComment(p, text) {
    /* a contact written in a comment is covered before it is stored */
    if (RH.Privacy && RH.Privacy.mask) {
      const r = RH.Privacy.mask(text);
      if (r.masked) {
        text = r.text;
        if (hooks.toast) hooks.toast(RH.Privacy.maskNote(r.hits, ui.lang));
      }
    }
    const c = {
      id: uid('c'), t: nowMs(), name: myName(), text: text,
      mine: true
    };
    p.comments.push(c);
    save();
    render();
    const got = (hooks.awardNote ? hooks.awardNote() : (hooks.award ? hooks.award() : false)) || false;
    if (!got && hooks.toast) hooks.toast(t('share.postedAgain'));
    if (RH.Cloud && RH.Cloud.configured && p.remoteId) {
      RH.Cloud.addShareComment({ postId: p.remoteId, name: c.name, body: text })
        .then(row => { if (row && row.id) c.remoteId = row.id; save(); })
        .catch(() => {});
    }
  }

  /* ---------- writing ---------- */
  function openComposer(force) {
    const form = $('#shareCompose');
    const btn = $('#shareComposeBtn');
    if (!form) return;
    let show;
    if (force === true) show = true;
    else if (force === false) show = false;
    else show = form.hidden;
    form.hidden = !show;
    if (btn) btn.setAttribute('aria-expanded', show ? 'true' : 'false');
    if (show) {
      renderAvatarRow();
      const name = $('#scName');
      if (name && !name.value) name.value = (ui.profile || (hooks.nickname && hooks.nickname()) || '');
      const text = $('#scText');
      if (text) setTimeout(() => text.focus(), 60);
    }
  }

  function renderAvatarRow() {
    const row = $('#scAvatarRow');
    if (!row) return;
    row.innerHTML = '';
    if (!ui.avatar) ui.avatar = defaultAvatar();
    const dogs = ((hooks.myDogs && hooks.myDogs()) || []).filter(d => d && d.photo).slice(0, 6);
    dogs.forEach(d => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sc-av-opt' + (ui.avatar === d.photo ? ' is-on' : '');
      b.title = d.name || '';
      const img = document.createElement('img');
      img.src = d.photo;
      img.alt = d.name || '';
      b.appendChild(img);
      b.addEventListener('click', () => {
        ui.avatar = d.photo;
        renderAvatarRow();
      });
      row.appendChild(b);
    });
    const up = document.createElement('button');
    up.type = 'button';
    up.className = 'sc-av-opt sc-av-upload';
    up.textContent = '＋';
    up.title = t('share.avatar.upload');
    up.addEventListener('click', () => { const i = $('#scAvatarInput'); if (i) i.click(); });
    row.appendChild(up);

    const cur = $('#scAvatarPreview');
    if (cur) cur.src = ui.avatar || DEFAULT_AVATAR;
  }

  async function shrink(file, max) {
    if (RH.Privacy) {
      const ready = await RH.Privacy.prepareImage(file, { max: max || 640, prefix: 'share' });
      if (!ready.error) return ready.dataUrl;
      if (hooks.toast) {
        const key = ready.error === 'size' ? 'photo.tooBig' : ready.error === 'type' ? 'photo.badType' : 'photo.readFail';
        hooks.toast(t(key));
      }
      return null;
    }
    return null;
  }

  function setPhoto(dataUrl) {
    ui.photo = dataUrl || null;
    const wrap = $('#scPhotoWrap');
    const img = $('#scPhotoPreview');
    if (wrap) wrap.hidden = !ui.photo;
    if (img && ui.photo) img.src = ui.photo;
    const label = $('#scPhotoLabel');
    if (label) label.textContent = ui.photo ? t('share.photo.change') : t('share.photo');
  }

  function setAvatar(dataUrl) {
    ui.avatar = dataUrl || DEFAULT_AVATAR;
    renderAvatarRow();
  }

  function applySuffix(suf) {
    const input = $('#scName');
    if (!input) return;
    let v = (input.value || '').trim();
    SUFFIXES.forEach(s => {
      if (v.endsWith(' ' + s)) v = v.slice(0, -(s.length + 1)).trim();
      else if (v.endsWith(s) && v.length > s.length) v = v.slice(0, -s.length).trim();
    });
    input.value = (v ? v + ' ' : '') + suf;
    input.focus();
  }

  function submitPost(e) {
    e.preventDefault();
    const nameEl = $('#scName');
    const textEl = $('#scText');
    const name = (nameEl ? nameEl.value : '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
    let text = (textEl ? textEl.value : '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
    if (RH.Privacy && RH.Privacy.mask) {
      const r = RH.Privacy.mask(text);
      if (r.masked) {
        text = r.text;
        if (hooks.toast) hooks.toast(RH.Privacy.maskNote(r.hits, ui.lang));
      }
    }
    if (!name || text.length < 2) {
      if (hooks.toast) hooks.toast(t('share.needMore'));
      if (!name && nameEl) nameEl.focus();
      else if (textEl) textEl.focus();
      return;
    }
    ui.profile = name;
    try { localStorage.setItem(NAME_KEY, name); } catch (err) {}
    const post = {
      id: uid('lp'),
      t: nowMs(),
      name: name,
      avatar: ui.avatar || defaultAvatar(),
      text: text,
      photo: ui.photo || null,
      reactions: { empathy: 0, comfort: 0, cute: 0, lovely: 0, miss: 0, remember: 0 },
      mine: {},
      minePost: true,
      comments: []
    };
    store.posts.unshift(post);
    save();
    if (textEl) textEl.value = '';
    setPhoto(null);
    openComposer(false);
    ui.tab = 'day';
    render();
    const got = (hooks.award && hooks.award()) || false;
    if (!got && hooks.toast) hooks.toast(t('share.postedAgain'));
    goToPost(post.id);

    if (RH.Cloud && RH.Cloud.configured) {
      post.pending = true;
      save();
      RH.Cloud.addSharePost({ name: post.name, avatar: post.avatar, body: post.text, photo: post.photo })
        .then(row => {
          post.pending = false;
          if (row && row.id) post.remoteId = row.id;
          save();
        })
        .catch(() => { post.pending = false; save(); });
    }
  }

  /* ---------- cloud (optional, and quiet when the SQL is not run) ---------- */
  async function syncCloud(force) {
    if (!RH.Cloud || !RH.Cloud.configured) return;
    if (ui.cloudFailed && !force) return;
    if (ui.cloudTried && !force) return;
    ui.cloudTried = true;
    try {
      const data = await RH.Cloud.loadShare();
      if (!data || !Array.isArray(data.posts)) return;
      mergeCloud(data);
    } catch (e) {
      /* the community tables are not there yet — the local feed is enough */
      ui.cloudFailed = true;
    }
  }

  function mergeCloud(data) {
    const hash = RH.Cloud.tokenHash || null;
    const commentsBy = {};
    (data.comments || []).forEach(c => {
      (commentsBy[c.post_id] = commentsBy[c.post_id] || []).push(c);
    });
    const countsBy = {};
    (data.reactions || []).forEach(r => {
      const box = countsBy[r.post_id] = countsBy[r.post_id] || { counts: {}, mine: {} };
      box.counts[r.kind] = (box.counts[r.kind] || 0) + 1;
      if (hash && r.visitor_token === hash) box.mine[r.kind] = true;
    });

    const cloudPosts = (data.posts || []).map(row => {
      const p = {
        id: 'cp-' + row.id,
        remoteId: row.id,
        t: row.created_at ? Date.parse(row.created_at) : nowMs(),
        name: row.author_name || '',
        avatar: row.avatar || DEFAULT_AVATAR,
        text: row.body || '',
        photo: row.photo || null,
        reactions: { empathy: 0, comfort: 0, cute: 0, lovely: 0, miss: 0, remember: 0 },
        mine: {},
        minePost: !!(hash && row.author_token === hash),
        comments: []
      };
      const cbox = countsBy[row.id];
      if (cbox) {
        Object.keys(cbox.counts).forEach(k => { p.reactions[k] = cbox.counts[k]; });
        Object.keys(cbox.mine).forEach(k => { p.mine[k] = true; });
      }
      (commentsBy[row.id] || []).forEach(c => {
        p.comments.push({
          id: 'cc-' + c.id,
          remoteId: c.id,
          t: c.created_at ? Date.parse(c.created_at) : nowMs(),
          name: c.author_name || '',
          text: c.body || '',
          mine: !!(hash && c.author_token === hash)
        });
      });
      return p;
    });

    const remoteIds = new Set(cloudPosts.map(p => p.remoteId));
    const seeds = store.posts.filter(p => p.demo);
    const locals = store.posts.filter(p => !p.demo && !(p.remoteId && remoteIds.has(p.remoteId)));
    store.posts = cloudPosts.concat(locals, seeds);
    save();
    /* never wipe a story the guardian is in the middle of writing */
    if (!ui.dirty) render();
  }

  /* ---------- open / close ---------- */
  function open() {
    ensure();
    ui.open = true;
    ui.dirty = false;
    const m = $('#mShare');
    if (!m) return;
    if (!ui.avatar) ui.avatar = defaultAvatar();
    if (!ui.profile) {
      try { ui.profile = localStorage.getItem(NAME_KEY) || ''; } catch (e) {}
    }
    render();
    openComposer(false);
    setPhoto(ui.photo);
    if (hooks.openModal) hooks.openModal(m);
    syncCloud(false);
  }

  function close() {
    ui.open = false;
  }

  /* ---------- events ---------- */
  function bind() {
    const m = $('#mShare');
    if (!m) return;
    $$('#mShare [data-client-close]').forEach(b => {
      b.addEventListener('click', () => { if (hooks.closeModal) hooks.closeModal(m); close(); });
    });
    $$('#mShare [data-sharetop]').forEach(b => {
      b.addEventListener('click', () => { ui.tab = b.dataset.sharetop; renderTabs(); renderTop3(); });
    });
    const cbtn = $('#shareComposeBtn');
    if (cbtn) cbtn.addEventListener('click', () => openComposer());
    const form = $('#shareCompose');
    if (form) form.addEventListener('submit', submitPost);
    $$('#mShare [data-suffix]').forEach(b => {
      b.addEventListener('click', () => applySuffix(b.dataset.suffix));
    });
    const photoInput = $('#scPhotoInput');
    if (photoInput) {
      photoInput.addEventListener('change', async e => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        ui.photoBusy = true;
        const url = await shrink(f, 900);
        ui.photoBusy = false;
        setPhoto(url);
        e.target.value = '';
      });
    }
    const photoRemove = $('#scPhotoRemove');
    if (photoRemove) photoRemove.addEventListener('click', () => setPhoto(null));
    const avInput = $('#scAvatarInput');
    if (avInput) {
      avInput.addEventListener('change', async e => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const url = await shrink(f, 320);
        setAvatar(url);
        e.target.value = '';
      });
    }
    const scName = $('#scName');
    if (scName) {
      scName.addEventListener('input', () => {
        ui.dirty = true;
        if (scName.value.length > MAX_NAME) scName.value = scName.value.slice(0, MAX_NAME);
      });
    }
    const scText = $('#scText');
    if (scText) scText.addEventListener('input', () => { ui.dirty = true; });
  }

  function setLang(lang) {
    ui.lang = lang === 'en' ? 'en' : 'ko';
    /* the little 관계 chips are a Korean way of writing a name */
    const suf = $('#scSuffix');
    if (suf) suf.hidden = ui.lang === 'en';
    if (ui.open) render();
    else renderTabs();
  }

  function mount(opts) {
    hooks = Object.assign({}, hooks, opts || {});
    ensure();
    bind();
    setLang(hooks.lang ? hooks.lang() : 'ko');
  }

  /* debug hooks for the verification pass */
  function debug() {
    return {
      open: open,
      close: close,
      posts: () => JSON.parse(JSON.stringify(store.posts)),
      top: (tab) => topPosts(tab || ui.tab).map(p => ({ id: p.id, name: p.name, total: reactionTotal(p) })),
      add: (name, text) => {
        const post = {
          id: uid('lp'), t: nowMs(), name: name, avatar: ui.avatar || defaultAvatar(),
          text: text, photo: null,
          reactions: { empathy: 0, comfort: 0, cute: 0, lovely: 0, miss: 0, remember: 0 },
          mine: {}, minePost: true, comments: []
        };
        store.posts.unshift(post); save(); render(); return post.id;
      },
      react: (id, key) => { const p = findPost(id); if (p) toggleReaction(p, key); return p ? p.reactions : null; },
      reset: () => { store.posts = seedPosts(); save(); render(); }
    };
  }

  RH.Share = { mount: mount, open: open, close: close, setLang: setLang, debug: debug, REACTIONS: REACTIONS };
})();
