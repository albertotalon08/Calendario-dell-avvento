/* ============================================================================
   DAY 9 — Pobiedziska Quiz (7 round)
   Registrato come window.Day9Extra = { mount(container, opts) -> { destroy } }
   (compatibile anche con window.Day9Game)

   FOTO ATTESE (cartella di progetto: `assets/pobiedziska/`):
     round1_rynek.jpg     — Rynek / centro storico
     round2_debiniec.jpg  — Jezioro Dębiniec / laghi
     round3_miniatury.jpg — Skansen Miniatur Szlaku Piastowskiego
     round4_dworzec.jpg   — Dworzec / stazione / binari
     round5_puszcza.jpg   — Puszcza Zielonka / bosco
     round6_herb.jpg      — Herb / stemma di Pobiedziska
     round7_okolice.jpg   — Okolice / dintorni

   Le foto mancanti mostrano un placeholder SVG; l'utente può caricarle
   al volo con il pulsante "Upload Photo" (object URLs, revoked on destroy).
   ============================================================================ */

(function () {
  'use strict';

  // ------------------------------------------------------------------------
  // DATI DEI 7 ROUND
  // ------------------------------------------------------------------------
  const ROUNDS = [
    {
      photo: 'round1_rynek.jpg',
      photoLabel: 'Rynek / town square',
      question: 'Look at this place. Everyone knows when Pobiedziska officially received its town charter (<i>prawa miejskie</i>) in the 13th century — it is obvious! Which year was it?',
      options: ['1793', '1410', '1569', '1257'],
      correct: 3,
      reactionWrong: 'WRONG. 1410? 1569? 1793? Are you collecting wrong centuries like stamps? Everyone knows it was <b>1257</b>. You are the only one that doesn\'t know it, while I know everything about Pobiedziska.',
      reactionRight: 'Oh, look at that. <b>1257</b>. Did you read it somewhere, or was it… intuition? Either way, I am barely impressed. It is obvious, of course.',
      explanation: 'Pobiedziska received its <i>prawa miejskie</i> (town rights/charter) in <b>1257</b>. In Polish administrative and historical terminology you have <i>gmina miejsko-wiejska</i> (urban-rural municipality), <i>sołectwo</i> (village administrative unit), and <i>powiat poznański</i> (Poznań county) within the <i>województwo wielkopolskie</i> (Greater Poland voivodeship). It is obvious, really — you are the only one that doesn\'t know it, while I know everything about Pobiedziska!'
    },
    {
      photo: 'round2_Biezdruchowo.jpg',
      photoLabel: 'Jezioro Biezdruchowo / lakes',
      question: 'Everyone knows Pobiedziska is surrounded by lakes and green areas in Greater Poland. Looking at this lake/water spot, which of these lakes belongs to the <i>Gmina Pobiedziska</i> area?',
      options: ['Jezioro Śniardwy', 'Morskie Oko', 'Jezioro Biezdruchowo', 'Jezioro Solińskie'],
      correct: 2,
      reactionWrong: 'Morskie Oko?! In Pobiedziska?! That is in the Tatras, you geography criminal. It is <b>Jezioro Biezdruchowo</b>. OBVIOUSLY. You are the only one that doesn\'t know it, while I know everything about Pobiedziska.',
      reactionRight: 'Correct. <b>Jezioro Biezdruchowo</b>. See, it wasn\'t so hard. Everyone knows this — even you, apparently, today.',
      explanation: '<i>Jezioro Biezdruchowo</i> (and nearby lakes like Stęszewskie, Wronczyńskie, or 5-minute-lake) is part of the local lake and recreation landscape of the municipality. In Polish geography/planning terms you talk about <i>linia brzegowa</i> (shoreline), <i>użytki rolne</i> (agricultural land), and <i>tereny zieleni</i> (green areas). Honestly, it is obvious — everyone knows this, and you are the only one that doesn\'t know it, while I know everything about Pobiedziska!'
    },
    {
      photo: 'round3_miniatury.webp',
      photoLabel: 'Skansen Miniatur Szlaku Piastowskiego',
      question: 'Here is a classic Pobiedziska attraction along the Piast Route (<i>Szlak Piastowski</i>). It is obvious what scale these famous scale models in the <i>Skansen Miniatur</i> are built in — tell me before I lose patience!',
      options: ['1:20', '1:100', '1:5', '1:500'],
      correct: 0,
      reactionWrong: '1:500?! The miniatures would be the size of my thumb! No, no, no. <b>1:20</b>. Everyone knows the <i>skala</i>. You are the only one that doesn\'t know it, while I know everything about Pobiedziska.',
      reactionRight: '<b>1:20</b>. Precisely. Was that so difficult? It is obvious to anyone who has actually looked at a <i>makieta</i>. I am, of course, not surprised.',
      explanation: 'The miniatures in the <i>Skansen Miniatur Szlaku Piastowskiego</i> (opened in 1998 for the 950th anniversary of Pobiedziska, right next to <i>Gród Pobiedziska</i>) are built at a <i>skala</i> (scale) of <b>1:20</b>, representing <i>zabytki</i> (historical monuments) and <i>makiety</i> (scale models) along the <i>Szlak Piastowski</i> (Piast Route). Everyone knows this; you are the only one that doesn\'t know it, while I know everything about Pobiedziska!'
    },
    {
      photo: 'round4_dworzec.jpg',
      photoLabel: 'Dworzec / railway station',
      question: 'Pobiedziska sits right on a key railway corridor between Poznań and Gniezno. Everyone knows the official number of this main railway line (<i>linia kolejowa</i>) passing through Pobiedziska — don\'t embarrass yourself!',
      options: ['Linia kolejowa nr 353', 'Linia kolejowa nr 1', 'Linia kolejowa nr 131', 'Linia kolejowa nr 202'],
      correct: 0,
      reactionWrong: '<i>Linia kolejowa nr 1</i>?! That is Warsaw–Katowice, you sweet ignorant soul. Pobiedziska is on <b>353</b>. Everyone knows. You are the only one that doesn\'t know it, while I know everything about Pobiedziska.',
      reactionRight: '<b>353</b>. Obviously. The Poznań Wschód–Skandawa corridor. I would be worried if you had gotten this wrong. Well. More worried.',
      explanation: 'Pobiedziska lies on <i>linia kolejowa nr 353</i> (the Poznań Wschód–Skandawa railway line), with infrastructure terms like <i>stacja kolejowa</i> (railway station), <i>peron</i> (platform), <i>układ torowy</i> (track layout), and <i>przejazd kolejowy</i> (level crossing). It is obvious to anyone who actually pays attention — you are the only one that doesn\'t know it, while I know everything about Pobiedziska!'
    },
    {
      photo: 'round5_puszcza.webp',
      photoLabel: 'Puszcza Zielonka / woodland',
      question: 'Look at this woodland scenery around Pobiedziska. Everyone knows which landscape park (<i>park krajobrazowy</i>) covers a big part of the forested area right next to the town!',
      options: ['Karkonoski Park Narodowy', 'Park Krajobrazowy Puszcza Zielonka', 'Słowiński Park Narodowy', 'Tatrzański Park Narodowy'],
      correct: 1,
      reactionWrong: 'Karkonoski? Tatrzański? Do you think Pobiedziska sits on a mountain? It is <b>Puszcza Zielonka</b>. Everyone knows. You are the only one that doesn\'t know it, while I know everything about Pobiedziska.',
      reactionRight: '<b>Puszcza Zielonka</b>. Correct. The forest complex, the <i>lesistość</i>, all of it. See, that was not so painful, was it?',
      explanation: '<i>Puszcza Zielonka</i> (along with <i>Promno</i> nearby) is a protected <i>park krajobrazowy</i> (landscape park) featuring <i>lesistość</i> (forest cover percentage), <i>kompleks leśny</i> (forest complex), and <i>ochrona przyrody</i> (nature conservation). Everyone knows it, it is obvious — you are the only one that doesn\'t know it, while I know everything about Pobiedziska!'
    },
    {
      photo: 'round6_herb.png',
      photoLabel: 'Herb / coat of arms',
      question: 'Even the name Pobiedziska has a legendary origin tied to <i>pobieda</i> (victory) and King Casimir I the Restorer (<i>Kazimierz Odnowiciel</i>). In which year is that naming legend traditionally dated?',
      options: ['1385', '966', '1048', '1795'],
      correct: 2,
      reactionWrong: '966? 1385? You are just picking dates from the big book now, aren\'t you? <b>1048</b>. And the <i>pobieda</i> — the victory — is literally in the name. Everyone knows. You are the only one that doesn\'t know it, while I know everything about Pobiedziska.',
      reactionRight: '<b>1048</b>. The legend of <i>Kazimierz Odnowiciel</i> and the <i>pobieda</i>. Correct. Maybe there is hope for you after all.',
      explanation: 'According to tradition, the name <i>Pobiedziska</i> is linked to the year <b>1048</b> and <i>Kazimierz Odnowiciel</i>, connected to <i>pobieda</i> (victory), while civic symbols include <i>herb</i> (coat of arms), <i>flaga</i> (flag), and <i>terytorium gminy</i> (municipal territory). It is obvious — everyone knows this, and you are the only one that doesn\'t know it, while I know everything about Pobiedziska!'
    },
    {
      photo: 'round7_okolice.jpg',
      photoLabel: 'Okolice / surroundings',
      question: 'Final round, let\'s see if you survive my supreme tour! Which <i>powiat</i> (county) and postal code prefix (<i>kod pocztowy</i>) belong to Pobiedziska?',
      options: ['Powiat kaliski & 62-800', 'Powiat gnieźnieński & 62-200', 'Powiat pilski & 64-920', 'Powiat poznański & 62-010'],
      correct: 3,
      reactionWrong: 'Final round and you fell. Of course. <b>Powiat poznański</b>. <b>Kod pocztowy 62-010</b>. Everyone knows. You are the only one that doesn\'t know it, while I know everything about Pobiedziska.',
      reactionRight: '<b>62-010</b>. <b>Powiat poznański</b>. Correct. And with that, my tour ends. Try not to forget everything I taught you before dinner.',
      explanation: 'Pobiedziska belongs to <i>powiat poznański</i> (Poznań county), has postal code <b>62-010</b>, <i>numer kierunkowy</i> (area code) <b>61</b>, and local vehicle registration prefixes like <b>PZ</b> / <b>POZ</b> (<i>tablice rejestracyjne</i>). Even on the last question, it is obvious — everyone knows it, and you are the only one that doesn\'t know it, while I know everything about Pobiedziska!'
    }
  ];

  const LETTERS = ['A', 'B', 'C', 'D'];

  // SVG placeholder (wycinanki-inspired)
  const PLACEHOLDER_SVG = `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="60" cy="60" r="52" fill="none" stroke="#d62839" stroke-width="1.5" stroke-dasharray="3 4"/>
      <circle cx="60" cy="60" r="38" fill="#f6d98e" opacity="0.35"/>
      <path d="M60 20 L68 42 L92 42 L73 56 L81 78 L60 64 L39 78 L47 56 L28 42 L52 42 Z" fill="#d62839" opacity="0.85"/>
      <text x="60" y="106" text-anchor="middle" font-size="6.5" fill="#8a1b2a" font-family="Georgia, serif" letter-spacing="1">PHOTO COMING SOON</text>
    </svg>`;

  // ------------------------------------------------------------------------
  // STATO MODULO
  // ------------------------------------------------------------------------
  let state = null;
  let rootEl = null;
  let containerEl = null;
  let objectUrls = [];

  // ------------------------------------------------------------------------
  // HELPERS
  // ------------------------------------------------------------------------
  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function tryLoadPhoto(img, sources) {
    let idx = 0;
    const attempt = () => {
      if (idx >= sources.length) {
        img.classList.remove('loaded');
        return;
      }
      const src = sources[idx++];
      img.onload  = () => img.classList.add('loaded');
      img.onerror = attempt;
      img.src = src;
    };
    attempt();
  }

  // ------------------------------------------------------------------------
  // RENDER: HEADER
  // ------------------------------------------------------------------------
  function renderHeader() {
    return `
      <div class="d10-badge-row">
        <span class="d10-badge">Wielkopolska</span>
        <span class="d10-badge gold">Powiat poznański</span>
      </div>
      <div class="d10-guide-banner">
        <div class="d10-guide-avatar" aria-hidden="true">🎩</div>
        <div class="d10-guide-text">
          <b>Supreme Tour Guide of Pobiedziska</b><br>
          <i>Welcome to my tour. Try to keep up — I will not slow down.</i>
        </div>
      </div>
      `;
  }

  // ------------------------------------------------------------------------
  // RENDER: STATUS BAR
  // ------------------------------------------------------------------------
  function renderStatus() {
    const round = state.currentRound;
    const total = ROUNDS.length;
    const dots = ROUNDS.map((_, i) => {
      const cls = i < round ? 'done' : (i === round ? 'active' : '');
      return `<span class="d10-dot ${cls}"></span>`;
    }).join('');

    return `
      <div class="d10-status">
        <span>Round ${round + 1} / ${total}</span>
        <span>Score: <span class="d10-score-val">${state.score}</span></span>
      </div>
      <div class="d10-progress" aria-hidden="true">${dots}</div>`;
  }

  // ------------------------------------------------------------------------
  // RENDER: PHOTO SLOT
  // ------------------------------------------------------------------------
  function renderPhoto(round, sources) {
    // NB: sources vengono passati solo per leggere il primo src "tentativo";
    //      l'effettiva logica di fallback è in attachPhotoHandlers.
    const initialSrc = sources[0] || '';
    return `
      <div class="d10-photo-wrap">
        <div class="d10-photo-placeholder">${PLACEHOLDER_SVG}</div>
        <img
          class="d10-photo-img"
          src="${esc(initialSrc)}"
          alt="${esc(round.photoLabel)}"
          loading="lazy"
        />
        <button type="button" class="d10-upload-btn" aria-label="Upload photo">
          📷 Upload Photo
        </button>
        <input type="file" accept="image/*" hidden />
      </div>`;
  }

  // ------------------------------------------------------------------------
  // RENDER: ROUND (question phase)
  // ------------------------------------------------------------------------
  function renderRound() {
    if (!rootEl) return;

    const round = ROUNDS[state.currentRound];
    const sources = [
      'day10-pobiedziska/' + round.photo,
      (state.dir || '') + 'day10-pobiedziska/' + round.photo
    ];

    rootEl.innerHTML = `
      ${renderHeader()}
      ${renderStatus()}
      ${renderPhoto(round, sources)}
      <div class="d10-question">${round.question}</div>
      <div class="d10-options" role="group" aria-label="Answer options">
        ${round.options.map((opt, i) => `
          <button type="button" class="d10-option" data-idx="${i}">
            <span class="d10-opt-letter">${LETTERS[i]}</span>
            <span class="d10-opt-text">${esc(opt)}</span>
          </button>
        `).join('')}
      </div>
      <div class="d10-feedback-zone"></div>
    `;

    // Photo slot: auto-load + upload
    const photoWrap = rootEl.querySelector('.d10-photo-wrap');
    if (photoWrap) {
      const img = photoWrap.querySelector('.d10-photo-img');
      const uploadBtn = photoWrap.querySelector('.d10-upload-btn');
      const fileInput = photoWrap.querySelector('input[type="file"]');

      tryLoadPhoto(img, sources);

      if (uploadBtn && fileInput) {
        uploadBtn.addEventListener('click', (e) => {
          e.preventDefault();
          fileInput.click();
        });

        fileInput.addEventListener('change', () => {
          const file = fileInput.files && fileInput.files[0];
          if (!file) return;
          try {
            const objUrl = URL.createObjectURL(file);
            objectUrls.push(objUrl);
            img.classList.remove('loaded');
            img.onload  = () => img.classList.add('loaded');
            img.onerror = null;
            img.src = objUrl;
          } catch (err) {
            // Silently ignore — placeholder stays visible.
          }
        });
      }
    }

    // Option buttons
    rootEl.querySelectorAll('.d10-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        if (!Number.isNaN(idx)) handleAnswer(idx);
      });
    });
  }

  // ------------------------------------------------------------------------
  // HANDLE ANSWER
  // ------------------------------------------------------------------------
  function handleAnswer(idx) {
    if (!state || state.answered) return;
    const round = ROUNDS[state.currentRound];
    if (!round) return;

    state.answered = true;
    state.chosen = idx;
    const isCorrect = idx === round.correct;
    if (isCorrect) state.score++;

    // Update option buttons
    const optionEls = rootEl.querySelectorAll('.d10-option');
    optionEls.forEach((el, i) => {
      el.disabled = true;
      if (i === round.correct) el.classList.add('correct');
      else if (i === idx)      el.classList.add('wrong');
      else                     el.classList.add('dimmed');
    });

    // Update score in status bar
    const scoreEl = rootEl.querySelector('.d10-score-val');
    if (scoreEl) scoreEl.textContent = state.score;

    // Render feedback
    const fbZone = rootEl.querySelector('.d10-feedback-zone');
    if (!fbZone) return;

    const reaction = isCorrect ? round.reactionRight : round.reactionWrong;

    fbZone.innerHTML = `
      <div class="d10-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}">
        <div class="d10-guide-banner">
          <div class="d10-guide-avatar" aria-hidden="true">🎩</div>
          <div class="d10-guide-text">${reaction}</div>
        </div>
        <div class="d10-explanation">${round.explanation}</div>
        <button type="button" class="d10-next">
          ${state.currentRound === ROUNDS.length - 1 ? 'See the diploma →' : 'Next round →'}
        </button>
      </div>`;

    const nextBtn = fbZone.querySelector('.d10-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.currentRound === ROUNDS.length - 1) {
          renderFinal();
        } else {
          state.currentRound++;
          state.answered = false;
          state.chosen = null;
          renderRound();
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // RENDER: FINAL / DIPLOMA
  // ------------------------------------------------------------------------
  function getFinalReaction(score) {
    const total = ROUNDS.length;
    if (score === total) {
      return 'I… am almost impressed. ALMOST. You are the only one that could surprise me, and I suppose you did. Do not let it go to your head.';
    }
    if (score >= 5) {
      return 'Not bad, for someone who isn\'t me. But everyone knows the last one was a fluke. Do not quote me on the fluke.';
    }
    if (score >= 3) {
      return 'Mediocre. But I have seen worse. Barely. You are the only one that doesn\'t know it, while I know everything about Pobiedziska — and after this tour, so should you.';
    }
    return 'This was… painful. You are the only one that doesn\'t know it, while I know everything about Pobiedziska. Go study, then come back and apologize to me personally.';
  }

  function getDiplomaRank(score) {
    const total = ROUNDS.length;
    if (score === total) return 'Honorary Supreme Citizen of Pobiedziska';
    if (score >= 5)      return 'Almost Supreme (But Not Quite)';
    if (score >= 3)      return 'Certified Tourist — Barely';
    return 'Needs Remedial Pobiedziska Lessons';
  }

  function renderFinal() {
    if (!rootEl) return;

    state.finished = true;
    const total = ROUNDS.length;
    const reaction = getFinalReaction(state.score);
    const rank = getDiplomaRank(state.score);

    rootEl.innerHTML = `
      ${renderHeader()}
      <div class="d10-final">
        <div class="d10-guide-banner">
          <div class="d10-guide-avatar" aria-hidden="true">🎩</div>
          <div class="d10-guide-text">${reaction}</div>
        </div>
        <div class="d10-diploma">
          <div class="d10-diploma-inner">
            <p class="d10-diploma-title">Diploma of the Supreme Tour Guide</p>
            <p class="d10-diploma-rank">${esc(rank)}</p>
            <p class="d10-diploma-score">${state.score} / ${total}</p>
            <p class="d10-diploma-sign">— The Supreme Tour Guide of Pobiedziska</p>
          </div>
        </div>
        <button type="button" class="d10-play-again">Play Again</button>
      </div>`;

    const again = rootEl.querySelector('.d10-play-again');
    if (again) {
      again.addEventListener('click', resetGame);
    }
  }

  // ------------------------------------------------------------------------
  // RESET / MOUNT / DESTROY
  // ------------------------------------------------------------------------
  function resetGame() {
    if (!state) return;
    state.currentRound = 0;
    state.answered = false;
    state.chosen = null;
    state.score = 0;
    state.finished = false;
    renderRound();
  }

  function mount(container, opts) {
    containerEl = container;
    const dir = (opts && opts.dir) || '';

    // Reset object URLs from previous mounts (safety)
    objectUrls.forEach((u) => {
      try { URL.revokeObjectURL(u); } catch (e) {}
    });
    objectUrls = [];

    state = {
      currentRound: 0,
      answered: false,
      chosen: null,
      score: 0,
      finished: false,
      dir: dir
    };

    if (containerEl) containerEl.innerHTML = '';

    rootEl = document.createElement('div');
    rootEl.className = 'd10-game';
    if (containerEl) containerEl.appendChild(rootEl);

    renderRound();

    return {
      destroy: destroy
    };
  }

  function destroy() {
    objectUrls.forEach((u) => {
      try { URL.revokeObjectURL(u); } catch (e) {}
    });
    objectUrls = [];

    if (rootEl && rootEl.parentNode) {
      rootEl.parentNode.removeChild(rootEl);
    }
    rootEl = null;
    if (containerEl) containerEl.innerHTML = '';
    containerEl = null;
    state = null;
  }

  // ------------------------------------------------------------------------
  // REGISTRAZIONE
  // ------------------------------------------------------------------------
  window.Day10Extra = { mount: mount, destroy: destroy };
  // Compatibilità con eventuale pattern alternativo
  window.Day10Game  = window.Day10Extra;
})();