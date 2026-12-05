/* ============================================================
   Pawlit (포우릿) — the storage adapter

   One switch, two homes for the same data:

     demo mode   (SUPABASE_URL / SUPABASE_ANON_KEY empty)
       → nothing leaves the browser. `configured` is false, every write
         call returns null immediately, and app.js keeps using
         localStorage exactly as v4 did.

     cloud mode  (both values filled in js/supabase-config.js)
       → memorials, photos, candles, guestbook notes and the shared
         pawprint counter live in Supabase (Postgres + Storage + Realtime).
         app.js still keeps a local copy, so the hill never blanks out
         while a request is in flight or offline.

   The tables and the row-level-security rules are in supabase-schema.sql.
   Ownership, for a community that asks nobody to sign up:
     • every browser keeps a random `user_token` (sent as x-pawlit-user), and
     • if the visitor later signs in, rows also carry `owner_id = auth.uid()`.
   Either one is enough for RLS to let that visitor edit their own memorial.

   Public API (all writes resolve to the created/updated row, or null in
   demo mode; nothing here throws unless you await it inside a try):

     RH.Cloud.init(opts?)                    → configured:boolean
     RH.Cloud.loadCommunity()                → { memorials, photos, notes, stats, pawTotal }
     RH.Cloud.loadNotes({surface, memorialId, limit})
     RH.Cloud.loadPawTotal()                 → number
     RH.Cloud.countCandles(memorialId)       → number
     RH.Cloud.saveMemorial(dog, {photo})     → row
     RH.Cloud.updateMemorial(remoteId, patch)
     RH.Cloud.uploadPhoto({memorialId, kind, dataUrl, caption, takenOn, visibility})
     RH.Cloud.setPhotoVisibility(memorialId, kind, visibility, slotIdx) → {visibility, url} | null
     RH.Cloud.photoUrl(photoRow)             → public URL, or a 60-min signed URL
     RH.Cloud.addNote({memorialId, surface, authorLabel, message, parentId})
     RH.Cloud.loadLetters({memorialId, limit})   → rows    (v8 · 마음 우체통)
     RH.Cloud.addLetter({memorialId, message})   → { id }  (v8 · 이름 없이)
     RH.Cloud.addCandle(memorialId)          → count for that memorial
     RH.Cloud.addPaws(kind, amount)          → community total
     RH.Cloud.loadShare()                    → { posts, comments, reactions }  (v12 · 온기 정원)
     RH.Cloud.addSharePost({name, avatar, body, photo})   → row
     RH.Cloud.addShareComment({postId, name, body})       → row
     RH.Cloud.toggleShareReaction(postId, kind, on)       → true
     RH.Cloud.signInWithEmail(email) / signInWithKakao() / signInAnonymously() / signOut()
     RH.Cloud.restoreSession()                → signed-in:boolean (refreshes a stale token)
     RH.Cloud.profile()                       → the auth user behind this session
     RH.Cloud.claimMemorials()                → places made by this device, now on the account
     RH.Cloud.isMine(dog) / userId() / sessionEmail()
     RH.Cloud.subscribeMemorials(cb)
     RH.Cloud.subscribeNotes(cb, memorialId?)
     RH.Cloud.subscribeCandles(cb, memorialId)
     RH.Cloud.subscribePaws(cb)
     RH.Cloud.pendingCount() / RH.Cloud.flush()
   ============================================================ */
