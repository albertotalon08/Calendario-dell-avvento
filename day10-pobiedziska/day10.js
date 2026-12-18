/* ============================================================================
   DAY 9 — "Pobiedziska"
   Quiz a 7 round condotto dalla "Supreme Tour Guide of Pobiedziska"

   FILE DA CARICARE IN QUESTA CARTELLA:
   - song-day9.mp3                          (canzone del giorno: "deszcz na betonie")
   - (le 7 foto vanno in `assets/pobiedziska/` alla radice del progetto)
        round1_rynek.jpg
        round2_debiniec.jpg
        round3_miniatury.jpg
        round4_dworzec.jpg
        round5_puszcza.jpg
        round6_herb.jpg
        round7_okolice.jpg
   ============================================================================ */

(() => {
  'use strict';

  const DAY  = 10;
  const DIR  = 'day10-pobiedziska/';

  const SONG = {
    file: DIR + 'song-day10.mp3',
    label: 'deszcz na betonie'
  };

  const CONTENT = {
    reason: 'Because you made the famous and renowned Pobi my second home—a place I long to return to every single time, and for which I feel an immense sense of nostalgia—you managed to transform an ordinary *gmina* into a paradise for me.',

    letter: `
      <p>My love, today the calendar takes us to <b>Pobi</b>:Its name came about as a joke and has become a constant, but its true name will forever remain a legend. Those 11 letters will remain as impossible to pronounce as they ever were—and still are today.  </p>
      <p>I’ve formed an unbreakable bond by now; every time I see TikToks about Pobi, I feel like a local myself—it really resonates with me. When I come across TikToks claiming to show the "best road in Pobi," I take it personally if Bocna isn’t included in the ranking.</p>
      <p>For me, it will always be a second home—a place that brings me happiness every time I mention it or see it again. You can’t imagine how much I miss all those spots in Pobi; even though they might seem quiet and ordinary, they always bring back wonderful memories. Whenever you suggest going somewhere new, I’m all for it—there’s nothing I don’t like, absolutely nothing, not even those little wooden shacks by the lake, though I still struggle to figure out what they actually are.<p>
      <pMoreover, Pobi is not just a place or a memory; it is a truly all-consuming passion. As you well know, I have become an expert and renowned guide to Pobi—my knowledge knows no bounds; I literally know everything about it, especially the fortress-castle, which I even included among the photos for the game. I have also declared myself the ambassador of Pobi and its minister of foreign affairs—two roles that serve as the culmination of my extensive, long-standing studies and research. You should know that Pobi has become my great love—after you, of course.<p>
      <p>I can't wait to return to Pobi to continue my research; I'm longing to see you, my love—from your Misiu.<p>
    
      `,

    phrase: {
      pl: 'Z tobą każde miejsce jest domem.',
      it: 'Con te, ogni luogo è casa.',
      sd: 'Cun tene, cada logu est domo.',
      note: 'Between Sardinia and Pobiedziska, the only compass I need is your hand.'
    }
  };

  let songEl = null;
  let songBtn = null;
  let extraInstance = null;

  const stopSong = () => {
    if (songEl) { try { songEl.pause(); } catch (e) {} }
    if (songBtn) songBtn.textContent = '▶';
  };

  const tryPlaySong = (helpers) => {
    if (!songEl) return;
    if (helpers && helpers.pauseHome) helpers.pauseHome();
    songEl.play().then(() => {
      if (songBtn) songBtn.textContent = '⏸';
    }).catch(() => {});
  };

  window.DayModules = window.DayModules || {};

  window.DayModules[DAY] = {
    renderExtras(sh, helpers = {}) {
      if (helpers.pauseHome) helpers.pauseHome();

      const $ = s => sh.querySelector(s);
      const p = CONTENT.phrase;

      // --- Reason ---------------------------------------------------------
      const reasonEl = $('.reason');
      if (reasonEl) {
        reasonEl.innerHTML =
          `<b>Reason #${DAY} why I love you</b><br>${CONTENT.reason}`;
      }

      // --- Letter ---------------------------------------------------------
      const det = $('details');
      if (det) {
        det.open = true;
        det.innerHTML =
          `<summary>Open the letter</summary>${CONTENT.letter}`;
      }

      // --- Phrase (3 lingue) ---------------------------------------------
      const phraseSlot = $('#phraseSlot');
      if (phraseSlot) {
        phraseSlot.outerHTML = `
          <div class="phrase d10-phrase">
            <b>Phrase of the day</b>
            <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
            <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
            <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
            <div class="note">${p.note}</div>
          </div>`;
      }

      // --- Song -----------------------------------------------------------
      const songSlot = $('#songSlot');
      if (songSlot) {
        songSlot.innerHTML = `
          <div class="song-placeholder d10-song">
            <button type="button" id="playDay${DAY}" aria-label="Play or pause song">▶</button>
            <div class="meta">
              <b>Song of the day</b>
              <i>${SONG.label}</i>
            </div>
            <audio id="day${DAY}Audio" src="${SONG.file}" preload="auto"></audio>
          </div>`;
      }

      songEl  = $('#day' + DAY + 'Audio');
      songBtn = $('#playDay' + DAY);

      if (songEl && songBtn) {
        songEl.onended = () => { songBtn.textContent = '▶'; };
        songEl.onerror = () => { songBtn.textContent = '!'; };
        songBtn.onclick = (e) => {
          e.stopPropagation();
          if (songEl.paused) tryPlaySong(helpers);
          else stopSong();
        };

        tryPlaySong(helpers);

        sh.addEventListener('click', () => {
          if (songEl && songEl.paused) tryPlaySong(helpers);
        }, { once: true });
      }

      // --- Game / Activity ------------------------------------------------
      const gameSlot = $('#gameSlot');
      if (!gameSlot) return;

      gameSlot.innerHTML = `<div class="d10-loading">Loading today's tour…</div>`;

      const mountExtra = () => {
        const api = window['Day' + DAY + 'Extra'];
        if (api && typeof api.mount === 'function') {
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
        }
      };

      if (window['Day' + DAY + 'Extra']) {
        mountExtra();
      } else if (typeof window.loadScripts === 'function') {
        window.loadScripts([DIR + 'game' + DAY + '.js'])
          .then(mountExtra)
          .catch(() => {
            gameSlot.innerHTML =
              `<div class="d10-loading">Could not load the tour. Try reopening the day.</div>`;
          });
      } else {
        gameSlot.innerHTML =
          `<div class="d10-loading">Could not load the tour. Try reopening the day.</div>`;
      }
    },

    cleanup() {
      stopSong();
      if (extraInstance && typeof extraInstance.destroy === 'function') {
        try { extraInstance.destroy(); } catch (e) {}
        extraInstance = null;
      }
      songEl = null;
      songBtn = null;
    }
  };
})();