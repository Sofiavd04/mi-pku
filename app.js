{
const KEY = 'mi-pku-v1', $ = id => document.getElementById(id), C = Calc;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const f = n => n.toLocaleString('es-ES', { maximumFractionDigits: 2 });
const today = () => C.key(new Date());
const fmt = (k, o) => C.date(k).toLocaleDateString('es-ES', o);
const cap = s => s[0].toUpperCase() + s.slice(1);
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const find = (q, all) => { const w = plain(q).split(/\s+/).filter(Boolean).map(x => x.length > 3 ? x.replace(/s$/, '') : x); return all.filter(x => { const t = plain(x.n + ' ' + (x.a || '')); return w.every(y => t.includes(y)); }).sort((a, b) => w.length ? !plain(a.n).startsWith(w[0]) - !plain(b.n).startsWith(w[0]) : 0); };

let S = null, day = today(), known = day, sel = day, ym = [0, 0], tab = 'hoy', E = null, undo = null, timer, canSave = true, D = null, P = null, I = null;

// Comprueba la forma de los datos antes de usarlos: una copia pegada puede estar dañada.
const valid = d => {
  const n = x => typeof x === 'number' && isFinite(x) && x >= 0, dk = x => /^\d{4}-\d\d-\d\d$/.test(x);
  return !!d && d.v === 1 && !!d.profile && typeof d.profile.name === 'string' && dk(d.profile.birth) && !!MEAL_SETS[d.profile.meals] && n(d.profile.doses) && d.profile.doses <= 5
    && Array.isArray(d.limits) && d.limits.length > 0 && d.limits.every(l => dk(l.from) && n(l.g) && l.g > 0)
    && Array.isArray(d.foods) && d.foods.every(x => typeof x.n === 'string' && n(x.p) && (x.f == null || n(x.f)))
    // "saved" falta en los datos de la primera versión
    && (d.saved === undefined || (Array.isArray(d.saved) && d.saved.every(m => typeof m.id === 'string' && typeof m.n === 'string' && Array.isArray(m.items) && m.items.length > 0 && m.items.every(e => typeof e.n === 'string' && n(e.p) && (e.g === null || n(e.g)) && (e.per === null || n(e.per))))))
    && !!d.days && Object.entries(d.days).every(([k, l]) => dk(k) && Array.isArray(l) && l.every(e => typeof e.id === 'string' && Object.hasOwn(MEALS, e.meal) && typeof e.n === 'string' && n(e.p) && (e.g === null || n(e.g)) && (e.per === null || n(e.per))))
    && !!d.formula && Object.entries(d.formula).every(([k, x]) => dk(k) && n(x));
};
const up = d => { d.saved = d.saved || []; return d; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch { if (canSave) toast('Este navegador no permite guardar los datos.'); canSave = false; } };
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return valid(d) ? up(d) : null; } catch { return null; } };
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const list = k => S.days[k] || [];
const put = (k, l) => { if (l.length) S.days[k] = l; else delete S.days[k]; };

// Los alimentos de la persona van primero y sustituyen a los de USDA que se llamen igual
const allFoods = () => { const own = new Set(S.foods.map(x => plain(x.n))); return [...S.foods, ...FOODS.filter(x => !own.has(plain(x.n)))]; };
// Comidas guardadas: un nombre y uno o varios alimentos con su cantidad
const item = e => ({ n: e.n, g: e.g, per: e.per, p: e.p });
const entry = m => {
  const p = C.sum(m.items), one = m.items.length === 1 ? m.items[0] : null, g = m.items.every(i => i.g) ? C.round(m.items.reduce((a, i) => a + i.g, 0)) : null;
  return one ? { ...item(one), n: m.n } : { n: m.n, g, per: g ? 100 * p / g : null, p };
};
const keep = m => { S.saved = [m, ...S.saved.filter(x => x.id !== m.id && plain(x.n) !== plain(m.n))].sort((a, b) => a.n.localeCompare(b.n, 'es')); };
const desc = m => m.items.map(i => i.g === null ? i.n : `${i.n} ${f(i.g)}\u00a0g`).join(', ');
// Lo último apuntado que aún no está guardado, sin repetir nombres
function recent(max) {
  const seen = new Set(S.saved.map(m => plain(m.n))), out = [];
  for (const k of Object.keys(S.days).sort().reverse()) for (const e of [...S.days[k]].reverse()) {
    if (out.length >= max) return out;
    if (!seen.has(plain(e.n))) { seen.add(plain(e.n)); out.push(e); }
  }
  return out;
}
function log(k, meal, m) {
  const e = { id: id(), meal, ...entry(m) };
  put(k, [...list(k), e]); save(); render();
  toast(`${m.n}, añadido a ${MEALS[meal].toLowerCase()}.`, () => { put(k, list(k).filter(x => x.id !== e.id)); save(); render(); });
}

