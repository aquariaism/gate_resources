/* Rendering: subject grid, progress numbers and the detail sheet. */
(function (GT) {
  const { $, esc, hue } = GT.u;
  const { ico, subIcon, secIcon } = GT.icons;
  const st = GT.state;
  let first = true;

  const pct = (c, t) => (t ? Math.round((c / t) * 100) : 0);

  function visible(s) {
    const [c, t] = st.count(s);
    if (st.Q && !s.n.toLowerCase().includes(st.Q.toLowerCase())) return false;
    if (st.F === 'done') return t > 0 && c === t;
    if (st.F === 'active') return !(t > 0 && c === t);
    return true;
  }

  function card(s, si, n) {
    return `<article class="card${first ? ' enter' : ''}" style="--i:${n}" data-si="${si}">
      <button class="card-main" data-open="${s.id}" aria-label="Open ${esc(s.n)}">
        <span class="ic" style="--h:${hue(si)}">${ico(subIcon(s.n))}</span>
        <span class="cm"><span class="cn">${esc(s.n)}</span><span class="cs"><span class="bar"><i></i></span><small></small></span></span>
      </button>
      <div class="card-act">
        <button class="btn-icon" data-a="eo" data-s="${si}" aria-label="Edit ${esc(s.n)} (sections and items)" title="Edit subject">${ico('edit')}</button>
        <button class="btn-icon danger edit-only" data-a="ds" data-s="${si}" aria-label="Delete ${esc(s.n)}" title="Delete subject">${ico('trash')}</button>
        <button class="btn-icon chev" data-open="${s.id}" aria-label="Open ${esc(s.n)}" title="Open">${ico('chev')}</button>
      </div>
    </article>`;
  }

  function render() {
    const list = [];
    st.M.forEach((s, si) => { if (visible(s)) list.push(card(s, si, list.length)); });
    $('app').innerHTML = list.length ? list.join('') :
      `<div class="empty">${ico('empty')}<p>${st.M.length ? 'No subjects match your search or filter.' : 'No subjects yet.'}</p><button class="btn btn-primary edit-only" data-act="add-subject">${ico('plus')} Add subject</button></div>`;
    first = false;
    renderSheet();
    update();
  }

  function renderSheet() {
    if (st.cur == null) return;
    const si = st.M.findIndex((s) => s.id === st.cur);
    if (si < 0) return GT.closeSheet();
    const s = st.M[si], sb = $('sb'), top = sb.scrollTop;

    $('shh').innerHTML = `<span class="ic" style="--h:${hue(si)}">${ico(subIcon(s.n))}</span>
      <div class="shn"><h2 id="shT">${esc(s.n)}</h2><div class="cs"><div class="bar"><i id="shb"></i></div><small id="shc"></small></div></div>
      <div class="hact">
        <button class="btn-icon edit-only" data-a="es" data-s="${si}" aria-label="Rename subject" title="Rename subject"><span class="rn">Aa</span></button>
        <button class="btn-icon" data-a="et" data-s="${si}" aria-label="Toggle edit mode" title="Edit sections and items" aria-pressed="${$('sh').classList.contains('editing')}">${ico('edit')}</button>
        <button class="btn-icon danger edit-only" data-a="ds" data-s="${si}" aria-label="Delete subject" title="Delete subject">${ico('trash')}</button>
        <button class="btn-icon" data-close aria-label="Close">${ico('x')}</button>
      </div>`;

    const hasLinks = s.g.some((g) => g.its.some((i) => i.u));
    sb.innerHTML = (hasLinks ? `<p class="lkhint"><span class="lki">${ico('link')}</span>Items in blue with a link icon are links. Tap one to open it.</p>` : '') + s.g.map((g, gi) => {
      const key = s.id + ':' + gi, closed = st.closed.has(key);
      const done = g.its.filter((i) => st.S[i.id]).length;
      return `<section class="sec${closed ? ' closed' : ''}">
        <h4>
          <button class="sec-toggle" data-toggle="${key}" aria-expanded="${!closed}">${ico(secIcon(g.t))}<span class="t">${esc(g.t)}</span><span class="n">${done}/${g.its.length}</span><span class="car">${ico('down')}</span></button>
          <span class="sec-act edit-only-flex"><button class="pill" data-a="ai" data-s="${si}" data-g="${gi}">${ico('plus')}Item</button><button class="btn-icon" data-a="eg" data-s="${si}" data-g="${gi}" aria-label="Rename section">${ico('edit')}</button><button class="btn-icon danger" data-a="dg" data-s="${si}" data-g="${gi}" aria-label="Delete section">${ico('trash')}</button></span>
        </h4>
        <div class="items">${g.its.map((it, ii) => `<label class="${st.S[it.id] ? 'd' : ''}"><input type="checkbox" data-id="${it.id}"${st.S[it.id] ? ' checked' : ''}>
          <span class="tx">${it.u ? `<a class="lk" href="${esc(it.u)}" target="_blank" rel="noopener">${esc(it.l)}<span class="lki" aria-hidden="true">${ico('link')}</span><span class="sr">(opens link)</span></a>` : `<span>${esc(it.l)}</span>`}${it.c ? `<span class="ch">${esc(it.c)}</span>` : ''}</span>
          <span class="acts edit-only-flex"><button class="btn-icon" data-a="ei" data-s="${si}" data-g="${gi}" data-i="${ii}" aria-label="Edit item">${ico('edit')}</button><button class="btn-icon danger" data-a="di" data-s="${si}" data-g="${gi}" data-i="${ii}" aria-label="Delete item">${ico('trash')}</button></span></label>`).join('')}</div>
      </section>`;
    }).join('') + `<div class="add-sec"><button class="btn btn-soft btn-block btn-lg" data-a="ag" data-s="${si}">${ico('plus')} Add section</button></div>`;

    sb.scrollTop = top;
    update();
  }

  /* Update numbers and bars in place (keeps animations smooth, no re-render). */
  function update() {
    let T = 0, C = 0;
    $('app').querySelectorAll('.card').forEach((d) => {
      const s = st.M[+d.dataset.si]; if (!s) return;
      const [c, t] = st.count(s);
      d.querySelector('small').textContent = c + '/' + t;
      d.querySelector('.bar i').style.width = pct(c, t) + '%';
      d.classList.toggle('done', t > 0 && c === t);
    });
    st.M.forEach((s) => { const [c, t] = st.count(s); T += t; C += c; });
    $('ob').style.width = pct(C, T) + '%';
    $('ot').textContent = C + ' of ' + T + ' topics done';
    $('op').textContent = pct(C, T) + '%';
    if (st.cur != null) {
      const s = st.M.find((x) => x.id === st.cur);
      if (s && $('shc')) {
        const [c, t] = st.count(s);
        $('shc').textContent = c + '/' + t;
        $('shb').style.width = pct(c, t) + '%';
        $('sb').querySelectorAll('.sec').forEach((sec, gi) => {
          const g = s.g[gi]; if (g) sec.querySelector('.n').textContent = g.its.filter((i) => st.S[i.id]).length + '/' + g.its.length;
        });
      }
    }
  }

  GT.render = render;
  GT.renderSheet = renderSheet;
  GT.update = update;
})(window.GT = window.GT || {});
