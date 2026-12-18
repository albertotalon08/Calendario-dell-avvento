(() => {
  'use strict';
  const DAY = 15;
  const DIR = 'day15-future/';

  // No song today. To add one later, replace null with:
  // { file: DIR + 'song-day15.mp3', label: 'Title & Artist' }
  const SONG = DIR + 'song-day15.mp3';

  const CONTENT = {
    reason: "Because you’re a curious girl who, just like me, wants to travel the world. We’ll take endless trips together and discover the world around us—together.",
    letter: `
      <p>It’s an incredibly hot day today—a perfect time to talk about something very close to my heart, and I know it’s just as important to you. Our future is in our own hands; I am absolutely certain of that. I envision a future together—a dream filled with travel and peace. One day, we’ll have a home of our own, perhaps a family, and—without a doubt—a list of destinations to explore. You know how much I love this; I adore exploring, learning about new cultures, and discovering new places. The Earth is vast, fantastic, and full of magnificent natural wonders. But my true dream is to experience it all with you, because only with the person I love does it all take on its full meaning.</p>
      <p>Together, we’ll explore distant places and have a fantastic time. I’ve always said that the best thing in life is to travel, learn, stay curious, and engage with different cultural and social environments. My ultimate goal would be to travel the whole world—though I’m not sure if that’s actually possible! I love that, in this passion of mine, I have your support—you, an intrepid, strong, and curious explorer; a real little sweetheart.</p>
      <p>I imagine a prosperous future, full of happiness and love by your side, and I hope that this is your dream as well. I will never grow tired of you.<p>
      <p>I don’t want to take up any more of your time—the minigame awaits, and let me tell you, you’ll be blown away.<p>
      <p>To a future of travel and love—together forever, principessa.<p>
    `,
    phrase: {
      pl: "Każda droga jest piękniejsza, kiedy idę nią z Tobą.",
      it: "Ogni strada è più bella se la percorro con te.",
      sd: "Ònnia caminu est prus bellu cun tui.",
      note: "Where next? Anywhere, as long as it is with you."
    }
  };

  let songEl = null;
  let songBtn = null;
  let extraInstance = null;
  let sheetEl = null;
  let sheetHandler = null;
  let closed = true;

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

  const loadFallback = (src) => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });

  window.DayModules = window.DayModules || {};
  window.DayModules[DAY] = {
    renderExtras(sh, helpers = {}) {
      closed = false;
      const $ = s => sh.querySelector(s);
      const p = CONTENT.phrase;

      // Home music keeps playing today unless a song is configured.
      if (SONG && helpers.pauseHome) helpers.pauseHome();

      const reason = $('.reason');
      if (reason) reason.innerHTML = `<b>Reason #${DAY} why I love you</b><br>${CONTENT.reason}`;

      const det = $('details');
      if (det) {
        det.open = true;
        det.innerHTML = `<summary>Open the letter</summary>${CONTENT.letter}`;
      }

      const phraseSlot = $('#phraseSlot');
      if (phraseSlot) {
        phraseSlot.outerHTML = `
          <div class="phrase d${DAY}-phrase">
            <b>Phrase of the day</b>
            <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
            <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
            <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
            <div class="note">${p.note}</div>
          </div>`;
      }

      const songSlot = $('#songSlot');
      if (songSlot) {
        if (SONG) {
  songSlot.innerHTML = `
    <div class="song-placeholder d${DAY}-song">
      <button type="button" id="playDay${DAY}" aria-label="Play or pause song">▶</button>
      <div class="meta">
        <b>Song of the day</b>
        <i>La musica non c'è - Coez</i>
      </div>
      <audio id="day${DAY}Audio" src="${SONG}" preload="auto"></audio>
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
  sheetEl = sh;
  sheetHandler = () => { if (songEl && songEl.paused) tryPlaySong(helpers); };
  sh.addEventListener('click', sheetHandler, { once: true });
}
      }

      const gameSlot = $('#gameSlot');
      if (!gameSlot) return;
      gameSlot.innerHTML = `<div class="d${DAY}-loading">Loading today's activity…</div>`;

      const mountExtra = () => {
        if (closed) return;
        const api = window['Day' + DAY + 'Game'] || window['Day' + DAY + 'Activity'] || window['Day' + DAY + 'Extra'];
        if (api && typeof api.mount === 'function') {
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
        } else {
          gameSlot.innerHTML = `<div class="d${DAY}-loading">Today's activity could not be loaded.</div>`;
        }
      };

      if (window['Day' + DAY + 'Game'] || window['Day' + DAY + 'Activity'] || window['Day' + DAY + 'Extra']) {
        mountExtra();
      } else {
        const loader = typeof window.loadScripts === 'function'
          ? window.loadScripts([DIR + 'game' + DAY + '.js'])
          : loadFallback(DIR + 'game' + DAY + '.js');
        Promise.resolve(loader).then(mountExtra).catch(() => {
          if (!closed) gameSlot.innerHTML = `<div class="d${DAY}-loading">Today's activity could not be loaded.</div>`;
        });
      }
    },

    cleanup() {
      closed = true;
      stopSong();
      if (sheetEl && sheetHandler) sheetEl.removeEventListener('click', sheetHandler);
      sheetEl = null;
      sheetHandler = null;
      songEl = null;
      songBtn = null;
      if (extraInstance && typeof extraInstance.destroy === 'function') {
        extraInstance.destroy();
      }
      extraInstance = null;
    }
  };
})();