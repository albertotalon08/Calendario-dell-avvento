(() => {
  'use strict';

  const REACH = 0.36;                    // racket half-width (court units, court = -1..1)
  const P = [0, 15, 30, 40];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);

  const T = {
    start: ["Welcome to my court, Principessa! Witaj w moim królestwie, misiu! 👑"],
    point: [
      "#60 in Poland? Where?! Nie widzę żadnego rankingu, cucciola!",
      "Too slow, misiu! Czy ty w ogóle grasz?!",
      "Only good in real life, huh? Tutaj rządzi Bejbisek!",
      "You thought you were better than me? Tak, jasne... my point, piccola!",
      "Nice try, Miss Top 60! Za łatwo, pieski!",
      "In real life you're a legend, but here you can't win a point, Principessa!",
      "Szybciej, cucciola! My grandma hits harder than that!",
      "That's the number 60 of Poland?! No way, misiu!",
      "Nie ma szans, piccola! Zero points for you, baby.",
      "Is this your best, pieski? Obudź się, Principessa!",
      "Bejbisek never loses online, misiu. Never. Nigdy!"
    ],
    winner: [
      "Winner! Nawet nie widziałaś piłki, cucciola, right?",
      "Boom! Too fast for Miss Top 60, piccola!",
      "Passing shot! Pieski, you didn't even see it!"
    ],
    game: [
      "Game for Bejbisek! Kolejny, Principessa!",
      "Another game for me. You're just warming up, misiu, right?",
      "Gem dla mnie! Almost there... for me, piccola!"
    ],
    good: [
      "Ok, nice shot... ale to cię nie uratuje, misiu!",
      "Ooh, cute one, cucciola! But it won't be enough.",
      "A lucky one! Szczęście początkującej, Principessa!"
    ],
    serve: [
      "Your serve, Miss Top 60! Pokaż, co potrafisz, pieski!",
      "Show me what you've got, Principessa! No pressure, misiu."
    ],
    bserve: [
      "My serve! Uważaj na piłkę, piccola.",
      "Ready? I'll serve you an ace... maybe. 😏 Cucciola!"
    ]
  };
  const lastPick = {};
  const pick = (k) => {
    const a = T[k];
    let i;
    do { i = Math.floor(Math.random() * a.length); } while (a.length > 1 && i === lastPick[k]);
    lastPick[k] = i;
    return a[i];
  };

  function mount(container, opts) {
    const wrap = document.createElement('div');
    wrap.className = 'd21-wrap';
    wrap.innerHTML = `
      <div class="d21-head"><b>🎾 Tennis</b><i>Tennis together</i></div>
      <div class="d21-score">
        <span class="hd" style="text-align:left"></span><span class="hd">Games</span><span class="hd">Points</span>
        <span class="nm" data-r="0"></span><span class="gm" data-g="0">0</span><span class="pt" data-p="0">0</span>
        <span class="nm" data-r="1"></span><span class="gm" data-g="1">0</span><span class="pt" data-p="1">0</span>
      </div>
      <div class="d21-court">
        <canvas></canvas>
        <div class="d21-bubble"></div>
        <div class="d21-banner"></div>
        <div class="d21-overlay"></div>
      </div>
      <div class="d21-foot">Drag your finger to move the racket · hit with the edge to angle the ball 🎾</div>`;
    container.appendChild(wrap);

    const court = wrap.querySelector('.d21-court');
    const cv = wrap.querySelector('canvas');
    const ctx = cv.getContext('2d');
    const bubble = wrap.querySelector('.d21-bubble');
    const banner = wrap.querySelector('.d21-banner');
    const overlay = wrap.querySelector('.d21-overlay');
    const nameEls = wrap.querySelectorAll('[data-r]');
    const gmEls = wrap.querySelectorAll('[data-g]');
    const ptEls = wrap.querySelectorAll('[data-p]');

    let W = 360, H = 520, K = 1, dpr = 1;
    let raf = 0, last = 0, destroyed = false;

    // ---------- projection ----------
    const TOP = 0.25, BOT = 0.88;
    const Y = z => H * (BOT - (BOT - TOP) * z);
    const HW = z => W * lerp(0.46, 0.28, z);
    const X = (x, z) => W / 2 + x * HW(z);
    const S = z => lerp(1, 0.6, z) * K;
    const HO = (h, z) => h * H * 0.6 * lerp(1, 0.6, z);

    // ---------- game state ----------
    let state = 'intro', stTimer = 0;
    let pts = [0, 0], games = [0, 0], tb = false, tbTotal = 0, tbFirst = false;
    let serverPlayer = false, setOver = false;
    let rx = 0, rz = 0.08, tx = 0, tz = 0.08, rvx = 0;
    let botX = 0;
    let ball = { x: 0, z: 0, h: 0, vis: false }, trail = [];
    let shot = null, rallyHits = 0, targetHits = 3;
    let waitT = 0, tossT = 0, serveReq = false;
    let swing = 0, botSwing = 0, shake = 0, bubbleT = 0, bannerT = 0;
    let fx = [];
    let snow = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.03, .09), r: rnd(1, 2.4) }));

    // ---------- UI helpers ----------
    const say = (txt, dur = 2.6) => { bubble.textContent = txt; bubble.classList.add('on'); bubbleT = dur; };
    const showBanner = (txt, dur = 1.5, hint = false) => {
      banner.textContent = txt;
      banner.classList.toggle('hint', hint);
      banner.classList.add('on');
      bannerT = dur;
    };
    const pointCell = (i) => {
      if (tb) return String(pts[i]);
      if (pts[0] >= 3 && pts[1] >= 3) return pts[0] === pts[1] ? '40' : (pts[i] > pts[1 - i] ? 'AD' : '40');
      return String(P[pts[i]]);
    };
    const updateScore = () => {
      nameEls[0].textContent = (serverPlayer ? '🎾 ' : '') + 'Principessa 🇵🇱 (Top 60)';
      nameEls[1].textContent = (!serverPlayer ? '🎾 ' : '') + 'Bejbisek 😎';
      for (let i = 0; i < 2; i++) { gmEls[i].textContent = games[i]; ptEls[i].textContent = pointCell(i); }
    };
    const scoreText = () => {
      if (tb) return `${pts[1]} – ${pts[0]}`;
      const a = pts[0], b = pts[1];
      if (a >= 3 && b >= 3) return a === b ? 'Deuce' : (a > b ? 'Advantage Principessa' : 'Advantage Bejbisek');
      return `${P[b]} – ${P[a]}`;
    };

    // ---------- shots ----------
    function makeShot(o) {
      shot = Object.assign({ t: 0, sh: 0.1, p1: 0.2, p2: 0.08, toPlayer: false, winner: false }, o);
      ball.vis = true;
    }
    function posShot() {
      const s = shot;
      if (s.t < s.d1) {
        const u = s.t / s.d1;
        ball.x = lerp(s.sx, s.bx, u); ball.z = lerp(s.sz, s.bz, u);
        ball.h = s.sh * (1 - u) + 4 * s.p1 * u * (1 - u);
      } else {
        const u = Math.min(1, (s.t - s.d1) / s.d2);
        ball.x = lerp(s.bx, s.ex, u); ball.z = lerp(s.bz, s.ez, u);
        ball.h = 4 * s.p2 * u * (1 - u);
      }
    }

    function playerServe() {
      const dir = rx > 0 ? -1 : 1;
      const bx = dir * rnd(0.25, 0.75), bz = rnd(0.62, 0.82);
      makeShot({ sx: ball.x, sz: ball.z, bx, bz, ex: clamp(bx * 1.08, -1.1, 1.1), ez: 1.0, d1: 0.55, d2: 0.32, p1: 0.24, p2: 0.08, sh: 0.4 });
      rallyHits = 0; targetHits = 2 + Math.floor(Math.random() * 3);
      swing = 1; state = 'rally';
    }
    function botServe() {
      const bx = (Math.random() < .5 ? -1 : 1) * rnd(0.25, 0.8), bz = rnd(0.27, 0.4);
      makeShot({ sx: botX, sz: 1.0, bx, bz, ex: clamp(bx * 1.1, -1.1, 1.1), ez: -0.12, d1: 0.62, d2: 0.42, p1: 0.24, p2: 0.09, sh: 0.4, toPlayer: true });
      rallyHits = 0; targetHits = 2 + Math.floor(Math.random() * 3);
      botSwing = 1; state = 'rally';
    }
    function playerHit() {
      const dx = ball.x - rx;
      const tgx = clamp(dx / REACH * 0.9 + rvx * 0.12, -0.92, 0.92);
      const fwd = clamp((rz - 0.02) / 0.16, 0, 1);
      const bz = clamp(rnd(0.64, 0.9) + (rz - 0.1) * 0.4, 0.6, 0.93);
      makeShot({ sx: ball.x, sz: ball.z, bx: tgx, bz, ex: clamp(tgx * 1.1, -1.1, 1.1), ez: 1.0,
        d1: lerp(0.5, 0.34, fwd), d2: 0.26, p1: 0.2, p2: 0.08, sh: ball.h });
      rallyHits++; swing = 1; shake = 5;
      spawnFx(X(ball.x, ball.z), Y(ball.z) - HO(ball.h, ball.z));
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
      if (Math.random() < 0.3) say(pick('good'), 2);
    }
    function botReturn() {
      botSwing = 1;
      const sx = ball.x;
      if (rallyHits >= targetHits) {
        const tgx = rx >= 0 ? -0.9 : 0.9;
        makeShot({ sx, sz: 1.0, bx: tgx, bz: 0.18, ex: tgx * 1.25, ez: -0.12, d1: 0.3, d2: 0.16, p1: 0.12, p2: 0.04, sh: 0.2, toPlayer: true, winner: true });
        if (Math.random() < 0.6) say(pick('winner'), 2.2);
      } else {
        const tgx = (rx > 0 ? -1 : 1) * rnd(0.2, 0.85), bz = rnd(0.22, 0.42);
        makeShot({ sx, sz: 1.0, bx: tgx, bz, ex: clamp(tgx * 1.1, -1.1, 1.1), ez: -0.12, d1: 0.5, d2: 0.34, p1: 0.22, p2: 0.09, sh: 0.2, toPlayer: true });
      }
    }

    // ---------- scoring ----------
    function award(who) {
      pts[who]++;
      let gameWon = -1;
      if (tb) {
        tbTotal++;
        if (pts[who] >= 7 && pts[who] - pts[1 - who] >= 2) gameWon = who;
        else serverPlayer = tbFirst !== (Math.floor((tbTotal + 1) / 2) % 2 === 1);
      } else if (pts[who] >= 4 && pts[who] - pts[1 - who] >= 2) gameWon = who;
      if (gameWon < 0) return -1;
      games[who]++; pts = [0, 0];
      const g = games;
      if ((g[who] >= 6 && g[who] - g[1 - who] >= 2) || g[who] === 7) { setOver = true; tb = false; return who; }
      if (!tb) serverPlayer = !serverPlayer;
      tb = false;
      if (g[0] === 6 && g[1] === 6) { tb = true; tbTotal = 0; tbFirst = serverPlayer; }
      return who;
    }
    function pointOver(who, reason) {
      ball.vis = false; shot = null;
      const gw = award(who);
      updateScore();
      state = 'pointOver'; stTimer = 1.7;
      if (setOver) { stTimer = 1.2; showBanner('GAME, SET, MATCH!', 1.2); return; }
      if (gw >= 0) { showBanner(`GAME ${gw === 1 ? 'BEJBISEK' : 'PRINCIPESSA'}! ${games[1]}–${games[0]}`, 1.6); say(pick('game'), 2.6); }
      else { showBanner(scoreText(), 1.4); say(reason === 'winner' ? pick('winner') : pick('point'), 2.6); }
    }
    function nextPoint() {
      rallyHits = 0; ball.vis = false; shot = null; waitT = 0; tossT = 0; serveReq = false;
      if (serverPlayer) {
        state = 'serveWait';
        showBanner('Tap to serve 🎾', 2.5, true);
        say(pick('serve'), 2.4);
      } else {
        state = 'botServe'; stTimer = 0;
        say(pick('bserve'), 2);
      }
    }

    // ---------- overlays ----------
    function showIntro() {
      state = 'intro'; overlay.hidden = false;
      overlay.innerHTML = `<div class="d21-card">
        <h3>🎾 The Big Match</h3>
        <p>In real life you're <b>number 60 in Poland</b> and you crush me… <i>(allegedly!)</i></p>
        <p>But online, <b>Bejbisek never loses a single point</b>. 😎<br><span class="sm">Real life: you win. Online: I win. Zasady są proste, misiu.</span></p>
        <p class="sm">One full set, real rules: 15-30-40, advantages, tie-break.<br>Drag your finger to move the racket.</p>
        <button class="d21-btn" type="button">Play! ▶</button></div>`;
      overlay.querySelector('button').onclick = (e) => { e.stopPropagation(); startMatch(); };
    }
    function showEnd() {
      state = 'end'; overlay.hidden = false;
      overlay.innerHTML = `<div class="d21-card">
        <h3>🏆 Game, set, match!</h3>
        <p><b>Bejbisek ${games[1]} – ${games[0]} Principessa</b></p>
        <p>Haha, of course I won… 😏</p>
        <p>…ok, ok, I admit it: in real life you win, number 60 in Poland. <br>But seriously? I'd lose every match just to play with you. ❤️</p>
        <p class="sm">Kocham cię, misiu. Zawsze oddam ci każdy mecz.</p>
        <button class="d21-btn" type="button">Rematch 🎾</button></div>`;
      overlay.querySelector('button').onclick = (e) => { e.stopPropagation(); startMatch(); };
    }
    function startMatch() {
      pts = [0, 0]; games = [0, 0]; tb = false; tbTotal = 0; setOver = false; serverPlayer = false;
      overlay.hidden = true; overlay.innerHTML = '';
      updateScore();
      say(pick('start'), 2.6);
      state = 'pointOver'; stTimer = 1.2;
    }

    // ---------- effects ----------
    function spawnFx(x, y) { fx.push({ x, y, a: 0 }); }

    // ---------- update ----------
    function update(dt) {
      const prev = rx;
      rx += (tx - rx) * Math.min(1, dt * 16);
      rz += (tz - rz) * Math.min(1, dt * 10);
      rvx = lerp(rvx, (rx - prev) / dt, 0.3);
      swing = Math.max(0, swing - dt * 4); botSwing = Math.max(0, botSwing - dt * 4);
      shake = Math.max(0, shake - dt * 25);
      if (bubbleT > 0 && (bubbleT -= dt) <= 0) bubble.classList.remove('on');
      if (bannerT > 0 && (bannerT -= dt) <= 0) banner.classList.remove('on');
      fx.forEach(f => f.a += dt * 3.2); fx = fx.filter(f => f.a < 1);
      snow.forEach(s => { s.y += s.v * dt; s.x += Math.sin(s.y * 9 + s.r) * dt * .02; if (s.y > 1) { s.y = 0; s.x = Math.random(); } });

      switch (state) {
        case 'serveWait':
          ball.vis = true; ball.x = rx; ball.z = rz + 0.02; ball.h = 0.12;
          waitT += dt;
          if (serveReq || waitT > 4) { state = 'toss'; tossT = 0; }
          break;
        case 'toss':
          tossT += dt; ball.vis = true; ball.x = rx; ball.z = rz + 0.02;
          ball.h = 0.12 + 0.38 * Math.sin(Math.PI * Math.min(1, tossT / 0.7));
          if (tossT >= 0.5) { ball.h = 0.4; playerServe(); spawnFx(X(ball.x, ball.z), Y(ball.z) - HO(ball.h, ball.z)); }
          break;
        case 'botServe':
          stTimer += dt; ball.vis = true; ball.x = botX; ball.z = 1.0; ball.h = 0.2;
          if (stTimer >= 0.9) botServe();
          break;
        case 'rally':
          if (shot) stepShot(dt);
          break;
        case 'pointOver':
          stTimer -= dt;
          if (stTimer <= 0) { if (setOver) showEnd(); else nextPoint(); }
          break;
      }
      // bot movement
      if (state === 'rally' && shot && !shot.toPlayer) botX += (ball.x - botX) * Math.min(1, dt * 14);
      else if (state !== 'botServe') botX += (0 - botX) * Math.min(1, dt * 3);

      if (ball.vis) {
        trail.push({ x: X(ball.x, ball.z), y: Y(ball.z) - HO(ball.h, ball.z) });
        if (trail.length > 7) trail.shift();
      } else trail.length = 0;
    }
    function stepShot(dt) {
      shot.t += dt; posShot();
      if (shot.toPlayer) {
        if (!shot.winner && shot.t > shot.d1 && ball.z <= rz + 0.04 && ball.z >= rz - 0.1 &&
            ball.h < 0.32 && Math.abs(ball.x - rx) <= REACH) { playerHit(); return; }
        if (shot.t >= shot.d1 + shot.d2) pointOver(1, shot.winner ? 'winner' : 'miss');
      } else if (shot.t >= shot.d1 + shot.d2) botReturn();
    }

    // ---------- drawing ----------
    const poly = (pts2, fill) => {
      ctx.beginPath();
      pts2.forEach(([x, z], i) => { const px = X(x, z), py = Y(z); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    };
    const line = (x1, z1, x2, z2, w) => {
      ctx.beginPath(); ctx.moveTo(X(x1, z1), Y(z1)); ctx.lineTo(X(x2, z2), Y(z2));
      ctx.lineWidth = w * K; ctx.strokeStyle = '#fff'; ctx.stroke();
    };
    const racket = (cx, cy, ang, sc, col) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.strokeStyle = '#5a1a24'; ctx.lineWidth = 3 * sc; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16 * sc); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -10 * sc, 9 * sc, 13 * sc, 0, 0, 7);
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3 * sc; ctx.stroke();
      ctx.restore();
    };
    function drawBall() {
      if (!ball.vis) return;
      const r = 6.5 * S(ball.z), px = X(ball.x, ball.z), gy = Y(ball.z), by = gy - HO(ball.h, ball.z) - r;
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.beginPath(); ctx.ellipse(px, gy, r * 1.1, r * .4, 0, 0, 7); ctx.fill();
      trail.forEach((t, i) => {
        ctx.fillStyle = `rgba(246,217,142,${i / trail.length * 0.35})`;
        ctx.beginPath(); ctx.arc(t.x, t.y - r, r * (0.4 + i / trail.length * 0.5), 0, 7); ctx.fill();
      });
      ctx.fillStyle = (shot && shot.winner) ? '#ff8a5c' : '#e8f05a';
      ctx.beginPath(); ctx.arc(px, by, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, r * .22);
      ctx.beginPath(); ctx.arc(px, by, r * .7, 0.5, 2.4); ctx.stroke();
    }
    function drawNet() {
      const z = 0.5, s = S(z), nh = HO(0.09, z), xl = X(-1.12, z), xr = X(1.12, z), yb = Y(z);
      ctx.fillStyle = 'rgba(0,0,0,.16)';
      ctx.beginPath(); ctx.moveTo(xl, yb); ctx.lineTo(xr, yb); ctx.lineTo(X(1.12, .44), Y(.44)); ctx.lineTo(X(-1.12, .44), Y(.44)); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(xl, yb - nh, xr - xl, nh);
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1;
      for (let x = xl; x < xr; x += 7 * K) { ctx.beginPath(); ctx.moveTo(x, yb - nh); ctx.lineTo(x, yb); ctx.stroke(); }
      ctx.fillStyle = '#fff'; ctx.fillRect(xl, yb - nh - 1.5 * s, xr - xl, 3 * s);
      ctx.fillStyle = '#8a1b2a'; ctx.fillRect(xl - 2 * s, yb - nh - 3 * s, 4 * s, nh + 4 * s); ctx.fillRect(xr - 2 * s, yb - nh - 3 * s, 4 * s, nh + 4 * s);
    }
    function drawBot() {
      const z = 1.06, px = X(botX, z), py = Y(z), sc = S(z) * 1.05;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(px, py, 16 * sc, 5 * sc, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3a2a30'; ctx.lineWidth = 5 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px - 6 * sc, py - 24 * sc); ctx.lineTo(px - 8 * sc, py); ctx.moveTo(px + 6 * sc, py - 24 * sc); ctx.lineTo(px + 8 * sc, py); ctx.stroke();
      ctx.fillStyle = '#d62839'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px - 14 * sc, py - 54 * sc, 28 * sc, 34 * sc, 8 * sc) : ctx.rect(px - 14 * sc, py - 54 * sc, 28 * sc, 34 * sc); ctx.fill();
      const ang = -0.5 + botSwing * 1.6;
      ctx.strokeStyle = '#d62839'; ctx.lineWidth = 5 * sc; ctx.beginPath(); ctx.moveTo(px + 12 * sc, py - 48 * sc); ctx.lineTo(px + 22 * sc, py - 38 * sc); ctx.stroke();
      racket(px + 24 * sc, py - 38 * sc, ang, sc, '#f6d98e');
      ctx.fillStyle = '#f5d0b0'; ctx.beginPath(); ctx.arc(px, py - 66 * sc, 11 * sc, 0, 7); ctx.fill();
      ctx.fillStyle = '#222'; ctx.fillRect(px - 9 * sc, py - 69 * sc, 8 * sc, 4 * sc); ctx.fillRect(px + 1 * sc, py - 69 * sc, 8 * sc, 4 * sc);
      ctx.strokeStyle = '#8a1b2a'; ctx.lineWidth = 1.6 * sc; ctx.beginPath(); ctx.arc(px, py - 62 * sc, 5 * sc, 0.2, 2.9); ctx.stroke();
      ctx.fillStyle = '#d62839'; ctx.beginPath(); ctx.moveTo(px - 11 * sc, py - 72 * sc); ctx.lineTo(px + 11 * sc, py - 72 * sc); ctx.lineTo(px + 14 * sc, py - 92 * sc); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(px - 12 * sc, py - 74 * sc, 24 * sc, 4 * sc);
      ctx.beginPath(); ctx.arc(px + 14 * sc, py - 92 * sc, 3.6 * sc, 0, 7); ctx.fill();
    }
    function drawPlayer() {
      const px = X(rx, rz), py = Y(rz), sc = S(rz), hw = HW(rz);
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.ellipse(px, py, REACH * hw, 9 * sc, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(px, py, 17 * sc, 5 * sc, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#f5d0b0'; ctx.lineWidth = 5 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px - 6 * sc, py - 26 * sc); ctx.lineTo(px - 8 * sc, py); ctx.moveTo(px + 6 * sc, py - 26 * sc); ctx.lineTo(px + 8 * sc, py); ctx.stroke();
      ctx.fillStyle = '#fff9f2'; ctx.beginPath(); ctx.moveTo(px - 11 * sc, py - 24 * sc); ctx.lineTo(px + 11 * sc, py - 24 * sc); ctx.lineTo(px + 14 * sc, py - 30 * sc); ctx.lineTo(px - 14 * sc, py - 30 * sc); ctx.fill();
      ctx.fillStyle = '#f2b0bd'; ctx.beginPath(); ctx.moveTo(px - 13 * sc, py - 58 * sc); ctx.lineTo(px + 13 * sc, py - 58 * sc); ctx.lineTo(px + 11 * sc, py - 28 * sc); ctx.lineTo(px - 11 * sc, py - 28 * sc); ctx.fill();
      const ang = 0.5 - swing * 2.2, hx = px + 15 * sc - swing * 6 * sc;
      ctx.strokeStyle = '#f5d0b0'; ctx.lineWidth = 4.5 * sc; ctx.beginPath(); ctx.moveTo(px + 11 * sc, py - 54 * sc); ctx.lineTo(hx + 4 * sc, py - 40 * sc); ctx.stroke();
      racket(hx + 6 * sc, py - 40 * sc, ang, sc * 1.15, '#8a1b2a');
      ctx.fillStyle = '#6b3f2a'; ctx.beginPath(); ctx.arc(px, py - 68 * sc, 11.5 * sc, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(px - 11 * sc + Math.sin(performance.now() / 150) * 2 * sc, py - 58 * sc, 4 * sc, 9 * sc, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#d62839'; ctx.fillRect(px - 11 * sc, py - 77 * sc, 22 * sc, 3.5 * sc);
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      if (shake > 0) ctx.translate(rnd(-shake, shake) * .4, rnd(-shake, shake) * .4);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#b6dcae'); g.addColorStop(1, '#7fb584');
      ctx.fillStyle = g; ctx.fillRect(-10, -10, W + 20, H + 20);
      poly([[-1.3, -0.25], [1.3, -0.25], [1.3, 1.2], [-1.3, 1.2]], '#3f73a0');
      poly([[-1, 0], [1, 0], [1, 1], [-1, 1]], '#5f98c6');
      poly([[-1, .23], [1, .23], [1, .77], [-1, .77]], '#6aa3d0');
      line(-1, 0, 1, 0, 2.2); line(-1, 1, 1, 1, 2.2); line(-1, 0, -1, 1, 2.2); line(1, 0, 1, 1, 2.2);
      line(-1, .23, 1, .23, 2); line(-1, .77, 1, .77, 2); line(0, .23, 0, .77, 2);
      drawBot();
      if (ball.z > 0.5) drawBall();
      drawNet();
      if (ball.z <= 0.5) drawBall();
      drawPlayer();
      fx.forEach(f => {
        ctx.strokeStyle = `rgba(246,217,142,${1 - f.a})`; ctx.lineWidth = 3 * K;
        ctx.beginPath(); ctx.arc(f.x, f.y, (6 + f.a * 26) * K, 0, 7); ctx.stroke();
      });
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      snow.forEach(s => { ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r * K, 0, 7); ctx.fill(); });
      ctx.restore();
    }
    function frame(ts) {
      if (destroyed) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
      update(dt); draw();
    }

    // ---------- input ----------
    let pressing = false;
    const setTarget = (e) => {
      const r = cv.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width * W, py = (e.clientY - r.top) / r.height * H;
      tx = clamp((px - W / 2) / HW(0), -1.05, 1.05);
      tz = lerp(0.18, 0.0, clamp((py - 0.6 * H) / (0.3 * H), 0, 1));
    };
    const onDown = (e) => {
      pressing = true;
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      setTarget(e); e.preventDefault();
    };
    const onMove = (e) => { if (pressing || e.pointerType === 'mouse') setTarget(e); if (pressing) e.preventDefault(); };
    const onUp = () => { if (pressing && state === 'serveWait') serveReq = true; pressing = false; };
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);

    // ---------- sizing ----------
    const resize = () => {
      const r = court.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; K = W / 360;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    };
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(court); }
    window.addEventListener('resize', resize);
    resize();

    updateScore();
    showIntro();
    raf = requestAnimationFrame(frame);

    return {
      destroy() {
        destroyed = true;
        cancelAnimationFrame(raf);
        cv.removeEventListener('pointerdown', onDown);
        cv.removeEventListener('pointermove', onMove);
        cv.removeEventListener('pointerup', onUp);
        cv.removeEventListener('pointercancel', onUp);
        window.removeEventListener('resize', resize);
        if (ro) ro.disconnect();
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }
    };
  }

  window.Day21Game = { mount };
  window.Day21Extra = window.Day21Game;
})();
