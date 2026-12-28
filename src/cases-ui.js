// CFOP Trainer — Cross, triggers, F2L intuitivo, casos (F2L, OLL, PLL), fichas y práctica de memoria
const SETS = {
  f2l: { title: 'F2L', badge: 'F2L', col: '#30D158', intro: 'Junta una esquina blanca con su arista arriba y mételas juntas en su ranura. Todos los casos se muestran con la ranura de adelante a la derecha (verde con naranjo). Lo gris no importa.' },
  oll2: { title: 'OLL en 2 pasos', badge: 'O2', col: '#FFD60A', intro: 'Primero haces la cruz amarilla (punto, L o línea) y después orientas las esquinas (7 casos). Solo importa dónde está el amarillo.' },
  pll2: { title: 'PLL en 2 pasos', badge: 'P2', col: '#FF9F0A', intro: 'Primero ubicas las esquinas (faros o diagonal) y después las aristas (4 casos). Las flechas muestran a dónde va cada pieza.' },
  oll: { title: 'OLL completo', badge: 'OLL', col: '#FFD60A', intro: 'Los 57 casos para orientar la última capa en un solo paso. Apréndelos de a poco; los 7 de la cruz ya los conoces del método en 2 pasos.' },
  pll: { title: 'PLL completo', badge: 'PLL', col: '#FF9F0A', intro: 'Los 21 casos para terminar el cubo en un solo paso. Seis ya los conoces del método en 2 pasos.' },
};
const SET_ORDER = ['f2l', 'oll2', 'pll2', 'oll', 'pll'];
const FLASH_SETS = ['oll2', 'pll2', 'oll', 'pll'];
const F2L_TIPS = {
  'Arriba, con el blanco al costado': 'La esquina y la arista están arriba y el blanco de la esquina mira hacia un costado. Júntalas en un bloque y mételas juntas.',
  'Arriba, con el blanco hacia arriba': 'Con el blanco hacia arriba no se pueden meter directo: primero hay que separarlas o girar la esquina.',
  'Esquina arriba, arista en su lugar': 'La arista ya está en la ranura (bien o volteada). Sácala junto con la esquina o aprovéchala para emparejarlas.',
  'Esquina abajo, arista arriba': 'La esquina está en su ranura (bien o girada). Sácala junto con la arista o lleva la arista a su lado.',
  'Las dos en su lugar': 'Las dos piezas están en la ranura pero mal puestas. Hay que sacarlas y volver a meterlas bien.',
};
const PLL_TIPS = {
  Aa: 'Solo se mueven 3 esquinas; las aristas ya están bien. Busca los faros en un costado.',
  Ab: 'El espejo de Aa: solo se mueven 3 esquinas, en el otro sentido.',
  E: 'Solo esquinas, sin faros en ningún costado.',
  Ua: 'Solo se mueven 3 aristas. Hay una barra completa en un costado.',
  Ub: 'El espejo de Ua: 3 aristas en el otro sentido, con una barra completa en un costado.',
  H: 'Se intercambian las aristas opuestas: cada costado tiene el centro del color contrario.',
  Z: 'Se intercambian aristas vecinas de a pares.',
  T: 'Faros a un lado y bloques de 2 adelante y atrás.',
  F: 'Una barra completa de 3 en un costado y faros en el lado contrario.',
  Ja: 'Un bloque grande de 2×3 a un lado; se cambian una esquina y una arista vecinas.',
  Jb: 'El espejo de Ja: bloque grande de 2×3, con el intercambio al otro lado.',
  Ra: 'Faros en un costado y un bloque de 2 al lado.',
  Rb: 'El espejo de Ra.',
  V: 'Esquinas en diagonal y un bloque de 2 en una esquina.',
  Y: 'Esquinas en diagonal y dos bloques de 2 en una esquina.',
  Na: 'Todo cambia en diagonal: dos barras de 2 en lados opuestos.',
  Nb: 'El espejo de Na.',
  Ga: 'Ciclo de 3 esquinas y 3 aristas. Busca los faros y el bloque de 2.',
  Gb: 'Ciclo de 3 esquinas y 3 aristas (espejo de Ga).',
  Gc: 'Ciclo de 3 esquinas y 3 aristas.',
  Gd: 'Ciclo de 3 esquinas y 3 aristas (espejo de Gc).',
};
const caseById = {}; for (const c of CASES) caseById[c.id] = c;
const casesOf = set => CASES.filter(c => c.set === set);
const trigById = {}; for (const t of Logic.TRIGGERS) trigById[t.id] = t;
function caseTip(c) {
  if (c.set === 'f2l') return F2L_TIPS[c.group] || '';
  if (c.set === 'pll' || c.set === 'pll2') { const k = c.id.split('-')[1]; return PLL_TIPS[k] || (k === 'faros' ? 'Hay faros en un costado: dos esquinas iguales. Ponlos atrás y haz el T perm.' : 'Ningún costado tiene faros: las esquinas están cambiadas en diagonal.'); }
  if (c.mask === 'olledge') return 'Mira solo las aristas amarillas de arriba (las esquinas da lo mismo).';
  return `Grupo: ${c.group}. Fíjate en la forma que hace el amarillo arriba y en los costados.`;
}
const shortName = c => c.name.replace(/^OLL /, '');

// ---------- fichas de movimientos (con triggers entre paréntesis)
function tokHTML(alg, cls = '', start = 0) {
  return L.parseAlg(alg).map((m, i) => `<span class="tok ${cls}" data-tok="${start + i}">${pretty(L.moveToString(m))}</span>`).join('');
}
function groupedTokHTML(alg, start = 0) {
  let i = start, out = '';
  for (const g of L.segmentAlg(alg)) {
    const toks = g.moves.map(m => `<span class="tok" data-tok="${i++}">${pretty(m)}</span>`).join('');
    out += g.trigger ? `<span class="tgrp" title="${esc(g.trigger.name)}"><span class="par">(</span>${toks}<span class="par">)</span></span>` : toks;
  }
  return out;
}
function prettyParens(alg) { return pretty(L.algWithParens(alg)); }
function triggerChips(alg) {
  const seen = []; for (const g of L.segmentAlg(alg)) if (g.trigger && !seen.includes(g.trigger)) seen.push(g.trigger);
  if (!seen.length) return '';
  return `<div class="chips" style="justify-content:center">${seen.map(t => `<button class="chip sm" data-act="openTrigger" data-v="${t.id}">${esc(t.name)}</button>`).join('')}</div>`;
}
const usesOf = id => CASES.filter(c => L.segmentAlg(c.alg).some(g => g.trigger && g.trigger.id === id));

