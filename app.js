const $ = s => document.querySelector(s);
const LS = {
  g: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  s: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
};

const now = new Date();
const isAdmin = () => TEST || sessionStorage.getItem('role') === 'admin';
const isOpen = n => isAdmin() || now >= new Date(YEAR, 11, n);
const collected = () => {
  try { return JSON.parse(LS.g('found') || '[]'); }
  catch (e) { return []; }
};
const ic = n => `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* ============================================================
   GESTIONE AUDIO
   ============================================================ */
const homeAudio = $('#homeAudio');
const playHomeBtn = $('#playHomeAudio');

function playHome() {
  if (!homeAudio) return;
  
  // Se c'è un audio del giorno attivo, lo mette in pausa
  const activeDayAudio = document.querySelector('audio[id^="day"]');
  if (activeDayAudio && !activeDayAudio.paused) {
    activeDayAudio.pause();
    const btn = document.querySelector('button[id^="playDay"]');
    if (btn) btn.textContent = '▶';
  }
  
  homeAudio.play().then(() => {
    if (playHomeBtn) playHomeBtn.textContent = '⏸';
  }).catch(e => console.log('Autoplay bloccato da iOS', e));
}

function pauseHome() {
  if (homeAudio && !homeAudio.paused) {
    homeAudio.pause();
    if (playHomeBtn) playHomeBtn.textContent = '▶';
  }
}

if (playHomeBtn) {
  playHomeBtn.onclick = () => {
    if (homeAudio.paused) playHome();
    else pauseHome();
  };
}

/* ============================================================
   BACKGROUND ORNAMENTS & SNOW
   ============================================================ */
(() => {
  const layer = $('#decor');
  if (!layer) return;
  const ornaments = [
    { type: 'star', char: '✦', left: '5%', top: '8%', size: '20px', rot: -12 },
    { type: 'star', char: '✧', left: '89%', top: '11%', size: '22px', rot: 14 },
    { type: 'star', char: '✦', left: '7%', top: '32%', size: '16px', rot: 8 },
    { type: 'star', char: '✧', left: '92%', top: '38%', size: '18px', rot: -15 },
    { type: 'star', char: '✦', left: '4%', top: '58%', size: '20px', rot: 10 },
    { type: 'star', char: '✧', left: '90%', top: '64%', size: '18px', rot: -9 },
    { type: 'dot', left: '15%', top: '18%' }, { type: 'dot', left: '82%', top: '22%' },
    { type: 'dot', left: '12%', top: '48%' }, { type: 'dot', left: '85%', top: '52%' },
    { type: 'dot', left: '10%', top: '72%' }, { type: 'dot', left: '86%', top: '78%' },
    { type: 'holly', left: '4%', top: '22%', rot: -18 },
    { type: 'holly', left: '88%', top: '28%', rot: 22 },
    { type: 'holly', left: '5%', top: '70%', rot: 15 },
    { type: 'holly', left: '87%', top: '76%', rot: -20 }
  ];

  ornaments.forEach(o => {
    if (o.type === 'holly') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 64 64');
      svg.className.baseVal = 'bg-orn holly';
      svg.style.left = o.left; svg.style.top = o.top;
      svg.style.transform = `rotate(${o.rot}deg)`;
      svg.innerHTML = '<use href="#i-holly"/>';
      layer.appendChild(svg);
    } else if (o.type === 'dot') {
      const el = document.createElement('span');
      el.className = 'bg-orn dot';
      el.style.left = o.left; el.style.top = o.top;
      layer.appendChild(el);
    } else {
      const el = document.createElement('span');
      el.className = 'bg-orn'; el.textContent = o.char;
      el.style.left = o.left; el.style.top = o.top;
      el.style.fontSize = o.size; el.style.transform = `rotate(${o.rot}deg)`;
      layer.appendChild(el);
    }
  });
})();

(() => {
  const s = $('#snow');
  for (let i = 0; i < 24; i++) {
    const f = document.createElement('i');
    f.textContent = '❄';
    f.style.left = Math.random() * 100 + '%';
    f.style.fontSize = (8 + Math.random() * 12) + 'px';
    f.style.animationDuration = (9 + Math.random() * 10) + 's';
    f.style.animationDelay = (-Math.random() * 14) + 's';
    s.appendChild(f);
  }
})();

/* ============================================================
   GATE & POLAROIDS
   ============================================================ */
(() => {
  const g = $('#gate');
  if (!g) return;
  
  const allPhotos = [
    '1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', 
    '6.jpg', '7.jpg', '8.jpg', '9.jpg', '10.jpg'
  ];
  
  for (let i = allPhotos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allPhotos[i], allPhotos[j]] = [allPhotos[j], allPhotos[i]];
  }

  const topDeck = document.createElement('div');
  topDeck.className = 'photo-deck';
  
  const bottomDeck = document.createElement('div');
  bottomDeck.className = 'photo-deck';

  allPhotos.forEach((photoName, i) => {
    const f = document.createElement('figure');
    f.className = 'pol';
    const rot = (Math.random() * 16) - 8; 
    f.style.setProperty('--rot', `${rot}deg`);
    f.innerHTML = `<img src="assets/piedi/${photoName}" alt="" onerror="this.outerHTML='<div class=ph>foto</div>'">`;
    
    if (i < 5) topDeck.appendChild(f);
    else bottomDeck.appendChild(f);
  });

  const h1 = g.querySelector('h1');
  if (h1) g.insertBefore(topDeck, h1);
  else g.insertBefore(topDeck, g.firstChild);
  g.appendChild(bottomDeck);
})();

const norm = s => s.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]/g, '');
const normWord = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');

function enter() {
  $('#gate').hidden = true;
  $('#home').hidden = false;
  $('#adminBadge').hidden = !isAdmin();
  render();
  playHome();
  
  document.body.addEventListener('click', function firstClick() {
    if (homeAudio && homeAudio.paused) playHome();
    document.body.removeEventListener('click', firstClick);
  }, { once: true });
}

function check() {
  const raw = $('#pw').value;
  if (norm(raw) === norm(ADMIN_MAGIC_WORD)) {
    sessionStorage.setItem('role', 'admin'); enter(); return;
  }
  if (['stopy', 'stopa', 'stopami'].includes(normWord(raw))) {
    sessionStorage.setItem('role', 'user'); enter(); return;
  }
  const c = $('#gcard');
  c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
  $('#msg').textContent = 'Spróbuj jeszcze raz';
}

$('#ok').onclick = check;
$('#pw').onkeydown = e => { if (e.key === 'Enter') check(); };
if (TEST) enter();

/* ============================================================
   TIMELINE & BOUQUET
   ============================================================ */
function updateFlightTimeline(openCount) {
  const currentDay = now.getFullYear() === YEAR && now.getMonth() === 11 ? now.getDate() : 0;
  const effectiveDay = isAdmin() ? Math.max(openCount, 1) : Math.min(currentDay, 22);
  const progress = Math.max(0, Math.min(1, effectiveDay / 22));
  const pct = Math.round(progress * 100);

  $('#flightFill').style.width = `${pct}%`;
  $('#flightPlane').style.left = `${pct}%`;

  if (effectiveDay >= 22) $('#flightStatus').textContent = 'Arrived in Pobiedziska ✈️';
  else if (effectiveDay > 0) $('#flightStatus').textContent = `Day ${effectiveDay}/22 · ${pct}%`;
  else $('#flightStatus').textContent = '0% · 22 Dec';
}

function bouquet(n) {
  const petals = ['#fbf3e6', '#f2b0bd', '#d62839', '#fbe0e4', '#f6d98e'];
  let s = `
    <ellipse cx="110" cy="210" rx="50" ry="5" fill="rgba(138,27,42,0.18)"/>
    <path d="M70 160 Q68 200 78 207 L142 207 Q152 200 150 160 Z" fill="#f2b0bd" stroke="#8a1b2a" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M70 160 Q75 170 78 207 L98 207 Q88 170 85 160 Z" fill="#fbe0e4" opacity="0.7"/>
    <rect x="66" y="155" width="88" height="9" rx="4.5" fill="#fbe0e4" stroke="#8a1b2a" stroke-width="1.8"/>
    <path d="M75 178 Q110 185 145 178 L145 186 Q110 193 75 186 Z" fill="#d62839" stroke="#8a1b2a" stroke-width="1"/>
    <path d="M110 186 q-8 8 -14 6 q2 -6 14 -6 M110 186 q8 8 14 6 q-2 -6 -14 -6" fill="#d62839" stroke="#8a1b2a" stroke-width="1"/>
    <circle cx="110" cy="186" r="3.5" fill="#f6d98e" stroke="#8a1b2a" stroke-width="1"/>
    <path d="M80 168 Q78 190 82 200" stroke="#fbf3e6" stroke-width="2" fill="none" opacity="0.8" stroke-linecap="round"/>
  `;

  for (let i = 0; i < n; i++) {
    const a = (i / 24 - 0.5) * 1.75;
    const x = 110 + Math.sin(a) * (62 + (i % 4) * 8);
    const y = 100 - Math.cos(a) * (28 + (i % 5) * 10);
    const midX = (110 + x) / 2, midY = (161 + y) / 2 + 8;

    s += `<path d="M110 161Q${midX} ${midY} ${x} ${y}" stroke="#558b5c" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

    if (i % 2 === 0) s += `<ellipse cx="${midX + 8}" cy="${midY}" rx="11" ry="4" fill="#9fd096" stroke="#558b5c" stroke-width="1" transform="rotate(-28 ${midX + 8} ${midY})"/>`;
    if (i % 3 === 1) s += `<ellipse cx="${midX - 8}" cy="${midY + 4}" rx="10" ry="3.6" fill="#558b5c" transform="rotate(26 ${midX - 8} ${midY + 4})"/>`;

    const col = petals[i % petals.length];
    const kind = i % 5;

    if (kind === 0) {
      for (let p = 0; p < 5; p++) {
        const pa = (p * 72 - 90) * Math.PI / 180;
        s += `<circle cx="${(x + Math.cos(pa) * 6.5).toFixed(1)}" cy="${(y + Math.sin(pa) * 6.5).toFixed(1)}" r="5.2" fill="${col}" stroke="#8a1b2a" stroke-width="0.9"/>`;
      }
      s += `<path d="M${x - 3} ${y - 3} q3 -3 6 0 q-3 3 -6 0" fill="${col}" stroke="#8a1b2a" stroke-width="0.8"/>`;
      s += `<circle cx="${x}" cy="${y}" r="2" fill="#f6d98e"/>`;
    } else if (kind === 1) {
      s += `<path d="M${x - 7} ${y + 5}c0-8 3-12 7-14c4 2 7 6 7 14 0 5-3 8-7 8s-7-3-7-8z" fill="${col}" stroke="#8a1b2a" stroke-width="1.1"/>`;
      s += `<path d="M${x} ${y - 5}v12" stroke="#f6d98e" stroke-width="1.4" stroke-linecap="round"/>`;
    } else if (kind === 2) {
      for (let l = -1; l <= 1; l++) {
        s += `<ellipse cx="${x}" cy="${y - 3}" rx="4" ry="10.5" fill="${col}" stroke="#8a1b2a" stroke-width="0.9" transform="rotate(${l * 32} ${x} ${y})"/>`;
      }
      s += `<circle cx="${x}" cy="${y}" r="2.6" fill="#f6d98e"/>`;
    } else if (kind === 3) {
      for (let p = 0; p < 5; p++) {
        const pa = (p * 72) * Math.PI / 180;
        s += `<circle cx="${(x + Math.cos(pa) * 4).toFixed(1)}" cy="${(y + Math.sin(pa) * 4).toFixed(1)}" r="3" fill="${col}" stroke="#8a1b2a" stroke-width="0.7"/>`;
      }
      s += `<circle cx="${x}" cy="${y}" r="2.2" fill="#d62839"/>`;
    } else {
      s += `<path d="M${x - 5} ${y + 4}c0-6 2.5-10 5-12 2.5 2 5 6 5 12 0 4-2 6.5-5 6.5s-5-2.5-5-6.5z" fill="${col}" stroke="#8a1b2a" stroke-width="1"/>`;
      s += `<path d="M${x - 4} ${y + 2}q4 3 8 0" stroke="#558b5c" stroke-width="2" fill="none"/>`;
    }
  }
  $('#vase').innerHTML = s;
}

