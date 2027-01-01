{
const KEY = 'mi-pku-v1', $ = id => document.getElementById(id), C = Calc;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const f = n => n.toLocaleString('es-ES', { maximumFractionDigits: 2 });
const today = () => C.key(new Date());
const fmt = (k, o) => C.date(k).toLocaleDateString('es-ES', o);
const cap = s => s[0].toUpperCase() + s.slice(1);
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const find = (q, all) => { const w = plain(q).split(/\s+/).filter(Boolean).map(x => x.length > 3 ? x.replace(/s$/, '') : x); return all.filter(x => { const t = plain(x.n + ' ' + (x.a || '')); return w.every(y => t.includes(y)); }).sort((a, b) => w.length ? !plain(a.n).startsWith(w[0]) - !plain(b.n).startsWith(w[0]) : 0); };

let S = null, day = today(), known = day, sel = day, ym = [0, 0], tab = 'hoy', E = null, undo = null, timer, canSave = true;

// Comprueba la forma de los datos antes de usarlos: una copia pegada puede estar dañada.
const valid = d => {
  const n = x => typeof x === 'number' && isFinite(x) && x >= 0, dk = x => /^\d{4}-\d\d-\d\d$/.test(x);
  return !!d && d.v === 1 && !!d.profile && typeof d.profile.name === 'string' && dk(d.profile.birth) && !!MEAL_SETS[d.profile.meals] && n(d.profile.doses) && d.profile.doses <= 5
    && Array.isArray(d.limits) && d.limits.length > 0 && d.limits.every(l => dk(l.from) && n(l.g) && l.g > 0)
    && Array.isArray(d.foods) && d.foods.every(x => typeof x.n === 'string' && n(x.p))
    && !!d.days && Object.entries(d.days).every(([k, l]) => dk(k) && Array.isArray(l) && l.every(e => typeof e.id === 'string' && Object.hasOwn(MEALS, e.meal) && typeof e.n === 'string' && n(e.p) && (e.g === null || n(e.g)) && (e.per === null || n(e.per))))
    && !!d.formula && Object.entries(d.formula).every(([k, x]) => dk(k) && n(x));
};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch { if (canSave) toast('Este navegador no permite guardar los datos.'); canSave = false; } };
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return valid(d) ? d : null; } catch { return null; } };
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const list = k => S.days[k] || [];
const put = (k, l) => { if (l.length) S.days[k] = l; else delete S.days[k]; };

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
  return { v: 1, profile: { name: 'Alex', birth: C.add(t, -4200), meals: 5, doses: 3 }, limits: [{ from: C.add(t, -60), g: L }], foods: own, days: d, formula: fo };
}