// ---------- reproductor 3D genérico (fichas, triggers y lecciones)
function demoOf() {
  if (ui.sub === 'case') {
    const c = caseById[ui.caseId], su = L.caseSetup(c);
    return { key: 'case:' + c.id, state: su.state, seq: L.parseAlg(su.full), mask: L.caseMask(c) };
  }
  if (ui.sub === 'trigger') {
    const t = trigById[ui.trigId], reps = ui.trigReps || 1;
    const seq = []; for (let r = 0; r < reps; r++) seq.push(...L.parseAlg(t.alg));
    return { key: 'trig:' + t.id + ':' + reps, state: L.solved(), seq, mask: null };
  }
  if (ui.sub === 'lesson') {
    const ls = F2L_LESSONS[ui.lesson];
    if (!ls.alg) return null;
    return { key: 'lesson:' + ui.lesson, state: L.caseState(ls.alg), seq: L.parseAlg(ls.alg), mask: 'f2l' };
  }
  return null;
}
function playerControls() {
  return `<div class="row" style="justify-content:center;gap:12px">
    <button class="iconbtn" style="background:var(--card2)" data-act="pFirst" aria-label="Al inicio">${ic('first', 20)}</button>
    <button class="iconbtn" style="background:var(--card2)" data-act="pPrev" aria-label="Paso anterior">${ic('back', 20)}</button>
    <button class="iconbtn" id="pPlay" style="width:60px;height:60px;background:var(--accent);color:#000" data-act="pPlay" aria-label="Reproducir">${ic('play', 24)}</button>
    <button class="iconbtn" style="background:var(--card2)" data-act="pNext" aria-label="Paso siguiente">${ic('chev', 20)}</button>
    <button class="iconbtn" style="background:var(--card2)" data-act="pLast" aria-label="Al final">${ic('last', 20)}</button>
  </div>`;
}
function playerSeq() { const d = demoOf(); return d ? d.seq : []; }
function playerStateAt(i) { const d = demoOf(); return L.applyAlg(d.state, d.seq.slice(0, i)); }
function playerMark(i) {
  ui.pi = i;
  document.querySelectorAll('#toks .tok').forEach(t => { const k = +t.dataset.tok; t.classList.toggle('done', k < i); t.classList.toggle('cur', k === i); });
  const b = $('#pPlay'); if (b) { b.innerHTML = ui.playing ? ic('pause', 24) : ic('play', 24); b.setAttribute('aria-label', ui.playing ? 'Pausar' : 'Reproducir'); }
}
function playerJump(i) {
  const d = demoOf(); if (!d) return;
  i = Math.max(0, Math.min(d.seq.length, i));
  ui.playing = false;
  getCube().setState(playerStateAt(i), d.mask);
  playerMark(i);
}
async function playerPlay() {
  const cube = getCube(), seq = playerSeq();
  if (ui.playing) { ui.playing = false; playerJump(ui.pi); return; }
  if (ui.pi >= seq.length) playerJump(0);
  ui.playing = true; playerMark(ui.pi);
  const start = ui.pi;
  const done = await cube.play(seq.slice(start), i => { if (ui.playing) playerMark(start + i); });
  if (done) { ui.playing = false; playerMark(seq.length); }
}
async function playerStep() {
  const seq = playerSeq(); if (ui.pi >= seq.length) return;
  ui.playing = false;
  const i = ui.pi; playerMark(i);
  const ok = await getCube().play([seq[i]]);
  if (ok) playerMark(i + 1);
}
function remember(kind, id, title) { db.last = { kind, id, title }; save(); }

// ---------- lista de casos
function viewSet() {
  const set = ui.set, info = SETS[set], list = casesOf(set);
  const groups = [];
  for (const c of list) { let g = groups.find(x => x.name === c.group); if (!g) groups.push(g = { name: c.group, items: [] }); g.items.push(c); }
  return `<div class="screen">
    ${navbar(ui.tab === 'aprender' ? 'Aprender' : 'Volver', `${list.length} casos`)}
    <h1>${info.title}</h1>
    <p class="muted" style="font-size:15px">${info.intro}</p>
    ${set === 'f2l' ? `<button class="btn tint" data-act="go" data-v="f2lint">${ic('book', 20)}Antes: F2L intuitivo</button>` : ''}
    ${FLASH_SETS.includes(set) ? `<button class="btn primary" data-act="flashSet" data-v="${set}">${ic('target', 20)}Practicar de memoria</button>` : ''}
    ${groups.map(g => `<div class="row"><p class="eyebrow">${esc(g.name)}</p><span class="sub num">${g.items.length}</span></div>
      <div class="thumbs">${g.items.map(c => `<button class="thumb" data-act="openCase" data-v="${c.id}" aria-label="${esc(c.name)}">${L.caseSVG(c, 92)}<span>${esc(shortName(c))}</span></button>`).join('')}</div>`).join('')}
  </div>${tabbar()}`;
}

