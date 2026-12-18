(() => {
  'use strict';
  const DAY = 22;
  const DIR = 'day22-arrival/';
  const SONG = {
    file: DIR + 'song-day22.mp3',
    label: 'Blinding Lights — The Weeknd'
  };

  const CONTENT = {
    reason: "Because after all the buses, the planes, the waiting and the kilometers, you are still the only destination I would ever choose.",
    letter: `
      <p>Good morning, my principessa 🎄</p>
      <p>By the time you read this I'm probably somewhere between my sister's sofa and an airport, holding a coffee I don't need, with a heart that is far too awake for this hour. It's the last morning of this calendar, and I wanted it to be a little different: not a gift waiting for you, but a journey you can follow while it happens.</p>
      <p>Twenty-two mornings ago this was just a countdown. Now it's a distance I can almost touch. Every little game, song and silly phrase was my way of walking towards you a bit at a time, from Sardinia to Pobiedziska, and today the walking ends. Today's song is a bit of a joke between the lights of the runway and the lights in my chest. I hope it makes you smile.</p>
      <p>See you very soon, kochanie. Keep the door open and the feet warm. 💛</p>
    `,
    phrase: {
      pl: "Jestem już prawie przy tobie, kochanie.",
      it: "Sono quasi arrivato da te, amore.",
      sd: "Seu cuasi arribau a tui, amori.",
      note: "The last phrase of the calendar is also a promise: tonight, no more kilometers between us."
    }
  };

  let songEl = null;
  let songBtn = null;
  let extraInstance = null;
  let shRef = null;
  let unlockHandler = null;
  let alive = false;

  const stopSong = () => {
    if (songEl) songEl.pause();
    if (songBtn && songBtn.textContent !== '!') songBtn.textContent = '▶';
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
      alive = true;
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

      shRef = sh;
      unlockHandler = () => {
        if (songEl && songEl.paused && songBtn && songBtn.textContent !== '!') tryPlaySong(helpers);
      };
      sh.addEventListener('click', unlockHandler, { once: true });

      const gameSlot = $('#gameSlot');
      gameSlot.innerHTML = `<div class="d${DAY}-loading">Printing your boarding pass…</div>`;

      const getApi = () => window.Day22Activity || window.Day22Game || window.Day22Extra;

      const showFail = () => {
        if (!alive) return;
        gameSlot.innerHTML = `<div class="d${DAY}-loading">Oh no, the boarding pass didn’t load. Close and reopen the door 💛</div>`;
      };

      const mountActivity = () => {
        if (!alive) return;
        const api = getApi();
        if (api && typeof api.mount === 'function') {
          gameSlot.innerHTML = '';
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
        } else {
          showFail();
        }
      };

      if (getApi()) {
        mountActivity();
      } else if (typeof window.loadScripts === 'function') {
        Promise.resolve(window.loadScripts([DIR + 'game' + DAY + '.js'])).then(mountActivity).catch(showFail);
      } else {
        showFail();
      }
    },

    cleanup() {
      alive = false;
      stopSong();
      if (shRef && unlockHandler) shRef.removeEventListener('click', unlockHandler);
      shRef = null;
      unlockHandler = null;
      if (extraInstance && typeof extraInstance.destroy === 'function') {
        extraInstance.destroy();
      }
      extraInstance = null;
    }
  };
})();
