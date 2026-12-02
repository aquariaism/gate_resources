/* Detail sheet open/close, including swipe-down to dismiss on phones. */
(function (GT) {
  const { $ } = GT.u;
  const st = GT.state;
  let opener = null;

  GT.openSheet = function (id, from) {
    st.cur = id; opener = from || null;
    $('sh').hidden = false;
    document.body.classList.add('lock');
    GT.renderSheet();
    $('sb').scrollTop = 0;
    const x = $('sh').querySelector('[data-close]'); x && x.focus();
  };

  GT.closeSheet = function () {
    st.cur = null;
    $('sh').classList.remove('editing');
    $('sh').hidden = true;
    document.body.classList.remove('lock');
    $('sheet').style.transform = '';
    if (opener && document.contains(opener)) try { opener.focus(); } catch (e) {}
    opener = null;
  };

  /* Swipe down on the grab handle / header to close (touch + pen) */
  const sheet = $('sheet');
  let y0 = null, dy = 0;
  const grab = (e) => { if (e.pointerType === 'mouse' || e.target.closest('button')) return; y0 = e.clientY; dy = 0; sheet.style.transition = 'none'; };
  const move = (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; };
  const end = () => {
    if (y0 == null) return;
    sheet.style.transition = '';
    if (dy > 110) GT.closeSheet(); else sheet.style.transform = '';
    y0 = null;
  };
  ['grab', 'shh'].forEach((id) => { const el = $(id); el.addEventListener('pointerdown', grab); });
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
})(window.GT = window.GT || {});
