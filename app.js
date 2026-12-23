/* App de inglés de Amy · todo funciona en el móvil y sin servidor.
   Los datos se guardan en este dispositivo (localStorage + IndexedDB para audios). */

// ================= utilidades =================
const $ = s => document.querySelector(s);
const z = n => String(n).padStart(2, '0');
const dk = (d = new Date()) => d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
const addDays = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dk(d); };
const diffDays = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const fmt = k => new Date(k + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lvl = n => n == null ? '—' : LEVELS[Math.round(n * 2) / 2] || '—';
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }

// ================= estado =================
const KEY = 'amy-english-v2';
const fresh = () => ({ accent: 'en-GB', rate: 0.95, track: 'both', start: START, days: {}, cards: {}, mine: [], err: {}, itemMiss: {}, shadow: {}, speak: [], tests: [], grades: [], answers: {}, prepared: {}, ms: {}, videos: {}, srBroken: false,
  // hábito, serie y examen semanal (habit.js)
  realI: 0, serie: { n: 0, last: '' }, exams: [], examDow: 0, examFrom: '', examTime: '11:00', examRun: null, stake: '', partner: '', setup: {}, remind: '21:00', onb: false,
  // clases con IA, sonidos, intensivos y plan C1 (clase.js)
  lessons: [], classRun: null, sounds: {}, draft: {}, intens: null, intLog: [], goal: { min: 90, ints: 2 } });
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = fresh(); }
const OLD_SLUGS = ['julian_treasure_how_to_speak_so_that_people_want_to_listen', 'diarra_bousso_how_to_choose_clothes_for_longevity_not_the_landfill', 'amy_powney_how_to_fix_fashion_and_protect_the_planet', 'amy_cuddy_your_body_language_may_shape_who_you_are', 'joon_silverstein_luxury_not_landfill_the_waste_free_future_of_fashion', 'karinna_grant_what_s_the_point_of_digital_fashion'];
Object.keys(S.videos || {}).forEach(k => { if (/^\d+$/.test(k) && OLD_SLUGS[k]) { S.videos[OLD_SLUGS[k]] = S.videos[k]; delete S.videos[k]; } });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('No se pudo guardar'); } };
const today = () => dk();
const day = (k = today()) => S.days[k] || (S.days[k] = { done: {}, min: 0 });
const dayNum = () => Math.max(1, diffDays(S.start, today()) + 1);
const weekNum = () => Math.ceil(dayNum() / 7);
const allTests = () => [DIAGNOSIS, ...S.tests];

// ================= bloques del día =================
const BLOCKS = {
  clase: { n: 'Clase con Emma', min: 20, i: '👩‍🏫', go: '#clase' },
  cards: { n: 'Tarjetas', min: 8, i: '🗂️', go: '#vocab' },
  drill: { n: 'Tus errores', min: 8, i: '🎯', go: '#drill' },
  listen: { n: 'Listening', min: 12, i: '🎧', go: '#video' },
  shadow: { n: 'Shadowing', min: 7, i: '🗣️', go: '#shadow' },
  speak: { n: 'Speaking', min: 10, i: '🎙️', go: '#speak' }
};
function markDone(id, on = true, min = BLOCKS[id] ? BLOCKS[id].min : 0) {
  const d = day(), was = !!d.done[id];
  if (on === was) return;
  d.mb = d.mb || {};
  d.done[id] = on; d.min = Math.max(0, d.min + (on ? min : -(d.mb[id] ?? min))); d.mb[id] = min;
  save();
  if (on) { const n = Object.keys(BLOCKS).filter(b => d.done[b]).length; toast(n === Object.keys(BLOCKS).length ? '🔥 ¡Día completo!' : '✓ ' + (BLOCKS[id] ? BLOCKS[id].n : 'Hecho') + ' (' + n + '/' + Object.keys(BLOCKS).length + ')'); }
}
const activeDone = k => S.days[k] ? Object.keys(BLOCKS).filter(b => S.days[k].done[b]).length : 0;

// ================= errores: dominio y prioridad =================
const errState = id => S.err[id] || (S.err[id] = { hist: [], det: 0 });
function mastery(id) { const h = errState(id).hist.slice(-12); return h.length < 3 ? null : h.reduce((a, b) => a + b, 0) / h.length; }
function priority(e) { const m = mastery(e.id); return e.w * (1 - (m == null ? 0.25 : m)) + Math.min(errState(e.id).det, 6) * 0.3; }
function focusErrors() {
  const ranked = ERRORS.map(e => ({ e, p: priority(e) })).sort((a, b) => b.p - a.p);
  const top = ranked.slice(0, 4), off = dayNum() % 2; // rota entre los 4 más urgentes para no repetir
  return [top[0].e, top[1 + off].e];
}