function toast(t, fn) { $('tT').textContent = t; undo = fn || null; $('tU').hidden = !fn; $('toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => $('toast').hidden = true, 6000); }
function ask(t, p, y, fn) { $('kT').textContent = t; $('kP').textContent = p; $('kY').textContent = y; $('kY').onclick = () => { $('ask').close(); fn(); }; $('ask').showModal(); }

// Lee y valida el formulario de perfil (sirve para el alta y para los ajustes)
function profile(x) {
  const name = $(x + 'Nom').value.trim(), birth = $(x + 'Nac').value, g = C.num($(x + 'Lim').value), e = $(x + 'Err');
  const bad = !name ? ['Nom', 'Escribe el nombre.'] : !birth || birth > today() || birth < '1900-01-01' ? ['Nac', 'Revisa la fecha de nacimiento.'] : !g || g > 200 ? ['Lim', 'Escribe el límite diario en gramos, por ejemplo 8,5.'] : null;
  e.textContent = bad ? bad[1] : '';
  if (bad) { $(x + bad[0]).focus(); return null; }
  return { profile: { name, birth, meals: +$(x + 'Com').value, doses: +$(x + 'For').value }, g };
}

function demo() {
  const t = today(), L = 10, d = {}, fo = {}, own = [{ n: 'Pan bajo en proteínas', p: 0.5 }, { n: 'Pasta baja en proteínas cocida', p: 0.2 }];
  const plan = [[['des', 'Pan bajo en proteínas', 60], ['des', 'Mermelada', 20], ['mma', 'Manzana con piel', 150], ['com', 'Arroz blanco cocido', 120], ['com', 'Calabacín cocido', 100], ['mer', 'Plátano', 100], ['cen', 'Patata cocida sin piel', 130]],
    [['des', 'Pan bajo en proteínas', 70], ['com', 'Pasta baja en proteínas cocida', 180], ['com', 'Tomate', 120], ['mer', 'Fresas', 150], ['cen', 'Brócoli cocido', 110], ['cen', 'Boniato cocido', 120]],
    [['des', 'Plátano', 120], ['mma', 'Uvas', 100], ['com', 'Pasta cocida', 120], ['mer', 'Pera', 150], ['cen', 'Patata cocida sin piel', 150]]];
  const mk = ([meal, n, g]) => { const per = [...own, ...FOODS].find(x => x.n === n).p; return { id: id(), meal, n, g, per, p: C.protein(g, per) }; };
  for (let i = 1; i < 24; i++) if (i !== 9) { const k = C.add(t, -i); d[k] = plan[i % 7 === 4 ? 2 : i % 2].map(mk); fo[k] = i % 5 ? 3 : 2; }
  d[t] = plan[0].slice(0, 5).map(mk); fo[t] = 2;
  return { v: 1, profile: { name: 'Alex', birth: C.add(t, -4200), meals: 5, doses: 3 }, limits: [{ from: C.add(t, -60), g: L }], foods: own, saved: [{ id: id(), n: 'Arroz con verduras', items: [['com', 'Arroz blanco cocido', 100], ['com', 'Calabacín cocido', 80], ['com', 'Zanahoria cocida', 50]].map(mk).map(item) }, { id: id(), n: 'Tostada con mermelada', items: [['des', 'Pan bajo en proteínas', 60], ['des', 'Mermelada', 20]].map(mk).map(item) }], days: d, formula: fo };
}

function render() {
  $('alta').hidden = !!S; $('app').hidden = !S;
  if (!S) return;
  for (const v of ['hoy', 'mis', 'cal', 'info', 'aj']) $('v-' + v).hidden = v !== tab;
  document.querySelectorAll('[data-tab]').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  notice();
  ({ hoy: rDay, mis: rMis, cal: rCal, aj: rAj, info() {} })[tab]();
}

function rDay() {
  const t = today(), l = list(day), s = C.sum(l), g = C.limit(S.limits, day), over = s > g, left = C.round(Math.abs(g - s)), len = 2 * Math.PI * 104, r = $('ring');
  $('dT').textContent = day === t ? 'Hoy' : day === C.add(t, -1) ? 'Ayer' : cap(fmt(day, { weekday: 'long' }));
  $('dS').textContent = fmt(day, { day: 'numeric', month: 'long', year: 'numeric' });
  $('bNext').style.visibility = day >= t ? 'hidden' : '';
  r.setAttribute('stroke-dasharray', len); r.setAttribute('stroke-dashoffset', len * (1 - Math.min(1, s / g)));
  r.setAttribute('stroke', over ? '#d92f52' : '#ffb627'); r.setAttribute('visibility', s ? 'visible' : 'hidden');
  $('pN').textContent = f(s); $('pL').textContent = `de ${f(g)} g de proteína`;
  $('plate').setAttribute('aria-label', `${f(s)} de ${f(g)} gramos de proteína`);
  $('dM').innerHTML = over ? `<b>${f(left)} g por encima del límite</b>` : left ? `<b>${day === t ? 'Te quedan' : 'Quedaron'} ${f(left)} g</b>` : '<b>Límite diario completo</b>';
  const show = Object.keys(MEALS).filter(m => MEAL_SETS[S.profile.meals].includes(m) || l.some(e => e.meal === m)), y = list(C.add(day, -1));
  $('meals').innerHTML = show.map(m => {
    const a = l.filter(e => e.meal === m);
    return `<div class="card meal"><div class="row"><div><h3>${MEALS[m]}</h3><span class="hint">${a.length ? f(C.sum(a)) + ' g de proteína' : 'Sin registrar'}</span></div><button class="add" data-add="${m}" aria-label="Añadir a ${MEALS[m]}">+ Añadir</button></div>
    ${a.length ? `<ul>${a.map(e => `<li><button data-edit="${esc(e.id)}"><span>${esc(e.n)}${e.g !== null ? `<small>${f(e.g)} g servidos</small>` : ''}</span><b>${f(e.p)} g</b></button></li>`).join('')}</ul><button class="link" data-keep="${m}">Guardar en Mis comidas</button>` : y.some(e => e.meal === m) ? `<button class="sec" style="margin-top:10px" data-rep="${m}">Repetir lo del día anterior</button>` : ''}</div>`;
  }).join('');
  const n = S.profile.doses, k = S.formula[day] || 0;
  $('cFor').hidden = !n; $('fN').textContent = `${Math.min(k, n)} de ${n}`;
  $('doses').innerHTML = Array.from({ length: n }, (_, i) => `<button data-dose="${i + 1}" aria-pressed="${i < k}" aria-label="Toma ${i + 1}">${i + 1}</button>`).join('');
}

const card = (m, btn) => `<div class="card dish"><div><h3>${esc(m.n)}</h3><small>${esc(desc(m))}</small></div><b class="num">${f(C.sum(m.items))} g</b><div class="acts">${btn}</div></div>`;
function rMis() {
  const q = plain($('mQ').value.trim()), l = S.saved.filter(m => plain(m.n + ' ' + desc(m)).includes(q)), rc = recent(8);
  $('mSe').hidden = S.saved.length < 6;
  $('mL').innerHTML = l.map(m => card(m, `<button class="add" data-log="${esc(m.id)}">+ Añadir a hoy</button><button class="sec" data-dish="${esc(m.id)}">Editar</button>`)).join('') || `<div class="card"><h3>${q ? 'No hay ninguna con ese nombre' : 'Aún no has guardado ninguna'}</h3><p class="hint">${q ? 'Prueba con otra palabra.' : 'Guarda aquí lo que comes a menudo y añádelo al día con un toque.'}</p></div>`;
  $('cRec').hidden = !rc.length;
  $('mR').innerHTML = rc.map(e => `<li class="row"><span>${esc(e.n)}<small>${e.g !== null ? f(e.g) + ' g servidos, ' : ''}${f(e.p)} g de proteína</small></span><button class="sec" data-star="${esc(e.id)}" aria-label="Guardar ${esc(e.n)}">Guardar</button></li>`).join('');
const oq = $('oQ').value.trim(), own = find(oq, S.foods), mark = S.foods.some(x => x.src);
  $('cOwn').hidden = !S.foods.length; $('oN').textContent = `${S.foods.length} ${S.foods.length === 1 ? 'alimento' : 'alimentos'}. Toca uno para añadirlo a hoy.`; $('oS').hidden = S.foods.length < 8; $('oClr').hidden = !mark;
  $('own').innerHTML = own.slice(0, 40).map(x => { const i = S.foods.indexOf(x); return `<li class="row"><button class="nm" data-ownadd="${i}"><span>${esc(x.n)}<small>${f(x.p)} g por 100 g</small></span></button><button class="danger" data-own="${i}" aria-label="Quitar ${esc(x.n)}">Quitar</button></li>`; }).join('') + (own.length > 40 ? `<li class="hint" style="padding-top:10px">Hay ${own.length - 40} más. Usa el buscador para encontrarlos.</li>` : '');
}

// Importar una lista: I.res es lo leído, I.kinds qué es cada columna e I.rows lo que se revisa
const KINDS = [['', 'No usar'], ['per', 'Proteína por 100 g'], ['prot', 'Proteína de la ración'], ['g', 'Peso de la ración en gramos'], ['one', 'Gramos de alimento que dan 1 g de proteína'], ['phe', 'Fenilalanina en mg por 100 g']];
function imp() { I = null; $('iErr').textContent = ''; $('iFile').value = $('iTxt').value = ''; $('iOne').hidden = false; $('iTwo').hidden = true; $('dImp').showModal(); }
async function readPdf(file) {
  const lib = await import('./pdf/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc = new URL('pdf/pdf.worker.min.mjs', document.baseURI).href;
  const task = lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }), doc = await task.promise, pages = [];
  try {
    for (let i = 1; i <= Math.min(doc.numPages, 80); i++) {
      const pg = await doc.getPage(i), vp = pg.getViewport({ scale: 1 }), t = await pg.getTextContent();
      pages.push(Importar.lines(t.items.filter(x => x.str).map(x => { const [X, Y] = vp.convertToViewportPoint(x.transform[4], x.transform[5]); return { s: x.str, x: X, y: Y, w: x.width, h: x.height || 10 }; })));
    }
  } finally { task.destroy(); }
  return pages;
}
function found(pages) {
  const res = Importar.parse(pages);
  if (!res.recs.length) { $('iErr').textContent = pages.some(p => p.length) ? 'No he encontrado filas con un alimento y un número. Prueba a copiar el texto de la lista y pegarlo aquí.' : 'Este PDF es una foto o un escaneo y no contiene texto. Copia el texto desde la foto con el móvil y pégalo aquí, o añade los alimentos a mano.'; return; }
  I = { res, kinds: res.guess, rows: [] }; $('iOk').checked = false; $('iE2').textContent = ''; $('iOne').hidden = true; $('iTwo').hidden = false; $('dImp').scrollTop = 0;
  $('iCols').innerHTML = I.kinds.map((k, i) => `<div><label for="iK${i}">${esc(res.title[i] || 'Columna ' + (i + 1))}</label><select id="iK${i}" data-col="${i}">${KINDS.map(([v, t]) => `<option value="${v}" ${v === k ? 'selected' : ''}>${t}</option>`).join('')}</select><p class="hint">Por ejemplo: ${esc(res.recs.filter(x => x.v[i] != null).slice(0, 3).map(x => `${x.n}, ${f(x.v[i])}`).join('; '))}</p></div>`).join('');
  const sk = res.skipped.filter(x => /\p{L}{2}/u.test(x)); $('iSk').hidden = !sk.length; $('iSkN').textContent = `${sk.length} ${sk.length === 1 ? 'línea sin usar' : 'líneas sin usar'}`; $('iSkL').textContent = sk.join('\n');
  rImp();
}
function rImp() {
  const k = I.kinds, twice = k.some((x, i) => x && k.indexOf(x) !== i), ok = !twice && (k.includes('per') || k.includes('one') || (k.includes('prot') && k.includes('g')));
  $('iNeed').textContent = twice ? 'Hay dos columnas con el mismo significado. Deja solo una.' : ok ? '' : 'Indica qué columna tiene la proteína. Si es la de la ración, indica también su peso.';
  $('iRev').hidden = !ok; if (!ok) return;
  I.rows = Importar.foods(I.res.recs, k).map(x => {
    const u = FOODS.find(y => plain(y.n) === plain(x.n)), far = u && x.p !== null && Math.abs(u.p - x.p) > Math.max(1, u.p * 0.5);
    return { ...x, on: !x.why, t: x.p === null ? '' : String(x.p).replace('.', ','), why: x.why || (far ? `USDA da ${f(u.p)} g. Compruébalo.` : '') };
  });
  const bad = I.rows.filter(x => x.why).length;
  $('iBad').textContent = bad ? `${bad} ${bad === 1 ? 'fila necesita' : 'filas necesitan'} revisión. Están al principio.` : '';
  I.rows.sort((a, b) => !a.why - !b.why);
  $('iRows').innerHTML = I.rows.map((x, i) => `<li class="${x.why ? 'bad' : ''}"><input type="checkbox" data-on="${i}" ${x.on ? 'checked' : ''} aria-label="Guardar ${esc(x.n)}"><input data-nm="${i}" value="${esc(x.n)}" maxlength="60" aria-label="Nombre"><input data-pv="${i}" value="${x.t}" inputmode="decimal" aria-label="Proteína por 100 g de ${esc(x.n)}">${x.why ? `<small>${esc(x.why)}</small>` : ''}</li>`).join('');
  cImp();
}
const cImp = () => { const n = I.rows.filter(x => x.on).length; $('iSave').textContent = `Guardar ${n} ${n === 1 ? 'alimento' : 'alimentos'}`; };
function saveImp() {
  const on = I.rows.filter(x => x.on), err = t => { $('iE2').textContent = t; }, bad = on.find(x => { const p = C.num(x.t); return !x.n.trim() || p === null || p > 100; });
  if (!on.length) return err('Marca al menos un alimento.');
  if (bad) { err(`Revisa “${bad.n || 'una fila sin nombre'}”: falta el nombre o la proteína no está entre 0 y 100.`); document.querySelector(`[data-pv="${I.rows.indexOf(bad)}"]`).focus(); return; }
  const names = on.map(x => plain(x.n.trim())), dup = names.find((x, i) => names.indexOf(x) !== i);
  if (dup) return err(`“${on[names.indexOf(dup)].n}” está marcado dos veces. Deja solo uno.`);
  if (!$('iOk').checked) return err('Compara los valores con tu lista y marca la casilla.');
  const was = S.foods, set = new Set(names);
  S.foods = [...on.map(x => ({ n: x.n.trim(), p: C.num(x.t), f: x.f, src: 'lista' })), ...was.filter(x => !set.has(plain(x.n)))].sort((a, b) => a.n.localeCompare(b.n, 'es'));
  save(); $('dImp').close(); render(); toast(`${on.length} alimentos guardados en tu lista.`, () => { S.foods = was; save(); render(); });
}
const notice = () => { if (S && !S.ack && !$('dAviso').open) $('dAviso').showModal(); };

// Crear o editar una comida guardada. D es el borrador.
function dish(m) {
  D = { id: m.id || id(), old: !!m.id, items: m.items.map(i => ({ ...i })) };
  $('hT').textContent = D.old ? 'Editar comida' : 'Nueva comida'; $('hN').value = m.n || ''; $('hE').textContent = ''; $('hDel').hidden = !D.old;
  rDish(); $('dDish').showModal();
}
function rDish() {
  $('hL').innerHTML = D.items.map((e, i) => `<li><button type="button" data-item="${i}"><span>${esc(e.n)}${e.g !== null ? `<small>${f(e.g)} g</small>` : ''}</span><b>${f(e.p)} g</b></button></li>`).join('');
  $('hC').textContent = f(C.sum(D.items)) + ' g';
}

function rCal() {
  const [y, m] = ym, t = today();
  $('mT').textContent = cap(new Date(y, m, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }));
  $('cal').innerHTML = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('') + C.month(y, m).map(k => {
    const l = list(k), s = C.sum(l), o = s > C.limit(S.limits, k), c = [l.length ? o ? 'over' : 'ok' : '', C.date(k).getMonth() !== m ? 'out' : '', k === sel ? 'sel' : '', k === t ? 'now' : ''].join(' ');
    return `<button class="${c}" data-day="${k}" ${k > t ? 'disabled' : ''} aria-pressed="${k === sel}" aria-label="${fmt(k, { day: 'numeric', month: 'long' })}, ${l.length ? f(s) + ' gramos' + (o ? ', por encima del límite' : '') : 'sin registro'}"><b>${C.date(k).getDate()}</b><small>${l.length ? s.toLocaleString('es-ES', { maximumFractionDigits: 1 }) : '&nbsp;'}</small></button>`;
  }).join('');
  const w = C.weekStats(S.days, S.limits, sel), mx = Math.max(...w.d.map(x => Math.max(x.t, x.g))) * 1.1, o = { day: 'numeric', month: 'short' };
  $('wT').textContent = `Semana del ${fmt(w.d[0].k, o)} al ${fmt(w.d[6].k, o)}`;
  $('wS').innerHTML = [[f(w.total) + ' g', 'total semanal'], [w.avg === null ? 'Sin datos' : f(w.avg) + ' g', 'media diaria'], [w.over, w.over === 1 ? 'día por encima' : 'días por encima']].map(([a, b]) => `<div><div class="num">${a}</div><span>${b}</span></div>`).join('');
  $('wB').innerHTML = w.d.map((x, i) => `<div><span>${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][i]}</span><span class="t"><span class="f ${x.over ? 'over' : ''}" style="width:${x.t / mx * 100}%"></span><span class="l" style="left:${x.g / mx * 100}%"></span></span><b>${x.n ? f(x.t) + ' g' : '<span class="hint">Sin datos</span>'}</b></div>`).join('');
  $('bOpen').textContent = `Abrir el ${fmt(sel, { day: 'numeric', month: 'long' })}`;
}

