(() => {
  'use strict';
  const DAY = 20;
  const DIR = 'day20-wordle/';
  const SONG = {
    file: DIR + 'song-day20.mp3',
    label: 'Poetica — Cesare Cremonini'
  };

  const CONTENT = {
    reason: "Because we are so perfectly in sync that we can read each other’s minds, guess each other’s words, and understand one another—even with our broken English, our jumble of three different languages, our own unique, personal vocabulary, and this indecipherable language of ours that I love so much.",
    letter: `
      <p>Good morning, my principessa 🎄</p>
      <p>It’s truly wonderful how, from the very moment we met, we’ve been so in sync that words have become entirely superfluous. You, in particular, have learned to understand my way of speaking—which is far from grammatically correct. I’m sure I make hundreds of mistakes that you never point out, and I know I rarely get the pronunciation right. Yet, you’ve learned to decipher my language—and not just the verbal kind. Through the smallest details, we are able to see deep into one another, grasping each other’s desires, thoughts, and struggles. You’re certainly much better at it than I am, but I manage well enough—or at the very least, I try!</p>
      <p>We’ve reached a point where we communicate between the lines, using terms that might seem alien to others but are perfectly normal to us. I manage to get my point across even while recycling the same five adjectives over and over. It’s as if we can read each other’s minds, and I love it so much.</p>
      <p>Yes, at the beginning, I was quite scared; I remember one of the first things I told you was that I didn’t know how to speak English. When I first arrived in Poland, I felt completely lost—dazed, unable to understand or communicate effectively. It was frightening, but I soon made giant strides, and for that, I am so grateful to you. I believe I’ve improved a great deal, and it’s all thanks to you—though I still have to see the results of that test from the other day! You’ve helped me immensely; without your patience, I never would have managed.</p>
      <p>Yes, at the beginning, I was quite scared; I remember one of the first things I told you was that I didn’t know how to speak English. When I first arrived in Poland, I felt completely lost—dazed, unable to understand or communicate effectively. It was frightening, but I made huge strides very quickly, and for that, I’m so grateful to you. I believe I’ve improved a great deal, and it’s all thanks to you—though I still have to see the results of that test from the other day! You’ve helped me immensely; without your patience, I never would have managed. You know that communication is very important to me; I’m not much of a talker, but when I start—when there’s something I want to discuss—I can be quite persistent. With you, I’ve always managed to make myself understood perfectly, and you’ve never made me feel burdened by this major disability. I love you so much, and I am incredibly grateful to you.</p>
      <p>Now go on, play. Three words are waiting for you. Don't worry, I won't tell anyone how many tries you need.</p>
    `,
    phrase: {
      pl: "Każde słowo z tobą brzmi jak dom.",
      it: "Ogni parola con te suona come casa.",
      sd: "Onnia paraula cun tui sonat che domu.",
      note: "A little exercise for today: say it out loud in all three languages and notice which one feels the most like home."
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
      gameSlot.innerHTML = `<div class="d${DAY}-loading">Preparing the words…</div>`;

      const getApi = () => window.Day20Game || window.Day20Extra;

      const showFail = () => {
        if (!alive) return;
        gameSlot.innerHTML = `<div class="d${DAY}-loading">Oh no, the game didn’t load. Close and reopen the door 💛</div>`;
      };

      const mountGame = () => {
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
        mountGame();
      } else if (typeof window.loadScripts === 'function') {
        Promise.resolve(window.loadScripts([DIR + 'game' + DAY + '.js'])).then(mountGame).catch(showFail);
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