// ---------- ficha de un caso
function viewCase() {
  const c = caseById[ui.caseId], su = L.caseSetup(c);
  const pre = su.pre ? L.parseAlg(su.pre).length : 0, n = L.parseAlg(c.alg).length;
  const toks = (su.pre ? tokHTML(su.pre, 'auf', 0) : '') + groupedTokHTML(c.alg, pre) + (su.post ? tokHTML(su.post, 'auf', pre + n) : '');
  const isLL = c.set !== 'f2l';
  return `<div class="screen wide" style="gap:14px">
    ${navbar(SETS[c.set].title)}
    ${caseStepper(c)}
    <div class="row" style="align-items:flex-end"><div class="col"><p class="eyebrow">${esc(c.group)}</p><h1>${esc(c.name)}</h1></div>${isLL ? `<div style="flex:none">${L.caseSVG(c, 76)}</div>` : ''}</div>
    <div class="split"><div class="col-a">
    <div class="card" style="gap:12px;padding-top:6px">
      <div class="cubebox" id="cubeMount"><span class="cube-hint">Arrastra para girar · ⏮ vuelve al inicio</span></div>
      <div class="toks" id="toks">${toks}</div>
      ${su.pre || su.post ? `<span class="muted xs center">Sin paréntesis y en gris: giros de U para alinear.</span>` : ''}
      ${playerControls()}
      ${triggerChips(c.alg)}
    </div></div><div class="col-b">
    <div class="card" style="gap:8px"><p class="eyebrow">Cómo reconocerlo</p><span style="font-size:15px">${esc(caseTip(c))}</span>
      ${c.alt ? `<p class="eyebrow" style="margin-top:6px">Alternativa</p><span class="alg">${prettyParens(c.alt)}</span>` : ''}</div>
    ${FLASH_SETS.includes(c.set) ? `<button class="btn tint" data-act="flashSet" data-v="${c.set}">${ic('target', 20)}Practicar ${esc(SETS[c.set].title)} de memoria</button>` : ''}
  </div></div></div>${tabbar()}`;
}
function casePos(c) { const l = casesOf(c.set); return `${l.indexOf(c) + 1} de ${l.length}`; }
function caseNeighbor(c, d) { const l = casesOf(c.set), i = l.indexOf(c) + d; return i >= 0 && i < l.length ? l[i] : null; }
function caseStepper(c) {
  const p = caseNeighbor(c, -1), n = caseNeighbor(c, 1);
  return `<div class="row" style="gap:8px;margin-top:-6px">
    <button class="btn sm" style="flex:1;justify-content:flex-start" data-act="caseStep" data-v="-1" ${p ? '' : 'disabled'} aria-label="Caso anterior">${ic('back', 18)}<span style="overflow:hidden;text-overflow:ellipsis">${p ? esc(shortName(p)) : 'Inicio'}</span></button>
    <span class="muted small num" style="flex:none">${casePos(c)}</span>
    <button class="btn sm" style="flex:1;justify-content:flex-end" data-act="caseStep" data-v="1" ${n ? '' : 'disabled'} aria-label="Caso siguiente"><span style="overflow:hidden;text-overflow:ellipsis">${n ? esc(shortName(n)) : 'Final'}</span>${ic('chev', 18)}</button>
  </div>`;
}
function stepCase(d) {
  const c = caseById[ui.caseId], nb = caseNeighbor(c, d); if (!nb) return;
  nav(() => { ui.caseId = nb.id; ui.demoKey = null; ui.playing = false; remember('case', nb.id, nb.name); window.scrollTo(0, 0); }, d > 0 ? 'push' : 'pop');
}
// deslizar a la izquierda o derecha en la ficha (fuera del cubo) cambia de caso
(() => {
  let sx = 0, sy = 0, st = 0, on = false;
  document.addEventListener('touchstart', e => {
    on = ui.sub === 'case' && !(e.target.closest && e.target.closest('.cube-vp')) && e.touches.length === 1;
    if (on) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!on || ui.sub !== 'case') return; on = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 50 && Date.now() - st < 700) stepCase(dx < 0 ? 1 : -1);
  }, { passive: true });
})();

// ---------- triggers
function viewTriggers() {
  const rows = L.TRIGGERS.map(t => {
    const n = usesOf(t.id).length;
    return `<button class="li" data-act="openTrigger" data-v="${t.id}"><span class="grow" style="gap:2px"><span style="font-weight:600">${esc(t.name)}</span><span class="sub alg">${pretty(t.alg)}</span></span><span class="sub num">${n ? `en ${n}` : ''}</span><span class="chev">${ic('chev', 18)}</span></button>`;
  }).join('');
  return `<div class="screen">
    ${navbar(ui.tab === 'aprender' ? 'Aprender' : 'Volver')}
    <h1>Triggers</h1>
    <p class="muted" style="font-size:15px">Secuencias cortas que se repiten dentro de muchos algoritmos. En las fichas aparecen entre paréntesis. Si las tienes en los dedos, aprender algoritmos nuevos es mucho más fácil: piensas en bloques y no en letras sueltas.</p>
    <div class="list">${rows}</div>
  </div>${tabbar()}`;
}
function viewTrigger() {
  const t = trigById[ui.trigId], reps = ui.trigReps || 1, ord = L.orderOf(t.alg);
  const uses = usesOf(t.id);
  let toks = '', k = 0;
  for (let r = 0; r < reps; r++) { toks += `<span class="tgrp"><span class="par">(</span>${L.parseAlg(t.alg).map(m => `<span class="tok" data-tok="${k++}">${pretty(L.moveToString(m))}</span>`).join('')}<span class="par">)</span></span>`; }
  return `<div class="screen wide" style="gap:14px">
    ${navbar('Triggers')}
    <div class="col"><p class="eyebrow">Trigger</p><h1>${esc(t.name)}</h1></div>
    <div class="split"><div class="col-a">
    <div class="card" style="gap:12px;padding-top:6px">
      <div class="cubebox" id="cubeMount"><span class="cube-hint">Parte del cubo armado</span></div>
      <div class="toks" id="toks">${toks}</div>
      ${playerControls()}
      <div class="seg" role="group" aria-label="Repeticiones"><button class="${reps === 1 ? 'on' : ''}" data-act="trigReps" data-v="1">Una vez</button><button class="${reps !== 1 ? 'on' : ''}" data-act="trigReps" data-v="${ord}">${ord} veces seguidas</button></div>
    </div></div><div class="col-b">
    <div class="card" style="gap:8px"><p class="eyebrow">Qué es</p><span style="font-size:15px">${esc(t.desc)}</span>
      <p class="eyebrow" style="margin-top:6px">Para practicar</p><span style="font-size:15px">Hazlo ${ord} veces seguidas con el cubo armado: vuelve a quedar armado. Repítelo hasta que te salga sin pensar y cada vez más fluido.</span></div>
    ${uses.length ? `<div class="row"><p class="eyebrow">Aparece en</p><span class="sub num">${uses.length} algoritmos</span></div>
      <div class="thumbs">${uses.slice(0, 18).map(c => `<button class="thumb" data-act="openCase" data-v="${c.id}">${L.caseSVG(c, 92)}<span>${esc(shortName(c))}</span></button>`).join('')}</div>
      ${uses.length > 18 ? `<span class="muted small center">y ${uses.length - 18} más</span>` : ''}` : ''}
  </div></div></div>${tabbar()}`;
}

