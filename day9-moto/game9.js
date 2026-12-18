/* ============================================================
   DAY 9 — MOTO GAMES
   GAME 1: Moto Parts Identification (5 MCQ)
   GAME 2: Rider Reflex Lab (3 rounds)

   HOW TO ADD CUSTOM PHOTOS:
   - In the browser, each question has an "Upload Custom Photo" button.
   - To use fixed images instead: drop files like
       day9-moto/part-caliper.jpg, day9-moto/part-sprocket.jpg,
       day9-moto/part-fork.jpg, day9-moto/part-clutch.jpg,
       day9-moto/part-swingarm.jpg
     and set the corresponding `defaultSrc` in QUIZ_DATA below.
     Leave `defaultSrc` empty to keep the built-in SVG placeholder.
   ============================================================ */
(() => {
  'use strict';

  const DIR = 'day9-moto/';

  /* ---------- SVG PLACEHOLDERS (clean line-art of each part) ---------- */
  const SVG = {
    caliper: `
      <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="90" cy="70" r="48" fill="none" stroke="#f6d98e" stroke-width="3" stroke-dasharray="4 6" opacity=".35"/>
        <circle cx="90" cy="70" r="38" fill="#2a2a2e" stroke="#fbf3e6" stroke-width="3"/>
        <circle cx="90" cy="70" r="10" fill="#f6d98e"/>
        <path d="M132 40 q22 30 0 60 q10 8 20 4 q14 -34 0 -68 q-10 -4 -20 4z" fill="#d62839" stroke="#fbf3e6" stroke-width="2"/>
        <rect x="120" y="52" width="10" height="36" rx="3" fill="#8a1b2a"/>
      </svg>`,
    sprocket: `
      <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g transform="translate(100,70)">
          <circle r="52" fill="#2a2a2e" stroke="#fbf3e6" stroke-width="3"/>
          <circle r="14" fill="#1a1a1d" stroke="#f6d98e" stroke-width="3"/>
          ${Array.from({length: 14}).map((_, i) => {
            const a = (i * 360 / 14) * Math.PI / 180;
            const x = Math.cos(a) * 60, y = Math.sin(a) * 60;
            return `<rect x="${x-4}" y="${y-6}" width="8" height="12" rx="2" fill="#d62839" transform="rotate(${i*360/14} ${x} ${y})"/>`;
          }).join('')}
          ${Array.from({length: 6}).map((_, i) => {
            const a = (i * 360 / 6) * Math.PI / 180;
            const x = Math.cos(a) * 32, y = Math.sin(a) * 32;
            return `<circle cx="${x}" cy="${y}" r="4" fill="#1a1a1d" stroke="#f6d98e" stroke-width="2"/>`;
          }).join('')}
        </g>
      </svg>`,
    fork: `
      <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="70" y="20" width="12" height="100" rx="4" fill="#2a2a2e" stroke="#fbf3e6" stroke-width="2"/>
        <rect x="118" y="20" width="12" height="100" rx="4" fill="#2a2a2e" stroke="#fbf3e6" stroke-width="2"/>
        <rect x="62" y="18" width="76" height="14" rx="4" fill="#d62839" stroke="#fbf3e6" stroke-width="2"/>
        <rect x="62" y="108" width="76" height="10" rx="3" fill="#8a1b2a"/>
        <circle cx="76" cy="118" r="6" fill="#1a1a1d" stroke="#f6d98e" stroke-width="2"/>
        <circle cx="124" cy="118" r="6" fill="#1a1a1d" stroke="#f6d98e" stroke-width="2"/>
        <path d="M60 32 q-18 4 -18 20" fill="none" stroke="#f6d98e" stroke-width="2"/>
      </svg>`,
    clutch: `
      <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M30 90 q60 -30 140 -20" fill="none" stroke="#fbf3e6" stroke-width="4" stroke-linecap="round"/>
        <path d="M40 88 q10 -30 30 -44" fill="none" stroke="#d62839" stroke-width="6" stroke-linecap="round"/>
        <circle cx="40" cy="88" r="7" fill="#1a1a1d" stroke="#f6d98e" stroke-width="2"/>
        <circle cx="70" cy="44" r="9" fill="#f6d98e"/>
        <text x="80" y="48" fill="#fbf3e6" font-family="sans-serif" font-size="11">CLUTCH</text>
        <path d="M110 96 l20 -20" stroke="#8a1b2a" stroke-width="4" stroke-linecap="round"/>
        <text x="140" y="112" fill="#8a8a92" font-family="sans-serif" font-size="9">bar →</text>
      </svg>`,
    swingarm: `
      <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M50 30 L160 90" stroke="#fbf3e6" stroke-width="10" stroke-linecap="round"/>
        <path d="M50 30 L120 60 L160 90" fill="none" stroke="#d62839" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="50" cy="30" r="10" fill="#1a1a1d" stroke="#f6d98e" stroke-width="2"/>
        <circle cx="160" cy="90" r="10" fill="#1a1a1d" stroke="#f6d98e" stroke-width="2"/>
        <circle cx="160" cy="90" r="4" fill="#f6d98e"/>
        <text x="20" y="20" fill="#8a8a92" font-family="sans-serif" font-size="9">frame</text>
        <text x="150" y="115" fill="#8a8a92" font-family="sans-serif" font-size="9">wheel</text>
      </svg>`
  };

  /* ---------- QUIZ DATA ---------- */
  const QUIZ_DATA = [
    {
      id: 1,
      title: '',
      question: 'What component clamps onto the brake disc to slow down the front wheel?',
      options: ['Brake Caliper', 'Sprocket Carrier', 'Throttle Body', 'Swingarm Pivot'],
      correct: 0,
      explanation: 'The brake caliper houses the pistons and brake pads that squeeze the rotor when you pull the front brake lever.',
      svg: SVG.caliper,
      defaultSrc:  DIR + 'Brake Caliper.webp'
    },
    {
      id: 2,
      title: '',
      question: 'Which toothed component attaches to the rear wheel hub and works with the chain to transfer power?',
      options: ['Fork Tube', 'Rear Sprocket', 'Radiator Cap', 'Clutch Master Cylinder'],
      correct: 1,
      explanation: 'Power travels from the engine to the front sprocket, along the drive chain, and into the rear sprocket to spin the wheel.',
      svg: SVG.sprocket,
      defaultSrc: DIR + 'rear-sprocket.jpg'
    },
    {
      id: 3,
      title: '',
      question: 'What part absorbs road bumps at the front and connects the handlebar/triple clamps to the front axle?',
      options: ['Front Fork', 'Footpeg Bracket', 'Muffler Baffle', 'Battery Terminal'],
      correct: 0,
      explanation: 'Telescopic or upside-down front forks use springs and damping oil to keep the front tire planted over rough asphalt.',
      svg: SVG.fork,
      defaultSrc: DIR + 'front-fork.jpg'
    },
    {
      id: 4,
      title: '',
      question: 'Which lever on the left side of the handlebar disengages the engine from the gearbox so you can shift gears smoothly?',
      options: ['Front Brake Lever', 'Clutch Lever', 'Kill Switch', 'Rear Shock Preload Collar'],
      correct: 1,
      explanation: 'Pulling the clutch lever separates the clutch plates, letting you change gears cleanly without stalling the engine.',
      svg: SVG.clutch,
      defaultSrc: DIR + 'clutch-lever.jpg'
    },
    {
      id: 5,
      title: '',
      question: 'Which pivoting component connects the motorcycle frame to the rear wheel axle and controls rear wheel travel?',
      options: ['Swingarm', 'Fairing Stay', 'Fuel Petcock', 'Headlight Bezel'],
      correct: 0,
      explanation: 'The swingarm pivots on bearings near the frame and works together with the rear shock absorber to handle acceleration and bumps.',
      svg: SVG.swingarm,
      defaultSrc: DIR + 'swingarm.jpg'
    }
  ];

  /* ---------- STATE ---------- */
  const state = {
    container: null,
    timers: [],
    cleanupFns: [],
    audioCtx: null,
    muted: false,
    currentView: 'menu', // 'menu' | 'quiz' | 'quiz-summary' | 'reflex' | 'reflex-summary'
    quiz: null,
    reflex: null
  };

  const setTimer = (fn, ms) => {
    const t = setTimeout(fn, ms);
    state.timers.push(t);
    return t;
  };
  const clearAllTimers = () => {
    state.timers.forEach(t => clearTimeout(t));
    state.timers = [];
  };
  const onCleanup = (fn) => { state.cleanupFns.push(fn); };
  const runCleanup = () => {
    clearAllTimers();
    state.cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
    state.cleanupFns = [];
    if (state.audioCtx && state.audioCtx.state !== 'closed') {
      try { state.audioCtx.close(); } catch (e) {}
    }
    state.audioCtx = null;
  };

  /* ---------- AUDIO (Web Audio API) ---------- */
  const getAudioCtx = () => {
    if (!state.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) state.audioCtx = new AC();
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      state.audioCtx.resume().catch(() => {});
    }
    return state.audioCtx;
  };

  const playBeep = (freq = 880, dur = 0.12, vol = 0.25) => {
    if (state.muted) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  };

  const vibrate = (pattern) => {
    if (navigator.vibrate) { try { navigator.vibrate(pattern); } catch (e) {} }
  };

  /* ---------- HELPERS ---------- */
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const shuffled = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ============================================================
     VIEW: MENU
     ============================================================ */
  const renderMenu = () => {
    state.currentView = 'menu';
    const c = state.container;
    c.innerHTML = '';

    const wrap = el('div', 'd9-menu');
    wrap.appendChild(el('h2', 'd9-menu-title', 'Choose Your Ride'));
    wrap.appendChild(el('p', 'd9-menu-sub', 'Two games. One machine. Zero excuses. Pick your lane.'));

    const cards = el('div', 'd9-menu-grid');

    const quizCard = el('button', 'd9-menu-card', `
      <div class="d9-menu-badge">GAME 1</div>
      <div class="d9-menu-card-title">Moto Parts Identification</div>
      <div class="d9-menu-card-desc">5 questions. 4 options each. Prove you know what's under the tank.</div>
      <div class="d9-menu-card-cta">Start Quiz →</div>
    `);
    quizCard.type = 'button';
    quizCard.addEventListener('click', () => startQuiz());

    const reflexCard = el('button', 'd9-menu-card', `
      <div class="d9-menu-badge">GAME 2</div>
      <div class="d9-menu-card-title">Rider Reflex Lab</div>
      <div class="d9-menu-card-desc">3 rounds. Measure your reflexes in milliseconds. No pressure.</div>
      <div class="d9-menu-card-cta">Enter the Lab →</div>
    `);
    reflexCard.type = 'button';
    reflexCard.addEventListener('click', () => startReflex());

    cards.appendChild(quizCard);
    cards.appendChild(reflexCard);
    wrap.appendChild(cards);
    c.appendChild(wrap);
  };

  /* ============================================================
     GAME 1: QUIZ
     ============================================================ */
  const startQuiz = () => {
    state.currentView = 'quiz';
    state.quiz = {
      index: 0,
      score: 0,
      correctCount: 0,
      answered: false,
      questionStart: 0,
      photoUrls: {},   // index -> objectURL
      results: []      // { correct, points, ms }
    };
    renderQuizQuestion();
  };

  const renderQuizQuestion = () => {
    const q = state.quiz;
    if (q.index >= QUIZ_DATA.length) { renderQuizSummary(); return; }
    const data = QUIZ_DATA[q.index];
    const c = state.container;
    c.innerHTML = '';

    const wrap = el('div', 'd9-quiz');

    // header
    const head = el('div', 'd9-quiz-head');
    head.innerHTML = `
      <div class="d9-quiz-progress">Question ${q.index + 1} / ${QUIZ_DATA.length}</div>
      <div class="d9-quiz-score">Score: ${q.score} pts · ${q.correctCount}/${QUIZ_DATA.length} correct</div>
    `;
    wrap.appendChild(head);

    // progress bar
    const bar = el('div', 'd9-progressbar');
    const fill = el('div', 'd9-progressbar-fill');
    fill.style.width = `${(q.index / QUIZ_DATA.length) * 100}%`;
    bar.appendChild(fill);
    wrap.appendChild(bar);

    // card
    const card = el('div', 'd9-quiz-card');

    // image slot
    const photo = el('div', 'd9-photo-slot');
    const imgWrap = el('div', 'd9-photo-img');
    const uploaded = q.photoUrls[q.index];
    if (uploaded) {
      imgWrap.innerHTML = `<img alt="Part photo" src="${uploaded}">`;
    } else if (data.defaultSrc) {
      imgWrap.innerHTML = `<img alt="Part photo" src="${data.defaultSrc}" onerror="this.parentNode.innerHTML='${data.svg.replace(/'/g, "\\'")}';">`;
    } else {
      imgWrap.innerHTML = data.svg;
    }
    photo.appendChild(imgWrap);
    const uploadBtn = el('button', 'd9-upload-btn', '📷 Upload Custom Photo');
    uploadBtn.type = 'button';
    uploadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        if (q.photoUrls[q.index]) URL.revokeObjectURL(q.photoUrls[q.index]);
        q.photoUrls[q.index] = url;
        imgWrap.innerHTML = `<img alt="Part photo" src="${url}">`;
      };
      input.click();
    });
    photo.appendChild(uploadBtn);
    card.appendChild(photo);

    // title + question
    card.appendChild(el('div', 'd9-q-title', data.title));
    card.appendChild(el('div', 'd9-q-text', data.question));

    // options
    const opts = el('div', 'd9-options');
    const optionEls = [];
    data.options.forEach((opt, i) => {
      const b = el('button', 'd9-option');
      b.type = 'button';
      b.innerHTML = `<span class="d9-opt-letter">${String.fromCharCode(65 + i)}</span><span class="d9-opt-text">${opt}</span>`;
      b.addEventListener('click', () => answerQuestion(i, optionEls, card));
      opts.appendChild(b);
      optionEls.push(b);
    });
    card.appendChild(opts);

    // explanation slot (hidden)
    const expl = el('div', 'd9-explanation hidden');
    card.appendChild(expl);

    // next button slot (hidden)
    const nextSlot = el('div', 'd9-next-slot hidden');
    card.appendChild(nextSlot);

    wrap.appendChild(card);
    c.appendChild(wrap);

    q.answered = false;
    q.questionStart = performance.now();
  };

  const answerQuestion = (choice, optionEls, card) => {
    const q = state.quiz;
    if (q.answered) return;
    q.answered = true;

    const data = QUIZ_DATA[q.index];
    const ms = Math.round(performance.now() - q.questionStart);
    const correct = choice === data.correct;

    optionEls.forEach((b, i) => {
      b.disabled = true;
      if (i === data.correct) b.classList.add('correct');
      if (i === choice && !correct) b.classList.add('wrong');
    });

    let points = 0;
    if (correct) {
      points = 100;
      if (ms < 5000) points += 50;
      else if (ms < 10000) points += 25;
      q.score += points;
      q.correctCount += 1;
      vibrate(20);
    } else {
      vibrate([20, 40, 20]);
    }
    q.results.push({ correct, points, ms });

    // update score line
    const head = card.parentNode.querySelector('.d9-quiz-score');
    if (head) {
      head.textContent = `Score: ${q.score} pts · ${q.correctCount}/${QUIZ_DATA.length} correct`;
    }

    const expl = card.querySelector('.d9-explanation');
    expl.classList.remove('hidden');
    expl.innerHTML = `
      <div class="d9-expl-head">${correct ? '✅ Nice one, rider.' : '❌ Not quite.'}</div>
      <div class="d9-expl-body">${data.explanation}</div>
      <div class="d9-expl-meta">${correct ? `+${points} pts · ${ms}ms` : `Correct answer: <b>${data.options[data.correct]}</b>`}</div>
    `;

    const nextSlot = card.querySelector('.d9-next-slot');
    nextSlot.classList.remove('hidden');
    const isLast = q.index === QUIZ_DATA.length - 1;
    const nb = el('button', 'd9-btn-primary', isLast ? 'See Results →' : 'Next Question →');
    nb.type = 'button';
    nb.addEventListener('click', () => {
      q.index += 1;
      renderQuizQuestion();
    });
    nextSlot.innerHTML = '';
    nextSlot.appendChild(nb);
  };

  const renderQuizSummary = () => {
    state.currentView = 'quiz-summary';
    const q = state.quiz;
    const c = state.container;
    c.innerHTML = '';

    const titles = [
      'Please Don\'t Touch the Bike',
      'Learner Plate',
      'Weekend Wrench',
      'Garage Mechanic',
      'Road Captain',
      'Track Day Pro'
    ];
    const title = titles[q.correctCount] || titles[0];

    const wrap = el('div', 'd9-quiz-summary');
    wrap.innerHTML = `
      <div class="d9-summary-badge">QUIZ COMPLETE</div>
      <h2 class="d9-summary-title">${title}</h2>
      <div class="d9-summary-score">${q.correctCount} / ${QUIZ_DATA.length} correct</div>
      <div class="d9-summary-points">${q.score} points</div>
      <div class="d9-summary-list">
        ${q.results.map((r, i) => `
          <div class="d9-summary-row">
            <span>Q${i + 1}</span>
            <span class="${r.correct ? 'ok' : 'ko'}">${r.correct ? '✓' : '✗'}</span>
            <span class="pts">${r.points} pts</span>
            <span class="ms">${r.ms} ms</span>
          </div>
        `).join('')}
      </div>
    `;

    const actions = el('div', 'd9-summary-actions');
    const again = el('button', 'd9-btn-primary', 'Play Again');
    again.type = 'button';
    again.addEventListener('click', () => startQuiz());
    const swap = el('button', 'd9-btn-secondary', 'Try Rider Reflex Lab →');
    swap.type = 'button';
    swap.addEventListener('click', () => startReflex());
    const back = el('button', 'd9-btn-ghost', '← Back to menu');
    back.type = 'button';
    back.addEventListener('click', () => renderMenu());
    actions.appendChild(again);
    actions.appendChild(swap);
    actions.appendChild(back);
    wrap.appendChild(actions);

    c.appendChild(wrap);
  };

  /* ============================================================
     GAME 2: RIDER REFLEX LAB
     ============================================================ */
  const startReflex = () => {
    state.currentView = 'reflex';
    state.reflex = {
      round: 1,
      times: [],
      muted: false,
      // round state
      phase: 'idle', // 'idle' | 'waiting' | 'go' | 'result'
      roundStart: 0,
      signalAt: 0,
      signalTimer: null,
      falseStart: false
    };
    getAudioCtx(); // unlock on user gesture
    renderReflexIntro();
  };

  const renderReflexIntro = () => {
    const c = state.container;
    c.innerHTML = '';
    const r = state.reflex;
    const roundTitles = ['Traffic Light Launch', 'Engine Sound Cue', 'Spot the Apex'];
    const roundDescs = [
      'Lights out, throttle on. Wait for the green — then tap fast.',
      'Listen for the rev cue. When you hear it — tap.',
      'The apex will flash somewhere on the road. Hit it.'
    ];
    const wrap = el('div', 'd9-reflex-intro');
    wrap.innerHTML = `
      <div class="d9-summary-badge">RIDER REFLEX LAB</div>
      <h2 class="d9-summary-title">Round ${r.round} of 3</h2>
      <div class="d9-reflex-round-title">${roundTitles[r.round - 1]}</div>
      <p class="d9-reflex-round-desc">${roundDescs[r.round - 1]}</p>
      <div class="d9-reflex-tip">⚠️ Tap too early and the round restarts. Stay sharp.</div>
    `;
    const start = el('button', 'd9-btn-primary d9-btn-big', 'Start Round →');
    start.type = 'button';
    start.addEventListener('click', () => beginRound());
    wrap.appendChild(start);

    if (r.round === 1) {
      const back = el('button', 'd9-btn-ghost', '← Back to menu');
      back.type = 'button';
      back.addEventListener('click', () => renderMenu());
      wrap.appendChild(back);
    }
    c.appendChild(wrap);
  };

  const beginRound = () => {
    const r = state.reflex;
    r.phase = 'waiting';
    r.falseStart = false;
    r.roundStart = performance.now();
    renderReflexStage();
    scheduleSignal();
  };

  const scheduleSignal = () => {
    const r = state.reflex;
    const delay = 1500 + Math.random() * 2000; // 1500–3500ms
    r.signalTimer = setTimer(() => {
      if (r.phase !== 'waiting') return;
      r.phase = 'go';
      r.signalAt = performance.now();
      // audio & haptic for round 2 / general
      if (r.round === 2) playBeep(1200, 0.15, 0.35);
      else playBeep(660, 0.08, 0.18);
      vibrate(15);
      renderReflexStage();
    }, delay);
  };

  const renderReflexStage = () => {
    const c = state.container;
    const r = state.reflex;
    c.innerHTML = '';

    const wrap = el('div', 'd9-reflex-stage');

    // header
    const head = el('div', 'd9-reflex-head');
    head.innerHTML = `
      <div class="d9-reflex-roundpill">ROUND ${r.round} / 3</div>
      <div class="d9-reflex-scorepill">${r.times.length ? 'Avg: ' + Math.round(r.times.reduce((a,b)=>a+b,0)/r.times.length) + ' ms' : 'No times yet'}</div>
    `;
    wrap.appendChild(head);

    const stage = el('div', 'd9-reflex-canvas');

    // Round 1: traffic light
    if (r.round === 1) {
      const light = el('div', 'd9-traffic-light');
      light.innerHTML = `
        <div class="d9-tl-body">
          <div class="d9-tl-lamp d9-tl-red ${r.phase === 'waiting' ? 'on' : ''}"></div>
          <div class="d9-tl-lamp d9-tl-amber ${r.phase === 'waiting' && r.roundStart && (performance.now() - r.roundStart > 900) ? 'on' : ''}"></div>
          <div class="d9-tl-lamp d9-tl-green ${r.phase === 'go' ? 'on' : ''}"></div>
        </div>
        <div class="d9-tl-label">${r.phase === 'waiting' ? 'HOLD…' : r.phase === 'go' ? 'GO! TAP NOW!' : ''}</div>
      `;
      stage.appendChild(light);
    }

    // Round 2: sound cue
    if (r.round === 2) {
      const cue = el('div', 'd9-sound-cue');
      const muteBtn = el('button', 'd9-mute-btn', r.muted ? '🔇' : '🔊');
      muteBtn.type = 'button';
      muteBtn.title = 'Toggle sound';
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        r.muted = !r.muted;
        state.muted = r.muted;
        muteBtn.textContent = r.muted ? '🔇' : '🔊';
      });
      cue.appendChild(muteBtn);
      const visual = el('div', `d9-cue-visual ${r.phase === 'go' ? 'active' : ''}`, r.phase === 'waiting' ? '🎧 Wait for the cue…' : '🔔 SOUND CUE TRIGGERED!');
      cue.appendChild(visual);
      stage.appendChild(cue);
    }

    // Round 3: hazard target
    if (r.round === 3) {
      const grid = el('div', 'd9-hazard-grid');
      // 3x3 positions
      const positions = [0,1,2,3,4,5,6,7,8];
      const targetPos = r.phase === 'go' ? (r._targetPos != null ? r._targetPos : 4) : -1;
      if (r.phase === 'waiting') {
        grid.innerHTML = `<div class="d9-hazard-wait">👀 Watch the road…</div>`;
      } else if (r.phase === 'go') {
        positions.forEach((i) => {
          const cell = el('div', `d9-hazard-cell ${i === targetPos ? 'target' : ''}`, i === targetPos ? 'APEX<br>TAP NOW!' : '');
          cell.dataset.pos = i;
          grid.appendChild(cell);
        });
      } else {
        grid.innerHTML = `<div class="d9-hazard-wait">Round complete.</div>`;
      }
      stage.appendChild(grid);
    }

    wrap.appendChild(stage);
    wrap.appendChild(el('div', 'd9-reflex-hint', r.phase === 'waiting' ? 'Tap anywhere too early and you start over.' : 'Tap anywhere in the stage!'));
    c.appendChild(wrap);

    // interaction
    stage.addEventListener('pointerdown', onStageTap);
    stage.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });

    // for round 3, pick a random target when signal fires
    if (r.round === 3 && r.phase === 'go' && r._targetPos == null) {
      r._targetPos = Math.floor(Math.random() * 9);
      renderReflexStage(); // re-render with target
    }
  };

  const onStageTap = (e) => {
    const r = state.reflex;
    if (!r) return;

    // ignore taps on buttons inside stage (mute btn etc.)
    if (e.target.closest('button.d9-mute-btn')) return;

    if (r.phase === 'waiting') {
      // false start
      r.phase = 'idle';
      if (r.signalTimer) { clearTimeout(r.signalTimer); r.signalTimer = null; }
      vibrate([30, 50, 30]);
      renderFalseStart();
      return;
    }

    if (r.phase === 'go') {
      const ms = Math.round(performance.now() - r.signalAt);
      r.times.push(ms);
      r.phase = 'result';
      vibrate(25);
      renderRoundResult(ms);
    }
  };

  const renderFalseStart = () => {
    const c = state.container;
    c.innerHTML = '';
    const wrap = el('div', 'd9-reflex-falsestart');
    wrap.innerHTML = `
      <div class="d9-fs-icon">🚨</div>
      <h3>Too Early, Rider!</h3>
      <p>You jumped the start. The round restarts — keep your cool and wait for the real signal.</p>
    `;
    const btn = el('button', 'd9-btn-primary', 'Retry Round →');
    btn.type = 'button';
    btn.addEventListener('click', () => beginRound());
    wrap.appendChild(btn);
    c.appendChild(wrap);
  };

  const renderRoundResult = (ms) => {
    const c = state.container;
    const r = state.reflex;
    c.innerHTML = '';
    const wrap = el('div', 'd9-reflex-result');
    const grade = ms < 220 ? '⚡ Lightning' : ms < 300 ? '🔥 Sharp' : ms < 400 ? '👍 Solid' : '🐢 Warming up';
    wrap.innerHTML = `
      <div class="d9-result-round">ROUND ${r.round} COMPLETE</div>
      <div class="d9-result-time">${ms}<span>ms</span></div>
      <div class="d9-result-grade">${grade}</div>
    `;
    const isLast = r.round === 3;
    const btn = el('button', 'd9-btn-primary d9-btn-big', isLast ? 'See Final Results →' : 'Next Round →');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      if (isLast) {
        renderReflexSummary();
      } else {
        r.round += 1;
        r._targetPos = null;
        renderReflexIntro();
      }
    });
    wrap.appendChild(btn);
    c.appendChild(wrap);
  };

  const renderReflexSummary = () => {
    state.currentView = 'reflex-summary';
    const r = state.reflex;
    const c = state.container;
    const avg = Math.round(r.times.reduce((a, b) => a + b, 0) / r.times.length);
    const best = Math.min(...r.times);
    const bestIdx = r.times.indexOf(best);
    let grade, msg;
    if (avg < 220) { grade = 'Lightning Reflexes ⚡'; msg = 'Are you even human? That was MotoGP-level reaction time.'; }
    else if (avg < 280) { grade = 'Sharp on the Throttle 🔥'; msg = 'Seriously quick. The light barely had time to turn green.'; }
    else if (avg < 350) { grade = 'Solid Rider 👍'; msg = 'Good reflexes — the kind that keep you shiny side up on real roads.'; }
    else if (avg < 450) { grade = 'Sunday Cruise 🛵'; msg = 'Relaxed and smooth. No rush, you enjoy the view.'; }
    else { grade = 'Need More Coffee ☕'; msg = 'The engine is warm, but the rider needs a coffee. Try again?'; }

    c.innerHTML = '';
    const wrap = el('div', 'd9-reflex-summary');
    wrap.innerHTML = `
      <div class="d9-summary-badge">REFLEX LAB COMPLETE</div>
      <h2 class="d9-summary-title">${grade}</h2>
      <p class="d9-reflex-msg">${msg}</p>
      <div class="d9-reflex-avg">${avg}<span>ms average</span></div>
      <div class="d9-summary-list">
        <div class="d9-summary-row"><span>Round 1</span><span class="pts">${r.times[0]} ms</span></div>
        <div class="d9-summary-row"><span>Round 2</span><span class="pts">${r.times[1]} ms</span></div>
        <div class="d9-summary-row"><span>Round 3</span><span class="pts">${r.times[2]} ms</span></div>
        <div class="d9-summary-row d9-summary-row-best"><span>🏆 Best</span><span class="pts">Round ${bestIdx + 1} — ${best} ms</span></div>
      </div>
    `;

    const actions = el('div', 'd9-summary-actions');
    const again = el('button', 'd9-btn-primary', 'Play Again');
    again.type = 'button';
    again.addEventListener('click', () => startReflex());
    const swap = el('button', 'd9-btn-secondary', '← Try Moto Parts Quiz');
    swap.type = 'button';
    swap.addEventListener('click', () => startQuiz());
    const back = el('button', 'd9-btn-ghost', '← Back to menu');
    back.type = 'button';
    back.addEventListener('click', () => renderMenu());
    actions.appendChild(again);
    actions.appendChild(swap);
    actions.appendChild(back);
    wrap.appendChild(actions);

    c.appendChild(wrap);
  };

  /* ============================================================
     MOUNT / DESTROY
     ============================================================ */
  window.Day9Game = {
    mount(container, opts = {}) {
      state.container = container;
      state.currentView = 'menu';
      renderMenu();

      return {
        destroy() {
          runCleanup();
          if (state.quiz && state.quiz.photoUrls) {
            Object.values(state.quiz.photoUrls).forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
          }
          state.quiz = null;
          state.reflex = null;
          state.container = null;
          state.currentView = 'menu';
        }
      };
    }
  };
})();