// Detector de TUS errores en lo que escribes o dices
const DETECT = [
  [/\b(i am|i'm) agree\b/i, 'calco', '"I agree" (sin am)'],
  [/\bdepends? of\b/i, 'calco', '"depends on"'],
  [/\bcontact with (me|us|you|him|her)\b/i, 'calco', '"contact me" (sin with)'],
  [/\bin advice\b/i, 'calco', '"in advance"'],
  [/\bexplain(ed|s)? (me|him|her|us|them)\b/i, 'calco', '"explain sth to me"'],
  [/\bsay me\b/i, 'calco', '"tell me"'],
  [/\bdiscuss(ed|ing)? about\b/i, 'calco', '"discuss sth" (sin about)'],
  [/\bi have \d+ years\b/i, 'calco', '"I\'m 26"'],
  [/\bexperience on\b/i, 'calco', '"experience with / in"'],
  [/\bwant that (you|he|she|they|we)\b/i, 'calco', '"want you to…"'],
  [/\b(i|we|they|you) (live|work|study|know)\b[^.]{0,40}\bsince\b/i, 'since', 'con since → "have lived / have worked"'],
  [/\b(he|she) (lives|works|studies|knows)\b[^.]{0,40}\bsince\b/i, 'since', 'con since → "has lived / has worked"'],
  [/\blooking forward to (meet|see|hear|work|talk|speak|start|join)\b/i, 'ing', '"looking forward to meeting / hearing…"'],
  [/\b(am|'m|is|are|get|got|getting) used to (wake|work|speak|do|go|live|get|have|be|make|talk)\b/i, 'ing', '"used to + -ing"'],
  [/\b(interested in|good at) (work|analyse|analyze|learn|start|speak|do|make|use|move|go|be|manage|lead)\b/i, 'ing', 'preposición + -ing'],
  [/\b(before|without) (start|speak|analyse|analyze|learn|use|move|say|finish)\b/i, 'ing', 'preposición + -ing (before starting)'],
  [/\bpeople (is|was|has)\b/i, 'agree', '"people are"'],
  [/\b(informations|advices|an advice|experiences in)\b/i, 'agree', 'information / advice / experience son incontables'],
  [/\bthere was (a lot of|many|lots of) \w+s\b/i, 'agree', '"there were" + plural'],
  [/\bif i would\b/i, 'unreal', '"If I had…" (nunca if I would)'],
  [/\b(when|as soon as|before) (i|we|you) will\b/i, 'future', 'tras when/as soon as → presente'],
  [/\bdespite of\b/i, 'contrast', '"despite" (sin of) o "in spite of"'],
  [/\bdo you know (where|what|when|how) (is|are|does|do)\b/i, 'order', '"Do you know where the office is?"'],
  [/\bi like very much\b/i, 'order', '"I really like…"'],
  [/\b(i am|i'm) (economist|analyst|engineer)\b/i, 'articles', '"I\'m an economist"'],
  [/\bmaster (on|in)\b/i, 'articles', '"a master\'s in…"'],
  [/\bthe (fashion|life) (is|in)\b/i, 'articles', 'en general, sin "the"']
];
function detect(text, count = false) {
  const out = [];
  DETECT.forEach(([re, id, fix]) => { const m = text.match(re); if (m) { out.push({ id, hit: m[0], fix }); if (count) errState(id).det++; } });
  if (count && out.length) save();
  return out;
}
const flagsHtml = f => !f.length ? '<p class="ok">✓ No he detectado ninguno de tus errores típicos.</p>'
  : `<div class="flags"><b>Tus errores típicos aquí:</b>${f.map(x => `<div>✗ <i>${esc(x.hit)}</i> → ${esc(x.fix)} <a href="#drill/${x.id}">practicar</a></div>`).join('')}</div>`;

// ================= voz =================
let voices = [];
const loadVoices = () => { voices = 'speechSynthesis' in window ? speechSynthesis.getVoices() : []; };
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function utter(text, rate = S.rate) {
  const u = new SpeechSynthesisUtterance(text); u.lang = S.accent; u.rate = rate;
  const v = voices.find(v => v.lang.replace('_', '-') === S.accent && /natural|enhanced|premium|google/i.test(v.name)) || voices.find(v => v.lang.replace('_', '-') === S.accent) || voices.find(v => v.lang.startsWith('en'));
  if (v) u.voice = v;
  u.volume = 1;
  return u;
}
function say(text, rate = S.rate) {
  if (!('speechSynthesis' in window)) { toast('Este navegador no puede leer en voz alta'); return; }
  const u = utter(text, rate);
  const sy = speechSynthesis;
  if (sy.speaking || sy.pending) sy.cancel(); // en iPhone, cancelar sin necesidad bloquea la voz
  sy.speak(u);
  if (!voices.length) loadVoices();
  if (IOS && !S.ttsTip) { S.ttsTip = true; save(); toast('¿No suena? Quita el modo silencio del iPhone y sube el volumen'); }
}
const SRC = window.SpeechRecognition || window.webkitSpeechRecognition;
// En iPhone el reconocimiento de voz de la web falla (sobre todo con la app instalada).
// Allí usamos el dictado del teclado (🎤), que funciona siempre y transcribe muy bien.
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const useDictation = () => IOS || !SRC || S.srBroken;
function srFailed(err) {
  if (err === 'no-speech' || err === 'aborted') { toast('No te he oído. Prueba otra vez.'); return; }
  if (err !== 'network') { S.srBroken = true; save(); }
  toast(err === 'network' ? 'El reconocimiento de voz necesita internet' : 'Tu navegador no deja usar el reconocimiento de voz. Usa el dictado del teclado 🎤.');
  render();
}
function hearOnce(cb) {
  const r = new SRC(); r.lang = S.accent; r.interimResults = false; r.maxAlternatives = 1;
  r.onresult = e => cb(e.results[0][0].transcript);
  r.onerror = e => srFailed(e.error);
  try { r.start(); toast('🎙️ Te escucho…'); } catch (e) { srFailed('start'); }
}
const DICT_HELP = '<p class="muted dict-help">Toca el cuadro, pulsa el <b>🎤 del teclado</b> y habla en inglés. Si no ves el 🎤: Ajustes del iPhone → General → Teclado → Activar Dictado, y añade el teclado <b>English</b> (cámbialo con el 🌐).</p>';
const DICT = {}; // tiempos del dictado por cuadro: {t0, last}
document.addEventListener('input', e => {
  const el = e.target; if (!el.dataset || !el.dataset.dict) return;
  const d = DICT[el.dataset.dict] || (DICT[el.dataset.dict] = { t0: Date.now() });
  d.last = Date.now();
});
const words = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
function matchWords(target, heard) {
  const t = words(target), pool = {};
  words(heard).forEach(w => pool[w] = (pool[w] || 0) + 1);
  let ok = 0;
  const html = target.split(/\s+/).map(tok => { const w = words(tok)[0]; if (w && pool[w]) { pool[w]--; ok++; return esc(tok); } return w ? '<u class="miss">' + esc(tok) + '</u>' : esc(tok); }).join(' ');
  return { pct: Math.round(100 * ok / Math.max(1, t.length)), html };
}

// Speaking libre con transcripción
// · Android/Chrome: reconocimiento de voz continuo.
// · iPhone: dictado del teclado en un cuadro de texto (el tiempo se mide desde la primera palabra dictada).
let SP = null; // {prompt, ctx, t0, finals, interim, r, running, timer, result}
function speakStart(prompt, ctx) {
  SP = { prompt, ctx, t0: Date.now(), finals: [], interim: '', running: true, result: null };
  const startR = () => {
    const r = new SRC(); r.lang = S.accent; r.interimResults = true; r.continuous = true;
    r.onresult = e => { let im = ''; for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) SP.finals.push(e.results[i][0].transcript.trim()); else im += e.results[i][0].transcript; } SP.interim = im; const el = $('#live'); if (el) el.textContent = (SP.finals.join(' ') + ' ' + im).trim() || '…'; };
    r.onerror = e => { if (e.error === 'no-speech' || e.error === 'aborted') return; if (SP) { SP.running = false; clearInterval(SP.timer); } SP = null; srFailed(e.error); };
    r.onend = () => { if (SP && SP.running) { try { startR(); } catch (e) { } } };
    r.start(); SP.r = r;
  };
  try { startR(); } catch (e) { SP = null; srFailed('start'); return; }
  SP.timer = setInterval(() => { const el = $('#timer'); if (el && SP) el.textContent = clock((Date.now() - SP.t0) / 1000); }, 500);
  render();
}
const clock = s => Math.floor(s / 60) + ':' + z(Math.floor(s % 60));
function speakResult(prompt, ctx, text, secs) {
  const n = words(text).length;
  const res = { d: today(), prompt, ctx, text, secs: Math.round(secs), words: n, wpm: secs > 5 ? Math.round(n / (secs / 60)) : 0 };
  res.flags = detect(text, true);
  if (n >= 15) { S.speak.push(res); if (S.speak.length > 300) S.speak.shift(); markDone('speak'); }
  save();
  return res;
}
function speakStop() {
  const sp = SP; if (!sp) return;
  sp.running = false; clearInterval(sp.timer); try { sp.r.stop(); } catch (e) { }
  const secs = (Date.now() - sp.t0) / 1000;
  setTimeout(() => { sp.result = speakResult(sp.prompt, sp.ctx, (sp.finals.join(' ') + ' ' + sp.interim).trim(), secs); render(); }, 600);
}
function dictAnalyze(ctx, prompt) {
  const el = $('#dict-' + ctx); if (!el) return;
  const text = el.value.trim(); if (words(text).length < 3) { toast('Dicta (o escribe) tu respuesta primero'); return; }
  const d = DICT[ctx] || {}, secs = d.t0 && d.last ? (d.last - d.t0) / 1000 + 2 : 0;
  SP = { prompt, ctx, running: false, result: speakResult(prompt, ctx, text, secs) };
  delete DICT[ctx]; render();
}
const resultHtml = r => `<div class="result"><div class="stats"><div class="stat"><b>${r.wpm || '—'}</b><span>palabras/min</span></div><div class="stat"><b>${r.words}</b><span>palabras</span></div><div class="stat"><b>${r.secs ? clock(r.secs) : '—'}</b><span>tiempo</span></div></div>
  <p class="muted" style="margin-top:8px">Nativo conversando: ~140–160 · Objetivo semana 6: 100 · semana 9: 110</p>
  <div class="passage">${esc(r.text) || '<i>No he captado nada. Habla un poco más cerca del micro.</i>'}</div>${flagsHtml(r.flags)}
  <button class="btn ghost small" data-act="copy" data-t="${esc('Pregunta: ' + r.prompt + '\n\nMi respuesta (transcripción automática, ' + r.wpm + ' palabras/min):\n' + r.text)}">📋 Copiar para que me lo corrijas</button></div>`;
const speakBox = (prompt, ctx) => {
  const done = SP && SP.result && SP.ctx === ctx ? resultHtml(SP.result) : '';
  if (useDictation()) {
    return done + `${DICT_HELP}<textarea id="dict-${esc(ctx)}" data-dict="${esc(ctx)}" rows="5" autocapitalize="sentences" placeholder="Toca aquí y pulsa 🎤 en el teclado…"></textarea>
      <button class="btn full" style="margin-top:8px" data-act="dictgo" data-p="${esc(prompt)}" data-c="${esc(ctx)}">✓ Terminar y analizar</button>`;
  }
  if (SP && SP.running && SP.ctx === ctx) return `<div class="live-wrap"><div class="row sp"><span class="rec">● Te escucho</span><b id="timer">0:00</b></div><p id="live" class="live">…</p><button class="btn warn full" data-act="spstop">⏹ Terminar</button></div>`;
  return done + `<button class="btn full" data-act="spstart" data-p="${esc(prompt)}" data-c="${esc(ctx)}">${done ? '🔁 Otra vez' : '🎙️ Hablar (con transcripción)'}</button>`;
};

// ================= grabaciones (audio) =================
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('amy-english-rec', 1); r.onupgradeneeded = () => r.result.createObjectStore('recs', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function recPut(o) { const d = await idb(); return new Promise((res, rej) => { const tx = d.transaction('recs', 'readwrite'); tx.objectStore('recs').put(o); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
async function recAll() { const d = await idb(); return new Promise((res, rej) => { const q = d.transaction('recs').objectStore('recs').getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function recDel(id) { const d = await idb(); return new Promise(res => { const tx = d.transaction('recs', 'readwrite'); tx.objectStore('recs').delete(id); tx.oncomplete = res; }); }
let MR = null, MRt0 = 0, MRtimer = null, MRctx = null;
const LAST = {};       // última grabación de cada pantalla
const REC_CACHE = {};  // grabaciones ya cargadas, para poder compartirlas al instante
const extOf = mime => ({ 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3' })[mime] || 'm4a';
function cacheRec(r) {
  const blob = r.blob || new Blob([r.buf], { type: r.type || 'audio/mp4' });
  return REC_CACHE[r.id] = { id: r.id, blob, mime: (blob.type || 'audio/mp4').split(';')[0], secs: r.secs || 0, prompt: r.prompt || r.label || '', ctx: r.ctx, date: r.date, day: r.day, label: r.label, url: URL.createObjectURL(blob) };
}
// --- micrófono: en iPhone, cualquier otro sonido (voz, reproductor) puede quitárselo a la grabadora ---
const audioMode = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { } };
async function openMic() {
  const talking = 'speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending);
  if (talking) speechSynthesis.cancel();
  document.querySelectorAll('audio').forEach(a => { a.pause(); a.removeAttribute('src'); a.load(); });
  audioMode('play-and-record');
  if (talking) await new Promise(r => setTimeout(r, 300));
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: true }), t = st.getAudioTracks()[0];
    if (t && t.muted) await new Promise(r => { t.addEventListener('unmute', r, { once: true }); setTimeout(r, 1500); });
    return st;
  } catch (e) { audioMode('auto'); throw e; }
}
const closeMic = st => { st.getTracks().forEach(t => t.stop()); audioMode('auto'); };
// Si un paso se atasca, falla a tiempo en vez de esperar para siempre
const limit = (p, ms, e) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(e || new Error('tiempo agotado')), ms); })]).finally(() => clearTimeout(t)); };
const decode = async blob => limit(new OfflineAudioContext(1, 1, 16000).decodeAudioData(await blob.arrayBuffer()), 6000);
// Duración y volumen reales del audio (null si el navegador no sabe leerlo)
async function audioInfo(blob) {
  try {
    const b = await decode(blob), d = b.getChannelData(0); let peak = 0;
    for (let i = 0; i < d.length; i += 4) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
    return { secs: b.duration, peak };
  } catch (e) { return null; }
}
let recBusy = false;   // abriendo el micro o guardando
const REC_MSG = {};    // aviso de cada pantalla
async function recStart(label, ctx = 'free', prompt = label, retry = false) {
  if (MR || recBusy) return;
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Este navegador no permite grabar audio. Actualiza el iPhone o usa Safari.'); return; }
  recBusy = true; delete REC_MSG[ctx]; let st;
  try { st = await openMic(); }
  catch (e) { recBusy = false; render(); toast(e.name === 'NotAllowedError' ? 'Sin permiso de micrófono: Ajustes → Safari → Micrófono → Permitir' : 'No puedo usar el micrófono (' + e.name + ')'); return; }
  try {
    const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
    const m = type ? new MediaRecorder(st, { mimeType: type }) : new MediaRecorder(st), chunks = []; let why = '', done = false;
    const t0 = Date.now(), track = st.getAudioTracks()[0];
    m.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    m.onerror = e => { why = why || 'error ' + ((e.error && e.error.name) || ''); if (m.state !== 'inactive') m.stop(); };
    if (track) { track.addEventListener('ended', () => { why = why || 'micro cerrado'; if (m.state !== 'inactive') m.stop(); }); track.addEventListener('mute', () => { why = why || 'micro silenciado'; }); }
    m.onstop = async () => {
      if (done) return; done = true; recBusy = true;
      const wall = (Date.now() - t0) / 1000, mime = (m.mimeType || type || 'audio/mp4').split(';')[0], blob = new Blob(chunks, { type: mime });
      closeMic(st); clearInterval(MRtimer); MR = null; MRctx = null; render();
      const info = blob.size ? await audioInfo(blob) : { secs: 0, peak: 0 }, secs = info ? info.secs : wall;
      const empty = info ? secs < 0.7 || info.peak < 0.0005 : blob.size < 1500;
      if (empty) { // nunca se guarda un audio vacío ni se pisa uno bueno
        recBusy = false;
        if (!m.byUser && !retry && wall < 4) return recStart(label, ctx, prompt, true);
        REC_MSG[ctx] = `No se ha grabado nada. Cierra otras apps que usen audio, quita los auriculares Bluetooth y prueba otra vez. <span class="muted">(${esc(why || (m.byUser ? 'sin sonido' : 'cortada'))} · ${wall.toFixed(1)} s · ${secs.toFixed(1)} s · ${blob.size} B · ${esc(mime)})</span>`;
        return render();
      }
      try {
        // Guardamos los bytes (no el Blob): en iPhone es lo más fiable
        const rec = { id: Date.now(), date: today(), day: dayNum(), label, prompt, ctx, secs: Math.round(secs), type: mime, buf: await blob.arrayBuffer() };
        await recPut(rec);
        LAST[ctx] = cacheRec(rec);
        if (ctx.startsWith('d1-')) { S.d1 = S.d1 || {}; S.d1[ctx] = true; }
        markDone('speak'); save(); toast('✓ Grabación guardada');
        if (!m.byUser) REC_MSG[ctx] = `La grabación se ha cortado sola a los ${clock(secs)}. He guardado hasta ahí. <span class="muted">(${esc(why || 'cortada')})</span>`;
      } catch (e) { toast('No se pudo guardar la grabación (' + (e.message || e.name) + ')'); }
      recBusy = false; render();
    };
    m.start(1000); MR = m; MRctx = ctx; MRt0 = t0; recBusy = false;
    MRtimer = setInterval(() => { const el = $('#rtimer'); if (el) el.textContent = clock((Date.now() - MRt0) / 1000); }, 500);
    render();
  } catch (e) { closeMic(st); MR = null; MRctx = null; recBusy = false; render(); toast('No se pudo empezar a grabar (' + e.name + ')'); }
}
// stop() no siempre avisa en iPhone: si en 1,5 s no lo ha hecho, seguimos igualmente (onstop solo actúa una vez)
const stopRec = m => { try { if (m.state !== 'inactive') m.stop(); } catch (e) { } setTimeout(() => m.onstop(), 1500); };
function recStop() { if (MR && !MR.byUser) { MR.byUser = true; stopRec(MR); } }
// Las instrucciones para que una IA escuche el audio entero y corrija de verdad
const aiPrompt = q => `Eres mi profesora de inglés. Soy española, tengo un nivel B1 y me estoy preparando para entrevistas de trabajo en Londres (puestos de data y de buying & merchandising en moda).

Te adjunto un audio mío respondiendo a esta pregunta: "${q}"

Escucha el audio entero tal cual suena (no te bases en una transcripción automática) y corrígeme en español, con este formato:
1. Lo que dije, palabra por palabra, tal y como suena. Marca lo que no se entienda.
2. Pronunciación: las palabras y sonidos que pronuncio mal, cómo se dicen bien y un truco para cada uno.
3. Gramática y conjugaciones: cada error, la forma correcta y por qué.
4. Vocabulario y expresiones: lo que suena poco natural o traducido del español, y cómo lo diría un nativo.
5. Fluidez y entonación: ritmo, pausas, muletillas.
6. Mi respuesta mejorada, manteniendo mis ideas, para practicarla en voz alta.
7. Mi nivel CEFR estimado en speaking y las 3 cosas que más me harían subir.

Fíjate especialmente en mis errores típicos: calcos del español (I am agree, depends of, contact with me), present perfect con since/for, -ing después de preposición (looking forward to meeting), people is / there was + plural, y artículos.`;
const aiButtons = id => aiKey() ? checkBox('r' + id, 'airec', `data-id="${id}"`, '👩‍🏫 Que Emma me corrija') : `<p class="muted" style="margin:10px 0 6px">Para que una IA <b>escuche tu audio entero</b> y te corrija todo, pronunciación incluida:</p>
  <div class="row"><button class="btn small" data-act="aicopy" data-id="${id}">1 · Copiar instrucciones</button><button class="btn small" data-act="aishare" data-id="${id}">2 · Enviar el audio</button></div>
  <p class="muted" style="margin-top:6px">Envíalo a <b>Gemini</b> y pega las instrucciones en el mismo mensaje. <a href="#speak/ia">Ver paso a paso</a></p>`;
function recBox(prompt, ctx, label = prompt + ' · día ' + dayNum()) {
  if (MR && MRctx === ctx) return `<button class="btn warn full" data-act="recstop">⏹ Parar y guardar · <span id="rtimer">0:00</span></button><p class="rec" style="text-align:center;margin-top:6px">● Grabando… habla con naturalidad</p>`;
  const L = LAST[ctx];
  return (L ? `<div class="recdone"><b>✓ Grabado · ${clock(L.secs)}</b>${MR ? '<p class="muted">Podrás escucharla cuando termines de grabar.</p>' : `<audio controls preload="metadata" src="${L.url}"></audio>${aiButtons(L.id)}`}</div>` : '') +
    (REC_MSG[ctx] ? `<div class="flags">${REC_MSG[ctx]}</div>` : '') +
    `<button class="btn ${L ? 'ghost ' : ''}full" style="margin-top:10px" data-act="recstart" data-l="${esc(label)}" data-c="${esc(ctx)}" data-p="${esc(prompt)}" ${MR || recBusy ? 'disabled' : ''}>${recBusy ? 'Un momento…' : '🎙️ ' + (L ? 'Grabar otra vez' : 'Grabar mi respuesta')}</button>`;
}
const dictBox = (prompt, ctx) => `<details class="dictd"><summary>Opcional: medir palabras/minuto con el dictado</summary><div>${speakBox(prompt, ctx)}</div></details>`;
// Al abrir la app, recupera las grabaciones guardadas
// (las vacías, de menos de 1 segundo, no cuentan: así puedes repetirlas)
const recOk = r => (r.secs || 0) >= 1 && (!r.buf || r.buf.byteLength > 1500);
recAll().then(rs => { const bad = rs.filter(r => !recOk(r) && r.ctx && r.ctx.startsWith('d1-')); if (S.d1) bad.forEach(r => { delete S.d1[r.ctx]; }); rs.sort((a, b) => a.id - b.id).forEach(r => { const c = cacheRec(r); if (!recOk(r)) return; if (r.ctx) LAST[r.ctx] = c; if (r.ctx && r.ctx.startsWith('d1-')) { S.d1 = S.d1 || {}; S.d1[r.ctx] = true; } }); save(); if (!MR && !recBusy) render(); }).catch(() => { });

// ================= router =================
const ROUTES = {
  hoy: ['Hoy', vHoy], feed: ['Scroll', vFeed], serie: ['La serie', vSerie], examen: ['Examen semanal', vExam], habito: ['Que no te dé pereza', vHabito],
  clase: ['Clase particular', vClase], sonidos: ['Sonidos', vSonidos], escribir: ['Escribir', vEscribir], intensivo: ['Intensivo', vIntensivo], practica: ['Practicar', vPractica], drill: ['Tus errores', vDrill], errores: ['Mapa de errores', vErrores],
  vocab: ['Tarjetas', vVocab], shadow: ['Shadowing', vShadow], listen: ['Listening', vListen], video: ['Vídeo', vVideo], speak: ['Hablar', vSpeak],
  recs: ['Antes y después', vRecs], entrevista: ['Entrevistas', vEntrevista], q: ['Pregunta', vQuestion], sim: ['Simulacro', vSim],
  test: ['Re-test', vTest], progreso: ['Progreso', vProgreso], ajustes: ['Ajustes', vAjustes]
};
const PARENT = { clase: 'practica', sonidos: 'practica', escribir: 'practica', intensivo: 'practica', serie: 'hoy', examen: 'hoy', habito: 'hoy', speak: 'practica', drill: 'practica', errores: 'practica', vocab: 'practica', shadow: 'practica', listen: 'practica', video: 'listen', recs: 'speak', q: 'entrevista', sim: 'entrevista', test: 'progreso', ajustes: 'progreso' };
const parse = () => { const [r, a] = location.hash.slice(1).split('/'); return { r: ROUTES[r] ? r : 'hoy', a: a ? decodeURIComponent(a) : '' }; };
let R = parse();
function render() {
  R = parse();
  examSweep(); intSweep();
  const [title, fn] = ROUTES[R.r];
  $('#title').textContent = title;
  $('#back').hidden = !PARENT[R.r];
  document.body.classList.toggle('infeed', R.r === 'feed');
  $('main').innerHTML = fn(R.a);
  if (R.r === 'feed') feedMount();
  const nav = PARENT[R.r] || R.r;
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.r === nav));
  if (R.r === 'recs') fillRecs();
}
window.addEventListener('hashchange', () => { const prev = R.r; if (SP && SP.running) speakStop(); if ('speechSynthesis' in window && speechSynthesis.speaking) speechSynthesis.cancel(); clockT = Date.now(); if (prev !== parse().r || parse().r === 'video') { DR = null; CS = null; SIMS = null; VQ = {}; VSHOW = false; EP = null; SN = null; if (CREC) micStop(true); } render(); window.scrollTo(0, 0); });

// ================= HOY =================
const vidDone = slug => S.videos[slug] && S.videos[slug].score != null;
function nextVideo() { const p = vidPool(); return p.find(v => !vidDone(v.slug)) || p.slice().sort((a, b) => S.videos[a.slug].score - S.videos[b.slug].score)[0]; }
function speakPromptToday() {
  const n = dayNum();
  if (n % 2) { const qs = trackQs(); return { p: qs[Math.floor(n / 2) % qs.length].q, why: 'pregunta de entrevista del día' }; }
  const e = focusErrors()[0]; return { p: e.speak[Math.floor(n / 2) % e.speak.length], why: 'para tu error: ' + e.t };
}
function retestDue() { return RETESTS.find(t => dayNum() >= t.week * 7 - 3 && !S.tests.some(x => x.form === t.id)); }
function vHoy() {
  const d = day(), n = activeDone(today()), fe = focusErrors(), due = dueCards().length, ms = MILESTONES.find(m => m.w === weekNum()), rt = retestDue(), sp = speakPromptToday(), nv = nextVideo();
  const sub = {
    clase: S.classRun ? 'Tienes una clase a medias' : aiKey() ? 'Te escucha y te corrige' : 'Conéctala en 2 minutos',
    cards: due ? due + ' para repasar + nuevas' : 'Palabras nuevas de hoy',
    drill: 'Hoy: ' + fe.map(e => e.t).join(' + '),
    listen: (vidDone(nv.slug) ? 'Repaso ' : 'Vídeo ') + nv.lvl + ': ' + nv.title + ' (' + nv.who + ')',
    shadow: '5 frases · ' + SHADOW[dayNum() % SHADOW.length].g,
    speak: '«' + sp.p + '»'
  };
  const missingSpeak = DIAGNOSIS.skills.speaking == null, d1done = S.d1 && S.d1['d1-0'] && S.d1['d1-1'];
  return `
  ${homeTop()}
  ${missingSpeak && !d1done ? `<div class="card hi"><h2>🎙️ Falta tu speaking del diagnóstico</h2><p>Graba tus dos respuestas del día 1 (también quedan como tu "antes"):</p><a class="btn full" href="#speak/dia1">Hacerlo ahora</a></div>` : ''}
  ${missingSpeak && d1done && !S.d1seen ? `<div class="card"><h2>✓ Speaking del diagnóstico grabado</h2><p class="muted">Mándalo a corregir a Gemini con los botones de cada grabación y apunta el nivel que te dé en Progreso (o pásamelo).</p><div class="row"><a class="btn small" href="#speak/dia1">Ver mis grabaciones</a><button class="btn ghost small" data-act="d1seen">Ya está</button></div></div>` : ''}
  ${rt ? `<div class="card hi"><h2>📈 Toca ${rt.title}</h2><p class="muted">35 minutos. Cuenta como tu día completo y como tu examen de la semana.</p><a class="btn full" href="#test/${rt.id}">Empezar re-test</a></div>` : ''}
  <details class="card plan" ${dayOk(today()) ? 'open' : ''}><summary>Plan completo <span class="muted">${n}/${Object.keys(BLOCKS).length} · ${dayMin(today())} min hoy</span></summary>
    <p class="muted">Para los días con ganas. Lo que hagas deslizando también suma aquí.</p>
    ${Object.entries(BLOCKS).map(([id, b]) => `<div class="task"><button class="check ${d.done[id] ? 'on' : ''}" data-act="toggle" data-id="${id}" aria-label="Marcar ${b.n}">${d.done[id] ? '✓' : ''}</button>
      <a class="body" href="${b.go}"><b>${b.i} ${b.n}</b> <span class="tag">${b.min} min</span><div class="muted">${esc(sub[id])}</div></a></div>`).join('')}
  </details>
  ${extraCard()}
  <div class="stats"><div class="stat"><b>${totalHours().toFixed(1)}</b><span>horas totales</span></div><div class="stat"><b>${learnedCount()}</b><span>palabras aprendidas</span></div><div class="stat"><b>${lastWpm() || '—'}</b><span>palabras/min</span></div></div>
  ${ms ? `<div class="card" style="margin-top:14px"><h2>🎯 Hito de la semana ${ms.w}: ${ms.t}</h2>${ms.k.map((k, i) => msRow(ms.w, i, k)).join('')}</div>` : ''}`;
}
const msRow = (w, i, k) => `<label class="msrow"><input type="checkbox" data-act="ms" data-k="${w}-${i}" ${S.ms[w + '-' + i] ? 'checked' : ''}> <span>${esc(k)}</span></label>`;
const lastWpm = () => { const l = S.speak.filter(s => s.secs >= 30).slice(-5); return l.length ? Math.round(l.reduce((a, b) => a + b.wpm, 0) / l.length) : 0; };

// ================= PRACTICAR =================
function vPractica() {
  const fe = focusErrors();
  return `<div class="grid2">
    <a class="tile" href="#clase"><span class="i">👩‍🏫</span><b>Clase con Emma</b><span>Te escucha y te corrige</span></a>
    <a class="tile" href="#sonidos"><span class="i">👄</span><b>Sonidos</b><span>Pronunciación, uno a uno</span></a>
    <a class="tile" href="#escribir"><span class="i">✍️</span><b>Escribir</b><span>Con corrección</span></a>
    <a class="tile" href="#intensivo"><span class="i">🏕️</span><b>Intensivo de finde</b><span>${S.intens ? fmt(S.intens.sat) : 'Elige fecha'}</span></a>
    <a class="tile" href="#drill"><span class="i">🎯</span><b>Tus errores</b><span>Hoy: ${esc(fe[0].t)}</span></a>
    <a class="tile" href="#vocab"><span class="i">🗂️</span><b>Tarjetas</b><span>${dueCards().length} para repasar</span></a>
    <a class="tile" href="#shadow"><span class="i">🗣️</span><b>Shadowing</b><span>Escucha, repite, puntuación</span></a>
    <a class="tile" href="#listen"><span class="i">🎧</span><b>Listening</b><span>${VIDS.filter(v => vidDone(v.slug)).length}/${VIDS.length} vídeos · B1 a C2</span></a>
    <a class="tile" href="#serie"><span class="i">📺</span><b>La serie</b><span>${epDone()}/${SERIES.length} episodios</span></a>
    <a class="tile" href="#examen"><span class="i">📝</span><b>Examen semanal</b><span>Cada ${DOW[S.examDow]}</span></a>
    <a class="tile" href="#errores"><span class="i">🗺️</span><b>Mapa de errores</b><span>Reglas y dominio</span></a>
    <a class="tile" href="#speak"><span class="i">🎙️</span><b>Hablar</b><span>Monólogo + detector</span></a>
  </div>
  <div class="card"><h2>💡 Speaking sin depender de nadie</h2>${SPEAK_IDEAS.map(x => `<details><summary>${esc(x.t)}</summary><div>${esc(x.d)}</div></details>`).join('')}</div>`;
}

// ---------- drill de errores ----------
let DR = null;
const normal = s => ' ' + s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?,;:"]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
const CONTR = [["i'm", 'i am'], ["i've", 'i have'], ["i'll", 'i will'], ["i'd", 'i would'], ["don't", 'do not'], ["didn't", 'did not'], ["it's", 'it is'], ["can't", 'cannot'], ["we're", 'we are'], ["you're", 'you are'], ["that's", 'that is'], ["hadn't", 'had not'], ["wouldn't", 'would not']];
const canon = s => CONTR.reduce((t, [a, b]) => t.split(' ' + a + ' ').join(' ' + b + ' '), normal(s)).trim();
function buildDrill(ids) {
  const items = [];
  ids.forEach(id => {
    const e = ERRORS.find(x => x.id === id); if (!e) return;
    const scored = e.items.map((it, i) => ({ e, it, i, k: id + i, s: (S.itemMiss[id + i] || 0) * 2 + Math.random() }));
    scored.sort((a, b) => b.s - a.s).slice(0, ids.length === 1 ? 8 : 4).forEach(x => items.push(x));
  });
  return { items: shuffle(items), i: 0, ans: null, ok: 0, ids, seed: Math.random() };
}
function vDrill(a) {
  if (!DR || (a && DR.ids.join() !== a)) DR = buildDrill(a ? [a] : focusErrors().map(e => e.id));
  if (DR.i >= DR.items.length) {
    const pct = Math.round(100 * DR.ok / DR.items.length);
    return `<div class="card flash"><div class="big">${DR.ok}/${DR.items.length} · ${pct}%</div><p>${pct >= 80 ? '¡Muy bien! Este error se está yendo.' : 'Bien hecho: los que fallaste volverán más a menudo hasta que salgan solos.'}</p>
      ${DR.ids.map(id => { const e = ERRORS.find(x => x.id === id); const m = mastery(id); return `<p><b>${esc(e.t)}</b>: dominio ${m == null ? '—' : Math.round(m * 100) + '%'}</p>`; }).join('')}
      <div class="row" style="justify-content:center"><button class="btn" data-act="drillagain">Otra ronda</button><a class="btn ghost" href="#hoy">Volver a Hoy</a></div></div>`;
  }
  const x = DR.items[DR.i], it = x.it;
  let body;
  if (it.mc) {
    body = `<p class="q">${esc(it.mc)}</p>` + ordOf(it.o.length, x.k + DR.seed).map(i => [it.o[i], i]).map(([o, i]) => `<button class="opt ${DR.ans != null ? (i === it.c ? 'good' : i === DR.ans ? 'bad' : '') : ''}" data-act="mc" data-i="${i}" ${DR.ans != null ? 'disabled' : ''}>${esc(o)}</button>`).join('');
  } else {
    body = `<p class="muted">Escribe la frase bien${it.h ? ' ' + esc(it.h) : ''}:</p><p class="q wrong">${esc(it.fix)}</p>
      <textarea id="fixin" rows="2" autocapitalize="sentences" ${DR.ans != null ? 'disabled' : ''} placeholder="Escríbela correcta…">${esc(DR.typed || '')}</textarea>`;
    if (DR.ans == null) body += `<button class="btn full" data-act="fixcheck">Comprobar</button>`;
  }
  let fb = '';
  if (DR.ans != null) {
    const good = DR.ans === true || (it.mc && DR.ans === it.c);
    fb = `<div class="fb ${good ? 'good' : 'bad'}">${good ? '✓ ¡Correcto!' : '✗ No exactamente.'}${it.fix ? `<div>Modelo: <b>${esc(it.a[0])}</b></div>` : ''}<div class="muted rule">${x.e.rule}</div></div>`;
    if (it.fix && DR.ans === 'pending') fb = `<div class="fb">Mi respuesta modelo: <b>${esc(it.a[0])}</b><p class="muted">No coincide letra a letra. ¿La tuya era correcta también?</p><div class="row"><button class="btn small" data-act="selfgrade" data-ok="1">Sí, estaba bien</button><button class="btn small ghost" data-act="selfgrade" data-ok="0">No, fallé</button></div></div>`;
    else fb += `<button class="btn full" data-act="drillnext">Siguiente →</button>`;
  }
  return `<div class="row sp"><span class="tag">${esc(x.e.t)}</span><span class="muted">${DR.i + 1}/${DR.items.length}</span></div>
    <div class="bar"><i style="width:${100 * DR.i / DR.items.length}%"></i></div><div class="card">${body}${fb}</div>`;
}
function errRecord(id, i, ok) {
  const st = errState(id), k = id + i;
  st.hist.push(ok ? 1 : 0); if (st.hist.length > 40) st.hist.shift();
  S.itemMiss[k] = ok ? Math.max(0, (S.itemMiss[k] || 0) - 1) : (S.itemMiss[k] || 0) + 1;
}
function drillRecord(ok) {
  const x = DR.items[DR.i];
  errRecord(x.e.id, x.i, ok);
  if (ok) DR.ok++;
  if (DR.i === DR.items.length - 1) markDone('drill');
  save();
}

function vErrores() {
  return `<p class="muted">Tus errores, ordenados por prioridad. Sube el dominio practicando; si el detector los pilla al hablar o escribir, suben de prioridad.</p>` +
    ERRORS.map(e => ({ e, p: priority(e) })).sort((a, b) => b.p - a.p).map(({ e }) => { const m = mastery(e.id); const st = errState(e.id); return `<div class="card"><div class="row sp"><h2>${esc(e.t)}</h2><span class="tag ${m != null && m >= .85 ? '' : 'w'}">${m == null ? 'sin datos' : Math.round(m * 100) + '%'}</span></div>
      <div class="bar"><i style="width:${m == null ? 0 : m * 100}%"></i></div><p class="rule">${e.rule}</p>${st.det ? `<p class="muted">Detectado ${st.det} ${st.det === 1 ? 'vez' : 'veces'} en lo que has dicho o escrito.</p>` : ''}<a class="btn small" href="#drill/${e.id}">Practicar este</a></div>`; }).join('');
}

// ---------- tarjetas (repetición espaciada) ----------
const IV = [0, 1, 3, 7, 14, 30, 60, 120];
const NEW_PER_DAY = 10;
const pool = () => [...VOCAB, ...S.mine];
const dueCards = () => pool().filter(c => S.cards[c.id] && S.cards[c.id].due <= today());
const learnedCount = () => Object.values(S.cards).filter(c => c.box >= 3).length;
const MAX_REVIEW = 20; // tope por sesión: si vuelves tras unos días, no te espera una montaña
let CS = null;
const cardOrder = () => ({ diag: 0, mine: 0, job: 1, real: 2, c1: 4, data: S.track === 'buy' ? 3 : 2, buy: S.track === 'data' ? 3 : 2 });
function buildCards() {
  return { q: [...shuffle(dueCards()).slice(0, MAX_REVIEW), ...freshCards().slice(0, newQuota())].map(c => c.id), show: false, n: 0 };
}
function vVocab(a) {
  if (a === 'add') return vAddWord();
  if (!CS) CS = buildCards();
  if (!CS.q.length) return `<div class="card flash"><div class="big">✓ Al día</div><p>${CS.n ? 'Has repasado ' + CS.n + ' tarjetas.' : 'No tienes tarjetas pendientes hoy.'} Mañana vuelven las que tocan.</p></div>
    <a class="btn ghost full" href="#vocab/add">＋ Añadir una palabra mía</a>${vocabList()}`;
  const c = pool().find(x => x.id === CS.q[0]), st = S.cards[c.id], isNew = !st, rev = !!st && st.box >= 2; // las que ya conoces, al revés: del español al inglés
  return `<div class="row sp"><span class="tag">${isNew ? 'NUEVA' : 'repaso'} · ${({ diag: 'de tu diagnóstico', buy: 'buying', data: 'data', job: 'entrevistas', real: 'día a día', c1: 'nivel C1', mine: 'tuya' })[c.t]}</span><span class="muted">${CS.q.length} quedan</span></div>
    <div class="card flash card-word"><div class="big">${esc(rev ? c.es : c.en)}</div>${rev && !CS.show ? '' : `<button class="btn ghost small" data-act="say" data-t="${esc(c.en + '. ' + (c.ex || ''))}">🔊</button>
      <p class="ex">${esc(c.ex || '')}</p>`}${CS.show ? `<p class="es">${esc(rev ? c.en : c.es)}</p>` : ''}</div>
    ${CS.show ? `<div class="row3"><button class="btn warn" data-act="card" data-g="0">No me acordaba</button><button class="btn" data-act="card" data-g="1">Bien</button><button class="btn ghost" data-act="card" data-g="2">Fácil</button></div>`
      : `<button class="btn full" data-act="reveal">${rev ? 'Ver en inglés' : 'Ver significado'}</button><p class="muted" style="text-align:center;margin-top:8px">${rev ? 'Dilo en inglés en voz alta, dentro de una frase, antes de girarla.' : 'Antes de girarla, di el significado en voz alta.'}</p>`}`;
}
function srGrade(id, g) {
  const st = S.cards[id] || (S.cards[id] = { box: 0, due: today(), added: today() });
  st.last = today();
  if (g === 0) { st.box = 0; st.due = today(); }
  else { st.box = Math.min(IV.length - 1, st.box + g); st.due = addDays(today(), IV[st.box]); }
}
function cardGrade(g) {
  const id = CS.q.shift(); srGrade(id, g);
  if (g === 0) CS.q.splice(Math.min(3, CS.q.length), 0, id);
  CS.n++; CS.show = false;
  if (CS.n >= 12 || !CS.q.length) markDone('cards');
  save();
}
function vAddWord() {
  return `<div class="card"><h2>Añadir palabra</h2><p class="muted">Lo que oigas en un vídeo, en una serie o en una oferta de trabajo.</p>
    <label>En inglés</label><input id="wen" autocapitalize="none"><label>En español</label><input id="wes"><label>Frase de ejemplo (opcional)</label><input id="wex">
    <button class="btn full" style="margin-top:12px" data-act="addword">Guardar</button></div>`;
}
function vocabList() {
  const learning = pool().filter(c => S.cards[c.id]);
  return `<div class="card" style="margin-top:14px"><h2>Tu vocabulario (${learning.length}/${pool().length} empezadas)</h2>${learning.slice(-40).reverse().map(c => `<div class="wl"><b>${esc(c.en)}</b> — ${esc(c.es)} <span class="muted">· nivel ${S.cards[c.id].box}</span></div>`).join('') || '<p class="muted">Aún ninguna.</p>'}</div>`;
}

// ---------- shadowing ----------
function shadowScore(p, h) { const m = matchWords(p, h); SH.res = { ...m, heard: h }; S.shadow[p] = Math.max(S.shadow[p] || 0, m.pct); const k = '_' + today(); (S.shadow[k] = S.shadow[k] || []).push(m.pct); if (S.shadow[k].length >= 5) markDone('shadow'); save(); render(); }
let SH = null;
function vShadow(a) {
  const gi = a !== '' && !isNaN(+a) ? +a : dayNum() % SHADOW.length;
  if (!SH || SH.g !== gi) SH = { g: gi, i: 0, res: null };
  const grp = SHADOW[gi], p = grp.p[SH.i % grp.p.length], todayN = (S.shadow['_' + today()] || []).length;
  return `<div class="chips">${SHADOW.map((g, i) => `<a class="chip ${i === gi ? 'on' : ''}" href="#shadow/${i}">${esc(g.g)}</a>`).join('')}</div>
  <div class="card"><p class="muted">1) Escucha · 2) Repite <b>imitando ritmo y entonación</b>, no solo las palabras · 3) Mira lo que no se entendió.</p>
    <p class="q big-q">${SH.res ? SH.res.html : esc(p)}</p>
    <div class="row"><button class="btn ghost" data-act="say" data-t="${esc(p)}">🔊 Escuchar</button><button class="btn ghost" data-act="sayslow" data-t="${esc(p)}">🐢 Despacio</button>${useDictation() ? '' : `<button class="btn" data-act="shadowgo" data-t="${esc(p)}">🎙️ Repetir</button>`}</div>
    ${useDictation() ? `${DICT_HELP}<input id="shin" data-dict="sh" autocapitalize="sentences" autocomplete="off" placeholder="Toca aquí, pulsa 🎤 y repite la frase"><button class="btn full" style="margin-top:8px" data-act="shadowcheck" data-t="${esc(p)}">✓ Comprobar</button>` : ''}
    ${SH.res ? `<div class="fb ${SH.res.pct >= 85 ? 'good' : SH.res.pct >= 60 ? '' : 'bad'}"><b>${SH.res.pct}%</b> entendido · <span class="muted">Oí: «${esc(SH.res.heard)}»</span><div class="muted">Las palabras subrayadas no se reconocieron: repítelas más claras.</div></div>` : ''}
    <div class="row sp" style="margin-top:10px"><span class="muted">Hoy: ${todayN}/5 frases ${S.shadow[p] ? '· tu mejor: ' + S.shadow[p] + '%' : ''}</span><button class="btn small" data-act="shadownext">Siguiente →</button></div></div>
`;
}

// ---------- listening: vídeos elegidos con preguntas ----------
let VQ = {}, VQS = '', VSHOW = false; // respuestas en curso, de qué vídeo son y si se ven los resultados
const LV_ORDER = { B1: 0, 'B1+': 1, B2: 2, 'B2+': 3, C1: 4, 'C1+': 5, C2: 6 };
const VIDS = VIDEOS.slice().sort((a, b) => LV_ORDER[a.lvl] - LV_ORDER[b.lvl]);
const lvGroup = v => v.lvl.slice(0, 2);
const vidPool = () => S.lvl && S.lvl !== 'all' ? VIDS.filter(v => lvGroup(v) === S.lvl) : VIDS;
const lvChips = () => `<div class="chips">${[['all', 'Todos'], ['B1', 'B1'], ['B2', 'B2'], ['C1', 'C1'], ['C2', 'C2']].map(([k, n]) => `<button class="chip ${(S.lvl || 'all') === k ? 'on' : ''}" data-act="lvl" data-k="${k}">${n}${k !== 'all' ? ' · ' + VIDS.filter(v => lvGroup(v) === k).length : ''}</button>`).join('')}</div>`;
function vListen() {
  const nv = nextVideo(), pool = vidPool(), done = pool.filter(v => vidDone(v.slug)), scores = VIDS.filter(v => vidDone(v.slug)).sort((a, b) => S.videos[a.slug].date < S.videos[b.slug].date ? -1 : 1).map(v => S.videos[v.slug].first);
  return `<p class="muted">Elige el nivel del audio:</p>${lvChips()}
  <div class="card hi"><span class="tag">${vidDone(nv.slug) ? 'para repasar' : 'el siguiente'} · ${nv.lvl}</span><h2 style="margin-top:8px">${esc(nv.title)}</h2><p class="muted">${esc(nv.who)} · acento ${esc(nv.acc)} · del ${nv.from} al ${nv.to}</p><a class="btn full" href="#video/${nv.slug}">Empezar</a></div>
  <div class="card"><h2>${S.lvl && S.lvl !== 'all' ? 'Vídeos ' + S.lvl : 'Todos los vídeos'} · ${done.length}/${pool.length} hechos</h2>${pool.map(v => `<a class="wl link row sp" href="#video/${v.slug}"><span><b>${esc(v.title)}</b><br><span class="muted">${esc(v.who)} · ${v.lvl} · acento ${esc(v.acc)}</span></span><span class="tag ${vidDone(v.slug) && S.videos[v.slug].score < 70 ? 'w' : ''}">${vidDone(v.slug) ? S.videos[v.slug].score + '%' : 'nuevo'}</span></a>`).join('')}</div>
  ${scores.length > 1 ? `<div class="card"><h2>Tu comprensión (1.ª vez, por orden)</h2>${spark(scores, 100)}</div>` : ''}
  <div class="card"><h2>Cómo se hace (12 min)</h2><ol>${LISTEN_STEPS.map(m => `<li>${m}</li>`).join('')}</ol>
    <p class="muted">Cada semana te pondré vídeos nuevos desde la sesión de inglés.</p></div>`;
}
// Subtítulos: se leen de TED al corregir. SUBS[vídeo] = frases, 'cargando' o 'error'
const SUBS = {};
async function subsLoad(slug) {
  const t = TALK_T[slug]; if (!t || Array.isArray(SUBS[slug]) || SUBS[slug] === 'cargando') return; SUBS[slug] = 'cargando';
  try {
    const txt = await limit(fetch(`https://hls.ted.com/project_masters/${t.id[0]}/subtitles/en/full.vtt?intro_master_id=${t.id[1]}`).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }), 12000);
    const cues = txt.replace(/\r/g, '').split(/\n\n+/).map(b => { const m = b.match(/(?:(\d+):)?(\d+):(\d+\.\d+) -->.*\n([\s\S]+)/); return m && { t: (+m[1] || 0) * 3600 + m[2] * 60 + +m[3], x: m[4].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s*\n\s*/g, ' ').trim() }; }).filter(Boolean);
    if (!cues.length) throw new Error('vacío'); SUBS[slug] = cues;
  } catch (e) { SUBS[slug] = 'error'; }
  document.querySelectorAll(`.subt[data-s="${slug}"]`).forEach(el => { el.innerHTML = subsHtml(slug, +el.dataset.q); });
}
function subsHtml(slug, k) {
  const t = TALK_T[slug] && TALK_T[slug].q[k]; if (!t) return '';
  const [parts, key] = t, c = SUBS[slug], near = (a, b) => Math.abs(a - b) < 0.15;
  const seg = ([a, b]) => c.filter(x => x.t > a - 0.15 && x.t < b + 0.15).map(x => `<p class="${key.some(s => near(s, x.t)) ? 'key' : ''}"><time>${clock(Math.floor(x.t))}</time><span lang="en">${esc(x.x)}</span></p>`).join('');
  return `<div class="row sp"><b>🕐 Lo dice en el ${clock(Math.floor(key[0]))}</b><button class="btn small" data-act="vclip" data-s="${slug}" data-t="${Math.max(0, Math.floor(parts[0][0]) - 1)}">▶ Ver este trozo</button></div>` +
    (Array.isArray(c) ? parts.map(seg).join('<p class="gap">···</p>') : c === 'error' ? `<p class="muted">No he podido cargar el texto de TED. Con ▶ lo ves subtitulado en el vídeo. <button class="mini" data-act="vsubs" data-s="${slug}">Reintentar</button></p>` : '<p class="muted">Cargando subtítulos…</p>');
}
// Las preguntas van aparte (#vrest): así se redibujan sin reiniciar el vídeo
function vRest(v) {
  const st = S.videos[v.slug], checked = VSHOW && st && st.ans;
  const qs = v.qs.map((q, k) => `<div class="card"><p class="q">${k + 1}. ${esc(q.q)}</p>${shown(q.o, q.q).map(val => { const o = val < 0 ? 'No lo sé' : q.o[val]; let cls = VQ[k] === val ? 'sel' : ''; if (checked) { if (val !== q.c && VQ[k] !== val) return ''; cls = val === q.c ? 'good' : 'bad'; } return `<button class="opt ${cls} ${val === -1 ? 'idk' : ''}" data-act="vans" data-q="${k}" data-v="${val}" ${checked ? 'disabled' : ''}>${checked ? `<small>${val !== q.c ? '✗ Tu respuesta' : VQ[k] === val ? '✓ Tu respuesta, correcta' : '✓ La correcta'}</small>` : ''}${esc(o)}</button>`; }).join('')}${checked ? `<div class="subt" data-s="${v.slug}" data-q="${k}">${subsHtml(v.slug, k)}</div>` : ''}</div>`).join('');
  const all = v.qs.every((_, k) => VQ[k] !== undefined), nx = vidPool().find(x => x.slug !== v.slug && !vidDone(x.slug));
  return `${!checked && st && st.ans ? `<div class="card"><p>Este vídeo ya lo hiciste (${st.score}%). Puedes responder otra vez desde cero.</p><button class="btn ghost small" data-act="vlast" data-s="${v.slug}">Ver mis respuestas de la última vez</button></div>` : ''}${checked ? '' : qs}
  ${checked ? `<div class="card hi"><h2>${st.score >= 80 ? '¡Muy bien! ' : st.score >= 50 ? 'Bien. ' : 'Normal al principio. '}${st.score}%</h2>
      <p>${v.qs.filter((q, k) => VQ[k] === q.c).length} de ${v.qs.length} bien. Debajo tienes cada pregunta corregida, con el minuto y lo que dice. Pulsa <b>▶ Ver este trozo</b> para oírlo con subtítulos.</p>
      <button class="btn ghost small" data-act="vredo" data-s="${v.slug}">Repetir preguntas</button>${nx ? `<a class="btn full" style="margin-top:10px" href="#video/${nx.slug}">Siguiente vídeo →</a>` : ''}</div>
    ${qs}
    <div class="card"><h2>Vocabulario clave</h2>${v.vocab.map(([en, es, ex]) => `<div class="wl"><b>${esc(en)}</b> — ${esc(es)} <button class="mini" data-act="say" data-t="${esc(en + '. ' + ex)}">🔊</button><br><span class="muted"><i>${esc(ex)}</i></span></div>`).join('')}
      <button class="btn small" style="margin-top:8px" data-act="vvocab" data-s="${v.slug}">＋ Añadir a mis tarjetas</button></div>
    <div class="card"><h2>Resúmelo en voz alta (30–60 s)</h2><p>${esc(v.sum)}</p><a class="btn ghost full" href="#speak/${encodeURIComponent(v.sum)}">🎙️ Ir a hablar</a></div>${nx ? `<a class="btn full" href="#video/${nx.slug}">Siguiente vídeo →</a>` : ''}`
    : `<button class="btn full" data-act="vcheck" data-s="${v.slug}" ${all ? '' : 'disabled'}>Ver resultados</button>`}`;
}
function vVideo(a) {
  const v = a === '' ? nextVideo() : VIDS.find(x => x.slug === a); if (!v) return '<p>No existe.</p>';
  // «#video» a secas elige el siguiente: se fija cuál es para que no cambie solo a mitad
  if (a === '') { history.replaceState(null, '', '#video/' + v.slug); R.a = v.slug; }
  if (VQS !== v.slug) { VQS = v.slug; VQ = {}; VSHOW = false; }
  const st = S.videos[v.slug];
  return `<div class="card"><div class="row sp"><span class="tag">${v.lvl} · acento ${esc(v.acc)}</span>${st && st.score != null ? `<b>${st.score}%</b>` : ''}</div>
    <h2 style="margin-top:8px">${esc(v.title)}</h2><p class="muted">${esc(v.who)} · ${esc(v.why)}</p>
    <p class="hl">▶ Mira <b>del ${v.from} al ${v.to}</b> sin subtítulos (2 veces como máximo). Puedes responder mientras lo escuchas.</p>
    <a class="go" href="https://www.ted.com/talks/${v.slug}" target="_blank" rel="noopener">¿No carga? Ábrelo en TED ↗</a></div>
  <div class="video vstick"><iframe src="https://embed.ted.com/talks/${v.slug}" title="${esc(v.title)}" allow="autoplay; fullscreen; encrypted-media"></iframe></div>
  <div id="vrest">${vRest(v)}</div>`;
}
const redrawRest = slug => { $('#vrest').innerHTML = vRest(VIDS.find(x => x.slug === slug)); if (VSHOW) { subsLoad(slug); window.scrollTo(0, $('#vrest').getBoundingClientRect().top + window.scrollY - $('.vstick').offsetHeight - $('header').offsetHeight - 14); } };

