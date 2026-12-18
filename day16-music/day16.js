(() => {
  'use strict';
  const DAY = 16;
  const DIR = 'day16-music/';

  const CONTENT = {
    reason: "Because we are always in sync, and every time I listen to a love song, I can’t help but think of you—the love of my life.",
    letter: `
      <p>Good morning or good evening, my love. Today, I’m going to challenge you with something you truly love: music. Music has connected us from the very beginning; I think the Minecraft songs will forever remain a hallmark of this past year. Music is a form of connection—one of the first things we did when we started messaging was to share songs with each other. That’s how we both discovered tracks that we now hold dear and find ourselves playing all the time.</p>
      <p>The journey back from Warsaw was unforgettable. We were together, sitting side-by-side on the train, sharing music for the first time—each of us with one earbud in, listening to Italian music, like Coez. In that moment, I felt like I was in paradise. Seeing how much you enjoyed it made me incredibly happy. Afterward, we fell asleep—the first time we had ever slept together, in a sense. It was a special moment, one I’ve etched into my mind and never want to lose. We were already perfectly in sync.</p>
      <p>Now, we share music every time we’re together. We’ve refined our tastes, and as you can see, I’m really starting to get to know your preferences. Plus, your Spotify Wrapped made me so happy and proud—you’ve practically built an entire Italian town in there! By now, Blanco has become your personal soundtrack, and I’ve even started to appreciate him too—because, well, I didn’t like him before!</p>
      <p>I truly believe that music brings people together—whether through singing, dancing, playing, or simply listening. I’ll never forget when we danced—if you could even call it that—at Serena’s birthday. I don’t usually like to dance, but with you, I’d do it until the end of time.</p>
      <p>We will dance to the same melody together, forever, side by side. Music will always be something truly irreplaceable. I love you so much; you are and will always remain my favorite song—one I will never grow tired of.</p>
      
    `,
    phrase: {
      pl: "Każda piosenka prowadzi do Ciebie.",
      it: "Ogni canzone porta a te.",
      sd: "Ogni cantu portat a tue.",
      note: "Sing it loud, wherever you are. I'll hear it from here. 🎄🎧"
    }
  };

  let extraInstance = null;

  window.DayModules = window.DayModules || {};
  window.DayModules[DAY] = {
    renderExtras(sh, helpers = {}) {
      if (helpers.pauseHome) helpers.pauseHome();
      const $ = s => sh.querySelector(s);
      const p = CONTENT.phrase;

      // Reason
      const reasonBox = $('.reason');
      if (reasonBox) {
        reasonBox.innerHTML = `<b>Reason #${DAY} why I love you</b><br>${CONTENT.reason}`;
      }

      // Letter
      const det = $('details');
      if (det) {
        det.open = true;
        det.innerHTML = `<summary>Open the letter</summary>${CONTENT.letter}`;
      }

      // Phrase (PL / IT / SD)
      const phraseSlot = $('#phraseSlot');
      if (phraseSlot) {
        phraseSlot.outerHTML = `
          <div class="phrase d16-phrase">
            <b>Phrase of the day</b>
            <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
            <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
            <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
            <div class="note">${p.note}</div>
          </div>`;
      }

      // NO song of the day — hide the slot
      const songSlot = $('#songSlot');
      if (songSlot) {
        songSlot.innerHTML = '';
        songSlot.style.display = 'none';
      }

      // Mount the game
      const gameSlot = $('#gameSlot');
      if (!gameSlot) return;
      gameSlot.innerHTML = `<div class="d16-loading">Loading today's music game… 🎧</div>`;

      const mountExtra = () => {
        const api = window.Day16Extra;
        if (api && typeof api.mount === 'function') {
          // ✅ helpers passati al gioco per pauseHome()
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY, helpers });
        }
      };

      if (window.Day16Extra) {
        mountExtra();
      } else if (typeof window.loadScripts === 'function') {
        window.loadScripts([DIR + 'game16.js']).then(mountExtra);
      }
    },

    cleanup() {
      if (extraInstance && typeof extraInstance.destroy === 'function') {
        extraInstance.destroy();
        extraInstance = null;
      }
    }
  };
})();