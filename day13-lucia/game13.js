(() => {
  'use strict';

  /* ------------------------------------------------------------------
     Santa Lucia — Candela che si spegne
     Adattamento interattivo della scena ASCII originale.
     La mamma spegne la luce (con battute IT/PL/SD), tu la riaccendi.
     Dopo 5 riaccensioni, la mamma si arrende con una frase tenera.
     ------------------------------------------------------------------ */

  const COLS = 72, ROWS = 36, CW = 9, CH = 16;
  const CX = 36, GROUND = 33;
  const BG = [8, 10, 24];
  const STARS_TO_WIN = 5;

  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgb = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const dim = (c, b) => mix(BG, c, Math.max(0, Math.min(1, b)));
  const rnd = n => { const s = Math.sin(n * 127.1 + 1.7) * 43758.5453; return s - Math.floor(s); };

  const MOM_LINES = [
    {
      it: "Che casino a quest'ora! Spegni tutto!",
      pl: 'Co za hałas o tej porze! Zgaś to wszystko!',
      sd: 'Ite logu a cust\'ora! Ista cudda lughe!'
    },
    {
      it: 'Ancora sveglia? Ma non dormi mai?',
      pl: 'Znowu nie śpisz? Ty nigdy nie śpisz?',
      sd: 'Torra ischida? Ma non dormis mai?'
    },
    {
      it: 'Sei proprio testarda, lo sai?',
      pl: 'Jesteś bardzo uparta, wiesz?',
      sd: 'Ses propriu testarda, dda ses?'
    },
    {
      it: '...va bene. Tieni la luce. Ma zitta.',
      pl: '...dobrze. Trzymaj to światło. Ale cicho.',
      sd: '...andat bene. Tene sa lughe. Ma muda.'
    }
  ];

  const FINAL_LINE = {
    it: 'Anche al buio, sei la mia luce.',
    pl: 'Nawet w ciemności jesteś moim światłem.',
    sd: 'Fintzas a sa iscuridade, ses sa lughe mea.'
  };

  window.Day13Extra = {
    mount(container, opts) {
      if (!container) return { destroy() {} };
      container.innerHTML = '';

      const root = document.createElement('div');
      root.className = 'd13-game';
      root.innerHTML = `
        <div class="d13-scene" id="d13Scene">
          <canvas id="d13Canvas" aria-label="Candela di Santa Lucia"></canvas>
          <div class="d13-vignette" aria-hidden="true"></div>
        </div>
        <div class="d13-mom" id="d13Mom" aria-live="polite"></div>
        <div class="d13-controls">
          <div class="d13-stars" id="d13Stars" aria-label="Stelle accese"></div>
          <button type="button" class="d13-btn" id="d13Relight">La mamma spegne la luce…</button>
        </div>
      `;
      container.appendChild(root);

      const sceneEl = root.querySelector('#d13Scene');
      const cv = root.querySelector('#d13Canvas');
      const ctx = cv.getContext('2d');
      cv.width = COLS * CW;
      cv.height = ROWS * CH;
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'center';

      const momEl = root.querySelector('#d13Mom');
      const starsEl = root.querySelector('#d13Stars');
      const btn = root.querySelector('#d13Relight');

      // ---------- Stato ----------
      let grid, colr, LIGHT = 0;
      let lit = 1, targetLit = 1;
      let state = 'lit';       // 'lit' | 'dark' | 'victory'
      let relights = 0;
      let smokeStart = -1;
      let running = true;
      let rafId = null;
      let T0 = performance.now();
      let lastLitClass = false;
      const timeouts = [];

      const later = (fn, ms) => {
        const id = setTimeout(fn, ms);
        timeouts.push(id);
        return id;
      };

      // ---------- Griglia ASCII ----------
      const clearGrid = () => {
        grid = Array.from({ length: ROWS }, () => Array(COLS).fill(' '));
        colr = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
      };
      const put = (x, y, ch, col) => {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
        grid[y][x] = ch; colr[y][x] = col;
      };
      const text = (x, y, s, col) => {
        for (let i = 0; i < s.length; i++) if (s[i] !== ' ') put(x + i, y, s[i], col);
      };

      const Lat  = (x, y) => LIGHT * Math.pow(Math.max(0, 1 - Math.hypot(x - CX, (y - 15) * 2) / 30), 1.5);
      const litAt = (x, y) => 0.5 + 0.5 * Math.min(1, Lat(x, y) * 1.8);
      const shade = (c, x, y) => mix(BG, c, litAt(x, y));

      // ---------- Elementi della scena ----------
      function gift(x, bot, w, h, c, r) {
        const top = bot - h + 1, cx2 = x + Math.floor(w / 2), mid = top + Math.floor(h / 2);
        for (let y = top; y <= bot; y++) for (let xx = x; xx < x + w; xx++) {
          const eX = xx === x || xx === x + w - 1, eY = y === top || y === bot;
          let ch = ':', col = c;
          if (eX && eY) ch = '+';
          else if (eY) ch = '-';
          else if (eX) ch = '|';
          if (xx === cx2 || y === mid) { ch = (xx === cx2 && y === mid) ? '@' : '#'; col = r; }
          put(xx, y, ch, shade(col, xx, y));
        }
        text(cx2 - 1, top - 1, '(@)', shade(r, cx2, top - 1));
      }

      function tree(t) {
        const TX = 13;
        const tiers = [[11, 17, 0, 5], [16, 23, 3, 8], [22, 30, 5, 11]];
        const greens = [[25, 120, 50], [35, 150, 65], [20, 95, 45]];
        const lights = [[255, 60, 60], [255, 210, 80], [90, 150, 255], [255, 110, 220]];
        for (const [s, e, h0, h1] of tiers) {
          for (let y = s; y <= e; y++) {
            const hw = Math.round(h0 + (h1 - h0) * (y - s) / (e - s));
            for (let dx = -hw; dx <= hw; dx++) {
              const x = TX + dx;
              if (Math.abs(dx) < hw && rnd(x * 31 + y * 17 + 3) > 0.9) {
                const c = lights[Math.floor(rnd(x + y * 5) * 4)];
                put(x, y, 'o', dim(c, 0.55 + 0.45 * Math.sin(t * 3 + rnd(x * y + 1) * 20)));
                continue;
              }
              let ch;
              if (hw > 0 && dx === -hw) ch = '/';
              else if (hw > 0 && dx === hw) ch = '\\';
              else ch = rnd(x * 13 + y * 7) > 0.5 ? '^' : '*';
              put(x, y, ch, shade(greens[Math.floor(rnd(x * 3 + y) * 3)], x, y));
            }
          }
        }
        text(TX - 1, 31, '|#|', shade([110, 70, 40], TX, 31));
        text(TX - 1, 32, '|#|', shade([110, 70, 40], TX, 32));
        const sc = dim([255, 220, 90], 0.75 + 0.25 * Math.sin(t * 4));
        put(TX, 9, '|', sc);
        text(TX - 1, 10, '-*-', sc);
      }

      function drawCandle(t, litLvl, smokeAge) {
        // piattino
        text(CX - 6, 32, '[===========]', shade([205, 175, 60], CX, 32));
        // agrifoglio
        for (const off of [-11, 7]) {
          const s = '~\\o/~';
          for (let i = 0; i < s.length; i++) {
            put(CX + off + i, 32, s[i],
              shade(s[i] === 'o' ? [220, 40, 40] : [30, 150, 60], CX + off + i, 32));
          }
        }
        // corpo della candela
        for (let y = 19; y <= 31; y++) {
          for (let dx = -4; dx <= 4; dx++) {
            const x = CX + dx;
            let ch, col;
            if (y === 19) {
              ch = Math.abs(dx) === 4 ? '.' : '-';
              col = mix([245, 235, 210], [255, 205, 120], litLvl * 0.6);
            } else if (Math.abs(dx) === 4) {
              ch = '|'; col = [225, 215, 190];
            } else if ((((x - y) % 5) + 5) % 5 === 0) {
              ch = '/'; col = [240, 230, 205];
            } else {
              ch = '#'; col = [185, 30, 42];
            }
            put(x, y, ch, shade(col, x, y));
          }
        }
        // gocce di cera (proporzionali alle riaccensioni)
        if (litLvl > 0.8) {
          const len = Math.min(3, relights + 1);
          for (let i = 0; i < len; i++) put(CX - 2, 20 + i, '|', [245, 235, 210]);
          for (let i = 0; i < Math.max(0, len - 1); i++) put(CX + 3, 20 + i, '|', [245, 235, 210]);
        }
        // stoppino
        let wick = mix([55, 40, 35], [255, 170, 60], litLvl);
        if (smokeAge >= 0 && smokeAge < 1.8) {
          wick = mix(wick, [255, 80, 30], (1 - smokeAge / 1.8) * 0.6);
        }
        put(CX, 18, '!', wick);
        // fiamma
        if (litLvl > 0.02) {
          const amp = 0.1 + 0.5 * (1 - litLvl);
          const H = Math.max(1, Math.round(litLvl * 8 * (1 - amp * rnd(Math.floor(t * 14)))));
          for (let i = 0; i < H; i++) {
            const y = 17 - i, tr = (i + 0.5) / H;
            let hw = 2.3 * Math.sin(Math.PI * Math.pow(tr, 0.65));
            if (i === 0) hw = Math.max(hw, 1.3);
            const sway = (Math.sin(t * 9 + i * 0.7) * 0.6 +
                          (rnd(Math.floor(t * 20) * 7 + i) - 0.5) * 0.9) * tr;
            const n = Math.ceil(hw);
            for (let dx = -n; dx <= n; dx++) {
              const ad = Math.abs(dx);
              if (ad > hw + 0.01) continue;
              const heat = (1 - ad / (hw + 0.6)) * (1 - tr * 0.75);
              let ch, col;
              if (i === 0 && ad === 0) { ch = '0'; col = [110, 150, 255]; }
              else if (heat > 0.62) { ch = '@'; col = [255, 250, 210]; }
              else if (heat > 0.42) { ch = '8'; col = [255, 215, 90]; }
              else if (heat > 0.25) { ch = '%'; col = [255, 150, 40]; }
              else { ch = dx < 0 ? '(' : dx > 0 ? ')' : '^'; col = [230, 80, 30]; }
              put(CX + dx + sway, y, ch, col);
            }
          }
        }
        // fumo residuo quando la candela si spegne
        if (smokeAge >= 0 && smokeAge < 2.2) {
          for (let j = 0; j < 12; j++) {
            const a = smokeAge - j * 0.18;
            if (a < 0 || a > 2.2) continue;
            const al = 1 - a / 2.2;
            const x = CX + Math.sin(a * 2.6 + j * 1.7) * (0.5 + a * 0.9);
            const y = 17.5 - a * 3.6;
            const ch = al > 0.6 ? (j % 2 ? ')' : '(') : al > 0.3 ? '~' : '.';
            put(x, y, ch, mix(BG, [170, 170, 185], al * 0.85));
          }
        }
      }

      // ---------- Scena completa per un fotogramma ----------
      function buildScene(t) {
        // stelle
        for (let i = 0; i < 28; i++) {
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i));
          put(rnd(i) * COLS, rnd(i + 50) * 20, rnd(i + 9) > 0.8 ? '+' : '.',
              dim([220, 225, 255], tw * 0.7 * (1 - LIGHT * 0.4)));
        }
        // alone della fiamma
        if (LIGHT > 0.02) for (let y = 0; y < GROUND; y++) for (let x = 0; x < COLS; x++) {
          const l = Lat(x, y);
          if (l > 0.1 && grid[y][x] === ' ')
            put(x, y, l > 0.4 ? ':' : '.', mix(BG, [255, 150, 50], Math.min(1, l * 0.6)));
        }
        // neve
        for (let i = 0; i < 80; i++) {
          const sp = 2 + rnd(i + 100) * 4;
          const y = (t * sp + rnd(i + 200) * ROWS) % ROWS;
          if (y >= GROUND) continue;
          const x = rnd(i) * COLS + Math.sin(t * 0.9 + i) * 1.5;
          put(x, y, sp > 4.5 ? '*' : sp > 3 ? '+' : '.',
              mix([200, 215, 255], [255, 210, 140], Math.min(1, Lat(x, y) * 1.5)));
        }
        // terreno innevato
        for (let x = 0; x < COLS; x++) {
          put(x, 33, '~', shade([235, 240, 255], x, 33));
          put(x, 34, rnd(x) > 0.5 ? '.' : ':', shade([170, 180, 210], x, 34));
          put(x, 35, rnd(x + 7) > 0.5 ? '.' : ',', shade([110, 120, 160], x, 35));
        }
        // albero e regali
        tree(t);
        gift(49, 32, 10, 7, [190, 30, 45], [240, 200, 70]);
        gift(60, 32, 7, 5, [40, 90, 200], [220, 225, 235]);
        gift(68, 32, 4, 3, [30, 140, 70], [230, 60, 60]);
        // candela interattiva
        const smokeAge = smokeStart >= 0 ? (performance.now() - smokeStart) / 1000 : -1;
        drawCandle(t, lit, smokeAge);
      }

      // ---------- Render ----------
      function render(t) {
        clearGrid();
        LIGHT = lit * (0.9 + 0.1 * Math.sin(t * 13) + 0.05 * Math.sin(t * 31 + 1));
        buildScene(t);

        ctx.fillStyle = rgb(BG);
        ctx.fillRect(0, 0, cv.width, cv.height);
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
          const ch = grid[y][x];
          if (ch === ' ') continue;
          ctx.fillStyle = rgb(colr[y][x]);
          ctx.fillText(ch, x * CW + CW / 2, y * CH + 1);
        }
      }

      // ---------- Loop ----------
      function frame(now) {
        if (!running) return;
        const t = (now - T0) / 1000;
        lit += (targetLit - lit) * 0.12;
        if (Math.abs(lit - targetLit) < 0.003) lit = targetLit;

        if (state === 'dark' && lit < 0.45 && smokeStart < 0) {
          smokeStart = now;
        }
        if (smokeStart >= 0 && (now - smokeStart) / 1000 > 2.2) {
          smokeStart = -1;
        }

        // classe "lit" sul contenitore per l'alone CSS
        const nowLit = lit > 0.5;
        if (nowLit !== lastLitClass) {
          sceneEl.classList.toggle('d13-scene-lit', nowLit);
          lastLitClass = nowLit;
        }

        render(t);
        rafId = requestAnimationFrame(frame);
      }

      // ---------- UI / logica narrativa ----------
      function updateStars() {
        starsEl.innerHTML = '';
        for (let i = 0; i < STARS_TO_WIN; i++) {
          const s = document.createElement('span');
          s.className = 'd13-star' + (i < relights ? ' d13-star-on' : '');
          s.textContent = i < relights ? '★' : '☆';
          starsEl.appendChild(s);
        }
      }

      function showMomMessage(idx) {
        const m = MOM_LINES[Math.min(idx, MOM_LINES.length - 1)];
        momEl.innerHTML = `
          <div class="d13-mom-it">${m.it}</div>
          <div class="d13-mom-tr"><span>🇵🇱</span>${m.pl}</div>
          <div class="d13-mom-tr"><span>🏝️</span>${m.sd}</div>
        `;
        momEl.classList.remove('d13-mom-show', 'd13-mom-final');
        void momEl.offsetWidth;
        momEl.classList.add('d13-mom-show');
      }

      function showVictory() {
        momEl.innerHTML = `
          <div class="d13-mom-it d13-mom-victory">${FINAL_LINE.it}</div>
          <div class="d13-mom-tr"><span>🇵🇱</span>${FINAL_LINE.pl}</div>
          <div class="d13-mom-tr"><span>🏝️</span>${FINAL_LINE.sd}</div>
        `;
        momEl.classList.remove('d13-mom-show');
        void momEl.offsetWidth;
        momEl.classList.add('d13-mom-show', 'd13-mom-final');
        btn.disabled = true;
        btn.textContent = '❤️';
      }

      function momBlowsOut() {
        if (!running) return;
        if (state === 'victory' || state === 'dark') return;
        targetLit = 0;
        state = 'dark';
        showMomMessage(relights);
        btn.disabled = false;
        btn.textContent = 'Riaccendi la candela';
      }

      function relight() {
        if (!running) return;
        if (state !== 'dark') return;
        targetLit = 1;
        smokeStart = -1;
        relights++;
        updateStars();
        btn.disabled = true;

        if (relights >= STARS_TO_WIN) {
          state = 'victory';
          showVictory();
        } else {
          state = 'lit';
          btn.textContent = 'La mamma spegne la luce…';
          later(momBlowsOut, 2600);
        }
      }

      // ---------- Setup iniziale ----------
      updateStars();
      btn.disabled = true;
      btn.textContent = 'La mamma spegne la luce…';
      T0 = performance.now();
      rafId = requestAnimationFrame(frame);
      later(momBlowsOut, 2200);

      btn.addEventListener('click', relight);

      // ---------- API pubblica ----------
      return {
        destroy() {
          running = false;
          if (rafId) cancelAnimationFrame(rafId);
          timeouts.forEach(id => clearTimeout(id));
          timeouts.length = 0;
          btn.removeEventListener('click', relight);
          if (root.parentNode) root.parentNode.removeChild(root);
        }
      };
    }
  };
})();