// ---------- hablar ----------
function vSpeak(a) {
  if (a === 'ia') return `<a class="btn full" style="margin-bottom:14px" href="#clase">👩‍🏫 Más fácil: conecta a Emma y corrige dentro de la app</a><div class="card hi"><h2>Que una IA te escuche y te corrija</h2>
    <p>Yo (Claude) todavía no puedo escuchar archivos de audio, y el dictado del móvil «arregla» lo que dices. <b>Gemini</b> (la IA de Google, gratis) sí escucha el audio tal cual, así que puede corregirte la pronunciación de verdad.</p>
    <ol><li>Instala la app <b>Gemini</b> en el iPhone y entra con tu cuenta personal de Google.</li>
      <li>Graba tu respuesta aquí, en la app de inglés.</li>
      <li>Pulsa <b>«1 · Copiar instrucciones»</b>.</li>
      <li>Pulsa <b>«2 · Enviar el audio»</b> y elige <b>Gemini</b>. Si no aparece, elige <b>«Guardar en Archivos»</b> y luego, en Gemini, pulsa <b>＋ → Archivos</b> y elige el audio.</li>
      <li>En el mismo mensaje de Gemini, mantén pulsado → <b>Pegar</b> las instrucciones, y envía.</li>
      <li>Practica en voz alta la versión mejorada que te da y vuelve a grabarte.</li></ol>
    <p class="muted">Cuando Gemini te diga tu nivel de speaking, apúntalo en Progreso → «Apuntar nota» o pásamelo en la sesión de inglés.</p></div>
    <div class="card"><h2>Solo pronunciación</h2><p class="muted">Si quieres algo específico de pronunciación sonido a sonido, la app <b>ELSA Speak</b> es la referencia (tiene versión de pago).</p></div>`;
  if (a === 'dia1') {
    const qs = ['Tell me about yourself.', 'What do you think about fast fashion? Would you buy less?'];
    return `<div class="card hi"><h2>Speaking del diagnóstico (día 1)</h2><p>Dos preguntas, 1 minuto cada una, sin preparar nada por escrito. Piensa 30 segundos y habla. Es tu punto de partida y tu «antes».</p></div>` +
      qs.map((q, i) => `<div class="card"><h2>${i + 1}. ${esc(q)}</h2><button class="btn ghost small" data-act="say" data-t="${esc(q)}">🔊 Oír la pregunta</button><div style="margin-top:6px">${recBox(q, 'd1-' + i, 'Día 1 · ' + q)}</div></div>`).join('');
  }
  const sp = a || speakPromptToday().p, why = a ? '' : speakPromptToday().why;
  const talk = a ? '' : talkCard();
  const prompts = [...new Set([speakPromptToday().p, ...trackQs().slice(0, 4).map(q => q.q), ...focusErrors().flatMap(e => e.speak)])];
  return `<div class="card"><span class="tag">${esc(why || 'elegida por ti')}</span><h2 style="margin-top:8px">${esc(sp)}</h2>
    <p class="muted">Habla 1–2 minutos sin parar. Si te bloqueas: «Let me think…», «What I mean is…», y sigue.</p>
    ${recBox(sp, 'free:' + sp)}${dictBox(sp, 'free')}</div>
  ${talk}
  <div class="card"><h2>Otras preguntas</h2>${prompts.filter(p => p !== sp).slice(0, 8).map(p => `<a class="wl link" href="#speak/${encodeURIComponent(p)}">${esc(p)}</a>`).join('')}</div>
  <a class="btn ghost full" href="#recs">🎧 Antes y después (todas tus grabaciones)</a>
  ${S.speak.filter(s => s.secs >= 30).length > 1 ? `<div class="card" style="margin-top:14px"><h2>Palabras por minuto</h2>${spark(S.speak.filter(s => s.secs >= 30).map(s => s.wpm), 160)}<p class="muted">Media últimas 5: ${lastWpm()} · objetivo semana 6: 100</p></div>` : ''}`;
}
function vRecs() {
  return `<div class="card"><p>Tu "antes y después". El día 1, el 30, el 60 y el 84 graba lo mismo: <b>Tell me about yourself</b>. Escucharte al principio y ahora es la mejor prueba de que avanzas.</p>
    ${recBox('Tell me about yourself.', 'tmay', 'Tell me about yourself · día ' + dayNum())}</div><div id="recs"><p class="muted">Cargando…</p></div>`;
}
async function fillRecs() {
  const el = $('#recs'); if (!el) return;
  try {
    const rs = (await recAll()).sort((a, b) => b.id - a.id);
    if (!rs.length) { el.innerHTML = '<div class="card"><p class="muted">Aún no tienes grabaciones.</p></div>'; return; }
    el.innerHTML = rs.map(r => { const c = REC_CACHE[r.id] || cacheRec(r); return `<div class="card"><div class="row sp"><b>Día ${r.day || '?'} · ${fmt(r.date)}</b><span class="muted">${r.secs ? clock(r.secs) : ''}</span></div><p class="muted">${esc(r.prompt || r.label)}</p><audio controls preload="metadata" src="${c.url}"></audio>
      ${aiButtons(r.id)}<div class="row" style="margin-top:8px"><a class="btn ghost small" href="${c.url}" download="amy-dia${r.day || ''}-${r.date}.${extOf(c.mime)}">⬇ Descargar</a><button class="btn ghost small" data-act="recdel" data-id="${r.id}">Borrar</button></div></div>`; }).join('');
  } catch (e) { el.innerHTML = '<div class="card"><p class="muted">No se pueden cargar las grabaciones en este navegador.</p></div>'; }
}

