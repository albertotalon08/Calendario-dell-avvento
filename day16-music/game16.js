(() => {
  'use strict';

  /* =========================================================
     Le 5 canzoni. I file .mp3 vanno in `day16-music/` con
     ESATTAMENTE questi nomi (cambiali pure qui se vuoi).
     ========================================================= */
  const SONGS = [
    {
      title: "Se piovesse il tuo nome",
      answers: ["se piovesse il tuo nome", "piovesse il tuo nome"],
      file: "se-piovesse-il-tuo-nome.mp3",
      dedication: "If it rained your name, I'd happily stand in the rain forever. 🌧️💙"
    },
    {
      title: "w głowie",
      answers: ["w glowie", "glowie", "w głowie"],
      file: "w-glowie.mp3",
      dedication: "You're always in my head, kochana. And in my heart. 💭💗"
    },
    {
      title: "La canzone nostra",
      answers: ["la canzone nostra", "canzone nostra"],
      file: "la-canzone-nostra.mp3",
      dedication: "Our song, for our story. I love it (and you) so much. 🎶"
    },
    {
      title: "Brividi",
      answers: ["brividi"],
      file: "brividi.mp3",
      dedication: "Goosebumps… just like every time I think of you. ✨"
    },
    {
      title: "Nie muszę",
      answers: ["nie musze", "nie muszę"],
      file: "nie-musze.mp3",
      dedication: "I don't have to… but I choose you, every single day. 💕"
    }
  ];

  const FINAL_MESSAGE = "Merry Christmas, my love. You are my favourite song, and I can't wait to hear it live very soon. 🎄✈️💙";

  const CLIPS = [2, 5, 10, 20, 30];
  const POINTS = [5, 4, 3, 2, 1];

  const SWEET = [
    ["WOW! Only 2 seconds?! You know me too well, my princess 💙", "2 seconds!!! Are you a witch? I love you 😍"],
    ["Yesss! Just 5 seconds, kochana! 🥰", "Perfect! My clever little cutie 💗"],
    ["Correct! You have great taste (and a great boyfriend 😌)", "Yes! Misiu is proud of you 🧸💙"],
    ["Got it! It took a while, but I'd wait for you forever 💕", "That's my girl! Kocham cię 💗"],
    ["Just in time! My brave little principessa 🎄", "Last second but who cares, you're perfect 🥹💙"]
  ];

  const INSULTS = [
    ["Pudło, ty gapo! 🙈", "Nieee, głuptasku! 🙈"],
    ["Ej, masz pierogi zamiast uszu? 🥟", "Pudło! Słuchaj uważniej, śpiochu! 😴"],
    ["Ty łosiu świąteczny! 🦌", "Serio?! Nawet renifer by zgadł! 🦌"],
    ["Ty uparty osiołku! 🙄", "Jak można nie znać tej piosenki, ty niezguło?!"],
    ["Mikołaj skreślił cię z listy grzecznych dzieci! 🎅", "Ty niewdzięczna gapo, nie dostaniesz prezentu! 🎁"]
  ];

  const BULB_X = [30, 90, 150, 210, 270];
  const BULB_Y = [16, 26.5, 30, 26.5, 16];
  const BULB_COLORS = ["#f2b0bd", "#9fd096", "#f6d98e", "#f2b0bd", "#9fd096"];

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- normalizzazione + tolleranza typo ---------- */
  function norm(s) {
    return s.toLowerCase()
      .replace(/ł/g, "l")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9 ]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function lev(a, b) {
    const m = a.length, n = b.length;
    const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 0; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    return d[m][n];
  }
  function isCorrect(input, song) {
    const g = norm(input);
    if (!g) return false;
    return song.answers.some(ans => {
      const a = norm(ans);
      if (g === a) return true;
      const tol = a.length >= 14 ? 2 : a.length >= 6 ? 1 : 0;
      return lev(g, a) <= tol;
    });
  }

  /* =========================================================
     API pubblica
     ========================================================= */
  window.Day16Extra = {
    mount(container, opts = {}) {
      const dir = opts.dir || 'day16-music/';

      // ✅ helpers + pauseHome locale (no-op se non disponibile)
      const helpers = opts.helpers || {};
      const pauseHome = () => {
        if (helpers.pauseHome) { try { helpers.pauseHome(); } catch (e) {} }
      };

      /* ---------- markup ---------- */
      container.innerHTML = `
        <div class="d16-game-wrap">
          <div class="d16-hearts" aria-hidden="true"></div>

          <div class="d16-card">
            <section class="d16-screen d16-intro">
              <div class="d16-intro-emoji">🎄🎶</div>
              <div class="d16-title">Guess the Piosenka</div>
              <p class="d16-sub">Christmas edition, made just for you, my princess</p>
              <ul class="d16-rules">
                <li>5 songs, one at a time</li>
                <li>Each song starts with just 2 seconds… then 5, 10, 20 and 30</li>
                <li>Type only the title, no artist</li>
                <li>The earlier you get it, the more points you win</li>
              </ul>
              <button type="button" class="d16-btn" data-act="start">Let's play ✨</button>
            </section>

            <section class="d16-screen d16-game" hidden>
              <svg class="d16-lights" viewBox="0 0 300 70" role="img" aria-label="Round progress"></svg>
              <p class="d16-meta"></p>

              <div class="d16-player">
                <button type="button" class="d16-play" aria-label="Play the clip">▶</button>
                <div class="d16-track-wrap">
                  <div class="d16-track">
                    <div class="d16-unlocked"></div>
                    <div class="d16-head"></div>
                  </div>
                  <div class="d16-times"><span>0s</span><span>30s</span></div>
                </div>
              </div>

              <div class="d16-answer-area">
                <div class="d16-answer">
                  <input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Song title…" aria-label="Song title">
                  <button type="button" class="d16-btn" data-act="guess">Guess</button>
                </div>
              </div>

              <div class="d16-feedback" aria-live="polite"></div>

              <div class="d16-reveal" hidden>
                <p class="d16-label">The song was</p>
                <p class="d16-reveal-title"></p>
                <p class="d16-reveal-note"></p>
                <button type="button" class="d16-btn d16-btn-soft" data-act="next">Next song 🎁</button>
              </div>
            </section>

            <section class="d16-screen d16-final" hidden>
              <div class="d16-intro-emoji">🎅💙</div>
              <div class="d16-final-title">All songs done!</div>
              <div class="d16-score"></div>
              <p class="d16-sub">points</p>
              <ul class="d16-recap"></ul>
              <p class="d16-final-msg"></p>
              <button type="button" class="d16-btn d16-btn-soft" data-act="again">Play again 🔁</button>
            </section>
          </div>
        </div>
      `;

      /* ---------- refs ---------- */
      const $ = s => container.querySelector(s);
      const screens = {
        intro: $('.d16-intro'),
        game: $('.d16-game'),
        final: $('.d16-final')
      };
      const lights      = $('.d16-lights');
      const meta        = $('.d16-meta');
      const playBtn     = $('.d16-play');
      const unlocked    = $('.d16-unlocked');
      const head        = $('.d16-head');
      const track       = $('.d16-track');
      const answerArea  = $('.d16-answer-area');
      const guessInput  = $('.d16-answer input');
      const feedback    = $('.d16-feedback');
      const revealBox   = $('.d16-reveal');
      const revealTitle = $('.d16-reveal-title');
      const revealNote  = $('.d16-reveal-note');
      const nextBtn     = $('[data-act="next"]');
      const finalScore  = $('.d16-score');
      const recap       = $('.d16-recap');
      const finalMsg    = $('.d16-final-msg');
      const heartsBox   = $('.d16-hearts');

      /* ---------- ticks sulla track ---------- */
      CLIPS.slice(0, -1).forEach(c => {
        const t = document.createElement('div');
        t.className = 'd16-tick';
        t.style.left = (c / 30 * 100) + '%';
        track.appendChild(t);
      });

      /* ---------- stato ---------- */
      let songIdx = 0, round = 0, score = 0, locked = false, results = [];
      let audio = null, raf = null, limit = CLIPS[0];
      let roundStates = [];
      let destroyed = false;
      const timeouts = new Set();

      const safeTimeout = (fn, ms) => {
        const id = setTimeout(() => { timeouts.delete(id); fn(); }, ms);
        timeouts.add(id);
        return id;
      };

      function show(name) {
        Object.entries(screens).forEach(([k, el]) => { el.hidden = (k !== name); });
      }

      /* ---------- ghirlanda ---------- */
      function drawLights() {
        let svg = '<path d="M0 8 Q150 52 300 8" fill="none" stroke="#8a1b2a" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"/>';
        BULB_X.forEach((x, i) => {
          const y = BULB_Y[i];
          const state = roundStates[i] || 'pending';
          svg += `<rect x="${x-5}" y="${y-1}" width="10" height="9" rx="2" fill="#8a1b2a" fill-opacity=".8"/>`;
          const colorStyle = state === 'current' ? `fill:${BULB_COLORS[i]}` : '';
          svg += `<ellipse class="d16-bulb ${state}" cx="${x}" cy="${y+18}" rx="10" ry="13" style="color:${BULB_COLORS[i]};${colorStyle}"/>`;
          svg += `<text x="${x}" y="${y+23}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff9f2" font-family="Quicksand, sans-serif">${CLIPS[i]}s</text>`;
        });
        lights.innerHTML = svg;
      }

      function setFeedback(html, kind, small) {
        feedback.className = 'd16-feedback' + (kind ? ' d16-' + kind : '');
        feedback.innerHTML = html ? html + (small ? `<span class="d16-small">${small}</span>` : '') : '';
        void feedback.offsetWidth;
      }

      /* ---------- audio ---------- */
      function stopAudio() {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        if (audio) audio.pause();
        playBtn.textContent = '▶';
        head.style.width = '0';
      }

      function loadSong() {
        stopAudio();
        if (audio) {
          audio.pause();
          audio.src = '';
          audio = null;
        }
        const song = SONGS[songIdx];
        audio = new Audio(dir + song.file);
        audio.preload = 'auto';
        audio.addEventListener('error', () => {
          if (destroyed) return;
          setFeedback(``);
        });
      }

      function playClip() {
        if (!audio) return;
        pauseHome();                    // ✅ home sempre in pausa quando parte una clip
        if (raf) { stopAudio(); return; } // tap = stop
        try { audio.currentTime = 0; } catch (e) {}
        audio.play().then(() => {
          playBtn.textContent = '❚❚';
          const tick = () => {
            const t = audio.currentTime;
            head.style.width = Math.min(t / 30 * 100, 100) + '%';
            if (t >= limit || audio.ended) { stopAudio(); return; }
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        }).catch(() => {});
      }

      /* ---------- cuoricini ---------- */
      function hearts(n = 14) {
        const set = ['💙', '💗', '✨', '❄️', '🎄'];
        for (let i = 0; i < n; i++) {
          const h = document.createElement('span');
          h.className = 'd16-heart';
          h.textContent = pick(set);
          h.style.left = Math.random() * 100 + '%';
          h.style.animationDelay = (Math.random() * 0.6) + 's';
          h.style.fontSize = (1.2 + Math.random() * 1.2) + 'rem';
          heartsBox.appendChild(h);
          safeTimeout(() => h.remove(), 3400);
        }
      }

      /* ---------- round ---------- */
      function renderRound() {
        limit = CLIPS[round];
        meta.innerHTML = `Song <b>${songIdx + 1}</b> of ${SONGS.length} · Round <b>${round + 1}</b> of ${CLIPS.length} · <b>${limit}s</b> clip`;
        unlocked.style.width = (limit / 30 * 100) + '%';
        roundStates = CLIPS.map((_, i) => i < round ? 'missed' : i === round ? 'current' : 'pending');
        drawLights();
      }

      function startSong() {
        round = 0;
        locked = false;
        revealBox.hidden = true;
        answerArea.hidden = false;
        guessInput.value = '';
        setFeedback('', '');
        loadSong();
        renderRound();
        try { guessInput.focus({ preventScroll: true }); } catch (e) {}
      }

      function endSong(won) {
        locked = true;
        stopAudio();
        answerArea.hidden = true;
        limit = 30;
        unlocked.style.width = '100%';
        const song = SONGS[songIdx];
        revealTitle.textContent = song.title;
        revealNote.textContent = won ? song.dedication : "Don't worry, I still love you. Listen to it properly now 💙";
        nextBtn.textContent = songIdx === SONGS.length - 1 ? 'See my score 🎁' : 'Next song 🎁';
        revealBox.hidden = false;
        playClip();                     // fa partire i 30s → e chiama pauseHome()
      }

      function submitGuess() {
        if (locked) return;
        const val = guessInput.value;
        if (!val.trim()) return;
        const song = SONGS[songIdx];

        if (isCorrect(val, song)) {
          const pts = POINTS[round];
          score += pts;
          results.push({ title: song.title, pts });
          roundStates[round] = 'won';
          drawLights();
          setFeedback(pick(SWEET[round]), 'good', `+${pts} point${pts > 1 ? 's' : ''}`);
          hearts();
          endSong(true);
        } else {
          const insult = pick(INSULTS[round]);
          roundStates[round] = 'missed';
          if (round === CLIPS.length - 1) {
            results.push({ title: song.title, pts: 0 });
            drawLights();
            setFeedback(insult, 'bad', 'No more seconds left');
            endSong(false);
          } else {
            round++;
            renderRound();
            setFeedback(insult, 'bad', `More music unlocked: ${CLIPS[round]} seconds ▶`);
            guessInput.value = '';
            try { guessInput.focus({ preventScroll: true }); } catch (e) {}
          }
        }
      }

      function showFinal() {
        stopAudio();
        const max = SONGS.length * POINTS[0];
        finalScore.textContent = `${score} / ${max}`;
        recap.innerHTML = results.map(r =>
          `<li><span>${r.title}</span><span>${r.pts > 0 ? '⭐ ' + r.pts : '🙈 0'}</span></li>`
        ).join('');
        const ratio = score / max;
        const lead = ratio > .75 ? "Incredible! You really are my favourite music expert. " :
                     ratio > .4  ? "Not bad at all, kochana! " :
                                   "Okay, we'll listen to them together until you learn them 😘 ";
        finalMsg.textContent = lead + FINAL_MESSAGE;
        show('final');
        hearts(24);
      }

      function resetGame() {
        songIdx = 0; score = 0; results = []; round = 0; locked = false;
        show('game');
        startSong();
      }

      /* ---------- eventi (delegati) ---------- */
      const onClick = (e) => {
        const act = e.target.closest('[data-act]');
        if (!act) return;
        const a = act.dataset.act;
        if (a === 'start') { show('game'); startSong(); }
        else if (a === 'guess') submitGuess();
        else if (a === 'next') {
          stopAudio();
          if (songIdx < SONGS.length - 1) { songIdx++; startSong(); }
          else showFinal();
        }
        else if (a === 'again') resetGame();
      };
      container.addEventListener('click', onClick);

      // ✅ Capture-phase: qualunque tap nel gioco tiene la home in pausa
      const onAnyClick = () => pauseHome();
      container.addEventListener('click', onAnyClick, true);

      const onPlayClick = (e) => { e.stopPropagation(); playClip(); };
      playBtn.addEventListener('click', onPlayClick);

      const onKey = (e) => {
        if (e.key === 'Enter' && !locked && !screens.game.hidden) {
          e.preventDefault();
          submitGuess();
        }
      };
      guessInput.addEventListener('keydown', onKey);

      /* ---------- init ---------- */
      drawLights();
      show('intro');

      /* ---------- destroy ---------- */
      return {
        destroy() {
          destroyed = true;
          container.removeEventListener('click', onClick);
          container.removeEventListener('click', onAnyClick, true); // ✅ cleanup capture
          playBtn.removeEventListener('click', onPlayClick);
          guessInput.removeEventListener('keydown', onKey);

          stopAudio();
          if (audio) {
            audio.pause();
            audio.src = '';
            audio = null;
          }
          timeouts.forEach(id => clearTimeout(id));
          timeouts.clear();
          container.innerHTML = '';
        }
      };
    }
  };
})();