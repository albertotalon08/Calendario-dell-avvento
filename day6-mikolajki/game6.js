/* ============================================================
   GAME 6 – SZUKANIE BUTÓW (Caccia alle scarpe di Mikołajki)
   Modalità 1: Trova tutti i 5 doni nascosti prima di finire
   i tentativi (evitando le rózgi birichine!).
   Supporta sia SVG vettoriali illustrati sia foto opzionali
   (shoe-1.png ... shoe-9.png in day6-mikolajki/).
   ============================================================ */
(() => {
  'use strict';

  const TOTAL_GIFTS = 5;
  const MAX_TRIES = 7;

  const SHOES_CONFIG = [
    { id: 1, name: 'Shiny Red Boot',     short: 'Red Boot',     style: 'boot-red',     row: 'sill', photo: 'shoe-1.png' },
    { id: 2, name: 'Fur Winter Boot',    short: 'Fur Boot',     style: 'boot-fur',     row: 'sill', photo: 'shoe-2.png' },
    { id: 3, name: 'Knitted Wool Sock',  short: 'Wool Sock',    style: 'sock-knit',    row: 'sill', photo: 'shoe-3.png' },
    { id: 4, name: 'Polished Oxford',    short: 'Oxford',       style: 'oxford',       row: 'sill', photo: 'shoe-4.png' },
    { id: 5, name: 'Cozy Pink Slipper',  short: 'Pink Slipper', style: 'slipper-pink', row: 'rug',  photo: 'shoe-5.png' },
    { id: 6, name: 'High Snow Boot',     short: 'Snow Boot',    style: 'boot-snow',    row: 'rug',  photo: 'shoe-6.png' },
    { id: 7, name: 'Velvet Ribbon Shoe', short: 'Ribbon Shoe',  style: 'mary-jane',    row: 'rug',  photo: 'shoe-7.png' },
    { id: 8, name: 'Sardinian Sneaker',  short: 'Sneaker',      style: 'sneaker',      row: 'rug',  photo: 'shoe-8.png' },
    { id: 9, name: 'Tall Leather Boot',  short: 'Tall Boot',    style: 'boot-tall',    row: 'rug',  photo: 'shoe-9.png' }
  ];

  const GIFTS_POOL = [
    {
      icon: '🍊',
      title: 'Sweet Mandarin',
      pl: 'Mandarynka',
      msg: 'The classic Polish Mikołajki scent — fresh and bright like winter mornings.'
    },
    {
      icon: '🍫',
      title: 'Toruń Pierniki',
      pl: 'Pierniczki',
      msg: 'Spiced heart-shaped gingerbread coated in dark chocolate, straight from Poland.'
    },
    {
      icon: '💌',
      title: 'Secret Love Note',
      pl: 'Liścik miłosny',
      msg: 'A tiny folded note: "Counting every single day until I hold your hand on Dec 22."'
    },
    {
      icon: '🎟️',
      title: 'Golden Date Voucher',
      pl: 'Bilet na randkę',
      msg: 'Redeemable for hot chocolate & a long walk by Jezioro Dębiniec together.'
    },
    {
      icon: '🧸',
      title: 'Mini Reindeer Charm',
      pl: 'Mały renifer',
      msg: 'A lucky charm from Święty Mikołaj to keep in your pocket until I arrive.'
    }
  ];

  const TRAPS_POOL = [
    {
      icon: '🌿',
      title: 'Rózga!',
      pl: 'Rózga dla niegrzecznych',
      msg: 'Oops! Święty Mikołaj left a birch twig here… maybe someone was a tiny bit naughty?'
    },
    {
      icon: '🧦',
      title: 'Lonely Left Sock',
      pl: 'Samotna skarpetka',
      msg: 'Just an empty wool sock! Try polishing a shinier boot next time.'
    },
    {
      icon: '🌿',
      title: 'Double Rózga!',
      pl: 'Podwójna rózga',
      msg: 'A playful twig tied with a red ribbon! Keep searching, the sweets are still hidden.'
    },
    {
      icon: '🪨',
      title: 'Lump of Sugar Coal',
      pl: 'Słodki węgielek',
      msg: 'Looks like coal, tastes like sugar — still not one of the 5 main gifts!'
    }
  ];

  function getShoeSVG(style) {
    switch (style) {
      case 'boot-red':
        return `<svg viewBox="0 0 96 84" class="d6-shoe-svg" aria-hidden="true">
          <ellipse cx="48" cy="77" rx="32" ry="5" fill="rgba(105,20,34,0.18)"/>
          <path d="M26 14 H54 V46 C54 52 76 53 78 65 C79 71 73 74 64 74 H24 C20 74 19 70 21 65 L26 44 Z" fill="#d62839" stroke="#7d1624" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="23" y="10" width="34" height="10" rx="5" fill="#fbf3e6" stroke="#7d1624" stroke-width="2.2"/>
          <path d="M21 71 H76 V75 H21 Z" fill="#5e111b"/>
          <path d="M33 26 C33 36 33 44 33 48" stroke="#f78da7" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
          <circle cx="52" cy="48" r="3" fill="#f6d98e" stroke="#7d1624" stroke-width="1.4"/>
        </svg>`;
      case 'boot-fur':
        return `<svg viewBox="0 0 96 84" class="d6-shoe-svg" aria-hidden="true">
          <ellipse cx="48" cy="77" rx="32" ry="5" fill="rgba(105,20,34,0.18)"/>
          <path d="M28 18 H54 V47 C54 53 75 54 77 65 C78 71 72 74 63 74 H25 C21 74 20 69 22 64 L28 45 Z" fill="#b87352" stroke="#5c3320" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M24 14 Q32 9 41 14 Q50 9 58 14 Q60 22 54 24 H28 Q22 22 24 14 Z" fill="#fbf3e6" stroke="#5c3320" stroke-width="2.2"/>
          <path d="M35 30 H47 M35 37 H47" stroke="#f6d98e" stroke-width="2.4" stroke-linecap="round"/>
          <rect x="22" y="70" width="54" height="5" rx="2.5" fill="#4a2818"/>
        </svg>`;
      case 'sock-knit':
        return `<svg viewBox="0 0 96 84" class="d6-shoe-svg" aria-hidden="true">
          <ellipse cx="48" cy="77" rx="30" ry="5" fill="rgba(105,20,34,0.18)"/>
          <path d="M30 12 H56 V44 C56 52 75 54 76 65 C77 72 70 75 60 75 H28 C22 75 20 68 24 60 L30 44 Z" fill="#558b5c" stroke="#2d5233" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="28" y="10" width="30" height="10" rx="4" fill="#d62839" stroke="#2d5233" stroke-width="2.2"/>
          <path d="M31 28 H55 M31 36 H55" stroke="#fbf3e6" stroke-width="2.6" stroke-dasharray="4 4" stroke-linecap="round"/>
          <path d="M62 56 C69 57 74 63 73 71" stroke="#d62839" stroke-width="4" stroke-linecap="round" fill="none"/>
        </svg>`;
      case 'oxford':
        return `<svg viewBox="0 0 96 84" class="d6-shoe-svg" aria-hidden="true">
          <ellipse cx="48" cy="77" rx="34" ry="5" fill="rgba(105,20,34,0.18)"/>
          <path d="M20 44 C26 44 31 37 37 37 L53 45 C64 49 79 53 80 65 C81 71 75 74 65 74 H20 C16 74 16 68 18 60 Z" fill="#6b2d38" stroke="#3b141b" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M44 43 L50 40 M49 46 L55 43" stroke="#f6d98e" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="17" y="70" width="62" height="5" rx="2" fill="#2b0e13"/>
          <path d="M62 56 C69 57 73 61 74 65" stroke="#c97b88" stroke-width="2" stroke-linecap="round" fill="none"/>
        </svg>`;
      case 'slipper-pink':
        return `<svg viewBox="0 0 96 84" class="d6-shoe-svg" aria-hidden="true">
          <ellipse cx="48" cy="77" rx="33" ry="5" fill="rgba(105,20,34,0.18)"/>
          <path d="M20 48 C22 40 34 40 44 45 C58 51 77 53 78 65 C79 71 73 74 62 74 H22 C17 74 17 65 20 48 Z" fill="#f2b0bd" stroke="#8a1b2a" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="56" cy="52" r="7" fill="#fbf3e6" stroke="#8a1b2a" stroke-width="2"/>
          <rect x="18" y="70" width="59" height="5" rx="2.5" fill="#d62839"/>
        </svg>`;
      case 'boot-snow':
        return `<svg viewBox="0 0 96 84" class="d6-shoe-svg" aria-hidden="true">
          <ellipse cx="48" cy="77" rx="32" ry="5" fill="rgba(105,20,34,0.18)"/>
          <path d="M27 14 H55 V45 C55 52 76 53 77 65 C78 71 72 74 63 74 H24 C20 74 19 69 21 64 L27 44 Z" fill="#fbf3e6" stroke="#7d1624" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M21 62 H76 V74 H21 Z" fill="#9fd096" stroke="#2d5233" stroke-width="2"/>
          <path d="M34 24 L48 31 M48 24 L34 31 M34 35 L48 42 M48 35 L34 42" stroke="#d62839" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`;
      case 'mary-jane':
        return `<svg viewBox="0 0 96 84" class="d6-shoe-svg" aria-hidden="true">
          <ellipse cx="48" cy="77" rx="33" ry="5" fill="rgba(105,20,34,0.18)"/>
          <path d="M20 46 C24 46 28 53 38 53 C48 53 52 47 56 47 C68 49 78 55 78 65 C78 71 72 74 63 74 H20 C16 74 16 66 20 46 Z" fill="#8a1b2a" stroke="#470b14" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M36 44 Q43 52 49 44" stroke="#f6d98e" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <circle cx="43" cy="48" r="2.5" fill="#fbf3e6"/>
        </svg>`;
      case 'sneaker':
        return `<svg viewBox="0 0 96 84" class="d6-shoe-svg" aria-hidden="true">
          <ellipse cx="48" cy="77" rx="34" ry="5" fill="rgba(105,20,34,0.18)"/>
          <path d="M19 44 C26 44 31 38 38 38 L54 46 C65 50 79 53 80 65 C80 71 74 74 64 74 H19 C16 74 16 67 19 44 Z" fill="#ffffff" stroke="#558b5c" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M35 66 L44 50 M42 66 L51 52 M49 66 L57 54" stroke="#558b5c" stroke-width="3" stroke-linecap="round"/>
          <rect x="17" y="69" width="62" height="6" rx="3" fill="#f2b0bd" stroke="#558b5c" stroke-width="1.8"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 96 84" class="d6-shoe-svg" aria-hidden="true">
          <ellipse cx="48" cy="77" rx="32" ry="5" fill="rgba(105,20,34,0.18)"/>
          <path d="M27 11 H53 V46 C53 52 75 53 77 65 C78 71 72 74 63 74 H24 C20 74 19 69 21 64 L27 44 Z" fill="#3d2329" stroke="#1f1013" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="25" y="16" width="30" height="5" rx="2" fill="#f6d98e"/>
          <circle cx="52" cy="18.5" r="3" fill="#d62839"/>
        </svg>`;
    }
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function mount(container, opts = {}) {
    const dir = opts.dir || 'day6-mikolajki/';
    let state = null;

    function initRound() {
      const gifts = shuffle(GIFTS_POOL).slice(0, TOTAL_GIFTS).map(g => ({ ...g, isGift: true }));
      const traps = shuffle(TRAPS_POOL).slice(0, SHOES_CONFIG.length - TOTAL_GIFTS).map(t => ({ ...t, isGift: false }));
      const contents = shuffle([...gifts, ...traps]);

      state = {
        triesLeft: MAX_TRIES,
        foundGifts: [],
        over: false,
        won: false,
        lastReveal: null,
        shoes: SHOES_CONFIG.map((cfg, idx) => ({
          ...cfg,
          revealed: false,
          reward: contents[idx]
        }))
      };
      render();
    }

    function onPickShoe(id) {
      if (!state || state.over) return;
      const shoe = state.shoes.find(s => s.id === id);
      if (!shoe || shoe.revealed) return;

      shoe.revealed = true;
      state.triesLeft -= 1;
      state.lastReveal = { shoeName: shoe.name, ...shoe.reward };

      if (shoe.reward.isGift) {
        state.foundGifts.push(shoe.reward);
      }

      if (state.foundGifts.length >= TOTAL_GIFTS) {
        state.over = true;
        state.won = true;
        state.shoes.forEach(s => { s.revealed = true; });
      } else if (state.triesLeft <= 0) {
        state.over = true;
        state.won = false;
        state.shoes.forEach(s => { s.revealed = true; });
      }

      render();
    }

    function renderShoeButton(shoe) {
      const cls = [
        'd6-shoe-btn',
        shoe.revealed ? 'is-open' : '',
        shoe.revealed ? (shoe.reward.isGift ? 'is-gift' : 'is-trap') : ''
      ].filter(Boolean).join(' ');

      const svgMarkup = getShoeSVG(shoe.style);
      const photoUrl = dir + shoe.photo;
      const label = shoe.revealed ? shoe.reward.title : shoe.short;

      return `
        <button type="button" class="${cls}" data-id="${shoe.id}" ${shoe.revealed || state.over ? 'disabled' : ''} aria-label="${shoe.name}">
          <span class="d6-shoe-visual">
            <img class="d6-shoe-photo" src="${photoUrl}" alt="${shoe.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
            <span class="d6-shoe-svg-wrap" style="display:none">${svgMarkup}</span>
            ${shoe.revealed
              ? `<span class="d6-badge ${shoe.reward.isGift ? 'gift' : 'trap'}">${shoe.reward.icon}</span>`
              : `<span class="d6-sparkle">✦</span>`
            }
          </span>
          <span class="d6-shoe-tag" title="${shoe.revealed ? shoe.reward.title : shoe.name}">${label}</span>
        </button>
      `;
    }

    function render() {
      const sillShoes = state.shoes.filter(s => s.row === 'sill');
      const rugShoes = state.shoes.filter(s => s.row === 'rug');
      const foundCount = state.foundGifts.length;

      const hearts = Array.from({ length: MAX_TRIES }, (_, i) =>
        `<span class="d6-try ${i < state.triesLeft ? 'on' : 'off'}" aria-hidden="true">♥</span>`
      ).join('');

      const giftSlots = Array.from({ length: TOTAL_GIFTS }, (_, i) => {
        const g = state.foundGifts[i];
        return `<span class="d6-gslot ${g ? 'got' : ''}" title="${g ? g.title : 'Hidden gift'}">${g ? g.icon : '•'}</span>`;
      }).join('');

      let bannerHTML = `
        <div class="d6-banner neutral">
          <span class="d6-b-ico">🎅</span>
          <div>
            <b>Szukanie butów · Shoe Hunt</b>
            <span>Święty Mikołaj hid <b>${TOTAL_GIFTS} gifts</b> inside these 9 shoes. Find them all in <b>${MAX_TRIES} tries</b> — watch out for the <em>rózga</em>!</span>
          </div>
        </div>`;

      if (state.lastReveal && !state.over) {
        const r = state.lastReveal;
        bannerHTML = `
          <div class="d6-banner ${r.isGift ? 'good' : 'bad'}">
            <span class="d6-b-ico">${r.icon}</span>
            <div>
              <b>${r.title} <small>(${r.pl})</small></b>
              <span>${r.msg}</span>
            </div>
          </div>`;
      } else if (state.over) {
        bannerHTML = state.won
          ? `<div class="d6-banner win">
              <span class="d6-b-ico">✨</span>
              <div>
                <b>Wesołych Mikołajek! All ${TOTAL_GIFTS} gifts found!</b>
                <span>Not even a single rózga could stop you. Your boots are full of sweetness!</span>
              </div>
            </div>`
          : `<div class="d6-banner lose">
              <span class="d6-b-ico">🌿</span>
              <div>
                <b>Out of tries! (${foundCount}/${TOTAL_GIFTS} gifts found)</b>
                <span>Święty Mikołaj hid the sweets extra well tonight. Want to polish the boots and try again?</span>
              </div>
            </div>`;
      }

      container.innerHTML = `
        <div class="d6-game ${state.won ? 'is-won' : ''}">
          <div class="d6-hud">
            <div class="d6-pill">
              <span class="d6-pill-lbl">Gifts</span>
              <span class="d6-gslots" aria-label="${foundCount} of ${TOTAL_GIFTS} gifts found">${giftSlots}</span>
            </div>
            <div class="d6-pill tries">
              <span class="d6-pill-lbl">Tries</span>
              <span class="d6-hearts">${hearts}</span>
            </div>
          </div>

          ${bannerHTML}

          <div class="d6-scene">
            <div class="d6-garland" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
            </div>

            <div class="d6-window">
              <div class="d6-pane-grid" aria-hidden="true">
                <div class="d6-star s1">✦</div>
                <div class="d6-star s2">✧</div>
                <div class="d6-moon"></div>
                <div class="d6-snow-hill"></div>
              </div>
              <div class="d6-sill-row">
                ${sillShoes.map(renderShoeButton).join('')}
              </div>
              <div class="d6-windowsill" aria-hidden="true"></div>
            </div>

            <div class="d6-floor">
              <div class="d6-rug">
                <div class="d6-rug-row">
                  ${rugShoes.map(renderShoeButton).join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="d6-footer">
            <button type="button" class="d6-reset-btn">
              ${state.over ? '↻ Play again' : '↻ Shuffle & restart'}
            </button>
          </div>
        </div>
      `;

      container.querySelectorAll('.d6-shoe-photo').forEach(img => {
        if (img.complete && img.naturalWidth === 0) {
          img.style.display = 'none';
          if (img.nextElementSibling) img.nextElementSibling.style.display = 'block';
        }
      });

      container.querySelectorAll('.d6-shoe-btn').forEach(btn => {
        btn.onclick = () => onPickShoe(Number(btn.dataset.id));
      });

      const resetBtn = container.querySelector('.d6-reset-btn');
      if (resetBtn) resetBtn.onclick = initRound;
    }

    initRound();

    return {
      destroy() {
        container.innerHTML = '';
        state = null;
      }
    };
  }

  window.Day6ShoeHunt = { mount };
})();