// ================= ENTREVISTAS =================
const trackQs = () => INTERVIEW.filter(q => q.tr === 'all' || S.track === 'both' || q.tr === S.track);
function vEntrevista() {
  const qs = trackQs(), prep = qs.filter(q => S.prepared[INTERVIEW.indexOf(q)]).length;
  return `<div class="chips">${[['both', 'Todas'], ['data', 'Data'], ['buy', 'Buying']].map(([k, n]) => `<button class="chip ${S.track === k ? 'on' : ''}" data-act="track" data-k="${k}">${n}</button>`).join('')}</div>
  <div class="card hi"><div class="row sp"><h2>${prep}/${qs.length} preparadas</h2><span class="muted">Objetivo semana 12: 20</span></div><div class="bar"><i style="width:${100 * prep / qs.length}%"></i></div>
    <p class="muted">Una respuesta está "preparada" cuando la has escrito, corregido y dicho en voz alta sin leer.</p>
    <a class="btn full" href="#sim">🎬 Simulacro: 5 preguntas al azar</a></div>
  ${qs.map(q => { const i = INTERVIEW.indexOf(q); return `<a class="qrow" href="#q/${i}"><span class="check ${S.prepared[i] ? 'on' : ''}">${S.prepared[i] ? '✓' : ''}</span><span class="body"><b>${esc(q.q)}</b><span class="muted">${q.tr === 'all' ? 'General' : q.tr === 'data' ? 'Data' : 'Buying'}${S.answers[i] ? ' · borrador escrito' : ''}</span></span></a>`; }).join('')}`;
}
function vQuestion(a) {
  const i = +a, q = INTERVIEW[i]; if (!q) return '<p>No existe.</p>';
  const ans = S.answers[i] || '';
  return `<div class="card"><h2>${esc(q.q)}</h2><button class="btn ghost small" data-act="say" data-t="${esc(q.q)}">🔊 Escuchar como en la entrevista</button>
    <p style="margin-top:10px">💡 ${esc(q.tip)}</p><h3>Frases que te sirven</h3><ul>${q.ph.map(p => `<li>${esc(p)} <button class="mini" data-act="say" data-t="${esc(p)}">🔊</button></li>`).join('')}</ul></div>
  <div class="card"><h2>Tu respuesta</h2>${i === 0 && !ans ? `<button class="btn ghost small" data-act="tmay">Empezar con la plantilla hecha con tu perfil</button>` : ''}
    <textarea id="ans" rows="8" placeholder="Escríbela en inglés, como la dirías.">${esc(ans)}</textarea>
    <div class="row" style="margin-top:8px"><button class="btn small" data-act="saveans" data-i="${i}">Guardar y revisar</button><button class="btn ghost small" data-act="copy" data-t="${esc('Corrígeme esta respuesta de entrevista.\nPregunta: ' + q.q + '\n\n' + ans)}">📋 Copiar para corregir</button></div>
    <div id="ansflags">${ans ? flagsHtml(detect(ans)) : ''}</div></div>
  <div class="card"><h2>Dila en voz alta, sin leer</h2>${recBox(q.q, 'q' + i)}${dictBox(q.q, 'qd' + i)}</div>
  <label class="msrow card"><input type="checkbox" data-act="prep" data-i="${i}" ${S.prepared[i] ? 'checked' : ''}> <span><b>Preparada:</b> la digo sin leer y sin bloquearme</span></label>`;
}
let SIMS = null;
function vSim() {
  if (!SIMS) SIMS = { qs: shuffle(trackQs()).slice(0, 5), i: 0 };
  if (SIMS.i >= SIMS.qs.length) { SIMS = null; return `<div class="card flash"><div class="big">🎬 Simulacro terminado</div><p>Copia las respuestas que te costaron y pégamelas en la sesión de inglés para corregirlas.</p><a class="btn" href="#sim">Otro simulacro</a></div>`; }
  const q = SIMS.qs[SIMS.i];
  return `<div class="row sp"><span class="tag">Pregunta ${SIMS.i + 1}/5</span><span class="muted">Escúchala sin leerla primero</span></div>
    <div class="card"><button class="btn full" data-act="say" data-t="${esc(q.q)}">🔊 Escuchar pregunta</button>
    <details style="margin-top:10px"><summary>No la he entendido: leerla</summary><div><b>${esc(q.q)}</b><p class="muted">Tip: en una entrevista real puedes decir «Sorry, could you repeat the question?»</p></div></details>
    <div style="margin-top:10px">${recBox(q.q, 'sim' + SIMS.i)}</div><button class="btn ghost full" style="margin-top:10px" data-act="simnext">Siguiente pregunta →</button></div>`;
}

