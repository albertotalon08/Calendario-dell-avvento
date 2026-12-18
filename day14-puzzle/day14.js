(() => {
  'use strict';
  const DAY = 14;
  const DIR = 'day14-puzzle/';
  const SONG = {
    file: DIR + 'song-day14.mp3',
    label: 'Apocalypse — Cigarettes After Sex'
  };

  const CONTENT = {
    reason: "Because every day we add a little brick to our beautiful, colorful mosaic—a mosaic that we will carry with us, and which we will continue to shape into a work of art.",
    letter: `
      <p>My love,</p>
      <p>I wanted to dedicate today to a wonderful concept—one that might seem simple, yet is truly fascinating. A jigsaw puzzle is no small feat; especially when there are countless pieces, it’s easy to feel lost, not knowing where to begin. But, piece by piece, the image begins to take shape. You start with the edges—looking for pieces with a straight side—because it’s always best to begin with the simplest parts. Gradually, as you add more pieces, you get the hang of it; the hidden picture starts to emerge, and you follow that path.</p>
      <p>In the same way, when we first met, we were like scattered puzzle pieces—lacking context, with little information, and no clear sense of what the other’s shape might be. Yet, we placed our trust in each other, put in the effort, and—starting with the simplest, most lighthearted conversations—we got to know one another better. Now, the puzzle is well underway; we can’t see the end yet—who knows if we’ll ever truly finish it?—but I certainly won’t be giving up on it. Each day, we’ll add another piece, and the work of art, currently veiled, will eventually be revealed. It takes commitment, thought, and patience—but the result "Ne vale la pena", as we say in Italian.</p>
      <p>Today, you have a little puzzle to solve; I hope you enjoy it to the fullest.</p>
      
      <p>Merry Christmas, my love. From your Bejbisek</p>
    `,
    phrase: {
      pl: "Kawałek po kawałku, wszystko znajduje swoje miejsce. Ty jesteś moim.",
      it: "Pezzo dopo pezzo, ogni cosa trova il suo posto. Tu sei il mio.",
      sd: "A pezzu a pezzu, totu agatat su logu sou. Tue ses su meu.",
      note: "Piece by piece — the picture of us."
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
      gameSlot.innerHTML = `<div class="d${DAY}-loading">Loading today's puzzle…</div>`;

      const mountExtra = () => {
        const api = window['Day' + DAY + 'Extra'] || window['Day' + DAY + 'Game'];
        if (api && typeof api.mount === 'function') {
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
        }
      };

      if (window['Day' + DAY + 'Extra'] || window['Day' + DAY + 'Game']) {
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