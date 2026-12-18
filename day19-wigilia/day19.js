(() => {
  'use strict';
  const DAY = 19;
  const DIR = 'day19-wigilia/';
  const SONG = {
    file: DIR + 'song-day19.mp3',
    label: 'Halleluja'
  };

  const CONTENT = {
    reason: "Because the anticipation of seeing you is so intense that I can’t bring myself to be patient; every time I return to this fucking island, all I want is to get back to your side in Poland as soon as possible—that is my motivation, and it’s what gives me energy every single day.",
    letter: `
      <p>My love, time passes, yet it always feels slow—or at least, it moves at the pace I’d like it to. Ever since I returned to Sardinia, I’ve been impatiently counting down the days until Christmas. Now, the Polish Christmas season is drawing near, and I’ve become increasingly fascinated by its extraordinary traditions. This project has also led me to explore new settings and do things I wouldn’t normally do—like delving into the customs of the Polish *Wigilia* (Christmas Eve).</p>
      <p>Today, I have some fun *Wigilia*-themed games in store for you—a little reminder that the holiday is almost here. There are only a few days left, and the anticipation just keeps growing. My love, I miss you the very second I arrive in Sardinia—in fact, the ache begins even sooner, which is why we always have to set a deadline for when we’ll see each other again. We’ve done it this time too, and I’m certain that we’re going to make the absolute most of this special Christmas.</p>
      <p>I just wanted to remind you today that the wait is getting shorter, and that I miss you so much. It’s becoming harder and harder. I love you dearly; seeing you will be the most wonderful thing that could ever happen to me. I miss your eyes, your hair, your presence, your words—and the way we spend entire days just staying close, wrapped up together. I miss holding you, kissing you, and doing our little *pieski* cuddles, just like always.</p>
      <p>My love, I long for you with such impatience. I love you so much, and I know this will be the best *Wigilia* of my life.</p>
    `,
    phrase: {
      pl: "Wigilia — najpiękniejsza noc w roku. A ty jesteś moją pierwszą gwiazdką.",
      it: "La Vigilia è la notte più bella dell'anno. E tu sei la mia prima stella.",
      sd: "Sa Vigília est sa note prus bèlla de s'annu. E tue ses s'istella mia de sa prima die.",
      note: "Dodici piatti, una stella, e te. Wesołych Świąt, amore."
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