(function () {
  'use strict';

  const DAY1 = {
    reason: "From the very first time I saw you, I was dazzled by your beauty. The sight of you illuminates and dazzles me; there is no girl on earth as fantastic as you, you are one of a kind, Princess.",
    letter: `<p>Christmas is beginning, and soon I’ll be with you. Every time I go to Poland, I fall in love with it even more. Let’s start from the beginning: the first time we met was unforgettable. Erasmus gave me the greatest gift of my life—the best one I could have ever wished for.</p>
    <p>Whenever I tell our story, no one believes it—and, truth be told, sometimes I can hardly believe it myself. It was a unique occurrence, an infinitesimally small chance of a series of events unfolding just the right way—yet it’s the very chance I had always dreamed of. You are my most precious jewel—I will protect you forever—and you are my greatest source of pride.</p>
    <p>The first time I saw you, I was instantly captivated; you shone brighter than anyone else. Even now, whenever I think of you, my heart fills with joy and happiness.</p>
    <p>Welcome to your advent calendar. Every window from here on is one more reason, one more memory, one more tiny piece of the life I want to build with you. I miss you so much, my love. You are everything I want; you are my princess.</p>
    <p>Mnóstwo całusów od Twojego bejbiska 💋</p>`,
    phrase: {
      pl: "Jesteś moją księżniczką", it: "Sei la mia principessa", sd: "Ses sa printzessa mia",
      note: ""
    }
  };

  let puzzleState = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  let selectedPiece = null;
  let puzzleWon = false;

  function initPuzzle() {
    puzzleState = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    do {
      for (let i = puzzleState.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [puzzleState[i], puzzleState[j]] = [puzzleState[j], puzzleState[i]];
      }
    } while (puzzleState.every((v, i) => v === i));

    selectedPiece = null;
    puzzleWon = false;
    renderPuzzle();
  }

  function renderPuzzle() {
    const grid = document.getElementById('puzzleGrid');
    const winMsg = document.getElementById('puzzleWin');
    if (!grid) return;
    
    grid.innerHTML = '';
    puzzleState.forEach((pieceIndex, i) => {
      const div = document.createElement('div');
      div.className = 'puzzle-piece';
      const x = (pieceIndex % 3) * 50;
      const y = Math.floor(pieceIndex / 3) * 50;
      div.style.backgroundPosition = `${x}% ${y}%`;
      if (selectedPiece === i) div.classList.add('selected');
      div.onclick = () => handlePieceClick(i);
      grid.appendChild(div);
    });
    
    if (puzzleWon) winMsg.classList.add('show');
  }

  function handlePieceClick(index) {
    if (puzzleWon) return;
    if (selectedPiece === null) {
      selectedPiece = index;
    } else if (selectedPiece === index) {
      selectedPiece = null;
    } else {
      const temp = puzzleState[selectedPiece];
      puzzleState[selectedPiece] = puzzleState[index];
      puzzleState[index] = temp;
      selectedPiece = null;
      checkPuzzleWin();
    }
    renderPuzzle();
  }

  function checkPuzzleWin() {
    if (puzzleState.every((v, i) => v === i)) {
      puzzleWon = true;
    }
  }

  window.Day1Module = {
    renderExtras(sh, helpers) {
      const reasonEl = sh.querySelector('.reason');
      if (reasonEl) reasonEl.innerHTML = `<b>Reason #1 why I love you</b><br>${DAY1.reason}`;

      const detailsEl = sh.querySelector('details');
      if (detailsEl) {
        detailsEl.open = true;
        detailsEl.innerHTML = `<summary>Open the letter</summary>${DAY1.letter}`;
      }

      const phraseEl = sh.querySelector('.phrase');
      if (phraseEl) {
        const p = DAY1.phrase;
        phraseEl.innerHTML = `
          <b>Phrase of the day</b>
          <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
          <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
          <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
          ${p.note ? `<div class="note">${p.note}</div>` : ''}
        `;
      }

      if (!sh.querySelector('#puzzleGrid')) {
        const gameDiv = document.createElement('div');
        gameDiv.className = 'phrase';
        gameDiv.innerHTML = `
          <b>Today's game: Piece by piece</b>
          <p style="font-size:13px;margin:6px 0">Tap two pieces to swap them. Rebuild the picture of my principessa!</p>
          <div class="puzzle-container" id="puzzleGrid"></div>
          <div class="puzzle-win" id="puzzleWin">Bravissima Principessa!</div>
        `;
        detailsEl.after(gameDiv);
      }

      if (!sh.querySelector('#day1Audio')) {
        const songDiv = document.createElement('div');
        songDiv.className = 'song-placeholder';
        songDiv.innerHTML = `
          <button id="playDay1">▶</button>
          <div class="meta">
            <b>Song of the day</b>
            <i>All I want for Christmas is you</i>
          </div>
          <audio id="day1Audio" src="day1-erasmus/song-day1.mp3"></audio>
        `;
        const gameDivTarget = sh.querySelector('#puzzleGrid').closest('.phrase');
        gameDivTarget.after(songDiv);
      }

      initPuzzle();

      const audio = document.getElementById('day1Audio');
      const btn = document.getElementById('playDay1');
      
      if (helpers && helpers.pauseHome) helpers.pauseHome();
      if (audio && btn) {
        audio.play().then(() => {
          btn.textContent = '⏸';
        }).catch(e => console.log('Autoplay Giorno 1 bloccato', e));
        
        btn.onclick = () => {
          if (audio.paused) {
            if (helpers && helpers.pauseHome) helpers.pauseHome();
            audio.play();
            btn.textContent = '⏸';
          } else {
            audio.pause();
            btn.textContent = '▶';
          }
        };
      }
    },

    cleanup() {
      const audio = document.getElementById('day1Audio');
      if (audio) audio.pause();
    }
  };
})();