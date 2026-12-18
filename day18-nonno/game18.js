/* Day 18 — "Drive with Nonno": Porto Corallo -> Cagliari
   Registers window.Day18Game and window.Day18Extra, both with .mount(container, opts) -> { destroy() } */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* constants                                                          */
  /* ------------------------------------------------------------------ */
  const W = 360, H = 560;
  const RL = 36, RR = 324;                 // road edges
  const LANES = [84, 180, 276];            // lane centres
  const CAR_W = 34, CAR_H = 56, CAR_Y = 430;
  const OUT = '#2a0f14';
  const ORB_R = 84, ISL_R = 46, ORB_HIT = 18;
  const FONT = '"Courier New", ui-monospace, monospace';

  const ZONES = [
    {
      id: 1, name: 'Porto Corallo Coastal Escape',
      tag: 'Slow, sunny and Nonno already needs directions.',
      warn: 'Next: crosswalks, red lights and a very relaxed driver.',
      dur: 35, base: 150, drift: 22, bpmBase: 78,
      wrong: [8, 11], hard: [12, 16], ask: [9, 13], traffic: [2.0, 3.2], honk: [11, 15], honkAim: 0.2,
      brakeChk: [60, 80], amb: [14, 20],
      win: 170, maxOcc: 1, cut: 0, truck: 0, laneV: [0.62, 0.5, 0.4],
      orbSpd: 0, redDur: 0, crossSpd: 0,
      plan: [{ at: 21, type: 'crosswalk', n: 2 }]
    },
    {
      id: 2, name: 'Crosswalk & Traffic Light Chaos',
      tag: 'Red lights are suggestions. Pedestrians are optional.',
      warn: 'Next: roundabouts. Nonno has opinions about all exits.',
      dur: 45, base: 165, drift: 38, bpmBase: 98,
      wrong: [6, 9], hard: [8, 12], ask: [10, 14], traffic: [1.5, 2.3], honk: [8, 11], honkAim: 0.3,
      brakeChk: [11, 16], amb: [9, 14],
      win: 150, maxOcc: 2, cut: 0.15, truck: 0.15, laneV: [0.62, 0.5, 0.4],
      orbSpd: 0, redDur: 4.4, crossSpd: 230,
      plan: [
        { at: 5, type: 'crosswalk', n: 3 },
        { at: 13, type: 'light' },
        { at: 22, type: 'crosswalk', n: 3 },
        { at: 30, type: 'light' },
        { at: 37, type: 'crosswalk', n: 4 }
      ]
    },
    {
      id: 3, name: 'Roundabout Nightmare',
      tag: 'Which exit? Nobody knows. Nonno least of all.',
      warn: 'Next: Cagliari rush hour. Hold on to something.',
      dur: 50, base: 180, drift: 55, bpmBase: 122,
      wrong: [5, 8], hard: [7, 10], ask: [8, 12], traffic: [1.2, 1.9], honk: [6, 9], honkAim: 0.45,
      brakeChk: [9, 13], amb: [7, 10],
      win: 130, maxOcc: 2, cut: 0.3, truck: 0.15, laneV: [0.65, 0.52, 0.4],
      orbSpd: 1.0, redDur: 3.8, crossSpd: 250,
      plan: [
        { at: 4, type: 'roundabout', orb: 2 },
        { at: 14, type: 'roundabout', orb: 2 },
        { at: 24, type: 'roundabout', orb: 3 },
        { at: 34, type: 'roundabout', orb: 3 },
        { at: 43, type: 'crosswalk', n: 4 }
      ]
    },
    {
      id: 4, name: 'Cagliari Rush Hour: Near Impossible!',
      tag: 'Honking, cutting, braking. Nonno: "Ma dove siamo arrivati?!"',
      warn: '',
      dur: 55, base: 205, drift: 85, bpmBase: 150,
      wrong: [3.5, 5.5], hard: [4.5, 7], ask: [6, 9], traffic: [0.75, 1.3], honk: [3.5, 5.5], honkAim: 0.6,
      brakeChk: [4, 7], amb: [2.2, 4],
      win: 110, maxOcc: 2, cut: 0.5, truck: 0.2, laneV: [0.68, 0.54, 0.42],
      orbSpd: 1.35, redDur: 3.4, crossSpd: 275,
      plan: [
        { at: 2, type: 'light' },
        { at: 8, type: 'roundabout', orb: 3 },
        { at: 17, type: 'crosswalk', n: 5 },
        { at: 23, type: 'roundabout', orb: 3 },
        { at: 31, type: 'light' },
        { at: 37, type: 'crosswalk', n: 5 },
        { at: 43, type: 'roundabout', orb: 3 },
        { at: 50, type: 'light' }
      ]
    }
  ];

  const SAY = {
    nonno: {
      ask: ['Dove devo andare adesso?!', 'Ma da che parte si va?', 'Quale strada era, ragazzi?'],
      wrong: ['Vado dritto o giro qui?', 'Giro qui, secondo me!', 'Ah, era di qua?'],
      brake: ['Ops, freno!', 'Mi sono distratto... freno!', 'Ho visto una cosa, freno!'],
      honk: ['Che suonano a fare?', 'Sto andando piano, calma!', 'Ma che fretta hanno?'],
      red: ['Rosso? Era giallo!', 'Il semaforo? Quale semaforo?', 'Passo, tanto vedono loro!'],
      ped: ['I pedoni vedranno loro!', 'Che bella passeggiata, eh!'],
      round: ['Quale uscita era?!', 'Giro ancora un po\'...', 'Prima uscita... no, la terza!'],
      start: ['Tranquilli, sono tranquillo!', 'Si parte! Dove andiamo?'],
      scrape: ['Il muro si è spostato!', 'Una carezza, niente!'],
      near: ['Sto andando piano, calma!', 'Ma che fretta hanno?'],
      win: ['Ma dove siamo arrivati?!'],
      z4: ['Ma dove siamo arrivati?!', 'Quanta gente a Cagliari!']
    },
    alberto: {
      ask: ['Straight! Just go STRAIGHT!', 'Cagliari is THAT way!'],
      wrong: ['Not that way! The OTHER way!', 'Nonno, the road is right there!'],
      brake: ['Why did we stop?!', 'Gas! Gas! Anything!'],
      honk: ['Nonno, they are honking at us!', 'Just let them pass!'],
      red: ['Nonno, RED LIGHT!', 'Stop! STOP! It is red!'],
      ped: ['PEOPLE! Brake!', 'Pedestrians, Nonno!'],
      round: ['Take the second exit!', 'Left! The OTHER left!'],
      scrape: ['The wall, Nonno, the wall!'],
      near: ['Close one!', 'Did we just touch that?!'],
      crash: ['I told you to turn left...'],
      win: ['We made it. I think I aged ten years.']
    },
    alicja: {
      ask: ['Why is he smiling?!', 'We are going to be late...'],
      wrong: ['O mój Boże!', 'Dziadek, nie tędy!'],
      brake: ['AAAAAA!', 'Dziadku, hamuj! Not THIS hard!'],
      honk: ['Jezus Maria!', 'Everyone is so angry!'],
      red: ['That was RED!', 'Nonno!!!'],
      ped: ['Dziadek, uwaga!', 'Ludzie!'],
      round: ['We have been here before!', 'Round and round...'],
      scrape: ['I am too young for this!'],
      near: ['I am closing my eyes!', 'AAAAAA!'],
      crash: ['Why is he STILL smiling?!'],
      win: ['I survived! Pizza. Now.']
    }
  };

  const CRASH_QUOTES = {
    car: 'Ma chi ha messo quella macchina lì?!',
    honker: 'Sto andando piano, calma! Perché mi suonano?!',
    cross: 'Ma il semaforo era giallo!',
    ped: 'Ma io avevo la precedenza!',
    orb: 'Ma io stavo girando... piano!',
    island: 'Ma l\'aiuola l\'hanno messa ieri!'
  };

  const CAR_COLORS = ['#d62839', '#558b5c', '#3a7bd5', '#f2b0bd', '#f4efe6', '#4a4f5c', '#f09a2a', '#8a1b2a'];

  /* ------------------------------------------------------------------ */
  /* tiny helpers                                                       */
  /* ------------------------------------------------------------------ */
  const rand = (a, b) => a + Math.random() * (b - a);
  const rr = r => rand(r[0], r[1]);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  };
  const hsh = (n, k) => {
    const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  const TEMPLATE = `
  <div class="d18-game">
    <div class="d18-cabin">
      <div class="d18-seat" data-who="nonno"><div class="d18-face">😎</div><div class="d18-name">Nonno Antonio<small>driver (chill)</small></div><div class="d18-cap"></div></div>
      <div class="d18-seat" data-who="alberto"><div class="d18-face">🧐</div><div class="d18-name">Alberto<small>navigator</small></div><div class="d18-cap"></div></div>
      <div class="d18-seat" data-who="alicja"><div class="d18-face">🙂</div><div class="d18-name">Alicja<small>passenger</small></div><div class="d18-cap"></div></div>
    </div>
    <div class="d18-hud">
      <div class="d18-zone"><span class="d18-zone-name">Ready?</span><div class="d18-bar"><i></i></div></div>
      <div class="d18-bpm calm"><span class="d18-heart">♥</span><b>75</b><small>BPM</small></div>
      <button type="button" class="d18-icon" data-act="mute" aria-label="Mute or unmute sound effects">🔊</button>
      <button type="button" class="d18-icon" data-act="pause" aria-label="Pause">⏸</button>
    </div>
    <div class="d18-stage">
      <canvas width="360" height="560" aria-label="Drive with Nonno game"></canvas>
      <div class="d18-banner"><h4></h4><p class="sub"></p><p class="warn"></p></div>
      <div class="d18-overlay"></div>
    </div>
    <div class="d18-pad">
      <button type="button" class="d18-key" data-k="left" aria-label="Steer left"><span>◀</span>LEFT</button>
      <button type="button" class="d18-key" data-k="right" aria-label="Steer right"><span>▶</span>RIGHT</button>
      <button type="button" class="d18-key brake" data-k="brake" aria-label="Emergency brake"><span>✋</span>BRAKE</button>
      <button type="button" class="d18-key gas" data-k="gas" aria-label="Gas, push Nonno"><span>⚡</span>GAS</button>
    </div>
    <p class="d18-hint"><span class="d18-kbd">Keys: ← → or A D steer, ↑ or W gas, ↓ or S or Space brake. </span>Nonno drifts, you correct him.</p>
  </div>`;

  /* ------------------------------------------------------------------ */
  /* mount                                                              */
  /* ------------------------------------------------------------------ */
  function mount(container, opts) {
    opts = opts || {};
    const scale = opts.zoneScale || 1;
    const Zs = ZONES.map(z => Object.assign({}, z, { dur: z.dur * scale }));

    container.innerHTML = TEMPLATE;
    const root = container.querySelector('.d18-game');
    const cv = root.querySelector('canvas');
    const ctx = cv.getContext('2d');
    if (ctx) ctx.imageSmoothingEnabled = false;
    const stage = root.querySelector('.d18-stage');
    const overlay = root.querySelector('.d18-overlay');
    const banner = root.querySelector('.d18-banner');
    const bnH = banner.querySelector('h4');
    const bnSub = banner.querySelector('.sub');
    const bnWarn = banner.querySelector('.warn');
    const zoneNameEl = root.querySelector('.d18-zone-name');
    const barFill = root.querySelector('.d18-bar i');
    const bpmBox = root.querySelector('.d18-bpm');
    const bpmNum = bpmBox.querySelector('b');
    const heartEl = bpmBox.querySelector('.d18-heart');
    const muteBtn = root.querySelector('[data-act="mute"]');
    const pauseBtn = root.querySelector('[data-act="pause"]');

    const seats = {};
    root.querySelectorAll('.d18-seat').forEach(el => {
      seats[el.getAttribute('data-who')] = { box: el, face: el.querySelector('.d18-face'), cap: el.querySelector('.d18-cap') };
    });

    let destroyed = false;
    let raf = 0;
    let last = 0;
    const cleanups = [];
    const on = (t, ev, fn, o) => {
      t.addEventListener(ev, fn, o);
      cleanups.push(() => t.removeEventListener(ev, fn, o));
    };

    /* ---------------- audio ---------------- */
    let actx = null, muted = false, noiseBuf = null;
    function audio() {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) { try { actx = new AC(); } catch (e) { actx = null; } }
      }
      if (actx && actx.state === 'suspended') { try { actx.resume(); } catch (e) { /* ignore */ } }
      return actx;
    }
    function tone(f, d, type, v, slide, delay) {
      if (muted || !actx) return;
      try {
        const t = actx.currentTime + (delay || 0);
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'square';
        o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.linearRampToValueAtTime(Math.max(20, f + slide), t + d);
        g.gain.setValueAtTime(v || 0.05, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + d + 0.03);
      } catch (e) { /* ignore */ }
    }
    function noise(d, v, f0, f1, delay) {
      if (muted || !actx) return;
      try {
        if (!noiseBuf) {
          noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
          const a = noiseBuf.getChannelData(0);
          for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
        }
        const t = actx.currentTime + (delay || 0);
        const s = actx.createBufferSource();
        s.buffer = noiseBuf; s.loop = true;
        const fl = actx.createBiquadFilter();
        fl.type = 'bandpass'; fl.Q.value = 1.1;
        fl.frequency.setValueAtTime(f0, t);
        fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d);
        const g = actx.createGain();
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        s.connect(fl); fl.connect(g); g.connect(actx.destination);
        s.start(t); s.stop(t + d + 0.03);
      } catch (e) { /* ignore */ }
    }
    const sfx = {
      honk() { tone(392, 0.28, 'square', 0.045); tone(466, 0.28, 'square', 0.045); },
      honk2() { tone(330, 0.2, 'square', 0.045); tone(415, 0.2, 'square', 0.045); tone(330, 0.2, 'square', 0.045, 0, 0.26); tone(415, 0.2, 'square', 0.045, 0, 0.26); },
      brake() { noise(0.55, 0.12, 4200, 1300); },
      scrape() { noise(0.25, 0.12, 2600, 700); },
      beep() { tone(880, 0.08, 'square', 0.035); },
      pling() { tone(1200, 0.09, 'triangle', 0.05); },
      chime() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.06, 0, i * 0.09)); },
      crash() { noise(0.75, 0.3, 1500, 80); tone(110, 0.6, 'sawtooth', 0.12, -80); tone(60, 0.8, 'sine', 0.18, -30); },
      win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.26, 'triangle', 0.06, 0, i * 0.11)); }
    };

    /* ---------------- state ---------------- */
    const K = { left: false, right: false, gas: false, brake: false };
    const G = {
      state: 'menu', prev: 'play',
      zi: 0, zoneT: 0, dist: 0, time: 0, S: 0, x: LANES[1], vx: 0, vxv: 0, wob: 0, ph: Math.random() * 6,
      bpm: 75, peak: 75, zoneStartBpm: 75,
      cars: [], cross: [], peds: [], orbs: [], bands: [], parts: [], pops: [],
      T: {}, E: { wrongPre: 0, wrongT: 0, wrongDir: 1, hardT: 0, askT: 0 },
      planIdx: 0, lastBandEnd: 0, bannerT: 0, bannerKind: '', crashT: 0, crash: null, shake: 0,
      stats: { honks: 0, near: 0, scrapes: 0, crashes: 0, time: 0 },
      arriveWy: 0, winT: 0, bubble: null, scrapeCd: 0, ringFlipT: 0, ringDir: 1, confT: 0, lastHud: 0
    };
    const capT = { nonno: 0, alberto: 0, alicja: 0 };
    const cdT = { nonno: 0, alberto: 0, alicja: 0 };
    let hudCache = { zone: '', bpm: -1, cls: '', tierA: -1, bar: -1 };

    const ZN = () => Zs[G.zi];
    const sy = wy => CAR_Y - (wy - G.dist);

    /* ---------------- speech ---------------- */
    function say(who, cat, force) {
      const lines = SAY[who] && SAY[who][cat];
      if (!lines) return;
      if (cdT[who] > 0 && !force) return;
      const text = pick(lines);
      cdT[who] = 2.4;
      capT[who] = 2.6;
      const s = seats[who];
      s.cap.textContent = text;
      s.cap.classList.add('on');
      if (who === 'nonno') G.bubble = { text, t: 2.6 };
    }
    function chorus(cat, nonnoToo) {
      if (nonnoToo !== false) say('nonno', cat);
      if (Math.random() < 0.75) say('alberto', cat);
      if (Math.random() < 0.6) say('alicja', cat);
    }

    /* ---------------- fx helpers ---------------- */
    function pop(x, y, text, color, size) {
      G.pops.push({ x, y, text, color: color || '#fff', size: size || 16, t: 0.9, max: 0.9 });
    }
    function burst(x, y, n, cols) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2), sp = rand(60, 260);
        G.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: rand(0.5, 1.1), max: 1.1, type: Math.random() < 0.6 ? 'star' : 'spark', color: pick(cols), size: rand(3, 6), g: 0 });
      }
    }
    function addBpm(n) {
      G.bpm = clamp(G.bpm + n, 40, 215);
      if (G.bpm > G.peak) G.peak = G.bpm;
    }

    /* ---------------- world management ---------------- */
    function clearWorld() {
      G.cars = []; G.cross = []; G.peds = []; G.orbs = []; G.bands = []; G.parts = []; G.pops = [];
      G.bubble = null;
    }
    function resetTimers(Z) {
      G.T = {
        spawn: 1.0, wrong: rr(Z.wrong), hard: rr(Z.hard), ask: rr(Z.ask),
        honk: rr(Z.honk), brk: rr(Z.brakeChk), amb: rr(Z.amb)
      };
      G.E = { wrongPre: 0, wrongT: 0, wrongDir: 1, hardT: 0, askT: 0 };
      G.planIdx = 0;
      G.lastBandEnd = G.dist;
    }
    function laneSpeed(Z, ln) { return Z.base * Z.laneV[clamp(ln, 0, 2)]; }

    function resetRun() {
      G.stats = { honks: 0, near: 0, scrapes: 0, crashes: 0, time: 0 };
      G.peak = 75; G.bpm = 75; G.zoneStartBpm = 75; G.dist = 0;
      startZone(0, 'intro');
    }
    function startZone(i, kind) {
      const Z = Zs[i];
      clearWorld();
      G.zi = i; G.zoneT = 0;
      G.S = Z.base * 0.7; G.x = LANES[1]; G.vx = 0; G.vxv = 0;
      if (kind === 'retry') G.bpm = G.zoneStartBpm;
      else { G.bpm = Math.max(G.bpm, Z.bpmBase * 0.9); G.zoneStartBpm = G.bpm; }
      if (G.bpm > G.peak) G.peak = G.bpm;
      resetTimers(Z);
      beginBanner(kind);
    }
    function advanceZone() {
      G.zi += 1;
      const Z = ZN();
      G.zoneT = 0;
      G.bpm = Math.max(G.bpm, Z.bpmBase * 0.9);
      G.zoneStartBpm = G.bpm;
      resetTimers(Z);
      beginBanner('next');
    }

    function beginBanner(kind) {
      const Z = ZN();
      G.state = 'banner';
      G.bannerKind = kind;
      G.bannerT = kind === 'retry' ? 1.8 : 3.4;
      hideOverlay();
      if (kind === 'next') {
        const prev = Zs[G.zi - 1];
        bnH.textContent = 'ZONE ' + prev.id + ' CLEARED!';
        bnSub.textContent = 'Next: Zone ' + Z.id + ' / 4: ' + Z.name;
        bnWarn.textContent = prev.warn;
        sfx.chime();
      } else {
        bnH.textContent = (kind === 'retry' ? 'RETRY: ' : '') + 'ZONE ' + Z.id + ' / 4';
        bnSub.textContent = Z.name;
        bnWarn.textContent = Z.tag;
        if (kind === 'intro') { sfx.beep(); say('nonno', 'start', true); }
      }
      banner.classList.add('on');
    }

    /* ---------------- spawning ---------------- */
    function bandNear(wy, before, after) {
      for (const b of G.bands) if (wy > b.y0 - before && wy < b.y1 + after) return true;
      return false;
    }

    function spawnTraffic(Z) {
      const wy = G.dist + CAR_Y + 130 + rand(0, 25);
      if (bandNear(wy, 110, 50)) return false;
      const truck = Math.random() < Z.truck;
      const w = truck ? 40 : CAR_W, h = truck ? 88 : CAR_H;
      for (const ln of shuffle([0, 1, 2])) {
        let ok = true;
        const occ = new Set([ln]);
        for (const c of G.cars) {
          if (c.honker || c.fading) continue;
          const d = Math.abs(c.wy - wy);
          if (c.lane === ln && d < (c.h + h) / 2 + 36) { ok = false; break; }
          if (d < Z.win) occ.add(c.lane);
        }
        if (!ok || occ.size > Z.maxOcc) continue;
        G.cars.push({
          wy, x: LANES[ln], w, h, lane: ln, v: laneSpeed(Z, ln) * (truck ? 0.9 : 1),
          color: truck ? '#f4efe6' : pick(CAR_COLORS), truck, brakeT: 0,
          cut: Math.random() < Z.cut ? { st: 0, t: 0, to: ln } : null,
          near: false, fade: 1, fading: false, honker: false, blink: 0
        });
        return true;
      }
      return false;
    }

    function laneClear(ln, wy, win, self) {
      for (const c of G.cars) {
        if (c === self || c.honker || c.fading) continue;
        if ((c.lane === ln || c.lane === -1) && Math.abs(c.wy - wy) < win) return false;
      }
      return true;
    }

    function nearestLane(x) {
      let b = 0;
      for (let i = 1; i < 3; i++) if (Math.abs(LANES[i] - x) < Math.abs(LANES[b] - x)) b = i;
      return b;
    }

    function spawnHonker(Z) {
      if (G.bands.some(b => b.y1 > G.dist - 100 && b.y0 < G.dist + 560)) return false;
      const cand = shuffle([0, 1, 2]);
      if (Math.random() < Z.honkAim) cand.unshift(nearestLane(G.x));
      for (const ln of cand) {
        let clear = true;
        for (const c of G.cars) {
          if (c.honker) continue;
          if ((c.lane === ln || c.lane === -1) && c.wy > G.dist - 150 && c.wy < G.dist + 560) { clear = false; break; }
        }
        if (!clear) continue;
        G.cars.push({
          wy: G.dist - (H - CAR_Y) - 95, x: LANES[ln], w: CAR_W, h: CAR_H, lane: ln, v: Z.base + 140,
          color: pick(CAR_COLORS), truck: false, brakeT: 0, cut: null, near: false, fade: 1, fading: false,
          honker: true, honked: false, blink: 0
        });
        return true;
      }
      return false;
    }

    function spawnBand(item, Z) {
      const type = item.type;
      const len = type === 'crosswalk' ? 64 : type === 'light' ? 84 : 300;
      const y0 = Math.max(G.dist + 720, G.lastBandEnd + 320);
      const b = { type, y0, y1: y0 + len, len, mid: y0 + len / 2, t: 0, vis: false, redDur: Z.redDur, crossT: 0, side: Math.random() < 0.5 ? 1 : -1, started: false, said: false };
      G.lastBandEnd = b.y1;
      G.bands.push(b);
      if (type === 'crosswalk') {
        const n = item.n || 3;
        let delay = rand(0, 0.6);
        for (let i = 0; i < n; i++) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          G.peds.push({
            b, dir, x: dir > 0 ? RL - 12 : RR + 12, wy: y0 + len / 2 + rand(-16, 16),
            sp: rand(52, 72), delay, walking: false, done: false, hop: 0,
            col: pick(['#d62839', '#3a7bd5', '#f2b0bd', '#558b5c', '#f09a2a']), bag: Math.random() < 0.4
          });
          delay += rand(0.6, 1.5);
        }
      } else if (type === 'roundabout') {
        const n = item.orb || 2;
        const a0 = rand(0, Math.PI * 2);
        const dir = Math.random() < 0.5 ? 1 : -1;
        for (let i = 0; i < n; i++) {
          G.orbs.push({ b, ang: a0 + i * (Math.PI * 2 / n), sp: Z.orbSpd * dir, dir, color: pick(CAR_COLORS) });
        }
      }
    }

    /* ---------------- crash ---------------- */
    function doCrash(reason, ped) {
      if (G.state !== 'play' && G.state !== 'banner') return;
      G.state = 'crash';
      G.crashT = 0;
      G.crash = { reason, x: G.x };
      G.stats.crashes += 1;
      G.shake = 0.8;
      banner.classList.remove('on');
      if (ped) ped.hop = 1;
      burst(G.x, CAR_Y - 20, 34, ['#f6d98e', '#ffffff', '#d62839', '#f2b0bd']);
      sfx.crash();
      say('alberto', 'crash', true);
      say('alicja', 'crash', true);
      say('nonno', 'near', true);
      G.bpm = Math.max(G.bpm, G.peak);
      addBpm(14);
    }

    /* ---------------- overlays ---------------- */
    function showOverlay(html) { overlay.innerHTML = html; overlay.classList.add('on'); }
    function hideOverlay() { overlay.classList.remove('on'); overlay.innerHTML = ''; }

    function menuHtml() {
      return `<div class="d18-card">
        <h3>Drive with Nonno</h3>
        <p><b>Porto Corallo → Cagliari</b></p>
        <p>Nonno drives. Slowly. Mostly in the wrong direction. You are the navigator: steer him back on track, push the gas, slam the brake and survive 4 zones.</p>
        <p class="d18-keys">Watch your heart rate: Alberto and Alicja are not going to stay calm.</p>
        <div class="d18-actions"><button type="button" class="d18-btn" data-do="start">Start the ride</button></div>
      </div>`;
    }
    function pauseHtml() {
      return `<div class="d18-card"><h3>Paused</h3><p>Nonno is parked. Calmly, as always.</p>
        <div class="d18-actions"><button type="button" class="d18-btn" data-do="resume">Resume</button></div></div>`;
    }
    function crashHtml() {
      const Z = ZN();
      const q = CRASH_QUOTES[G.crash ? G.crash.reason : 'car'] || CRASH_QUOTES.car;
      return `<div class="d18-card">
        <div class="d18-comic">CRASH!</div>
        <p class="d18-quote">“${q}”<small>Nonno, perfectly calm</small></p>
        <p>Alberto: 😱 &nbsp; Alicja: 😵 &nbsp; Nonno: 😎</p>
        <div class="d18-stats">
          <div class="d18-stat"><b>${Math.round(G.peak)}</b>peak BPM</div>
          <div class="d18-stat"><b>${Z.id} / 4</b>zone reached</div>
        </div>
        <div class="d18-actions">
          <button type="button" class="d18-btn" data-do="retry">Retry Zone ${Z.id}</button>
          <button type="button" class="d18-btn alt" data-do="restart">Restart run</button>
        </div>
      </div>`;
    }
    function ratingFor(peak) {
      if (peak < 140) return 'Seasoned Passenger';
      if (peak < 165) return 'Cardiac Survivor';
      if (peak < 190) return 'Adrenaline Legend';
      return 'Immortal Co-Pilot';
    }
    function certHtml() {
      const s = G.stats;
      const mins = Math.floor(s.time / 60), secs = Math.round(s.time % 60);
      return `<div class="d18-card"><div class="d18-cert">
        <div class="d18-seal">★</div>
        <h3>SURVIVAL CERTIFICATE</h3>
        <div class="sub">Issued on the SS125, 18 December. Valid on all roads except the ones Nonno chooses.</div>
        <p>This certifies that <b>Alicja &amp; Alberto</b> survived the entire route:</p>
        <div class="d18-route">Porto Corallo → Cagliari</div>
        <div class="d18-rating">“${ratingFor(G.peak)}”</div>
        <div class="d18-stats">
          <div class="d18-stat"><b>${Math.round(G.bpm)}</b>final BPM</div>
          <div class="d18-stat"><b>${Math.round(G.peak)}</b>peak BPM</div>
          <div class="d18-stat"><b>${s.honks}</b>honks endured</div>
          <div class="d18-stat"><b>${s.near}</b>near misses</div>
          <div class="d18-stat"><b>${s.scrapes}</b>wall kisses</div>
          <div class="d18-stat"><b>${mins}:${String(secs).padStart(2, '0')}</b>ride time</div>
        </div>
        <p class="d18-quote">“Ma dove siamo arrivati?!”<small>Nonno Antonio, official driver</small></p>
        <div class="d18-note">Alicja, you screamed in two languages, laughed through the worst of it and never once asked to get out. That is what I call love. Next time I'll choose the driver. Kocham Cię.</div>
        <div class="d18-actions"><button type="button" class="d18-btn" data-do="restart">Play again</button></div>
      </div></div>`;
    }

    /* ---------------- input ---------------- */
    function pressKey(k, v) {
      if (K[k] === v) return;
      K[k] = v;
      const el = root.querySelector('.d18-key[data-k="' + k + '"]');
      if (el) el.classList.toggle('down', v);
    }
    root.querySelectorAll('.d18-key').forEach(btn => {
      const k = btn.getAttribute('data-k');
      const down = e => { e.preventDefault(); audio(); try { btn.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } pressKey(k, true); };
      const up = e => { e.preventDefault(); pressKey(k, false); };
      on(btn, 'pointerdown', down);
      on(btn, 'pointerup', up);
      on(btn, 'pointercancel', up);
      on(btn, 'lostpointercapture', up);
      on(btn, 'contextmenu', e => e.preventDefault());
    });

    const KEYMAP = {
      ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
      ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', Space: 'brake'
    };
    on(window, 'keydown', e => {
      const k = KEYMAP[e.code];
      if (!k) return;
      if (G.state === 'play' || G.state === 'banner' || G.state === 'arrive') e.preventDefault();
      pressKey(k, true);
    });
    on(window, 'keyup', e => {
      const k = KEYMAP[e.code];
      if (k) pressKey(k, false);
    });
    on(window, 'blur', () => { for (const k in K) pressKey(k, false); });

    function pauseGame() {
      if (G.state === 'play' || G.state === 'banner') {
        G.prev = G.state;
        G.state = 'paused';
        for (const k in K) pressKey(k, false);
        showOverlay(pauseHtml());
        pauseBtn.textContent = '▶';
      }
    }
    function resumeGame() {
      if (G.state === 'paused') {
        G.state = G.prev;
        hideOverlay();
        pauseBtn.textContent = '⏸';
      }
    }
    on(document, 'visibilitychange', () => { if (document.hidden) pauseGame(); });

    on(root, 'click', e => {
      const act = e.target.closest('[data-act]');
      if (act) {
        const a = act.getAttribute('data-act');
        audio();
        if (a === 'mute') { muted = !muted; muteBtn.textContent = muted ? '🔇' : '🔊'; }
        if (a === 'pause') { if (G.state === 'paused') resumeGame(); else pauseGame(); }
        return;
      }
      const d = e.target.closest('[data-do]');
      if (!d) return;
      const a = d.getAttribute('data-do');
      audio();
      if (a === 'start' || a === 'restart') { hideOverlay(); pauseBtn.textContent = '⏸'; resetRun(); }
      else if (a === 'retry') { hideOverlay(); startZone(G.zi, 'retry'); }
      else if (a === 'resume') resumeGame();
    });

    /* ---------------- update ---------------- */
    function roundInfo() {
      let approach = false, inside = false;
      for (const b of G.bands) {
        if (b.type !== 'roundabout') continue;
        const s = sy(b.mid);
        if (s > CAR_Y - 260 && s < CAR_Y + 170) approach = true;
        if (Math.abs(s - CAR_Y) < 170) inside = true;
      }
      return { approach, inside };
    }

    function rectHit(px, py, phw, phh, cx, cy, chw, chh) {
      return Math.abs(px - cx) < phw + chw && Math.abs(py - cy) < phh + chh;
    }
    function circleRect(cx, cy, r, px, py, hw, hh) {
      const nx = clamp(cx, px - hw, px + hw), ny = clamp(cy, py - hh, py + hh);
      const dx = cx - nx, dy = cy - ny;
      return dx * dx + dy * dy < r * r;
    }

    function update(dt) {
      G.time += dt;
      for (const k in capT) {
        if (capT[k] > 0) { capT[k] -= dt; if (capT[k] <= 0) seats[k].cap.classList.remove('on'); }
        if (cdT[k] > 0) cdT[k] -= dt;
      }
      if (G.bubble) { G.bubble.t -= dt; if (G.bubble.t <= 0) G.bubble = null; }
      if (G.shake > 0) G.shake -= dt;
      if (G.scrapeCd > 0) G.scrapeCd -= dt;

      for (let i = G.parts.length - 1; i >= 0; i--) {
        const p = G.parts[i];
        p.t -= dt;
        if (p.t <= 0) { G.parts.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.type === 'conf') p.vy += 40 * dt; else { p.vx *= 0.96; p.vy *= 0.96; }
      }
      for (let i = G.pops.length - 1; i >= 0; i--) {
        const p = G.pops[i];
        p.t -= dt; p.y -= 26 * dt;
        if (p.t <= 0) G.pops.splice(i, 1);
      }

      const st = G.state;
      if (st === 'menu') { G.dist += 55 * dt; return; }
      if (st !== 'play' && st !== 'banner' && st !== 'crash' && st !== 'arrive' && st !== 'win') return;

      const Z = ZN();
      const playing = st === 'play';
      const live = playing || st === 'banner';

      /* banner countdown */
      if (st === 'banner') {
        G.bannerT -= dt;
        if (G.bannerT <= 0) { G.state = 'play'; banner.classList.remove('on'); }
      }

      /* ---- grandpa AI events (play only) ---- */
      const T = G.T, E = G.E;
      if (playing) {
        G.zoneT += dt;
        G.stats.time += dt;

        T.wrong -= dt;
        if (T.wrong <= 0 && E.wrongPre <= 0 && E.wrongT <= 0) {
          T.wrong = rr(Z.wrong);
          E.wrongPre = 0.55;
          E.wrongDir = G.x > 180 ? -1 : 1;
          if (Math.random() < 0.35) E.wrongDir = -E.wrongDir;
          chorus('wrong');
        }
        if (E.wrongPre > 0) {
          E.wrongPre -= dt;
          if (E.wrongPre <= 0) { E.wrongT = rand(1.1, 1.6); sfx.beep(); addBpm(4); }
        }
        T.hard -= dt;
        if (T.hard <= 0) {
          T.hard = rr(Z.hard);
          E.hardT = 0.9;
          sfx.brake();
          addBpm(6);
          pop(G.x, CAR_Y + 44, 'SKRRRT!', '#f6d98e', 14);
          chorus('brake');
        }
        T.ask -= dt;
        if (T.ask <= 0) {
          T.ask = rr(Z.ask);
          E.askT = 2.0;
          addBpm(3);
          chorus('ask');
        }
        T.amb -= dt;
        if (T.amb <= 0) {
          T.amb = rr(Z.amb);
          sfx.honk2();
          G.stats.honks += 1;
          addBpm(3);
          pop(rand(70, 290), rand(90, 230), 'PRRRP!', '#ffd24a', 17);
          say('nonno', 'honk');
          if (Math.random() < 0.5) say('alicja', 'honk');
        }
        T.honk -= dt;
        if (T.honk <= 0) {
          if (spawnHonker(Z)) T.honk = rr(Z.honk); else T.honk = 0.8;
        }
        T.brk -= dt;
        if (T.brk <= 0) {
          T.brk = rr(Z.brakeChk);
          const cand = G.cars.filter(c => !c.honker && !c.fading && c.brakeT <= 0 && sy(c.wy) > 70 && sy(c.wy) < 330);
          if (cand.length) { pick(cand).brakeT = 1.2; sfx.beep(); }
        }
        T.spawn -= dt;
        if (T.spawn <= 0) {
          T.spawn = spawnTraffic(Z) ? rr(Z.traffic) : 0.2;
        }
        while (G.planIdx < Z.plan.length && G.zoneT >= Z.plan[G.planIdx].at) {
          spawnBand(Z.plan[G.planIdx], Z);
          G.planIdx += 1;
        }
        if (G.zoneT >= Z.dur) endZone();
      }

      /* ---- steering ---- */
      const ri = roundInfo();
      let drift = 0;
      if (live) {
        G.wob += dt;
        const amp = playing ? Z.drift : Z.drift * 0.25;
        drift = amp * 0.8 * Math.sin(G.wob * 0.8 + G.ph) + amp * 0.5 * Math.sin(G.wob * 1.9);
        if (E.wrongT > 0) { E.wrongT -= dt; drift += E.wrongDir * (110 + Z.drift * 0.5); }
        if (playing && ri.inside && Z.orbSpd > 0) {
          G.ringFlipT -= dt;
          if (G.ringFlipT <= 0) {
            G.ringFlipT = rand(0.6, 1.0);
            G.ringDir = -G.ringDir;
            if (Math.random() < 0.5) chorus('round');
          }
          drift += G.ringDir * (35 + Z.drift * 0.5);
        }
      }
      const steer = (K.right ? 1 : 0) - (K.left ? 1 : 0);
      G.vx = (st === 'crash' || st === 'win') ? 0 : steer * 210 + drift;
      G.vxv += (G.vx - G.vxv) * Math.min(1, dt * 10);
      G.x += G.vx * dt;
      const minX = RL + CAR_W / 2 + 3, maxX = RR - CAR_W / 2 - 3;
      if (G.x < minX || G.x > maxX) {
        const pushing = (G.x < minX && G.vx < 0) || (G.x > maxX && G.vx > 0);
        G.x = clamp(G.x, minX, maxX);
        if (live && pushing && G.scrapeCd <= 0) {
          G.scrapeCd = 0.7;
          G.S *= 0.8;
          G.stats.scrapes += 1;
          G.shake = Math.max(G.shake, 0.18);
          addBpm(7);
          sfx.scrape();
          burst(G.x < 180 ? RL + 4 : RR - 4, CAR_Y, 8, ['#f6d98e', '#ffffff']);
          pop(G.x, CAR_Y - 40, 'SCRAPE!', '#f6d98e', 14);
          chorus('scrape');
        }
      }

      /* ---- speed ---- */
      let tgt = Z.base;
      if (ri.approach && Z.orbSpd > 0) tgt *= 0.6;
      if (E.askT > 0) { E.askT -= dt; tgt = Z.base * 0.3; }
      if (E.hardT > 0) { E.hardT -= dt; tgt = Z.base * 0.08; }
      if (K.gas) tgt += E.hardT > 0 ? 40 : 85;
      if (K.brake) tgt = Math.min(tgt, 22);
      if (st === 'arrive') tgt = 130;
      if (st === 'crash') tgt = 0;
      if (st === 'win') tgt = 0;
      const rate = tgt < G.S ? 5 : 2.2;
      G.S += (tgt - G.S) * Math.min(1, dt * rate);
      G.dist += G.S * dt;

      /* ---- entities ---- */
      updateBands(dt, Z, live);
      updateCars(dt, Z, live);

      /* ---- collisions ---- */
      if (live) collisions();

      /* ---- BPM ---- */
      if (st === 'play' || st === 'banner') {
        let chaos = 0;
        for (const c of G.cars) if (!c.fading && Math.abs(sy(c.wy) - CAR_Y) < 170) chaos += 1;
        const target = Z.bpmBase + (Z.id >= 2 ? chaos * 3 : 0);
        G.bpm += (target - G.bpm) * Math.min(1, dt * 0.35);
        if (K.brake && G.S > 30) addBpm(0);
      }
      if (G.bpm > G.peak) G.peak = G.bpm;

      /* ---- arrival / win ---- */
      if (st === 'arrive' && G.dist >= G.arriveWy) {
        G.state = 'win';
        G.winT = 0;
        G.confT = 3.2;
        sfx.win();
        say('nonno', 'win', true);
        say('alberto', 'win', true);
        say('alicja', 'win', true);
      }
      if (G.state === 'win') {
        G.winT += dt;
        if (G.confT > 0) {
          G.confT -= dt;
          for (let i = 0; i < 2; i++) {
            G.parts.push({ x: rand(0, W), y: -6, vx: rand(-30, 30), vy: rand(40, 120), t: 2.4, max: 2.4, type: 'conf', color: pick(['#d62839', '#f6d98e', '#f2b0bd', '#9fd096', '#ffffff']), size: rand(3, 5), g: 1 });
          }
        }
        if (G.winT > 1.7 && !overlay.classList.contains('on')) showOverlay(certHtml());
      }
      if (G.state === 'crash') {
        G.crashT += dt;
        if (G.crashT > 1.5 && !overlay.classList.contains('on')) showOverlay(crashHtml());
      }
    }

    function endZone() {
      if (G.zi >= Zs.length - 1) {
        G.state = 'arrive';
        G.arriveWy = G.dist + 520;
        sfx.chime();
        banner.classList.remove('on');
        for (const c of G.cars) c.fading = true;
        G.peds = []; G.cross = []; G.orbs = []; G.bands = [];
        pop(W / 2, 140, 'CAGLIARI!', '#f6d98e', 26);
      } else {
        advanceZone();
      }
    }

    function updateBands(dt, Z, live) {
      for (let i = G.bands.length - 1; i >= 0; i--) {
        const b = G.bands[i];
        if (b.y1 < G.dist - 260) {
          G.bands.splice(i, 1);
          G.peds = G.peds.filter(p => p.b !== b);
          G.orbs = G.orbs.filter(o => o.b !== b);
          continue;
        }
        const s = sy(b.mid);
        if (!b.vis && s > 20) b.vis = true;
        if (b.type === 'light' && b.vis) {
          b.t += dt;
          const red = b.t < b.redDur;
          if (!b.said && s > 120) { b.said = true; chorus('red'); }
          if (red && live) {
            b.crossT -= dt;
            if (b.crossT <= 0) {
              b.crossT = rand(0.75, 1.0);
              b.side = -b.side;
              G.cross.push({
                b, x: b.side > 0 ? -40 : W + 40, dir: b.side, sp: Z.crossSpd * rand(0.9, 1.1),
                wy: b.y0 + 46, color: pick(CAR_COLORS), w: 56, h: 32
              });
            }
          }
        }
        if (b.type === 'crosswalk' && !b.started && s > 60) { b.started = true; chorus('ped'); }
        if (b.type === 'roundabout' && !b.said && s > 60) { b.said = true; }
      }
      for (let i = G.cross.length - 1; i >= 0; i--) {
        const c = G.cross[i];
        c.x += c.dir * c.sp * dt;
        if (c.x < -80 || c.x > W + 80 || c.b.y1 < G.dist - 260) G.cross.splice(i, 1);
      }
      for (let i = G.peds.length - 1; i >= 0; i--) {
        const p = G.peds[i];
        if (p.b.started && !p.walking && !p.done) {
          p.delay -= dt;
          if (p.delay <= 0) p.walking = true;
        }
        if (p.walking && !p.done) {
          p.x += p.dir * p.sp * dt;
          if ((p.dir > 0 && p.x > RR + 12) || (p.dir < 0 && p.x < RL - 12)) { p.done = true; p.walking = false; }
        }
        if (p.hop > 0) p.hop += dt;
      }
      for (const o of G.orbs) o.ang += o.sp * dt;
    }

    function updateCars(dt, Z, live) {
      for (let i = G.cars.length - 1; i >= 0; i--) {
        const c = G.cars[i];
        if (c.honker) {
          c.wy += c.v * dt;
        } else {
          let v = c.v;
          if (c.brakeT > 0) { c.brakeT -= dt; v = 0; }
          c.wy += v * dt;
          if (c.cut && !c.fading) {
            const s = sy(c.wy);
            if (c.cut.st === 0 && s > 50 && s < 260) {
              const o = [c.lane - 1, c.lane + 1].filter(l => l >= 0 && l < 3 && laneClear(l, c.wy, 120, c));
              if (o.length) { c.cut.to = pick(o); c.cut.st = 1; c.cut.t = 0.75; c.blink = Math.sign(LANES[c.cut.to] - c.x); }
              else c.cut = null;
            } else if (c.cut.st === 1) {
              c.cut.t -= dt;
              if (c.cut.t <= 0) { c.cut.st = 2; c.lane = -1; }
            } else if (c.cut.st === 2) {
              const tx = LANES[c.cut.to], dx = tx - c.x, step = 125 * dt;
              if (Math.abs(dx) <= step) { c.x = tx; c.lane = c.cut.to; c.v = laneSpeed(Z, c.lane); c.cut = null; c.blink = 0; }
              else c.x += Math.sign(dx) * step;
            }
          }
        }
        /* cars never drive into bands: they fade away ("take the exit") */
        if (!c.fading) {
          for (const b of G.bands) {
            if (c.wy > b.y0 - 45 && c.wy < b.y1 + 20 && c.wy < G.dist + CAR_Y + 160) { c.fading = true; break; }
          }
        }
        if (c.fading) c.fade -= dt * 3;
        const s = sy(c.wy);
        if (c.fade <= 0 || (c.honker && s < -170) || (!c.honker && s > H + 140)) G.cars.splice(i, 1);
      }

      /* same-lane queueing */
      const byLane = [[], [], []];
      for (const c of G.cars) if (!c.honker && c.lane >= 0 && !c.fading) byLane[c.lane].push(c);
      for (const arr of byLane) {
        arr.sort((a, b) => b.wy - a.wy);
        for (let i = 1; i < arr.length; i++) {
          const a = arr[i - 1], b = arr[i];
          const lim = a.wy - (a.h + b.h) / 2 - 8;
          if (b.wy > lim) b.wy = lim;
        }
      }
    }

    function collisions() {
      const px = G.x, py = CAR_Y, phw = CAR_W / 2 - 3, phh = CAR_H / 2 - 4;
      for (const c of G.cars) {
        if (c.fade < 0.6) continue;
        const cy = sy(c.wy), chw = c.w / 2 - 2, chh = c.h / 2 - 3;
        if (rectHit(px, py, phw, phh, c.x, cy, chw, chh)) { doCrash(c.honker ? 'honker' : 'car'); return; }
        if (!c.near && rectHit(px, py, phw + 11, phh + 14, c.x, cy, chw, chh)) {
          c.near = true;
          G.stats.near += 1;
          addBpm(5);
          pop(px, py - 46, 'NEAR MISS!', '#fff', 13);
          sfx.pling();
          if (Math.random() < 0.6) { say('alicja', 'near'); say('alberto', 'near'); say('nonno', 'near'); }
        }
        if (c.honker && !c.honked && cy < H + 30) {
          c.honked = true;
          sfx.honk();
          G.stats.honks += 1;
          addBpm(3);
          pop(c.x, H - 40, 'PRRRP!', '#ffd24a', 16);
          chorus('honk');
        }
      }
      for (const c of G.cross) {
        const cy = sy(c.wy);
        if (rectHit(px, py, phw, phh, c.x, cy, c.w / 2 - 3, c.h / 2 - 3)) { doCrash('cross'); return; }
        if (!c.near && rectHit(px, py, phw + 10, phh + 12, c.x, cy, c.w / 2 - 3, c.h / 2 - 3)) {
          c.near = true; G.stats.near += 1; addBpm(5); sfx.pling(); pop(px, py - 46, 'NEAR MISS!', '#fff', 13);
        }
      }
      for (const p of G.peds) {
        if (!p.walking) continue;
        const cy = sy(p.wy);
        if (rectHit(px, py, phw, phh, p.x, cy, 5, 7)) { doCrash('ped', p); return; }
        if (!p.near && rectHit(px, py, phw + 10, phh + 10, p.x, cy, 5, 7)) {
          p.near = true; G.stats.near += 1; addBpm(6); sfx.pling(); pop(px, py - 46, 'WATCH OUT!', '#fff', 13);
        }
      }
      for (const b of G.bands) {
        if (b.type !== 'roundabout') continue;
        const cy = sy(b.mid);
        if (circleRect(W / 2, cy, ISL_R - 4, px, py, phw, phh)) { doCrash('island'); return; }
      }
      for (const o of G.orbs) {
        const cy = sy(o.b.mid);
        const ox = W / 2 + Math.cos(o.ang) * ORB_R, oy = cy + Math.sin(o.ang) * ORB_R;
        if (circleRect(ox, oy, ORB_HIT, px, py, phw, phh)) { doCrash('orb'); return; }
        if (!o.near && circleRect(ox, oy, ORB_HIT + 12, px, py, phw, phh)) {
          o.near = true; G.stats.near += 1; addBpm(5); sfx.pling(); pop(px, py - 46, 'NEAR MISS!', '#fff', 13);
        }
      }
    }

    /* ------------------------------------------------------------------ */
    /* drawing                                                            */
    /* ------------------------------------------------------------------ */
    function txt(str, x, y, size, fill, stroke, align) {
      ctx.font = 'bold ' + size + 'px ' + FONT;
      ctx.textAlign = align || 'center';
      ctx.textBaseline = 'middle';
      if (stroke !== false) {
        ctx.lineWidth = 3; ctx.lineJoin = 'round';
        ctx.strokeStyle = stroke || OUT;
        ctx.strokeText(str, x, y);
      }
      ctx.fillStyle = fill;
      ctx.fillText(str, x, y);
    }
    function ob(x, y, w, h, fill) {          // outlined box
      ctx.fillStyle = OUT; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
      ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    }
    function disc(x, y, r, fill, outline) {
      ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2); ctx.fillStyle = outline || OUT; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
    }

    function carSprite(w, h, body, o) {
      o = o || {};
      const x = -w / 2, y = -h / 2;
      ctx.fillStyle = OUT; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
      ctx.fillStyle = '#1b1b1f';
      ctx.fillRect(x - 4, y + 6, 5, 11); ctx.fillRect(x + w - 1, y + 6, 5, 11);
      ctx.fillRect(x - 4, y + h - 19, 5, 11); ctx.fillRect(x + w - 1, y + h - 19, 5, 11);
      ctx.fillStyle = body; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(x, y, w, 7); ctx.fillRect(x, y + h - 7, w, 7);
      ctx.fillStyle = '#8fd3e8'; ctx.fillRect(x + 4, y + 9, w - 8, 10);
      ctx.fillStyle = '#6bb6d0'; ctx.fillRect(x + 4, y + h - 17, w - 8, 8);
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x + 3, y + 20, w - 6, h - 38);
      ctx.fillStyle = '#fff4b0'; ctx.fillRect(x + 2, y, 6, 3); ctx.fillRect(x + w - 8, y, 6, 3);
      ctx.fillStyle = o.brake ? '#ff2a2a' : '#8a1b2a';
      ctx.fillRect(x + 2, y + h - 3, 7, 3); ctx.fillRect(x + w - 9, y + h - 3, 7, 3);
      if (o.brake) { ctx.fillStyle = 'rgba(255,42,42,.35)'; ctx.fillRect(x - 2, y + h, w + 4, 6); }
      if (o.haz) {
        ctx.fillStyle = '#ffb000';
        ctx.fillRect(x - 2, y + 2, 4, 4); ctx.fillRect(x + w - 2, y + 2, 4, 4);
        ctx.fillRect(x - 2, y + h - 6, 4, 4); ctx.fillRect(x + w - 2, y + h - 6, 4, 4);
      }
      if (o.blink) {
        ctx.fillStyle = '#ffb000';
        const bx = o.blink > 0 ? x + w - 2 : x - 2;
        ctx.fillRect(bx, y + 2, 4, 5); ctx.fillRect(bx, y + h - 7, 4, 5);
      }
      if (o.truck) {
        ctx.fillStyle = '#d62839'; ctx.fillRect(x + 3, y + 28, w - 6, 5);
        ctx.fillStyle = '#e8e2d4'; ctx.fillRect(x + 3, y + 36, w - 6, h - 58);
      }
    }

    function drawPlayer() {
      const tilt = clamp(G.vxv / 700, -0.22, 0.22);
      ctx.save();
      ctx.translate(G.x, CAR_Y);
      if (G.state === 'crash') ctx.rotate(Math.sin(G.crashT * 14) * 0.15 * Math.max(0, 1 - G.crashT / 1.2) + 0.5 * Math.min(1, G.crashT * 2));
      else ctx.rotate(tilt);
      carSprite(CAR_W, CAR_H, '#f6d98e', { brake: K.brake || G.E.hardT > 0 });
      // see-through cabin: three little heads
      const hx = (x, y, hair, extra) => {
        ctx.fillStyle = OUT; ctx.fillRect(x - 3, y - 3, 6, 6);
        ctx.fillStyle = '#e9b88a'; ctx.fillRect(x - 2, y - 2, 4, 4);
        ctx.fillStyle = hair; ctx.fillRect(x - 3, y - 3, 6, 3);
        if (extra) extra(x, y);
      };
      hx(-7, -4, '#f5f5f5', (x, y) => { ctx.fillStyle = '#111'; ctx.fillRect(x - 2, y, 4, 1); });
      hx(7, -4, '#4a2e22');
      hx(0, 6, '#f2b0bd', (x, y) => { ctx.fillStyle = '#d62839'; ctx.fillRect(x - 1, y - 4, 2, 2); });
      ctx.restore();
    }

    function drawTrafficCar(c) {
      ctx.save();
      if (c.fade < 1) ctx.globalAlpha = Math.max(0, c.fade);
      ctx.translate(c.x, sy(c.wy));
      const blinkOn = Math.floor(G.time * 6) % 2 === 0;
      carSprite(c.w, c.h, c.color, {
        brake: c.brakeT > 0, haz: c.honker && blinkOn, truck: c.truck,
        blink: c.blink && c.cut && c.cut.st >= 1 && blinkOn ? c.blink : 0
      });
      ctx.restore();
    }

    function drawSide(zi, n, yc, side) {
      const x0 = side ? RR : 0, x1 = side ? W : RL;
      const h1 = hsh(n, side + 1), h2 = hsh(n, side + 7), h3 = hsh(n, side + 13);
      if (zi === 0) {
        if (!side) {
          ctx.fillStyle = '#4fb0cf'; ctx.fillRect(0, yc - 28, 24, 56);
          ctx.fillStyle = '#7bd0e6';
          if (h1 > 0.3) ctx.fillRect(3 + h2 * 12, yc - 14 + h3 * 20, 10, 2);
          if (h2 > 0.5) ctx.fillRect(10 + h1 * 8, yc + 8 - h3 * 14, 8, 2);
          ctx.fillStyle = '#e8f7fb'; ctx.fillRect(22, yc - 28, 3, 56);
          ctx.fillStyle = '#f1dca4'; ctx.fillRect(25, yc - 28, 11, 56);
          ctx.fillStyle = '#e0c88a';
          if (h3 > 0.4) ctx.fillRect(28 + h1 * 4, yc - 10 + h2 * 20, 2, 2);
        } else {
          ctx.fillStyle = '#86b56a'; ctx.fillRect(x0, yc - 28, x1 - x0, 56);
          ctx.fillStyle = '#9cc67e'; if (h2 > 0.5) ctx.fillRect(x0 + 18, yc - 20, 8, 3);
          if (n % 24 === 0) {
            ob(RR + 6, yc - 14, 26, 28, '#b9a78c');
            ctx.fillStyle = '#9d8b72'; ctx.fillRect(RR + 9, yc - 11, 6, 6); ctx.fillRect(RR + 22, yc - 11, 6, 6);
            ctx.fillStyle = '#6f5f4a'; ctx.fillRect(RR + 14, yc, 10, 10);
          } else if (h1 > 0.75) {
            disc(RR + 14 + h2 * 12, yc + h3 * 14 - 7, 5, '#5da05a');
            ctx.fillStyle = '#f2b0bd'; ctx.fillRect(RR + 12 + h2 * 12, yc + h3 * 14 - 12, 3, 3);
          } else if (h1 > 0.35) {
            disc(RR + 10 + h2 * 16, yc + h3 * 20 - 10, 6 + h3 * 3, '#4f8a50');
          }
        }
      } else if (zi === 1) {
        ctx.fillStyle = '#d8cfc0'; ctx.fillRect(side ? RR : 28, yc - 28, 8, 56);
        ctx.fillStyle = '#b7ad9c'; ctx.fillRect(side ? RR + 7 : 28, yc - 28, 1, 56);
        const bx = side ? RR + 12 : 0, bw = side ? W - RR - 12 : 26;
        if (h1 > 0.12) {
          const roof = ['#c8643c', '#d9825a', '#b9533a', '#e0a070'][Math.floor(h2 * 4)];
          ctx.fillStyle = '#e9dcc3'; ctx.fillRect(side ? RR + 8 : 26, yc - 28, 4, 56);
          ob(bx, yc - 26, bw - 2, 52, roof);
          ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(bx + (bw - 2) / 2 - 1, yc - 26, 2, 52);
          if (h3 > 0.6) { ctx.fillStyle = '#7a7a7a'; ctx.fillRect(bx + 4, yc - 20, 6, 6); }
        } else {
          ctx.fillStyle = '#bda98a'; ctx.fillRect(bx, yc - 28, bw, 56);
        }
      } else if (zi === 2) {
        ctx.fillStyle = (n & 1) ? '#9ccc83' : '#8cbd75'; ctx.fillRect(x0, yc - 28, x1 - x0, 56);
        ctx.fillStyle = '#c8bfae'; ctx.fillRect(side ? RR : 31, yc - 28, 5, 56);
        if (h1 > 0.35) disc(side ? RR + 18 + h2 * 8 : 14 + h2 * 8, yc + h3 * 24 - 12, 7 + h3 * 4, h2 > 0.5 ? '#3f7f48' : '#7d9a6a');
        if (h3 > 0.8) { ctx.fillStyle = '#d62839'; ctx.fillRect(x0 + 8 + h1 * 14, yc + 4, 2, 2); }
      } else {
        ctx.fillStyle = '#6c7078'; ctx.fillRect(x0, yc - 28, x1 - x0, 56);
        ctx.fillStyle = '#8a8f99'; ctx.fillRect(side ? RR : 28, yc - 28, 8, 56);
        const bx = side ? RR + 10 : 0, bw = side ? W - RR - 10 : 26;
        const col = ['#8b909a', '#7a7f8a', '#a2a6af'][Math.floor(h2 * 3)];
        ob(bx, yc - 26, bw - 2, 52, col);
        ctx.fillStyle = '#c9ccd3'; ctx.fillRect(bx + 4, yc - 20 + h1 * 14, 8, 8);
        if (h3 > 0.5) { ctx.fillStyle = '#e8a03c'; ctx.fillRect(bx + 4, yc + 8, bw - 10, 4); }
        if (n % 3 === 0) {
          const lx = side ? RR + 3 : 33;
          ctx.fillStyle = 'rgba(255,226,138,.28)'; ctx.beginPath(); ctx.arc(lx, yc, 11, 0, Math.PI * 2); ctx.fill();
          disc(lx, yc, 3, '#ffe28a');
        }
      }
    }

    function drawSides() {
      const zi = G.zi;
      const n0 = Math.floor((G.dist + CAR_Y - H - 70) / 56), n1 = Math.ceil((G.dist + CAR_Y + 70) / 56);
      ctx.fillStyle = ['#86b56a', '#bda98a', '#9ccc83', '#6c7078'][zi]; ctx.fillRect(0, 0, W, H);
      for (let n = n0; n <= n1; n++) {
        const yc = Math.round(CAR_Y - (n * 56 - G.dist));
        drawSide(zi, n, yc, 0);
        drawSide(zi, n, yc, 1);
      }
    }

    function drawRoad() {
      ctx.fillStyle = '#4b4b55'; ctx.fillRect(RL, 0, RR - RL, H);
      ctx.fillStyle = 'rgba(255,255,255,.04)';
      for (let y = -((G.dist * 1) % 80); y < H; y += 80) ctx.fillRect(RL, y, RR - RL, 40);
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(RL - 3, 0, 3, H); ctx.fillRect(RR, 0, 3, H);
      ctx.fillStyle = '#f4efe6'; ctx.fillRect(RL + 4, 0, 3, H); ctx.fillRect(RR - 7, 0, 3, H);
      const off = G.dist % 56;
      for (let y = -56 + off; y < H; y += 56) {
        ctx.fillRect(132 - 2, y, 4, 28); ctx.fillRect(228 - 2, y, 4, 28);
      }
    }

    function drawBandBase(b) {
      const top = Math.round(sy(b.y1)), bot = Math.round(sy(b.y0));
      if (bot < -10 || top > H + 10) return;
      if (b.type === 'crosswalk') {
        ctx.fillStyle = '#d8cfc0'; ctx.fillRect(0, top, RL, b.len); ctx.fillRect(RR, top, W - RR, b.len);
        ctx.fillStyle = '#4b4b55'; ctx.fillRect(RL, top, RR - RL, b.len);
        ctx.fillStyle = '#f4efe6';
        for (let x = RL + 8; x < RR - 14; x += 22) ctx.fillRect(x, top + 8, 12, b.len - 16);
        ob(RR + 12, top + 6, 14, 14, '#2f6fd0');
        ctx.fillStyle = '#fff'; ctx.fillRect(RR + 17, top + 9, 4, 8);
      } else if (b.type === 'light') {
        const cTop = Math.round(sy(b.y0 + 74)), cBot = Math.round(sy(b.y0 + 18));
        ctx.fillStyle = '#44444d'; ctx.fillRect(0, cTop, W, cBot - cTop);
        ctx.fillStyle = '#e9e1c8';
        for (let x = 0; x < W; x += 28) ctx.fillRect(x, Math.round((cTop + cBot) / 2) - 1, 14, 3);
        ctx.fillStyle = '#2a2a30'; ctx.fillRect(0, cTop - 2, W, 2); ctx.fillRect(0, cBot, W, 2);
        ctx.fillStyle = '#f4efe6'; ctx.fillRect(RL + 4, Math.round(sy(b.y0 + 8)) - 3, RR - RL - 8, 6);
        const red = b.t < b.redDur || !b.vis;
        const lampY = Math.round(sy(b.y0 + 12));
        for (const lx of [RR + 14, RL - 14]) {
          ob(lx - 4, lampY - 34, 8, 30, '#2d2d33');
          ctx.fillStyle = red ? '#ff3b3b' : '#4a1f22'; ctx.fillRect(lx - 2, lampY - 32, 4, 6);
          ctx.fillStyle = '#4a4a22'; ctx.fillRect(lx - 2, lampY - 24, 4, 6);
          ctx.fillStyle = red ? '#173a1a' : '#4cff6a'; ctx.fillRect(lx - 2, lampY - 16, 4, 6);
          if (red) { ctx.fillStyle = 'rgba(255,59,59,.25)'; ctx.beginPath(); ctx.arc(lx, lampY - 29, 10, 0, Math.PI * 2); ctx.fill(); }
        }
      } else {
        const cy = sy(b.mid);
        ctx.fillStyle = 'rgba(255,255,255,.2)';
        for (let a = 0; a < 24; a++) {
          if (a & 1) continue;
          const an = a / 24 * Math.PI * 2;
          ctx.fillRect(W / 2 + Math.cos(an) * ORB_R - 2, cy + Math.sin(an) * ORB_R - 2, 5, 5);
        }
        ctx.fillStyle = '#4b4b55'; ctx.fillRect(RL, top, RR - RL, b.len);
        ctx.fillStyle = '#f4efe6';
        for (let a = 0; a < 36; a++) {
          if (a & 1) continue;
          const an = a / 36 * Math.PI * 2;
          ctx.fillRect(W / 2 + Math.cos(an) * ORB_R - 1, cy + Math.sin(an) * ORB_R - 1, 3, 3);
        }
        // yield triangles at entry and exit
        ctx.fillStyle = '#f4efe6';
        for (const yy of [bot - 8, top + 8]) for (let x = RL + 18; x < RR - 14; x += 24) ctx.fillRect(x, yy, 12, 3);
        // island
        disc(W / 2, cy, ISL_R, '#d8cfc0');
        disc(W / 2, cy, ISL_R - 7, '#79b26a', '#a9c997');
        // tiny Christmas tree
        ctx.fillStyle = OUT; ctx.fillRect(W / 2 - 14, cy - 16, 28, 30);
        ctx.fillStyle = '#2f7a43';
        ctx.fillRect(W / 2 - 4, cy - 12, 8, 6); ctx.fillRect(W / 2 - 8, cy - 6, 16, 6); ctx.fillRect(W / 2 - 12, cy, 24, 7);
        ctx.fillStyle = '#7a4a2a'; ctx.fillRect(W / 2 - 2, cy + 7, 4, 5);
        ctx.fillStyle = '#f6d98e'; ctx.fillRect(W / 2 - 2, cy - 15, 4, 4);
        ctx.fillStyle = '#d62839'; ctx.fillRect(W / 2 - 6, cy - 3, 3, 3); ctx.fillRect(W / 2 + 4, cy + 3, 3, 3);
      }
    }

    function drawPed(p) {
      const cy = sy(p.wy);
      if (cy < -20 || cy > H + 20) return;
      let x = p.x, y = cy;
      if (p.hop > 0) { y -= Math.sin(Math.min(1, p.hop * 2) * Math.PI) * 24; x += p.dir * p.hop * 40; }
      const step = Math.floor(G.time * 8) % 2;
      ctx.fillStyle = OUT; ctx.fillRect(x - 6, y - 8, 12, 17);
      ctx.fillStyle = p.col; ctx.fillRect(x - 4, y - 3, 8, 7);
      ctx.fillStyle = '#e9b88a'; ctx.fillRect(x - 3, y - 7, 6, 5);
      ctx.fillStyle = '#3a2a20'; ctx.fillRect(x - 3, y - 7, 6, 2);
      ctx.fillStyle = '#2a2a30';
      if (p.walking) { ctx.fillRect(x - 3 + step * 2, y + 4, 2, 4); ctx.fillRect(x + 1 - step * 2, y + 4, 2, 4); }
      else { ctx.fillRect(x - 3, y + 4, 2, 4); ctx.fillRect(x + 1, y + 4, 2, 4); }
      if (p.bag) { ctx.fillStyle = '#f6d98e'; ctx.fillRect(x + (p.dir > 0 ? 4 : -7), y, 4, 5); }
      if (p.hop > 0) txt('!', x, y - 14, 14, '#fff');
    }

    function drawOrbiter(o) {
      const cy = sy(o.b.mid);
      const ox = W / 2 + Math.cos(o.ang) * ORB_R, oy = cy + Math.sin(o.ang) * ORB_R;
      if (oy < -50 || oy > H + 50) return;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(o.ang + (o.dir > 0 ? Math.PI : 0));
      carSprite(CAR_W - 4, CAR_H - 10, o.color, {});
      ctx.restore();
    }

    function drawCross(c) {
      const cy = sy(c.wy);
      if (cy < -40 || cy > H + 40) return;
      ctx.save();
      ctx.translate(c.x, cy);
      ctx.rotate(c.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      carSprite(30, 54, c.color, {});
      ctx.restore();
    }

    function drawGantry() {
      const y = Math.round(sy(G.arriveWy));
      if (y < -60 || y > H + 60) return;
      ctx.fillStyle = OUT; ctx.fillRect(RL - 8, y - 4, 10, 60); ctx.fillRect(RR - 2, y - 4, 10, 60);
      ctx.fillStyle = '#7b7f88'; ctx.fillRect(RL - 6, y - 2, 6, 56); ctx.fillRect(RR, y - 2, 6, 56);
      ob(RL - 8, y - 38, RR - RL + 16, 40, '#1f5fbf');
      ctx.fillStyle = '#fff'; ctx.fillRect(RL - 4, y - 34, RR - RL + 8, 2); ctx.fillRect(RL - 4, y - 4, RR - RL + 8, 2);
      txt('BENVENUTI A', W / 2, y - 26, 12, '#ffffff', '#0e3470');
      txt('CAGLIARI', W / 2, y - 11, 17, '#f6d98e', '#0e3470');
    }

    function wrapText(str, maxW, size) {
      ctx.font = 'bold ' + size + 'px ' + FONT;
      const words = str.split(' ');
      const lines = [];
      let cur = '';
      for (const w of words) {
        const t = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
      }
      if (cur) lines.push(cur);
      return lines;
    }

    function drawBubble() {
      if (!G.bubble) return;
      const size = 12, lines = wrapText(G.bubble.text, 150, size);
      const bw = Math.min(164, Math.max(...lines.map(l => { ctx.font = 'bold ' + size + 'px ' + FONT; return ctx.measureText(l).width; })) + 16);
      const bh = lines.length * 15 + 10;
      const bx = clamp(G.x - bw / 2, 6, W - bw - 6), by = CAR_Y - 48 - bh;
      ctx.fillStyle = OUT; ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      ctx.fillStyle = '#fffdf6'; ctx.fillRect(bx, by, bw, bh);
      const tx = clamp(G.x, bx + 10, bx + bw - 10);
      ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(tx - 7, by + bh + 1); ctx.lineTo(tx + 7, by + bh + 1); ctx.lineTo(tx, by + bh + 12); ctx.fill();
      ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.moveTo(tx - 5, by + bh); ctx.lineTo(tx + 5, by + bh); ctx.lineTo(tx, by + bh + 8); ctx.fill();
      ctx.fillStyle = OUT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold ' + size + 'px ' + FONT;
      lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + 11 + i * 15));
    }

    function drawStar(p, a) {
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      const s = Math.round(p.size);
      if (p.type === 'star') { ctx.fillRect(p.x - 1, p.y - s, 2, s * 2); ctx.fillRect(p.x - s, p.y - 1, s * 2, 2); }
      else ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      ctx.globalAlpha = 1;
    }

    function drawBurstTitle() {
      if (G.state !== 'crash') return;
      const t = G.crashT;
      if (t > 1.5) return;
      const sc = Math.min(1, t * 4);
      const cx = W / 2, cy = 190, r1 = 78 * sc, r2 = 48 * sc;
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2, r = i & 1 ? r2 : r1;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#f6d98e'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#d62839'; ctx.stroke();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.12);
      txt('CRASH!', 0, 0, Math.round(34 * sc), '#d62839', '#fff');
      ctx.restore();
    }

    function draw() {
      if (!ctx) return;
      ctx.save();
      if (G.shake > 0) {
        const a = Math.min(1, G.shake) * 6;
        ctx.translate(rand(-a, a), rand(-a, a));
      }
      drawSides();
      drawRoad();
      for (const b of G.bands) drawBandBase(b);

      const cars = G.cars.slice().sort((a, b) => sy(a.wy) - sy(b.wy));
      for (const c of cars) { const s = sy(c.wy); if (s > -80 && s < H + 80) drawTrafficCar(c); }
      for (const c of G.cross) drawCross(c);
      for (const o of G.orbs) drawOrbiter(o);
      for (const p of G.peds) { if (!p.done) drawPed(p); }
      drawPlayer();
      if (G.state === 'arrive' || G.state === 'win') drawGantry();

      // honker warnings
      for (const c of G.cars) {
        if (!c.honker) continue;
        const s = sy(c.wy);
        if (s > H - 6 && s < H + 220 && Math.floor(G.time * 8) % 2 === 0) {
          ctx.fillStyle = OUT; ctx.fillRect(c.x - 15, H - 38, 30, 30);
          ctx.fillStyle = '#ffb000'; ctx.fillRect(c.x - 13, H - 36, 26, 26);
          txt('!', c.x, H - 23, 20, OUT, false);
        }
      }

      // tint for rush hour
      if (G.zi === 3) { ctx.fillStyle = 'rgba(214,40,57,.07)'; ctx.fillRect(0, 0, W, H); }

      for (const p of G.parts) drawStar(p, clamp(p.t / 0.5, 0, 1));
      for (const p of G.pops) { ctx.globalAlpha = clamp(p.t / 0.35, 0, 1); txt(p.text, p.x, p.y, p.size, p.color); ctx.globalAlpha = 1; }
      drawBubble();
      drawBurstTitle();
      ctx.restore();
    }

    /* ---------------- HUD ---------------- */
    const tierOf = b => (b < 105 ? 0 : b < 128 ? 1 : b < 152 ? 2 : b < 176 ? 3 : 4);
    const FACES = {
      alberto: ['🧐', '😬', '😰', '😱', '🤯'],
      alicja: ['🙂', '😟', '😨', '😱', '😵']
    };
    function updateHud() {
      const Z = ZN();
      const name = (G.state === 'menu') ? 'Ready?' : 'Zone ' + Z.id + '/4: ' + Z.name;
      if (hudCache.zone !== name) { hudCache.zone = name; zoneNameEl.textContent = name; }
      const pct = G.state === 'menu' ? 0 : (G.state === 'arrive' || G.state === 'win') ? 100 : clamp(G.zoneT / Z.dur, 0, 1) * 100;
      const pr = Math.round(pct * 2) / 2;
      if (hudCache.bar !== pr) { hudCache.bar = pr; barFill.style.width = pr + '%'; }
      const b = Math.round(G.bpm);
      if (hudCache.bpm !== b) {
        hudCache.bpm = b;
        bpmNum.textContent = b;
        heartEl.style.animationDuration = (60 / Math.max(40, b)).toFixed(2) + 's';
        const cls = b < 100 ? 'calm' : b < 130 ? 'warm' : b < 165 ? 'hot' : 'max';
        if (hudCache.cls !== cls) { hudCache.cls = cls; bpmBox.className = 'd18-bpm ' + cls; }
      }
      const tr = tierOf(G.bpm);
      if (hudCache.tierA !== tr) {
        hudCache.tierA = tr;
        seats.alberto.face.textContent = FACES.alberto[tr];
        seats.alicja.face.textContent = FACES.alicja[tr];
        for (const w of ['alberto', 'alicja']) {
          seats[w].box.classList.toggle('jit', tr >= 2 && tr < 4);
          seats[w].box.classList.toggle('big', tr >= 4);
        }
      }
    }

    /* ---------------- loop ---------------- */
    function frame(ts) {
      if (destroyed) return;
      raf = requestAnimationFrame(frame);
      if (!last) last = ts;
      let dt = (ts - last) / 1000;
      last = ts;
      if (!(dt > 0)) dt = 0.016;
      if (dt > 0.05) dt = 0.05;
      try {
        update(dt);
        updateHud();
        draw();
      } catch (err) {
        if (window.console) console.error('Day18 game error', err);
      }
    }

    showOverlay(menuHtml());
    updateHud();
    raf = requestAnimationFrame(frame);

    return {
      destroy() {
        destroyed = true;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        while (cleanups.length) { try { cleanups.pop()(); } catch (e) { /* ignore */ } }
        if (actx) { try { actx.close(); } catch (e) { /* ignore */ } actx = null; }
        for (const k in K) K[k] = false;
        container.innerHTML = '';
      }
    };
  }

  const api = { mount };
  window.Day18Game = api;
  window.Day18Extra = api;
})();