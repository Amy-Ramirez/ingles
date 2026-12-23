/* Hábito: scroll de inglés, serie diaria, examen semanal, racha con comodín y trucos para el móvil.
   Se carga antes que app.js: aquí solo hay funciones que usan S, day(), ERRORS… cuando ya existen. */

// ================= ajustes que puedes tocar =================
const MIN_CARDS = 10;      // tarjetas del scroll que cuentan como "día hecho" (unos 2–3 min)
const PASS = 70;           // nota para aprobar el examen semanal
const EXAM_GRACE = 2;      // días de margen después del día de examen
const HOURS_B2 = 200;      // horas guiadas orientativas de B1 a B2 (Cambridge); C1 está en clase.js
const APP_URL = 'amy-ramirez.github.io/ingles/';
const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// Orden barajado pero estable: la misma pregunta sale siempre en el mismo orden dentro de una pantalla
function ordOf(n, seed) {
  let h = 2166136261; for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const j = Math.floor(h / 4294967296 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Opciones barajadas + "No lo sé" al final. Devuelve los índices originales (-1 = no lo sé)
const shown = (o, seed) => [...ordOf(o.length, seed), -1];

// ================= racha, minutos y ritmo =================
const feedN = k => (S.days[k] && S.days[k].feed) || 0;
const dayOk = k => !!S.days[k] && (feedN(k) >= MIN_CARDS || !!S.days[k].ep || !!S.days[k].exam || activeDone(k) >= 1);
const dayMin = k => { const d = S.days[k]; return d ? Math.max(0, d.min || 0) + Math.round((d.sec || 0) / 60) + (d.ext || 0) : 0; };
// Un comodín por semana: un día suelto sin entrar no rompe la racha
function streakInfo() {
  let k = today(), n = 0, gap = null, saved = false;
  if (!dayOk(k)) k = addDays(k, -1);
  for (;;) {
    if (dayOk(k)) n++;
    else if (dayOk(addDays(k, -1)) && (gap === null || diffDays(k, gap) >= 7)) { if (k === addDays(today(), -1)) saved = true; gap = k; }
    else break;
    k = addDays(k, -1);
  }
  return { n, saved };
}
function daysAway() { let k = today(), n = 0; while (!dayOk(k) && n < 60) { k = addDays(k, -1); n++; if (diffDays(S.start, k) < 0) break; } return n; }
const totalHours = () => Object.keys(S.days).reduce((a, k) => a + dayMin(k), 0) / 60;
const pace = () => { let m = 0; const n = Math.min(14, dayNum()); for (let i = 0; i < n; i++) m += dayMin(addDays(today(), -i)); return Math.round(m / n); };
let clockT = Date.now();
function tick(max = 45) { const s = Math.min(max, Math.max(3, (Date.now() - clockT) / 1000)); clockT = Date.now(); day().sec = (day().sec || 0) + s; }

// Voz larga: frase a frase, porque algunos móviles cortan los textos largos
function sayLong(text, rate = S.rate) {
  if (!('speechSynthesis' in window)) { toast('Este navegador no puede leer en voz alta'); return; }
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  (text.match(/[^.!?]+[.!?]+["”]?|[^.!?]+$/g) || [text]).map(s => s.trim()).filter(s => /\w/.test(s)).forEach(s => speechSynthesis.speak(utter(s, rate)));
}

// ================= SCROLL (feed) =================
const FEED_PAT = ['word', 'gap', 'real', 'word', 'listen', 'pair', 'gap', 'say', 'word', 'real', 'gap', 'pair'];
let FEED = null; // {cards, top, n, used}
const pickOf = a => a[Math.floor(Math.random() * a.length)];
const newQuota = () => Math.max(0, NEW_PER_DAY - Object.values(S.cards).filter(c => c.added === today()).length);
const freshCards = () => { const o = cardOrder(); return pool().filter(c => !S.cards[c.id]).sort((a, b) => o[a.t] - o[b.t]); };
function feedCard(kind) {
  const u = ++FEED.n, used = FEED.used, un = (arr, key) => { const f = arr.filter(x => !used.includes(key(x))); return f.length ? f : arr; };
  const mark = k => { used.push(k); if (used.length > 40) used.shift(); };
  if (kind === 'word') {
    const inFeed = FEED.cards.filter(c => c.k === 'word').map(c => c.id), free = c => !inFeed.includes(c.id);
    const due = dueCards().filter(free), pendNew = FEED.cards.filter(c => c.k === 'word' && !c.done && c.mode === 'new').length;
    if (due.length) { const c = pickOf(due); return { u, k: 'word', id: c.id, mode: 'due' }; }
    const nw = freshCards().filter(free);
    if (nw.length && newQuota() - pendNew > 0) return { u, k: 'word', id: nw[0].id, mode: 'new' };
    const old = pool().filter(c => S.cards[c.id]); if (!old.length) return feedCard('gap');
    const c = pickOf(un(old, c => c.id)); mark(c.id); return { u, k: 'word', id: c.id, mode: 'extra' };
  }
  if (kind === 'gap') {
    const e = Math.random() < .65 ? pickOf(focusErrors()) : pickOf(ERRORS);
    const idx = un(e.items.map((_, i) => i), i => e.id + i), worst = idx.slice().sort((a, b) => (S.itemMiss[e.id + b] || 0) - (S.itemMiss[e.id + a] || 0))[0];
    const i = (S.itemMiss[e.id + worst] || 0) > 0 ? worst : pickOf(idx), it = e.items[i]; mark(e.id + i);
    return it.mc ? { u, k: 'gap', e: e.id, i, o: it.o, c: it.c } : { u, k: 'gap', e: e.id, i, o: [it.a[0], it.fix], c: 0 };
  }
  if (kind === 'real') { const i = (S.realI || 0) % REAL.length; S.realI = i + 1; return { u, k: 'real', i, o: [REAL[i][1], REAL[i][2]], c: 0 }; }
  if (kind === 'listen') {
    const known = pool().filter(c => S.cards[c.id] && c.ex), src = known.length >= 8 ? known : pool().filter(c => c.ex), c = pickOf(un(src, x => 'l' + x.id)); mark('l' + c.id);
    return { u, k: 'listen', id: c.id, o: [c.es, ...shuffle(pool().filter(x => x.id !== c.id && x.es !== c.es)).slice(0, 2).map(x => x.es)], c: 0 };
  }
  if (kind === 'pair') { const s = pickOf(SOUNDS), pr = pickOf(un(s.p, x => x.join())); mark(pr.join()); return { u, k: 'pair', i: s.id, o: pr, c: Math.random() < .5 ? 0 : 1 }; }
  const p = pickOf(un(SHADOW.flatMap(g => g.p), x => x)); mark(p); return { u, k: 'say', p };
}
function feedMore(n = 6) { const add = []; for (let i = 0; i < n; i++) { const c = feedCard(FEED_PAT[FEED.pos++ % FEED_PAT.length]); FEED.cards.push(c); add.push(c); } save(); return add; }
const feedOpts = c => ordOf(c.o.length, 'f' + c.u + c.k + (c.i ?? c.id)).map(i => `<button class="opt ${c.done ? (i === c.c ? 'good' : i === c.ans ? 'bad' : '') : ''}" data-act="fopt" data-u="${c.u}" data-v="${i}" ${c.done ? 'disabled' : ''}>${esc(c.o[i])}</button>`).join('');
function feedHtml(c) {
  let tag = '', b = '', fb = '';
  if (c.k === 'word') {
    const w = pool().find(x => x.id === c.id), st = S.cards[c.id], rev = c.rev ?? (c.rev = !!st && st.box >= 2);
    tag = c.mode === 'new' ? '✨ Palabra nueva' : rev ? '🔁 ¿Cómo se dice?' : '🔁 ¿Te acuerdas?';
    b = `<div class="fbig">${esc(rev ? w.es : w.en)}</div>${rev && !c.show ? '' : `<button class="btn ghost small" data-act="say" data-t="${esc(w.en + '. ' + (w.ex || ''))}">🔊 Escuchar</button><p class="ex">${esc(w.ex || '')}</p>`}
      ${c.show ? `<p class="es">${esc(rev ? w.en : w.es)}</p>` : ''}
      ${c.done ? `<p class="ok">✓ ${c.ans ? 'Apuntada' : 'Te la volveré a poner'}</p>` : c.show ? `<div class="row2"><button class="btn ghost" data-act="fword" data-u="${c.u}" data-g="0">No la sabía</button><button class="btn" data-act="fword" data-u="${c.u}" data-g="1">La sabía</button></div>` : `<button class="btn full" data-act="fshow" data-u="${c.u}">Ver ${rev ? 'en inglés' : 'significado'}</button>`}`;
  } else if (c.k === 'gap') {
    const e = ERRORS.find(x => x.id === c.e), it = e.items[c.i];
    tag = '🎯 ' + e.t; b = `<p class="q big-q">${it.mc ? esc(it.mc) : '¿Cuál está bien?' + (it.h ? ' <span class="muted">' + esc(it.h) + '</span>' : '')}</p>${feedOpts(c)}`;
    if (c.done) fb = `<div class="fb ${c.ok ? 'good' : 'bad'}">${c.ok ? '✓ ¡Eso es!' : '✗ Casi.'}<div class="muted rule">${e.rule}</div></div>`;
  } else if (c.k === 'real') {
    const r = REAL[c.i]; tag = '🇬🇧 Así se dice de verdad'; b = `<p class="q big-q">${esc(r[0])}</p>${feedOpts(c)}`;
    if (c.done) fb = `<div class="fb ${c.ok ? 'good' : 'bad'}">${esc(r[3])}${/^(They|Yes, I'm)/.test(r[1]) ? '' : ` <button class="mini" data-act="say" data-t="${esc(r[1])}">🔊</button>`}</div>`;
  } else if (c.k === 'listen') {
    const w = pool().find(x => x.id === c.id); tag = '🎧 Solo oído';
    b = `<button class="btn full fplay" data-act="say" data-t="${esc(w.ex)}">🔊 Escuchar la frase</button><p class="muted" style="margin-top:10px">¿Qué idea aparece en la frase?</p>${feedOpts(c)}`;
    if (c.done) fb = `<div class="fb ${c.ok ? 'good' : 'bad'}"><b>${esc(w.ex)}</b><div class="muted">${esc(w.en)} = ${esc(w.es)}</div></div>`;
  } else if (c.k === 'pair') {
    const s = SOUNDS.find(x => x.id === c.i); tag = '👄 ¿Cuál oyes?';
    b = `<button class="btn full fplay" data-act="say" data-t="${esc(c.o[c.c])}">🔊 Escuchar</button><div style="margin-top:10px">${feedOpts(c)}</div>`;
    if (c.done) fb = `<div class="fb ${c.ok ? 'good' : 'bad'}">${c.o.map(w => `<button class="btn ghost small" data-act="say" data-t="${esc(w)}">🔊 ${esc(w)}</button>`).join(' ')}<div class="muted rule">${esc(s.tip)}</div></div>`;
  } else if (c.k === 'say') {
    tag = '🗣️ Dilo en voz alta'; b = `<p class="q big-q">${esc(c.p)}</p><div class="row"><button class="btn ghost" data-act="say" data-t="${esc(c.p)}">🔊 Escuchar</button><button class="btn ghost" data-act="sayslow" data-t="${esc(c.p)}">🐢 Despacio</button></div>
      ${c.done ? '<p class="ok">✓ ¡Bien! Hablar cuenta doble.</p>' : `<button class="btn full" style="margin-top:12px" data-act="fsaid" data-u="${c.u}">✓ Ya la he dicho 2 veces</button>`}`;
  } else if (c.k === 'done') {
    tag = '🔥 Día salvado'; const ep = epNow();
    b = `<div class="fbig">¡Hecho por hoy!</div><p>Racha: <b>${streakInfo().n} ${streakInfo().n === 1 ? 'día' : 'días'}</b>. Puedes cerrar la app sin culpa.</p>
      ${ep ? `<a class="btn full" href="#serie">📺 Ver el episodio ${ep.i + 1}: ${esc(ep.e.t)}</a><p class="muted" style="margin-top:8px">2 minutos, y mañana sale otro.</p>` : ''}<a class="btn ghost full" href="#hoy">Volver a Hoy</a><p class="muted" style="margin-top:12px">¿Te apetece más? Sigue deslizando.</p>`;
  }
  return `<section class="fc" id="fc-${c.u}"><div class="fc-in"><span class="tag">${tag}</span>${b}${fb}${c.done || c.k === 'done' ? `<button class="fnext" data-act="fnext" data-u="${c.u}" aria-label="Siguiente tarjeta">Siguiente ↓</button>` : ''}</div></section>`;
}
const feedBar = () => { const n = feedN(today()); return `<div class="fbar"><div class="bar"><i style="width:${Math.min(100, 100 * n / MIN_CARDS)}%"></i></div><span>${n < MIN_CARDS ? n + '/' + MIN_CARDS : '🔥 ' + n}</span></div>`; };
function vFeed() {
  if (!FEED || FEED.day !== today()) { FEED = { cards: [], n: 0, pos: 0, used: [], idx: 0, day: today() }; feedMore(8); }
  clockT = Date.now();
  return `<div id="fbar">${feedBar()}</div><div class="feed" id="feed" tabindex="0" aria-label="Tarjetas de inglés. Desliza hacia arriba para pasar a la siguiente.">${FEED.cards.map(feedHtml).join('')}</div>`;
}
function feedMount() {
  const el = $('#feed'); if (!el) return;
  el.scrollTop = FEED.idx * el.clientHeight;
  el.addEventListener('scroll', () => {
    if (!el.clientHeight) return;
    FEED.idx = Math.round(el.scrollTop / el.clientHeight);
    feedGrow();
  }, { passive: true });
}
// Siempre hay tarjetas por delante, tanto al deslizar como al responder
function feedGrow() { const el = $('#feed'); if (el && FEED.idx >= FEED.cards.length - 4) el.insertAdjacentHTML('beforeend', feedMore().map(feedHtml).join('')); }
const fcOf = el => FEED && FEED.cards.find(c => c.u === +el.dataset.u);
const fcDraw = c => { const el = $('#fc-' + c.u); if (!el) return; el.outerHTML = feedHtml(c); $('#fc-' + c.u + ' .fnext')?.focus({ preventScroll: true }); };
function feedDone(c, ok) {
  c.done = true; c.ok = ok; tick();
  const d = day(); d.feed = (d.feed || 0) + 1;
  // Lo que haces deslizando también cuenta para el plan del día
  const auto = { word: ['cards', 12], gap: ['drill', 8], say: ['shadow', 5] }[c.k];
  if (auto) { d.fk = d.fk || {}; d.fk[c.k] = (d.fk[c.k] || 0) + 1; if (d.fk[c.k] >= auto[1]) markDone(auto[0], true, 0); }
  save(); fcDraw(c);
  if (d.feed === MIN_CARDS) { const i = FEED.cards.indexOf(c), dc = { u: ++FEED.n, k: 'done' }; FEED.cards.splice(i + 1, 0, dc); const el = $('#fc-' + c.u); if (el) el.insertAdjacentHTML('afterend', feedHtml(dc)); toast('🔥 ¡Día salvado!'); }
  FEED.idx = FEED.cards.indexOf(c); feedGrow();
  const b = $('#fbar'); if (b) b.innerHTML = feedBar();
}

// ================= SERIE DIARIA =================
let EP = null; // {i, show, ans}
const epDone = () => S.serie.n;
const epNow = () => S.serie.last !== today() && SERIES[S.serie.n] ? { i: S.serie.n, e: SERIES[S.serie.n] } : null;
function vSerie(a) {
  const now = epNow(), i = a !== '' && +a < epDone() ? +a : now ? now.i : null;
  const list = `<div class="card"><h2>Episodios</h2>${SERIES.map((e, k) => k < epDone() ? `<a class="wl" href="#serie/${k}">▶ ${k + 1}. ${esc(e.t)}</a>` : `<div class="wl muted">${k === epDone() && now ? '🆕 ' + (k + 1) + '. ' + esc(e.t) : '🔒 ' + (k + 1) + '. ???'}</div>`).join('')}</div>`;
  if (i === null) return `<div class="card flash"><div class="big">${SERIES[epDone()] ? '🔒 Mañana, episodio ' + (epDone() + 1) : '🎬 Fin de la temporada'}</div><p>${SERIES[epDone()] ? '«' + esc(SERIES[epDone()].t) + '»' : 'Vuelve a escucharla sin leer: notarás cuánto has mejorado.'}</p><a class="btn" href="#hoy">Volver a Hoy</a></div>${list}`;
  if (!EP || EP.i !== i) EP = { i, show: false, ans: {}, t0: Date.now() };
  const e = SERIES[i], replay = i < epDone(), all = e.qs.every((_, k) => EP.ans[k] !== undefined);
  return `<div class="card hi"><span class="tag">${SERIES_T} · ${i + 1}/${SERIES.length}</span><h2 class="eptitle">${esc(e.t)}</h2>
    ${i ? `<p class="muted">Antes: «${esc(SERIES[i - 1].x.match(/[^.!?]+[.!?]+["”]?\s*$/)[0].trim())}»</p>` : '<p class="muted">Lucía, analista española, empieza a trabajar en una empresa de moda de Londres. Alguien le ha dejado un mensaje.</p>'}
    <div class="row"><button class="btn" data-act="epplay">🔊 Escuchar</button><button class="btn ghost" data-act="epslow">🐢 Despacio</button><button class="btn ghost" data-act="epshow">${EP.show ? 'Ocultar texto' : '📖 Leer'}</button></div>
    ${EP.show ? `<div class="passage">${esc(e.x)}</div>` : '<p class="muted" style="margin-top:10px">Escúchalo primero sin leer. Si te pierdes, abre el texto.</p>'}</div>
  ${e.qs.map(([q, o], k) => `<div class="card"><p class="q">${esc(q)}</p>${ordOf(o.length, q).map(v => `<button class="opt ${EP.ans[k] !== undefined ? (v === 0 ? 'good' : EP.ans[k] === v ? 'bad' : '') : ''}" data-act="epans" data-q="${k}" data-v="${v}" ${EP.ans[k] !== undefined ? 'disabled' : ''}>${esc(o[v])}</button>`).join('')}</div>`).join('')}
  ${all ? `<div class="card"><p><b>${esc(e.k[0])}</b> = ${esc(e.k[1])}</p>${replay ? '<a class="btn ghost full" href="#serie">Ver todos los episodios</a>' : `<button class="btn full" data-act="epdone">✓ Terminar episodio</button>`}</div>` : ''}${replay ? list : ''}`;
}

// ================= EXAMEN SEMANAL =================
const lastDow = (k, dow) => { const d = new Date(k + 'T12:00:00').getDay(); return addDays(k, -((d - dow + 7) % 7)); };
const examRec = w => S.exams.find(e => e.week === w);
function examState() {
  const cur = lastDow(today(), S.examDow), next = addDays(cur, 7), late = diffDays(cur, today());
  if (cur >= S.examFrom && late <= EXAM_GRACE && !examRec(cur)) return { open: true, week: cur, left: EXAM_GRACE - late, late };
  const d = diffDays(today(), next);
  return { open: false, week: next, inDays: d, early: d <= 2 && !examRec(next), done: !!examRec(next) };
}
// Los exámenes que se te pasan quedan como "no presentada"
function examSweep() {
  if (!S.examFrom) S.examFrom = today();
  let w = lastDow(S.examFrom, S.examDow), ch = false; if (w < S.examFrom) w = addDays(w, 7);
  for (; diffDays(w, today()) > EXAM_GRACE; w = addDays(w, 7)) if (!examRec(w)) { S.exams.push({ week: w, date: today(), missed: true, pct: 0 }); ch = true; }
  if (ch) { S.exams.sort((a, b) => a.week < b.week ? -1 : 1); if (S.examRun && examRec(S.examRun.week)) S.examRun = null; save(); }
}
function buildExam(week) {
  const errs = ERRORS.map(e => ({ e, p: priority(e) })).sort((a, b) => b.p - a.p).slice(0, 4).map(x => x.e), g = [];
  errs.forEach(e => shuffle(e.items.map((it, i) => ({ i, s: (S.itemMiss[e.id + i] || 0) + Math.random() }))).sort((a, b) => b.s - a.s).slice(0, 2).forEach(x => g.push({ t: 'g', e: e.id, i: x.i })));
  const started = pool().filter(c => S.cards[c.id]).sort((a, b) => (S.cards[b.id].last || S.cards[b.id].added || '') < (S.cards[a.id].last || S.cards[a.id].added || '') ? -1 : 1).slice(0, 30);
  const src = started.length >= 8 ? started : [...started, ...freshCards().slice(0, 8 - started.length)];
  const v = shuffle(src).slice(0, 8).map(c => { const same = pool().filter(x => x.id !== c.id && x.t === c.t && x.es !== c.es), any = same.length >= 3 ? same : pool().filter(x => x.id !== c.id); return { t: 'v', id: c.id, o: [c.id, ...shuffle(any).slice(0, 3).map(x => x.id)] }; });
  const pack = S.exams.filter(e => !e.missed && !e.retest).length % EXAMS.length;
  return { week, pack, q: [...shuffle(g), ...v, ...EXAMS[pack].qs.map((_, i) => ({ t: 'l', i }))], a: {}, i: -1, plays: 0, w: '', t0: Date.now() };
}
function exQ(run, k) {
  const q = run.q[k];
  if (q.t === 'g') { const e = ERRORS.find(x => x.id === q.e), it = e.items[q.i]; return it.mc ? { tag: 'Gramática', q: it.mc, o: it.o, c: it.c, sol: it.o[it.c] } : { tag: 'Gramática', q: it.fix, h: it.h, fix: it.a, sol: it.a[0] }; }
  if (q.t === 'v') { const w = id => pool().find(x => x.id === id); return { tag: 'Vocabulario', q: '¿Cómo se dice «' + (w(q.id)?.es || '') + '»?', o: q.o.map(id => w(id)?.en || '—'), c: 0, sol: w(q.id)?.en || '' }; }
  const [t, o] = EXAMS[run.pack].qs[q.i]; return { tag: 'Listening', q: t, o, c: 0, sol: o[0] };
}
const exOk = (run, k) => { const x = exQ(run, k), a = run.a[k]; return x.fix ? run.ov && run.ov[k] || (typeof a === 'string' && x.fix.some(f => canon(f) === canon(a))) : a === x.c; };
const exPct = run => Math.round(100 * run.q.filter((_, k) => exOk(run, k)).length / run.q.length);
function vExam(a) {
  const st = examState(), run = S.examRun;
  if (a === 'nota') { const e = S.exams.filter(x => !x.missed && x.run).slice(-1)[0]; return e ? exResult(e) : vExamHome(st); }
  if (!run || run.i < 0) return vExamHome(st);
  const n = run.q.length, head = `<div class="row sp"><span class="tag">Examen semanal</span><span class="muted">${Math.min(run.i + 1, n + 2)}/${n + 2}</span></div><div class="bar"><i style="width:${100 * run.i / (n + 2)}%"></i></div>`;
  if (run.i < n) {
    const x = exQ(run, run.i), listen = run.q[run.i].t === 'l';
    return head + `<div class="card"><span class="tag">${x.tag}</span>${listen ? `<button class="btn full" style="margin:12px 0" data-act="explay" ${run.plays >= 2 ? 'disabled' : ''}>🔊 Escuchar el audio (${2 - run.plays} ${2 - run.plays === 1 ? 'vez' : 'veces'})</button><p class="muted">El mismo audio sirve para las 4 preguntas.</p>` : ''}
      ${x.fix ? `<p class="muted" style="margin-top:10px">Escribe la frase bien${x.h ? ' ' + esc(x.h) : ''}:</p><p class="q wrong">${esc(x.q)}</p><textarea id="exin" rows="2" autocapitalize="sentences" autocomplete="off" placeholder="Escríbela correcta…"></textarea><div class="row2" style="margin-top:8px"><button class="btn ghost" data-act="exans" data-v="-1">No lo sé</button><button class="btn" data-act="extype">Siguiente →</button></div>`
      : `<p class="q" style="margin-top:12px">${esc(x.q)}</p>${shown(x.o, run.week + run.i).map(v => `<button class="opt ${v < 0 ? 'idk' : ''}" data-act="exans" data-v="${v}" ${listen && !run.plays ? 'disabled' : ''}>${v < 0 ? 'No lo sé' : esc(x.o[v])}</button>`).join('')}`}</div>`;
  }
  const p = EXAMS[run.pack];
  if (run.i === n) return head + `<div class="card"><span class="tag">Writing · 5 min</span><p class="q" style="margin-top:12px">${esc(p.w)}</p><textarea id="exw" rows="9" placeholder="Sin traductor. Si no sabes una palabra, ponla en [español].">${esc(run.w)}</textarea></div><button class="btn full" data-act="exwrite">Siguiente →</button>`;
  return head + `<div class="card"><span class="tag">Speaking · 1 min</span><p class="q" style="margin-top:12px">${esc(p.s)}</p>${recBox(p.s, 'ex' + run.week, 'Examen ' + fmt(run.week) + ' · ' + p.s)}</div><button class="btn full" data-act="exfinish">Terminar y ver mi nota</button>`;
}
const examHist = () => S.exams.length ? `<div class="card"><h2>Tus notas</h2>${S.exams.slice().reverse().slice(0, 14).map(e => `<div class="eb"><span>${fmt(e.week)}${e.retest ? ' · re-test' : ''}</span><div class="bar"><i style="width:${e.pct}%;${e.pct < PASS ? 'background:var(--warn)' : ''}"></i></div><b>${e.missed ? 'NP' : e.pct + '%'}</b></div>`).join('')}<p class="muted" style="margin-top:8px">NP = no presentada. Aprobado: ${PASS}%.</p></div>` : '';
function vExamHome(st) {
  const run = S.examRun, can = st.open || st.early, last = S.exams.slice(-1)[0];
  return `<div class="card hi"><h2>${st.open ? '📝 Tu examen está abierto' : st.done ? '✓ Examen de esta semana hecho' : '📝 Próximo examen: ' + DOW[S.examDow]}</h2>
    <p>${st.open ? (st.left ? 'Tienes hasta el ' + DOW[(S.examDow + EXAM_GRACE) % 7] + ' a medianoche.' : '<b>Hoy es el último día.</b> Si no lo haces, cuenta como no presentada.') : st.done ? 'El siguiente llega la semana que viene.' : st.inDays === 1 ? 'Es mañana.' : 'Faltan ' + st.inDays + ' días.'}</p>
    <ul><li>8 de gramática, sacadas de <b>tus</b> errores</li><li>8 de vocabulario que has estudiado</li><li>1 audio con 4 preguntas</li><li>1 texto corto y 1 minuto hablando</li></ul><p class="muted">Unos 20 minutos. Se guarda solo: si te interrumpen, sigues donde estabas.</p>
    ${can ? `<button class="btn full" data-act="exstart">${run ? 'Continuar examen' : st.open ? 'Empezar examen' : 'Adelantarlo hoy'}</button>` : ''}
    ${last && last.run ? '<a class="btn ghost full" style="margin-top:8px" href="#examen/nota">Ver la corrección del último</a>' : ''}</div>
  <div class="card"><h2>🤝 Tu apuesta</h2>${S.stake ? `<p>Si no te presentas: <b>${esc(S.stake)}</b>${S.partner ? '. Lo sabe <b>' + esc(S.partner) + '</b>' : ''}.</p>` : '<p>Un examen que nadie ve es fácil de saltarse. Ponte una consecuencia y cuéntaselo a alguien.</p>'}<a class="btn ghost small" href="#habito">${S.stake ? 'Cambiarla' : 'Ponerla ahora'}</a></div>${examHist()}`;
}
const examMsg = e => e.missed ? `No he hecho mi examen semanal de inglés 😬 Me toca: ${S.stake || 'cumplir mi apuesta'}.` : `Examen semanal de inglés: ${e.pct}% ${e.pct >= PASS ? '✅ aprobado' : '❌ esta semana toca apretar'}. Racha: ${streakInfo().n} días. Próximo examen: ${DOW[S.examDow]}.`;
function exResult(e) {
  const run = e.run, bad = run.q.map((_, k) => k).filter(k => !exOk(run, k)), part = t => { const ks = run.q.map((q, k) => q.t === t ? k : -1).filter(k => k >= 0); return ks.filter(k => exOk(run, k)).length + '/' + ks.length; };
  const prev = S.exams.filter(x => x !== e && !x.missed && x.week < e.week).slice(-1)[0], fl = detect(run.w), f = focusErrors();
  return `<div class="card hi flash"><div class="big">${e.pct}% ${e.pct >= PASS ? '✅' : ''}</div><p>${e.pct >= PASS ? '¡Aprobado!' : 'No llega al ' + PASS + '%, pero ya sabes exactamente qué estudiar.'}${prev ? ' La vez anterior: ' + prev.pct + '%.' : ''}</p>
    <div class="stats"><div class="stat"><b>${part('g')}</b><span>gramática</span></div><div class="stat"><b>${part('v')}</b><span>vocabulario</span></div><div class="stat"><b>${part('l')}</b><span>listening</span></div></div>
    <button class="btn full" style="margin-top:14px" data-act="exshare">📲 Enviar mi nota${S.partner ? ' a ' + esc(S.partner) : ''}</button></div>
  <div class="card"><h2>Tu foco de la semana</h2><p>${f.map(x => `<a href="#drill/${x.id}">${esc(x.t)}</a>`).join(' y ')}. Lo que has fallado saldrá más en el scroll.</p></div>
  ${bad.length ? `<div class="card"><h2>Lo que has fallado (${bad.length})</h2>${bad.map(k => { const x = exQ(run, k), a = run.a[k]; return `<div class="wl"><span class="muted">${x.tag}</span><br>${esc(x.q)}<br>${a !== -1 && a !== undefined ? `<span class="down">Tú: ${esc(x.fix ? a : x.o[a])}</span><br>` : ''}<b class="up">${esc(x.sol)}</b>${x.fix && typeof a === 'string' ? ` <button class="btn ghost small" data-act="exover" data-k="${k}">La mía también valía</button>` : ''}</div>`; }).join('')}</div>` : ''}
  <div class="card"><h2>Tu writing</h2>${run.w ? `<div class="passage">${esc(run.w)}</div>${flagsHtml(fl)}<button class="btn ghost full" style="margin-top:10px" data-act="copy" data-t="${esc('Corrígeme este texto en español: marca cada error, explica por qué y dame una versión natural en inglés británico. Dime también qué nivel CEFR tiene.\n\nEnunciado: ' + EXAMS[run.pack].w + '\n\nMi texto:\n' + run.w)}">📋 Copiar para que Claude lo corrija</button>${aiKey() ? checkBox('ex' + e.week, 'extext', '', '👩‍🏫 Que Emma lo corrija aquí') : ''}` : '<p class="muted">Lo dejaste en blanco.</p>'}</div>
  ${examHist()}<a class="btn full" href="#hoy">Volver a Hoy</a>`;
}
function examFinish() {
  const run = S.examRun, g = run.q; if (!run) return;
  g.forEach((q, k) => {
    const ok = exOk(run, k);
    if (q.t === 'g') errRecord(q.e, q.i, ok);
    if (q.t === 'v' && !ok) { const c = S.cards[q.id]; if (c) { c.box = 0; c.due = today(); } }
  });
  const e = { week: run.week, date: today(), pct: exPct(run), spoke: !!LAST['ex' + run.week], run: { week: run.week, pack: run.pack, q: g, a: run.a, w: run.w } };
  S.exams.forEach(x => { delete x.run; }); S.exams.push(e); S.exams.sort((a, b) => a.week < b.week ? -1 : 1);
  day().exam = true; day().sec = (day().sec || 0) + Math.min(2400, run.spent || 0); if (e.spoke) markDone('speak', true, 0);
  S.examRun = null; save();
}
const exTick = () => { const r = S.examRun; r.spent = (r.spent || 0) + Math.min(300, (Date.now() - clockT) / 1000); clockT = Date.now(); };
const exNext = () => { exTick(); S.examRun.i++; save(); render(); window.scrollTo(0, 0); };
function shareText(t) { if (navigator.share) navigator.share({ text: t }).catch(e => { if (e.name !== 'AbortError') copyText(t, 'Copiado: pégalo en WhatsApp'); }); else copyText(t, 'Copiado: pégalo en WhatsApp'); }

// ================= PORTADA =================
function nextStep() {
  const ex = examState(), d = day(), I = intNow(), ib = I && (I.run ? I.run.k : intNext(I));
  if (ib) { const [dd, b] = ib.split('-').map(Number); return { h: '#intensivo/' + ib, t: 'Intensivo · ' + INTENSIVE[I.w].d[dd][b][0], s: I.run ? 'Bloque en marcha' : 'Bloque ' + (b + 1) + ' de 4 · ' + INT_BLOCK + ' min' }; }
  if (ex.open) return { h: '#examen', t: S.examRun ? 'Continuar el examen' : 'Hacer el examen', s: ex.left ? 'Unos 20 min · abierto hasta el ' + DOW[(S.examDow + EXAM_GRACE) % 7] : 'Hoy es el último día' };
  if (feedN(today()) < MIN_CARDS) return { h: '#feed', t: feedN(today()) ? 'Seguir deslizando' : 'Empezar · 2 minutos', s: MIN_CARDS - feedN(today()) + ' tarjetas y salvas el día' };
  const ep = epNow(); if (ep) return { h: '#serie', t: 'Episodio ' + (ep.i + 1) + ': ' + ep.e.t, s: '2 min · ' + SERIES_T };
  if (S.classRun) return { h: '#clase', t: 'Seguir la clase con Emma', s: 'La dejaste a medias' };
  const b = ['clase', 'listen', 'speak', 'shadow', 'drill', 'cards'].find(x => !d.done[x]); if (b) return { h: BLOCKS[b].go, t: BLOCKS[b].i + ' ' + BLOCKS[b].n + ' · ' + BLOCKS[b].min + ' min', s: b === 'clase' && !aiKey() ? 'Conecta a tu profe: 2 minutos, una sola vez' : ['clase', 'speak', 'listen'].includes(b) ? 'Lo que más te va a subir el nivel' : 'Un bloque más' };
  return null;
}
function weekStrip() {
  const mon = lastDow(today(), 1);
  return `<div class="week">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((l, i) => { const k = addDays(mon, i), ex = (i + 1) % 7 === S.examDow; return `<div class="${dayOk(k) ? 'on' : ''} ${k === today() ? 'now' : ''}"><i>${dayOk(k) ? '✓' : ex ? '📝' : ''}</i><span>${l}</span></div>`; }).join('')}</div>`;
}
const SETUP = ['install', 'toll', 'remind', 'limit', 'english', 'stake'];
const setupN = () => SETUP.filter(k => k === 'stake' ? !!S.stake : S.setup[k]).length;
function homeTop() {
  const st = streakInfo(), nx = nextStep(), ex = examState(), away = daysAway(), last = S.exams.slice(-1)[0], ok = dayOk(today());
  return `<div class="hero"><div><div class="muted">Día ${dayNum()}${weekNum() <= 12 ? ' · Semana ' + weekNum() + ' de 12' : ''}</div><h2>${ok ? '🔥 Hoy ya cuenta' : away >= 3 ? 'Qué bien que hayas vuelto' : 'Solo 2 minutos'}</h2></div><div class="flame"><b>${st.n}</b><span>${st.n === 1 ? 'día' : 'días'}</span></div></div>
  ${away >= 3 ? '<p class="muted">No tienes que recuperar nada. Haz 10 tarjetas y sigues desde hoy.</p>' : st.saved && !ok ? '<p class="muted">Ayer usaste tu comodín semanal. Hoy no dejes la racha.</p>' : ''}
  ${weekStrip()}
  ${goalBar()}
  ${last && last.missed && !last.paid ? `<div class="card hi warnc"><h2>No presentada el ${fmt(last.week)}</h2><p>${S.stake ? 'Toca cumplir: <b>' + esc(S.stake) + '</b>.' : 'Queda en tus notas. El próximo cuenta igual.'}</p><div class="row"><button class="btn small" data-act="exowe">Avisar${S.partner ? ' a ' + esc(S.partner) : ''}</button><button class="btn ghost small" data-act="expaid">Hecho</button></div></div>` : ''}
  ${nx ? `<a class="cta" href="${nx.h}"><b>${esc(nx.t)}</b><span>${esc(nx.s)}</span></a>` : '<div class="card flash"><div class="big">¡Día completo!</div><p>Mañana, más.</p></div>'}
  ${ex.open ? '' : `<a class="qrow" href="#examen"><span style="font-size:22px">📝</span><span class="body"><b>${ex.done ? 'Examen de la semana hecho' : 'Examen: ' + DOW[S.examDow]}</b><span class="muted">${ex.done ? 'Nota: ' + examRec(ex.week).pct + '%' : ex.inDays === 1 ? 'Es mañana' : 'Faltan ' + ex.inDays + ' días'}${ex.early ? ' · puedes adelantarlo' : ''}</span></span><span class="muted">›</span></a>`}
  ${intNow() ? '' : `<a class="qrow" href="#intensivo"><span style="font-size:22px">🏕️</span><span class="body"><b>${S.intens ? 'Intensivo: ' + esc(INTENSIVE[S.intens.w].t) : 'Reserva tu fin de semana intensivo'}</b><span class="muted">${S.intens ? fmt(S.intens.sat) + ' – ' + fmt(addDays(S.intens.sat, 1)) : '6 h y media en dos días, ya preparado'}</span></span><span class="muted">›</span></a>`}
  ${setupN() < SETUP.length ? `<a class="qrow" href="#habito"><span style="font-size:22px">📵</span><span class="body"><b>Haz que Instagram te traiga aquí</b><span class="muted">${setupN()} de ${SETUP.length} trucos activados · 10 min, una sola vez</span></span><span class="muted">›</span></a>` : ''}`;
}

// ================= ENGÁNCHATE =================
const gcal = (title, k, time, mins, rule) => { const s = k.replace(/-/g, '') + 'T' + time.replace(':', '') + '00', e = new Date(k + 'T' + time + ':00'); e.setMinutes(e.getMinutes() + mins); const f = dk(e).replace(/-/g, '') + 'T' + z(e.getHours()) + z(e.getMinutes()) + '00'; return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + s + '/' + f + '&recur=' + encodeURIComponent('RRULE:' + rule) + '&details=' + encodeURIComponent('https://' + APP_URL); };
const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function icsText() {
  const ev = (id, title, k, time, rule, dur) => ['BEGIN:VEVENT', 'UID:' + id + '@ingles', 'DTSTAMP:20260101T000000Z', 'DTSTART:' + k.replace(/-/g, '') + 'T' + time.replace(':', '') + '00', 'DURATION:PT' + dur + 'M', 'RRULE:' + rule, 'SUMMARY:' + title, 'URL:https://' + APP_URL, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ingles//ES', ...ev('diario', 'Inglés: 2 minutos', today(), S.remind, 'FREQ=DAILY', 5), ...ev('examen', 'EXAMEN de inglés', examState().week, S.examTime, 'FREQ=WEEKLY;BYDAY=' + BYDAY[S.examDow], 25), 'END:VCALENDAR'].join('\r\n');
}
function vHabito() {
  const row = (k, t, body) => { const on = k === 'stake' ? !!S.stake : S.setup[k]; return `<details class="setup"><summary>${on ? '✅' : '⬜'} ${t}</summary><div>${body}${k === 'stake' ? '' : `<button class="btn ${on ? 'ghost ' : ''}small" data-act="setup" data-k="${k}">${on ? 'Desmarcar' : '✓ Ya está'}</button>`}</div></details>`; };
  return `<div class="card"><h2>La fuerza de voluntad no hace falta</h2><p>Vas a seguir abriendo Instagram y TikTok sin pensar. La idea es que ese gesto te traiga aquí. Lo configuras una vez.</p><div class="bar"><i style="width:${100 * setupN() / SETUP.length}%"></i></div></div>
  <div class="card">
  ${row('install', 'Pon esta app donde ahora está Instagram', `<ol><li>En Safari: <b>Compartir → Añadir a pantalla de inicio</b> (si aún no la tienes).</li><li>Arrástrala al sitio exacto donde tienes Instagram.</li><li>Mete Instagram y TikTok en una carpeta, en la última pantalla.</li></ol>`)}
  ${row('toll', 'El peaje: abrir Instagram o TikTok te pregunta por el inglés', `<p>Es el truco más potente. En la app <b>Atajos</b> del iPhone:</p><ol><li><b>Automatización → ＋ → App</b>. Elige Instagram y TikTok, marca <b>«Se abre»</b> y <b>«Ejecutar inmediatamente»</b>.</li><li>Crea una automatización vacía y añade la acción <b>«Seleccionar del menú»</b>. Pregunta: <i>«¿2 minutos de inglés antes?»</i></li><li>Opción 1: <b>Sí</b>. Dentro pon <b>«Abrir URL»</b> con la dirección de abajo.</li><li>Opción 2: <b>Ya los he hecho</b>. Déjala vacía.</li></ol>
    <div class="row"><button class="btn small" data-act="copyurl" data-t="webapp://${APP_URL}">Copiar dirección</button></div><p class="muted" style="margin-top:8px">Si con esa no se abre la app instalada, usa la normal: <button class="mini link" data-act="copyurl" data-t="https://${APP_URL}#feed">copiar la normal</button>. Esa se abre en Safari, que guarda el progreso aparte.</p>`)}
  ${row('remind', 'Alarma diaria y del examen', `<div class="row2"><div><label>Cada día a las</label><input type="time" id="rtime" value="${S.remind}"></div><div><label>Examen a las</label><input type="time" id="etime" value="${S.examTime}"></div></div><label>Día del examen</label><select id="edow">${[1, 2, 3, 4, 5, 6, 0].map(d => `<option value="${d}" ${d === S.examDow ? 'selected' : ''}>${DOW[d]}</option>`).join('')}</select>
    <p class="muted" style="margin-top:8px">Mejor pegada a algo que ya haces: el café, el metro, la cama.</p><div class="row"><button class="btn small" data-act="ics">📅 Calendario del iPhone</button><button class="btn ghost small" data-act="gcald">Google: diaria</button><button class="btn ghost small" data-act="gcale">Google: examen</button></div><p></p>`)}
  ${row('limit', 'Límite de tiempo a Instagram y TikTok', `<ol><li><b>Ajustes → Tiempo de uso → Límites de apps</b>.</li><li>Instagram + TikTok: 30 minutos al día.</li><li>Activa <b>«Bloquear al finalizar el límite»</b> y pide a alguien que ponga el código.</li></ol>`)}
  ${row('english', 'Que el scroll que hagas sea en inglés', `<ol><li>Pon el móvil, Instagram y TikTok en <b>English (UK)</b>.</li><li>Busca cosas que ya te gustan, pero en inglés: <i>London outfit, day in my life London, fashion buyer</i>. Dale a me gusta a 10 vídeos.</li><li>En un par de días tu feed cambiará solo. Eso es listening gratis: apúntalo abajo, en Hoy, como «inglés fuera de la app».</li></ol>`)}
  ${row('stake', 'Una apuesta con alguien', `<p>Si no te presentas al examen, pagas. Tiene que escocer un poco.</p><label>Si fallo, yo…</label><input id="stk" value="${esc(S.stake)}" placeholder="invito a cenar a Marta"><label>¿Quién lo va a saber?</label><input id="prt" value="${esc(S.partner)}" placeholder="Marta"><button class="btn small" style="margin-top:10px" data-act="stake">Guardar y contárselo</button>`)}
  </div>`;
}

// ================= CONVERSACIÓN CON IA =================
const ROLES = [
  ['Entrevista', 'a friendly but demanding hiring manager at a London fashion retailer interviewing me for a data / merchandising analyst role'],
  ['Compañera', 'a chatty British colleague making small talk by the coffee machine on a Monday morning'],
  ['Piso', 'a flatmate in London who has a room to rent and wants to know if I would be a good fit'],
  ['Problema', 'a customer service agent; I have a problem with an order and I need to solve it with you']
];
const talkPrompt = i => { const wk = pool().filter(c => S.cards[c.id] && S.cards[c.id].box < 4).slice(-8).map(c => c.en).join(', '); return `Let's have a 10-minute spoken conversation in English. You are ${ROLES[i][1]}. I'm Spanish, my level is about B1, and my goal is C1 to work in London.

Rules:
- Speak natural British English. Keep each turn to 1-3 sentences and always finish with a question.
- Do not correct me while we talk, unless you can't understand me. If I go silent, help me with a hint, not with the answer.
- Get me to use: ${wk || 'work vocabulary and phrasal verbs'}.
- Watch for my typical mistakes: ${focusErrors().map(e => e.t).join('; ')}; calques from Spanish.
- When I say "let's stop", switch to Spanish and give me: my 5 most important mistakes with the correct version, 3 phrases a native would have used, and my estimated CEFR level in speaking.

Start now, in character.`; };
const talkCard = () => `<div class="card hi"><h2>📞 Conversa 10 minutos con una IA</h2><p class="muted">Lo más parecido a vivir allí. Elige situación, copia las instrucciones y pégalas en el modo voz de Claude, ChatGPT o Gemini.</p><div class="row">${ROLES.map((r, i) => `<button class="btn ghost small" data-act="talk" data-i="${i}">${r[0]}</button>`).join('')}</div><button class="btn small full" style="margin-top:10px" data-act="talkdone">✓ He hablado 10 minutos</button></div>`;

const extraCard = () => `<div class="card"><div class="row sp"><h2>Inglés fuera de la app</h2><span class="muted">${day().ext || 0} min hoy</span></div><p class="muted">Serie, pódcast, TikTok en inglés, clase…</p><div class="row3">${[10, 20, 45].map(m => `<button class="btn ghost" data-act="ext" data-m="${m}">＋${m} min</button>`).join('')}</div></div>`;

// ================= acciones =================
const HACT = {
  fshow: el => { const c = fcOf(el); if (c) { c.show = true; fcDraw(c); } },
  fword: el => { const c = fcOf(el); if (!c || c.done) return; const g = +el.dataset.g; c.ans = g; if (c.mode !== 'extra') srGrade(c.id, g); else if (!g) { S.cards[c.id].box = 0; S.cards[c.id].due = today(); } feedDone(c, !!g); },
  fopt: el => { const c = fcOf(el); if (!c || c.done) return; c.ans = +el.dataset.v; const ok = c.ans === c.c; if (c.k === 'gap') errRecord(c.e, c.i, ok); if (c.k === 'pair') sndRec(c.i, ok); feedDone(c, ok); },
  fsaid: el => { const c = fcOf(el); if (c && !c.done) feedDone(c, true); },
  fnext: el => { const f = $('#feed'), i = FEED.cards.indexOf(fcOf(el)); f.scrollTo({ top: (i + 1) * f.clientHeight, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  epplay: () => sayLong(SERIES[EP.i].x), epslow: () => sayLong(SERIES[EP.i].x, 0.75),
  epshow: () => { EP.show = !EP.show; keep(render); },
  epans: el => { EP.ans[el.dataset.q] = +el.dataset.v; keep(render); },
  epdone: () => { if (!epNow()) return; day().ep = true; day().sec = (day().sec || 0) + Math.min(300, (Date.now() - EP.t0) / 1000); S.serie = { n: S.serie.n + 1, last: today() }; const e = SERIES[EP.i]; if (!S.mine.some(m => m.en === e.k[0])) S.mine.push({ id: 'm' + Date.now(), en: e.k[0], es: e.k[1], ex: '', t: 'mine' }); EP = null; save(); render(); window.scrollTo(0, 0); },
  exstart: () => { const st = examState(); if (!st.open && !st.early) return; if (!S.examRun || S.examRun.week !== st.week) S.examRun = buildExam(st.week); if (S.examRun.i < 0) S.examRun.i = 0; clockT = Date.now(); save(); render(); window.scrollTo(0, 0); },
  exans: el => { S.examRun.a[S.examRun.i] = +el.dataset.v; exNext(); },
  extype: () => { const t = val('exin'); if (!t) return toast('Escribe la frase o pulsa «No lo sé»'); S.examRun.a[S.examRun.i] = t; exNext(); },
  explay: () => { const r = S.examRun; if (r.plays >= 2) return; r.plays++; save(); sayLong(EXAMS[r.pack].x); render(); },
  exwrite: () => { const t = $('#exw').value.trim(); S.examRun.w = t; if (words(t).length < 30 && !confirm('Has escrito muy poco. ¿Seguir igualmente?')) return save(); detect(t, true); exNext(); },
  exfinish: () => { if (MR) return toast('Primero para la grabación'); if (!LAST['ex' + S.examRun.week] && !confirm('No has grabado el speaking. ¿Terminar igualmente?')) return; exTick(); examFinish(); location.hash = '#examen/nota'; },
  exover: el => { const e = S.exams.filter(x => x.run).slice(-1)[0], k = +el.dataset.k, q = e.run.q[k]; (e.run.ov = e.run.ov || {})[k] = true; e.pct = exPct(e.run); const h = errState(q.e).hist, j = h.lastIndexOf(0); if (j >= 0) h[j] = 1; S.itemMiss[q.e + q.i] = Math.max(0, (S.itemMiss[q.e + q.i] || 0) - 1); save(); keep(render); },
  exshare: () => { const e = S.exams.filter(x => x.run).slice(-1)[0]; if (e) shareText(examMsg(e)); },
  exowe: () => shareText(examMsg(S.exams.slice(-1)[0])),
  expaid: () => { S.exams.slice(-1)[0].paid = true; save(); render(); },
  setup: el => { if (el.dataset.k === 'remind' && !S.setup.remind) saveTimes(); S.setup[el.dataset.k] = !S.setup[el.dataset.k]; save(); render(); },
  stake: () => { S.stake = val('stk'); S.partner = val('prt'); save(); render(); if (S.stake) shareText(`Me comprometo a hacer un examen de inglés cada ${DOW[S.examDow]}. Si no me presento: ${S.stake}. Te mandaré la nota, ¡no me dejes escaquearme!`); },
  ics: () => { saveTimes(); const f = new File([icsText()], 'ingles.ics', { type: 'text/calendar' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && IOS) navigator.share({ files: [f] }).catch(() => { }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); } },
  gcald: () => { saveTimes(); window.open(gcal('Inglés: 2 minutos', today(), S.remind, 5, 'FREQ=DAILY'), '_blank', 'noopener'); },
  gcale: () => { saveTimes(); window.open(gcal('EXAMEN de inglés', examState().week, S.examTime, 25, 'FREQ=WEEKLY;BYDAY=' + BYDAY[S.examDow]), '_blank', 'noopener'); },
  copyurl: el => copyText(el.dataset.t, 'Copiada. Pégala en «Abrir URL».'),
  talk: el => copyText(talkPrompt(+el.dataset.i), 'Copiado. Pégalo en la IA y activa el modo voz.'),
  talkdone: () => { markDone('speak'); render(); },
  ext: el => { day().ext = (day().ext || 0) + +el.dataset.m; save(); toast('✓ Sumados ' + el.dataset.m + ' min'); keep(render); }
};
const keep = f => { const y = window.scrollY; f(); window.scrollTo(0, y); };
// Cambiar el día de examen no sirve para librarse de uno que ya está abierto
function saveTimes() {
  const r = val('rtime'), t = val('etime'), d = +$('#edow').value; if (r) S.remind = r; if (t) S.examTime = t;
  if (d !== S.examDow) { if (examState().open) toast('Haz primero el examen que tienes abierto'); else { S.examDow = d; S.examFrom = addDays(today(), 1); S.examRun = null; } }
  save();
}
