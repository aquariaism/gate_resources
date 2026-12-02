/* Bottom toast with an optional action button (used for Undo). */
(function (GT) {
  let timer;
  function toast(msg, action) {
    const el = GT.u.$('toast');
    el.innerHTML = '<span></span>' + (action ? '<button type="button"></button>' : '');
    el.firstChild.textContent = msg;
    if (action) {
      const b = el.querySelector('button');
      b.textContent = action.label;
      b.onclick = () => { hide(); action.fn(); };
    }
    el.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(hide, action ? 6000 : 2600);
  }
  const hide = () => GT.u.$('toast').classList.remove('show');
  GT.toast = toast;
})(window.GT = window.GT || {});