// ================= RE-TEST =================
let RT = null;
const PCT_LVL = p => p < .3 ? 2 : p < .45 ? 2.5 : p < .6 ? 3 : p < .72 ? 3.5 : p < .82 ? 4 : p < .9 ? 4.5 : p < .96 ? 5 : 5.5;
const RT_STEPS = ['grammar', 'vocab', 'reading', 'listening', 'write', 'speak', 'done'];
function vTest(a) {
  const f = RETESTS.find(t => t.id === a);
  if (!f) return `<div class="card"><h2>Re-tests</h2><p class="muted">Cada 4 semanas, para ver tu evolución en la gráfica.</p>${RETESTS.map(t => { const done = S.tests.find(x => x.form === t.id); return `<div class="task"><div class="body"><b>${esc(t.title)}</b><div class="muted">${done ? 'Hecho el ' + fmt(done.date) : 'Disponible desde el día ' + (t.week * 7 - 3)}</div></div><a class="btn small ${done ? 'ghost' : ''}" href="#test/${t.id}">${done ? 'Repetir' : 'Hacer'}</a></div>`; }).join('')}</div>`;
  if (!RT || RT.f.id !== f.id) RT = { f, step: 0, ans: {}, plays: 0, write: '' };
  const step = RT_STEPS[RT.step], head = `<div class="row sp"><span class="tag">${esc(f.title)}</span><span class="muted">Parte ${Math.min(RT.step + 1, 6)}/6</span></div><div class="bar"><i style="width:${100 * RT.step / 6}%"></i></div>`;
  const mcList = (key, qs) => qs.map((q, qi) => `<div class="card"><p class="q">${qi + 1}. ${esc(q.q)}</p>${shown(q.o, q.q).map(v => { const o = v < 0 ? 'No lo sé' : q.o[v]; return `<button class="opt ${RT.ans[key + qi] === v ? 'sel' : ''} ${v === -1 ? 'idk' : ''}" data-act="rtans" data-k="${key + qi}" data-v="${v}">${esc(o)}</button>`; }).join('')}</div>`).join('');
  const allAns = (key, qs) => qs.every((_, qi) => RT.ans[key + qi] !== undefined);
  const next = (ok) => `<button class="btn full" data-act="rtnext" ${ok ? '' : 'disabled'}>Siguiente parte →</button>`;
  if (step === 'grammar') return head + `<p class="muted">Gramática. Si no lo sabes, «No lo sé»: adivinar falsea tu gráfica.</p>` + mcList('g', f.grammar) + next(allAns('g', f.grammar));
  if (step === 'vocab') return head + `<p class="muted">Vocabulario.</p>` + mcList('v', f.vocab) + next(allAns('v', f.vocab));
  if (step === 'reading') return head + `<div class="card"><p class="muted">Lee una vez con calma, sin traductor.</p><div class="passage">${esc(f.reading.text).replace(/\n\n/g, '<br><br>')}</div></div>` + mcList('r', f.reading.qs) + next(allAns('r', f.reading.qs));
  if (step === 'listening') return head + `<div class="card"><p>Escucha el audio (máximo 2 veces). No hay texto.</p><button class="btn full" data-act="rtplay" ${RT.plays >= 2 ? 'disabled' : ''}>🔊 Reproducir (${2 - RT.plays} restantes)</button></div>` + (RT.plays ? mcList('l', f.listening.qs) + next(allAns('l', f.listening.qs)) : '');
  if (step === 'write') return head + `<div class="card"><h2>Writing</h2><p>${esc(f.write)}</p><p class="muted">20 min, sin traductor. Si no sabes una palabra, ponla en [español].</p><textarea id="rtw" rows="10">${esc(RT.write)}</textarea></div><button class="btn full" data-act="rtwrite">Siguiente parte →</button>`;
  if (step === 'speak') return head + `<div class="card"><h2>Speaking</h2><p>${esc(f.speak)}</p>${recBox(f.speak, 'rt' + f.id, 'Re-test ' + f.id + ' · ' + f.speak)}${dictBox(f.speak, 'rt')}</div><button class="btn full" data-act="rtfinish">Terminar y ver resultados</button>`;
  // resultados
  const t = S.tests.find(x => x.date === RT.date && x.form === f.id), prev = allTests().filter(x => x !== t).slice(-1)[0];
  return head + `<div class="card hi"><h2>Tus resultados</h2>${['grammar', 'vocab', 'reading', 'listening'].map(k => { const sk = SKILLS.find(s => s.id === k); const d = prev && prev.skills[k] != null ? t.skills[k] - prev.skills[k] : 0; return `<div class="row sp res"><span>${sk.n}</span><b>${lvl(t.skills[k])} <span class="${d > 0 ? 'up' : d < 0 ? 'down' : 'muted'}">${d > 0 ? '▲' : d < 0 ? '▼' : '='}</span></b></div>`; }).join('')}
    <p class="muted">Writing y speaking los evalúo yo: copia y pégamelo en la sesión de inglés y luego apunta tu nota en Progreso.</p>
    <button class="btn ghost full" data-act="copy" data-t="${esc('Re-test ' + f.id + '. Ponme nivel CEFR de writing y speaking.\n\nWRITING (' + f.write + '):\n' + (t.write || '') + '\n\nSPEAKING (' + f.speak + ', transcripción automática):\n' + (t.speakText || ''))}">📋 Copiar writing y speaking</button></div>
    <a class="btn full" href="#progreso">Ver gráfica de evolución</a>`;
}
function rtFinish() {
  const dt = $('#dict-rt'); if (dt && dt.value.trim() && !(SP && SP.result && SP.ctx === 'rt')) dictAnalyze('rt', RT.f.speak);
  const f = RT.f, score = (key, qs) => qs.filter((q, qi) => RT.ans[key + qi] === q.c).length / qs.length;
  RT.date = today();
  const t = { date: RT.date, form: f.id, label: f.title, skills: { grammar: PCT_LVL(score('g', f.grammar)), vocab: PCT_LVL(score('v', f.vocab)), reading: PCT_LVL(score('r', f.reading.qs)), listening: PCT_LVL(score('l', f.listening.qs)), writing: null, speaking: null }, write: RT.write, speakText: SP && SP.result ? SP.result.text : '' };
  S.tests.push(t); Object.keys(BLOCKS).filter(b => b !== 'clase').forEach(b => markDone(b, true, 0)); day().exam = true; day().sec = (day().sec || 0) + 35 * 60;
  // El re-test vale como examen de la semana
  const ex = examState(); if (!examRec(ex.week) && (ex.open || ex.inDays < 7)) S.exams.push({ week: ex.week, date: today(), retest: true, pct: Math.round(100 * (score('g', f.grammar) + score('v', f.vocab) + score('r', f.reading.qs) + score('l', f.listening.qs)) / 4) });
  save();
  RT.step = RT_STEPS.length - 1;
}

