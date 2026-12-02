/* Small helpers shared by every module. */
(function (GT) {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dec = (s) => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const hue = (i) => (i * 37 + 226) % 360;
  const url = (u) => (u && !/^https?:\/\//i.test(u) ? 'https://' + u : u || '');

  GT.u = { $, esc, dec, cap, uid, hue, url };
})(window.GT = window.GT || {});
