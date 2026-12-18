(() => {
  'use strict';
  const DAY = 13;
  const DIR = 'day13-lucia/';
  const SONG = {
    file: DIR + 'song-day13.mp3',
    label: 'Ma Meilleure Ennemie — Stromae & Pomme'
  };

  const CONTENT = {
    reason: "Because our love is like a candle that will never go out—one that lights our way through the darkest moments and will always show us the path forward.",
    letter: `
      <p>Today is a special day for both Italian and Polish culture: it is Saint Lucy’s Day, a unique Sunday in Advent leading up to Christmas. It is also a day dedicated to light—after all, the name "Lucia" is derived from the Latin word *lux*, meaning "light." This light of ours shines upon us not just today; our candle is inexhaustible, infinite.</p>
      <p>At the same time, you are my own light—you shine and radiate brilliance; there’s a reason I call you "słoneczny". You are beautiful, and you brighten my days, bringing joy and happiness.</p>
      <p>But that’s not all—as you well know, "light" in my house can sometimes come with a few little complications. I don’t think you’ll ever forget the time my mother turned off the light, leaving you in the dark—in the depths of total obscurity! Just thinking about it still makes me laugh; it’s impossible not to.</p>
      <p>Today, let’s light a candle together. And if anyone tries to blow it out... we’ll simply light it again, even brighter. Always. Buona Santa Lucia amore!</p>
    `,
    phrase: {
      pl: 'Nawet w ciemności świecisz najjaśniej.',
      it: 'Anche al buio, sei la mia luce.',
      sd: 'Fintzas a sa iscuridade, ses sa lughe mea.',
      note: 'Santa Lucia, la notte più lunga — ma con te non è mai buio.'
    }
  };

  let songEl = null;
  let songBtn = null;
  let extraInstance = null;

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
      det.innerHTML = `<summary>Open the letter</summary>${CONTENT.letter}`;

      $('#phraseSlot').outerHTML = `
        <div class="phrase d${DAY}-phrase">
          <b>Phrase of the day</b>
          <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
          <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
          <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
          <div class="note">${p.note}</div>
        </div>`;

      $('#songSlot').innerHTML = `
        <div class="song-placeholder d${DAY}-song">
          <button type="button" id="playDay${DAY}" aria-label="Play or pause song">▶</button>
          <div class="meta">
            <b>Song of the day</b>
            <i>${SONG.label}</i>
          </div>
          <audio id="day${DAY}Audio" src="${SONG.file}" preload="auto"></audio>
        </div>`;

      songEl = $('#day' + DAY + 'Audio');
      songBtn = $('#playDay' + DAY);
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

      const gameSlot = $('#gameSlot');
      gameSlot.innerHTML = `<div class="d${DAY}-loading">Loading today's activity…</div>`;

      const mountExtra = () => {
        const api = window['Day' + DAY + 'Extra'];
        if (api && typeof api.mount === 'function') {
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
        }
      };

      if (window['Day' + DAY + 'Extra']) {
        mountExtra();
      } else if (typeof window.loadScripts === 'function') {
        window.loadScripts([DIR + 'game' + DAY + '.js']).then(mountExtra);
      }
    },

    cleanup() {
      stopSong();
      if (extraInstance && typeof extraInstance.destroy === 'function') {
        extraInstance.destroy();
        extraInstance = null;
      }
    }
  };
})();