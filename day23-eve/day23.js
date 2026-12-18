(() => {
  'use strict';

  const DAY = 23;
  const DIR = 'day23-eve/';

  let extraInstance = null;

  window.DayModules = window.DayModules || {};

  window.DayModules[DAY] = {
    renderExtras(sh, helpers = {}) {
      if (helpers.pauseHome) helpers.pauseHome();

      // Per il giorno 23 tutto viene scritto e mostrato nel form/attività:
      // nascondiamo i blocchi standard del calendario per evitare
      // l'effetto "format preimpostato" vuoto sopra il form.
      ['.reason', 'details', '#phraseSlot', '#songSlot'].forEach((sel) => {
        const el = sh.querySelector(sel);
        if (el) {
          el.innerHTML = '';
          el.style.display = 'none';
        }
      });

      const gameSlot = sh.querySelector('#gameSlot');
      if (!gameSlot) return;

      gameSlot.innerHTML = `<div class="d23-loading">Loading today's activity…</div>`;

      const mountExtra = () => {
        const api = window['Day' + DAY + 'Extra'];
        if (api && typeof api.mount === 'function') {
          extraInstance = api.mount(gameSlot, { dir: DIR, day: DAY, sh, helpers });
        }
      };

      if (window['Day' + DAY + 'Extra']) {
        mountExtra();
      } else if (typeof window.loadScripts === 'function') {
        window.loadScripts([DIR + 'activity' + DAY + '.js']).then(mountExtra);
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