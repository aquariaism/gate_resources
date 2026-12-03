/* Detail sheet open/close, back button, and swipe-down to dismiss on phones. */
(function (GT) {
  const { $ } = GT.u;
  const st = GT.state;
  let opener = null;

  function hide() {
    st.cur = null;
    $('sh').classList.remove('editing');
    $('sh').hidden = true;
    document.body.classList.remove('lock');
    $('sheet').style.transform = '';
    $('sheet').style.transition = '';
    if (opener && document.contains(opener)) try { opener.focus(); } catch (e) {}
    opener = null;
  }

  GT.openSheet = function (id, from) {
    const wasOpen = !$('sh').hidden;
    st.cur = id; opener = from || null;
    $('sh').hidden = false;
    document.body.classList.add('lock');
    if (!wasOpen) GT.nav.push(hide);
    GT.renderSheet();
    $('sb').scrollTop = 0;
    const x = $('sh').querySelector('[data-close]'); x && x.focus();
  };

  GT.closeSheet = function () { GT.nav.pop(hide); };

  /* Swipe down to close: grab handle, header, or the list when it is scrolled to the top */
  const sheet = $('sheet'), sb = $('sb');
  let y0 = null, dy = 0;

  function start(y) { y0 = y; dy = 0; sheet.style.transition = 'none'; }
  function drag(y) { dy = Math.max(0, y - y0); sheet.style.transform = `translateY(${dy}px)`; }
  function finish() {
    if (y0 == null) return;
    sheet.style.transition = '';
    const far = dy > 110;
    y0 = null;
    if (far) { sheet.style.transform = 'translateY(100%)'; setTimeout(GT.closeSheet, 150); } else sheet.style.transform = '';
  }

  ['grab', 'shh'].forEach((id) => {
    $(id).addEventListener('touchstart', (e) => { if (!e.target.closest('button')) start(e.touches[0].clientY); }, { passive: true });
    $(id).addEventListener('touchmove', (e) => { if (y0 != null) { e.preventDefault(); drag(e.touches[0].clientY); } }, { passive: false });
    $(id).addEventListener('touchend', finish);
    $(id).addEventListener('touchcancel', finish);
  });

  let fromBody = false;
  sb.addEventListener('touchstart', (e) => { fromBody = sb.scrollTop <= 0; y0 = null; sb._y = e.touches[0].clientY; }, { passive: true });
  sb.addEventListener('touchmove', (e) => {
    const y = e.touches[0].clientY;
    if (y0 == null && fromBody && sb.scrollTop <= 0 && y - sb._y > 8) start(sb._y);
    if (y0 != null) { e.preventDefault(); drag(y); }
  }, { passive: false });
  sb.addEventListener('touchend', finish);
  sb.addEventListener('touchcancel', finish);
})(window.GT = window.GT || {});