/* ============================================================
   RENDER GRID
   ============================================================ */
function tile(k, o, got, sec) {
  const b = document.createElement('button');
  const i = sec ? 0 : k - 1;
  const sp = sec ? [1, 1] : SPAN[i];
  const cl = sec ? (k === 25 ? 'G' : 'P') : COL[i];
  const area = sp[0] * sp[1];
  let sizeClass = 'tiny';
  if (sec) sizeClass = 'sec-tile';
  else if (area >= 4) sizeClass = 'big';
  else if (sp[0] > 1) sizeClass = 'wide';
  else if (sp[1] > 1) sizeClass = 'tall';

  b.className = `d ${cl} ${sizeClass}${o ? '' : ' lock'}${got.includes(k) ? ' done' : ''}`;
  b.style.setProperty('--m', Math.min(sp[0], sp[1]));
  b.style.gridColumn = `span ${sp[0]}`;
  b.style.gridRow = `span ${sp[1]}`;

  const labelText = sec ? (k === 25 ? 'Tulip' : 'Heart') : (area >= 4 ? DAYS[i][0] : DAYS[i][2]);
  b.innerHTML = `<b>${k}</b>${o ? `<span class="t">${labelText}</span>` : ''}${ic(sec ? (k === 25 ? 'tulip' : 'heart') : ICO[i])}<svg class="lk"><use href="#i-lock"/></svg>`;
  b.onclick = () => (o ? show(k) : shake(b));
  return b;
}

