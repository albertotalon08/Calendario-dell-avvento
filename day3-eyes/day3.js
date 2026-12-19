/* ============================================================
   GIORNO 3 — "Twoje piękne oczy"
   ============================================================ */

(function () {
  'use strict';

  // ⬇️ INSERISCI QUI L'ID DEL VIDEO YOUTUBE (non elencato)
  // Esempio: se il link è https://youtu.be/AbCdEfGhIjK
  // allora YT_ID = 'AbCdEfGhIjK'
  const YT_ID = '1kKU3aFX0mg';

  const DAY3 = {
    reason: "Twoje oczy. Twoje piękne oczy. Your bright, beautiful blue eyes. Because from the first day I saw you, I fell in love with your blue eyes. A color that dazzles me and captivates me—every time, and forever.",
    letter: `<p>My love,</p>
      <p>Your eyes fill me with an immense light—as the poet Montale might say—a blue that is both reassuring and radiant. It is a blue impossible to forget, with its countless pigments spanning a spectrum that ranges from the palest sky-blue to deep, rich blue.</p>
      <p>Your eyes bewitch me, captivate me, and send me traveling through my imagination. They are the very same eyes that I hope to gaze into forever—the same eyes that I want to love madly.</p>
      <p>They are the most fantastic and beautiful eyes I have ever seen, and I lose myself in gazing into them. I would like to conclude this letter with a beautiful thought. Plato believed that if one eye looks at the best part of another eye—that is, the pupil, where sight resides—it sees its own reflection. In the same way, the soul comes to know itself by looking at another soul through its highest aspect: wisdom.</p>
      <p>Mnóstwo całusów od Twojego bejbiska 💙</p>`,
    phrase: {
      pl: "Twoje oczy są jak morze",
      it: "I tuoi occhi sono come il mare",
      sd: "Is ogios tuos sunt che su mare"
    }
  };

  function getRoot(sh) {
    return sh || document;
  }

  function buildEmbedUrl(id) {
    const params = new URLSearchParams({
      autoplay: '1',
      playsinline: '1',
      rel: '0'
    });
    return `https://www.youtube.com/embed/${encodeURIComponent(id)}?${params.toString()}`;
  }

  window.Day3Eyes = {
    renderExtras(sh, helpers) {
      const root = getRoot(sh);

      // 1. Compila ragione e lettera
      const reasonEl = root.querySelector('.reason');
      if (reasonEl) {
        reasonEl.innerHTML = `<b>Reason #3 why I love you</b><br>${DAY3.reason}`;
      }

      const detailsEl = root.querySelector('details');
      if (detailsEl) {
        detailsEl.open = true;
        detailsEl.innerHTML = `<summary>Open the letter</summary>${DAY3.letter}`;
      }

      // 2. Compila la frase del giorno nello slot dedicato
      const phraseSlot = root.querySelector('#phraseSlot');
      if (phraseSlot) {
        const p = DAY3.phrase;
        phraseSlot.innerHTML = `
          <div class="phrase">
            <b>Phrase of the day</b>
            <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
            <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
            <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
          </div>`;
      }

      // 3. Compila il video (YouTube embed) nello slot dedicato
      const gameSlot = root.querySelector('#gameSlot');
      if (gameSlot) {
        gameSlot.innerHTML = `
          <div class="phrase d3-game">
            <b>Today's game: The Blue Eyes 💙</b>
            <p class="d3-desc">Press <b>play</b> below. Your eye opens, blinks, looks around.</p>
            <div class="d3-video-wrap" id="d3VideoWrap">
              <img id="d3Poster" class="d3-video" src="day3-eyes/eye_space_poster.jpg" alt="Video preview">
              <button class="d3-play-btn" id="d3PlayBtn" type="button" aria-label="Play video">
                <span class="d3-play-icon">▶</span>
              </button>
              <div id="d3FrameHolder" class="d3-frame-holder"></div>
            </div>
            <p class="d3-video-hint">🔊 Best with sound on.</p>
          </div>
        `;

        const wrap = gameSlot.querySelector('#d3VideoWrap');
        const playBtn = gameSlot.querySelector('#d3PlayBtn');
        const holder = gameSlot.querySelector('#d3FrameHolder');

        let iframe = null;

        const startVideo = () => {
          if (helpers && typeof helpers.pauseHome === 'function') {
            helpers.pauseHome();
          }
          if (iframe || !holder) return;

          iframe = document.createElement('iframe');
          iframe.className = 'd3-iframe';
          iframe.src = buildEmbedUrl(YT_ID);
          iframe.title = 'Day 3 video';
          iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
          iframe.allowFullscreen = true;
          iframe.setAttribute('frameborder', '0');

          holder.replaceChildren(iframe);
          if (wrap) wrap.classList.add('is-playing');
        };

        if (playBtn) {
          playBtn.addEventListener('click', startVideo);
        }
      }

      // 4. Compila la canzone nello slot dedicato
      const songSlot = root.querySelector('#songSlot');
      if (songSlot) {
        songSlot.innerHTML = `
          <div class="song-placeholder">
            <button id="playDay3" type="button">▶</button>
            <div class="meta">
              <b>Song of the day</b>
              <i>La canzone nostra — Blanco</i>
            </div>
            <audio id="day3Audio" src="day3-eyes/song-day3.mp3" loop></audio>
          </div>
        `;

        const audio = songSlot.querySelector('#day3Audio');
        const btn = songSlot.querySelector('#playDay3');
        if (audio && btn) {
          if (helpers && typeof helpers.pauseHome === 'function') {
            helpers.pauseHome();
          }
          audio.play().then(() => {
            btn.textContent = '⏸';
          }).catch(() => {});

          btn.addEventListener('click', () => {
            if (audio.paused) {
              if (helpers && typeof helpers.pauseHome === 'function') {
                helpers.pauseHome();
              }
              audio.play().then(() => {
                btn.textContent = '⏸';
              }).catch(() => {});
            } else {
              audio.pause();
              btn.textContent = '▶';
            }
          });
        }
      }
    },

    cleanup(sh) {
      const root = getRoot(sh);

      const frame = root.querySelector('#d3FrameHolder iframe');
      if (frame) {
        frame.src = '';
        frame.remove();
      }

      const wrap = root.querySelector('#d3VideoWrap');
      if (wrap) {
        wrap.classList.remove('is-playing');
      }

      const audio = root.querySelector('#day3Audio');
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    }
  };
})();