function render() {
  $('alta').hidden = !!S; $('app').hidden = !S;
  if (!S) return;
  for (const v of ['hoy', 'cal', 'info', 'aj']) $('v-' + v).hidden = v !== tab;
  document.querySelectorAll('[data-tab]').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  ({ hoy: rDay, cal: rCal, aj: rAj, info() {} })[tab]();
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
    ${a.length ? `<ul>${a.map(e => `<li><button data-edit="${esc(e.id)}"><span>${esc(e.n)}${e.g !== null ? `<small>${f(e.g)} g servidos</small>` : ''}</span><b>${f(e.p)} g</b></button></li>`).join('')}</ul>` : y.some(e => e.meal === m) ? `<button class="sec" style="margin-top:10px" data-rep="${m}">Repetir lo del día anterior</button>` : ''}</div>`;
  }).join('');
  const n = S.profile.doses, k = S.formula[day] || 0;
  $('cFor').hidden = !n; $('fN').textContent = `${Math.min(k, n)} de ${n}`;
  $('doses').innerHTML = Array.from({ length: n }, (_, i) => `<button data-dose="${i + 1}" aria-pressed="${i < k}" aria-label="Toma ${i + 1}">${i + 1}</button>`).join('');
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
  $('cOwn').hidden = !S.foods.length; $('own').innerHTML = S.foods.map((x, i) => `<li class="row"><span>${esc(x.n)}<small>${f(x.p)} g por 100 g</small></span><button class="danger" data-own="${i}" aria-label="Quitar ${esc(x.n)}">Quitar</button></li>`).join('');
}

// Diálogo para añadir o editar. E.food es el alimento elegido.
function open(meal, e) {
  E = { meal, old: e || null, mode: e && e.per === null ? 'man' : 'food', food: e && e.per !== null ? FOODS.find(x => x.n === e.n && x.p === e.per) || { n: e.n, p: e.per } : null };
  $('gT').textContent = (e ? 'Editar en ' : 'Añadir a ') + MEALS[meal].toLowerCase(); $('gOk').textContent = e ? 'Guardar' : 'Añadir'; $('gDel').hidden = !e;
  $('gQ').value = E.food ? E.food.n : ''; $('gG').value = e && e.g !== null ? String(e.g).replace('.', ',') : ''; $('gPer').value = ''; $('gE').textContent = '';
  $('gN').value = e ? e.n : ''; $('gP').value = e ? String(e.p).replace('.', ',') : '';
  rDlg(); $('dlg').showModal(); if (!e) $('gQ').focus();
}
function rDlg() {
  const q = $('gQ').value.trim(), all = [...S.foods, ...FOODS], r = find(q, all), food = E.mode === 'food';
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === E.mode));
  $('gFood').hidden = !food; $('gMan').hidden = food;
  const fresh = !E.food && (E.fresh || (!!q && !r.length));
  $('gRes').hidden = !!E.food || fresh; $('gNew').hidden = !fresh; $('gLab').hidden = !!E.food || fresh; $('gW').hidden = !E.food && $('gNew').hidden;
  $('gRes').innerHTML = r.map(x => `<button type="button" data-food="${all.indexOf(x)}">${esc(x.n)}<span>${f(x.p)} g por 100 g</span></button>`).join('');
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
  $('gF').textContent = p === null ? '' : phe !== null ? `Fenilalanina: ${f(phe)} mg, según USDA.` : `Fenilalanina: unos ${f(Math.round(p * 50))} mg, estimados desde la proteína.`;
  $('gL').textContent = d < 0 ? `${p ? "Superarías" : "Ya superas"} el límite en ${f(-d)} g` : `Después quedarían ${f(d)} g`;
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
  del() { const k = day, was = list(k), x = E.old; put(k, was.filter(e => e.id !== x.id)); save(); $('dlg').close(); render(); toast('Alimento eliminado.', () => { put(k, [...list(k), x]); save(); render(); }); },
  async copy() { const t = JSON.stringify(S); try { await navigator.clipboard.writeText(t); toast('Datos copiados.'); } catch { $('jRes').value = t; $('jRes').select(); toast('Copia el texto seleccionado.'); } },
  restore() { let d = null; try { d = JSON.parse($('jRes').value); } catch {} if (!valid(d)) { $('rErr').textContent = 'Ese texto no es una copia válida. No se ha cambiado nada.'; return; } ask('¿Sustituir los datos?', 'La copia reemplazará todo lo que hay ahora en este dispositivo.', 'Sustituir', () => { S = d; $('jRes').value = ''; save(); go('hoy'); toast('Copia recuperada.'); }); },
  wipe() { ask('¿Borrar todos los datos?', 'No se pueden recuperar sin una copia de seguridad.', 'Borrar todo', () => { S = null; try { localStorage.removeItem(KEY); } catch {} day = today(); tab = 'hoy'; $('fAlta').reset(); render(); scrollTo(0, 0); }); }
};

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
  else if (d.mode) { E.mode = d.mode; $('gE').textContent = ''; rDlg(); }
  else if (d.food) { E.food = [...S.foods, ...FOODS][+d.food]; $('gQ').value = E.food.n; rDlg(); $('gG').focus(); }
});
$('tU').onclick = () => { const u = undo; $('toast').hidden = true; if (u) u(); };
$('gQ').oninput = () => { E.food = null; if (!$('gQ').value.trim()) E.fresh = false; rDlg(); };
for (const i of ['gG', 'gPer', 'gP']) $(i).oninput = rSum;
$('fAdd').onsubmit = e => { e.preventDefault(); submit(); };
$('fAlta').onsubmit = e => { e.preventDefault(); const p = profile('a'); if (!p) return; S = { v: 1, profile: p.profile, limits: [{ from: today(), g: p.g }], foods: [], days: {}, formula: {} }; day = today(); save(); go('hoy'); };
$('fAj').onsubmit = e => { e.preventDefault(); const p = profile('j'); if (!p) return; S.profile = p.profile; if (p.g !== C.limit(S.limits, today())) S.limits = C.setLimit(S.limits, today(), p.g); save(); render(); toast('Cambios guardados.'); };
// Si la app sigue abierta al cambiar de día, pasa al nuevo
document.addEventListener('visibilitychange', () => { const t = today(); if (!document.hidden && t !== known) { if (day === known) day = t; known = t; if (S && !$('dlg').open) render(); } });
if ('serviceWorker' in navigator && self === top && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
S = load(); render();
}
