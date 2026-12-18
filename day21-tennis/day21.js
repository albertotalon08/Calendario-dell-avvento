(() => {
  'use strict';
  const DAY = 21;
  const DIR = 'day21-tennis/';
  const SONG = {
    file: DIR + 'song-day21.mp3',
    label: 'Notti in bianco — Blanco'
  };

  const CONTENT = {
    reason: "Because you can beat me 6–0 on a real court and I'd still walk off smiling, happier than any winner. With you even losing feels like a trophy.",
    letter: `
      <p>My love, today we finally play tennis together. Well… <i>against</i> each other. In real life you'd crush me without breaking a sweat, Miss Top 60 of Poland. So I built myself a little corner of the internet where, just this once, I never lose a point. Forgive me. 😏</p>
      <p>The truth is simple: I don't care who wins. I'd run after every single ball in the world just to stay on the court with you, from the Sardinian sun to the snow of Pobiedziska. Un giorno giocheremo sul serio, e tu mi batterai ancora. E io sarò felicissimo. Kocham cię. ❤️</p>
    `,
    phrase: {
      pl: "Zawsze po tej samej stronie siatki.",
      it: "Sempre dalla stessa parte della rete.",
      sd: "Impare, dae sa matessi parte de sa rete.",
      note: "Rivals for one set, teammates for life. 🎾"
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
    const pr = songEl.play();
    if (pr && typeof pr.then === 'function') {
      pr.then(() => { if (songBtn) songBtn.textContent = '⏸'; }).catch(() => {});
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
        if (songEl && songEl.paused) tryPlaySong(helpers);
      }, { once: true });

      const gameSlot = $('#gameSlot');
      gameSlot.innerHTML = `<div class="d${DAY}-loading">Loading today's match…</div>`;

      const getApi = () => window['Day' + DAY + 'Game'] || window['Day' + DAY + 'Extra'];
      const mountExtra = () => {
        const api = getApi();
        if (api && typeof api.mount === 'function') {
          gameSlot.innerHTML = '';
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
        } else {
          gameSlot.innerHTML = `<div class="d${DAY}-loading">The court is closed today 🎾</div>`;
        }
      };

      if (getApi()) {
        mountExtra();
      } else if (typeof window.loadScripts === 'function') {
        window.loadScripts([DIR + 'game' + DAY + '.js']).then(mountExtra).catch(mountExtra);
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