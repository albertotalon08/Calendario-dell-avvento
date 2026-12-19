/* ============================================================
   GIORNO 5 – SARDEGNA
   Si registra in window.DayModules[5]; app.js lo carica da solo.
   ============================================================ */
(() => {
  'use strict';
  const DAY = 5;
  const DIR = 'day5-sardegna/';
  const SONG = { file: DIR + 'song-day5.mp3', label: 'No potho reposare' };

  const CONTENT = {
    // ✍️ SCRIVI TU: motivo e lettera
    reason: "You are a one-of-a-kind girl, and I love you for so many reasons. I love that you appreciate my homeland—my land, our food, our traditions. I love that you’ve taken a genuine interest in Sardinian life and made it part of your own, instead of looking down on it or making fun of it. To me, you aren’t just Italian; you’re Sardinian too, my love.",
    letter: `<p>You make me genuinely proud, and I’m always boasting that you’re Sardinian too. I love how you’ve embraced my culture—you’ve truly become Sardinian, from enjoying mirto and limoncello to taking part in traditional Sardinian dances. Even now, my grandmother still talks about the time you danced the ballo sardo in the town square; it makes me and my family so proud.</p>
<p>Ever since you first came here, every place reminds me of a specific moment—a laugh, a smile, a kiss, a photograph. We’ve shared some unforgettable times, and I really hope you enjoyed yourself. I did everything I could to help you fall in love with a place that many dismiss as nothing more than a land of sheep and “nothingness”—when in reality there is so much more to it.</p>
<p>Ti amo tantissimo amore, spero non ti dimenticherai mai di questa terra, baci baci.</p>`
,
    phrase: {
      pl: "Z tobą każde miejsce jest domem",
      it: "Con te ogni posto è casa",
      sd: "Cun tui ònnia logu est domu",
      note: "Sardinia, Poland, anywhere: home is wherever you are."
    },
    song: {
      title: "About the song: <i>No potho reposare</i>",
      text: `<p><i>No potho reposare</i> means "I cannot rest". It is a Sardinian love serenade in Logudorese, written in the 20th century and loved all over the island, to the point of being treated almost like an unofficial anthem of Sardinian love songs.</p>
<p>The story it tells is simple and tender: a man lies awake at night, unable to sleep because his beloved fills his mind. He imagines her resting nearby, longs to be close to her and wants her to know what his heart feels. It is nocturnal, a little aching and very romantic, carried by a slow, swaying melody.</p>
<p>I chose it because that restless, longing feeling is exactly how it feels to miss you.</p>`,
      quote: "" // ✍️ facoltativo: un verso o una traduzione scelti da te
    }
  };

  let songEl = null, songBtn = null;
  const stopSong = () => { if (songEl) songEl.pause(); if (songBtn) songBtn.textContent = '▶'; };

  window.DayModules = window.DayModules || {};
  window.DayModules[DAY] = {
    renderExtras(sh, helpers = {}) {
      if (helpers.pauseHome) helpers.pauseHome();
      const $ = s => sh.querySelector(s);
      const p = CONTENT.phrase, s = CONTENT.song;

      $('.reason').innerHTML = `<b>Reason #${DAY} why I love you</b><br>${CONTENT.reason}`;
      const det = $('details');
      det.open = true;
      det.innerHTML = `<summary>Open the letter</summary>${CONTENT.letter}`;

      $('#phraseSlot').outerHTML = `
        <div class="phrase">
          <b>Phrase of the day</b>
          <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
          <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
          <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
          <div class="note">${p.note}</div>
        </div>`;

      $('#gameSlot').innerHTML = `
        <div class="phrase">
          <b>Today's game: Sardegna, mon amour</b>
          <p style="font-size:13px;margin:6px 0">Beaches, food, places, dance and a little Sardinian. Get it wrong and I will roast you. Get it right and I will spoil you.</p>
          <button class="d5-btn" id="d5Open">🏝️ Play</button>
        </div>`;

      $('#songSlot').innerHTML = `
        <div class="song-placeholder">
          <button id="playDay5">▶</button>
          <div class="meta"><b>Song of the day</b><i>${SONG.label}</i></div>
          <audio id="day5Audio" src="${SONG.file}"></audio>
        </div>
        <div class="phrase d5-info">
          <b>${s.title}</b>
          <div style="font-size:13px">${s.text}${s.quote ? `<p><i>${s.quote}</i></p>` : ''}</div>
        </div>`;

      songEl = $('#day5Audio');
      songBtn = $('#playDay5');
      songEl.onended = () => { songBtn.textContent = '▶'; };
      songBtn.onclick = () => {
        if (songEl.paused) {
          if (helpers.pauseHome) helpers.pauseHome();
          songEl.play().then(() => { songBtn.textContent = '⏸'; }).catch(() => {});
        } else stopSong();
      };
      songEl.play().then(() => { songBtn.textContent = '⏸'; }).catch(() => {});

      // Il gioco (dati + motore) viene caricato solo quando serve
      $('#d5Open').onclick = () => {
        stopSong();
        (window.loadScripts || (() => Promise.resolve()))([DIR + 'sardegna-data.js', DIR + 'sardegna-game.js'])
          .then(() => window.SardegnaGame && window.SardegnaGame.open());
      };
    },

    cleanup() {
      stopSong();
      if (window.SardegnaGame) window.SardegnaGame.close();
    }
  };
})();