// ---------- F2L intuitivo
const F2L_LESSONS = [
  { title: 'La idea del F2L', alg: "R U R'", text: ['En vez de armar la segunda capa pieza por pieza, juntas cada esquina blanca con su arista y las metes de una vez en su ranura.', 'Hay 4 ranuras, una entre cada par de centros de los costados. Aquí ves la de adelante a la derecha (verde con naranjo): el par ya está formado arriba y R U R′ lo baja a su lugar.'] },
  { title: 'Inserción básica', alg: "U R U' R'", text: ['Cuando la esquina y la arista están arriba, separadas y con sus colores mirando como en la animación, U R U′ R′ las junta y las mete en un solo movimiento.', 'Fíjate en la idea: R sube la ranura, U lleva la arista hasta la esquina y R′ baja el par ya armado.', 'Para la ranura del frente el espejo es U′ F′ U F.'] },
  { title: 'Primero júntalas', alg: "U' R U R' U2 R U' R'", text: ['Si las piezas están arriba pero no calzan, primero arma el par y después mételo.', 'El truco es usar la ranura vacía: la subes (R), giras arriba para que la arista quede junto a la esquina y la vuelves a bajar (R′). Así nunca rompes lo que ya armaste.', 'Después el par queda listo para una inserción normal.'] },
  { title: 'Blanco hacia arriba', alg: "R U2 R' U' R U R'", text: ['Si el blanco de la esquina mira hacia arriba no se puede meter directo.', 'Pon la esquina justo sobre su ranura y haz R U2 R′: la esquina gira y el blanco queda de lado, con la arista al lado listo para juntarse.'] },
  { title: 'Piezas atrapadas', alg: "R U R' U' R U R'", text: ['A veces la esquina o la arista quedó dentro de una ranura, mal puesta o en la ranura equivocada.', 'Sácala hacia arriba con un R U R′ (o el que corresponda a esa ranura) sin preocuparte de nada más, y después resuélvela como un caso normal.'] },
  { title: 'Las otras ranuras', alg: null, text: ['Todo lo anterior funciona igual en las 4 ranuras. Para la de adelante a la izquierda se usa L en vez de R (por ejemplo U′ L′ U L).', 'Al principio lo más fácil es girar el cubo completo (y) para dejar la ranura que vas a resolver adelante a la derecha. Con el tiempo aprenderás a resolverlas sin girar.'] },
  { title: 'Mirar hacia adelante', alg: null, text: ['Mientras resuelves un par, busca con la vista dónde están las piezas del siguiente. A esto se le llama "lookahead".', 'Es mejor ir lento y sin pausas que rápido y detenerse a buscar. Practica armadas completas a propósito lento, sin parar nunca los dedos.'] },
];
function viewF2LIntro() {
  const seen = db.lessons || {};
  return `<div class="screen">
    ${navbar(ui.tab === 'aprender' ? 'Aprender' : 'Volver', `${F2L_LESSONS.filter((_, i) => seen[i]).length} de ${F2L_LESSONS.length} vistas`)}
    <h1>F2L intuitivo</h1>
    <p class="muted" style="font-size:15px">Antes de memorizar los 41 casos, entiende cómo funciona el F2L. Con estas ideas puedes resolver cualquier par pensando, y los algoritmos después se aprenden solos.</p>
    <div class="list">${F2L_LESSONS.map((l, i) => `<button class="li" data-act="openLesson" data-v="${i}"><span class="badge" style="background:${seen[i] ? 'var(--green)' : 'var(--card2)'};color:${seen[i] ? '#000' : 'var(--muted)'}">${i + 1}</span><span class="grow" style="font-weight:600">${esc(l.title)}</span><span class="chev">${ic('chev', 18)}</span></button>`).join('')}</div>
    <button class="btn tint" data-act="openSet" data-v="f2l">Ver los 41 casos de F2L</button>
  </div>${tabbar()}`;
}
function viewLesson() {
  const i = ui.lesson, l = F2L_LESSONS[i], last = i === F2L_LESSONS.length - 1;
  return `<div class="screen wide" style="gap:14px">
    ${navbar('F2L intuitivo', `${i + 1} de ${F2L_LESSONS.length}`)}
    <div class="col"><p class="eyebrow">Lección ${i + 1}</p><h1>${esc(l.title)}</h1></div>
    <div class="${l.alg ? 'split' : 'col'}" style="gap:14px">${l.alg ? `<div class="col-a"><div class="card" style="gap:12px;padding-top:6px">
      <div class="cubebox" id="cubeMount"><span class="cube-hint">Lo gris no importa</span></div>
      <div class="toks" id="toks">${groupedTokHTML(l.alg)}</div>
      ${playerControls()}</div></div>` : ''}
    <div class="col-b"><div class="card" style="gap:10px">${l.text.map(p => `<span style="font-size:15px">${esc(p)}</span>`).join('')}</div>
    ${last ? `<button class="btn primary" data-act="openSet" data-v="f2l">Ver los 41 casos de F2L</button>` : `<button class="btn primary" data-act="nextLesson">Siguiente lección</button>`}
  </div></div></div>${tabbar()}`;
}