(function () {
  'use strict';

  const RH = window.RH = window.RH || {};

  const LS = {
    user: 'pawlit.user.v1',
    session: 'pawlit.auth.v1',
    queue: 'pawlit.queue.v1',
    notes: 'pawlit.seen-notes.v1'
  };

  const PHOTO_SLOTS = { portrait: 0, family: 1, memory: 2, album: 3 };
  /* 사진은 두 버킷으로 나뉘어 있습니다 (supabase-photo-buckets.sql).
       공개 사진  → memorial-photos          (공개 버킷, 지금까지와 같음)
       가족·비공개 → memorial-photos-private (비공개 버킷, 소유자만 · 서명 URL)
     서명 URL 은 짧게 삽니다: 60분. */
  const PRIVATE_BUCKET = 'memorial-photos-private';
  const SIGN_SECONDS = 3600;
  const PAW_KINDS = ['note', 'flower', 'water', 'pet', 'visit', 'relay', 'share', 'shareNote'];

  function nowISO() { return new Date().toISOString(); }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function uuid() {
    try {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    } catch (e) {}
    const hex = '0123456789abcdef';
    let out = '';
    for (let i = 0; i < 36; i++) {
      if (i === 8 || i === 13 || i === 18 || i === 23) { out += '-'; continue; }
      if (i === 14) { out += '4'; continue; }
      const r = Math.floor(Math.random() * 16);
      out += hex[i === 19 ? (r & 0x3) | 0x8 : r];
    }
    return out;
  }

  function readLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function writeLS(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }

  /* the letter can be a plain string or {ko, en} — the database keeps one */
  function letterText(dog, lang) {
    const l = dog && dog.letter;
    if (!l) return '';
    if (typeof l === 'string') return l;
    return l[lang] || l.ko || l.en || '';
  }

  function hashOffset(id, spread) {
    let h = 0;
    const s = String(id || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
    return ((h / 100000) - 0.5) * spread;
  }

  class CloudError extends Error {
    constructor(message, status, body) {
      super(message);
      this.name = 'CloudError';
      this.status = status || 0;
      this.body = body || null;
    }
  }

  const Cloud = {
    version: '1.0.0',
    configured: false,
    mode: 'local',
    url: '',
    key: '',
    bucket: 'memorial-photos',
    privateBucket: PRIVATE_BUCKET,
    /* signed URL cache for private photos: path → {url, until} */
    _photoSign: {},
    support: '',
    cfg: {},
    userToken: '',
    tokenHash: null,
    session: null,
    /* set when the visitor came back from a sign-in link:
       'signed-in' | 'error' | null — the page reads it once and clears it */
    authReturn: null,
    authError: null,
    kakaoEnabled: false,
    lastError: null,
    _ws: null,
    _wsRef: 0,
    _wsJoined: [],
    _handlers: {},
    _pollTimer: null,
    _polling: false,
    _closedByUs: false,
    _seenNotes: null,
    _pawTotal: null,

    /* ---------------------------------------------------------- boot */

    init(opts) {
      const raw = window.PAWLIT_CLOUD || {};
      const cfg = Object.assign({}, raw, opts || {});
      this.cfg = cfg;
      this.url = String(cfg.SUPABASE_URL || '').trim().replace(/\/+$/, '');
      this.key = String(cfg.SUPABASE_ANON_KEY || '').trim();
      this.bucket = String(cfg.STORAGE_BUCKET || 'memorial-photos').trim() || 'memorial-photos';
      this.privateBucket = String(cfg.STORAGE_BUCKET_PRIVATE || PRIVATE_BUCKET).trim() || PRIVATE_BUCKET;
      this.support = String(cfg.SUPPORT_EMAIL || (RH.BRAND && RH.BRAND.support) || '').trim();
      this.photoMax = Number(cfg.PHOTO_MAX_PX) || 600;
      this.photoQuality = Number(cfg.PHOTO_QUALITY) || 0.82;
      this.configured = /^https:\/\/[^\s/]+\.supabase\.(co|in)$/.test(this.url) && this.key.length >= 20;
      this.mode = this.configured ? 'cloud' : 'local';
      this.kakaoEnabled = cfg.KAKAO_LOGIN_ENABLED === true || cfg.KAKAO_LOGIN_ENABLED === 'true';
      this.userToken = this._identity();
      this.inviteId = this._captureInvite();
      this.session = readLS(LS.session, null);
      this._seenNotes = new Set(readLS(LS.notes, []) || []);
      if (this.configured) {
        this._captureAuthFromUrl();
        this._hashToken();
      }
      return this.configured;
    },

    /* the database only ever holds sha256(token); this is for "내 글" marking */
    async _hashToken() {
      try {
        if (!(window.crypto && window.crypto.subtle && window.TextEncoder)) return null;
        const bytes = new TextEncoder().encode(this.userToken);
        const buf = await window.crypto.subtle.digest('SHA-256', bytes);
        this.tokenHash = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {
        this.tokenHash = null;
      }
      return this.tokenHash;
    },

    _guard() {
      if (!this.configured) throw new CloudError('Pawlit is in demo mode — no cloud is configured.', 0, null);
    },

    _identity() {
      let token = readLS(LS.user, null);
      if (!token || typeof token !== 'string' || token.length < 8) {
        token = uuid();
        writeLS(LS.user, token);
      }
      return token;
    },

    identity: function () {
      if (!this.userToken) this.userToken = this._identity();
      return { userToken: this.userToken, email: this.sessionEmail(), signedIn: !!this.session };
    },

    _headers(extra) {
      const h = {
        apikey: this.key,
        Authorization: 'Bearer ' + ((this.session && this.session.access_token) || this.key)
      };
      const mode = String(this.cfg.OWNER_MODE || 'header');
      if (mode !== 'auth') h['x-pawlit-user'] = this.userToken;
      /* an invitation link carries its own key, so an invite-only place can be
         read by the person it was sent to (see supabase-visibility.sql) */
      const inv = this.inviteId;
      if (inv) h['x-pawlit-invite'] = inv;
      return Object.assign(h, extra || {});
    },

    /* ?invite=<memorial id> · #invite=<memorial id> */
    _captureInvite() {
      try {
        const q = new URLSearchParams(location.search || '');
        let id = q.get('invite');
        if (!id && location.hash) {
          const h = String(location.hash).replace(/^#/, '');
          const hp = new URLSearchParams(h);
          id = hp.get('invite') || (h.indexOf('invite=') === 0 ? decodeURIComponent(h.slice(7)) : null);
        }
        return id ? String(id).trim() : null;
      } catch (e) { return null; }
    },

    _qs(query) {
      if (!query) return '';
      const parts = [];
      Object.keys(query).forEach(k => {
        const v = query[k];
        if (v === undefined || v === null) return;
        parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)));
      });
      return parts.length ? '?' + parts.join('&') : '';
    },

    /* ------------------------------------------------------- transport */

    async _fetch(url, opts, ms) {
      const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctl ? setTimeout(() => { try { ctl.abort(); } catch (e) {} }, ms || 15000) : null;
      try {
        const res = await fetch(url, Object.assign({}, opts, ctl ? { signal: ctl.signal } : {}));
        return res;
      } finally {
        if (timer) clearTimeout(timer);
      }
    },

    async rest(path, opts) {
      this._guard();
      /* a magic-link token lives an hour; renew it quietly before it lapses */
      await this.ensureSession();
      const o = opts || {};
      const url = this.url + '/rest/v1/' + path + this._qs(o.query);
      const headers = this._headers(Object.assign({ 'Content-Type': 'application/json' }, o.headers || {}));
      if (o.prefer) headers.Prefer = o.prefer;
      const res = await this._fetch(url, {
        method: o.method || 'GET',
        headers,
        body: o.body === undefined ? undefined : JSON.stringify(o.body)
      });
      return this._parse(res, o.method || 'GET');
    },

    async _parse(res, method) {
      const text = await res.text().catch(() => '');
      let data = null;
      if (text) { try { data = JSON.parse(text); } catch (e) { data = text; } }
      if (!res.ok) {
        const msg = (data && (data.message || data.hint || data.error_description || data.error)) || ('HTTP ' + res.status);
        throw new CloudError(String(msg), res.status, data);
      }
      if (data && typeof data === 'object' && !Array.isArray(data) && data.message && data.code) return null;
      return data;
    },

    async rpc(fn, args) {
      this._guard();
      await this.ensureSession();
      const res = await this._fetch(this.url + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        headers: this._headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(args || {})
      });
      return this._parse(res, 'POST');
    },

    publicUrl(path, bucket) {
      if (!path) return '';
      if (/^https?:\/\//.test(path) || /^data:/.test(path)) return path;
      const b = bucket || this.bucket;
      return this.url + '/storage/v1/object/public/' + b + '/' + String(path).replace(/^\/+/, '');
    },

    /* ------------------------------------------------- private photo urls
       A public photo lives in the public bucket and has a plain URL.
       A family/private photo lives in the private bucket: nobody gets a URL
       except its owner, and then only a signed URL that expires (60 min).
       The bucket comes from the row (storage_bucket); rows written before
       the split fall back to their visibility. */
    photoBucket(p) {
      if (!p) return this.bucket;
      const b = p.storage_bucket;
      if (b === this.bucket || b === this.privateBucket) return b;
      return p.visibility === 'private' ? this.privateBucket : this.bucket;
    },

    photoUrl(p) {
      if (!p || !p.storage_path) return '';
      if (this.photoBucket(p) !== this.privateBucket) return this.publicUrl(p.storage_path, this.bucket);
      const hit = this._photoSign && this._photoSign[p.storage_path];
      if (hit && hit.url && hit.until > Date.now()) return hit.url;
      return p._signedUrl || '';
    },

    /* one signed URL, for a single private file (60 min by default) */
    async signedUrl(path, bucket, expiresIn) {
      this._guard();
      if (!path) return '';
      await this.ensureSession();
      const b = bucket || this.privateBucket;
      const clean = String(path).replace(/^\/+/, '');
      const res = await this._fetch(this.url + '/storage/v1/object/sign/' + b + '/' + clean, {
        method: 'POST',
        headers: this._headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ expiresIn: Math.max(60, Number(expiresIn) || SIGN_SECONDS) })
      });
      const data = await this._parse(res, 'POST');
      const su = data && data.signedURL ? String(data.signedURL) : '';
      if (!su) return '';
      return /^https?:\/\//.test(su) ? su : this.url + '/storage/v1' + su;
    },

    /* many signed URLs in one request — the private bucket only */
    async signPhotoPaths(paths) {
      const list = (paths || []).map(p => String(p).replace(/^\/+/, '')).filter(Boolean);
      const out = {};
      if (!list.length) return out;
      this._guard();
      await this.ensureSession();
      const res = await this._fetch(this.url + '/storage/v1/object/sign/' + this.privateBucket, {
        method: 'POST',
        headers: this._headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ expiresIn: SIGN_SECONDS, paths: list })
      });
      const data = await this._parse(res, 'POST');
      (Array.isArray(data) ? data : []).forEach(item => {
        if (!item || item.error || !item.signedURL || !item.path) return;
        const su = String(item.signedURL);
        out[String(item.path).replace(/^\/+/, '')] = /^https?:\/\//.test(su) ? su : this.url + '/storage/v1' + su;
      });
      return out;
    },

    /* after photos load: sign every private path that needs it (one request) */
    async signPrivatePhotos(rows) {
      const list = (rows || []).filter(p => p && p.storage_path && this.photoBucket(p) === this.privateBucket);
      if (!list.length) return rows;
      const now = Date.now();
      this._photoSign = this._photoSign || {};
      const need = [];
      list.forEach(p => {
        const hit = this._photoSign[p.storage_path];
        if (hit && hit.url && hit.until - now > 5 * 60 * 1000) { p._signedUrl = hit.url; return; }
        if (need.indexOf(p.storage_path) < 0) need.push(p.storage_path);
      });
      if (need.length) {
        let map = {};
        try { map = await this.signPhotoPaths(need); } catch (e) { this.lastError = e; }
        Object.keys(map).forEach(path => {
          this._photoSign[path] = { url: map[path], until: now + SIGN_SECONDS * 1000 };
        });
        list.forEach(p => {
          const hit = this._photoSign[p.storage_path];
          if (hit && hit.url) p._signedUrl = hit.url;
        });
      }
      return rows;
    },

    async storageUpload(path, blob, contentType, bucket) {
      this._guard();
      await this.ensureSession();
      const b = bucket || this.bucket;
      const clean = String(path).replace(/^\/+/, '');
      const res = await this._fetch(this.url + '/storage/v1/object/' + b + '/' + clean, {
        method: 'POST',
        headers: this._headers({
          'Content-Type': contentType || 'image/jpeg',
          /* a public copy must not sit in a CDN cache for a year: if the
             guardian makes it private later, the file is deleted, but a
             cached copy could still answer its old URL. Ten minutes instead. */
          'cache-control': 'max-age=600',
          'x-upsert': 'true'
        }),
        body: blob
      }, 45000);
      return this._parse(res, 'POST');
    },

    /* true when the file is gone; false when the request did not remove it */
    async storageRemove(path, bucket) {
      if (!path) return true;
      try {
        const res = await this._fetch(this.url + '/storage/v1/object/' + (bucket || this.bucket), {
          method: 'DELETE',
          headers: this._headers({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ prefixes: [String(path).replace(/^\/+/, '')] })
        });
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          let body = null;
          try { body = text ? JSON.parse(text) : null; } catch (e) { body = text; }
          this.lastError = new CloudError((body && (body.message || body.error)) || ('HTTP ' + res.status), res.status, body);
          return false;
        }
        return true;
      } catch (e) {
        this.lastError = e;
        return false;
      }
    },

    /* ---------------------------------------------------------- reads */

    async loadCommunity() {
      this._guard();
      const [memorials, photos, notes, stats, paws] = await Promise.all([
        this.rest('memorials', { query: { select: '*', order: 'created_at.desc', limit: 200 } }).catch(() => []),
        this.rest('memorial_photos', { query: { select: '*', order: 'slot_idx.asc', limit: 1200 } }).catch(() => []),
        this.rest('guestbook_notes', { query: { select: '*', order: 'created_at.desc', limit: 300 } }).catch(() => []),
        this.rest('memorial_stats', { query: { select: '*' } }).catch(() => []),
        this.rest('love_paws_total', { query: { select: 'total_paws', id: 'eq.1' } }).catch(() => [])
      ]);
      const out = {
        memorials: Array.isArray(memorials) ? memorials : [],
        photos: Array.isArray(photos) ? photos : [],
        notes: Array.isArray(notes) ? notes : [],
        stats: {},
        pawTotal: null
      };
      if (out.memorials.length) {
        this.visibilityColumn = Object.prototype.hasOwnProperty.call(out.memorials[0], 'visibility');
      }
      (Array.isArray(stats) ? stats : []).forEach(s => { if (s && s.memorial_id) out.stats[s.memorial_id] = s; });
      const total = Array.isArray(paws) && paws[0] ? Number(paws[0].total_paws) : null;
      out.pawTotal = Number.isFinite(total) ? total : null;
      this._pawTotal = out.pawTotal;
      /* 비공개 사진은 소유자에게만 행이 내려옵니다. 그 행에 60분짜리
         서명 URL을 붙여 둡니다 (한 번의 요청으로 모아서). */
      try { await this.signPrivatePhotos(out.photos); } catch (e) { this.lastError = e; }
      return out;
    },

    async loadNotes(opts) {
      const o = opts || {};
      const query = { select: '*', order: 'created_at.desc', limit: o.limit || 50 };
      if (o.surface) query.surface = 'eq.' + o.surface;
      if (o.memorialId) query.memorial_id = 'eq.' + o.memorialId;
      const rows = await this.rest('guestbook_notes', { query });
      return Array.isArray(rows) ? rows : [];
    },

    async loadPawTotal() {
      this._guard();
      const rows = await this.rest('love_paws_total', { query: { select: 'total_paws', id: 'eq.1' } });
      const n = Array.isArray(rows) && rows[0] ? Number(rows[0].total_paws) : 0;
      this._pawTotal = Number.isFinite(n) ? n : 0;
      return this._pawTotal;
    },

    async countCandles(memorialId) {
      this._guard();
      const res = await this._fetch(
        this.url + '/rest/v1/empathy_candles?memorial_id=eq.' + encodeURIComponent(memorialId) + '&select=id',
        { method: 'HEAD', headers: this._headers({ Prefer: 'count=exact', 'Range-Unit': 'items', Range: '0-0' }) }
      );
      const cr = res.headers && res.headers.get ? (res.headers.get('content-range') || '') : '';
      const n = Number(String(cr).split('/')[1]);
      return Number.isFinite(n) ? n : 0;
    },

    /* --------------------------------------------------------- writes */

    _memorialRow(dog, lang) {
      const d = dog || {};
      const row = {
        pet_name: String(d.name || '').slice(0, 40),
        species: d.species || 'dog',
        breed_color: d.breed || 'maltese',
        fur_color: d.fur || '#F2D9B8',
        fur_shade: d.shade || '#E0BE93',
        guardian_call: d.guardian || 'family',
        habit: RH.encodeHabit ? RH.encodeHabit(d.habit, d.traits) : (d.habit ? String(d.habit).slice(0, 120) : null),
        story: letterText(d, lang || 'ko').slice(0, 2000) || null,
        frame_style: d.frameStyle || 'wood',
        urn_color: d.urnStyle || 'cream',
        urn_engraving: d.urnName || d.name || null,
        tree_level: Math.max(0, Math.min(3, Number(d.treeLevel) || 0)),
        memorial_form: d.memorial || 'both',
        zone: d.zone || 'dog',
        hall: (RH.hallKey ? RH.hallKey(d.hall) : (d.hall || 'hall1')),
        birth_on: d.birth || null,
        crossed_on: d.date || null,
        seed: Number(d.seed) || 7,
        outfit: d.outfit || 'none',
        is_demo: false
      };
      /* the sharing choice (public · invite · private). The column arrives with
         supabase-visibility.sql; the client also sends is_public, which has
         existed since the first schema, so older databases still work. */
      const vis = d.visibility === 'private' || d.visibility === 'invite' ? d.visibility : 'public';
      if (this.visibilityColumn !== false) row.visibility = vis;
      if (this.hallColumn === false) delete row.hall;
      row.is_public = vis === 'public';
      /* user_token is stamped by the database (a hash of this browser's
         token, never the token itself) — see supabase-schema.sql */
      return row;
    },

    newId() { return uuid(); },

    async saveMemorial(dog, opts) {
      if (!this.configured || !dog) return null;
      const o = opts || {};
      const row = this._memorialRow(dog, o.lang);
      const id = dog.remoteId || this.newId();
      /* the row id is fixed here, so a retry can never create a second memorial */
      dog.remoteId = id;
      const send = async (body) => {
        if (o.create === false) {
          await this.rest('memorials', {
            method: 'PATCH',
            query: { id: 'eq.' + id },
            body: body,
            prefer: 'return=minimal'
          });
        } else {
          await this.rest('memorials', {
            method: 'POST',
            body: Object.assign({ id: id }, body),
            prefer: 'return=minimal'
          });
        }
      };
      try {
        await send(row);
      } catch (e) {
        this.lastError = e;
        /* a database that has not run a later sql file yet: save without that
           one column rather than losing the memorial */
        const msg = String(e && e.message || '');
        const retry = Object.assign({}, row);
        let dropped = false;
        if (retry.visibility !== undefined && /visibility/i.test(msg)) {
          this.visibilityColumn = false;
          delete retry.visibility;
          dropped = true;
        }
        if (retry.hall !== undefined && /hall/i.test(msg)) {
          this.hallColumn = false;
          delete retry.hall;
          dropped = true;
        }
        if (dropped) {
          try {
            await send(retry);
          } catch (e2) {
            this.lastError = e2;
            this._queue({ kind: 'memorial', id: id, dog: retry, remoteId: o.create === false ? id : null });
            return null;
          }
        } else {
          this._queue({ kind: 'memorial', id: id, dog: row, remoteId: o.create === false ? id : null });
          return null;
        }
      }
      dog.cloud = true;
      if (o.photoDataUrl) {
        try { await this.uploadPhoto({ memorialId: id, kind: 'portrait', dataUrl: o.photoDataUrl, visibility: o.photoVisibility || 'public' }); } catch (e) { this.lastError = e; }
      }
      return { id: id };
    },

    async updateMemorial(remoteId, patch) {
      if (!this.configured || !remoteId) return null;
      try {
        await this.rest('memorials', {
          method: 'PATCH',
          query: { id: 'eq.' + remoteId },
          body: patch || {},
          prefer: 'return=minimal'
        });
        return { id: remoteId };
      } catch (e) {
        this.lastError = e;
        return null;
      }
    },

    /* 600px longest edge, JPEG — the same size the demo saved locally */
    async _shrink(src) {
      const max = this.photoMax;
      const quality = this.photoQuality;
      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        let objectUrl = null;
        image.onload = () => {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          resolve(image);
        };
        image.onerror = () => {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          reject(new CloudError('The photo could not be read.', 0, null));
        };
        if (typeof src === 'string') {
          image.src = src;
        } else if (src instanceof Blob) {
          objectUrl = URL.createObjectURL(src);
          image.src = objectUrl;
        } else {
          reject(new CloudError('Unknown photo format.', 0, null));
        }
      });
      const scale = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round((img.width || max) * scale));
      canvas.height = Math.max(1, Math.round((img.height || max) * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return new Promise(resolve => {
        if (canvas.toBlob) canvas.toBlob(b => resolve(b), 'image/jpeg', quality);
        else resolve(null);
      });
    },

    async uploadPhoto(opts) {
      if (!this.configured) return null;
      const o = opts || {};
      if (!o.memorialId || !o.dataUrl) return null;
      const kind = PHOTO_SLOTS[o.kind] === undefined ? 'album' : o.kind;
      const slot = o.slotIdx === undefined ? PHOTO_SLOTS[kind] : Number(o.slotIdx);
      const blob = await this._shrink(o.dataUrl);
      if (!blob) return null;
      const id = this.newId();
      /* a random name, never the guardian's file name */
      const stamp = (window.RH && RH.Privacy && RH.Privacy.nameFor) ? RH.Privacy.nameFor(kind) : (kind + '-' + Math.random().toString(36).slice(2, 10) + '.jpg');
      const path = o.memorialId + '/' + stamp;
      const vis = o.visibility === 'private' ? 'private' : 'public';
      /* the bucket is chosen by who may see it, before anything is written */
      const bucket = vis === 'private' ? this.privateBucket : this.bucket;
      const row = {
        id: id,
        memorial_id: o.memorialId,
        slot_idx: slot,
        kind: kind,
        storage_path: path,
        storage_bucket: bucket,
        caption: o.caption ? String(o.caption).slice(0, 140) : null,
        taken_on: o.takenOn || null
      };
      try {
        await this.storageUpload(path, blob, 'image/jpeg', bucket);
      } catch (e) {
        this.lastError = e;
        return null;
      }
      try {
        const body = Object.assign({ visibility: vis }, row);
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            await this.rest('memorial_photos', {
              method: 'POST',
              query: { on_conflict: 'memorial_id,slot_idx' },
              body: body,
              prefer: 'resolution=merge-duplicates,return=minimal'
            });
            break;
          } catch (e) {
            /* an older database without one of the new columns: keep the photo,
               retry without the missing column (same behaviour as before) */
            const msg = String(e && e.message || '');
            if (body.storage_bucket !== undefined && /storage_bucket/i.test(msg)) { delete body.storage_bucket; continue; }
            if (body.visibility !== undefined && /visibility/i.test(msg)) { this.photoVisibilityColumn = false; delete body.visibility; continue; }
            throw e;
          }
        }
      } catch (e) {
        /* a file with no row would be invisible forever: take it back out */
        this.lastError = e;
        await this.storageRemove(path, bucket);
        return null;
      }
      let url = '';
      if (vis === 'private') url = await this.signedUrl(path, bucket).catch(() => '');
      else url = this.publicUrl(path, bucket);
      return { id: id, path: path, bucket: bucket, url: url, slotIdx: slot, kind: kind, visibility: vis };
    },

    /* who may see one photo — the row AND the file.
       A change of answer moves the file: download → upload to the other
       bucket → update the row → remove the original. If any step fails we
       put everything back the way it was and return null, so the caller can
       tell the guardian instead of showing an answer that is not kept. */
    async setPhotoVisibility(memorialId, kind, visibility, slotIdx) {
      if (!this.configured || !memorialId) return null;
      const k = PHOTO_SLOTS[kind] === undefined ? 'portrait' : kind;
      const slot = slotIdx === undefined || slotIdx === null ? PHOTO_SLOTS[k] : Number(slotIdx);
      const v = visibility === 'private' ? 'private' : 'public';
      let row = null;
      try {
        const rows = await this.rest('memorial_photos', {
          query: { select: 'id,storage_path,visibility,storage_bucket', memorial_id: 'eq.' + memorialId, slot_idx: 'eq.' + slot, limit: 1 }
        });
        row = Array.isArray(rows) && rows[0] ? rows[0] : null;
      } catch (e) {
        this.lastError = e;
        return null;
      }
      if (!row) return { visibility: v, url: '' };

      const from = this.photoBucket(row);
      const to = v === 'private' ? this.privateBucket : this.bucket;
      const path = row.storage_path;
      if (!path || from === to) {
        try {
          const patch = { visibility: v, storage_bucket: to };
          if (path) patch.storage_path = path;
          await this._patchPhoto(row.id, patch);
          const url = !path ? '' : (v === 'private'
            ? await this.signedUrl(path, to).catch(() => '')
            : this.publicUrl(path, to));
          if (v !== 'private' && path) delete this._photoSign[path];
          return { visibility: v, url: url };
        } catch (e) {
          this.lastError = e;
          return null;
        }
      }

      let uploaded = false;
      let patched = false;
      try {
        const src = await this.signedUrl(path, from, 120);
        if (!src) throw new CloudError('사진을 내려받지 못했어요.', 0, null);
        const dl = await this._fetch(src, {});
        if (!dl.ok) throw new CloudError('사진을 내려받지 못했어요.', dl.status, null);
        const blob = await dl.blob();
        if (!blob || !blob.size) throw new CloudError('사진이 비어 있어요.', 0, null);
        await this.storageUpload(path, blob, blob.type || 'image/jpeg', to);
        uploaded = true;
        await this._patchPhoto(row.id, { visibility: v, storage_path: path, storage_bucket: to });
        patched = true;
        const removed = await this.storageRemove(path, from);
        if (!removed) {
          /* the original copy is still there (and, going private, still in the
             public bucket): go back to the old answer rather than leave a
             private photo readable at its old public path */
          await this._patchPhoto(row.id, { visibility: row.visibility, storage_path: path, storage_bucket: from });
          patched = false;
          await this.storageRemove(path, to);
          uploaded = false;
          throw new CloudError('원본 사진을 지우지 못해 이전 상태로 되돌렸어요.', 0, null);
        }
        if (v !== 'private') delete this._photoSign[path];
        const url = v === 'private'
          ? await this.signedUrl(path, to).catch(() => '')
          : this.publicUrl(path, to);
        return { visibility: v, url: url };
      } catch (e) {
        if (patched) {
          try { await this._patchPhoto(row.id, { visibility: row.visibility, storage_path: path, storage_bucket: from }); } catch (e2) {}
        }
        if (uploaded) { try { await this.storageRemove(path, to); } catch (e2) {} }
        this.lastError = e;
        return null;
      }
    },

    /* update one photo row; if the database has not had the new column yet,
       retry without it instead of failing the whole change */
    async _patchPhoto(id, body) {
      if (!id) return null;
      const b = Object.assign({}, body);
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          return await this.rest('memorial_photos', {
            method: 'PATCH',
            query: { id: 'eq.' + id },
            body: b,
            prefer: 'return=minimal'
          });
        } catch (e) {
          const msg = String(e && e.message || '');
          if (b.storage_bucket !== undefined && /storage_bucket/i.test(msg)) { delete b.storage_bucket; continue; }
          if (b.visibility !== undefined && /visibility/i.test(msg)) { delete b.visibility; continue; }
          throw e;
        }
      }
      throw new CloudError('사진 정보를 저장하지 못했어요.', 0, null);
    },

    /* 계정 삭제 — the rows and the files leave now, not in thirty days.
       Everything the browser can remove on its own is removed here; the login
       account itself goes through pawlit_delete_account() (SQL file), and if
       that function is not installed yet the sheet says so plainly. */
    async deleteAccount() {
      const out = { memorials: 0, storage: 0, photos: 0, posts: 0, authDeleted: false, configured: !!this.configured, errors: [] };
      if (!this.configured) return out;
      const uid = this.userId();
      const mineRow = m => !!m && (
        (m.owner_id && uid && m.owner_id === uid) ||
        (m.user_token && this.tokenHash && m.user_token === this.tokenHash)
      );
      let mineIds = [];
      try {
        const mems = await this.rest('memorials', { query: { select: 'id,user_token,owner_id' } }).catch(() => []);
        mineIds = (Array.isArray(mems) ? mems : []).filter(mineRow).map(m => m.id);
      } catch (e) { out.errors.push('read'); }
      if (mineIds.length) {
        try {
          const photos = await this.rest('memorial_photos', { query: { select: 'id,memorial_id,storage_path,visibility,storage_bucket' } }).catch(() => []);
          for (const p of (Array.isArray(photos) ? photos : [])) {
            if (mineIds.indexOf(p.memorial_id) < 0 || !p.storage_path) continue;
            await this.storageRemove(p.storage_path, this.photoBucket(p));
            out.storage += 1;
          }
        } catch (e) { out.errors.push('storage'); }
        for (const id of mineIds) {
          try {
            await this.rest('memorials', { method: 'DELETE', query: { id: 'eq.' + id } });
            out.memorials += 1;
          } catch (e) { out.errors.push('memorial'); }
        }
      }
      /* the guardian's own words in the shared garden */
      if (this.tokenHash) {
        try {
          await this.rest('community_posts', { method: 'DELETE', query: { author_token: 'eq.' + this.tokenHash } });
          out.posts += 1;
        } catch (e) { out.errors.push('posts'); }
        await this.rest('community_comments', { method: 'DELETE', query: { author_token: 'eq.' + this.tokenHash } }).catch(() => {});
        await this.rest('guestbook_notes', { method: 'DELETE', query: { author_token: 'eq.' + this.tokenHash } }).catch(() => {});
        await this.rest('mailbox_letters', { method: 'DELETE', query: { author_token: 'eq.' + this.tokenHash } }).catch(() => {});
      }
      if (uid) {
        try {
          await this.rpc('pawlit_delete_account', {});
          out.authDeleted = true;
        } catch (e) { out.errors.push('auth'); }
      }
      return out;
    },

    async deletePhoto(photo) {
      if (!this.configured || !photo) return null;
      let row = photo;
      if (typeof photo === 'string') row = null;
      try {
        if (!row) {
          const rows = await this.rest('memorial_photos', { query: { select: 'id,storage_path,visibility,storage_bucket', id: 'eq.' + photo, limit: 1 } });
          row = Array.isArray(rows) && rows[0] ? rows[0] : null;
        }
        const id = (row && row.id) || photo;
        await this.rest('memorial_photos', { method: 'DELETE', query: { id: 'eq.' + id } });
      } catch (e) { this.lastError = e; }
      if (row && row.storage_path) await this.storageRemove(row.storage_path, this.photoBucket(row));
      return true;
    },

    async addNote(opts) {
      if (!this.configured) return null;
      const o = opts || {};
      const surface = ['guestbook', 'wall', 'rest'].indexOf(o.surface) >= 0 ? o.surface : 'guestbook';
      const id = this.newId();
      const body = {
        id: id,
        memorial_id: surface === 'rest' ? null : (o.memorialId || null),
        surface: surface,
        author_label: String(o.authorLabel || '').trim().slice(0, 24) || null,
        message: String(o.message || '').trim().slice(0, 300),
        parent_id: o.parentId || null
      };
      if (!body.message) return null;
      try {
        await this.rest('guestbook_notes', { method: 'POST', body: body, prefer: 'return=minimal' });
        this._markSeen(id);
        return { id: id };
      } catch (e) {
        this.lastError = e;
        this._queue({ kind: 'note', body: body });
        return null;
      }
    },

    async addCandle(memorialId) {
      if (!this.configured || !memorialId) return null;
      const id = this.newId();
      (this._myCandles = this._myCandles || new Set()).add(id);
      try {
        await this.rest('empathy_candles', {
          method: 'POST',
          body: { id: id, memorial_id: memorialId },
          prefer: 'resolution=ignore-duplicates,return=minimal'
        });
      } catch (e) {
        /* a second light on the same day is refused by the unique index — that is fine */
        this.lastError = e;
      }
      try { return await this.countCandles(memorialId); } catch (e) { return null; }
    },

    wasMine(id) { return !!(id && this._myCandles && this._myCandles.has(id)); },

    /* ------------------------------------------------- v8 — 마음 우체통 */

    async loadLetters(opts) {
      this._guard();
      const o = opts || {};
      const query = { select: '*', order: 'created_at.desc', limit: o.limit || 40 };
      if (o.memorialId) query.memorial_id = 'eq.' + o.memorialId;
      const rows = await this.rest('mailbox_letters', { query });
      return Array.isArray(rows) ? rows : [];
    },

    /* one warm line, signed by nobody — the row keeps only a token hash */
    async addLetter(opts) {
      if (!this.configured) return null;
      const o = opts || {};
      if (!o.memorialId) return null;
      const message = String(o.message || '').replace(/\s+/g, ' ').trim().slice(0, 90);
      if (message.length < 2) return null;
      const id = this.newId();
      const body = {
        id: id,
        memorial_id: o.memorialId,
        message: message,
        preset_key: o.preset ? String(o.preset).slice(0, 12) : null
      };
      try {
        await this.rest('mailbox_letters', { method: 'POST', body: body, prefer: 'return=minimal' });
        return { id: id };
      } catch (e) {
        this.lastError = e;
        this._queue({ kind: 'letter', body: body });
        return null;
      }
    },

    toLetter: function (row) {
      if (!row) return null;
      return {
        id: row.id,
        remoteId: row.id,
        text: row.message || '',
        who: '',
        anon: true,
        mine: !!(this.tokenHash && row.author_token === this.tokenHash),
        t: row.created_at ? Date.parse(row.created_at) : Date.now()
      };
    },

    async addPaws(kind, amount) {
      if (!this.configured) return null;
      const k = PAW_KINDS.indexOf(kind) >= 0 ? kind : 'visit';
      const n = Math.max(1, Math.min(50, Number(amount) || 10));      try {
        const total = await this.rpc('pawlit_add_paws', { p_visitor: this.userToken, p_kind: k, p_amount: n });
        const num = Number(total);
        if (Number.isFinite(num)) this._pawTotal = num;
        return Number.isFinite(num) ? num : null;
      } catch (e) {
        this.lastError = e;
        this._queue({ kind: 'paws', body: { p_visitor: this.userToken, p_kind: k, p_amount: n } });
        return null;
      }
    },

    /* ------------------------------------------- v12 — 온기 정원
       One feed, six reactions, comments. The tables live in
       supabase-community.sql; before it is run every call below simply
       fails and app.js keeps the local feed from localStorage. */

    async loadShare(opts) {
      this._guard();
      await this.ensureSession();
      if (!this.tokenHash) await this._hashToken();
      const o = opts || {};
      const posts = await this.rest('community_posts', {
        query: { select: '*', order: 'created_at.desc', limit: o.posts || 60 }
      });
      const list = Array.isArray(posts) ? posts : [];
      if (!list.length) return { posts: [], comments: [], reactions: [] };
      const ids = list.map(r => r.id).join(',');
      const [comments, reactions] = await Promise.all([
        this.rest('community_comments', {
          query: { select: '*', post_id: 'in.(' + ids + ')', order: 'created_at.asc', limit: 1000 }
        }).catch(() => []),
        this.rest('community_reactions', {
          query: { select: 'post_id,kind,visitor_token', post_id: 'in.(' + ids + ')', limit: 5000 }
        }).catch(() => [])
      ]);
      return {
        posts: list,
        comments: Array.isArray(comments) ? comments : [],
        reactions: Array.isArray(reactions) ? reactions : []
      };
    },

    async addSharePost(o) {
      if (!this.configured) return null;
      const src = o || {};
      const body = {
        author_name: String(src.name || '').trim().slice(0, 26),
        body: String(src.body || '').trim().slice(0, 500),
        avatar: src.avatar ? String(src.avatar).slice(0, 400000) : null,
        photo: src.photo ? String(src.photo).slice(0, 900000) : null
      };
      if (!body.author_name || body.body.length < 1) return null;
      try {
        const rows = await this.rest('community_posts', {
          method: 'POST', body: body, prefer: 'return=representation'
        });
        return Array.isArray(rows) ? rows[0] : rows;
      } catch (e) {
        this.lastError = e;
        return null;
      }
    },

    /* 내 글 고치기 — the row is mine, so the update policy lets it through */
    async updateSharePost(postId, body) {
      if (!this.configured || !postId) return null;
      const text = String(body || '').trim().slice(0, 500);
      if (!text) return null;
      try {
        await this.rest('community_posts', {
          method: 'PATCH', query: { id: 'eq.' + postId },
          body: { body: text }, prefer: 'return=minimal'
        });
        return { ok: true };
      } catch (e) { this.lastError = e; return null; }
    },

    async updateShareComment(commentId, body) {
      if (!this.configured || !commentId) return null;
      const text = String(body || '').trim().slice(0, 200);
      if (!text) return null;
      try {
        await this.rest('community_comments', {
          method: 'PATCH', query: { id: 'eq.' + commentId },
          body: { body: text }, prefer: 'return=minimal'
        });
        return { ok: true };
      } catch (e) { this.lastError = e; return null; }
    },

    async deleteSharePost(postId) {
      if (!this.configured || !postId) return null;
      try {
        await this.rest('community_posts', { method: 'DELETE', query: { id: 'eq.' + postId } });
        return { ok: true };
      } catch (e) { this.lastError = e; return null; }
    },

    async deleteShareComment(commentId) {
      if (!this.configured || !commentId) return null;
      try {
        await this.rest('community_comments', { method: 'DELETE', query: { id: 'eq.' + commentId } });
        return { ok: true };
      } catch (e) { this.lastError = e; return null; }
    },

    async addShareComment(o) {
      if (!this.configured) return null;
      const src = o || {};
      if (!src.postId) return null;
      const body = {
        post_id: src.postId,
        author_name: String(src.name || '').trim().slice(0, 26) || null,
        body: String(src.body || '').trim().slice(0, 200)
      };
      if (body.body.length < 1) return null;
      try {
        const rows = await this.rest('community_comments', {
          method: 'POST', body: body, prefer: 'return=representation'
        });
        return Array.isArray(rows) ? rows[0] : rows;
      } catch (e) {
        this.lastError = e;
        return null;
      }
    },

    /* 알려주세요 — one row in reports, the device token's hash as the only
       identity, and the text the person wrote. The operator reads it; the
       person who wrote it can read their own. Nothing else is kept. */
    async addReport(o) {
      if (!this.configured) return null;
      const src = o || {};
      const reason = ['privacy', 'takedown', 'other'].indexOf(src.reason) >= 0 ? src.reason : 'other';
      const text = String(src.message || '').trim();
      if (text.length < 1) return null;
      const body = {
        kind: src.kind === 'comment' ? 'comment' : 'post',
        post_id: src.postId || null,
        comment_id: src.commentId || null,
        reason: reason,
        body: text.slice(0, 1000),
        reply_email: src.email ? String(src.email).trim().slice(0, 120) : null,
        needs_mail: !!src.needsMail
      };
      try {
        await this.rest('reports', { method: 'POST', body: body, prefer: 'return=minimal' });
        return { ok: true };
      } catch (e) {
        this.lastError = e;
        return null;
      }
    },

    async toggleShareReaction(postId, kind, on) {
      if (!this.configured || !postId) return null;
      const kinds = ['empathy', 'comfort', 'cute', 'lovely', 'miss', 'remember'];
      if (kinds.indexOf(kind) < 0) return null;
      try {
        if (on) {
          await this.rest('community_reactions', {
            method: 'POST',
            body: { post_id: postId, kind: kind },
            prefer: 'resolution=ignore-duplicates,return=minimal'
          });
        } else {
          await this.rest('community_reactions', {
            method: 'DELETE',
            query: { post_id: 'eq.' + postId, kind: 'eq.' + kind }
          });
        }
      } catch (e) {
        this.lastError = e;
        return null;
      }
      return true;
    },

    /* ----------------------------------------------------------- auth */

    _saveSession(payload) {
      if (!payload) return null;
      const prev = this.session || {};
      const inner = payload.session || {};
      const user = payload.user || inner.user || null;
      const expiresIn = Number(payload.expires_in || inner.expires_in || 0);
      const s = {
        access_token: payload.access_token || inner.access_token || null,
        refresh_token: payload.refresh_token || inner.refresh_token || prev.refresh_token || null,
        email: (user && user.email) || prev.email || null,
        uid: (user && user.id) || prev.uid || null,
        at: Date.now(),
        expires_at: Date.now() + (expiresIn > 0 ? expiresIn : 3600) * 1000
      };
      if (!s.access_token) return null;
      this.session = s;
      writeLS(LS.session, s);
      return s;
    },

    _clearSession() {
      this.session = null;
      writeLS(LS.session, null);
    },

    /* the sign-in link comes back as #access_token=… (or #error=…) */
    _captureAuthFromUrl() {
      try {
        const hash = (window.location.hash || '').replace(/^#/, '');
        if (!hash) return;
        const params = new URLSearchParams(hash);
        const strip = () => {
          if (window.history && history.replaceState) {
            history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        };
        if (hash.indexOf('access_token=') >= 0) {
          const saved = this._saveSession({
            access_token: params.get('access_token'),
            refresh_token: params.get('refresh_token'),
            expires_in: params.get('expires_in')
          });
          if (saved) { this.authReturn = 'signed-in'; strip(); }
          return;
        }
        if (hash.indexOf('error') >= 0 && params.get('error')) {
          this.authReturn = 'error';
          this.authError = params.get('error_description') || params.get('error') || 'sign-in failed';
          this.lastError = new CloudError(String(this.authError), 400, null);
          strip();
        }
      } catch (e) {}
    },

    sessionEmail() { return (this.session && this.session.email) || null; },

    userId() { return (this.session && this.session.uid) || null; },

    /* the auth user behind the stored token — fills in the email the hash
       never carries, so the account chip can show who is signed in */
    async profile() {
      if (!this.configured || !this.session || !this.session.access_token) return null;
      try {
        const res = await this._fetch(this.url + '/auth/v1/user', {
          headers: { apikey: this.key, Authorization: 'Bearer ' + this.session.access_token }
        });
        const user = await this._parse(res, 'GET');
        if (user && user.email) {
          this.session.email = user.email;
          if (user.id) this.session.uid = user.id;
          writeLS(LS.session, this.session);
        }
        return user || null;
      } catch (e) {
        this.lastError = e;
        return null;
      }
    },

    async refreshSession() {
      if (!this.configured || !this.session || !this.session.refresh_token) return null;
      try {
        const res = await this._fetch(this.url + '/auth/v1/token?grant_type=refresh_token', {
          method: 'POST',
          headers: { apikey: this.key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: this.session.refresh_token })
        });
        const data = await this._parse(res, 'POST');
        const saved = this._saveSession(data);
        if (saved && !saved.email) await this.profile();
        return this.session;
      } catch (e) {
        this.lastError = e;
        return null;
      }
    },

    /* called before every request: hands back a live session, or null */
    async ensureSession() {
      if (!this.session) return null;
      const expires = Number(this.session.expires_at) || (Number(this.session.at) || 0) + 3600 * 1000;
      if (!expires || Date.now() < expires - 60000) return this.session;
      const fresh = await this.refreshSession();
      if (fresh) return fresh;
      this._clearSession();
      return null;
    },

    /* on boot: revive the session, learn the email, report who is here */
    async restoreSession() {
      if (!this.configured || !this.session) return false;
      const live = await this.ensureSession().catch(() => null);
      if (!live) return false;
      if (!live.email) await this.profile();
      return !!this.session;
    },

    /*
      Places this browser made before signing in belong to its anonymous
      token. Signing in should carry them to the account, so the same
      companions can be managed from another device (owner_id = auth.uid()).
      The function is in supabase-schema.sql (pawlit_claim_memorials).
    */
    async claimMemorials() {
      if (!this.configured || !this.session) return 0;
      try {
        const n = await this.rpc('pawlit_claim_memorials', {});
        const num = Number(n);
        return Number.isFinite(num) ? num : 0;
      } catch (e) {
        this.lastError = e;
        return null;
      }
    },

    /* is this memorial the visitor's own?
         · placed on this device (no cloud row yet)        → yes
         · the account that signed in owns it (owner_id)   → compare uid
         · the browser that made it still has its token    → compare hashes
       A row stamped with neither is from before ownership existed. */
    isMine(dog) {
      if (!dog) return false;
      if (!dog.cloud) return true;
      const uid = this.userId();
      if (dog.ownerId) {
        if (uid) return dog.ownerId === uid;
        return !!(this.tokenHash && dog.ownerHash === this.tokenHash);
      }
      if (dog.ownerHash) {
        if (!this.tokenHash) return true;   // the digest is still being computed
        return dog.ownerHash === this.tokenHash;
      }
      return true;
    },

    /* the sign-in link, mailed by Supabase; the hash comes back to this page */
    async signInWithEmail(email, redirectTo) {
      this._guard();
      const body = { email: String(email || '').trim(), create_user: true };
      if (redirectTo || (window.location && window.location.origin)) {
        body.options = { email_redirect_to: redirectTo || window.location.origin };
      }
      const res = await this._fetch(this.url + '/auth/v1/otp', {
        method: 'POST',
        headers: { apikey: this.key, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      return this._parse(res, 'POST');
    },

    /* Kakao — switched on with KAKAO_LOGIN_ENABLED in supabase-config.js */
    async signInWithKakao(redirectTo) {
      this._guard();
      const to = redirectTo || ((window.location && (window.location.origin + window.location.pathname)) || '');
      const url = this.url + '/auth/v1/authorize?provider=kakao&redirect_to=' + encodeURIComponent(to);
      if (typeof window !== 'undefined' && window.location) window.location.assign(url);
      return url;
    },

    async signInWithPassword(email, password) {
      this._guard();
      const res = await this._fetch(this.url + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { apikey: this.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: String(email || '').trim(), password: String(password || '') })
      });
      const data = await this._parse(res, 'POST');
      this._saveSession(data);
      return data;
    },

    async signInAnonymously() {
      this._guard();
      const res = await this._fetch(this.url + '/auth/v1/signup', {
        method: 'POST',
        headers: { apikey: this.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const data = await this._parse(res, 'POST');
      this._saveSession(data);
      return data;
    },

    async signOut() {
      if (this.configured && this.session && this.session.access_token) {
        try {
          await this._fetch(this.url + '/auth/v1/logout', {
            method: 'POST',
            headers: { apikey: this.key, Authorization: 'Bearer ' + this.session.access_token }
          });
        } catch (e) {}
      }
      this.session = null;
      writeLS(LS.session, null);
      this.authReturn = null;
      return true;
    },

    /* --------------------------------------------------------- live */

    on(table, handler) {
      if (!this.configured || typeof handler !== 'function') return () => {};
      (this._handlers[table] = this._handlers[table] || []).push(handler);
      this._connectRealtime();
      return () => {
        const list = this._handlers[table] || [];
        const at = list.indexOf(handler);
        if (at >= 0) list.splice(at, 1);
      };
    },

    subscribeMemorials(cb) { return this.on('memorials', cb); },
    subscribeNotes(cb) { return this.on('guestbook_notes', cb); },
    subscribeCandles(cb) { return this.on('empathy_candles', cb); },
    subscribePaws(cb) { return this.on('love_paws_total', cb); },
    subscribeLetters(cb) { return this.on('mailbox_letters', cb); },

    _connectRealtime() {
      if (!this.configured || this.cfg.REALTIME === false) return;
      if (this._ws || this._polling) return;
      let ref = 'demo';
      try { ref = new URL(this.url).hostname.split('.')[0]; } catch (e) {}
      const wsUrl = 'wss://' + ref + '.supabase.co/realtime/v1/websocket?apikey=' +
        encodeURIComponent(this.key) + '&vsn=1.0.0';
      let opened = false;
      this._closedByUs = false;
      let sock = null;
      try {
        sock = new WebSocket(wsUrl);
      } catch (e) {
        this._startPolling();
        return;
      }
      this._ws = sock;
      this._wsTimeout = setTimeout(() => { if (!opened) this._startPolling(); }, 8000);
      sock.onopen = () => {
        opened = true;
        clearTimeout(this._wsTimeout);
        this._joinAll();
        this._heartbeat = setInterval(() => this._send({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++this._wsRef) }), 25000);
      };
      sock.onmessage = ev => {
        let msg = null;
        try { msg = JSON.parse(ev.data); } catch (e) { return; }
        if (!msg) return;
        if (msg.event === 'postgres_changes' && msg.payload && msg.payload.data) {
          const data = msg.payload.data;
          this._emit(data.table, data);
        }
      };
      sock.onerror = () => { if (!opened) this._startPolling(); };
      sock.onclose = () => {
        clearInterval(this._heartbeat);
        this._ws = null;
        if (!this._closedByUs) this._startPolling();
      };
      if (sock.readyState === 1) sock.onopen();
    },

    _joinAll() {
      const tables = Object.keys(this._handlers);
      tables.forEach(table => {
        this._send({
          topic: 'realtime:' + table,
          event: 'phx_join',
          payload: {
            config: {
              broadcast: { ack: false, self: false },
              presence: { key: '' },
              postgres_changes: [{ event: '*', schema: 'public', table: table }]
            },
            access_token: (this.session && this.session.access_token) || this.key
          },
          ref: String(++this._wsRef)
        });
        if (this._wsJoined.indexOf(table) < 0) this._wsJoined.push(table);
      });
    },

    _send(frame) {
      try {
        if (this._ws && this._ws.readyState === 1) this._ws.send(JSON.stringify(frame));
      } catch (e) {}
    },

    _emit(table, payload) {
      const list = this._handlers[table];
      if (!list || !list.length) return;
      list.slice().forEach(fn => { try { fn(payload); } catch (e) {} });
    },

    _startPolling() {
      if (this._polling) return;
      this._polling = true;
      if (this._ws) {
        this._closedByUs = true;
        try { this._ws.close(); } catch (e) {}
        this._ws = null;
      }
      const ms = Math.max(4000, Number(this.cfg.POLL_MS) || 12000);
      const tick = async () => {
        if (document && document.hidden) return;
        try {
          if ((this._handlers.love_paws_total || []).length) {
            const total = await this.loadPawTotal();
            this._emit('love_paws_total', { table: 'love_paws_total', type: 'UPDATE', record: { id: 1, total_paws: total } });
          }
          if ((this._handlers.guestbook_notes || []).length) {
            const rows = await this.loadNotes({ limit: 20 });
            rows.slice().reverse().forEach(row => {
              if (this._seenNotes.has(row.id)) return;
              this._markSeen(row.id);
              this._emit('guestbook_notes', { table: 'guestbook_notes', type: 'INSERT', record: row });
            });
          }
        } catch (e) {}
      };
      this._pollTimer = setInterval(() => { tick(); }, ms);
    },

    _markSeen(id) {
      if (!id) return;
      if (!this._seenNotes) this._seenNotes = new Set();
      if (this._seenNotes.has(id)) return;
      this._seenNotes.add(id);
      const keep = Array.from(this._seenNotes).slice(-200);
      this._seenNotes = new Set(keep);
      writeLS(LS.notes, keep);
    },

    stopRealtime() {
      this._closedByUs = true;
      clearInterval(this._heartbeat);
      clearInterval(this._pollTimer);
      clearTimeout(this._wsTimeout);
      if (this._ws) { try { this._ws.close(); } catch (e) {} }
      this._ws = null;
      this._polling = false;
    },

    /* --------------------------------------------- offline retry queue */

    _queue(op) {
      const list = readLS(LS.queue, []) || [];
      if (list.length >= 40) list.shift();
      list.push(Object.assign({ at: Date.now() }, op));
      writeLS(LS.queue, list);
    },

    pendingCount() {
      const list = readLS(LS.queue, []) || [];
      return list.length;
    },

    async flush() {
      if (!this.configured) return 0;
      const list = readLS(LS.queue, []) || [];
      if (!list.length) return 0;
      const left = [];
      for (const op of list) {
        try {
          if (op.kind === 'note') await this.rest('guestbook_notes', { method: 'POST', body: op.body, prefer: 'return=representation' });
          else if (op.kind === 'letter') await this.rest('mailbox_letters', { method: 'POST', body: op.body, prefer: 'return=minimal' });
          else if (op.kind === 'paws') await this.rpc('pawlit_add_paws', op.body);
          else if (op.kind === 'memorial') {
            if (op.remoteId) await this.rest('memorials', { method: 'PATCH', query: { id: 'eq.' + op.remoteId }, body: op.dog, prefer: 'return=minimal' });
            else await this.rest('memorials', { method: 'POST', body: Object.assign({ id: op.id || this.newId() }, op.dog), prefer: 'return=minimal' });
          }
        } catch (e) {
          left.push(op);
        }
      }
      writeLS(LS.queue, left);
      return list.length - left.length;
    },

    reset() {
      this.stopRealtime();
      try {
        [LS.user, LS.session, LS.queue, LS.notes].forEach(k => localStorage.removeItem(k));
      } catch (e) {}
      this.session = null;
      this._seenNotes = new Set();
      this._identity();
      return true;
    },

    /* -------------------------------------------------------- helpers */

    photoSlot: function (kind) { return PHOTO_SLOTS[kind] === undefined ? PHOTO_SLOTS.album : PHOTO_SLOTS[kind]; },

    /* the row → companion shape app.js uses */
    toDog: function (row, photos, stats, lang) {
      if (!row) return null;
      const sp = row.species || 'dog';
      const zone = row.zone || (RH.speciesOf ? RH.speciesOf(sp).zone : 'dog');
      const mine = Array.isArray(photos) ? photos : [];
      const by = kind => mine.find(p => p.kind === kind) || null;
      const portrait = by('portrait') || mine.find(p => Number(p.slot_idx) === 0) || null;
      const family = by('family') || mine.find(p => Number(p.slot_idx) === 1) || null;
      const memory = by('memory') || mine.find(p => Number(p.slot_idx) === 2) || null;
      /* a private photo is answered to the guardian alone: neither its URL nor
         its file is handed to anyone else's browser (2026-12-05) */
      const ownRow = { cloud: true, ownerId: row.owner_id || null, ownerHash: row.user_token || null };
      const mineDog = this.isMine(ownRow);
      /* no photo yet is not 'public': the chip and the next upload follow the
         kind's default (family → private), so a guardian photo never lands in
         the public bucket by accident */
      const visOf = p => (p ? (p.visibility === 'private' ? 'private' : 'public') : null);
      const openPhoto = p => !!p && (visOf(p) !== 'private' || mineDog);
      const hab = RH.decodeHabit ? RH.decodeHabit(row.habit) : { habit: row.habit || '', traits: [] };
      const dog = {
        id: row.id,
        remoteId: row.id,
        ownerHash: row.user_token || null,
        ownerId: row.owner_id || null,
        cloud: true,
        demo: false,
        custom: true,
        name: row.pet_name || '',
        nameKo: '',
        species: sp,
        breed: row.breed_color || 'maltese',
        fur: row.fur_color || '#F2D9B8',
        shade: row.fur_shade || '#E0BE93',
        date: row.crossed_on || '',
        birth: row.birth_on || '',
        letter: row.story || '',
        habit: hab.habit || '',
        traits: hab.traits || [],
        guardian: row.guardian_call || 'family',
        memorial: row.memorial_form || 'both',
        zone: zone,
        hall: (RH.hallKey ? RH.hallKey(row.hall) : (row.hall || 'hall1')),
        seed: Number(row.seed) || 7,
        energy: 0.9,
        photo: openPhoto(portrait) ? this.photoUrl(portrait) : null,
        familyPhoto: openPhoto(family) ? this.photoUrl(family) : '',
        memoryPhoto: openPhoto(memory) ? this.photoUrl(memory) : '',
        photoVis: { portrait: visOf(portrait), family: visOf(family), memory: visOf(memory) },
        frameStyle: row.frame_style || 'wood',
        urnStyle: row.urn_color || 'cream',
        urnName: row.urn_engraving || row.pet_name || '',
        treeLevel: Number(row.tree_level) || 0,
        outfit: row.outfit || 'none',
        visibility: row.visibility === 'private' || row.visibility === 'invite'
          ? row.visibility
          : (row.is_public === false ? 'private' : 'public'),
        isPublic: row.is_public !== false,
        createdAt: row.created_at || null,
        candleCount: stats && stats.candles != null ? Number(stats.candles) : (row.candle_count != null ? Number(row.candle_count) : 0),
        noteCount: stats && stats.notes != null ? Number(stats.notes) : 0,
        photos: mineDog ? mine : mine.filter(p => visOf(p) !== 'private'),
        lang: lang || 'ko'
      };
      const Zn = (RH.U && RH.U.ZONES && (RH.U.ZONES[zone] || RH.U.ZONES.dog)) || { x: 0, z: -8 };
      dog.pos = [Zn.x + hashOffset('x' + row.id, 8), Zn.z + hashOffset('z' + row.id, 8)];
      if (!dog.photo) {
        const placeholder = { dog: 'assets/dog-bori.jpg', cat: 'assets/pet-nabi.jpg', rabbit: 'assets/pet-bomi.jpg', hamster: 'assets/pet-dalkom.jpg', bird: 'assets/pet-nuri.jpg' };
        dog.photo = placeholder[sp] || 'assets/dog-bori.jpg';
      }
      return dog;
    },

    /* note row → the shape the guestbook / wall / rest corner draw */
    toNote: function (row) {
      return {
        id: row.id,
        remoteId: row.id,
        who: row.author_label || '',
        text: row.message || '',
        mine: !!(this.tokenHash && row.author_token === this.tokenHash),
        t: row.created_at ? Date.parse(row.created_at) : Date.now(),
        parentId: row.parent_id || null,
        surface: row.surface || 'guestbook',
        replies: []
      };
    }
  };

  Cloud.CloudError = CloudError;
  RH.Cloud = Cloud;

  /* a queued write is retried as soon as the browser is back online */
  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => { if (Cloud.configured) Cloud.flush().catch(() => {}); });
  }
})();
