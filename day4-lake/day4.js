(() => {
  'use strict';

  /* ============================================================
     1. CONFIGURAZIONE FILE MULTIMEDIALI E TESTI GIORNO 4
     ============================================================ */
  const MEDIA_CFG = {
    videoSrc: 'day4-lake/video.mp4',
    songSrc: 'day4-lake/song-day4.mp3',
    songTitle: 'W głowie'
  };

  const TEXT_CFG = {
    reason: "I love you because, by your side, I can never be sad; you always manage to bring a smile or a laugh to my face.",
    letter: `<p>Just yesterday, you mentioned one of the most significant places in our relationship: the famous "5-minute lake." It almost feels intentional—though, as you know, this calendar was planned long ago—as if our minds are telepathic.</p>
<p>How could I ever forget that special day? It was our final day, and in just a few hours, I would have to return to my lonely, dreary home. It turned out to be the best decision we could have made: a walk that was supposed to take "only" 5 minutes led us to a place I will never forget. It was no ordinary walk—and it certainly lasted much longer than 5 minutes!</p>
<p>I am certain that lake will remain in our hearts forever, etched into our minds. I can’t wait for the 22nd, when we’ll return to that fantastic spot to admire the beauty and tranquility of nature (hopefully without freezing to death in the process!).
<p>
<p>The "5-minute lake" will endure forever; it will always be our sanctuary, our "happy place." If I were to build a home in Pobi using my scholarship, that is undoubtedly where I would build it.<p>
<p>I love you so much, my darling, and I thank you endlessly for turning a simple walk into an eternity.<p>
<p>Od twojej małej miłości💚<p>`,
    phrase: {
      pl: "pięciominutowe jezioro",
      it: "lago da cinque minuti",
      sd: "unu lagu a chimbe minutos",
      note: ""
    }
  };

  /* ============================================================
     2. CONFIGURAZIONE & CONTENUTI GIOCO (5-MINUTES-LAKE)
     ============================================================ */
  const CFG = {
    areaHa: 17,
    tolHa: 1.5,
    dedication: 'The last day before we had to leave, we walked there together. It was supposed to be five minutes from your house. It was not. It felt endless, and I would gladly walk it again, as long as it is with you.',
    finalMessage: [
      'Bravissima principessa, I am proud of you.',
      'Thank you for every wrong answer I got to roast and every right one that made me smile. See you very soon, kochana.'
    ]
  };

  const ROAST = [
    'Wow. A blindfolded goose would have aimed better.',
    'That was so wrong the lake just filed a restraining order.',
    'Your sense of direction is a crime and Pobiedziska is the victim.',
    'I have seen smarter decisions from a duck chasing bread into a lawnmower.',
    'Magnificent. You turned being wrong into an art form. A bad one. Like finger painting.',
    'My toaster has better geography, and it is not even plugged in.',
    'That guess had the confidence of a king and the accuracy of a drunk pigeon.',
    'Brain cell count: one. And it is on a coffee break.',
    'If wrong answers were lakes, you would have just discovered the Atlantic.',
    'Even a lost tourist with a dead phone is doing better than you right now.',
    'I would call that a guess, but guesses at least have hope.',
    'This is embarrassing. For you, for me, for the fish.',
    'Oh, sweet little principessa… no. Just no. Sit down and think about what you did.',
    'The lake saw that answer and quietly drained itself out of shame.'
  ];

  const PRAISE = [
    'Perfect, my brilliant principessa! 🌷',
    'Look at you being a genius, kochana.',
    'Correct! You are way too smart to be this cute.',
    'Yes! The lake is blushing.',
    'Flawless. I would kiss you if I were a lake.',
    'Ding ding! Adorable AND clever, such an unfair combo.',
    'Bingo, cutie. The fish are applauding.',
    'That’s my girl. Gold star, pink ribbon. ✨',
    'Right again! Breath-taking, as always.',
    'Yes yes yes! Even the swans are jealous.'
  ];

  const LAKES = {
    debiniec:     { name: 'Dębiniec',     vs: null,      shape: { vb: '0 0 100 100', path: 'M22 40C20 22 42 14 58 20C74 24 84 38 80 54C76 70 58 82 42 78C26 74 24 58 22 40Z' } },
    dobre:        { name: 'Dobre',        vs: 'smaller', shape: { vb: '0 0 100 100', path: 'M8 52C10 40 30 36 48 40C66 44 86 38 94 46C98 56 80 64 60 62C42 60 24 68 12 62C8 60 8 56 8 52Z' } },
    biezdruchowo: { name: 'Biezdruchowo', vs: 'bigger',  shape: { vb: '0 0 100 100', path: 'M16 14C26 10 34 20 38 34C42 48 54 56 66 64C76 70 88 74 86 84C82 92 66 88 56 80C42 70 30 58 22 44C14 32 10 18 16 14Z' } },
    drazynek:     { name: 'Drążynek',     vs: 'smaller', shape: { vb: '0 0 100 100', path: 'M34 34C40 26 56 26 64 34C72 42 70 58 60 64C52 68 44 62 40 66C32 66 28 50 34 34Z' } }
  };

  const GEO_SHAPES = {
    biezdruchowo: {
      type: 'Polygon',
      coordinates: [
        [
          [17.2774617, 52.4857022], [17.2780561, 52.4856815], [17.278472, 52.4853092], [17.2796619, 52.4845406],
          [17.2801277, 52.4831729], [17.2805907, 52.4828311], [17.280783, 52.4827611], [17.2813867, 52.4828385],
          [17.2819539, 52.4829441], [17.2821981, 52.483069], [17.2824346, 52.4834072], [17.2827714, 52.4839129],
          [17.2827962, 52.4840757], [17.2826886, 52.4844877], [17.2825263, 52.4846033], [17.2824791, 52.4847298],
          [17.2824499, 52.484808], [17.2824243, 52.4848274], [17.2824752, 52.4849934], [17.2825136, 52.4851046],
          [17.2825937, 52.4852376], [17.282599, 52.4852599], [17.2826897, 52.4854468], [17.2827165, 52.4855384],
          [17.2828573, 52.4861614], [17.2825658, 52.4868059], [17.2827375, 52.4877529], [17.2825551, 52.488351],
          [17.2822217, 52.4888317], [17.2813765, 52.4890345], [17.2809415, 52.4894446], [17.2803977, 52.4896102],
          [17.2798655, 52.4896976], [17.2793019, 52.4897764], [17.2785325, 52.4897699], [17.2777996, 52.4897201],
          [17.2768735, 52.4896119], [17.2760855, 52.4894281], [17.2754973, 52.4894361], [17.2742152, 52.4893949],
          [17.2736872, 52.4895813], [17.2731427, 52.4899239], [17.2724916, 52.4902127], [17.2720034, 52.4902819],
          [17.2713936, 52.4902373], [17.271235, 52.4900636], [17.2711601, 52.4899255], [17.270991, 52.4900026],
          [17.27082, 52.4900164], [17.2705441, 52.4901452], [17.270302, 52.4901295], [17.2698862, 52.4899645],
          [17.2694076, 52.4897693], [17.2686532, 52.4899855], [17.2684345, 52.4901486], [17.2677062, 52.4900718],
          [17.2674658, 52.4900061], [17.2674079, 52.489935], [17.267822, 52.4896497], [17.2692817, 52.4893524],
          [17.2702354, 52.4894019], [17.2706744, 52.4893297], [17.2706144, 52.4889052], [17.2709651, 52.4882655],
          [17.2707452, 52.4879898], [17.2706417, 52.4876612], [17.2708738, 52.4875915], [17.271807, 52.4871719],
          [17.2728147, 52.486987], [17.2737012, 52.4865225], [17.2752026, 52.4861124], [17.2757218, 52.4860867],
          [17.2763849, 52.4861948], [17.2769706, 52.4858218], [17.2774617, 52.4857022]
        ],
        [
          [17.2793917, 52.4882564], [17.2795411, 52.4886204], [17.2798961, 52.4887455], [17.2801949, 52.4888365],
          [17.2803631, 52.4888138], [17.2803817, 52.4887114], [17.280251, 52.4885976], [17.2801389, 52.4883701],
          [17.2800455, 52.4882336], [17.2800081, 52.488063], [17.2800642, 52.4877673], [17.2800642, 52.487608],
          [17.2799147, 52.4874488], [17.2796159, 52.4874829], [17.2793357, 52.4876194], [17.2793357, 52.48779],
          [17.2794477, 52.4880971], [17.2793917, 52.4882564]
        ]
      ]
    },
    dobre: {
      type: 'Polygon',
      coordinates: [
        [
          [17.2913606, 52.4680291], [17.2912903, 52.4678217], [17.2915998, 52.4677195], [17.2925175, 52.4677167],
          [17.2929616, 52.4677774], [17.2934627, 52.4680535], [17.2941183, 52.4684797], [17.2952464, 52.469273],
          [17.2956164, 52.4697709], [17.295848, 52.4701335], [17.295813, 52.4704972], [17.2957382, 52.470653],
          [17.2957039, 52.4707245], [17.2955975, 52.4710069], [17.2955904, 52.4710259], [17.2953614, 52.4712817],
          [17.2944853, 52.4719948], [17.2936103, 52.4725722], [17.2935954, 52.4725744], [17.293194, 52.4726321],
          [17.2926088, 52.4726177], [17.2923188, 52.4725921], [17.2918912, 52.4724983], [17.2916137, 52.4723804],
          [17.2913809, 52.4721895], [17.291338, 52.4713082], [17.2913402, 52.4712948], [17.291554, 52.47072],
          [17.2913997, 52.4700859], [17.2913336, 52.4694458], [17.2913707, 52.4689692], [17.2915546, 52.4688624],
          [17.2916568, 52.4686804], [17.2915316, 52.4683173], [17.2913606, 52.4680291]
        ]
      ]
    },
    debiniec: {
      type: 'Polygon',
      coordinates: [
        [
          [17.2239162, 52.4690297], [17.2235023, 52.4690703], [17.2232326, 52.4692904], [17.2228639, 52.4697253],
          [17.2223669, 52.4699189], [17.2219572, 52.4699219], [17.2215771, 52.4698136], [17.2211585, 52.4695723],
          [17.2210381, 52.4693727], [17.2209995, 52.4691641], [17.2209239, 52.4688886], [17.2202891, 52.468711],
          [17.2198354, 52.4682251], [17.219568, 52.4676515], [17.2195126, 52.4674097], [17.2196939, 52.4671767],
          [17.2205762, 52.4667952], [17.221192, 52.4667523], [17.221735, 52.466639], [17.2225665, 52.4660924],
          [17.2235691, 52.46599], [17.2254262, 52.4663697], [17.2263603, 52.4666711], [17.2266289, 52.4668521],
          [17.2268183, 52.4670588], [17.2267979, 52.4673718], [17.2267492, 52.4674951], [17.2266987, 52.4676226],
          [17.2266706, 52.4676938], [17.2265054, 52.4678151], [17.2263164, 52.4679539], [17.2258269, 52.4682473],
          [17.2253172, 52.4688175], [17.2246117, 52.4690179], [17.2239162, 52.4690297]
        ]
      ]
    }
  };

  /* ============================================================
     3. HELPERS
     ============================================================ */
  const h = (t, a = {}, ...c) => {
    const e = document.createElement(t);
    for (const k in a) {
      if (k === 'class') e.className = a[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]);
      else e.setAttribute(k, a[k]);
    }
    c.flat().forEach(x => {
      if (x == null || x === false) return;
      e.append(x.nodeType ? x : document.createTextNode(String(x)));
    });
    return e;
  };

  const shuffle = a => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const lastPick = {};
  const pick = (arr, key) => {
    let i;
    do {
      i = (Math.random() * arr.length) | 0;
    } while (arr.length > 1 && i === lastPick[key]);
    lastPick[key] = i;
    return arr[i];
  };

  const norm = s =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ł/g, 'l')
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const lev = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };

  function geoToPath(g) {
    const polys = [];
    const walk = o => {
      if (!o) return;
      if (o.type === 'FeatureCollection') o.features.forEach(walk);
      else if (o.type === 'Feature') walk(o.geometry);
      else if (o.type === 'Polygon') polys.push(o.coordinates);
      else if (o.type === 'MultiPolygon') o.coordinates.forEach(p => polys.push(p));
    };
    walk(g);
    const pts = polys.flat(2);
    if (!pts.length) return null;
    const k = Math.cos((pts.reduce((a, p) => a + p[1], 0) / pts.length) * (Math.PI / 180));
    const X = p => p[0] * k,
      Y = p => -p[1];
    const xs = pts.map(X),
      ys = pts.map(Y);
    const x0 = Math.min(...xs),
      y0 = Math.min(...ys),
      w = Math.max(...xs) - x0,
      hh = Math.max(...ys) - y0;
    const s = 84 / Math.max(w, hh),
      ox = (100 - w * s) / 2,
      oy = (100 - hh * s) / 2;
    const f = n => n.toFixed(2);
    const path = polys
      .map(poly =>
        poly
          .map(r => r.map((p, i) => (i ? 'L' : 'M') + f((X(p) - x0) * s + ox) + ' ' + f((Y(p) - y0) * s + oy)).join('') + 'Z')
          .join('')
      )
      .join('');
    return { vb: '0 0 100 100', path };
  }

  function setShapes(map) {
    for (const id in map) {
      const v = map[id];
      if (!LAKES[id] || !v) continue;
      const s =
        typeof v === 'string'
          ? { vb: '0 0 100 100', path: v }
          : v.path
          ? { vb: v.viewBox || '0 0 100 100', path: v.path }
          : geoToPath(v);
      if (s) LAKES[id].shape = s;
    }
  }

  const svgOf = id => {
    const s = LAKES[id].shape;
    return '<svg viewBox="' + s.vb + '" role="img" aria-label="Lake silhouette"><path fill-rule="evenodd" d="' + s.path + '"/></svg>';
  };

  /* ============================================================
     4. MOTORE DEL GIOCO
     ============================================================ */
  function mount(root, opts = {}) {
    if (opts.shapes) setShapes(opts.shapes);
    const el = h('div', { class: 'fml' });
    root.replaceChildren(el);
    const S = { i: 0, tries: 0, wrong: 0 };
    let R, cnt, fb, nextBox;

    const ROUNDS = [
      { t: 'Which one is our lake?', p: 'Four silhouettes, all scaled to fit. Spot the 5-minutes-lake by its shape alone.', run: rShape },
      { t: 'How big is it?', p: 'Guess the water surface of the 5-minutes-lake in hectares. Six tries, and I will tell you higher or lower.', run: rSize },
      { t: 'What is its real name?', p: 'Everyone in Pobiedziska knows it by another name. Type it. Polish letters are optional, I am merciful.', run: rName },
      { t: 'Match the lakes', p: 'Tap a lake, then tap the clue that belongs to it. Every wrong pair counts as a try.', run: rMatch },
      { t: 'The green secret', p: 'A very protected, very rare plant lives in the reeds of our lake.', run: rTrivia },
      { t: 'The last walk', p: 'One final question. No tricks, only memories.', run: rFinale }
    ];

    const stat = () => {
      cnt.textContent = 'Tries ' + R.tries + ' · Total ' + S.tries;
    };
    const say = (kind, main, hint) => {
      fb.className = 'fml-fb ' + kind;
      fb.hidden = false;
      fb.replaceChildren();
      if (main) fb.append(h('b', {}, main));
      if (hint) fb.append(hint);
    };

    function go(i) {
      S.i = i;
      R = { tries: 0, wrong: 0 };
      const rd = ROUNDS[i];
      cnt = h('span');
      el.replaceChildren(
        h(
          'div',
          { class: 'fml-top' },
          h('span', { class: 'fml-serif' }, '5-minutes-lake · ' + (i + 1) + '/' + ROUNDS.length),
          h(
            'div',
            { class: 'fml-dots' },
            ROUNDS.map((_, k) => h('i', { class: k < i ? 'dn' : k === i ? 'on' : '' }))
          ),
          cnt
        )
      );
      const body = h('div');
      fb = h('div', { class: 'fml-fb', 'aria-live': 'polite', hidden: '' });
      nextBox = h('div', { class: 'fml-next' });
      el.append(h('section', { class: 'fml-card' }, h('h2', {}, rd.t), h('p', {}, rd.p), body, fb, nextBox));
      stat();
      const c = {
        body,
        get tries() {
          return R.tries;
        },
        tick(ok) {
          R.tries++;
          S.tries++;
          if (!ok) {
            R.wrong++;
            S.wrong++;
          }
          stat();
        },
        bad(hint) {
          say('bad', pick(ROAST, 'r'), hint);
        },
        good(extra) {
          say('good', pick(PRAISE, 'p'), extra);
        },
        info(msg) {
          say('hint', '', msg);
        },
        lose(msg) {
          say('bad', 'Out of tries. Tragic.', msg);
          c.finish();
        },
        finish() {
          nextBox.replaceChildren(
            h(
              'button',
              { class: 'fml-btn', onclick: () => (i < ROUNDS.length - 1 ? go(i + 1) : result()) },
              i < ROUNDS.length - 1 ? 'Next round' : 'See my result'
            )
          );
          nextBox.firstChild.focus();
        }
      };
      rd.run(c);
    }

    function inputRow(c, placeholder, onSubmit, mode) {
      const input = h('input', {
        class: 'fml-in',
        type: 'text',
        inputmode: mode || 'text',
        placeholder,
        autocomplete: 'off',
        autocapitalize: 'none',
        'aria-label': placeholder
      });
      const btn = h('button', { class: 'fml-btn', onclick: () => onSubmit(input.value) }, 'Guess');
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') onSubmit(input.value);
      });
      const lock = () => {
        input.disabled = true;
        btn.disabled = true;
      };
      return { row: h('div', { class: 'fml-row' }, input, btn), input, lock };
    }

    function rShape(c) {
      const grid = h('div', { class: 'fml-grid' });
      shuffle(Object.keys(LAKES)).forEach(id => {
        const b = h('button', { class: 'fml-tile' });
        b.innerHTML = svgOf(id);
        b.onclick = () => {
          if (id === 'debiniec') {
            b.classList.add('ok');
            grid.querySelectorAll('button').forEach(x => (x.disabled = true));
            c.tick(true);
            c.good('That curve is unmistakable.');
            c.finish();
          } else {
            b.disabled = true;
            b.classList.add('no');
            c.tick(false);
            c.bad('Hint: the lake you picked is ' + LAKES[id].vs + ' than ours.');
          }
        };
        grid.append(b);
      });
      c.body.append(grid);
    }

    function rSize(c) {
      const T = CFG.areaHa;
      const { row, lock } = inputRow(
        c,
        'hectares, e.g. 12.5',
        v => {
          const g = parseFloat(String(v).replace(',', '.'));
          if (!(g > 0)) return c.info('Type a number of hectares first.');
          if (Math.abs(g - T) <= CFG.tolHa) {
            c.tick(true);
            c.good('It is about ' + T + ' ha. You nailed it.');
            lock();
            return c.finish();
          }
          c.tick(false);
          const r = Math.abs(g - T) / T;
          const temp = r < 0.25 ? '🔥 Burning hot' : r < 0.6 ? '♨️ Warm' : r < 1.5 ? '❄️ Cold' : '🧊 Arctic';
          let hint = (g < T ? '▲ Higher: our lake is bigger than that. ' : '▼ Lower: our lake is smaller than that. ') + temp + '.';
          if (c.tries >= 3) hint += ' It sits between ' + Math.round(T * 0.6) + ' and ' + Math.round(T * 1.5) + ' ha.';
          if (c.tries >= 6) {
            lock();
            return c.lose('It was about ' + T + ' ha.');
          }
          c.bad(hint);
        },
        'decimal'
      );
      c.body.append(row);
    }

    function rName(c) {
      const name = 'Dębiniec',
        all = ['Baba', 'Biezdruchowo', 'Dobre', 'Dębiniec', 'Drążynek', 'Lednica'];
      const pat = h('div', { class: 'fml-pat', 'aria-live': 'polite' }, [...name].map(() => '_').join(' '));
      const chips = h('div', { class: 'fml-chips' });
      let chipsOn = false,
        done = false;
      const check = (v, chip) => {
        if (done) return;
        const g = norm(v)
          .replace(/\b(jezioro|lake|lago)\b/g, '')
          .trim();
        if (!g) return c.info('Type a name first.');
        if (lev(g, norm(name)) <= 1) {
          done = true;
          c.tick(true);
          pat.textContent = [...name].join(' ');
          c.good('Dębiniec. Say it with the right Polish accent and the lake sighs happily.');
          lock();
          chips.querySelectorAll('button').forEach(x => (x.disabled = true));
          return c.finish();
        }
        c.tick(false);
        if (chip) chip.disabled = true;
        pat.textContent = [...name].map((ch, i) => (i < c.tries ? ch : '_')).join(' ');
        if (c.tries >= 6) {
          done = true;
          lock();
          chips.querySelectorAll('button').forEach(x => (x.disabled = true));
          return c.lose('It is Jezioro Dębiniec.');
        }
        c.bad('Hint: I revealed one more letter.' + (c.tries >= 2 ? ' Still lost? Tap a name below.' : ''));
        if (c.tries >= 2 && !chipsOn) {
          chipsOn = true;
          shuffle(all).forEach(n => {
            const b = h('button', {}, n);
            b.onclick = () => check(n, b);
            chips.append(b);
          });
        }
      };
      const { row, lock } = inputRow(c, 'type the name…', v => check(v));
      c.body.append(row, pat, chips);
    }

    function rMatch(c) {
      const pairs = [
        ['dobre', 'Deepest lake of the Promno park, loved by carp anglers', 'Hint: this one is all about fishing and depth.'],
        ['biezdruchowo', 'Guarded bathing area with sports facilities', 'Hint: lifeguards! Nobody guards a wild lake.'],
        ['drazynek', 'Tiny reserve whose little lake is slowly overgrowing', 'Hint: the smallest of the four, drowning in plants.'],
        ['debiniec', 'Our lake: largest in the park, a nature reserve since 1959', 'Hint: you already know this one. Shame on you.']
      ];
      let selL = null,
        selR = null,
        left = pairs.length;
      const cols = h('div', { class: 'fml-cols' });
      const L = h('div', { class: 'fml-opts' }),
        Rr = h('div', { class: 'fml-opts' });
      const mk = (txt, key, side) => {
        const b = h('button', { class: 'fml-m' }, txt);
        b.dataset.k = key;
        b.onclick = () => {
          const cur = side === 'l' ? selL : selR;
          if (cur) cur.classList.remove('sel');
          if (cur === b) {
            side === 'l' ? (selL = null) : (selR = null);
            return;
          }
          b.classList.add('sel');
          side === 'l' ? (selL = b) : (selR = b);
          if (selL && selR) {
            const ok = selL.dataset.k === selR.dataset.k,
              p = pairs.find(x => x[0] === selL.dataset.k);
            c.tick(ok);
            if (ok) {
              [selL, selR].forEach(x => {
                x.classList.remove('sel');
                x.classList.add('ok');
              });
              if (--left === 0) {
                c.good('Every pair is perfect.');
                c.finish();
              } else c.good();
            } else {
              c.bad(p[2]);
              [selL, selR].forEach(x => x.classList.remove('sel'));
            }
            selL = selR = null;
          }
        };
        return b;
      };
      shuffle(pairs).forEach(p => L.append(mk(LAKES[p[0]].name, p[0], 'l')));
      shuffle(pairs).forEach(p => Rr.append(mk(p[1], p[0], 'r')));
      cols.append(L, Rr);
      c.body.append(cols);
    }

    function rTrivia(c) {
      const opts = shuffle(['Saw-sedge (Cladium mariscus)', 'Water chestnut (Trapa natans)', 'Giant hogweed', 'Common bulrush']);
      const box = h('div', { class: 'fml-opts' });
      opts.forEach(o => {
        const b = h('button', { class: 'fml-m' }, o);
        b.onclick = () => {
          if (o.indexOf('Saw') === 0) {
            box.querySelectorAll('button').forEach(x => (x.disabled = true));
            b.classList.add('ok');
            c.tick(true);
            c.good('It is why the reserve exists.');
            c.finish();
          } else {
            b.disabled = true;
            c.tick(false);
            c.bad(
              c.tries === 1
                ? 'Hint: this plant is the reason the reserve has existed since 1959.'
                : 'Hint: its Latin name starts with a C, and it has "saw" in its English name.'
            );
          }
        };
        box.append(b);
      });
      c.body.append(box);
    }

    function rFinale(c) {
      const reveal = () => {
        lock();
        c.body.append(h('div', { class: 'fml-quote' }, CFG.dedication));
        c.finish();
      };
      const { row, lock } = inputRow(
        c,
        'minutes…',
        v => {
          const t = norm(v)
              .replace(/\b(minutes?|mins?)\b/g, '')
              .trim(),
            n = t === 'five' ? 5 : parseFloat(t);
          if (!(n >= 0)) return c.info('Type a number of minutes.');
          if (n === 5) {
            c.tick(true);
            c.good('Five minutes. That was the promise.');
            return reveal();
          }
          c.tick(false);
          if (c.tries >= 4) {
            say('bad', 'The promise was FIVE minutes.', 'Which, as we both know, was a beautiful lie.');
            return reveal();
          }
          c.bad(
            n > 5
              ? 'Hint: it FELT like that, but the promised time was much shorter.'
              : 'Hint: too optimistic. The promise was a bit longer than that.'
          );
        },
        'numeric'
      );
      c.body.append(h('p', { class: 'fml-serif' }, 'How many minutes was the walk to the lake supposed to take?'), row);
    }

    function result() {
      const w = S.wrong;
      const rank =
        w <= 3
          ? ['Queen of the Lake', 'Barely any mistakes. Suspicious. Do you secretly live there?']
          : w <= 8
          ? ['Certified Local', 'A few crashes along the way, but you clearly know the shore.']
          : w <= 15
          ? ['Tourist with Potential', 'You wandered. You suffered. You still made it.']
          : ['Wandering Duck', 'A tragic journey, yet here you are, still adorable.'];
      const r = { tries: S.tries, wrong: S.wrong, rank: rank[0] };
      el.replaceChildren(
        h(
          'section',
          { class: 'fml-card' },
          h('p', { class: 'fml-rank' }, rank[0]),
          h('p', {}, rank[1]),
          h('p', {}, S.tries + ' tries in total, ' + S.wrong + ' of them wrong.'),
          CFG.finalMessage.map(t => h('div', { class: 'fml-quote' }, t)),
          h(
            'div',
            { class: 'fml-next' },
            h(
              'button',
              {
                class: 'fml-btn',
                style: 'margin-right:8px',
                onclick: () => {
                  S.tries = S.wrong = 0;
                  go(0);
                }
              },
              'Play again'
            ),
            h('button', { class: 'fml-btn', onclick: () => opts.onComplete && opts.onComplete(r) }, 'Continue')
          )
        )
      );
    }

    go(0);
  }

  window.FiveMinutesLake = { mount, setShapes, config: CFG, shapes: GEO_SHAPES };

  /* ============================================================
     5. INTEGRAZIONE CON LA MODALE STANDARD DEL CALENDARIO (Day4Lake)
     ============================================================ */
  window.Day4Lake = {
    content: TEXT_CFG,

    renderExtras(sh, audioCtrl) {
      /* --- 1) Reason #4 ------------------------------------- */
      const reasonEl = sh.querySelector('.reason');
      if (reasonEl) {
        reasonEl.innerHTML = `<b>Reason #4 why I love you</b><br>${TEXT_CFG.reason}`;
      }

      /* --- 2) Lettera --------------------------------------- */
      const detailsEl = sh.querySelector('details');
      if (detailsEl) {
        detailsEl.open = true;
        detailsEl.innerHTML = `<summary>Open the letter</summary>${TEXT_CFG.letter}`;
      }

      /* --- 3) Phrase of the day (#phraseSlot) --------------- */
      const phraseSlot = sh.querySelector('#phraseSlot');
      if (phraseSlot) {
        const p = TEXT_CFG.phrase;
        phraseSlot.classList.add('phrase');
        phraseSlot.innerHTML = `
          <b>Phrase of the day</b>
          <div class="line"><span class="flag">🇵🇱</span><b>${p.pl}</b><i>Polish</i></div>
          <div class="line"><span class="flag">🇮🇹</span><b>${p.it}</b><i>Italian</i></div>
          <div class="line"><span class="flag">🏝️</span><b>${p.sd}</b><i>Sardinian</i></div>
          ${p.note ? `<div class="note">${p.note}</div>` : ''}
        `;
      }

      /* --- 4) Video + Gioco (#gameSlot) --------------------- */
      const gameSlot = sh.querySelector('#gameSlot');
      if (gameSlot) {
        gameSlot.innerHTML = `
          <div class="d4-video-box">
            <b>Activity #1: Our 5-minute walk</b>
            <p>A little memory from that endless walk together.</p>
            <div class="d4-video-wrapper">
              <video id="day4Video" controls playsinline preload="metadata" src="${MEDIA_CFG.videoSrc}"></video>
            </div>
          </div>

          <div class="d4-game-box">
            <div class="d4-game-header">
              <b>Activity #2: 5-minutes-lake challenge</b>
            </div>
            <div id="d4FmlMount"></div>
          </div>
        `;

        const gameMount = gameSlot.querySelector('#d4FmlMount');
        if (gameMount && window.FiveMinutesLake) {
          window.FiveMinutesLake.mount(gameMount, {
            shapes: window.FiveMinutesLake.shapes
          });
        }
      }

      /* --- 5) Song of the day (#songSlot) ------------------- */
      const songSlot = sh.querySelector('#songSlot');
      if (songSlot) {
        songSlot.innerHTML = `
          <div class="song-placeholder">
            <button id="playDay4">▶</button>
            <div class="meta">
              <b>Song of the day</b>
              <i>${MEDIA_CFG.songTitle}</i>
            </div>
            <audio id="day4Audio" src="${MEDIA_CFG.songSrc}"></audio>
          </div>
        `;

        const audio = document.getElementById('day4Audio');
        const btn = document.getElementById('playDay4');
        const video = document.getElementById('day4Video');

        // Gestione coordinata audio/video
        if (video) {
          video.addEventListener('play', () => {
            if (audioCtrl && audioCtrl.pauseHome) audioCtrl.pauseHome();
            if (audio && !audio.paused) {
              audio.pause();
              if (btn) btn.textContent = '▶';
            }
          });
        }

        if (audio && btn) {
          if (audioCtrl && audioCtrl.pauseHome) audioCtrl.pauseHome();
          audio
            .play()
            .then(() => {
              btn.textContent = '⏸';
            })
            .catch(() => {});

          btn.onclick = () => {
            if (audio.paused) {
              if (video && !video.paused) video.pause();
              if (audioCtrl && audioCtrl.pauseHome) audioCtrl.pauseHome();
              audio.play();
              btn.textContent = '⏸';
            } else {
              audio.pause();
              btn.textContent = '▶';
            }
          };
        }
      }
    },

    cleanup() {
      const audio = document.getElementById('day4Audio');
      if (audio) audio.pause();
      const video = document.getElementById('day4Video');
      if (video) video.pause();
    }
  };
})();