// ---------- práctica de memoria (OLL / PLL)
function flashSelected(set) {
  db.flashSel = db.flashSel || {};
  const all = casesOf(set).map(c => c.id);
  const sel = Array.isArray(db.flashSel[set]) ? db.flashSel[set].filter(id => caseById[id]) : all;
  return sel;
}
function setFlashSel(set, ids) { db.flashSel = db.flashSel || {}; db.flashSel[set] = ids; save(); }
function startFlash(set, ids, pool) {
  let list = (ids || flashSelected(set)).slice();
  pool = (pool || flashSelected(set)).filter(id => caseById[id] && caseById[id].set === set);
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  ui.fl = { set, ids: list, pool, i: 0, ok: 0, fails: [], revealed: false, done: false };
  prepFlash();
}
function prepFlash() { const f = ui.fl; f.k = ui.flashRot === false ? 0 : Math.floor(Math.random() * 4); f.revealed = false; f.guess = null; }
const flashNames = () => db.settings.flashName !== false;
// Nombre corto para los botones de "¿Qué caso es?"
function optLabel(c) {
  if (c.set === 'pll') return c.id.split('-')[1];
  if (c.set === 'pll2') return { faros: 'Faros (T)', diagonal: 'Diagonal (Y)' }[c.id.split('-')[1]] || c.id.split('-')[1];
  if (c.set === 'oll') return c.name.replace(/^OLL /, '').replace(' · ', ' ');
  return c.name;
}
// Las opciones son solo los casos que elegiste practicar (los quitados no aparecen)
function nameOptions(set, pool) {
  const inPool = new Set(pool && pool.length ? pool : casesOf(set).map(c => c.id));
  const opts = casesOf(set).filter(c => inPool.has(c.id));
  const groups = [];
  for (const c of opts) { let g = groups.find(x => x.name === c.group); if (!g) groups.push(g = { name: c.group, items: [] }); g.items.push(c); }
  return `<div class="card" style="gap:10px"><div class="row"><h2>¿Qué caso es?</h2><span class="muted small num">${opts.length} opciones</span></div>
    ${groups.map(g => `<p class="eyebrow" style="margin-top:2px">${esc(g.name)}</p><div class="namegrid${set === 'oll' ? ' dense' : ''}">${g.items.map(c => `<button class="chip namechip" data-act="flashGuess" data-v="${c.id}">${esc(optLabel(c))}</button>`).join('')}</div>`).join('')}
    <button class="btn ghost" style="align-self:center" data-act="flashSkipName">No sé el nombre · ver el algoritmo</button></div>`;
}
// En OLL basta girar la capa de arriba (U). En PLL eso cambiaría el caso respecto de los centros
// (las flechas saldrían todas cruzadas), así que en PLL se gira el dibujo completo, como mirar el cubo desde otro lado (y).
const isPllCase = c => c.set === 'pll' || c.set === 'pll2';
function flashState() {
  const f = ui.fl, c = caseById[f.ids[f.i]], st = L.caseSetup(c).state;
  if (isPllCase(c)) return st;
  return f.k ? L.applyAlg(st, ['', 'U', 'U2', "U'"][f.k]) : st;
}
// Movimientos previos para dejar el caso como en el algoritmo
function flashPre(c) {
  const f = ui.fl, su = L.caseSetup(c);
  if (isPllCase(c)) return [f.k ? L.invertAlg(['', 'y', 'y2', "y'"][f.k]) : '', su.pre].filter(Boolean).join(' ');
  return L.simplify([f.k ? L.invertAlg(['', 'U', 'U2', "U'"][f.k]) : '', su.pre].filter(Boolean).join(' '));
}
function viewFlash() {
  const f = ui.fl;
  if (!f) {
    const set = ui.flashSet || 'oll2', list = casesOf(set), sel = new Set(flashSelected(set));
    const allOn = sel.size === list.length;
    const last = (db.flash || []).filter(x => x.set === set).slice(-1)[0];
    const groups = [];
    for (const c of list) { let g = groups.find(x => x.name === c.group); if (!g) groups.push(g = { name: c.group, items: [] }); g.items.push(c); }
    return `<div class="screen">
      ${navbar('Volver')}
      <h1>Practicar de memoria</h1>
      <p class="muted" style="font-size:15px">Elige los casos que quieres practicar. Verás solo el dibujo de cada uno, haces el algoritmo de memoria en tu cubo y después lo compruebas.</p>
      <div class="seg" role="group" aria-label="Casos">${FLASH_SETS.map(s2 => `<button class="${set === s2 ? 'on' : ''}" data-act="flashCfg" data-k="set" data-v="${s2}">${{ oll2: 'OLL 2 pasos', pll2: 'PLL 2 pasos', oll: 'OLL', pll: 'PLL' }[s2]}</button>`).join('')}</div>
      <div class="list">
        <label class="li"><span class="grow" style="gap:2px"><span style="font-weight:600">Incluir todos</span><span class="sub">${list.length} casos de ${esc(SETS[set].title)}</span></span><input type="checkbox" class="switch" data-ch="flashAll" ${allOn ? 'checked' : ''} aria-label="Incluir todos los casos"></label>
        <label class="li"><span class="grow" style="gap:2px"><span>Adivinar el nombre primero</span><span class="sub">Eliges qué caso es entre los que marcaste, antes de ver el algoritmo</span></span><input type="checkbox" class="switch" data-ch="flashName" ${flashNames() ? 'checked' : ''} aria-label="Adivinar el nombre primero"></label>
        <label class="li"><span class="grow" style="gap:2px"><span>Girar el dibujo al azar</span><span class="sub">Para reconocer el caso desde cualquier lado</span></span><input type="checkbox" class="switch" data-ch="flashRot" ${ui.flashRot === false ? '' : 'checked'} aria-label="Girar el dibujo al azar"></label>
      </div>
      <p class="muted small" style="margin-top:-6px">Toca un caso para sacarlo o agregarlo. Los marcados en azul entran en la práctica.</p>
      ${groups.map(g => { const gOn = g.items.every(c => sel.has(c.id)); return `<div class="row"><p class="eyebrow">${esc(g.name)}</p><button class="btn ghost" style="min-height:32px;font-size:14px" data-act="flashGroup" data-v="${esc(g.name)}">${gOn ? 'Quitar grupo' : 'Marcar grupo'}</button></div>
        <div class="thumbs">${g.items.map(c => `<button class="thumb ${sel.has(c.id) ? 'sel' : 'off'}" data-act="flashToggle" data-v="${c.id}" aria-pressed="${sel.has(c.id)}" aria-label="${esc(c.name)}">${sel.has(c.id) ? `<span class="selmark">${ic('check', 14, 3)}</span>` : ''}${L.caseSVG(c, 92)}<span>${esc(shortName(c))}</span></button>`).join('')}</div>`; }).join('')}
      ${last ? `<p class="muted small center">Última vez en ${esc(SETS[set].title)}: ${last.ok} de ${last.total}</p>` : ''}
      <div class="sticky-start"><button class="btn primary big" data-act="flashStart" ${sel.size ? '' : 'disabled'}>${sel.size ? `Empezar · ${sel.size} ${sel.size === 1 ? 'caso' : 'casos'}` : 'Elige al menos un caso'}</button></div>
    </div>${tabbar()}`;
  }
  if (f.done) {
    const fails = f.fails.map(id => caseById[id]);
    return `<div class="screen">
      ${navbar('Volver')}
      <p class="eyebrow">Resultado · ${esc(SETS[f.set].title)}</p><h1 class="num">${f.ok} de ${f.ids.length}</h1>
      <div class="bar"><i style="width:${f.ok / f.ids.length * 100}%"></i></div>
      ${f.named ? `<div class="grid2"><div class="stat"><span>Nombres acertados</span><b class="num">${f.nameOk} de ${f.named}</b></div><div class="stat"><span>Algoritmos recordados</span><b class="num">${f.ok} de ${f.ids.length}</b></div></div>` : ''}
      ${f.nameFails && f.nameFails.length ? `<div class="card"><p class="eyebrow">Te confundiste de nombre</p><div class="thumbs">${f.nameFails.map(id => caseById[id]).map(c => `<button class="thumb" data-act="openCase" data-v="${c.id}">${L.caseSVG(c, 92)}<span>${esc(shortName(c))}</span></button>`).join('')}</div></div>` : ''}
      ${fails.length ? `<div class="card"><p class="eyebrow">No los recordaste</p><div class="thumbs">${fails.map(c => `<button class="thumb" data-act="openCase" data-v="${c.id}">${L.caseSVG(c, 92)}<span>${esc(shortName(c))}</span></button>`).join('')}</div><span class="muted small">Toca uno para ver su ficha.</span></div>
        <button class="btn primary" data-act="flashFails">Practicar solo esos (${fails.length})</button>`
      : `<div class="banner">${ic('check', 22, 2.2)}<span>¡Los recordaste todos!</span></div>`}
      <button class="btn" data-act="flashAgain">Otra ronda</button>
    </div>`;
  }
  const c = caseById[f.ids[f.i]], su = L.caseSetup(c), isPll = c.set === 'pll' || c.set === 'pll2';
  const svg = L.topSVG(flashState(), L.caseMask(c), 260, isPll);
  const head = `${navbar('Salir', `${f.i + 1} de ${f.ids.length} · ${f.ok} bien`)}<div class="bar"><i style="width:${f.i / f.ids.length * 100}%"></i></div>`;
  let reveal = '';
  if (f.revealed) {
    const guessed = f.guess && f.guess !== 'skip' ? caseById[f.guess] : null;
    const verdict = f.guess === 'skip' ? `<div class="banner" style="background:rgba(142,142,147,.14);border-color:rgba(142,142,147,.35)"><span>Era <b>${esc(c.name)}</b>.</span></div>`
      : guessed ? (guessed.id === c.id ? `<div class="banner" style="background:rgba(48,209,88,.14);border-color:rgba(48,209,88,.4)"><span style="color:var(--green);display:flex">${ic('check', 22, 2.4)}</span><span><b>¡Correcto!</b> Es ${esc(c.name)}.</span></div>`
        : `<div class="banner" style="background:rgba(255,69,58,.12);border-color:rgba(255,69,58,.4)"><span style="color:var(--red);display:flex">${ic('x', 22, 2.4)}</span><span>Elegiste ${esc(guessed.name)}, pero es <b>${esc(c.name)}</b>.</span></div>`) : '';
    const pre = flashPre(c);
    reveal = verdict + `<div class="card" style="gap:10px">
      <div class="row"><h2>${esc(c.name)}</h2><button class="btn ghost" style="min-height:36px;font-size:15px" data-act="openCase" data-v="${c.id}">Ficha</button></div>
      <div class="toks">${pre ? tokHTML(pre, 'auf') : ''}${groupedTokHTML(c.alg)}${su.post ? tokHTML(su.post, 'auf') : ''}</div>
      ${pre ? `<span class="muted xs center">En gris: el giro previo para dejar el caso como en el algoritmo (y gira el cubo completo; U, solo la capa de arriba).</span>` : ''}</div>
      <div class="grid2"><button class="btn" style="color:var(--red);min-height:56px" data-act="flashGrade" data-v="0">${ic('x', 20)}No lo recordé</button>
        <button class="btn primary" data-act="flashGrade" data-v="1">${ic('check', 20, 2.2)}Lo recordé</button></div>`;
  }
  return `<div class="screen wide" style="gap:14px">${head}
    <p class="eyebrow">${esc(SETS[f.set].title)}</p>
    <div class="split"><div class="col-a">
    <div class="card" style="align-items:center;padding:22px 12px"><div class="flashsvg" style="${isPll && f.k ? `transform:rotate(${f.k * 90}deg)` : ''}">${svg}</div><span class="muted xs">Vista desde arriba · el lado de abajo del dibujo es tu frente</span></div>
    </div><div class="col-b">
    ${f.revealed ? reveal : flashNames() ? nameOptions(f.set, f.pool) : `<span class="muted small center">Hazlo de memoria en tu cubo. Cuando termines, compruébalo.</span><button class="btn primary big" data-act="flashReveal">Ver el algoritmo</button>`}
  </div></div></div>`;
}