function render() {
  const g = $('#grid');
  const got = collected();
  g.innerHTML = '';
  let n = 0;
  DAYS.forEach((_, i) => {
    const k = i + 1;
    const o = isOpen(k);
    if (o) n++;
    g.appendChild(tile(k, o, got));
  });
  bouquet(n);
  updateFlightTimeline(n);
  $('#cnt').textContent = got.length;
  $('#dayChip').textContent = isAdmin() ? 'All 24 open' : (n ? `${n} of 24 open` : 'Starts 1 December');
  $('#vcap').textContent = n ? 'Your bouquet grows every morning' : 'The vase is waiting for the first flower';
  const sec = $('#sec');
  
}

function shake(el) {
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}

/* ============================================================
   MODULI DEI GIORNI – REGISTRO (26 giorni)
   Per aggiungere un giorno:
   1) crea la cartella  dayN-nome/  con  dayN.js  (e dayN.css)
   2) scrivi UNA riga in DAY_DIRS qui sotto
   3) dentro dayN.js registrati con:
      window.DayModules[N] = { renderExtras(sh, helpers), cleanup() }
   Niente altro: app.js carica da solo css e js di ogni giorno.
   ============================================================ */
const DAY_DIRS = {
  1: 'day1-erasmus',
  2: 'day2-whiplash',
  3: 'day3-eyes',
  4: 'day4-lake',
  5: 'day5-sardegna',
  6: 'day6-mikolajki',
  7: 'day7-timeline',
  8: 'day8-natale',
  9: 'day9-moto',
  10: 'day10-pobiedziska',
  11: 'day11-us',
  12: 'day12-mall',
  13: 'day13-lucia',
  14: 'day14-puzzle',
  15: 'day15-future',
  16: 'day16-music',
  17: 'day17-warsaw',
  18: 'day18-nonno',
  19: 'day19-wigilia',
  20: 'day20-wordle',
  21: 'day21-tennis',
  22: 'day22-arrival',
  23: 'day23-eve',
  24: 'day24-wigilia',
};
// Vecchi nomi dei moduli 1-4 (i nuovi giorni non ne hanno bisogno)
const LEGACY_NAMES = { 1: 'Day1Module', 2: 'Day2Module', 3: 'Day3Eyes', 4: 'Day4Lake',5: 'day5-sardegna',
  6: 'day6Module',
  7: 'day7-timeline',
  8: 'day8-natale',
  9: 'day9-moto',
  10: 'day10-pobiedziska',
  11: 'day11-us',
  12: 'day12-mall',
  13: 'day13-lucia',
  14: 'day14-puzzle',
  15: 'day15-future',
  16: 'day16-music',
  17: 'day17-warsaw',
  18: 'day18-nonno',
  19: 'day19-wigilia',
  20: 'day20-wordle',
  21: 'day21-tennis',
  22: 'day22-arrival',
  23: 'day23-eve',
  24: 'day24-wigilia', };
