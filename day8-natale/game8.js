(() => {
  'use strict';

  const CURIOS = [
    { ic: '🧹', t: 'The Befana', d: "On the night of 5 January a kind old witch flies in on a broom and fills stockings with sweets. Naughty children get <b>carbone</b>: nowadays it's black sugar candy, once it was real coal or ashes." },
    { ic: '🐟', t: 'The Vigilia "di magro"', d: "Christmas Eve is a meat-free feast. In Naples the star is the <b>capitone</b> (a big eel), while in many families the table counts seven, nine, or even thirteen dishes." },
    { ic: '🪈', t: 'The zampognari', d: "Shepherds from the mountains of Abruzzo, Molise and Lazio come down to the towns in December, playing bagpipes (<b>zampogne</b>) in front of nativity scenes. When you hear them, Christmas has truly started." }
  ];

  const QUIZ = [
    { q: "On the night of 12 to 13 December, in cities like Verona, Brescia and Bergamo, who brings gifts to the children?",
      o: ['The Befana', 'Santa Lucia', 'Saint Nicholas', 'Baby Jesus'], a: 1,
      f: "Santa Lucia arrives by donkey, and children leave carrots and hay for it. Verona, by the way, is also the birthplace of pandoro. Foreshadowing!" },
    { q: "Which dish is the traditional centrepiece of a Neapolitan Christmas Eve dinner?",
      o: ['Cotechino with lentils', 'Roast lobster', 'Capitone (eel)', 'Tuna carpaccio'], a: 2,
      f: "Cotechino and lentils belong to New Year's Eve instead (lentils = coins!). The eel's winding shape is said to symbolise the defeated serpent." },
    { q: "Who is credited with staging the very first nativity scene, in Greccio in 1223?",
      o: ['Saint Anthony of Padua', 'Saint Benedict', 'Saint Francis of Assisi', 'Saint Ambrose'], a: 2,
      f: "Francis used a real ox, a real donkey and real hay, no statues at all. The first presepe was a living one." },
    { q: 'What does the old Italian saying "L\'Epifania tutte le feste porta via" mean?',
      o: ['Epiphany carries all the holidays away', 'Epiphany brings every gift at once', 'After Epiphany the snow melts away', 'Epiphany washes away every sin'], a: 0,
      f: "Epiphany (6 January) closes the holiday season. The saying is often finished with a little rhyme about the Befana taking the party with her." },
    { q: 'What is the meaning of the proverb "Natale con i tuoi, Pasqua con chi vuoi"?',
      o: ['Christmas is for gifts, Easter for chocolate', 'Christmas with your family, Easter with whoever you like', 'Christmas in winter, Easter in spring', 'Christmas at home, Easter always at church'], a: 1,
      f: "Christmas belongs to family and Easter to friends. And yes, I know our family table is split across two countries. That's why I built this calendar." }
  ];

  const GOOD = ["Bravissima! Your brain is as golden as a fresh panettone!", "Correct! Even the Befana would give you a gold star!", "Spot on! You'd be a legend at any Italian dinner table!", "Brilliant! Italy's grandmothers just nodded in approval.", "Yes! Smart, beautiful and good at trivia. Unfair, really."];
  const BAD = ["Oops! Even nonna gets this one wrong sometimes. Almost!", "Not this time, but you're still my favourite elf.", "Close, close! The Befana will forgive you. Probably.", "A tiny stumble, no coal for you! Only sweet coal.", "Wrong, but adorable. Now you know something new!"];

  const BANNERS = [
    "You're tapping faster than an Italian nonna rolling fresh pasta!",
    "Incredible speed! The whole piazza is cheering for you!",
    "Don't slow down now, Christmas glory is yours!",
    "Unstoppable! Even Santa's elves couldn't keep up with those fingers!",
    "Pure holiday magic! Keep going, you're crushing it!",
    "Those thumbs deserve a Michelin star!",
    "Zampognari are playing your victory song!",
    "Faster, faster! The oven is on fire (in a good way)!"
  ];
  const THRESH = [
    [20, "20 taps! The dough is rising beautifully!"],
    [50, "50 taps! You're a one-person Christmas market!"],
    [80, "80 taps! Milan and Verona are both holding their breath!"],
    [110, "110 taps! Santa just asked for your autograph!"],
    [140, "140+ taps! This is officially a Christmas miracle!"]
  ];

  const TEAMS = {
    panettone: { name: 'Panettone', tag: 'The Milanese Classic: raisins, candied citrus & golden dome', title: 'Official Ambassador of Team Panettone', blurb: 'Honoris causa in Candied Citrus and Golden Domes' },
    pandoro: { name: 'Pandoro', tag: 'The Veronese Star: vanilla clouds & powdered sugar snowstorm', title: 'Official Ambassador of Team Pandoro', blurb: 'Honoris causa in Vanilla Clouds and Snowstorm Management' }
  };

  const svgPanettone = `<svg viewBox="0 0 120 110" aria-hidden="true"><path d="M22 98 L28 52 Q60 -8 92 52 L98 98 Z" fill="#d9993f" stroke="#8a5a1c" stroke-width="3"/><path d="M34 52 Q60 12 86 52" fill="none" stroke="#f6d98e" stroke-width="5" opacity=".8"/><g fill="#6b3b17"><circle cx="48" cy="60" r="3.5"/><circle cx="70" cy="48" r="3.5"/><circle cx="62" cy="72" r="3.5"/><circle cx="40" cy="80" r="3.5"/><circle cx="80" cy="76" r="3.5"/></g><g fill="#f4b940"><rect x="54" y="38" width="7" height="5" rx="2"/><rect x="73" y="62" width="7" height="5" rx="2"/><rect x="45" y="68" width="7" height="5" rx="2"/></g><rect x="18" y="88" width="84" height="14" rx="4" fill="#d62839"/><path d="M18 95 H102" stroke="#f6d98e" stroke-width="3" stroke-dasharray="6 5"/></svg>`;
  const svgPandoro = `<svg viewBox="0 0 120 110" aria-hidden="true"><path d="M30 100 L22 48 L36 52 L40 30 L52 42 L60 22 L68 42 L80 30 L84 52 L98 48 L90 100 Z" fill="#f3d994" stroke="#b58a3a" stroke-width="3" stroke-linejoin="round"/><path d="M22 48 L36 52 L40 30 L52 42 L60 22 L68 42 L80 30 L84 52 L98 48" fill="#fff" opacity=".95"/><path d="M60 22 L60 100 M40 30 L44 100 M80 30 L76 100" stroke="#d9b45a" stroke-width="2" opacity=".6"/><g fill="#fff"><circle cx="45" cy="70" r="3"/><circle cx="72" cy="64" r="2.5"/><circle cx="58" cy="84" r="3"/><circle cx="82" cy="86" r="2.5"/><circle cx="36" cy="88" r="2.5"/></g></svg>`;

  function mount(container, opts = {}) {
    const timers = new Set();
    const T = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
    let loop = null;
    let running = false;
    let destroyed = false;
    const pick = a => a[Math.floor(Math.random() * a.length)];

    const root = document.createElement('div');
    root.className = 'd8-root';
    root.innerHTML = `<div class="d8-snow"></div><div class="d8-stage"></div>`;
    container.appendChild(root);
    const snow = root.querySelector('.d8-snow');
    const stage = root.querySelector('.d8-stage');

    const flakes = ['❄', '❅', '✦', '❆'];
    for (let i = 0; i < 22; i++) {
      const f = document.createElement('span');
      f.className = 'd8-flake';
      f.textContent = pick(flakes);
      f.style.left = (Math.random() * 100) + '%';
      f.style.fontSize = (8 + Math.random() * 12) + 'px';
      f.style.animationDuration = (7 + Math.random() * 9) + 's';
      f.style.animationDelay = (-Math.random() * 12) + 's';
      f.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
      snow.appendChild(f);
    }

    const head = (title, sub) => `<div class="d8-garland">🎄 ✨ 🕯️ ✨ 🎄</div><h2 class="d8-title">${title}</h2><p class="d8-sub">${sub}</p>`;

    /* ---------------- PHASE 1 ---------------- */
    let qi = 0, score = 0;
    const results = [];

    function renderPhase1() {
      stage.innerHTML = head('Secret Traditions of an Italian Christmas', 'Three little secrets, then five tricky questions. Ready, my love?') +
        `<div class="d8-card"><h3>🎁 Did you know?</h3>${CURIOS.map(c => `<div class="d8-curio"><span class="ic">${c.ic}</span><p><b>${c.t}.</b> ${c.d}</p></div>`).join('')}</div>
         <div class="d8-card" id="d8quiz"></div>`;
      renderQuestion();
    }

    function renderQuestion() {
      const box = stage.querySelector('#d8quiz');
      if (!box) return;
      const item = QUIZ[qi];
      const dots = QUIZ.map((_, i) => `<span class="d8-dot ${results[i] === true ? 'ok' : results[i] === false ? 'ko' : i === qi ? 'on' : ''}"></span>`).join('');
      box.innerHTML = `<h3>🕵️ The Italian Christmas Mastermind</h3>
        <div class="d8-qhead"><span>Question ${qi + 1} of ${QUIZ.length}</span><span class="d8-dots">${dots}</span></div>
        <div class="d8-q">${item.q}</div>
        <div class="d8-opts">${item.o.map((o, i) => `<button type="button" class="d8-opt" data-i="${i}">${o}</button>`).join('')}</div>
        <div class="d8-fbslot"></div>`;
      box.querySelectorAll('.d8-opt').forEach(btn => {
        btn.onclick = (e) => { e.stopPropagation(); answer(box, item, +btn.dataset.i); };
      });
    }

    function answer(box, item, i) {
      const ok = i === item.a;
      results[qi] = ok;
      if (ok) score++;
      box.querySelectorAll('.d8-opt').forEach((b, k) => {
        b.disabled = true;
        if (k === item.a) b.classList.add('ok');
        else if (k === i) b.classList.add('ko');
      });
      const last = qi === QUIZ.length - 1;
      box.querySelector('.d8-fbslot').innerHTML = `<div class="d8-fb ${ok ? 'good' : ''}">${ok ? '✅ ' + pick(GOOD) : '💛 ' + pick(BAD)}<span class="dyk">Did you know? ${item.f}</span></div>
        ${last ? `<button type="button" class="d8-btn gold" id="d8unlock">Unlock the Ultimate Italian Debate: Panettone vs Pandoro! 🥇</button>`
               : `<button type="button" class="d8-btn" id="d8next">Next question ›</button>`}`;
      const dotsEl = box.querySelectorAll('.d8-dot');
      if (dotsEl[qi]) { dotsEl[qi].className = 'd8-dot ' + (ok ? 'ok' : 'ko'); }
      const nxt = box.querySelector('#d8next');
      if (nxt) nxt.onclick = (e) => { e.stopPropagation(); qi++; renderQuestion(); };
      const unl = box.querySelector('#d8unlock');
      if (unl) unl.onclick = (e) => { e.stopPropagation(); renderTeams(); };
    }

    /* ---------------- PHASE 2 ---------------- */
    let team = 'panettone';
    let me = 0, bot = 0, t0 = 0, lastMsgAt = 0, nextThresh = 0, bannerIdx = 0, lastTick = 0;
    const DURATION = 25;

    function renderTeams() {
      stage.innerHTML = head('The Great Italian Christmas Clash', `You scored ${score}/${QUIZ.length}. Now pick a side. There is no neutral zone at an Italian table.`) +
        `<div class="d8-teams">
          <button type="button" class="d8-team" data-t="panettone">${svgPanettone}<b>Team Panettone</b><i>${TEAMS.panettone.tag}</i></button>
          <button type="button" class="d8-team" data-t="pandoro">${svgPandoro}<b>Team Pandoro</b><i>${TEAMS.pandoro.tag}</i></button>
        </div>`;
      stage.querySelectorAll('.d8-team').forEach(b => {
        b.onclick = (e) => { e.stopPropagation(); team = b.dataset.t; countdown(); };
      });
    }

    function countdown() {
      stage.innerHTML = head(`Team ${TEAMS[team].name}`, 'Hands ready. Thumbs ready. Oven ready.') + `<div class="d8-count" id="d8cd">3</div>`;
      const seq = ['2', '1', 'BAKE!'];
      let k = 0;
      const step = () => {
        if (destroyed) return;
        const el = stage.querySelector('#d8cd');
        if (!el) return;
        el.textContent = seq[k];
        el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
        k++;
        if (k < seq.length) T(step, 800);
        else T(startPlay, 650);
      };
      T(step, 800);
    }

    function startPlay() {
      me = 0; bot = 0; nextThresh = 0; bannerIdx = 0;
      const svg = team === 'panettone' ? svgPanettone : svgPandoro;
      stage.innerHTML = `<div class="d8-hud"><span>⏱️ <b id="d8t">25.0</b>s</span><span>👆 <b id="d8me">0</b></span><span>🤖 <b id="d8bot">0</b></span></div>
        <div class="d8-tug"><div class="a" id="d8bar"></div><div class="b"></div><div class="mark" id="d8mark"></div></div>
        <div class="d8-tugl"><span>🍞 Panettone</span><span>Pandoro ⭐</span></div>
        <div class="d8-banner" id="d8ban">Tap tap tap! Show Italy what you've got!</div>
        <button type="button" class="d8-tap" id="d8tap" aria-label="Tap as fast as you can">${svg}<span class="lbl">TAP! TAP! TAP!</span></button>`;
      const tap = stage.querySelector('#d8tap');
      const onTap = (e) => {
        if (!running) return;
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        me++;
        tap.classList.add('bump');
        T(() => tap.classList.remove('bump'), 70);
        sparkle(tap, e);
        updateUI();
        checkMessages();
      };
      tap.addEventListener('pointerdown', onTap);
      tap.addEventListener('click', (e) => { e.stopPropagation(); if (e.detail === 0) onTap(e); }); // keyboard
      running = true;
      t0 = performance.now(); lastTick = t0; lastMsgAt = t0;
      loop = setInterval(tick, 100);
    }

    function sparkle(tap, e) {
      const r = tap.getBoundingClientRect();
      const x = (e && e.clientX ? e.clientX - r.left : r.width / 2);
      const y = (e && e.clientY ? e.clientY - r.top : r.height / 2);
      for (let i = 0; i < 3; i++) {
        const s = document.createElement('span');
        s.className = 'd8-spark';
        s.textContent = pick(['✨', '❄', '⭐', '✦']);
        s.style.left = x + 'px'; s.style.top = y + 'px';
        s.style.setProperty('--sx', (Math.random() * 90 - 45) + 'px');
        s.style.setProperty('--sy', (-30 - Math.random() * 60) + 'px');
        tap.appendChild(s);
        T(() => s.remove(), 620);
      }
    }

    function setBanner(txt) {
      const b = stage.querySelector('#d8ban');
      if (!b) return;
      b.textContent = txt;
      b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
      lastMsgAt = performance.now();
    }

    function checkMessages() {
      if (nextThresh < THRESH.length && me >= THRESH[nextThresh][0]) {
        setBanner(THRESH[nextThresh][1]);
        nextThresh++;
      }
    }

    function updateUI() {
      const q = id => stage.querySelector(id);
      const el = (performance.now() - t0) / 1000;
      const tEl = q('#d8t'); if (!tEl) return;
      tEl.textContent = Math.max(0, DURATION - el).toFixed(1);
      q('#d8me').textContent = me;
      q('#d8bot').textContent = Math.floor(bot);
      const mine = me, theirs = Math.floor(bot);
      const pan = team === 'panettone' ? mine : theirs;
      const pand = team === 'panettone' ? theirs : mine;
      const share = (pan + pand) === 0 ? 50 : Math.min(96, Math.max(4, (pan / (pan + pand)) * 100));
      q('#d8bar').style.width = share + '%';
      q('#d8mark').style.left = share + '%';
    }

    function tick() {
      if (!running) return;
      const now = performance.now();
      const dt = Math.min(0.25, (now - lastTick) / 1000);
      lastTick = now;
      const el = (now - t0) / 1000;
      // Competitive bot: wavy rhythm, random bursts, mild rubber-banding
      let rate = 5.9 + 1.5 * Math.sin(el * 1.7) + 0.8 * Math.sin(el * 0.6 + 1);
      if (Math.random() < 0.04) rate += 2.5;
      if (me - bot > 22) rate += 1.4;
      if (bot - me > 25) rate -= 0.8;
      bot += Math.max(3, rate) * dt;
      if (now - lastMsgAt > 3500) { setBanner(BANNERS[bannerIdx % BANNERS.length]); bannerIdx++; }
      updateUI();
      if (el >= DURATION) finish();
    }

    function finish() {
      running = false;
      if (loop) { clearInterval(loop); loop = null; }
      const botFinal = Math.floor(bot);
      const win = me > botFinal;
      const tie = me === botFinal;
      const cps = (me / DURATION).toFixed(1);
      let best = me;
      try {
        const prev = +localStorage.getItem('d8best') || 0;
        best = Math.max(prev, me);
        localStorage.setItem('d8best', String(best));
      } catch (e) { /* storage unavailable */ }
      const T_ = TEAMS[team];
      stage.innerHTML = `<div class="d8-result">
        ${head(win ? 'VICTORY! 🏆' : tie ? 'A perfect tie! 🤝' : 'So close! 💛', win ? `Team ${T_.name} rules the piazza!` : 'The rival oven was hot, but you were hotter.')}
        <div class="d8-big">${me} taps</div>
        <div class="d8-stats"><div><b>${cps}</b>taps / second</div><div><b>${botFinal}</b>rival bot</div><div><b>${best}</b>your record</div></div>
        <div class="d8-diploma"><div>🎓📜🎄</div><h4>${T_.title}</h4><p><i>${T_.blurb}</i></p><p>Awarded to the most delightful person in Pobiedziska, for outstanding services to Christmas, desserts and my heart.</p></div>
        <p>${win ? "You didn't just beat the bot, you beat my expectations (which were already sky high)." : "Even losing, you tap with style. Nobody does Christmas chaos better than you."}</p>
        <p><b>Day 8 complete!</b> Eight mornings down, and every single one is better because it's for you. 💌</p>
        <button type="button" class="d8-btn gold" id="d8again">Play Again 🔁</button>
      </div>`;
      stage.querySelector('#d8again').onclick = (e) => { e.stopPropagation(); renderTeams(); };
      confetti();
    }

    function confetti() {
      const cols = ['#f6d98e', '#d62839', '#9fd096', '#fff9f2', '#c9a24b'];
      for (let i = 0; i < 46; i++) {
        const c = document.createElement('span');
        c.className = 'd8-conf';
        c.style.left = (Math.random() * 100) + '%';
        c.style.background = pick(cols);
        c.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
        c.style.animationDuration = (2.2 + Math.random() * 2.4) + 's';
        c.style.animationDelay = (Math.random() * .8) + 's';
        c.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
        root.appendChild(c);
        T(() => c.remove(), 5600);
      }
    }

    renderPhase1();

    return {
      destroy() {
        destroyed = true;
        running = false;
        if (loop) { clearInterval(loop); loop = null; }
        timers.forEach(id => clearTimeout(id));
        timers.clear();
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  const api = { mount };
  window.Day8Activity = api;
  window.Day8Extra = api;
})();