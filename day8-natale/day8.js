(() => {
  'use strict';
  const DAY = 8;
  const DIR = 'day8-natale/';
  const SONG = {
    file: DIR + 'song-day8.mp3',
    label: 'A Natale puoi'
  };

  const CONTENT = {
    reason: "Because you are already turning my Christams the best one of my life. I'm really exited to spend my holidays with you, I know that I will miss this Christams more than everything.",
    letter: `
      <p>Amore mio, today is a special day. You should know that in Italy, Christmas is not one day: it begins on 8 December, when the tree and the <i>presepe</i> come out of their boxes, and it only ends on 6 January, when the Befana sweeps all the holidays away.</p>
      <p>You are the most beautiful Christmas gift I could ever wish for. This Christmas is not normal—it’s not like other years; it’s already fantastic, even before it has truly begun. I will miss you the very second I step past the security checkpoints. I’ll walk through them wearing a fake smile, offering playful greetings and forced laughter—all just to keep you from suffering any more than I know I will.</p>
      <p>This will be the first Christmas where I won’t ask Santa for a thing, because I already have everything I could ever wish for or dream of: I have the person who makes every single day of mine happy and wonderful. I could never, ever grow tired of you. You know, I miss you so much, and I’m so proud to have found the one person I simply cannot live without.</p>
      <p>I know that one day we’ll experience both Italian and Polish Christmases together—a beautiful blend of the two. I adore you, my love; have a wonderful day.<p>
    `,
    phrase: {
      pl: "Wesołych Świąt, kochanie!",
      it: "Buon Natale, amore mio!",
      sd: "Bona Paschixedda, coru meu!",
      note: "Italy's Vigilia and Poland's Wigilia are cousins: the same Christmas Eve, the same meatless feast, the same hope that someone will knock at the door. In Campidanese Sardinian, Christmas is Paschixedda, \"little Easter\"."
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
        const api = window.Day8Activity || window.Day8Extra || window.Day8Game;
        if (api && typeof api.mount === 'function') {
          gameSlot.innerHTML = '';
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
        }
      };

      if (window.Day8Activity || window.Day8Extra || window.Day8Game) {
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