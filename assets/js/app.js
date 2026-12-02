/* Wires everything together: events, toolbar, theme, startup. */
(function (GT) {
  const { $, url, uid } = GT.u;
  const st = GT.state;
  const { ico } = GT.icons;

  const commit = () => { st.save(); GT.render(); };
  const IF = (it) => [['l', 'Title', it.l], ['u', 'Link (optional)', it.u], ['c', 'Note (optional)', it.c]];

  /* Run a destructive change, then offer Undo. */
  function destroy(msg, fn) {
    const snap = st.snapshot();
    fn(); commit();
    GT.toast(msg, { label: 'Undo', fn: () => { st.restore(snap); GT.render(); } });
  }

  function addSubject() {
    GT.modal({ title: 'Add subject', fields: [['n', 'Subject name', '']], ok: 'Add subject', onSubmit: (v) => {
      const n = v.n.trim(); if (!n) return;
      const s = { id: uid(), n, g: [{ t: 'Resources', its: [] }] };
      st.M.push(s); st.Q = ''; $('q').value = ''; commit();
      GT.toast('Added "' + n + '"');
      GT.openSheet(s.id);
    } });
  }

  /* ---------- Row-level actions (data-a) ---------- */
  function setEdit(on) {
    document.body.classList.toggle('edit', on);
    $('ed').setAttribute('aria-pressed', on);
    $('edl').textContent = on ? 'Done' : 'Edit';
  }

  /* Edit mode for the open subject only (independent of the page-level Edit button). */
  function setSheetEdit(on) {
    $('sh').classList.toggle('editing', on);
    document.querySelectorAll('[data-a="et"]').forEach((b) => b.setAttribute('aria-pressed', on));
  }
  GT.setSheetEdit = setSheetEdit;

  const actions = {
    eo(s, si, g, gi, it, ii, btn) { setSheetEdit(true); GT.openSheet(s.id, btn); },
    et() { setSheetEdit(!$('sh').classList.contains('editing')); },
    es(s, si) {
      GT.modal({ title: 'Edit subject', fields: [['n', 'Name', s.n]], extra: { label: 'Delete subject', fn: () => actions.ds(s, si) },
        onSubmit: (v) => { s.n = v.n.trim() || s.n; commit(); } });
    },
    ds(s, si) {
      GT.modal({ title: 'Delete subject', msg: `Delete "${s.n}" and everything in it?`, ok: 'Delete', danger: true, onSubmit: () =>
        destroy('Deleted "' + s.n + '"', () => { s.g.forEach((g) => g.its.forEach((i) => delete st.S[i.id])); st.M.splice(si, 1); }) });
    },
    ag(s) { GT.modal({ title: 'Add section', fields: [['t', 'Section title', '']], ok: 'Add', onSubmit: (v) => { if (v.t.trim()) { s.g.push({ t: v.t.trim(), its: [] }); commit(); } } }); },
    eg(s, si, g) { GT.modal({ title: 'Rename section', fields: [['t', 'Title', g.t]], onSubmit: (v) => { g.t = v.t.trim() || g.t; commit(); } }); },
    dg(s, si, g, gi) {
      GT.modal({ title: 'Delete section', msg: `Delete section "${g.t}"?`, ok: 'Delete', danger: true, onSubmit: () =>
        destroy('Section deleted', () => { g.its.forEach((i) => delete st.S[i.id]); s.g.splice(gi, 1); }) });
    },
    ai(s, si, g) { GT.modal({ title: 'Add item', fields: IF({ l: '', u: '', c: '' }), ok: 'Add', onSubmit: (v) => { if (v.l.trim()) { g.its.push({ id: uid(), l: v.l.trim(), u: url(v.u.trim()), c: v.c.trim() }); commit(); } } }); },
    ei(s, si, g, gi, it) { GT.modal({ title: 'Edit item', fields: IF(it), onSubmit: (v) => { it.l = v.l.trim() || it.l; it.u = url(v.u.trim()); it.c = v.c.trim(); commit(); } }); },
    di(s, si, g, gi, it, ii) {
      GT.modal({ title: 'Delete item', msg: `Delete "${it.l}"?`, ok: 'Delete', danger: true, onSubmit: () =>
        destroy('Item deleted', () => { delete st.S[it.id]; g.its.splice(ii, 1); }) });
    },
  };

  /* ---------- Events ---------- */
  document.addEventListener('change', (e) => {
    const i = e.target;
    if (i.type !== 'checkbox' || !i.dataset.id) return;
    const s = st.M.find((x) => x.id === st.cur);
    const before = s ? st.count(s) : [0, 0];
    if (i.checked) st.S[i.dataset.id] = 1; else delete st.S[i.dataset.id];
    i.closest('label').classList.toggle('d', i.checked);
    st.save(); GT.update();
    if (s && i.checked) { const [c, t] = st.count(s); if (c === t && before[0] < before[1]) GT.toast('🎉 ' + s.n + ' complete!'); }
  });

  document.addEventListener('click', (e) => {
    if (e.target.id === 'sh' || e.target.closest('[data-close]')) { GT.closeSheet(); return; }

    const tg = e.target.closest('[data-toggle]');
    if (tg) { const k = tg.dataset.toggle; st.closed.has(k) ? st.closed.delete(k) : st.closed.add(k); tg.closest('.sec').classList.toggle('closed'); tg.setAttribute('aria-expanded', !st.closed.has(k)); return; }

    if (e.target.closest('[data-act="add-subject"]')) { addSubject(); return; }

    const b = e.target.closest('[data-a]');
    if (b) {
      e.preventDefault(); e.stopPropagation();
      const si = +b.dataset.s, s = st.M[si], gi = +b.dataset.g, g = s && s.g[gi], ii = +b.dataset.i, it = g && g.its[ii];
      actions[b.dataset.a](s, si, g, gi, it, ii, b);
      return;
    }
    const o = e.target.closest('[data-open]');
    if (o) GT.openSheet(o.dataset.open, o);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (GT.modal.isOpen()) GT.modal.close(); else if (st.cur != null) GT.closeSheet();
  });

  /* ---------- Toolbar ---------- */
  $('th').onclick = () => { const r = document.documentElement, n = r.dataset.theme === 'dark' ? 'light' : 'dark'; r.dataset.theme = n; st.theme.set(n); };

  $('q').addEventListener('input', (e) => { st.Q = e.target.value.trim(); $('qc').hidden = !st.Q; GT.render(); });
  $('qc').onclick = () => { $('q').value = ''; st.Q = ''; $('qc').hidden = true; GT.render(); $('q').focus(); };

  $('flt').addEventListener('click', (e) => {
    const c = e.target.closest('[data-f]'); if (!c) return;
    st.F = c.dataset.f;
    $('flt').querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-pressed', x === c));
    GT.render();
  });

  $('ed').onclick = () => setEdit(!document.body.classList.contains('edit'));

  /* Editable heading + subtitle (saved on this device) */
  function applyHead() {
    $('ht').textContent = st.head.t;
    $('hs').textContent = st.head.s;
    $('hs').hidden = !st.head.s;
    document.title = st.head.t || st.defaultHead.t;
  }
  $('he').onclick = () => GT.modal({
    title: 'Edit heading',
    fields: [['t', 'Heading', st.head.t], ['s', 'Subtitle (optional)', st.head.s]],
    extra: { label: 'Reset', fn: () => { st.head = { t: st.defaultHead.t, s: st.defaultHead.s }; st.saveHead(); applyHead(); } },
    onSubmit: (v) => { st.head.t = v.t.trim() || st.defaultHead.t; st.head.s = v.s.trim(); st.saveHead(); applyHead(); },
  });
  applyHead();
  $('as').onclick = addSubject;
  $('fab').onclick = addSubject;
  $('rd').onclick = () => GT.modal({ title: 'Restore defaults', msg: 'Replace all your edits with the original list? Ticks on original items are kept.', ok: 'Restore', danger: true, onSubmit: () => destroy('Defaults restored', () => { st.M = st.defaults(); }) });

  /* ---------- Install as app (PWA) ---------- */
  let deferred = null;
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const insBtn = $('ins');
  if (!standalone()) insBtn.hidden = false;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', () => { deferred = null; insBtn.hidden = true; GT.toast('App installed'); });
  insBtn.onclick = async () => {
    if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; return; }
    GT.modal({ title: 'Install this app', ok: 'Got it',
      msg: isIOS ? 'Tap the Share button in Safari, then choose "Add to Home Screen".'
                 : 'Open your browser menu (⋮) and tap "Install app" or "Add to Home screen".',
      onSubmit: () => {} });
  };
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});

  GT.render();
})(window.GT = window.GT || {});
