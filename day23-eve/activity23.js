(() => {
  'use strict';

  const DAY = 23;
  const API = '/api/day23';
  const DRAFT_KEY = 'd23-draft';

  const $ = (s, root = document) => root.querySelector(s);

  let instance = null;

  window['Day' + DAY + 'Extra'] = {
    mount(container, opts = {}) {
      if (instance && typeof instance.destroy === 'function') {
        instance.destroy();
        instance = null;
      }

      let destroyed = false;

      container.innerHTML = `
        <div class="d23-form" id="d23-form">
          <p class="d23-intro">
            Write your words for today. Everything you write here is saved
            and visible to anyone who opens this day.
          </p>

          <label class="d23-label" for="d23-reason">Reason #23 why I love you</label>
          <textarea id="d23-reason" class="d23-textarea" rows="3"
            placeholder="Write the reason here..."></textarea>

          <label class="d23-label" for="d23-letter">Your letter</label>
          <textarea id="d23-letter" class="d23-textarea" rows="8"
            placeholder="Write your letter here..."></textarea>

          <label class="d23-label" for="d23-phrase-pl">Phrase in Polish</label>
          <input id="d23-phrase-pl" class="d23-input" type="text"
            placeholder="Polish phrase..." autocomplete="off">

          <label class="d23-label" for="d23-phrase-it">Phrase in Italian</label>
          <input id="d23-phrase-it" class="d23-input" type="text"
            placeholder="Italian phrase..." autocomplete="off">

          <label class="d23-label" for="d23-phrase-sd">Phrase in Sardinian</label>
          <input id="d23-phrase-sd" class="d23-input" type="text"
            placeholder="Sardinian phrase..." autocomplete="off">

          <label class="d23-label" for="d23-song-title">Song title</label>
          <input id="d23-song-title" class="d23-input" type="text"
            placeholder="Song title..." autocomplete="off">

          <label class="d23-label" for="d23-song-artist">Artist</label>
          <input id="d23-song-artist" class="d23-input" type="text"
            placeholder="Artist..." autocomplete="off">

          <label class="d23-label" for="d23-song-reason">Why this song?</label>
          <textarea id="d23-song-reason" class="d23-textarea" rows="2"
            placeholder="Write why you chose this song..."></textarea>

          <div class="d23-save-row">
            <button type="button" id="d23-save" class="d23-btn">Save</button>
            <button type="button" id="d23-export" class="d23-btn d23-btn-secondary">
              Download backup
            </button>
          </div>

          <div id="d23-status" class="d23-status" aria-live="polite"></div>
        </div>
      `;

      const els = {
        reason: $('#d23-reason', container),
        letter: $('#d23-letter', container),
        phrasePl: $('#d23-phrase-pl', container),
        phraseIt: $('#d23-phrase-it', container),
        phraseSd: $('#d23-phrase-sd', container),
        songTitle: $('#d23-song-title', container),
        songArtist: $('#d23-song-artist', container),
        songReason: $('#d23-song-reason', container),
        saveBtn: $('#d23-save', container),
        exportBtn: $('#d23-export', container),
        status: $('#d23-status', container),
      };

      const setStatus = (text, type = '') => {
        if (!els.status) return;
        els.status.textContent = text;
        els.status.className = 'd23-status' + (type ? ' ' + type : '');
      };

      const collect = () => ({
        reason: els.reason.value,
        letter: els.letter.value,
        phrase_pl: els.phrasePl.value,
        phrase_it: els.phraseIt.value,
        phrase_sd: els.phraseSd.value,
        song_title: els.songTitle.value,
        song_artist: els.songArtist.value,
        song_reason: els.songReason.value,
      });

      const load = async () => {
        setStatus('Loading…');
        try {
          const res = await fetch(API, { cache: 'no-store' });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const data = await res.json();

          els.reason.value = data.reason || '';
          els.letter.value = data.letter || '';
          els.phrasePl.value = data.phrase_pl || '';
          els.phraseIt.value = data.phrase_it || '';
          els.phraseSd.value = data.phrase_sd || '';
          els.songTitle.value = data.song_title || '';
          els.songArtist.value = data.song_artist || '';
          els.songReason.value = data.song_reason || '';

          if (data.updatedAt) {
            const d = new Date(data.updatedAt);
            setStatus('Last saved: ' + d.toLocaleString(), 'ok');
          } else {
            setStatus('');
          }
        } catch (err) {
          console.error('load error', err);
          setStatus('Could not load. Check connection.', 'error');
        }
      };

      const save = async () => {
        const data = collect();
        try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch {}

        setStatus('Saving…');
        if (els.saveBtn) els.saveBtn.disabled = true;

        try {
          const res = await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          });

          if (!res.ok) throw new Error('HTTP ' + res.status);

          const result = await res.json();
          const d = result.updatedAt ? new Date(result.updatedAt) : new Date();
          setStatus('Saved! ' + d.toLocaleTimeString(), 'ok');
        } catch (err) {
          console.error('save error', err);
          setStatus('Error saving. Try again.', 'error');
        } finally {
          if (els.saveBtn) els.saveBtn.disabled = false;
        }
      };

      const exportBackup = () => {
        const data = collect();
        data.exportedAt = new Date().toISOString();
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'day23-backup.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setStatus('Backup downloaded', 'ok');
      };

      const onSave = () => save();
      const onExport = () => exportBackup();

      if (els.saveBtn) els.saveBtn.addEventListener('click', onSave);
      if (els.exportBtn) els.exportBtn.addEventListener('click', onExport);

      const tryDraft = () => {
        if (els.reason.value || els.letter.value) return;
        try {
          const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
          if (draft && (draft.reason || draft.letter || draft.phrase_pl)) {
            els.reason.value = draft.reason || '';
            els.letter.value = draft.letter || '';
            els.phrasePl.value = draft.phrase_pl || '';
            els.phraseIt.value = draft.phrase_it || '';
            els.phraseSd.value = draft.phrase_sd || '';
            els.songTitle.value = draft.song_title || '';
            els.songArtist.value = draft.song_artist || '';
            els.songReason.value = draft.song_reason || '';
            setStatus('Draft restored from this device. Save to publish.', 'warn');
          }
        } catch {}
      };

      load().then(tryDraft);

      const destroy = () => {
        if (destroyed) return;
        destroyed = true;
        if (els.saveBtn) els.saveBtn.removeEventListener('click', onSave);
        if (els.exportBtn) els.exportBtn.removeEventListener('click', onExport);
        try {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(collect()));
        } catch {}
      };

      instance = { destroy, load, save };
      return instance;
    },
  };
})();