function rAj() {
  const p = S.profile;
  $('jN').textContent = p.name; const a = C.age(p.birth, today()); $('jE').textContent = `${a} ${a === 1 ? 'año' : 'años'}, ${f(C.limit(S.limits, today()))} g de proteína al día`;
  $('jNom').value = p.name; $('jNac').value = p.birth; $('jLim').value = String(C.limit(S.limits, today())).replace('.', ','); $('jCom').value = p.meals; $('jFor').value = p.doses; $('jErr').textContent = $('rErr').textContent = '';
}

// Diálogo para añadir o editar. E.food es el alimento elegido.
function open(meal, e, inDish) {
  E = { meal, dish: !!inDish, old: e || null, cat: '', mode: e ? e.per === null ? 'man' : 'food' : !inDish && (S.saved.length || recent(1).length) ? 'mine' : 'food', food: e && e.per !== null ? allFoods().find(x => x.n === e.n && x.p === e.per) || { n: e.n, p: e.per } : null };
  $('gT').textContent = inDish ? e ? 'Editar alimento' : 'Añadir alimento' : (e ? 'Editar en ' : 'Añadir a ') + MEALS[meal].toLowerCase(); $('gK').checked = false; $('gOk').textContent = e ? 'Guardar' : 'Añadir'; $('gDel').hidden = !e;
  $('gQ').value = E.food ? E.food.n : ''; $('gG').value = e && e.g !== null ? String(e.g).replace('.', ',') : ''; $('gPer').value = ''; $('gE').textContent = '';
  $('gN').value = e ? e.n : ''; $('gP').value = e ? String(e.p).replace('.', ',') : '';
  rDlg(); $('dlg').showModal(); $('dlg').scrollTop = 0; if (!e && E.mode === 'food') $('gQ').focus();
}
function rDlg() {
  const q = $('gQ').value.trim(), all = allFoods(), r = find(q, all).filter(x => !E.cat || (E.cat === 'Mi lista' ? !x.id : x.c === E.cat)), food = E.mode === 'food', mine = E.mode === 'mine';
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === E.mode));
  $('gFood').hidden = !food; $('gMan').hidden = E.mode !== 'man'; $('gMine').hidden = !mine; $('gEnd').hidden = mine;
  document.querySelector('[data-mode=mine]').hidden = E.dish || !!E.old; $('seg').classList.toggle('three', !E.dish && !E.old); $('gKeep').hidden = E.dish;
  if (mine) {
    const rc = recent(12), row = (a, n, d, p) => `<button type="button" ${a}><span class="nm">${esc(n)}<small>${esc(d)}</small></span><b>${f(p)} g</b></button>`;
    $('gMine').innerHTML = (S.saved.length ? `<div><h3>Guardadas</h3><div class="res big">${S.saved.map(m => row(`data-use="${esc(m.id)}"`, m.n, desc(m), C.sum(m.items))).join('')}</div></div>` : '') + (rc.length ? `<div><h3>Apuntado hace poco</h3><div class="res big">${rc.map(e => row(`data-again="${esc(e.id)}"`, e.n, e.g !== null ? f(e.g) + ' g servidos' : 'Gramos de proteína escritos a mano', e.p)).join('')}</div></div>` : '') || '<p class="hint">Aquí aparecerá lo que guardes y lo último que apuntes.</p>';
  }
  const cats = [...new Set(FOODS.map(x => x.c))].sort((a, b) => a.localeCompare(b, 'es'));
  $('gCat').hidden = !!E.food || E.fresh; $('gCat').innerHTML = ['', ...(S.foods.length ? ['Mi lista'] : []), ...cats].map(c => `<button type="button" data-cat="${c}" aria-pressed="${c === E.cat}">${c || 'Todo'}</button>`).join('');
  const fresh = !E.food && (E.fresh || (!!q && !r.length && !E.cat));
  $('gRes').hidden = !!E.food || fresh; $('gNew').hidden = !fresh; $('gLab').hidden = !!E.food || fresh; $('gW').hidden = !E.food && $('gNew').hidden;
  $('gRes').innerHTML = r.map(x => `<button type="button" data-food="${all.indexOf(x)}">${esc(x.n)}<span>${f(x.p)} g por 100 g</span></button>`).join('') || '<p class="hint" style="padding:12px 14px">No está en este grupo. Prueba en “Todo”.</p>';
  rSum();
}
function calc() {
  if (E.mode === 'man') return C.num($('gP').value);
  const g = C.num($('gG').value), per = E.food ? E.food.p : $('gNew').hidden ? null : C.num($('gPer').value);
  return g === null || per === null ? null : C.protein(g, per);
}
function rSum() {
  const p = calc(), rest = C.sum(list(day).filter(e => !E.old || e.id !== E.old.id)), d = C.round(C.limit(S.limits, day) - rest - (p || 0));
  $('gC').textContent = p === null ? '0 g' : f(p) + ' g';
  const g = C.num($('gG').value), phe = E.mode === 'food' && E.food && E.food.f != null && g !== null ? Math.round(g * E.food.f / 100) : null;
  $('gF').textContent = p === null ? '' : phe !== null ? `Fenilalanina: ${f(phe)} mg, según ${E.food.id ? 'USDA' : 'tu lista'}.` : `Fenilalanina: unos ${f(Math.round(p * 50))} mg, estimados desde la proteína.`;
  $('gL').textContent = E.dish ? 'Proteína de este alimento' : d < 0 ? `${p ? "Superarías" : "Ya superas"} el límite en ${f(-d)} g` : `Después quedarían ${f(d)} g`;
}
function submit() {
  const err = (t, i) => { $('gE').textContent = t; $(i).focus(); };
  let n, g = null, per = null, p;
  if (E.mode === 'man') {
    n = $('gN').value.trim(); p = C.num($('gP').value);
    if (!n) return err('Escribe qué has comido.', 'gN');
    if (p === null || p > 200) return err('Escribe los gramos de proteína, por ejemplo 1,5.', 'gP');
    p = C.round(p);
  } else {
    const fresh = !E.food;
    if (fresh && $('gNew').hidden) return err('Elige un alimento de la lista.', 'gQ');
    n = fresh ? $('gQ').value.trim().slice(0, 60) : E.food.n; per = fresh ? C.num($('gPer').value) : E.food.p; g = C.num($('gG').value);
    if (!n) return err('Escribe el nombre del alimento.', 'gQ');
    if (per === null || per > 100) return err('La proteína por 100 g debe estar entre 0 y 100.', 'gPer');
    if (!g || g > 5000) return err('Escribe la cantidad servida en gramos.', 'gG');
    if (fresh) S.foods = [{ n, p: per }, ...S.foods.filter(x => plain(x.n) !== plain(n))];
    p = C.protein(g, per);
  }
  const e = { id: E.old ? E.old.id : id(), meal: E.meal, n, g, per, p };
  if (E.dish) {
    if (E.old) D.items[E.at] = item(e); else D.items.push(item(e));
    save(); $('dlg').close(); $('hE').textContent = ''; return rDish();
  }
  if ($('gK').checked) keep({ id: id(), n, items: [item(e)] });
  put(day, E.old ? list(day).map(x => x.id === e.id ? e : x) : [...list(day), e]);
  save(); $('dlg').close(); render();
}

