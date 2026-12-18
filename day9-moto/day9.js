(() => {
  'use strict';
  const DAY = 9;
  const DIR = 'day9-moto/';
  const SONG = {
    file: DIR + 'song-day9.mp3',
    label: '50 Special — Lùnapop'
  };

  const CONTENT = {
    reason: "Because together we’ve created unforgettable memories—among them, the motorcycle rides I will never forget. I love sharing this passion, and I love your desire to explore, just like me.",
    letter: `
      <p>I never could have imagined that you would enjoy riding a motorcycle through our magnificent landscapes so much. I was truly captivated by it. I tried to show you many beautiful places, and I am certain that we will have the chance to travel together, with you holding on to me as we ride.</p>
      <p>It makes me incredibly happy to go for motorcycle rides with you—with our "piesenka" playing—while we’re wrapped in each other’s arms. I dream of a life where we can explore Italy and Poland together, side by side—or perhaps even each on our own bike. When I first saw you get on my motorcycle, I never imagined you’d be so good; to this day, I’m still amazed by your skill. You turned that evening into an unforgettable memory. It brought me such joy, and I would love to see you back in the saddle—even on your own.</p>
      <p>I will never stop loving our motorcycle rides, just as I will never stop loving you—for any reason in the world. Thank you so much for making my summer so vibrant and joyful, in no small part thanks to our motorcycle rides.<p>
      <p>I hope you will never forget these wonderful experiences we’ve shared; I am convinced that the road ahead of us is long, and that we will go speeding through the curves, holding on to each other just as we’ve always done.<p>
      <p>From yuor bejbisek, ja kocham cie<p>
      `,
    phrase: {
      pl: "Razem przez każdy kilometr",
      it: "Insieme per ogni chilometro",
      sd: "Impari po dònnia chilòmetru",
      note: "One road, three languages, one heart — ours."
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
        const api = window.Day9Game;
        if (api && typeof api.mount === 'function') {
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
        }
      };

      if (window.Day9Game) {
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