// ================= PROGRESO =================
function series(skill) {
  const pts = allTests().filter(t => t.skills[skill] != null).map(t => ({ d: t.date, v: t.skills[skill] }));
  S.grades.filter(g => g.skill === skill).forEach(g => pts.push({ d: g.date, v: g.lvl }));
  return pts.sort((a, b) => a.d < b.d ? -1 : 1);
}
function chart() {
  const W = 600, H = 260, L = 38, Rr = 12, T = 12, B = 30, ymin = 2, ymax = 5.5;
  const end = addDays(S.start, Math.max(84, dayNum()));
  const x = d => L + (W - L - Rr) * Math.max(0, diffDays(S.start, d)) / diffDays(S.start, end);
  const y = v => T + (H - T - B) * (1 - (v - ymin) / (ymax - ymin));
  let g = '';
  [2, 3, 4, 5].forEach(v => { g += `<line x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="4" y="${y(v) + 4}" class="axis">${LEVELS[v]}</text>`; });
  [0, 4, 8, 12].forEach(w => { const d = addDays(S.start, w * 7); g += `<text x="${x(d)}" y="${H - 8}" class="axis" text-anchor="${w === 12 ? 'end' : w ? 'middle' : 'start'}">${w ? 'sem ' + w : 'inicio'}</text>`; });
  g += `<line x1="${x(today())}" x2="${x(today())}" y1="${T}" y2="${H - B}" class="todayline"/>`;
  SKILLS.forEach(s => { const p = series(s.id); if (!p.length) return; g += `<polyline fill="none" stroke="${s.c}" stroke-width="2.5" points="${p.map(q => x(q.d) + ',' + y(q.v)).join(' ')}"/>` + p.map(q => `<circle cx="${x(q.d)}" cy="${y(q.v)}" r="4.5" fill="${s.c}"><title>${s.n}: ${lvl(q.v)} (${fmt(q.d)})</title></circle>`).join(''); });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Evolución de tu nivel por destreza">${g}</svg><div class="legend">${SKILLS.map(s => `<span><i style="background:${s.c}"></i>${s.n}</span>`).join('')}</div>`;
}
function spark(vals, max) {
  vals = vals.filter(v => v != null).slice(-20); if (vals.length < 2) return '';
  const W = 300, H = 60, x = i => 4 + (W - 8) * i / (vals.length - 1), y = v => H - 4 - (H - 8) * Math.min(v, max) / max;
  return `<svg viewBox="0 0 ${W} ${H}" class="spark"><polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="${vals.map((v, i) => x(i) + ',' + y(v)).join(' ')}"/>${vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="var(--accent)"/>`).join('')}</svg>`;
}
function vProgreso() {
  const last = allTests().slice(-1)[0], cur = id => { const s = series(id); return s.length ? s[s.length - 1].v : null; };
  const actDays = Object.keys(S.days).filter(dayOk).length;
  return `${c1Card()}<div class="card"><h2>Tu nivel por destreza</h2>${chart()}
    <div class="lv">${SKILLS.map(s => `<div><span>${s.n}</span><b style="color:${s.c}">${lvl(cur(s.id))}</b></div>`).join('')}</div>
    <p class="muted">Último test: ${esc(last.label)} (${fmt(last.date)}). ${retestDue() ? '<a href="#test/' + retestDue().id + '">¡Te toca re-test!</a>' : 'Próximo re-test: ' + (RETESTS.find(t => !S.tests.some(x => x.form === t.id)) ? 'día ' + (RETESTS.find(t => !S.tests.some(x => x.form === t.id)).week * 7 - 3) : 'ya los has hecho todos')}</p>
    <div class="row"><a class="btn small" href="#test">Re-tests</a><button class="btn ghost small" data-act="gradeform">＋ Apuntar nota de tu entrenadora</button></div><div id="gradeform"></div></div>
  <div class="stats"><div class="stat"><b>${actDays}</b><span>días entrenados</span></div><div class="stat"><b>${totalHours().toFixed(1)}</b><span>horas totales</span></div><div class="stat"><b>${learnedCount()}</b><span>palabras aprendidas</span></div></div>
  <div style="margin-top:14px">${examHist()}</div>
  <div class="card"><h2>Tus errores</h2>${ERRORS.map(e => { const m = mastery(e.id); return `<div class="eb"><span>${esc(e.t)}</span><div class="bar"><i style="width:${m == null ? 0 : m * 100}%"></i></div><b>${m == null ? '—' : Math.round(m * 100) + '%'}</b></div>`; }).join('')}</div>
  <div class="card"><h2>Diagnóstico inicial</h2>${SKILLS.map(s => `<p><b>${s.n} · ${lvl(DIAGNOSIS.skills[s.id])}</b><br><span class="muted">${esc(DIAGNOSIS.notes[s.id])}</span></p>`).join('')}</div>
  <div class="card"><h2>Hitos de las 12 semanas</h2>${MILESTONES.map(m => `<details ${m.w === weekNum() ? 'open' : ''}><summary>${m.w === weekNum() ? '👉 ' : m.k.every((_, i) => S.ms[m.w + '-' + i]) ? '✅ ' : ''}Semana ${m.w}: ${esc(m.t)}</summary><div>${m.k.map((k, i) => msRow(m.w, i, k)).join('')}</div></details>`).join('')}</div>
  <a class="btn ghost full" style="margin-bottom:8px" href="#habito">📵 Trucos para que no te dé pereza</a>
  <a class="btn ghost full" href="#ajustes">⚙️ Ajustes y copia de seguridad</a>`;
}
const APP_V = 11; // igual que en sw.js
function vAjustes() {
  return `<div class="card"><h2>Ajustes</h2>
    <label>Acento de la voz y del reconocimiento</label><select id="acc"><option value="en-GB" ${S.accent === 'en-GB' ? 'selected' : ''}>Británico (Londres)</option><option value="en-US" ${S.accent === 'en-US' ? 'selected' : ''}>Americano</option></select>
    <label>Velocidad de la voz</label><select id="rate">${[[0.8, 'Lenta'], [0.95, 'Normal'], [1.1, 'Rápida (real)']].map(([v, n]) => `<option value="${v}" ${S.rate == v ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <label>Día 1 del plan</label><input id="start" type="date" value="${S.start}">
    <button class="btn full" style="margin-top:12px" data-act="savesettings">Guardar</button></div>
  <div class="card"><h2>Copia de seguridad</h2><p class="muted">Tus datos están solo en este móvil. Descarga una copia de vez en cuando (las grabaciones de audio se descargan aparte).</p>
    <div class="row"><button class="btn small" data-act="export">⬇ Descargar copia</button><label class="btn ghost small" style="margin:0">⬆ Restaurar<input type="file" accept=".json" id="imp" hidden></label></div></div>
  <div class="card"><h2>Instalar en el móvil</h2><p class="muted"><b>iPhone (Safari):</b> Compartir → «Añadir a pantalla de inicio».<br><b>Android (Chrome):</b> menú ⋮ → «Instalar aplicación».</p></div>
  <div class="card"><h2>Versión ${APP_V}</h2><p class="muted">La app se actualiza sola. Si crees que te falta algo nuevo, pulsa aquí. No borra tu progreso.</p><button class="btn ghost small" data-act="update">Buscar actualización</button></div>`;
}

// ================= acciones =================
function copyText(t, msg) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(msg), () => { prompt('Copia este texto:', t); }); }
const val = id => ($('#' + id)?.value || '').trim();
const ACT = {
  toggle: el => { markDone(el.dataset.id, !day().done[el.dataset.id]); render(); },
  ms: el => { S.ms[el.dataset.k] = el.checked; save(); },
  say: el => say(el.dataset.t), sayslow: el => say(el.dataset.t, 0.75),
  copy: el => copyText(el.dataset.t, 'Copiado. Pégalo en la sesión de inglés.'),
  // drill
  mc: el => { DR.ans = +el.dataset.i; drillRecord(DR.ans === DR.items[DR.i].it.c); render(); },
  fixcheck: () => { const t = val('fixin'); if (!t) return toast('Escribe la frase'); DR.typed = t; const it = DR.items[DR.i].it; if (it.a.some(a => canon(a) === canon(t))) { DR.ans = true; drillRecord(true); } else DR.ans = 'pending'; render(); },
  selfgrade: el => { const ok = el.dataset.ok === '1'; drillRecord(ok); DR.ans = ok ? true : false; render(); },
  drillnext: () => { DR.i++; DR.ans = null; DR.typed = ''; render(); window.scrollTo(0, 0); },
  drillagain: () => { DR = buildDrill(DR.ids); render(); },
  // tarjetas
  reveal: () => { CS.show = true; render(); },
  card: el => { cardGrade(+el.dataset.g); render(); },
  addword: () => { const en = val('wen'), es = val('wes'); if (!en || !es) return toast('Rellena inglés y español'); S.mine.push({ id: 'm' + Date.now(), en, es, ex: val('wex'), t: 'mine' }); save(); CS = null; toast('Añadida a tus tarjetas'); location.hash = '#vocab'; },
  // shadowing
  shadowgo: el => { const p = el.dataset.t; hearOnce(h => shadowScore(p, h)); },
  shadowcheck: el => { const h = val('shin'); if (!h) return toast('Repite la frase con el 🎤 del teclado'); shadowScore(el.dataset.t, h); },
  shadownext: () => { SH.i++; SH.res = null; render(); },
  // listening
  vans: el => { VQ[el.dataset.q] = +el.dataset.v; el.parentElement.querySelectorAll('.opt').forEach(b => b.classList.toggle('sel', b === el)); const go = $('[data-act=vcheck]'); go.disabled = !VIDS.find(x => x.slug === go.dataset.s).qs.every((_, k) => VQ[k] !== undefined); },
  vcheck: el => { const sl = el.dataset.s, v = VIDS.find(x => x.slug === sl), ok = v.qs.filter((q, k) => VQ[k] === q.c).length, sc = Math.round(100 * ok / v.qs.length); const prev = S.videos[sl]; S.videos[sl] = { date: today(), score: sc, first: prev && prev.first != null ? prev.first : sc, ans: { ...VQ }, tries: (prev ? prev.tries || 0 : 0) + 1 }; markDone('listen'); save(); VSHOW = true; redrawRest(sl); },
  vclip: el => { const f = $('.vstick iframe'), n = f.cloneNode(); n.src = `https://embed.ted.com/talks/${el.dataset.s}?subtitle=en&start=${el.dataset.t}&autoplay=1`; f.replaceWith(n); },
  vsubs: el => { delete SUBS[el.dataset.s]; subsLoad(el.dataset.s); document.querySelectorAll('.subt').forEach(x => { x.innerHTML = subsHtml(x.dataset.s, +x.dataset.q); }); },
  vredo: el => { VQ = {}; VSHOW = false; redrawRest(el.dataset.s); window.scrollTo(0, 0); },
  vlast: el => { VQ = { ...S.videos[el.dataset.s].ans }; VSHOW = true; redrawRest(el.dataset.s); },
  vvocab: el => { const v = VIDS.find(x => x.slug === el.dataset.s); let n = 0; v.vocab.forEach(([en, es, ex]) => { if (!S.mine.some(m => m.en === en)) { S.mine.push({ id: 'm' + Date.now() + n, en, es, ex, t: 'mine' }); n++; } }); save(); CS = null; toast(n ? n + ' palabras añadidas a tus tarjetas' : 'Ya las tenías todas'); },
  // speaking
  spstart: el => speakStart(el.dataset.p, el.dataset.c),
  spstop: () => speakStop(),
  dictgo: el => dictAnalyze(el.dataset.c, el.dataset.p),
  recstart: el => recStart(el.dataset.l, el.dataset.c, el.dataset.p), recstop: () => recStop(),
  aicopy: el => { const r = REC_CACHE[+el.dataset.id]; copyText(aiPrompt(r ? r.prompt : ''), 'Instrucciones copiadas. Ahora pulsa «2 · Enviar el audio».'); },
  aishare: el => {
    const r = REC_CACHE[+el.dataset.id]; if (!r) return toast('Vuelve a abrir esta pantalla');
    const file = new File([r.blob], 'amy-speaking-' + (r.date || today()) + '.' + extOf(r.mime), { type: r.mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') toast('No se pudo compartir (' + e.name + ')'); });
    else { const a = document.createElement('a'); a.href = r.url; a.download = file.name; a.click(); toast('Audio descargado: adjúntalo en Gemini'); }
  },
  d1seen: () => { S.d1seen = true; save(); render(); },
  lvl: el => { S.lvl = el.dataset.k; save(); render(); },
  recdel: async el => { if (!confirm('¿Borrar esta grabación? No se puede deshacer.')) return; await recDel(+el.dataset.id); render(); },
  // entrevistas
  track: el => { S.track = el.dataset.k; save(); CS = null; render(); },
  tmay: () => { $('#ans').value = TMAY; toast('Adáptala con tus palabras y datos reales'); },
  saveans: el => { const i = el.dataset.i, t = $('#ans').value; S.answers[i] = t; const f = detect(t, true); save(); render(); setTimeout(() => { const x = $('#ansflags'); if (x) x.innerHTML = flagsHtml(f); }, 0); toast('Guardada'); },
  prep: el => { S.prepared[el.dataset.i] = el.checked; save(); },
  simnext: () => { if (SP && SP.running) speakStop(); SP = null; SIMS.i++; render(); },
  // re-test
  rtans: el => { RT.ans[el.dataset.k] = +el.dataset.v; const y = window.scrollY; render(); window.scrollTo(0, y); },
  rtnext: () => { RT.step++; render(); window.scrollTo(0, 0); },
  rtplay: () => { if (RT.plays >= 2) return; RT.plays++; sayLong(RT.f.listening.text, 1); render(); },
  rtwrite: () => { RT.write = $('#rtw').value; detect(RT.write, true); RT.step++; render(); window.scrollTo(0, 0); },
  rtfinish: () => { if (SP && SP.running) { speakStop(); setTimeout(() => { rtFinish(); render(); }, 800); return; } rtFinish(); render(); window.scrollTo(0, 0); },
  // progreso
  gradeform: () => { $('#gradeform').innerHTML = `<label>Destreza</label><select id="gs">${SKILLS.map(s => `<option value="${s.id}">${s.n}</option>`).join('')}</select><label>Nivel</label><select id="gl">${Object.entries(LEVELS).map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select><button class="btn small" style="margin-top:8px" data-act="gradesave">Guardar</button>`; },
  gradesave: () => { S.grades.push({ date: today(), skill: val('gs'), lvl: +val('gl') }); save(); toast('Nota guardada'); render(); },
  savesettings: () => { S.accent = val('acc'); S.rate = +val('rate'); if (val('start')) S.start = val('start'); save(); toast('Guardado'); render(); },
  update: async () => { if (!navigator.onLine) return toast('Necesitas internet'); toast('Buscando…'); try { if (swReg) await swReg.update(); await Promise.all([...document.scripts].filter(s => s.src).map(s => fetch(s.src, { cache: 'reload' }))); await fetch(location.pathname, { cache: 'reload' }); } catch (e) { return toast('No he podido. Prueba otra vez.'); } location.reload(); },
  export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'ingles-amy-' + today() + '.json'; a.click(); }
};
Object.assign(ACT, HACT, CACT);
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  if (el.tagName === 'INPUT' && el.type === 'checkbox') return;
  const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.matches('input[type=checkbox][data-act]')) ACT[el.dataset.act](el);
  if (el.id === 'imp' && el.files[0]) { const r = new FileReader(); r.onload = () => { try { S = Object.assign(fresh(), JSON.parse(r.result)); save(); toast('Copia restaurada'); render(); } catch (x) { toast('Ese archivo no vale'); } }; r.readAsText(el.files[0]); }
});
$('#back').addEventListener('click', () => { location.hash = '#' + (PARENT[R.r] || 'hoy'); });
// Sin decisiones: si hoy aún no has hecho nada, la app se abre directamente en el scroll
if (!location.hash && S.onb && !dayOk(today()) && !examState().open) history.replaceState(null, '', '#feed');
S.onb = true; save();
render();
// Si la app se quedó abierta de ayer, empieza el día nuevo
let seenDay = today();
document.addEventListener('visibilitychange', () => { if (document.hidden) return; clockT = Date.now(); if (seenDay === today()) return; seenDay = today(); CS = null; DR = null; EP = null; if (R.r === 'hoy' && !examState().open && !S.examRun) location.hash = '#feed'; else render(); });
// Actualización sola: busca versión nueva al abrir y al volver, y recarga cuando no estás a mitad de algo
let newV = false, swReg = null;
const canReload = () => !MR && !recBusy && !CREC && !CBUSY && (performance.now() < 15000 || ['hoy', 'practica', 'progreso', 'ajustes'].includes(R.r));
const applyNew = () => { if (newV && canReload()) { newV = false; location.reload(); } };
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { newV = true; applyNew(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { swReg = r; }).catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && swReg) swReg.update().catch(() => { }); });
  window.addEventListener('hashchange', applyNew);
}
