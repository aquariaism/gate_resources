/* Back-button support: dialogs push a history entry, so the phone's Back button
   closes the dialog instead of leaving the app. */
(function (GT) {
  const stack = [];
  let pendingBack = 0, ignoring = false;

  GT.nav = {
    push(hide) { stack.push(hide); history.pushState({ gt: 1 }, ''); },
    /* Close from code (X button, swipe, Esc): hide now, then drop the matching history entry. */
    pop(hide) {
      const i = stack.lastIndexOf(hide);
      if (i < 0) return;
      stack.splice(i, 1);
      hide();
      if (!pendingBack) Promise.resolve().then(() => { const n = pendingBack; pendingBack = 0; if (n) { ignoring = true; history.go(-n); } });
      pendingBack++;
    },
  };

  window.addEventListener('popstate', () => {
    if (ignoring) { ignoring = false; return; }
    const hide = stack.pop();
    if (hide) hide();
  });
})(window.GT = window.GT || {});
