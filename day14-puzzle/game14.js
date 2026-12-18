/* ============================================================
   Day 14 — Jigsaw puzzle (based on "Our Christmas Puzzle")
   API: window.Day14Extra.mount(container, opts) -> { destroy() }
   ============================================================ */
(() => {
  'use strict';

  const COLS = 6, ROWS = 5, TOTAL = COLS * ROWS;
  const LIFT = 34; // px di offset sopra il dito durante il drag

  /* ---------- Deterministic jigsaw edges ---------- */
  function hash(n) {
    n = ((n >> 16) ^ n) * 0x45d9f3b;
    n = ((n >> 16) ^ n) * 0x45d9f3b;
    n = (n >> 16) ^ n;
    return n >>> 0;
  }
  function edgeH(r, c) {
    return (hash(r * 7919 + c * 104729 + 13) & 1) ? 1 : -1;
  }
  function edgeV(r, c) {
    return (hash(r * 104729 + c * 7919 + 37) & 1) ? 1 : -1;
  }
  function getTab(r, c, side) {
    // side: 0=top, 1=right, 2=bottom, 3=left
    if (side === 0) return r === 0 ? 0 : -edgeH(r - 1, c);
    if (side === 2) return r === ROWS - 1 ? 0 : edgeH(r, c);
    if (side === 3) return c === 0 ? 0 : -edgeV(r, c - 1);
    if (side === 1) return c === COLS - 1 ? 0 : edgeV(r, c);
    return 0;
  }

  /* Draw one jigsaw edge, starting from (ax,ay), direction (ux,uy).
     Clockwise convention: outward normal = (uy, -ux). tab = +1 outward, -1 inward, 0 flat. */
  function drawEdge(ctx, ax, ay, bx, by, tab, tabSize) {
    if (!tab) { ctx.lineTo(bx, by); return; }
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const nx = uy, ny = -ux;
    const t = tab * tabSize;
    const p1x = ax + dx * 0.4, p1y = ay + dy * 0.4;
    const p2x = ax + dx * 0.6, p2y = ay + dy * 0.6;

    ctx.lineTo(p1x, p1y);
    ctx.bezierCurveTo(
      p1x + nx * t, p1y + ny * t,
      p2x + nx * t, p2y + ny * t,
      p2x, p2y
    );
    ctx.lineTo(bx, by);
  }

  /* Trace the full jigsaw path for one piece. tabs = [top,right,bottom,left]. */
  function tracePiece(ctx, x, y, w, h, tabs, tabSize) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    drawEdge(ctx, x, y, x + w, y, tabs[0], tabSize);         // top (L→R)
    drawEdge(ctx, x + w, y, x + w, y + h, tabs[1], tabSize); // right (T→B)
    drawEdge(ctx, x + w, y + h, x, y + h, tabs[2], tabSize); // bottom (R→L)
    drawEdge(ctx, x, y + h, x, y, tabs[3], tabSize);         // left (B→T)
    ctx.closePath();
  }

  /* ---------- Audio helpers (Web Audio, no external files) ---------- */
  function makeAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      return new AC();
    } catch (e) { return null; }
  }
  function snapSound(ac) {
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(1320, t + 0.05);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.18);
    } catch (e) {}
  }
  function winSound(ac) {
    if (!ac) return;
    try {
      const t0 = ac.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const t = t0 + i * 0.12;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        osc.connect(gain); gain.connect(ac.destination);
        osc.start(t); osc.stop(t + 0.34);
      });
    } catch (e) {}
  }

  /* ---------- Placeholder image (if foto1.png missing) ---------- */
  function makePlaceholder() {
    const c = document.createElement('canvas');
    c.width = 600; c.height = 720;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 600, 720);
    g.addColorStop(0, '#8a1b2a');
    g.addColorStop(0.55, '#d62839');
    g.addColorStop(1, '#f6d98e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 720);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * 600, y = Math.random() * 720;
      const r = Math.random() * 2 + 0.5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(251,243,230,.95)';
    ctx.font = 'italic 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Our Christmas', 300, 380);
    return c;
  }
  function dimsOf(img) {
    if (img instanceof HTMLCanvasElement) return { w: img.width, h: img.height };
    return { w: img.naturalWidth || img.width, h: img.naturalHeight || img.height };
  }

  /* ---------- Utility ---------- */
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function fmtTime(s) {
    const m = Math.floor(s / 60), sec = s % 60;
    return m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  /* ---------- Mount ---------- */
  function mount(container, opts) {
    const DIR = (opts && opts.dir) || 'day14-puzzle/';
    const IMG_SRC = DIR + 'foto1.png';

    /* --- State --- */
    const state = {
      cellW: 0, cellH: 0, margin: 0, tabSize: 0,
      solved: 0, total: TOTAL,
      startTs: 0, elapsed: 0, timerId: null,
      peeksLeft: 3,
      soundOn: true,
      pieces: [],
      dragging: null,
      dragCleanup: null,
      peekTimeout: null,
      confettiRaf: null,
      audioCtx: null,
      destroyed: false,
      winShown: false
    };

    /* --- DOM refs (populated during build) --- */
    let boardEl, trayEl, timeEl, cntEl, peekBtn, sndBtn, hintEl;
    let peekImg, wrapEl, winEl, winTimeEl, fxCanvas;
    let boardImgCanvas = null;
    let img = null;

    /* --- Container setup --- */
    container.innerHTML = '';
    wrapEl = document.createElement('div');
    wrapEl.className = 'd14-wrap';
    container.appendChild(wrapEl);

    /* --- UI: bar --- */
    const bar = document.createElement('div');
    bar.className = 'd14-bar';
    bar.innerHTML = `
      <span class="d14-time">0:00</span>
      <span class="d14-cnt">0 / ${TOTAL}</span>
      <div class="d14-actions">
        <button type="button" class="d14-btn g d14-peekbtn">Peek ×3</button>
        <button type="button" class="d14-btn d14-sndbtn">Sound on</button>
      </div>`;
    wrapEl.appendChild(bar);
    timeEl = bar.querySelector('.d14-time');
    cntEl = bar.querySelector('.d14-cnt');
    peekBtn = bar.querySelector('.d14-peekbtn');
    sndBtn = bar.querySelector('.d14-sndbtn');

    /* --- UI: frame + board --- */
    const frame = document.createElement('div');
    frame.className = 'd14-frame';
    boardEl = document.createElement('div');
    boardEl.className = 'd14-board';
    frame.appendChild(boardEl);
    wrapEl.appendChild(frame);

    peekImg = document.createElement('img');
    peekImg.className = 'd14-peekimg';
    peekImg.alt = '';
    boardEl.appendChild(peekImg);

    /* --- UI: tray --- */
    const trayw = document.createElement('div');
    trayw.className = 'd14-trayw';
    trayEl = document.createElement('div');
    trayEl.className = 'd14-tray';
    trayw.appendChild(trayEl);
    wrapEl.appendChild(trayw);

    /* --- UI: hint --- */
    hintEl = document.createElement('p');
    hintEl.className = 'd14-hint';
    hintEl.textContent = 'Drag a piece up to the board · swipe sideways to browse';
    wrapEl.appendChild(hintEl);

    /* --- UI: win overlay --- */
    winEl = document.createElement('div');
    winEl.className = 'd14-win';
    winEl.hidden = true;
    winEl.innerHTML = `
      <div class="d14-card">
        <img class="d14-thumb" alt="">
        <h2>Merry Christmas, my love</h2>
        <p>Every little piece found its place, just like you found yours in my heart.</p>
        <p>Even when we're far apart, you make every day feel like Christmas morning. Thank you for being my favorite picture.</p>
        <div class="d14-sig">With all my love, Alberto</div>
        <small>Completed in <span class="d14-win-time">0:00</span></small>
        <button type="button" class="d14-btn d14-admire">Admire the puzzle</button>
        <button type="button" class="d14-btn g d14-again">Play again</button>
      </div>`;
    document.body.appendChild(winEl);
    winTimeEl = winEl.querySelector('.d14-win-time');

    /* --- UI: fx canvas (fixed full-screen) --- */
    fxCanvas = document.createElement('canvas');
    fxCanvas.className = 'd14-fx';
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
    document.body.appendChild(fxCanvas);

    /* --- Buttons --- */
    peekBtn.addEventListener('click', onPeek);
    sndBtn.addEventListener('click', onToggleSound);
    winEl.querySelector('.d14-admire').addEventListener('click', () => {
      winEl.hidden = true;
    });
    winEl.querySelector('.d14-again').addEventListener('click', () => {
      winEl.hidden = true;
      resetGame();
    });

    /* --- Image loading --- */
    let resolveReady;
    const readyPromise = new Promise(r => { resolveReady = r; });

    img = new Image();
    img.onload = () => { resolveReady(true); };
    img.onerror = () => {
      // fallback placeholder
      img = makePlaceholder();
      resolveReady(true);
    };
    img.src = IMG_SRC;

    readyPromise.then(() => {
      if (state.destroyed) return;
      computeSizing();
      buildPuzzle();
    });

    /* ---------- Sizing ---------- */
    function computeSizing() {
      const availW = Math.max(220, Math.min(container.clientWidth - 24, 380));
      const cellW = Math.floor(availW / COLS);
      const cellH = Math.round(cellW * 1.15);
      const margin = Math.round(cellW * 0.34);
      const tabSize = Math.round(cellW * 0.22);
      state.cellW = cellW;
      state.cellH = cellH;
      state.margin = margin;
      state.tabSize = tabSize;
      wrapEl.style.setProperty('--cw', cellW + 'px');
      wrapEl.style.setProperty('--ch', cellH + 'px');
      wrapEl.style.setProperty('--m', margin + 'px');
      wrapEl.style.setProperty('--slotw', (cellW + margin * 2) + 'px');
      wrapEl.style.setProperty('--sloth', (cellH + margin * 2) + 'px');
      boardEl.style.width = (cellW * COLS) + 'px';
      boardEl.style.height = (cellH * ROWS) + 'px';
    }

    /* ---------- Board image (cover-cropped) ---------- */
    function buildBoardImage() {
      const d = dimsOf(img);
      const bw = state.cellW * COLS, bh = state.cellH * ROWS;
      const c = document.createElement('canvas');
      c.width = bw; c.height = bh;
      const ctx = c.getContext('2d');
      const scale = Math.max(bw / d.w, bh / d.h);
      const dw = d.w * scale, dh = d.h * scale;
      ctx.drawImage(img, (bw - dw) / 2, (bh - dh) / 2, dw, dh);
      boardImgCanvas = c;
      peekImg.src = c.toDataURL('image/png');
      winEl.querySelector('.d14-thumb').src = c.toDataURL('image/jpeg', 0.9);
    }

    /* ---------- Build puzzle ---------- */
    function buildPuzzle() {
      boardEl.querySelectorAll('.d14-cell').forEach(el => el.remove());
      trayEl.innerHTML = '';
      state.pieces = [];
      state.solved = 0;
      state.winShown = false;
      updateCount();

      buildBoardImage();

      // Cells
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = document.createElement('div');
          cell.className = 'd14-cell';
          cell.dataset.r = r; cell.dataset.c = c;
          boardEl.appendChild(cell);
        }
      }

      // Pieces
      const list = [];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          list.push(createPiece(r, c));
        }
      }
      shuffle(list);
      for (const p of list) {
        const slot = document.createElement('div');
        slot.className = 'd14-slot';
        slot.appendChild(p.canvas);
        trayEl.appendChild(slot);
        p.slot = slot;
      }
    }

    /* ---------- Create one piece canvas ---------- */
    function createPiece(r, c) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { cellW, cellH, margin, tabSize } = state;
      const cw = cellW + margin * 2;
      const ch = cellH + margin * 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      canvas.style.width = cw + 'px';
      canvas.style.height = ch + 'px';
      canvas.className = 'd14-pc';
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      const tabs = [
        getTab(r, c, 0), getTab(r, c, 1),
        getTab(r, c, 2), getTab(r, c, 3)
      ];

      // Clip
      ctx.save();
      tracePiece(ctx, margin, margin, cellW, cellH, tabs, tabSize);
      ctx.clip();
      // Draw board image offset so that this piece's cell area lands at (margin, margin)
      ctx.drawImage(boardImgCanvas, margin - c * cellW, margin - r * cellH);
      ctx.restore();

      // Outline
      ctx.save();
      tracePiece(ctx, margin, margin, cellW, cellH, tabs, tabSize);
      ctx.strokeStyle = 'rgba(0,0,0,.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      const piece = { r, c, canvas, tabs, placed: false, slot: null };
      attachDrag(piece);
      state.pieces.push(piece);
      return piece;
    }

    /* ---------- Drag handling ---------- */
    function attachDrag(piece) {
      const canvas = piece.canvas;

      canvas.addEventListener('pointerdown', (e) => {
        if (state.destroyed) return;
        if (piece.placed) return;
        if (state.dragging) return;
        if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

        const startX = e.clientX, startY = e.clientY;
        const pid = e.pointerId;
        let active = false;

        const onMove = (ev) => {
          if (ev.pointerId !== pid) return;
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!active) {
            // commit to drag only when vertical movement dominates
            if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(dx)) return;
            active = true;
            startDrag(piece, ev);
          }
          if (active) {
            ev.preventDefault();
            updateDrag(ev.clientX, ev.clientY);
          }
        };

        const onUp = (ev) => {
          if (ev.pointerId !== pid) return;
          detach();
          if (active) endDrag(ev.clientX, ev.clientY);
        };

        const onCancel = (ev) => {
          if (ev.pointerId !== pid) return;
          detach();
          if (active) cancelDrag();
        };

        const detach = () => {
          document.removeEventListener('pointermove', onMove);
          document.removeEventListener('pointerup', onUp);
          document.removeEventListener('pointercancel', onCancel);
          state.dragCleanup = null;
        };

        document.addEventListener('pointermove', onMove, { passive: false });
        document.addEventListener('pointerup', onUp);
        document.addEventListener('pointercancel', onCancel);
        state.dragCleanup = detach;
      });
    }

    function startDrag(piece, ev) {
      const canvas = piece.canvas;
      const rect = canvas.getBoundingClientRect();
      const ox = ev.clientX - rect.left;
      const oy = ev.clientY - rect.top;
      const origParent = canvas.parentNode;

      const wrap = document.createElement('div');
      wrap.className = 'd14-dragwrap';

      canvas.parentNode.removeChild(canvas);
      wrap.appendChild(canvas);
      document.body.appendChild(wrap);
      canvas.classList.add('d14-lift');

      state.dragging = { piece, canvas, wrap, origParent, ox, oy };

      // start timer on first drag
      startTimer();

      updateDrag(ev.clientX, ev.clientY);
    }

    function updateDrag(clientX, clientY) {
      const d = state.dragging;
      if (!d) return;
      const x = clientX - d.ox;
      const y = clientY - d.oy - LIFT;
      d.wrap.style.transform = `translate(${x}px, ${y}px)`;
      d.lastX = x; d.lastY = y;
    }

    function endDrag(clientX, clientY) {
      const d = state.dragging;
      if (!d) return;

      const x = clientX - d.ox;
      const y = clientY - d.oy - LIFT;

      const boardRect = boardEl.getBoundingClientRect();
      const targetX = boardRect.left + d.piece.c * state.cellW - state.margin;
      const targetY = boardRect.top + d.piece.r * state.cellH - state.margin;

      const dx = x - targetX;
      const dy = y - targetY;
      const tolX = state.cellW * 0.5;
      const tolY = state.cellH * 0.5;

      if (Math.abs(dx) < tolX && Math.abs(dy) < tolY) {
        snapToCell(d);
      } else {
        returnToTray(d);
      }
      state.dragging = null;
    }

    function snapToCell(d) {
      const piece = d.piece;
      const canvas = d.canvas;

      if (d.wrap.parentNode) d.wrap.parentNode.removeChild(d.wrap);
      canvas.classList.remove('d14-lift');
      canvas.classList.add('d14-snap', 'd14-done');

      const cell = boardEl.querySelector(
        `.d14-cell[data-r="${piece.r}"][data-c="${piece.c}"]`
      );
      if (cell) {
        cell.appendChild(canvas);
        canvas.style.left = (-state.margin) + 'px';
        canvas.style.top = (-state.margin) + 'px';
      }

      // free the tray slot
      if (piece.slot && piece.slot.parentNode) {
        piece.slot.parentNode.removeChild(piece.slot);
        piece.slot = null;
      }

      piece.placed = true;
      state.solved++;
      updateCount();

      if (state.soundOn) snapSound(state.audioCtx);

      // cleanup animation class
      setTimeout(() => canvas.classList.remove('d14-snap'), 400);

      if (state.solved === state.total && !state.winShown) {
        win();
      }
    }

    function returnToTray(d) {
      const canvas = d.canvas;
      if (d.wrap.parentNode) d.wrap.parentNode.removeChild(d.wrap);
      canvas.classList.remove('d14-lift');

      if (d.origParent) d.origParent.appendChild(canvas);
      canvas.style.left = '';
      canvas.style.top = '';

      canvas.classList.add('d14-no');
      setTimeout(() => canvas.classList.remove('d14-no'), 320);
    }

    function cancelDrag() {
      const d = state.dragging;
      if (!d) return;
      returnToTray(d);
      state.dragging = null;
    }

    /* ---------- Timer ---------- */
    function startTimer() {
      if (state.timerId) return;
      state.startTs = Date.now();
      state.timerId = setInterval(() => {
        state.elapsed = Math.floor((Date.now() - state.startTs) / 1000);
        if (timeEl) timeEl.textContent = fmtTime(state.elapsed);
      }, 500);
    }
    function stopTimer() {
      if (state.timerId) {
        clearInterval(state.timerId);
        state.timerId = null;
      }
    }

    /* ---------- Count ---------- */
    function updateCount() {
      if (cntEl) cntEl.textContent = state.solved + ' / ' + state.total;
    }

    /* ---------- Peek ---------- */
    function onPeek() {
      if (state.peeksLeft <= 0) return;
      if (!boardImgCanvas) return;
      state.peeksLeft--;
      peekBtn.textContent = state.peeksLeft > 0
        ? `Peek ×${state.peeksLeft}`
        : 'No peeks';
      peekBtn.disabled = state.peeksLeft === 0;

      peekImg.classList.add('on');
      if (state.peekTimeout) clearTimeout(state.peekTimeout);
      state.peekTimeout = setTimeout(() => {
        peekImg.classList.remove('on');
        state.peekTimeout = null;
      }, 2000);
    }

    /* ---------- Sound toggle ---------- */
    function onToggleSound() {
      state.soundOn = !state.soundOn;
      sndBtn.textContent = state.soundOn ? 'Sound on' : 'Sound off';
      if (state.soundOn && !state.audioCtx) state.audioCtx = makeAudio();
    }

    /* ---------- Win ---------- */
    function win() {
      state.winShown = true;
      stopTimer();
      winTimeEl.textContent = fmtTime(state.elapsed);
      winEl.hidden = false;
      burstConfetti();
      if (state.soundOn) {
        if (!state.audioCtx) state.audioCtx = makeAudio();
        winSound(state.audioCtx);
      }
    }

    /* ---------- Confetti ---------- */
    function burstConfetti() {
      const ctx = fxCanvas.getContext('2d');
      const W = fxCanvas.width, H = fxCanvas.height;
      const colors = ['#f6d98e', '#d62839', '#9fd096', '#f2b0bd', '#fbf3e6', '#8a1b2a'];
      const parts = [];
      const count = 120;
      for (let i = 0; i < count; i++) {
        parts.push({
          x: W / 2 + (Math.random() - 0.5) * 160,
          y: H * 0.35 + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 9,
          vy: -Math.random() * 11 - 4,
          g: 0.28,
          size: 4 + Math.random() * 6,
          color: colors[(Math.random() * colors.length) | 0],
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.3,
          life: 0,
          ttl: 110 + Math.random() * 60
        });
      }

      function tick() {
        if (state.destroyed) return;
        ctx.clearRect(0, 0, W, H);
        let alive = 0;
        for (const p of parts) {
          if (p.life > p.ttl) continue;
          p.life++;
          p.vy += p.g;
          p.vx *= 0.995;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vr;
          const alpha = Math.max(0, 1 - p.life / p.ttl);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
          alive++;
        }
        if (alive > 0) {
          state.confettiRaf = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, W, H);
          state.confettiRaf = null;
        }
      }
      if (state.confettiRaf) cancelAnimationFrame(state.confettiRaf);
      tick();
    }

    /* ---------- Reset (Play again) ---------- */
    function resetGame() {
      stopTimer();
      if (state.confettiRaf) {
        cancelAnimationFrame(state.confettiRaf);
        state.confettiRaf = null;
      }
      if (fxCanvas) fxCanvas.getContext('2d').clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      if (state.peekTimeout) {
        clearTimeout(state.peekTimeout);
        state.peekTimeout = null;
      }
      peekImg.classList.remove('on');
      state.elapsed = 0;
      state.peeksLeft = 3;
      peekBtn.textContent = 'Peek ×3';
      peekBtn.disabled = false;
      timeEl.textContent = '0:00';
      state.dragging = null;
      if (state.dragCleanup) { state.dragCleanup(); }
      buildPuzzle();
    }

    /* ---------- Destroy ---------- */
    function destroy() {
      state.destroyed = true;
      stopTimer();
      if (state.dragCleanup) state.dragCleanup();
      if (state.peekTimeout) clearTimeout(state.peekTimeout);
      if (state.confettiRaf) cancelAnimationFrame(state.confettiRaf);
      if (state.dragging) {
        const d = state.dragging;
        if (d.wrap && d.wrap.parentNode) d.wrap.parentNode.removeChild(d.wrap);
        state.dragging = null;
      }
      if (winEl && winEl.parentNode) winEl.parentNode.removeChild(winEl);
      if (fxCanvas && fxCanvas.parentNode) fxCanvas.parentNode.removeChild(fxCanvas);
      if (state.audioCtx && state.audioCtx.close) {
        state.audioCtx.close().catch(() => {});
      }
      container.innerHTML = '';
    }

    return { destroy };
  }

  /* Expose both names (skeleton uses Day14Extra, instructions mention Day14Game) */
  window.Day14Extra = { mount };
  window.Day14Game  = { mount };
})();