const goCal = k => { const d = C.date(k); sel = k; ym = [d.getFullYear(), d.getMonth()]; };
const go = t => { tab = t; if (t === 'cal') goCal(day); render(); scrollTo(0, 0); };
const shift = n => { const d = new Date(ym[0], ym[1] + n, 1, 12); ym = [d.getFullYear(), d.getMonth()]; render(); };
const acts = {
  demo() { S = demo(); day = today(); save(); go('hoy'); toast('Datos de ejemplo. Bórralos desde Perfil.'); },
  prev() { day = C.add(day, -1); render(); }, next() { if (day < today()) day = C.add(day, 1); render(); },
  mPrev() { shift(-1); }, mNext() { shift(1); }, open() { day = sel; go('hoy'); }, close() { $('dlg').close(); }, label() { E.fresh = true; rDlg(); $($('gQ').value.trim() ? 'gPer' : 'gQ').focus(); }, askNo() { $('ask').close(); },
  imp, saveImp, impNo() { $('dImp').close(); }, impBack() { $('iOne').hidden = false; $('iTwo').hidden = true; },
  impTxt() { const t = $('iTxt').value; if (!t.trim()) { $('iErr').textContent = 'Pega primero el texto de la lista.'; return; } $('iErr').textContent = ''; found([Importar.text(t)]); },
  ackOk() { S.ack = today(); save(); $('dAviso').close(); },
  clrOwn() { ask('¿Quitar la lista importada?', 'Se quitarán los alimentos importados. Lo que ya has apuntado no cambia.', 'Quitar la lista', () => { const was = S.foods; S.foods = was.filter(x => !x.src); save(); render(); toast('Lista quitada.', () => { S.foods = was; save(); render(); }); }); },
  newDish() { dish({ items: [] }); },
  addItem() { open('com', null, true); },
  dishNo() { $('dDish').close(); },
  pickNo() { $('dPick').close(); },
  delDish() { const was = S.saved, m = was.find(x => x.id === D.id); S.saved = was.filter(x => x !== m); save(); $('dDish').close(); render(); toast('Comida eliminada. Tus registros no cambian.', () => { S.saved = was; save(); render(); }); },
  del() { if (E.dish) { D.items.splice(E.at, 1); $('dlg').close(); return rDish(); } const k = day, was = list(k), x = E.old; put(k, was.filter(e => e.id !== x.id)); save(); $('dlg').close(); render(); toast('Alimento eliminado.', () => { put(k, [...list(k), x]); save(); render(); }); },
  async copy() { const t = JSON.stringify(S); try { await navigator.clipboard.writeText(t); toast('Datos copiados.'); } catch { $('jRes').value = t; $('jRes').select(); toast('Copia el texto seleccionado.'); } },
  restore() { let d = null; try { d = JSON.parse($('jRes').value); } catch {} if (!valid(d)) { $('rErr').textContent = 'Ese texto no es una copia válida. No se ha cambiado nada.'; return; } ask('¿Sustituir los datos?', 'La copia reemplazará todo lo que hay ahora en este dispositivo.', 'Sustituir', () => { S = up(d); $('jRes').value = ''; save(); go('hoy'); toast('Copia recuperada.'); }); },
  wipe() { ask('¿Borrar todos los datos?', 'No se pueden recuperar sin una copia de seguridad.', 'Borrar todo', () => { S = null; try { localStorage.removeItem(KEY); } catch {} day = today(); tab = 'hoy'; $('fAlta').reset(); render(); scrollTo(0, 0); }); }
};

