/* Form / confirm dialog.
   GT.modal({ title, fields: [[name, label, value]], msg, ok, danger, extra: {label, fn}, onSubmit(values) }) */
(function (GT) {
  const { $, esc } = GT.u;
  let onSubmit = null, lastFocus = null;

  function open(o) {
    const f = o.fields || [];
    lastFocus = document.activeElement;
    $('mt').textContent = o.title;
    $('mfs').innerHTML = (o.msg ? `<p>${esc(o.msg)}</p>` : '') +
      f.map((x) => `<label class="f"><span>${esc(x[1])}</span><input class="fld" name="${x[0]}" value="${esc(x[2] || '')}" autocomplete="off" enterkeyhint="done"></label>`).join('');
    const ok = $('ms');
    ok.textContent = o.ok || 'Save';
    ok.className = 'btn ' + (o.danger ? 'btn-danger' : 'btn-primary');
    const ex = $('mx');
    ex.hidden = !o.extra;
    if (o.extra) { ex.textContent = o.extra.label; ex.onclick = () => { close(); o.extra.fn(); }; }
    onSubmit = o.onSubmit;
    $('md').hidden = false;
    GT.nav.push(hide);
    const i = $('mf').querySelector('input');
    (i || ok).focus();
  }

  function hide() {
    $('md').hidden = true;
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }

  function close() { if (!$('md').hidden) GT.nav.pop(hide); }

  $('mf').onsubmit = (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData($('mf'))); const fn = onSubmit; close(); fn && fn(v); };
  $('mc').onclick = close;
  $('md').addEventListener('click', (e) => { if (e.target.id === 'md') close(); });

  GT.modal = open;
  GT.modal.close = close;
  GT.modal.isOpen = () => !$('md').hidden;
})(window.GT = window.GT || {});
