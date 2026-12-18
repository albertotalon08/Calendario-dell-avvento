(() => {
  'use strict';

  const DAY = 11;
  const DIR = 'day11-us/';
  const SONG = {
    file: DIR + 'song-day11.mp3',
    label: 'Subwoofer Lullaby — C418'
  };

  const CONTENT = {
    reason:
      "Because your voice captivates and enchants me every single time—I could never stop listening to you, talking with you, and having fun with you. I love spending entire nights just talking to the person I love: you.",

    letter: `
      <p>As I always say, we will never stop getting to know each other; every day I discover something new about you—sometimes even unintentionally—and this process of discovering one another should never come to an end. My interest in you will never fade; I will always keep paying you sweet compliments—sometimes a bit cringey—teasing you, and flirting with you.</p>
      <p>I will never grow tired of you, nor will I ever tire of listening to you. I hope that you, in turn, feel heard and understood by me—I truly give it my all, even if it doesn’t always go perfectly.</p>
      <p>I’ve decided to dedicate an entire day just to the two of us. It’s a reminder that in a world moving at the speed of light—a world of "disposable" things, where even people are treated as if they’re meant for single use—we need to move at our own pace. We should always follow our own rhythm; there’s no need to rush. As we say in Italian, "He who goes slowly, goes safely and goes far." I want us to use this day as a pause—a brief stop—to talk and share our thoughts, because nothing is more important in a relationship than communication.</p>
      <p>Today’s activity involves answering some questions together—questions that I hope will allow us to take a breather during this period of constant, frantic movement, where everything seems to race by and time slips away before we even notice. We need to keep following the "red thread" that connects us, rather than taking the fast-lane highway.</p>
      <p>Our relationship is fantastic, and it’s important that we realize just how lucky we are. I could never, ever wish for or dream of anyone better than you. I love you infinitely, my love—you are truly sweet.</p>
      <p>From your Bejbisek.</p>
    `,

    phrase: {
      pl: 'Znajdźmy dla siebie czas',
      it: 'Troviamo tempo per noi',
      sd: 'Pighemus tempus pro nois',
      note: "Take time for us — the quiet kind, the kind that has nowhere to be."
    }
  };

  let songEl = null;
  let songBtn = null;
  let extraInstance = null;

  const stopSong = () => {
    if (songEl) {
      try { songEl.pause(); } catch (_) {}
    }
    if (songBtn) songBtn.textContent = '▶';
  };

  const tryPlaySong = (helpers) => {
    if (!songEl) return;
    if (helpers && typeof helpers.pauseHome === 'function') {
      try { helpers.pauseHome(); } catch (_) {}
    }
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
      if (typeof helpers.pauseHome === 'function') {
        try { helpers.pauseHome(); } catch (_) {}
      }

      const $ = (s) => sh.querySelector(s);
      const p = CONTENT.phrase;

      // Reason
      const reasonEl = $('.reason');
      if (reasonEl) {
        reasonEl.innerHTML =
          `<b>Reason #${DAY} why I love you</b><br>${CONTENT.reason}`;
      }

      // Letter
      const det = $('details');
      if (det) {
        det.open = true;
        det.innerHTML = `<summary>Open the letter</summary>${CONTENT.letter}`;
      }

      // Phrase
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

      // Song
      const songSlot = $('#songSlot');
      if (songSlot) {
        songSlot.innerHTML = `
          <div class="song-placeholder d${DAY}-song">
            <button type="button" id="playDay${DAY}" aria-label="Play or pause song">▶</button>
            <div class="meta">
              <b>Song of the day</b>
              <i>${SONG.label}</i>
            </div>
            <audio id="day${DAY}Audio" src="${SONG.file}" preload="auto"></audio>
          </div>`;
      }

      songEl = $('#day' + DAY + 'Audio');
      songBtn = $('#playDay' + DAY);

      if (songEl) {
        songEl.onended = () => { if (songBtn) songBtn.textContent = '▶'; };
        songEl.onerror = () => { if (songBtn) songBtn.textContent = '!'; };
      }

      if (songBtn) {
        songBtn.onclick = (e) => {
          e.stopPropagation();
          if (!songEl) return;
          if (songEl.paused) tryPlaySong(helpers);
          else stopSong();
        };
      }

      tryPlaySong(helpers);

      // Fallback autoplay on first interaction
      sh.addEventListener('click', () => {
        if (songEl && songEl.paused) tryPlaySong(helpers);
      }, { once: true });

      // Mount the conversation game
      const gameSlot = $('#gameSlot');
      if (gameSlot) {
        gameSlot.innerHTML =
          `<div class="d${DAY}-loading">Preparing a quiet space for us…</div>`;

        const mountExtra = () => {
          const api =
            window.Day11Game ||
            window.Day11Activity ||
            window.Day11Extra ||
            null;
          if (api && typeof api.mount === 'function') {
            extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY });
          } else {
            gameSlot.innerHTML =
              `<div class="d${DAY}-loading">The activity could not be loaded.</div>`;
          }
        };

        if (window.Day11Game || window.Day11Activity || window.Day11Extra) {
          mountExtra();
        } else if (typeof window.loadScripts === 'function') {
          window.loadScripts([DIR + 'game' + DAY + '.js'])
            .then(mountExtra)
            .catch(() => {
              gameSlot.innerHTML =
                `<div class="d${DAY}-loading">The activity could not be loaded.</div>`;
            });
        } else {
          mountExtra();
        }
      }
    },

    cleanup() {
      stopSong();
      if (extraInstance && typeof extraInstance.destroy === 'function') {
        try { extraInstance.destroy(); } catch (_) {}
        extraInstance = null;
      }
      songEl = null;
      songBtn = null;
    }
  };
})();