// ---------- Cross
function viewCrossInfo() {
  const tips = [
    ['La meta', 'Armar la cruz blanca abajo, con cada arista alineada con el centro de su color. Una buena cruz se hace en 8 movimientos o menos.'],
    ['Planifica en la inspección', 'Ubica las 4 aristas blancas antes de girar e intenta planificar la cruz completa. Al principio, con 2 aristas está bien.'],
    ['Hazla abajo, directo', 'No la armes arriba para después darla vuelta: acostúmbrate a resolverla en la cara de abajo, mirando de reojo.'],
    ['El orden importa', 'Parte por las aristas que se resuelven en 1 o 2 movimientos y cuida que las siguientes no desarmen las anteriores. Si dos quedan cambiadas entre sí, gira D y arregla una.'],
  ];
  const s = crossStats();
  return `<div class="screen">
    ${navbar('Aprender')}
    <h1>Cross</h1>
    ${tips.map(([h, p], i) => `<div class="card" style="gap:6px"><p class="eyebrow">${i + 1} · ${h}</p><span style="font-size:15px">${p}</span></div>`).join('')}
    ${s ? `<div class="grid3"><div class="stat"><span>Cruces</span><b class="num">${s.n}</b></div><div class="stat"><span>Tiempo prom.</span><b class="num">${L.fmtTime(s.ms)}</b></div><div class="stat"><span>Mov. extra</span><b class="num">${s.extra === null ? '—' : '+' + s.extra.toFixed(1).replace('.', ',')}</b></div></div>` : ''}
    <button class="btn primary" data-act="goCross">Entrenar la cruz</button>
  </div>${tabbar()}`;
}
function crossStats() {
  const l = db.cross.slice(-12); if (!l.length) return null;
  const ms = l.reduce((a, b) => a + b.ms, 0) / l.length;
  const wu = l.filter(x => x.used); const extra = wu.length ? wu.reduce((a, b) => a + (b.used - b.opt), 0) / wu.length : null;
  return { n: db.cross.length, ms, extra };
}
function newCross() {
  const lvl = ui.cxLvl || 'todas';
  const r = L.crossScramble(lvl);
  ui.cx = { scr: r.scr, st: r.st, opt: r.opt, phase: 'ready', used: null, sols: null, saved: false };
}
function viewCross() {
  if (!ui.cx) newCross();
  const x = ui.cx, lvl = ui.cxLvl || 'todas';
  const scrCard = `<div class="card" style="gap:8px"><div class="row"><p class="eyebrow">Mezcla</p><span class="muted xs">Amarillo arriba · verde al frente</span></div><span class="alg num scr">${pretty(x.scr)}</span></div>`;
  if (x.phase === 'ready') {
    const s = crossStats();
    return `<div class="screen" style="gap:14px">
      ${navbar('Volver')}
      <h1>Entrenar la cruz</h1>
      <div class="seg" role="group" aria-label="Dificultad">${[['todas', 'Todas'], ['facil', 'Fácil'], ['normal', 'Normal'], ['dificil', 'Difícil']].map(([v, l]) => `<button class="${lvl === v ? 'on' : ''}" data-act="cxLvl" data-v="${v}">${l}</button>`).join('')}</div>
      <span class="muted small">${{ todas: 'Mezclas al azar.', facil: 'Cruces de 4 movimientos o menos.', normal: 'Cruces de 5 o 6 movimientos.', dificil: 'Cruces de 7 u 8 movimientos.' }[lvl]}</span>
      ${scrCard}
      <button class="btn primary big" data-act="cxInsp">Ya mezclé · empezar inspección</button>
      <button class="btn ghost" style="align-self:center" data-act="cxNew">${ic('shuffle', 18)}Otra mezcla</button>
      ${s ? `<div class="grid3"><div class="stat"><span>Cruces</span><b class="num">${s.n}</b></div><div class="stat"><span>Tiempo prom.</span><b class="num">${L.fmtTime(s.ms)}</b></div><div class="stat"><span>Mov. extra</span><b class="num">${s.extra === null ? '—' : '+' + s.extra.toFixed(1).replace('.', ',')}</b></div></div><span class="muted xs">Promedios de tus últimas 12 cruces. "Mov. extra" es cuántos movimientos usas de más respecto de la solución más corta.</span>` : ''}
    </div>`;
  }
  if (x.phase === 'insp') {
    return `<button class="timer-full insp" data-act="cxGo" aria-label="Empezar a armar"><span class="eyebrow">Inspección</span><b class="timer-big" data-countdown="${x.inspStart}">15</b><span class="muted small" style="max-width:300px;text-align:center">Busca las 4 aristas blancas y planifica la cruz. Toca la pantalla para empezar a armar (a los 15 s parte solo).</span></button>`;
  }
  if (x.phase === 'run') {
    return `<button class="timer-full" data-act="cxStop" aria-label="Terminé la cruz"><b class="timer-big" data-since="${x.t0}">0,00</b><span class="muted small">Toca la pantalla al terminar la cruz</span></button>`;
  }
  // done
  const used = x.used == null ? x.opt : x.used;
  return `<div class="screen" style="gap:14px">
    ${navbar('Volver')}
    <div class="row"><h1>Cruz lista</h1><b class="num" style="font-size:34px;font-weight:300">${L.fmtTime(x.ms)}</b></div>
    ${x.sols ? '' : `<div class="card" style="gap:10px"><span>¿Cuántos movimientos usaste?</span>
      <div class="row" style="justify-content:center;gap:16px"><button class="iconbtn" style="background:var(--card2)" data-act="cxUsed" data-v="-1" aria-label="Menos">${ic('minus', 22)}</button><b class="num" style="font-size:40px;min-width:60px;text-align:center">${used}</b><button class="iconbtn" style="background:var(--card2)" data-act="cxUsed" data-v="1" aria-label="Más">${ic('plus', 22)}</button></div>
      <span class="muted xs center">Cuenta cada giro de cara como uno (R2 también cuenta uno).</span></div>
      <button class="btn primary" data-act="cxReveal">Ver la solución más corta</button>`}
    ${x.sols ? `<div class="card" style="gap:10px;padding-top:6px">
      <div class="cubebox sm" id="cubeMount"></div>
      <span class="muted xs center" style="margin-top:-6px">Vista desde abajo, para ver la cruz blanca</span>
      <div class="row"><p class="eyebrow">Solución más corta</p><span class="small" style="color:var(--accent);font-weight:600">${x.opt} movimientos${x.used != null ? ` · tú ${x.used}` : ''}</span></div>
      ${x.sols.map((s, i) => `<button class="li" style="padding:6px 0" data-act="cxPlay" data-v="${i}"><span class="toks" style="justify-content:flex-start;flex:1">${tokHTML(s)}</span><span class="chev">${ic('play', 16)}</span></button>`).join('')}
      <span class="muted xs">Toca una solución para verla en 3D sobre tu mezcla.</span></div>
      <button class="btn primary" data-act="cxNext">Siguiente mezcla</button>` : ''}
  </div>`;
}
function saveCross() {
  const x = ui.cx; if (!x || x.saved || x.ms == null) return;
  db.cross.push({ at: Date.now(), ms: x.ms, opt: x.opt, used: x.used == null ? null : x.used, scr: x.scr });
  if (db.cross.length > 500) db.cross = db.cross.slice(-500);
  x.saved = true; save();
}


