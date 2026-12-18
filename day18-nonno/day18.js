(() => {
  'use strict';
  const DAY = 18;
  const DIR = 'day18-nonno/';
  const SONG = {
    file: DIR + 'song-day18.mp3',
    label: 'Mario Kart'
  };

  const CONTENT = {
    reason: "Because, despite all the difficulties we faced, we laugh about it now—and even today, we can say that we survived that car trip with my grandfather: a legendary, one-of-a-kind experience.",
    letter: `
      <p>We can recount this event in glorious terms; bards will sing of it in the future odyssey of that famous voyage to Cagliari with my grandfather. It was a moment when, with great courage, we undertook the longest and most perilous crossing of our lives. It shall go down in the annals, and in the days to come, we will be able to tell the tale of this glorious feat.</p>
      <p>Together, we were never afraid; even in the most dangerous and risky moments, we gave each other strength and courage, filling the void with laughter. My grandfather has likely forgotten that day by now—you know, he’s beginning to develop Alzheimer’s—but then again, he was never much of a pilot, even back then.</p>
      <p>You have a way of making every little moment a happy one; with you, everything is simple—you are truly adorable.</p>
      <p>I love you so much—with all my love, from your "kotku."</p>
    `,
    phrase: {
      pl: "Co nagle, to po diable.",
      it: "Chi va piano va sano e va lontano.",
      sd: "Chini andat a pàsiu, andat sanu e andat lontanu.",
      note: "Nonno's driving philosophy, officially translated: slow and steady gets you far. (Slightly lost, but far.)"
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
    const p = songEl.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (songBtn) songBtn.textContent = '⏸';
      }).catch(() => {});
    }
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
        if (songEl && songEl.paused && songBtn && songBtn.textContent !== '!') tryPlaySong(helpers);
      }, { once: true });

      const gameSlot = $('#gameSlot');
      gameSlot.innerHTML = `<div class="d${DAY}-loading">Starting the engine…</div>`;

      const mountExtra = () => {
        const api = window['Day' + DAY + 'Extra'];
        if (api && typeof api.mount === 'function') {
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
        } else {
          gameSlot.innerHTML = `<div class="d${DAY}-loading">Nonno forgot the keys. Please reload.</div>`;
        }
      };

      if (window['Day' + DAY + 'Extra']) {
        mountExtra();
      } else if (typeof window.loadScripts === 'function') {
        window.loadScripts([DIR + 'game' + DAY + '.js']).then(mountExtra).catch(() => {
          gameSlot.innerHTML = `<div class="d${DAY}-loading">Nonno forgot the keys. Please reload.</div>`;
        });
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