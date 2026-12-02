/* Icon paths (24x24 stroke icons) and helpers that pick an icon for a subject or section. */
(function (GT) {
const P={
os:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
cpu:'<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
net:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
code:'<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
inf:'<path d="M12 12c-2-2.5-4-4-6-4a4 4 0 0 0 0 8c2 0 4-1.5 6-4zm0 0c2 2.5 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.5-6 4z"/>',
term:'<path d="m4 17 6-6-6-6M12 19h8"/>',
tree:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M5 16v-3h14v3M12 13V8"/>',
route:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h6a3 3 0 0 1 3 3v6"/>',
gate:'<path d="M4 5h7a7 7 0 0 1 0 14H4z"/><path d="M1 9h3M1 15h3M18 12h4"/>',
db:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
shapes:'<path d="M8.3 10a.7.7 0 0 1-.6-1L11.4 3a.7.7 0 0 1 1.2 0l3.7 6a.7.7 0 0 1-.6 1z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>',
grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
dice:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r=".8"/><circle cx="15.5" cy="15.5" r=".8"/><circle cx="15.5" cy="8.5" r=".8"/><circle cx="8.5" cy="15.5" r=".8"/>',
int:'<path d="M10 21c1.5 0 2-.8 2-3V6c0-2.2.5-3 2-3"/><path d="M8 12h7"/>',
bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
clip:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4"/>',
note:'<path d="M4 4a2 2 0 0 1 2-2h12v20H6a2 2 0 0 1-2-2zM4 18a2 2 0 0 1 2-2h12M9 7h5"/>',
book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M6.5 17H20v4H6.5a2.5 2.5 0 0 1 0-4z"/>',
play:'<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>',
list:'<path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>',
timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6"/>',
link:'<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
chev:'<path d="m9 6 6 6-6 6"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>'};
const ico=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[k]||P.book}</svg>`;
const subIcon=n=>{n=n.toLowerCase();return/operating/.test(n)?'os':/organi[sz]ation|architecture/.test(n)?'cpu':/network/.test(n)?'net':/compiler/.test(n)?'code':/theory of comp|automata/.test(n)?'inf':/\bc programming|programming/.test(n)?'term':/data structure/.test(n)?'tree':/algorithm/.test(n)?'route':/digital|logic/.test(n)?'gate':/database|dbms/.test(n)?'db':/discrete/.test(n)?'shapes':/linear|matri/.test(n)?'grid':/probab|statist/.test(n)?'dice':/calcul/.test(n)?'int':/aptitude/.test(n)?'bulb':/mock|test/.test(n)?'clip':/note/.test(n)?'note':'book'};
const secIcon=t=>{t=t.toLowerCase();return/video|lecture|nptel/.test(t)?'play':/textbook|book/.test(t)?'book':/previous gate papers|paper/.test(t)?'file':/pyq/.test(t)?'list':/test|mock/.test(t)?'timer':'link'};
P.edit='<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>';
P.plus='<path d="M12 5v14M5 12h14"/>';
P.search='<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>';
P.trash='<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/>';
P.restore='<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>';
P.down='<path d="m6 9 6 6 6-6"/>';
P.empty='<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8.5 11h5"/>';
GT.icons = { P, ico, subIcon, secIcon };
})(window.GT = window.GT || {});