// ---------- montaje del cubo según la pantalla
function setupCubeFor() {
  const cube = getCube();
  const d = demoOf();
  if (d) {
    cube.setBaseView(-28, -36);
    if (ui.demoKey !== d.key) { ui.demoKey = d.key; ui.pi = 0; ui.playing = false; }
    playerJump(ui.pi || 0);
  } else if (ui.sub === 'cross' && ui.cx && ui.cx.sols) {
    cube.setBaseView(30, -36);
    if (!ui.cx.cubeReady) { cube.setState(ui.cx.st, 'cross'); ui.cx.cubeReady = true; }
  } else {
    if (cube.rx0 !== -28) cube.setBaseView(-28, -36);
    if (cube.mask) cube.setState(cube.state, null);
  }
}

// ---------- relojes en vivo
setInterval(() => {
  document.querySelectorAll('[data-since]').forEach(el => { el.textContent = L.fmtTime(performance.now() - +el.dataset.since); });
  document.querySelectorAll('[data-countdown]').forEach(el => {
    const left = 15 - Math.floor((performance.now() - +el.dataset.countdown) / 1000);
    el.textContent = String(Math.max(0, left));
    if (left <= 0 && ui.cx && ui.cx.phase === 'insp') actions2.cxGo();
  });
}, 50);