window.DayModules = window.DayModules || {};

// Carica un css/js una sola volta (se è già nell'index lo salta; se manca non rompe nulla)
const loadAsset = (src, kind) => new Promise(res => {
  const css = kind === 'css';
  if (document.querySelector(css ? `link[href="${src}"]` : `script[src="${src}"]`)) return res();
  const el = document.createElement(css ? 'link' : 'script');
  if (css) { el.rel = 'stylesheet'; el.href = src; } else el.src = src;
  el.onload = () => res();
  el.onerror = () => { console.warn('File non trovato:', src); res(); };
  document.head.appendChild(el);
});
// Per i file extra di un giorno (es. il gioco): window.loadScripts(['dayN-x/game.js']).then(...)
window.loadScripts = list => Promise.all(list.map(s => loadAsset(s)));
Object.entries(DAY_DIRS).forEach(([n, dir]) => {
  loadAsset(`${dir}/day${n}.css`, 'css');
  loadAsset(`${dir}/day${n}.js`);
});


const getMod = k => window.DayModules[k] || window[LEGACY_NAMES[k]] || window['Day' + k] || window['Day' + k + 'Module'] || null;

// Contenuto di riserva per i giorni senza modulo
function fillDefault(sh, k) {
  sh.querySelector('.reason').innerHTML = `<b>Reason #${k} why I love you</b><br>[your reason for day ${k} here]`;
  sh.querySelector('details').innerHTML = `<summary>Open the letter</summary><p>[your letter for day ${k} here]</p>`;
  sh.querySelector('#phraseSlot').outerHTML = `
    <div class="phrase">
      <b>Phrase of the day</b>
      <div class="line"><span class="flag">🇵🇱</span><b>[...]</b><i>Polish</i></div>
      <div class="line"><span class="flag">🇮🇹</span><b>[...]</b><i>Italian</i></div>
      <div class="line"><span class="flag">🏝️</span><b>[...]</b><i>Sardinian</i></div>
    </div>`;
  sh.querySelector('#gameSlot').innerHTML = `<div class="phrase"><b>Today's game</b><br>[game goes here]</div>`;
  sh.querySelector('#songSlot').innerHTML = `<div class="phrase"><b>Song of the day</b><br>[song goes here]</div>`;
}

