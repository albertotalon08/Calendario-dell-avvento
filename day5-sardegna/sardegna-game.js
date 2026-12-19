/* ============================================================
   GIORNO 5 – MOTORE DEL GIOCO (non serve toccarlo)
   Usa: window.SardegnaGame.open() / .close()
   ============================================================ */
(() => {
  'use strict';
  const D = () => window.SARDEGNA_DATA;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuf = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const fresh = () => ({ r: 0, i: 0, a: {}, o: {}, m: {}, streak: 0, found: 0, bad: 0, done: 0 });
  const steps = R => R.type === 'match' ? 1 : R.items.length;
  let root = null, st = fresh();

  const CSS = `
.sg{position:fixed;inset:0;z-index:9999;background:#8f1d2c;color:#fbf3e6;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:12px 12px 28px;font-family:Georgia,'Times New Roman',serif;box-sizing:border-box}
.sg *{box-sizing:border-box;max-width:100%}
.sg>*{max-width:560px;margin-left:auto;margin-right:auto}
.sg button{font:inherit;cursor:pointer}
.sg-top{display:flex;justify-content:space-between;align-items:center}
.sg-x{background:none;border:1.5px dashed #f2b0bd;color:#fbe0e4;border-radius:50%;width:36px;height:36px}
.sg-score{background:#f6d98e;color:#8a1b2a;border-radius:20px;padding:5px 12px;font-weight:bold}
.sg-bar{height:8px;border:1px dashed #f2b0bd;border-radius:8px;margin:10px auto;overflow:hidden}
.sg-bar i{display:block;height:100%;background:#f6d98e;transition:width .4s}
.sg-tabs{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.sg-tabs button{width:46px;padding:4px 0;background:transparent;border:1.5px dashed #f2b0bd;border-radius:12px;color:#fbe0e4;font-size:18px;line-height:1.1}
.sg-tabs small{display:block;font-size:10px}
.sg-tabs .on{background:#f6d98e;color:#8a1b2a;border-style:solid}
.sg-h,.sg-t,.sg-big{font-family:var(--script,'Great Vibes','Dancing Script','Brush Script MT',cursive);font-weight:400}
.sg-h{font-size:34px;text-align:center;margin:12px auto 0;color:#fbe0e4}
.sg-sub{text-align:center;margin:2px auto 10px;font-style:italic;color:#f2b0bd}
.sg-card{background:#fbf3e6;color:#5a1620;border:2px dashed #f2b0bd;border-radius:18px;padding:14px;line-height:1.45;overflow-wrap:anywhere}
.sg-card p{margin:6px 0}
.sg-card img.sg-hero{display:block;width:100%;height:auto;max-height:420px;object-fit:contain;background:#f7ead7;border-radius:12px;margin-bottom:12px}
.sg-miss{display:block;width:100%;border:2px dashed #8a1b2a;background:#fbe0e4;color:#8a1b2a;border-radius:12px;padding:18px 10px;text-align:center;font-size:13px}
.sg-t{font-size:28px;margin:0 0 4px;color:#8a1b2a}
.sg-o{display:block;width:100%;text-align:left;margin:7px 0;padding:11px 12px;border:1.5px dashed #8a1b2a;border-radius:12px;background:#fff;color:#5a1620}
.sg-o.ok{background:#cfe5c8;border-style:solid}
.sg-o.bad{background:#fbe0e4;border-style:solid;opacity:.75;text-decoration:line-through}
.sg-po-grid{display:grid;grid-template-columns:1fr;gap:12px;margin:10px 0}
@media (min-width:480px){.sg-po-grid{grid-template-columns:1fr 1fr}}
.sg-po{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px;border:1.5px dashed #8a1b2a;border-radius:14px;background:#fff;color:#5a1620;text-align:center}
.sg-po img{display:block;width:100%;height:auto;max-height:260px;object-fit:contain;background:#f7ead7;border-radius:10px}
.sg-po b{font-size:15px}
.sg-po.ok{background:#cfe5c8;border-style:solid}
.sg-po.bad{background:#fbe0e4;border-style:solid;opacity:.75}
.sg-fb{background:#f6d98e;border-radius:12px;padding:10px;margin:10px 0;font-weight:bold}
.sg-mem{border:2px dashed #f2b0bd;background:#fbe0e4;border-radius:12px;padding:10px;margin-top:10px}
.sg-vid{margin-bottom:10px}
.sg-vid video{display:block;width:100%;max-height:50vh;border-radius:12px;background:#000}
.sg-dots{text-align:center;margin:12px auto}
.sg-dots button{width:14px;height:14px;border-radius:50%;border:1.5px dashed #f2b0bd;background:transparent;margin:0 4px;padding:0}
.sg-dots .ok{background:#cfe5c8}.sg-dots .bad{background:#f2b0bd}.sg-dots .cur{outline:2px solid #f6d98e}
.sg-nav{display:flex;gap:10px}
.sg-nav button,.sg-again{flex:1;padding:12px;border-radius:14px;border:2px dashed #fbe0e4;background:#f2b0bd;color:#8a1b2a;font-weight:bold}
.sg-nav button:disabled{opacity:.4}
.sg-sum{text-align:center}.sg-big{font-size:60px;color:#8a1b2a;line-height:1}
.mg-help{margin:0 0 8px;font-size:13px;font-style:italic;text-align:center}
.mg-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:stretch}
.mg-c{position:relative;border:1.5px dashed #8a1b2a;border-radius:12px;background:#fff;color:#5a1620;padding:8px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.25;min-height:200px}
.mg-c img{display:block;width:100%;height:auto;max-height:240px;object-fit:contain;background:#f7ead7;border-radius:8px}
.mg-e{font-size:28px}.mg-c small{font-size:11px;opacity:.85;word-break:break-word}.mg-n b{font-size:15px}
.mg-c.sel{background:#f6d98e;border-style:solid;box-shadow:0 0 0 2px #8a1b2a}
.mg-c.ok{background:#cfe5c8;border-style:solid}
.mg-c.ok::after{content:'✓';position:absolute;top:5px;right:6px;font-weight:bold;color:#2f623c;background:#cfe5c8;border-radius:50%;width:22px;height:22px;line-height:22px}
.sg-dots span{display:inline-block;width:14px;height:14px;border-radius:50%;border:1.5px dashed #f2b0bd;margin:0 4px;vertical-align:middle}
.sg-card.shake{animation:sgs .4s}
@keyframes sgs{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.sg-p{position:fixed;bottom:25%;font-size:26px;pointer-events:none;animation:sgu 1.3s forwards;z-index:10000}
@keyframes sgu{to{transform:translateY(-240px);opacity:0}}
@media (prefers-reduced-motion:reduce){.sg *,.sg-p{animation:none!important}}`;

  const total = () => D().rounds.reduce((n, r) => n + r.items.length, 0);

  const imgTag = (src, cls = 'sg-hero', alt = '') => {
    if (!src) return `<span class="sg-miss">📷 Missing photo</span>`;
    const file = src.split('/').pop();
    return `<img class="${cls}" src="${src}" alt="${alt}" loading="lazy" onerror="this.outerHTML='<span class=\\'sg-miss\\'>📷 Missing: <b>${file}</b></span>'">`;
  };

  const vid = v => `<div class="sg-vid"><video controls playsinline preload="metadata"${v.poster ? ` poster="${v.poster}"` : ''}><source src="${v.src}" type="video/mp4"></video>${v.mem ? `<p>${v.mem}</p>` : D().dev ? '<div class="sg-mem"><i>I will never forget this bautiful moement</i></div>' : ''}</div>`;
  const memBox = x => { const m = x.mem || (D().dev ? '<i>✍️ Write our memory here…</i>' : ''); return m ? `<div class="sg-mem"><b>💌 Our memory</b><p>${m}</p></div>` : ''; };

  /* ---------- round "match": collega foto e nome (in entrambe le direzioni) ---------- */
  const M = r => {
    if (!st.m[r]) {
      const ids = [...Array(D().rounds[r].items.length).keys()]; let p, n;
      do { p = shuf(ids); n = shuf(ids); } while (p.every((v, k) => v === n[k]));
      st.m[r] = { p, n, done: {}, sel: null, last: null, msg: '' };
    }
    return st.m[r];
  };

  const board = R => {
    const m = M(st.r), it = R.items, sel = (s, k) => m.sel && m.sel.s === s && m.sel.k === k;
    const ph = k => {
      const x = it[k], body = x.photo ? imgTag(x.photo, '', x.t) : `<span class="mg-e">${x.e || '📷'}</span><small>${x.hint || ''}</small>`;
      return `<button class="mg-c ${m.done[k] ? 'ok' : ''} ${sel('p', k) ? 'sel' : ''}" data-p="${k}" ${m.done[k] ? 'disabled' : ''}>${body}</button>`;
    };
    const nm = k => `<button class="mg-c mg-n ${m.done[k] ? 'ok' : ''} ${sel('n', k) ? 'sel' : ''}" data-n="${k}" ${m.done[k] ? 'disabled' : ''}><b>${it[k].t}</b>${it[k].sub ? `<small>${it[k].sub}</small>` : ''}</button>`;
    const cells = m.p.map((pk, k) => ph(pk) + nm(m.n[k])).join('');
    const x = m.last !== null ? it[m.last] : null;
    return `<p class="mg-help">Tap a photo and its name, in any order.</p><div class="mg-grid">${cells}</div>` +
      (m.msg ? `<div class="sg-fb">${m.msg}</div>` : '') +
      (x ? `${x.photo ? imgTag(x.photo, 'sg-hero', x.t) : ''}<h3 class="sg-t">${x.t}</h3><p>${x.fact}</p>${memBox(x)}` : '');
  };

  function tap(s, k) {
    const m = M(st.r), R = D().rounds[st.r];
    if (!m.sel || m.sel.s === s) { m.sel = { s, k }; m.msg = ''; render(); return; }
    const pk = s === 'p' ? k : m.sel.k, nk = s === 'n' ? k : m.sel.k;
    m.sel = null;
    if (pk === nk) {
      m.done[pk] = 1; st.done++; st.found++; st.streak++; m.last = pk;
      m.msg = pick(D().praise) + (st.streak >= 3 ? ` 🔥 ${st.streak} in a row!` : '') + (Object.keys(m.done).length === R.items.length ? ' 🎉 Round complete!' : '');
      render(); burst(true);
    } else {
      st.bad++; st.streak = 0; m.msg = pick(D().roast);
      render(); burst(false);
    }
  }

  /* ---------- round "quiz": la risposta giusta è la prima nei dati, l'ordine viene mescolato ---------- */
  const quiz = (R, i) => {
    const q = R.items[i], key = st.r + '-' + i, a = st.a[key], ca = q.a || 0;
    let body = '';
    if (Array.isArray(q.po) && q.po.length) {
      const ord = st.o[key] || (st.o[key] = shuf(q.po.map((_, k) => k)));
      body = `<div class="sg-po-grid">${ord.map(k => {
        const item = q.po[k];
        const cls = a ? (k === ca ? 'ok' : k === a.p ? 'bad' : '') : '';
        return `<button class="sg-po ${cls}" data-o="${k}" ${a ? 'disabled' : ''}>${imgTag(item.photo, '', item.lab)}<b>${item.lab}</b></button>`;
      }).join('')}</div>`;
    } else {
      const ord = st.o[key] || (st.o[key] = q.fix ? q.o.map((_, k) => k) : shuf(q.o.map((_, k) => k)));
      body = ord.map(k => `<button class="sg-o ${a ? (k === ca ? 'ok' : k === a.p ? 'bad' : '') : ''}" data-o="${k}" ${a ? 'disabled' : ''}>${q.o[k]}</button>`).join('');
    }
    return (R.video ? vid(R.video) : '') +
      (q.photo ? imgTag(q.photo, 'sg-hero', q.t) : '') +
      `<h3 class="sg-t">${q.t}</h3><p>${q.q}</p>${body}` +
      (a ? `<div class="sg-fb">${a.msg}</div><p>${q.fact}</p>${memBox(q)}` : '');
  };

  function answer(k) {
    const q = D().rounds[st.r].items[st.i], key = st.r + '-' + st.i;
    if (st.a[key]) return;
    const ok = k === (q.a || 0);
    st.done++; st.streak = ok ? st.streak + 1 : 0; if (ok) st.found++; else st.bad++;
    st.a[key] = { p: k, ok, msg: pick(ok ? D().praise : D().roast) + (ok && st.streak >= 3 ? ` 🔥 ${st.streak} in a row!` : '') };
    render(); burst(ok);
    const fb = root.querySelector('.sg-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  const summary = () => {
    const F = D().final, c = st.found, acc = c + st.bad ? c / (c + st.bad) : 0, t = F.tiers.find(x => acc >= x.min);
    return `<div class="sg-sum"><div class="sg-big">${c}/${total()}</div><p>${st.bad ? `${st.bad} wrong tap${st.bad > 1 ? 's' : ''} along the way` : 'Not a single mistake!'}</p><p><b>${t.title}</b></p><p>${t.text}</p><p>${F.message}</p><button class="sg-again" data-a="again">↻ Play again</button></div>`;
  };

  function render() {
    const rs = D().rounds, R = rs[st.r], n = steps(R), T = total();
    const dots = R.type === 'match'
      ? R.items.map((_, k) => `<span class="${M(st.r).done[k] ? 'ok' : ''}" style="${M(st.r).done[k] ? 'background:#cfe5c8' : ''}"></span>`).join('')
      : R.items.map((_, k) => { const a = st.a[st.r + '-' + k]; return `<button class="${a ? (a.ok ? 'ok' : 'bad') : ''} ${k === st.i ? 'cur' : ''}" data-i="${k}" aria-label="Question ${k + 1}"></button>`; }).join('');
    const last = st.r === rs.length - 1 && st.i >= n;
    root.innerHTML = `
      <div class="sg-top"><button class="sg-x" data-a="x" aria-label="Close">✕</button><div class="sg-score">⭐ ${st.found}/${T}${st.bad ? ` · ✖ ${st.bad}` : ''}${st.streak > 1 ? ` 🔥${st.streak}` : ''}</div></div>
      <div class="sg-bar"><i style="width:${st.done / T * 100}%"></i></div>
      <nav class="sg-tabs">${rs.map((x, k) => `<button class="${k === st.r ? 'on' : ''}" data-r="${k}">${x.icon}<small>${k + 1}</small></button>`).join('')}</nav>
      <h2 class="sg-h">${R.title}</h2><p class="sg-sub">${R.intro}</p>
      <div class="sg-card">${st.i >= n ? summary() : R.type === 'match' ? board(R) : quiz(R, st.i)}</div>
      <div class="sg-dots">${dots}</div>
      <div class="sg-nav"><button data-a="prev" ${st.r === 0 && st.i === 0 ? 'disabled' : ''}>← Back</button><button data-a="next" ${last ? 'disabled' : ''}>${st.r === rs.length - 1 && st.i === n - 1 ? 'Finish 🎁' : 'Next →'}</button></div>`;
  }

  function burst(ok) {
    const c = root.querySelector('.sg-card');
    if (!ok) { c.classList.add('shake'); return; }
    for (let k = 0; k < 9; k++) {
      const s = document.createElement('span');
      s.className = 'sg-p'; s.textContent = pick(['💖', '🌸', '✨', '🏝️', '💋']);
      s.style.left = (8 + Math.random() * 80) + '%'; s.style.animationDelay = (k * 0.06) + 's';
      document.body.appendChild(s); setTimeout(() => s.remove(), 1700);
    }
  }

  function go(d) {
    const rs = D().rounds; let { r, i } = st; i += d;
    if (i < 0) { if (r === 0) i = 0; else { r--; i = steps(rs[r]) - 1; } }
    else if (i > steps(rs[r]) - 1) { if (r < rs.length - 1) { r++; i = 0; } else i = steps(rs[r]); }
    st.r = r; st.i = i; render(); root.scrollTop = 0;
  }

  function open() {
    if (!document.getElementById('sg-css')) { const s = document.createElement('style'); s.id = 'sg-css'; s.textContent = CSS; document.head.appendChild(s); }
    if (!root) {
      root = document.createElement('div'); root.className = 'sg'; document.body.appendChild(root);
      root.onclick = e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.p !== undefined) tap('p', +d.p);
        else if (d.n !== undefined) tap('n', +d.n);
        else if (d.o !== undefined) answer(+d.o);
        else if (d.r !== undefined) { st.r = +d.r; st.i = 0; render(); root.scrollTop = 0; }
        else if (d.i !== undefined) { st.i = +d.i; render(); }
        else if (d.a === 'next') go(1); else if (d.a === 'prev') go(-1);
        else if (d.a === 'again') { st = fresh(); render(); root.scrollTop = 0; }
        else if (d.a === 'x') close();
      };
    }
    document.body.style.overflow = 'hidden'; render();
  }

  function close() {
    if (root) { root.remove(); root = null; }
    document.body.style.overflow = '';
  }

  window.SardegnaGame = { open, close };
})();