const pick = n => { $('pT').textContent = n; $('pB').innerHTML = MEAL_SETS[S.profile.meals].map(m => `<button class="sec" data-pick="${m}">${MEALS[m]}</button>`).join(''); $('dPick').showModal(); };
const byId = x => Object.values(S.days).flat().find(e => e.id === x);
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.act) acts[d.act]();
  else if (d.tab) { if (d.tab === 'hoy' && tab === 'hoy') day = today(); go(d.tab); }
  else if (d.add) open(d.add);
  else if (d.edit) { const e = list(day).find(x => x.id === d.edit); open(e.meal, e); }
  else if (d.rep) { const k = day, n = list(C.add(k, -1)).filter(e => e.meal === d.rep).map(e => ({ ...e, id: id() })), ids = n.map(e => e.id); put(k, [...list(k), ...n]); save(); render(); toast('Comida copiada.', () => { put(k, list(k).filter(e => !ids.includes(e.id))); save(); render(); }); }
  else if (d.dose) { const n = +d.dose; S.formula[day] = S.formula[day] === n ? n - 1 : n; save(); render(); }
  else if (d.day) { goCal(d.day); render(); }
  else if (d.own) { const was = S.foods; S.foods = was.filter((_, i) => i !== +d.own); save(); render(); toast('Alimento quitado. Tus registros no cambian.', () => { S.foods = was; save(); render(); }); }
  else if (d.use) { $('dlg').close(); log(day, E.meal, S.saved.find(m => m.id === d.use)); }
  else if (d.again) { const e = byId(d.again); $('dlg').close(); log(day, E.meal, { n: e.n, items: [item(e)] }); }
  else if (d.log) { P = S.saved.find(m => m.id === d.log); pick(P.n); }
  else if (d.ownadd) { P = { food: S.foods[+d.ownadd] }; pick(P.food.n); }
  else if (d.pick) { $('dPick').close(); if (!P.food) log(today(), d.pick, P); else { day = today(); open(d.pick); E.mode = 'food'; E.food = P.food; $('gQ').value = P.food.n; rDlg(); $('gG').focus(); } }
  else if (d.dish) dish(S.saved.find(m => m.id === d.dish));
  else if (d.item) { const i = +d.item; open('com', D.items[i], true); E.at = i; }
  else if (d.star) { const e = byId(d.star), was = S.saved; keep({ id: id(), n: e.n, items: [item(e)] }); save(); render(); toast('Guardada en Mis comidas.', () => { S.saved = was; save(); render(); }); }
  else if (d.keep) { const l = list(day).filter(e => e.meal === d.keep); dish({ n: l.length === 1 ? l[0].n : '', items: l.map(item) }); }
  else if (d.cat !== undefined) { E.cat = d.cat; rDlg(); }
  else if (d.mode) { E.mode = d.mode; $('gE').textContent = ''; rDlg(); }
  else if (d.food) { E.food = allFoods()[+d.food]; $('gQ').value = E.food.n; rDlg(); $('gG').focus(); }
});
$('tU').onclick = () => { const u = undo; $('toast').hidden = true; if (u) u(); };
$('gQ').oninput = () => { E.food = null; if (!$('gQ').value.trim()) E.fresh = false; rDlg(); };
for (const i of ['gG', 'gPer', 'gP']) $(i).oninput = rSum;
$('mQ').oninput = $('oQ').oninput = () => rMis();
$('dAviso').oncancel = e => e.preventDefault();
$('iFile').onchange = async () => {
  const file = $('iFile').files[0]; if (!file) return;
  if (file.size > 25e6) { $('iErr').textContent = 'El archivo pesa más de 25 MB.'; return; }
  $('iErr').textContent = ''; $('iBusy').hidden = false;
  try { const p = await readPdf(file); if ($('dImp').open) found(p); }
  catch (e) { $('iErr').textContent = e && e.name === 'PasswordException' ? 'El PDF tiene contraseña. Guarda una copia sin ella y vuelve a probar.' : 'No se ha podido leer el archivo. Comprueba que es un PDF o pega el texto.'; }
  $('iBusy').hidden = true; $('iFile').value = '';
};
$('iCols').onchange = e => { I.kinds[+e.target.dataset.col] = e.target.value; rImp(); };
$('iRows').oninput = e => { const d = e.target.dataset; if (d.on) I.rows[+d.on].on = e.target.checked; if (d.nm) I.rows[+d.nm].n = e.target.value; if (d.pv) I.rows[+d.pv].t = e.target.value; $('iE2').textContent = ''; cImp(); };
$('fDish').onsubmit = e => {
  e.preventDefault(); const n = $('hN').value.trim();
  if (!n) { $('hE').textContent = 'Ponle un nombre a la comida.'; return $('hN').focus(); }
  if (!D.items.length) { $('hE').textContent = 'Añade al menos un alimento.'; return; }
  if (S.saved.some(m => m.id !== D.id && plain(m.n) === plain(n))) { $('hE').textContent = 'Ya tienes una comida con ese nombre.'; return $('hN').focus(); }
  keep({ id: D.id, n, items: D.items }); save(); $('dDish').close(); render(); toast('Guardada en Mis comidas.');
};
$('fAdd').onsubmit = e => { e.preventDefault(); submit(); };
$('fAlta').onsubmit = e => { e.preventDefault(); const p = profile('a'); if (!p) return; S = { v: 1, profile: p.profile, limits: [{ from: today(), g: p.g }], foods: [], saved: [], days: {}, formula: {} }; day = today(); save(); go('hoy'); };
$('fAj').onsubmit = e => { e.preventDefault(); const p = profile('j'); if (!p) return; S.profile = p.profile; if (p.g !== C.limit(S.limits, today())) S.limits = C.setLimit(S.limits, today(), p.g); save(); render(); toast('Cambios guardados.'); };
// Si la app sigue abierta al cambiar de día, pasa al nuevo
document.addEventListener('visibilitychange', () => { const t = today(); if (!document.hidden && t !== known) { if (day === known) day = t; known = t; if (S && !$('dlg').open) render(); } });
if ('serviceWorker' in navigator && self === top && location.protocol.startsWith('http')) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && S && !document.querySelector('dialog[open], input:focus, textarea:focus')) location.reload(); });
  // Busca versión nueva al abrir la app y cada vez que se vuelve a ella
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); })).catch(() => {});
}
S = load(); render();
}