/* ============================================================
   MOSTRA GIORNO
   ============================================================ */
function show(k) {
  const sec = k > 24;
  const i = k - 1;
  const d = sec ? ['Secret door', 'Bonus'] : DAYS[i];
  const sh = $('#sheet');
  const got = collected();

  sh.innerHTML = `
    <button class="x" aria-label="Close">✕</button>
    <div class="sh ${sec ? 'R' : COL[i]}"><b>${k}</b>${ic(sec ? (k === 25 ? 'tulip' : 'heart') : ICO[i])}</div>
    <h2>${d[0]}</h2><i>${d[1]}</i>
    <div class="reason"><b>Reason #${k} why I love you</b><br>[loading...]</div>
    <details><summary>Open the letter</summary><p>[loading...]</p></details>
    <div id="phraseSlot" class="phrase" style="display:none"></div>
    <div id="gameSlot"></div>
    <div id="songSlot"></div>
  `;

  // Modulo del giorno (se un modulo ha un errore, la modale funziona lo stesso)
  const mod = getMod(k);
  try {
    if (mod && mod.renderExtras) mod.renderExtras(sh, { pauseHome, playHome, day: k });
    else fillDefault(sh, k);
  } catch (err) {
    console.error(`Errore nel modulo del giorno ${k}:`, err);
  }

  // Oggetto nascosto / Sticker
  const e = FIND[i];
  if (e && !sec && !got.includes(k)) {
    const f = document.createElement('button');
    f.className = 'find';
    f.innerHTML = `<img src="assets/stikers/${e}" alt="stiker">`;
    f.setAttribute('aria-label', 'Something is hiding here');
    f.style.left = (8 + Math.random() * 78) + '%';
    f.style.top = (300 + Math.random() * 180) + 'px';
    f.onclick = () => {
      f.classList.add('pop');
      const a = collected();
      if (!a.includes(k)) { a.push(k); LS.s('found', JSON.stringify(a)); }
      setTimeout(() => { f.remove(); render(); }, 450);
    };
    sh.appendChild(f);
  }

  sh.querySelector('.x').onclick = close;
  $('#modal').classList.add('on');
  sh.scrollTop = 0;
}

function close() {
  // Pulizia di tutti i moduli (musica, giochi) alla chiusura della modale
  for (let k = 1; k <= 24; k++) {
    const m = getMod(k);
    if (m && m.cleanup) { try { m.cleanup(); } catch (err) { console.error(err); } }
  }
  $('#modal').classList.remove('on');
  if (homeAudio && homeAudio.paused) playHome();
}

$('#modal').onclick = e => { if (e.target.id === 'modal') close(); };

$('#bk').onclick = () => {
  const got = collected();
  const sh = $('#sheet');
  sh.innerHTML = `
    <button class="x" aria-label="Close">✕</button>
    <h2>Your collection</h2>
    <i>${got.length} of 24 found. Look closely — they hide in every window.</i>
    <div class="basket">
      ${FIND.map((e, i) => `
        <div class="e ${got.includes(i + 1) ? 'on' : ''}">
          <img src="assets/stikers/${e}" alt="stiker ${i+1}">
        </div>
      `).join('')}
    </div>
  `;
  sh.querySelector('.x').onclick = close;
  $('#modal').classList.add('on');
};