const actions2 = {
  openSet: el => { ui.set = el.dataset.v; remember('set', ui.set, SETS[ui.set].title); go('set'); },
  openCase: el => { ui.caseId = el.dataset.v; const c = caseById[ui.caseId]; remember('case', c.id, c.name); go('case'); },
  openTrigger: el => { ui.trigId = el.dataset.v; ui.trigReps = 1; go('trigger'); },
  trigReps: el => { ui.trigReps = +el.dataset.v; render(); },
  openLesson: el => { ui.lesson = +el.dataset.v; db.lessons = db.lessons || {}; db.lessons[ui.lesson] = true; remember('lesson', ui.lesson, F2L_LESSONS[ui.lesson].title); go('lesson'); },
  nextLesson: () => {
    nav(() => { ui.lesson++; db.lessons = db.lessons || {}; db.lessons[ui.lesson] = true; remember('lesson', ui.lesson, F2L_LESSONS[ui.lesson].title); window.scrollTo(0, 0); }, 'push');
  },
  caseStep: el => stepCase(+el.dataset.v),
  pFirst: () => playerJump(0),
  pLast: () => playerJump(playerSeq().length),
  pPrev: () => playerJump((ui.pi || 0) - 1),
  pNext: () => playerStep(),
  pPlay: () => playerPlay(),
  flashSet: el => { ui.flashSet = el.dataset.v; ui.fl = null; go('flash'); },
  flashCfg: el => { ui.flashSet = el.dataset.v; render(); },
  flashToggle: el => {
    const set = ui.flashSet, id = el.dataset.v, sel = flashSelected(set);
    setFlashSel(set, sel.includes(id) ? sel.filter(x => x !== id) : casesOf(set).map(c => c.id).filter(x => x === id || sel.includes(x)));
    render();
  },
  flashGroup: el => {
    const set = ui.flashSet, g = el.dataset.v, ids = casesOf(set).filter(c => c.group === g).map(c => c.id), sel = flashSelected(set);
    const allIn = ids.every(id => sel.includes(id));
    setFlashSel(set, casesOf(set).map(c => c.id).filter(x => allIn ? sel.includes(x) && !ids.includes(x) : sel.includes(x) || ids.includes(x)));
    render();
  },
  flashStart: () => { startFlash(ui.flashSet || 'oll2'); render(); window.scrollTo(0, 0); },
  flashReveal: () => { ui.fl.revealed = true; render(); },
  flashGuess: el => {
    const f = ui.fl, id = el.dataset.v, right = id === f.ids[f.i];
    f.guess = id; f.named = (f.named || 0) + 1;
    if (right) f.nameOk = (f.nameOk || 0) + 1; else (f.nameFails = f.nameFails || []).push(f.ids[f.i]);
    f.revealed = true; render();
  },
  flashSkipName: () => { const f = ui.fl; f.guess = 'skip'; f.named = (f.named || 0) + 1; (f.nameFails = f.nameFails || []).push(f.ids[f.i]); f.revealed = true; render(); },
  flashGrade: el => {
    const f = ui.fl, ok = el.dataset.v === '1';
    if (ok) f.ok++; else f.fails.push(f.ids[f.i]);
    f.i++;
    if (f.i >= f.ids.length) {
      f.done = true;
      db.flash = (db.flash || []).concat({ at: Date.now(), set: f.set, ok: f.ok, total: f.ids.length, names: f.named ? f.nameOk || 0 : null }).slice(-200);
      save();
    } else prepFlash();
    render(); window.scrollTo(0, 0);
  },
  flashAgain: () => { startFlash(ui.fl.set); render(); window.scrollTo(0, 0); },
  flashFails: () => { startFlash(ui.fl.set, ui.fl.fails, ui.fl.pool); render(); window.scrollTo(0, 0); },
  goCross: () => { ui.cx = null; go('cross'); },
  cxLvl: el => { ui.cxLvl = el.dataset.v; newCross(); render(); },
  cxNew: () => { newCross(); render(); },
  cxInsp: () => { ui.cx.phase = 'insp'; ui.cx.inspStart = performance.now(); render(); },
  cxGo: () => { const x = ui.cx; if (!x || x.phase !== 'insp') return; x.phase = 'run'; x.t0 = performance.now(); suppressClickUntil = Date.now() + 250; render(); },
  cxStop: () => { const x = ui.cx; x.ms = Math.round(performance.now() - x.t0); x.phase = 'done'; x.used = null; suppressClickUntil = Date.now() + 350; render(); },
  cxUsed: el => { const x = ui.cx; x.used = Math.max(1, Math.min(30, (x.used == null ? x.opt : x.used) + +el.dataset.v)); render(); },
  cxReveal: () => { const x = ui.cx; if (x.used == null) x.used = x.opt; x.sols = L.CROSS.solutions(x.st, 3); x.cubeReady = false; saveCross(); render(); },
  cxPlay: async el => {
    const x = ui.cx, cube = getCube();
    cube.setState(x.st, 'cross'); cube.resetView(true);
    await new Promise(r => setTimeout(r, 350));
    cube.play(x.sols[+el.dataset.v]);
  },
  cxNext: () => { saveCross(); newCross(); render(); window.scrollTo(0, 0); },
};
