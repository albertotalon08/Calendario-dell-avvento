(() => {
  'use strict';

  /* ==========================================================
     DATA
     ========================================================== */
  const WAVES = [
    { total: 7,  trueSize: 54, decoySize: 30, decoyJitter: 6, minDist: 26 },
    { total: 9,  trueSize: 48, decoySize: 28, decoyJitter: 6, minDist: 23 },
    { total: 12, trueSize: 46, decoySize: 24, decoyJitter: 6, minDist: 20 }
  ];

  const STAR_DECOYS = [
    'Just a stray spark!',
    'Almost — look for the brightest winter star!',
    "That's a friendly twinkle, not the first star.",
    'So close! Try the one that shines like gold.',
    "Hmm, that one's just saying hello.",
    'A pretty star — but not the Pierwsza gwiazdka.',
    'Try again — she is the brightest one in the sky.'
  ];

  const DISHES = [
    { id: 'barszcz',   name: 'Barszcz czerwony z uszkami', desc: 'Clear ruby beetroot soup with tiny mushroom dumplings', emoji: '🍲', real: true },
    { id: 'grzybowa',  name: 'Zupa grzybowa',              desc: 'Fragrant wild forest mushroom soup',                  emoji: '🍄', real: true },
    { id: 'karp',      name: 'Karp',                       desc: 'Traditional Wigilia carp — fried or in aspic',        emoji: '🐟', real: true },
    { id: 'sledzie',   name: 'Śledzie',                    desc: 'Herring in oil, cream, or with onion and apple',      emoji: '🐠', real: true },
    { id: 'ryba',      name: 'Ryba po grecku',             desc: '"Greek-style" fish with savory carrot sauce',      emoji: '🐡', real: true },
    { id: 'pierogi',   name: 'Pierogi z kapustą i grzybami', desc: 'Dumplings with sauerkraut and wild mushrooms',      emoji: '🥟', real: true },
    { id: 'kapusta',   name: 'Kapusta z grochem',          desc: 'Braised sauerkraut with split peas',                  emoji: '🥬', real: true },
    { id: 'kluski',    name: 'Kluski z makiem',            desc: 'Noodles with poppy seeds, honey, and nuts',           emoji: '🍜', real: true },
    { id: 'kutia',     name: 'Kutia',                      desc: 'Sweet wheat-berry pudding with poppy and honey',      emoji: '🥣', real: true },
    { id: 'makowiec',  name: 'Makowiec',                   desc: 'Spiral poppy-seed rolled pastry',                     emoji: '🍰', real: true },
    { id: 'piernik',   name: 'Piernik',                    desc: 'Spiced honey gingerbread',                            emoji: '🍪', real: true },
    { id: 'kompot',    name: 'Kompot z suszu',             desc: 'Smoked and dried fruit compote',                      emoji: '🥤', real: true },
    { id: 'steak',     name: 'Roast Steak',                desc: 'No meat on Wigilia!',                                 emoji: '🥩', real: false },
    { id: 'pizza',     name: 'Pepperoni Pizza',            desc: 'Not tonight, amore!',                                 emoji: '🍕', real: false },
    { id: 'tiramisu',  name: 'Tiramisu',                   desc: 'Save it for another night.',                          emoji: '🍮', real: false },
    { id: 'nachos',    name: 'Spicy Nachos',               desc: 'Too spicy for a starry night.',                       emoji: '🌮', real: false },
    { id: 'burger',    name: 'Bacon Cheeseburger',         desc: 'Wigilia is meatless!',                                emoji: '🍔', real: false },
    { id: 'latte',     name: 'Iced Latte',                 desc: 'Kompot is the drink of the night!',                   emoji: '🧋', real: false }
  ];

  const DECOY_DISH_MESSAGES = [
    'No meat on Wigilia! Try a classic Polish dish.',
    "That's not traditional — save it for another day!",
    'Not tonight, amore. Only meatless Polish classics!',
    'Wigilia is meatless! Pick a traditional dish instead.',
    'Ohh tempting… but not a Wigilia dish!',
    'Nice try! Traditional Polish only, please.'
  ];

  /* ==========================================================
     HELPERS
     ========================================================== */
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const randomPositions = (count, minDist) => {
    const positions = [];
    let attempts = 0;
    while (positions.length < count && attempts < 3000) {
      const x = 10 + Math.random() * 80;
      const y = 12 + Math.random() * 76;
      const ok = positions.every(p => Math.hypot(p.x - x, p.y - y) >= minDist);
      if (ok) positions.push({ x, y });
      attempts++;
    }
    // fallback: fill any missing
    while (positions.length < count) {
      positions.push({ x: 10 + Math.random() * 80, y: 12 + Math.random() * 76 });
    }
    return positions;
  };

  /* ==========================================================
     MOUNT
     ========================================================== */
  function mount(container, opts = {}) {
    let destroyed = false;
    let timeouts = [];
    let audioCtx = null;
    let muted = false;

    // Game 1 state
    let currentWave = 0;
    let waveInProgress = false;

    // Game 2 state
    const selectedDishes = new Set();
    let pickedCount = 0;

    // -------- helpers scoped to instance --------
    const later = (fn, ms) => {
      const id = setTimeout(() => {
        if (!destroyed) fn();
      }, ms);
      timeouts.push(id);
      return id;
    };
    const clearAllTimeouts = () => {
      timeouts.forEach(clearTimeout);
      timeouts = [];
    };

    // -------- audio --------
    const ensureAudio = () => {
      if (!audioCtx) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) audioCtx = new AC();
        } catch (_) {
          audioCtx = null;
        }
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    };

    const playTone = (freq, dur = 0.15, type = 'sine', vol = 0.08, delay = 0) => {
      if (muted) return;
      ensureAudio();
      if (!audioCtx) return;
      const t0 = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    };

    const sfx = {
      decoy:  () => playTone(320, 0.12, 'triangle', 0.06),
      pick:   () => { playTone(620, 0.08, 'sine', 0.06); playTone(880, 0.12, 'sine', 0.05, 0.06); },
      decoDish: () => playTone(220, 0.14, 'sawtooth', 0.04),
      chime:  () => {
        playTone(660, 0.12, 'sine', 0.07);
        playTone(880, 0.14, 'sine', 0.06, 0.09);
        playTone(1100, 0.22, 'sine', 0.05, 0.20);
      },
      fanfare: () => {
        const notes = [523, 659, 784, 1047];
        notes.forEach((f, i) => playTone(f, 0.28, 'triangle', 0.07, i * 0.13));
        playTone(1568, 0.4, 'sine', 0.05, 0.6);
      }
    };

    /* ==========================================================
       BUILD DOM
       ========================================================== */
    container.innerHTML = `
      <div class="d19-wrap">
        <div class="d19-topbar">
          <button type="button" class="d19-mute" aria-label="Toggle sound" data-mute>🔊</button>
        </div>

        <!-- INTRO -->
        <div class="d19-stage" data-stage="intro" data-active="true">
          <div class="d19-card">
            <div class="d19-emblem-wrap">
              <svg class="d19-emblem-svg" viewBox="0 0 80 80" aria-hidden="true">
                <defs>
                  <radialGradient id="d19-em-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#f6d98e" stop-opacity="0.65"/>
                    <stop offset="100%" stop-color="#f6d98e" stop-opacity="0"/>
                  </radialGradient>
                </defs>
                <circle cx="40" cy="40" r="37" fill="url(#d19-em-glow)"/>
                <path d="M40 14 L44 34 L64 40 L44 46 L40 66 L36 46 L16 40 L36 34 Z"
                      fill="#8a1b2a" stroke="#c9a44c" stroke-width="1.6" stroke-linejoin="round"/>
                <circle cx="40" cy="40" r="5" fill="#f6d98e"/>
              </svg>
            </div>
            <h2>Wigilia</h2>
            <p class="d19-lead">The most magical night of the Polish year.</p>
            <p>Tonight we chase the first star together — and then we set the table for twelve.</p>
            <div class="d19-info-box">
              <b>The Pierwsza Gwiazdka</b>
              <span>Traditionally, Wigilia dinner begins only when the first star appears in the evening sky. Let's find her together, amore.</span>
            </div>
            <button type="button" class="d19-btn" data-action="start-game1">Find the Pierwsza Gwiazdka ✨</button>
          </div>
        </div>

        <!-- GAME 1 -->
        <div class="d19-stage" data-stage="game1">
          <div class="d19-card d19-game1">
            <div class="d19-wave-wrap"><span class="d19-wave" data-wave>Wave 1 / 3</span></div>
            <div class="d19-sky" data-sky></div>
            <p class="d19-hint" data-hint>Tap the brightest star — the Pierwsza gwiazdka ✨</p>
          </div>
        </div>

        <!-- TRANSITION -->
        <div class="d19-stage" data-stage="transition">
          <div class="d19-card">
            <div class="d19-trans-emblem">🌟</div>
            <h2>The first star!</h2>
            <p>You found her — the Pierwsza gwiazdka shines bright. Wigilia can begin!</p>
            <div class="d19-info-box">
              <b>The 12 Dishes</b>
              <span>Polish Wigilia is famous for its twelve meatless dishes — one for each apostle, one for each month. Pick all twelve from the treats below. Careful: some imposters snuck onto the table!</span>
            </div>
            <button type="button" class="d19-btn" data-action="start-game2">Continue to the 12 Dishes →</button>
          </div>
        </div>

        <!-- GAME 2 -->
        <div class="d19-stage" data-stage="game2">
          <div class="d19-card d19-game2">
            <h2>The 12 Dishes</h2>
            <div class="d19-progress">
              <span class="d19-progress-num" data-count>0</span>
              <span class="d19-progress-total">/ 12</span>
              <span class="d19-progress-label">Wigilia Dishes Ready</span>
            </div>
            <div class="d19-tray" data-tray></div>
            <div class="d19-pool" data-pool></div>
          </div>
        </div>

        <!-- FINALE -->
        <div class="d19-stage" data-stage="finale">
          <div class="d19-card">
            <div class="d19-finale-sparkles" aria-hidden="true">
              <span>✨</span><span>⭐</span><span>🌟</span><span>⭐</span><span>✨</span>
            </div>
            <h2>Wesołych Świąt ✨</h2>
            <p>Twelve dishes, one star, and you. The most beautiful Wigilia I could wish for.</p>
            <p>Merry Christmas, my love — here's to many more mornings, from Sardinia to Pobiedziska.</p>
            <div class="d19-finale-dishes" data-finale-dishes></div>
            <button type="button" class="d19-btn" data-action="restart">Play Both Games Again</button>
          </div>
        </div>

        <div class="d19-toast" data-toast></div>
      </div>
    `;

    const $ = (sel) => container.querySelector(sel);
    const muteBtn   = $('[data-mute]');
    const skyEl     = $('[data-sky]');
    const waveEl    = $('[data-wave]');
    const hintEl    = $('[data-hint]');
    const trayEl    = $('[data-tray]');
    const poolEl    = $('[data-pool]');
    const countEl   = $('[data-count]');
    const toastEl   = $('[data-toast]');
    const finaleEl  = $('[data-finale-dishes]');

    /* ==========================================================
       STAGE MANAGEMENT
       ========================================================== */
    const goToStage = (name) => {
      container.querySelectorAll('.d19-stage').forEach(s => {
        s.dataset.active = (s.dataset.stage === name) ? 'true' : 'false';
      });
    };

    /* ==========================================================
       TOAST
       ========================================================== */
    let toastTimer = null;
    const showToast = (msg) => {
      if (toastTimer) clearTimeout(toastTimer);
      toastEl.textContent = msg;
      toastEl.dataset.show = 'true';
      toastTimer = setTimeout(() => {
        toastEl.dataset.show = 'false';
      }, 2100);
      timeouts.push(toastTimer);
    };

    /* ==========================================================
       AUDIO MUTE
       ========================================================== */
    muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      muted = !muted;
      muteBtn.textContent = muted ? '🔇' : '🔊';
      muteBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
    });

    /* ==========================================================
       GAME 1 — FIND THE PIERWSZA GWIAZDKA
       ========================================================== */
    const starPath = '<path d="M12 1.5 L14.7 8.5 L22 9 L16.3 13.7 L18.3 21 L12 16.7 L5.7 21 L7.7 13.7 L2 9 L9.3 8.5 Z" fill="currentColor"/>';

    const waveHints = [
      'Tap the brightest star — the Pierwsza gwiazdka ✨',
      'The clouds drift in — find her again!',
      'Almost there! One last search through the crowded sky.'
    ];

    const startWave = (index) => {
      if (destroyed) return;
      currentWave = index;
      waveInProgress = true;
      const wave = WAVES[index];

      waveEl.textContent = `Wave ${index + 1} / ${WAVES.length}`;
      hintEl.textContent = waveHints[index] || 'Find the brightest star!';

      skyEl.innerHTML = '';

      const positions = randomPositions(wave.total, wave.minDist);
      const trueIndex = Math.floor(Math.random() * positions.length);

      positions.forEach((pos, i) => {
        const isTrue = i === trueIndex;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'd19-star ' + (isTrue ? 'd19-star-true' : 'd19-star-decoy');
        btn.style.left = pos.x + '%';
        btn.style.top = pos.y + '%';
        btn.style.animationDelay = (Math.random() * 2.5) + 's';
        btn.setAttribute('aria-label', isTrue ? 'Pierwsza gwiazdka' : 'Star');

        const size = isTrue
          ? wave.trueSize
          : (wave.decoySize + Math.random() * wave.decoyJitter);

        btn.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${starPath}</svg>`;

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          handleStarClick(btn, isTrue);
        });

        skyEl.appendChild(btn);
      });
    };

    const handleStarClick = (btn, isTrue) => {
      if (destroyed || !waveInProgress) return;

      if (isTrue) {
        waveInProgress = false;
        btn.classList.add('d19-star-locked');
        sfx.chime();
        showStarBurst(btn);

        later(() => {
          if (currentWave < WAVES.length - 1) {
            startWave(currentWave + 1);
          } else {
            goToStage('transition');
            sfx.fanfare();
          }
        }, 1350);
      } else {
        btn.classList.add('d19-star-shake');
        later(() => btn.classList.remove('d19-star-shake'), 520);
        sfx.decoy();
        showToast(pickRandom(STAR_DECOYS));
      }
    };

    const showStarBurst = (starEl) => {
      const skyRect = skyEl.getBoundingClientRect();
      const starRect = starEl.getBoundingClientRect();
      const burst = document.createElement('div');
      burst.className = 'd19-burst';
      burst.style.left = (starRect.left + starRect.width / 2 - skyRect.left) + 'px';
      burst.style.top  = (starRect.top  + starRect.height / 2 - skyRect.top) + 'px';
      skyEl.appendChild(burst);
      later(() => { if (burst.parentNode) burst.parentNode.removeChild(burst); }, 1400);
    };

    /* ==========================================================
       GAME 2 — THE 12 DISHES
       ========================================================== */
    const renderTray = () => {
      trayEl.innerHTML = '';
      for (let i = 0; i < 12; i++) {
        const slot = document.createElement('div');
        slot.className = 'd19-slot';
        slot.innerHTML = `<span class="d19-slot-num">${i + 1}</span><span class="d19-slot-emoji"></span>`;
        trayEl.appendChild(slot);
      }
    };

    const renderPool = () => {
      poolEl.innerHTML = '';
      const shuffled = shuffle(DISHES);
      shuffled.forEach(dish => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'd19-token';
        btn.dataset.id = dish.id;
        btn.setAttribute('aria-label', dish.name);
        btn.innerHTML = `
          <span class="d19-token-emoji">${dish.emoji}</span>
          <span class="d19-token-name">${dish.name}</span>
        `;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          handleDishClick(btn, dish);
        });
        poolEl.appendChild(btn);
      });
    };

    const fillNextSlot = (dish) => {
      const slots = trayEl.querySelectorAll('.d19-slot');
      const empty = Array.from(slots).find(s => !s.classList.contains('d19-slot-filled'));
      if (!empty) return;
      empty.classList.add('d19-slot-filled');
      empty.querySelector('.d19-slot-emoji').textContent = dish.emoji;
      empty.title = dish.name;
      empty.setAttribute('aria-label', dish.name);
    };

    const updateCounter = () => {
      countEl.textContent = String(pickedCount);
      countEl.classList.remove('d19-bump');
      void countEl.offsetWidth; // force reflow
      countEl.classList.add('d19-bump');
    };

    const handleDishClick = (btn, dish) => {
      if (destroyed) return;

      if (dish.real) {
        if (selectedDishes.has(dish.id)) return;
        selectedDishes.add(dish.id);
        pickedCount++;
        updateCounter();
        fillNextSlot(dish);
        sfx.pick();
        btn.classList.add('d19-token-picked');
        later(() => {
          if (btn.parentNode) btn.parentNode.removeChild(btn);
        }, 420);

        if (pickedCount === 12) {
          later(() => {
            buildFinale();
            goToStage('finale');
            sfx.fanfare();
          }, 800);
        }
      } else {
        btn.classList.add('d19-token-shake');
        later(() => btn.classList.remove('d19-token-shake'), 520);
        sfx.decoDish();
        showToast(pickRandom(DECOY_DISH_MESSAGES));
      }
    };

    const startGame2 = () => {
      selectedDishes.clear();
      pickedCount = 0;
      countEl.textContent = '0';
      renderTray();
      renderPool();
      goToStage('game2');
    };

    /* ==========================================================
       FINALE
       ========================================================== */
    const buildFinale = () => {
      finaleEl.innerHTML = '';
      // canonical order for celebration
      const ordered = DISHES.filter(d => d.real);
      ordered.forEach(d => {
        const span = document.createElement('span');
        span.textContent = d.emoji;
        span.title = d.name;
        finaleEl.appendChild(span);
      });
    };

    /* ==========================================================
       ACTION BUTTONS
       ========================================================== */
    const handleAction = (action) => {
      ensureAudio();
      if (action === 'start-game1') {
        startWave(0);
        goToStage('game1');
      } else if (action === 'start-game2') {
        startGame2();
      } else if (action === 'restart') {
        // reset everything
        selectedDishes.clear();
        pickedCount = 0;
        currentWave = 0;
        waveInProgress = false;
        goToStage('intro');
      }
    };

    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (btn && container.contains(btn)) {
        e.preventDefault();
        handleAction(btn.dataset.action);
      }
    });

    /* ==========================================================
       PUBLIC API
       ========================================================== */
    return {
      destroy() {
        destroyed = true;
        clearAllTimeouts();
        if (toastTimer) clearTimeout(toastTimer);
        if (audioCtx) {
          try { audioCtx.close(); } catch (_) {}
          audioCtx = null;
        }
        container.innerHTML = '';
      }
    };
  }

  window.Day19Extra = { mount };
})();