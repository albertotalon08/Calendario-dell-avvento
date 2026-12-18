/* ============================================================
   GIORNO 2 – WHIPLASH NIGHT
   ============================================================ */
(() => {
  'use strict';
  const DAY = 2;
  const DIR = 'day2-whiplash/';
  const SONG = { file: DIR + 'song-day2.mp3', label: 'Whiplash' };

  const CONTENT = {
    reason: "Because with you I am never rushing and never dragging: my heart simply finds your tempo and stays there. No metronome needed, principessa.",
    letter: `<p>Today’s window is a night I replay in my head more often than I would ever admit: It would be impossible to forget that fateful evening. April 22nd marked a step in our relationship that was as beautiful as it was significant, and I owe some of that magic to *Whiplash*—the film where it all began. I watched it with my heart in my throat, my pulse racing, and my myopericarditis threatening to flare up again.</p>
<p>I’ll never forget the moment I gathered my courage and—like a true alpha—pulled you under my arm. You were so warm; you warmed my chest and made my heart beat faster. I literally had butterflies in my stomach. It was the bravest and most wonderful decision I could have ever made; from that day on, there was no turning back, and I will never regret it.</p>
<p>The film left a deep mark on that moment, making it all the more indelible. We share a magnificent harmony—the most musical and extraordinary kind. We support one another, help each other, and together, we are resilient. You give me the strength to pursue my dreams and goals. The same was true that evening; there was no need for explanations or words—everything felt as natural as it was genuine. We were on the same beat, moving to the same rhythm.</p>
<p>I wish you a joyful day. I am certain that this harmony will never fade. I love you infinitely, moja kochana. I miss you so much, my princess.</p>
<p>Buziaki od Twojego bejbiska 🥁💋</p>`,
    phrase: {
      pl: "Moje serce bije w twoim rytmie",
      it: "Il mio cuore batte al tuo ritmo",
      sd: "Su coru miu bàtit a su ritmu tuu",
      note: "No metronome needed: my heart finds your tempo all by itself."
    }
  };

  let songEl = null, songBtn = null;
  const stopSong = () => {
    if (songEl) songEl.pause();
    if (songBtn) songBtn.textContent = '▶';
  };

  window.Day2Module = {
    renderExtras(sh, helpers) {
      if (helpers && helpers.pauseHome) helpers.pauseHome();

      const reason = sh.querySelector('.reason');
      if (reason) reason.innerHTML = `<b>Reason #${DAY} why I love you</b><br>${CONTENT.reason}`;

      const det = sh.querySelector('details');
      if (det) { 
        det.open = true; 
        det.innerHTML = `<summary>Open the letter</summary>${CONTENT.letter}`; 
      }

      const p = CONTENT.phrase;
      const phraseEl = sh.querySelector('.phrase');
      if (phraseEl) {
        phraseEl.outerHTML = `
          <div class="phrase">
            <b>Phrase of the day</b>
            <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
            <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
            <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
            <div class="note">${p.note}</div>
          </div>`;
      }

      // Inseriamo il blocco gioco e canzone
      const gameDiv = document.createElement('div');
      gameDiv.className = 'phrase';
      gameDiv.innerHTML = `
        <b>Today's game: Not quite my tempo</b>
        <p style="font-size:13px;margin:6px 0">Hit the glowing drums on the beat. Fletcher is listening, and he is never happy. Turn the sound on!</p>
        <button class="wl-open" id="wlOpen">🥁 Play</button>
      `;
      det.after(gameDiv);

      const songDiv = document.createElement('div');
      songDiv.className = 'song-placeholder';
      songDiv.innerHTML = `
        <button id="playDay2">▶</button>
        <div class="meta"><b>Song of the day</b><i>${SONG.label}</i></div>
        <audio id="day2Audio" src="${SONG.file}"></audio>
      `;
      gameDiv.after(songDiv);

      songEl = sh.querySelector('#day2Audio'); 
      songBtn = sh.querySelector('#playDay2');
      if (songEl && songBtn) {
        songEl.onended = () => { songBtn.textContent = '▶'; };
        songBtn.onclick = () => {
          if (songEl.paused) {
            if (helpers && helpers.pauseHome) helpers.pauseHome();
            songEl.play().then(() => { songBtn.textContent = '⏸'; }).catch(() => {});
          } else stopSong();
        };
        songEl.play().then(() => { songBtn.textContent = '⏸'; }).catch(() => {});
      }

      const openBtn = sh.querySelector('#wlOpen');
      if (openBtn) {
        openBtn.onclick = () => {
          stopSong();
          if (window.WhiplashGame) window.WhiplashGame.open();
        };
      }
    },

    cleanup() {
      stopSong();
      if (window.WhiplashGame) window.WhiplashGame.close();
    }
  };
})();