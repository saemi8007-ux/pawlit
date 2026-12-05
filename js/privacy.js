/* ============================================================
   Pawlit (포우릿) — privacy helpers

   Everything the policy promises about how a photo or a line of text is
   handled happens here, in one place, so the page and the promise cannot
   drift apart:

     RH.Privacy.mask(text)          연락처·이메일·주민번호·계좌번호를 저장 전에 가린다
     RH.Privacy.prepareImage(file)  EXIF(GPS·기기정보)를 지우고 다시 그려 JPEG 로 만든다,
                                    원본 파일명은 쓰지 않고 무작위 이름을 돌려준다
     RH.Privacy.randomName(prefix)  추측할 수 없는 파일 이름

   No network calls, no storage: pure functions over what the guardian chose.
   ============================================================ */
window.RH = window.RH || {};

(function () {
  const Privacy = {};

  /* ---------- what we never keep in a photo ---------- */

  /* 12 MB is generous for a phone photo and small enough that the browser can
     always redraw it; anything else is turned away before we read a byte. */
  Privacy.MAX_BYTES = 12 * 1024 * 1024;
  Privacy.MAX_PX = 1400;          /* the longest edge we are willing to decode */
  Privacy.PHOTO_PX = 640;         /* what actually goes to Storage */
  Privacy.QUALITY = 0.86;

  Privacy.ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

  Privacy.randomName = function (prefix) {
    const p = String(prefix || 'paw').replace(/[^a-z0-9-]/gi, '').slice(0, 12) || 'paw';
    let hex = '';
    try {
      const buf = new Uint8Array(8);
      window.crypto.getRandomValues(buf);
      hex = Array.from(buf).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      hex = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    }
    return p + '-' + hex;
  };

  /* ---------- text: mask before it is ever stored ----------
     The shape stays readable (010-****-****), the person behind it does not.
     Returns { text, hits } where hits is the list of what was covered. */
  const PATTERNS = [
    /* 휴대전화 010-1234-5678 · 01012345678 · 010 1234 5678 */
    { kind: 'phone', re: /(?<!\d)(01[016789])[-\s.]?(\d{3,4})[-\s.]?(\d{4})(?!\d)/g,
      to: (m, a) => a + '-****-****' },
    /* 유선전화 02-123-4567 · 031-1234-5678 */
    { kind: 'phone', re: /(?<!\d)(0\d{1,2})[-\s.]?(\d{3,4})[-\s.]?(\d{4})(?!\d)/g,
      to: (m, a) => a + '-****-****' },
    /* 주민등록번호 900101-1234567 (뒤 일곱 자리) */
    { kind: 'rrn', re: /(?<!\d)(\d{6})[-\s]?([1-4]\d{6})(?!\d)/g,
      to: (m, a) => a + '-*******' },
    /* 이메일 */
    { kind: 'email', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g,
      to: () => '***@***' },
    /* 계좌·카드번호처럼 하이픈으로 이어진 긴 숫자 (2026-12-06 같은 날짜는 10자리 미만이라 남는다) */
    { kind: 'account', re: /(?<!\d)(\d{2,6})[-\s](\d{2,6})[-\s](\d{2,7})(?:[-\s](\d{2,7}))?(?!\d)/g,
      to: (m, a, b, c, d) => {
        const digits = (a + b + c + (d || '')).length;
        if (digits < 10) return m;
        const star = s => '*'.repeat(s.length);
        return [star(a), star(b), star(c)].concat(d ? [star(d)] : []).join('-');
      } }
  ];

  Privacy.mask = function (input) {
    let text = input == null ? '' : String(input);
    const hits = [];
    PATTERNS.forEach(p => {
      text = text.replace(p.re, function () {
        const out = p.to.apply(null, arguments);
        if (out !== arguments[0] && hits.indexOf(p.kind) < 0) hits.push(p.kind);
        return out;
      });
    });
    return { text: text, hits: hits, masked: hits.length > 0 };
  };

  /* the one line the sheet says after it quietly covered something */
  Privacy.maskNote = function (hits, lang) {
    const ko = lang !== 'en';
    const has = k => (hits || []).indexOf(k) >= 0;
    if (has('phone') || has('email')) return ko ? '연락처는 가렸어요' : 'We hid the contact details';
    return ko ? '개인정보로 보이는 숫자는 가렸어요' : 'We hid the personal numbers';
  };

  /* ---------- photos: redraw, and keep nothing of the original ---------- */

  function decode(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }

  /* prepareImage(file) → { dataUrl, name, width, height }
     or { error: 'type' | 'size' | 'read' }

     The returned data URL is drawn on a fresh canvas and encoded again, so no
     EXIF block — GPS, camera model, serial, timestamp — can survive. The
     original file name is never returned or stored. */
  Privacy.prepareImage = async function (file, opts) {
    const o = opts || {};
    if (!file) return { error: 'read' };
    const type = String(file.type || '').toLowerCase();
    const looksImage = !type || type.indexOf('image/') === 0;
    if (type && Privacy.ALLOWED.indexOf(type) < 0) {
      /* HEIC/HEIF often arrives with no MIME at all on iOS: let the decoder
         decide rather than refusing a photo the guardian can see */
      if (!looksImage) return { error: 'type' };
      if (!/heic|heif/.test(type)) return { error: 'type' };
    }
    if (file.size > Privacy.MAX_BYTES) return { error: 'size' };

    let img = null;
    try { img = await decode(file); } catch (e) { return { error: 'type' }; }
    const w0 = img.naturalWidth || img.width || 0;
    const h0 = img.naturalHeight || img.height || 0;
    if (!w0 || !h0) return { error: 'read' };
    if (Math.max(w0, h0) > Privacy.MAX_PX * 8) return { error: 'size' };

    const max = o.max || Privacy.PHOTO_PX;
    const s = Math.min(1, max / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * s));
    const h = Math.max(1, Math.round(h0 * s));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFDF8';                 /* a transparent PNG keeps its edges clean */
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    let dataUrl = '';
    try { dataUrl = canvas.toDataURL('image/jpeg', o.quality || Privacy.QUALITY); }
    catch (e) { return { error: 'read' }; }
    if (!dataUrl || dataUrl.indexOf('data:image/jpeg') !== 0) return { error: 'read' };
    return {
      dataUrl: dataUrl,
      name: Privacy.randomName(o.prefix || 'paw') + '.jpg',
      width: w,
      height: h
    };
  };

  /* a JPEG data URL that is already redrawn (the cloud adapter's own shrink):
     this only guarantees the random name half of the promise */
  Privacy.nameFor = function (prefix) { return Privacy.randomName(prefix) + '.jpg'; };

  RH.Privacy = Privacy;
})();
