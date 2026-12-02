/* App state + persistence. Storage keys are unchanged from earlier versions, so saved progress carries over. */
(function (GT) {
  const { Y, G, PQ, L, O, D } = GT.res;
  const { dec, cap } = GT.u;
  const KEY = 'gatetrk', MK = 'gatetrk_m', TK = 'gatetrk_t', HK = 'gatetrk_h';

  const nm = { v: 'YouTube videos', r: 'Revision &amp; PYQs video solution', n: 'NPTEL lectures' };

  /* Turn one raw subject row from resources.js into a flat list of {l,u,c} items for group key k. */
  function items(sub, k) {
    const d = sub[2], a = d[k] || [], out = [];
    if (k === 'p') { if (d.p) out.push({ l: 'Topic-wise PYQs (GO PDFs)', u: PQ }); return out; }
    a.forEach((e, i) => {
      let l, u, c;
      if (k === 'f' || k === 'g') { l = GT.u.cap(decodeURIComponent(e.split('/')[1]).replace(/[-_]/g, ' ')); u = G + e; }
      else if (k === 'b') { l = e[0]; u = ''; c = e[1]; }
      else if (Array.isArray(e)) { l = e[0]; u = e[1] && (e[1].startsWith('http') ? e[1] : Y + e[1]); }
      else { l = nm[k] + (a.length > 1 ? ' ' + (i + 1) : ''); u = e.startsWith('http') ? e : Y + e; }
      out.push({ l, u, c });
    });
    return out;
  }

  const defaults = () => D.map((s, si) => ({
    id: 's' + si, n: dec(s[0]), ic: s[1],
    g: O.map((k) => ({
      t: dec((s[2].o && s[2].o[k]) || L[k]),
      its: items(s, k).map((it, i) => ({ id: si + k + i, l: dec(it.l), u: it.u || '', c: dec(it.c || '') })),
    })).filter((g) => g.its.length),
  }));

  const st = {
    S: {},            // ticked item ids
    M: null,          // the subject model
    Q: '',            // search text
    F: 'all',         // filter: all | active | done
    cur: null,        // id of the open subject
    closed: new Set(),// collapsed sections ("subjectId:groupIndex")
  };

  try { st.S = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  try { st.M = JSON.parse(localStorage.getItem(MK) || 'null'); } catch (e) {}
  if (!Array.isArray(st.M)) st.M = defaults();

  st.save = () => { try { localStorage.setItem(KEY, JSON.stringify(st.S)); localStorage.setItem(MK, JSON.stringify(st.M)); } catch (e) {} };
  st.defaults = defaults;
  st.count = (s) => { const ids = s.g.flatMap((g) => g.its.map((i) => i.id)); return [ids.filter((i) => st.S[i]).length, ids.length]; };
  st.snapshot = () => JSON.stringify({ S: st.S, M: st.M });
  st.restore = (snap) => { const o = JSON.parse(snap); st.S = o.S; st.M = o.M; st.save(); };
  st.theme = { get: () => { try { return localStorage.getItem(TK) || 'light'; } catch (e) { return 'light'; } }, set: (v) => { try { localStorage.setItem(TK, v); } catch (e) {} } };

  const DH = { t: 'My GATE CSE Study Planner', s: 'Tick it off, one topic at a time. Your progress and edits stay saved on this device.' };
  st.head = { t: DH.t, s: DH.s };
  try { const h = JSON.parse(localStorage.getItem(HK) || 'null'); if (h) { if (typeof h.t === 'string') st.head.t = h.t; if (typeof h.s === 'string') st.head.s = h.s; } } catch (e) {}
  st.saveHead = () => { try { localStorage.setItem(HK, JSON.stringify(st.head)); } catch (e) {} };
  st.defaultHead = DH;

  GT.state = st;
})(window.GT = window.GT || {});
