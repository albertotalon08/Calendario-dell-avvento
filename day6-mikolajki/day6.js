/* ============================================================
   GIORNO 6 – MIKOŁAJKI (Caccia alle scarpe)
   Cartella: day6-mikolajki/
   Si registra in window.DayModules[6]; app.js lo carica da solo.
   ============================================================ */
(() => {
  'use strict';
  const DAY = 6;
  const DIR = 'day6-mikolajki/';
  const SONG = {
    file: DIR + 'song-day6.mp3',
    label: 'Last Christmas — Wham!'
  };

  const CONTENT = {
    reason:
      "How could I not love a girl as charming and interesting as you? I love Poland just as much as I love you; you’ve opened up a whole new world to me, and I’ve become addicted to it.",
    letter: `
      <p>Happy Mikołajki, my love.</p>
      <p>Tonight in Poland, shoes are lined up by the window and near the door waiting for <em>Święty Mikołaj</em> to pass by in the quiet of the night. </p>
      <p>Did you think I hadn’t thoroughly researched Polish Christmas before organizing all this? Well, you’re dead wrong. You may be Sardinian, but I’m Polish—there’s no getting around that! Besides, I’m Pobi’s tour guide; how could I possibly not know about this holiday?</p>
      <p>If I were "Święty Mikołaj", I’d certainly know how to handle things. If he happens to give you a "rózga", let me know immediately—you deserve only lovely gifts; after all, you’re the best girl in the world. You deserve nothing but wonderful little presents and plenty of sweets.<p>
      <p>I love you so much, and I love Poland. I promise you that I’ll learn Polish and become even more patriotic than you are (we’ll invade Germany just for spite!).<p>
      <p>With all my heart,<br>Bejbisek</p>
    `,
    phrase: {
      pl: "Wesołych Mikołajek! Jesteś moim najpiękniejszym prezentem.",
      it: "Buon Mikołajki! Sei il mio regalo più bello.",
      sd: "Bonu Mikołajki! Tui ses su regalu prus bellu miu.",
      note: "6 December · Święty Mikołaj leaves sweets in clean boots — and a playful rózga for the naughty ones."
    }
  };

  let songEl = null;
  let songBtn = null;
  let gameInstance = null;

  const stopSong = () => {
    if (songEl) songEl.pause();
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

      $('.reason').innerHTML = `<b>Reason #${DAY} why I love you</b><br>${CONTENT.reason}`;

      const det = $('details');
      det.open = true;
      det.innerHTML = `<summary>Open the Mikołajki letter</summary>${CONTENT.letter}`;

      $('#phraseSlot').outerHTML = `
        <div class="phrase d6-phrase">
          <b>Phrase of the day · Mikołajki</b>
          <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
          <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
          <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
          <div class="note">${p.note}</div>
        </div>`;

      $('#songSlot').innerHTML = `
        <div class="song-placeholder d6-song">
          <button id="playDay6" aria-label="Play or pause Last Christmas">▶</button>
          <div class="meta">
            <b>Song of the day</b>
            <i>${SONG.label}</i>
          </div>
          <audio id="day6Audio" src="${SONG.file}" preload="auto" autoplay></audio>
        </div>`;

      songEl = $('#day6Audio');
      songBtn = $('#playDay6');
      songEl.onended = () => { songBtn.textContent = '▶'; };
      songBtn.onclick = () => {
        if (songEl.paused) tryPlaySong(helpers);
        else stopSong();
      };

      // Tentativo immediato + fallback al primo tocco dentro la scheda
      tryPlaySong(helpers);
      sh.addEventListener('pointerdown', () => {
        if (songEl && songEl.paused) tryPlaySong(helpers);
      }, { once: true });

      const gameSlot = $('#gameSlot');
      gameSlot.innerHTML = `<div class="d6-loading">Polishing the boots for Święty Mikołaj…</div>`;

      const start = () => {
        if (window.Day6ShoeHunt && typeof window.Day6ShoeHunt.mount === 'function') {
          gameInstance = window.Day6ShoeHunt.mount(gameSlot, { dir: DIR });
        }
      };

      if (window.Day6ShoeHunt) {
        start();
      } else if (typeof window.loadScripts === 'function') {
        window.loadScripts([DIR + 'game6.js']).then(start);
      }
    },

    cleanup() {
      stopSong();
      if (gameInstance && typeof gameInstance.destroy === 'function') {
        gameInstance.destroy();
        gameInstance = null;
      }
    }
  };
})();