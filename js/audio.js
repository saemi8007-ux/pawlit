/* ============================================================
   Pawlit — a quiet music box, synthesised on the device
   (Web Audio only: no files, no network, muted until asked)
   ============================================================ */
(function () {
  const RH = window.RH;

  const PENTA = [0, 2, 4, 7, 9];              // C major pentatonic
  const MELODY = [
    [0, 4], [2, 4], [4, 4], [2, 4], [0, 4], [-1, 4], [0, 4],
    [4, 4], [7, 4], [9, 4], [7, 4], [4, 4], [2, 4], [0, 4],
    [-1, 4], [2, 4], [4, 4], [7, 4], [9, 4], [7, 4], [4, 4],
    [0, 4], [2, 4], [0, 4], [-1, 4], [0, 8]
  ];

  function hz(step) {
    // step 0 = C5 (523.25), each step is one semitone
    return 523.25 * Math.pow(2, step / 12);
  }

  RH.AudioBox = function () {
    const self = this;
    this.enabled = false;
    this.ctx = null;
    this.master = null;
    this.timer = null;
    this.nextNote = 0;
    this.step = 0;
    this.nodes = [];

    function noiseBuffer(ctx) {
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.02 * w) / 1.02;      // brown-ish noise = soft wind
        d[i] = last * 3.2;
      }
      return buf;
    }

    this.start = function () {
      if (this.enabled) return true;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        if (!this.ctx) {
          const ctx = new AC();
          this.ctx = ctx;
          const master = ctx.createGain();
          master.gain.value = 0;
          master.connect(ctx.destination);
          this.master = master;

          // a soft echo so the notes hang in the air
          const delay = ctx.createDelay(1.0);
          delay.delayTime.value = 0.34;
          const fb = ctx.createGain();
          fb.gain.value = 0.28;
          const wet = ctx.createGain();
          wet.gain.value = 0.26;
          delay.connect(fb); fb.connect(delay);
          delay.connect(wet); wet.connect(master);

          // wind bed
          const src = ctx.createBufferSource();
          src.buffer = noiseBuffer(ctx);
          src.loop = true;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 520;
          bp.Q.value = 0.7;
          const windGain = ctx.createGain();
          windGain.gain.value = 0.05;
          src.connect(bp); bp.connect(windGain); windGain.connect(master);
          // slow breathing of the wind
          const lfo = ctx.createOscillator();
          lfo.frequency.value = 0.055;
          const lfoGain = ctx.createGain();
          lfoGain.gain.value = 0.028;
          lfo.connect(lfoGain); lfoGain.connect(windGain.gain);
          src.start(); lfo.start();
          this.nodes.push(src, lfo);

          this.delay = delay;
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.master.gain.cancelScheduledValues(this.ctx.currentTime);
        this.master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
        this.master.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 2.4);
        this.enabled = true;
        this.nextNote = this.ctx.currentTime + 0.25;
        this.step = 0;
        if (this.timer) clearInterval(this.timer);
        this.timer = setInterval(() => self.schedule(), 380);
        return true;
      } catch (e) {
        this.enabled = false;
        return false;
      }
    };

    this.stop = function () {
      this.enabled = false;
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      try {
        if (this.ctx && this.master) {
          this.master.gain.cancelScheduledValues(this.ctx.currentTime);
          this.master.gain.setValueAtTime(this.master.gain.value, this.ctx.currentTime);
          this.master.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.7);
        }
      } catch (e) {}
    };

    this.toggle = function () {
      if (this.enabled) { this.stop(); return false; }
      return this.start();
    };

    this.pluck = function (freq, at, dur, gain) {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, at);
      const o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(freq * 2.004, at);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(gain, at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      const g2 = ctx.createGain();
      g2.gain.value = 0.12;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(4200, at);
      o.connect(g);
      o2.connect(g2); g2.connect(g);
      g.connect(lp);
      lp.connect(this.master);
      if (this.delay) lp.connect(this.delay);
      o.start(at); o.stop(at + dur + 0.05);
      o2.start(at); o2.stop(at + dur + 0.05);
    };

    this.schedule = function () {
      if (!this.enabled || !this.ctx) return;
      const ahead = this.ctx.currentTime + 1.1;
      let guard = 0;
      while (this.nextNote < ahead && guard++ < 8) {
        const [deg, beats] = MELODY[this.step % MELODY.length];
        const octave = Math.floor(this.step / MELODY.length) % 2 === 0 ? 0 : 12;
        const semis = PENTA[((deg % 5) + 5) % 5] + Math.floor(deg / 5) * 12 + octave;
        const freq = hz(semis - (this.step % 2 ? 0 : 0));
        this.pluck(freq, this.nextNote, 1.9, 0.11);
        // a soft lower voice every other note
        if (this.step % 2 === 0) this.pluck(freq / 2, this.nextNote + 0.04, 2.6, 0.045);
        this.nextNote += (beats / 4) * 0.62;
        this.step++;
      }
    };

    this.dispose = function () {
      this.stop();
      try {
        (this.nodes || []).forEach(n => { try { n.stop(); } catch (e) {} });
        if (this.ctx) this.ctx.close();
      } catch (e) {}
      this.ctx = null;
    };
  };
})();
