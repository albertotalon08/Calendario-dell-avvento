(() => {
  'use strict';

  const POOL = [
    { w: 'NATALE', note: 'Natale means Christmas. And very soon I’ll be there too, right in front of you.' },
    { w: 'AMORE', note: 'Five tiny letters, and everything fits inside.' },
    { w: 'SOLE', note: 'Sole means sun. I call you słoneczny, you know that, right?' },
    { w: 'PRINCIPESSA', note: 'Eleven letters, and they’re still too small for you. Principessa.' },
    { w: 'DUOLINGO', note: 'The green owl would be so proud of you (and would still send you a threatening notification).' },
    { w: 'MINECRAFT', note: 'With you even creepers are less scary. Shall we build something beautiful?' },
    { w: 'AVVENTO', note: 'One morning at a time, until the day I arrive at your door.' },
    { w: 'POBIEDZISKA', note: 'You were playing at home, but it still counts: eleven letters that taste like your home.' },
    { w: 'CUCCIOLA', note: 'Cucciola (little pup): the name that suits you best.' },
    { w: 'BELLISSIMA', note: 'Ten letters, and they’re still not enough.' }
  ];

  const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', '*ZXCVBNM<'];
  const ROUNDS = 3;
  const triesFor = len => (len >= 9 ? 7 : 6);

  const PRAISE = {
    1: 'First try?! You’re a witch! 🔮',
    2: 'Lightning fast! ✨',
    3: 'Amazing! 🎄',
    last: 'Right at the last breath, what a thrill! 😅',
    other: 'You did it, principessa! 💛'
  };

  let lastSet = [];

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const pickWords = () => {
    const fresh = shuffle(POOL.filter(x => !lastSet.includes(x.w)));
    const rest = shuffle(POOL.filter(x => lastSet.includes(x.w)));
    const set = fresh.concat(rest).slice(0, ROUNDS);
    lastSet = set.map(x => x.w);
    return set;
  };

  const evaluate = (guess, secret) => {
    const n = secret.length;
    const res = new Array(n).fill('absent');
    const left = {};
    for (let i = 0; i < n; i++) {
      if (guess[i] === secret[i]) res[i] = 'correct';
      else left[secret[i]] = (left[secret[i]] || 0) + 1;
    }
    for (let i = 0; i < n; i++) {
      if (res[i] === 'correct') continue;
      if (left[guess[i]] > 0) {
        res[i] = 'present';
        left[guess[i]]--;
      }
    }
    return res;
  };

  const RANK = { absent: 1, present: 2, correct: 3 };
  const LABEL = { correct: 'correct', present: 'in another position', absent: 'not in the word' };

  function mount(container) {
    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const STEP = reduce ? 0 : 260;
    const HALF = reduce ? 0 : 300;
    const FULL = reduce ? 0 : 600;

    const timers = new Set();
    const later = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
      return id;
    };

    let phase = 'intro';
    let words = [];
    let round = 0;
    let secret = '';
    let maxTries = 6;
    let guesses = [];
    let evals = [];
    let cur = '';
    let locked = false;
    let results = [];
    let keyMap = {};
    let rows = [];
    let toastTimer = null;

    let boardEl = null;
    let toastEl = null;
    let msgEl = null;
    let keysEl = null;
    let roundEl = null;
    let pipsEl = null;
    let leftEl = null;
    let hintEl = null;
    let ro = null;

    const root = document.createElement('div');
    root.className = 'd20-game';
    container.innerHTML = '';
    container.appendChild(root);

    const snowHTML = () => {
      let s = '<div class="d20-snow" aria-hidden="true">';
      for (let i = 0; i < 14; i++) {
        const x = Math.round(Math.random() * 96);
        const sz = (2 + Math.random() * 3).toFixed(1);
        const d = (7 + Math.random() * 7).toFixed(1);
        const dl = (-Math.random() * 12).toFixed(1);
        s += `<i style="--x:${x}%;--s:${sz}px;--d:${d}s;--dl:${dl}s"></i>`;
      }
      return s + '</div>';
    };

    /* ---------- schermate ---------- */

    function renderIntro() {
      phase = 'intro';
      disconnectRO();
      root.innerHTML = snowHTML() + `
        <div class="d20-intro">
          <h3 class="d20-title">Our Wordle 🎄</h3>
          <p>Three hidden Italian words, one at a time. Each has a different length: the grid adjusts by itself.</p>
          <p>Type a word and tap <b>ENTER</b>: the colors tell you how close you are.</p>
          <div class="d20-legend">
            <div><span class="d20-tile correct">A</span><span>Green: right letter, right spot</span></div>
            <div><span class="d20-tile present">M</span><span>Gold: the letter is in the word, but somewhere else</span></div>
            <div><span class="d20-tile absent">O</span><span>Light: the letter is not in the word</span></div>
          </div>
          <p>No rush, no penalties. Just our words. 💛</p>
          <button type="button" class="d20-btn" data-act="start">Let’s play!</button>
        </div>`;
    }

    function renderPlayShell() {
      phase = 'play';
      let keys = '';
      ROWS.forEach(r => {
        keys += '<div class="d20-krow">';
        r.split('').forEach(c => {
          if (c === '*') keys += '<button type="button" class="d20-key wide" data-k="ENTER" aria-label="Enter">ENTER</button>';
          else if (c === '<') keys += '<button type="button" class="d20-key wide" data-k="BACK" aria-label="Delete">⌫</button>';
          else keys += `<button type="button" class="d20-key" data-k="${c}">${c}</button>`;
        });
        keys += '</div>';
      });
      root.innerHTML = snowHTML() + `
        <div class="d20-head">
          <span class="d20-round"></span>
          <span class="d20-pips" aria-hidden="true"></span>
          <span class="d20-left"></span>
        </div>
        <p class="d20-hint"></p>
        <div class="d20-boardwrap">
          <div class="d20-toast" role="status"></div>
          <div class="d20-board"></div>
        </div>
        <div class="d20-msg" aria-live="polite"></div>
        <div class="d20-keys">${keys}</div>`;
      boardEl = root.querySelector('.d20-board');
      toastEl = root.querySelector('.d20-toast');
      msgEl = root.querySelector('.d20-msg');
      keysEl = root.querySelector('.d20-keys');
      roundEl = root.querySelector('.d20-round');
      pipsEl = root.querySelector('.d20-pips');
      leftEl = root.querySelector('.d20-left');
      hintEl = root.querySelector('.d20-hint');
      disconnectRO();
      if (typeof ResizeObserver === 'function') {
        ro = new ResizeObserver(() => sizeBoard());
        ro.observe(boardEl);
      }
    }

    function disconnectRO() {
      if (ro) { ro.disconnect(); ro = null; }
    }

    function sizeBoard() {
      if (!boardEl || !secret) return;
      const cols = secret.length;
      const w = boardEl.clientWidth;
      if (!w) return;
      const gap = cols > 8 ? 4 : 6;
      let tile = Math.floor((w - gap * (cols - 1)) / cols);
      tile = Math.max(20, Math.min(48, tile));
      const th = Math.min(48, Math.round(tile * 1.25));
      boardEl.style.setProperty('--tile', tile + 'px');
      boardEl.style.setProperty('--th', th + 'px');
      boardEl.style.setProperty('--gap', gap + 'px');
      boardEl.style.setProperty('--fs', Math.max(12, Math.round(Math.min(tile, th) * 0.58)) + 'px');
    }

    function updateHeader() {
      roundEl.textContent = `Round ${round + 1} of ${ROUNDS}`;
      let p = '';
      for (let i = 0; i < ROUNDS; i++) {
        let cls = '';
        if (results[i]) cls = results[i].win ? 'win' : 'lose';
        else if (i === round) cls = 'cur';
        p += `<span class="${cls}"></span>`;
      }
      pipsEl.innerHTML = p;
      updateLeft();
      hintEl.textContent = `A ${secret.length}-letter word`;
    }

    function updateLeft() {
      const n = maxTries - guesses.length;
      leftEl.textContent = n === 1 ? 'Last try!' : `Tries left: ${n}`;
    }

    function buildBoard() {
      boardEl.innerHTML = '';
      boardEl.style.setProperty('--cols', secret.length);
      rows = [];
      for (let r = 0; r < maxTries; r++) {
        const rowEl = document.createElement('div');
        rowEl.className = 'd20-row';
        rowEl.style.setProperty('--cols', secret.length);
        const tiles = [];
        for (let c = 0; c < secret.length; c++) {
          const t = document.createElement('div');
          t.className = 'd20-tile';
          rowEl.appendChild(t);
          tiles.push(t);
        }
        boardEl.appendChild(rowEl);
        rows.push({ el: rowEl, tiles });
      }
      sizeBoard();
    }

    function resetKeys() {
      keyMap = {};
      root.querySelectorAll('.d20-key[data-k]').forEach(k => {
        k.classList.remove('correct', 'present', 'absent');
      });
    }

    function startRound(i) {
      round = i;
      secret = words[i].w;
      maxTries = triesFor(secret.length);
      guesses = [];
      evals = [];
      cur = '';
      locked = false;
      phase = 'play';
      msgEl.innerHTML = '';
      keysEl.classList.remove('locked');
      resetKeys();
      buildBoard();
      updateHeader();
    }

    /* ---------- input ---------- */

    function addLetter(ch) {
      if (phase !== 'play' || locked || cur.length >= secret.length) return;
      const t = rows[guesses.length].tiles[cur.length];
      cur += ch;
      t.textContent = ch;
      t.classList.add('filled');
    }

    function delLetter() {
      if (phase !== 'play' || locked || !cur.length) return;
      const t = rows[guesses.length].tiles[cur.length - 1];
      cur = cur.slice(0, -1);
      t.textContent = '';
      t.classList.remove('filled');
    }

    function toast(text) {
      if (!toastEl) return;
      toastEl.textContent = text;
      toastEl.classList.add('show');
      if (toastTimer) { clearTimeout(toastTimer); timers.delete(toastTimer); }
      toastTimer = later(() => { toastEl.classList.remove('show'); toastTimer = null; }, 1500);
    }

    function shake(el) {
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
      later(() => el.classList.remove('shake'), 500);
    }

    function updateKeys(guess, res) {
      for (let i = 0; i < guess.length; i++) {
        const ch = guess[i];
        if (!keyMap[ch] || RANK[res[i]] > RANK[keyMap[ch]]) keyMap[ch] = res[i];
        const btn = root.querySelector(`.d20-key[data-k="${ch}"]`);
        if (btn) {
          btn.classList.remove('correct', 'present', 'absent');
          btn.classList.add(keyMap[ch]);
        }
      }
    }

    function submit() {
      if (phase !== 'play' || locked) return;
      const len = secret.length;
      const r = guesses.length;
      if (cur.length < len) {
        shake(rows[r].el);
        toast('Not enough letters, love!');
        return;
      }
      locked = true;
      const guess = cur;
      const res = evaluate(guess, secret);
      guesses.push(guess);
      evals.push(res);
      cur = '';
      const tiles = rows[r].tiles;
      tiles.forEach((t, i) => {
        later(() => {
          t.classList.add('flip');
          later(() => {
            t.classList.remove('filled');
            t.classList.add(res[i]);
            t.setAttribute('aria-label', `${guess[i]}, ${LABEL[res[i]]}`);
          }, HALF);
        }, i * STEP);
      });
      later(() => {
        updateKeys(guess, res);
        updateLeft();
        if (guess === secret) {
          tiles.forEach((t, i) => {
            t.classList.remove('flip');
            t.style.setProperty('--bd', (i * 0.07) + 's');
            t.classList.add('bounce');
          });
          later(() => endRound(true, guesses.length), reduce ? 0 : 650);
        } else if (guesses.length >= maxTries) {
          endRound(false, guesses.length);
        } else {
          locked = false;
        }
      }, (len - 1) * STEP + FULL);
    }

    /* ---------- fine round / riepilogo ---------- */

    function endRound(win, n) {
      phase = 'between';
      locked = true;
      keysEl.classList.add('locked');
      results.push({ word: secret, win, tries: n, grid: evals.slice() });
      updateHeader();
      leftEl.textContent = '';
      const note = words[round].note;
      const isLast = round === ROUNDS - 1;
      const btn = `<button type="button" class="d20-btn" data-act="next">${isLast ? 'See the summary' : 'Next round'}</button>`;
      let html;
      if (win) {
        let praise = PRAISE.other;
        if (n === 1) praise = PRAISE[1];
        else if (n === 2) praise = PRAISE[2];
        else if (n === 3) praise = PRAISE[3];
        else if (n === maxTries) praise = PRAISE.last;
        html = `<div class="d20-card is-win">
          <div class="d20-card-ico">🎁</div>
          <p class="d20-card-t">${praise}</p>
          <p>The word was <span class="d20-word">${secret}</span>.</p>
          <p>${note}</p>${btn}</div>`;
      } else {
        html = `<div class="d20-card is-lose">
          <div class="d20-card-ico">🧸</div>
          <p class="d20-card-t">This time the word got away, but never mind, cucciola.</p>
          <p>It was <span class="d20-word">${secret}</span>.</p>
          <p>${note}</p>${btn}</div>`;
      }
      msgEl.innerHTML = html;
      const card = msgEl.firstElementChild;
      later(() => {
        if (card && card.scrollIntoView) card.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      }, 50);
    }

    function next() {
      if (phase !== 'between') return;
      if (round < ROUNDS - 1) startRound(round + 1);
      else renderSummary();
    }

    function renderSummary() {
      phase = 'summary';
      disconnectRO();
      const score = results.filter(r => r.win).length;
      const finals = [
        'Zero out of three, but the best Wordle was playing together. Try again: the words are waiting. 💛',
        'One out of three: next time the words will have to surrender. You’re on the right track!',
        'Two out of three! Almost a word champion. The third round is just shy. 🎄',
        'Three out of three! You’re my word champion. Italian, Polish, Sardinian: you already speak the language of my heart. 🏆'
      ];
      let list = '';
      results.forEach(r => {
        let mini = '';
        r.grid.forEach(row => {
          mini += '<div>' + row.map(c => `<span class="${c}"></span>`).join('') + '</div>';
        });
        const txt = r.win ? (r.tries === 1 ? 'on the first try' : `in ${r.tries} tries`) : 'revealed gently';
        list += `<li class="d20-sumitem ${r.win ? 'win' : 'lose'}">
          <div><span class="d20-sumword">${r.word}</span><span class="d20-sumres">${r.win ? '✅' : '🧸'} ${txt}</span></div>
          <div class="d20-mini" aria-hidden="true">${mini}</div></li>`;
      });
      root.innerHTML = snowHTML() + `
        <div class="d20-summary">
          <div class="d20-card-ico">🎄</div>
          <h3>Summary: ${score} out of ${ROUNDS}</h3>
          <ul class="d20-sumlist">${list}</ul>
          <p class="d20-final">${finals[score]}</p>
          <p class="d20-kocham">Kocham cię, cucciola.</p>
          <button type="button" class="d20-btn" data-act="again">New set of 3 words</button>
        </div>`;
    }

    function startGame() {
      words = pickWords();
      results = [];
      renderPlayShell();
      startRound(0);
    }

    /* ---------- eventi ---------- */

    function onClick(e) {
      const kb = e.target.closest('[data-k]');
      if (kb && root.contains(kb)) {
        const k = kb.getAttribute('data-k');
        if (k === 'ENTER') submit();
        else if (k === 'BACK') delLetter();
        else addLetter(k);
        return;
      }
      const ab = e.target.closest('[data-act]');
      if (!ab || !root.contains(ab)) return;
      const a = ab.getAttribute('data-act');
      if (a === 'start' || a === 'again') startGame();
      else if (a === 'next') next();
    }

    function onKeyDown(e) {
      if (!root.isConnected) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (phase === 'between' && e.key === 'Enter') {
        e.preventDefault();
        next();
        return;
      }
      if (phase !== 'play') return;
      if (e.key === 'Enter') {
        e.preventDefault();
        submit();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        delLetter();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        addLetter(e.key.toUpperCase());
      }
    }

    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeyDown);
    renderIntro();

    return {
      destroy() {
        timers.forEach(id => clearTimeout(id));
        timers.clear();
        disconnectRO();
        root.removeEventListener('click', onClick);
        document.removeEventListener('keydown', onKeyDown);
        if (root.parentNode) root.parentNode.removeChild(root);
        boardEl = toastEl = msgEl = keysEl = roundEl = pipsEl = leftEl = hintEl = null;
        rows = [];
      }
    };
  }

  window.Day20Game = { mount };
  window.Day20Extra = window.Day20Game;
})();