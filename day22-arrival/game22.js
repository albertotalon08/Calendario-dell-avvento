(() => {
  'use strict';

  const STOPS = [
    {
      when: 'The day before · Afternoon', title: 'Bus from Villaputzu', place: 'Villaputzu, Sardinia', icon: '🚌',
      note: 'Backpack packed, headphones on, and the southeast of Sardinia sliding past the window. The journey starts here, and my heart is already a little ahead of me.',
      msg: 'Every kilometer I put between me and home is one less kilometer between me and you.',
      weather: '☀️ Last Sardinian sun', emo: 30, pos: 6, status: 'DEPARTING',
      pass: { f: 'VLP', fc: 'Villaputzu', t: 'SIS', tc: 'My sister’s place', flight: 'BUS 22', gate: 'Stop 1', seat: 'Window' }
    },
    {
      when: 'The evening before', title: 'Night at my sister’s', place: 'My sister’s place', icon: '🛋️',
      note: 'Phone charging, power bank charging, me almost charging. I’ll try to go to bed early and pretend I’m not too excited. Spoiler: it doesn’t work.',
      msg: 'Tonight I’m not counting sheep: I’m counting the hours until you.',
      weather: '🌙 Calm night', emo: 45, pos: 12, status: 'CHARGING',
      pass: { f: 'SIS', fc: 'My sister’s place', t: 'CAG', tc: 'Cagliari', flight: 'SISTER EXPRESS', gate: 'Sofa', seat: 'Bed 1' }
    },
    {
      when: 'December 22 · 05:00', title: 'Wake-up call and dash to Cagliari', place: 'On the way to Cagliari airport (CAG)', icon: '🚗',
      note: 'The alarm rings while the island is still asleep. My sister drives towards Cagliari in the dark, between yawns, a coffee and empty roads.',
      msg: 'At 5 a.m. I was already up: love is the only alarm I have never snoozed.',
      weather: '🌌 Dark and silent', emo: 55, pos: 22, status: 'WAKE UP!',
      pass: { f: 'SIS', fc: 'My sister’s place', t: 'CAG', tc: 'Cagliari', flight: 'SISTER EXPRESS', gate: 'Car, row 1', seat: 'Front' }
    },
    {
      when: 'December 22 · 06:00', title: 'Take-off from Cagliari', place: 'Cagliari (CAG) → north', icon: '🛫',
      note: 'The runway lights, the roar of the engines, then Sardinia getting tiny beneath me. Heading north.',
      msg: 'I wave goodbye to the island from the window. Bona andada! Next time I see it, you’ll be next to me.',
      weather: '🌅 Dawn over the sea', emo: 65, pos: 30, status: 'IN FLIGHT',
      pass: { f: 'CAG', fc: 'Cagliari', t: 'MIL', tc: 'Milan', flight: 'CH 2212', gate: 'XMAS 22', seat: '14A' }
    },
    {
      when: 'December 22 · 07:30', title: 'Arrival in Milan', place: 'Milan, layover', icon: '☕',
      note: 'Landed in Milan: coffee, a brioche, legs to stretch and a layover of over four hours to fill. I watch the departure board and think of you.',
      msg: 'Four hours of waiting are nothing, if your hug is waiting at the end.',
      weather: '☁️ Po Valley mist', emo: 70, pos: 55, status: 'LAYOVER',
      pass: { f: 'MIL', fc: 'Milan', t: 'POZ', tc: 'Poznań', flight: 'CH 1222', gate: 'XMAS 22', seat: '12F' }
    },
    {
      when: 'December 22 · 11:55', title: 'Take-off from Milan to Poznań', place: 'Milan → Poznań (POZ)', icon: '🛫',
      note: 'Second leg, the good one: north-east, towards the snow (maybe), towards you. Every minute the board says a little less.',
      msg: 'I’m in the air and there’s only one route: straight to you, kochanie.',
      weather: '🌥️ The Alps under the wings', emo: 85, pos: 68, status: 'IN FLIGHT',
      pass: { f: 'MIL', fc: 'Milan', t: 'POZ', tc: 'Poznań', flight: 'CH 1222', gate: 'XMAS 22', seat: '12F' }
    },
    {
      when: 'December 22 · 13:40', title: 'Landing in Poznań', place: 'Poznań (POZ), Poland', icon: '🛬',
      note: 'Cold Polish air, a smile I can’t hide and only the last stretch ahead. Cześć, Polsko!',
      msg: 'Dzień dobry, Polsko! Cold outside, a burning heart inside.',
      weather: '❄️ Polish cold', emo: 95, pos: 85, status: 'LANDED',
      pass: { f: 'MIL', fc: 'Milan', t: 'POZ', tc: 'Poznań', flight: 'CH 1222', gate: 'XMAS 22', seat: '12F' }
    },
    {
      when: 'December 22 · Afternoon', title: 'The last stretch to Pobiedziska', place: 'Pobiedziska, Polonia', icon: '🏡',
      note: 'The last kilometers, the longest of the whole trip (almost like the ones to the 5-minutes lake). And then we’re finally here: together, for the holidays.',
      msg: 'Mission accomplished: I’m here. Now we hug and we don’t leave again.',
      weather: '⛄ Snow in the heart', emo: 100, pos: 100, status: 'ARRIVED ❤',
      pass: { f: 'POZ', fc: 'Poznań', t: 'POB', tc: 'Pobiedziska', flight: 'LAST STRETCH', gate: 'Your place', seat: 'Next to you' }
    }
  ];

  const LAST = STOPS.length - 1;
  const TRACK = [
    { c: 'VLP', n: 'Villaputzu', p: 0 }, { c: 'CAG', n: 'Cagliari', p: 22 },
    { c: 'MIL', n: 'Milan', p: 55 }, { c: 'POZ', n: 'Poznań', p: 85 },
    { c: 'POB', n: 'Pobiedziska', p: 100 }
  ];
  const EXTRA = [
    ['🤗', 'Extra cargo', 'hugs saved up for days'],
    ['💋', 'Delay allowed', 'only for kisses'],
    ['🧴', 'Liquids over 100 ml', 'only tears of joy allowed'],
    ['🛂', 'Document check', 'heart valid, no expiry date'],
    ['🚫', 'Prohibited items', 'distance (confiscated at boarding)'],
    ['🧦', 'On-board supplies', 'warm socks for a certain someone’s feet']
  ];

  function barcodeHTML() {
    let s = 22122026, h = '';
    for (let i = 0; i < 46; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      h += `<i style="width:${1 + ((s >> 8) % 3)}px;margin-right:${1 + ((s >> 12) % 2)}px"></i>`;
    }
    return h;
  }

  function qrHTML() {
    let s = 4121, h = '';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const finder = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
        let on;
        if (finder) on = !((r === 1 && c === 1) || (r === 1 && c === 7) || (r === 7 && c === 1));
        else { s = (s * 1103515245 + 12345) & 0x7fffffff; on = (s >> 10) % 2 === 0; }
        h += `<b class="${on ? 'on' : ''}"></b>`;
      }
    }
    return h;
  }

  function mount(container) {
    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const timers = new Set();
    const later = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
      return id;
    };

    let idx = 0;
    let soundOn = false;
    let ctx = null;
    let simulating = false;
    let simTimer = null;
    let arrived = false;
    let extraOpen = false;

    const root = document.createElement('div');
    root.className = 'd22-game';
    container.innerHTML = '';
    container.appendChild(root);

    const trackLabels = TRACK.map(t => `<span class="d22-tn" data-p="${t.p}" style="left:${t.p}%" title="${t.n}">${t.c}</span>`).join('');
    const trackDots = TRACK.map(t => `<span class="d22-td" data-p="${t.p}" style="left:${t.p}%"></span>`).join('');
    const tl = STOPS.map((s, i) => `
      <li><button type="button" class="d22-stop" data-stop="${i}">
        <span class="d22-dot" aria-hidden="true">${s.icon}</span>
        <span class="d22-stext"><small>${s.when}</small><b>${s.title}</b></span>
      </button></li>`).join('');
    const extra = EXTRA.map(e => `<li><span>${e[0]}</span><div><b>${e[1]}</b> ${e[2]}</div></li>`).join('');

    root.innerHTML = `
      <div class="d22-top">
        <span class="d22-edition">Christmas Edition · Dec 22, 2026</span>
        <button type="button" class="d22-sound" data-act="sound" aria-pressed="false">🔕 Sound</button>
      </div>

      <div class="d22-pass">
        <div class="d22-stamp" aria-hidden="true">ARRIVED</div>
        <div class="d22-main">
          <div class="d22-phead"><b>BOARDING PASS</b><span>Villaputzu ✈ Pobiedziska</span></div>
          <div class="d22-route">
            <div class="d22-end"><strong data-f="f">VLP</strong><small data-f="fc">Villaputzu</small></div>
            <div class="d22-mid" aria-hidden="true"><span></span>✈<span></span></div>
            <div class="d22-end right"><strong data-f="t">SIS</strong><small data-f="tc">My sister’s place</small></div>
          </div>
          <div class="d22-fields">
            <div><small>PASSENGER</small><b>ALBERTO “BEJBISEK”</b></div>
            <div><small>FLIGHT</small><b data-f="flight">BUS 22</b></div>
            <div><small>GATE</small><b data-f="gate">Fermata 1</b></div>
            <div><small>SEAT</small><b data-f="seat">Finestrino</b></div>
            <div><small>BAGGAGE</small><b>1 HEART + 1 BACKPACK</b></div>
            <div><small>STATUS</small><b class="d22-badge" data-f="status">IN PARTENZA</b></div>
          </div>
        </div>
        <div class="d22-perf" aria-hidden="true"></div>
        <div class="d22-stub" aria-hidden="true">
          <div class="d22-barcode">${barcodeHTML()}</div>
          <div class="d22-qr">${qrHTML()}</div>
          <small>Bona andada ✈ Szczęśliwej podróży</small>
        </div>
      </div>

      <div class="d22-track" aria-hidden="true">
        <div class="d22-line"><div class="d22-fill"></div>${trackDots}<span class="d22-plane">✈️</span></div>
        <div class="d22-names">${trackLabels}</div>
      </div>

      <div class="d22-actions">
        <button type="button" class="d22-btn" data-act="sim">✈ Simulate the trip to Pobiedziska</button>
        <button type="button" class="d22-btn ghost" data-act="extra" aria-expanded="false" aria-controls="d22extra">🧳 Special baggage</button>
      </div>
      <ul class="d22-extra" id="d22extra" hidden>${extra}</ul>

      <div class="d22-detail" aria-live="polite">
        <div class="d22-dtop"><span class="d22-count"></span><span class="d22-when"></span></div>
        <h3 class="d22-dtitle"></h3>
        <div class="d22-place"></div>
        <p class="d22-note"></p>
        <blockquote class="d22-msg"></blockquote>
        <div class="d22-meta">
          <span class="d22-weather"></span>
          <span class="d22-emo"><small>Excitement</small><i><u></u></i></span>
        </div>
      </div>

      <div class="d22-nav">
        <button type="button" class="d22-btn ghost" data-act="prev">‹ Previous stop</button>
        <button type="button" class="d22-btn" data-act="next">Next stop ›</button>
      </div>

      <div class="d22-arrival" hidden>
        <div class="d22-confetti" aria-hidden="true"></div>
        <div class="d22-bigico">🎄🏡❤️</div>
        <h3>Welcome to Pobiedziska!</h3>
        <p>Dear passenger, we have arrived. Outside temperature: Polish frost. Inside temperature: hug. The crew (that is, me) thanks you for waiting.</p>
        <p class="d22-kocham">Kocham cię, kochanie. See you in a moment. 💛</p>
      </div>

      <ol class="d22-timeline">${tl}</ol>`;

    const $ = s => root.querySelector(s);
    const $$ = s => root.querySelectorAll(s);
    const fieldEls = {};
    $$('[data-f]').forEach(e => { fieldEls[e.getAttribute('data-f')] = e; });
    const plane = $('.d22-plane');
    const fill = $('.d22-fill');
    const stopBtns = Array.from($$('.d22-stop'));
    const prevBtn = $('[data-act="prev"]');
    const nextBtn = $('[data-act="next"]');
    const simBtn = $('[data-act="sim"]');
    const soundBtn = $('[data-act="sound"]');
    const arrivalEl = $('.d22-arrival');
    const passEl = $('.d22-pass');

    /* ---------- audio ---------- */
    function tone(freq, delay, dur) {
      if (!soundOn) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = ctx || new AC();
        if (ctx.state === 'suspended') ctx.resume();
        const t0 = ctx.currentTime + delay;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t0);
        o.stop(t0 + dur + 0.05);
      } catch (e) { /* audio non disponibile: ignora */ }
    }
    const chime = () => tone(520 + idx * 40, 0, 0.35);
    const fanfare = () => { tone(660, 0, 0.4); tone(830, 0.16, 0.4); tone(990, 0.32, 0.6); };

    /* ---------- aggiornamento ---------- */
    function update() {
      const s = STOPS[idx];
      fieldEls.f.textContent = s.pass.f;
      fieldEls.fc.textContent = s.pass.fc;
      fieldEls.t.textContent = s.pass.t;
      fieldEls.tc.textContent = s.pass.tc;
      fieldEls.flight.textContent = s.pass.flight;
      fieldEls.gate.textContent = s.pass.gate;
      fieldEls.seat.textContent = s.pass.seat;
      fieldEls.status.textContent = s.status;
      fieldEls.status.classList.toggle('done', idx === LAST);

      plane.style.left = s.pos + '%';
      fill.style.width = s.pos + '%';
      $$('.d22-td').forEach(d => d.classList.toggle('on', +d.getAttribute('data-p') <= s.pos));
      $$('.d22-tn').forEach(d => d.classList.toggle('on', +d.getAttribute('data-p') <= s.pos));

      stopBtns.forEach((b, i) => {
        b.classList.toggle('past', i < idx);
        b.classList.toggle('active', i === idx);
        if (i === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });

      $('.d22-count').textContent = `Stop ${idx + 1} of ${STOPS.length}`;
      $('.d22-when').textContent = s.when;
      $('.d22-dtitle').textContent = s.icon + ' ' + s.title;
      $('.d22-place').textContent = '📍 ' + s.place;
      $('.d22-note').textContent = s.note;
      $('.d22-msg').textContent = '“' + s.msg + '”';
      $('.d22-weather').textContent = s.weather;
      $('.d22-emo u').style.width = s.emo + '%';

      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx === LAST;
      passEl.classList.toggle('arrived', idx === LAST);
    }

    function hideArrival() {
      arrived = false;
      arrivalEl.hidden = true;
      $('.d22-confetti').innerHTML = '';
    }

    function celebrate() {
      if (arrived) return;
      arrived = true;
      arrivalEl.hidden = false;
      const box = $('.d22-confetti');
      const cols = ['#d62839', '#f6d98e', '#9fd096', '#f2b0bd', '#fff9f2'];
      let h = '';
      if (!reduce) {
        for (let i = 0; i < 28; i++) {
          h += `<i style="left:${Math.round(Math.random() * 100)}%;background:${cols[i % cols.length]};animation-delay:${(Math.random() * 0.9).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 1.4).toFixed(2)}s"></i>`;
        }
      }
      box.innerHTML = h;
      fanfare();
      later(() => {
        if (arrivalEl.scrollIntoView) arrivalEl.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      }, 80);
    }

    function go(i) {
      i = Math.max(0, Math.min(LAST, i));
      const changed = i !== idx;
      idx = i;
      update();
      if (idx < LAST) { if (arrived) hideArrival(); if (changed) chime(); }
      else celebrate();
    }

    /* ---------- simulazione ---------- */
    function stopSim() {
      simulating = false;
      if (simTimer) { clearTimeout(simTimer); timers.delete(simTimer); simTimer = null; }
      simBtn.textContent = '✈ Simulate the trip to Pobiedziska';
    }

    function simStep() {
      simTimer = null;
      if (!simulating) return;
      if (idx < LAST) go(idx + 1);
      if (idx >= LAST) { stopSim(); return; }
      simTimer = later(simStep, 2400);
    }

    function startSim() {
      if (idx >= LAST) { hideArrival(); idx = 0; update(); }
      simulating = true;
      simBtn.textContent = '⏸ Stop the simulation';
      simTimer = later(simStep, 1400);
    }

    /* ---------- eventi ---------- */
    function onClick(e) {
      const sb = e.target.closest('[data-stop]');
      if (sb && root.contains(sb)) {
        stopSim();
        go(+sb.getAttribute('data-stop'));
        return;
      }
      const ab = e.target.closest('[data-act]');
      if (!ab || !root.contains(ab)) return;
      const a = ab.getAttribute('data-act');
      if (a === 'prev') { stopSim(); go(idx - 1); }
      else if (a === 'next') { stopSim(); go(idx + 1); }
      else if (a === 'sim') { if (simulating) stopSim(); else startSim(); }
      else if (a === 'extra') {
        extraOpen = !extraOpen;
        $('.d22-extra').hidden = !extraOpen;
        ab.setAttribute('aria-expanded', String(extraOpen));
        ab.textContent = extraOpen ? '🧳 Close the baggage' : '🧳 Special baggage';
      } else if (a === 'sound') {
        soundOn = !soundOn;
        ab.setAttribute('aria-pressed', String(soundOn));
        ab.textContent = soundOn ? '🔔 Sound' : '🔕 Sound';
        if (soundOn) tone(740, 0, 0.3);
      }
    }

    root.addEventListener('click', onClick);
    update();

    return {
      destroy() {
        stopSim();
        timers.forEach(id => clearTimeout(id));
        timers.clear();
        root.removeEventListener('click', onClick);
        if (ctx && typeof ctx.close === 'function') { try { ctx.close(); } catch (e) { /* ignora */ } }
        ctx = null;
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  window.Day22Activity = { mount };
  window.Day22Game = window.Day22Activity;
  window.Day22Extra = window.Day22Activity;
})();
