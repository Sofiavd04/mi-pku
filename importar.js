// Lee listas de alimentos: convierte líneas con posiciones en registros {nombre, números por columna}.
// Sin acceso a la pantalla. Todo ocurre en el dispositivo.
const Importar = {
  // Número suelto, con unidad opcional. «<0,5» se toma como 0,5 para no quedarse corto.
  number(t) { const m = /^[<≤~]?\s*(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:g|gr|grs|mg|kcal|%)?\.?$/i.exec(t.trim()); return m ? Number(m[1].replace(',', '.')) : null; },

  // items: [{s, x, y, w, h}] de una página, con y creciente hacia abajo. Devuelve líneas de celdas.
  lines(items) {
    const its = items.filter(i => i.s.trim()).sort((a, b) => a.y - b.y || a.x - b.x), rows = [];
    for (const i of its) { const r = rows[rows.length - 1]; if (r && Math.abs(i.y - r.y) <= Math.max(2, r.h * 0.4)) r.its.push(i); else rows.push({ y: i.y, h: i.h || 10, its: [i] }); }
    return rows.map(r => {
      const words = [];
      for (const i of r.its.sort((a, b) => a.x - b.x)) {
        // Reparte el ancho entre los trozos separados por dos o más espacios
        const cw = i.w / Math.max(1, i.s.length);
        for (const m of i.s.matchAll(/\S+(?: \S+)*/g)) words.push({ t: m[0], x: i.x + m.index * cw, e: i.x + (m.index + m[0].length) * cw, lead: m.index > 0 && m.index < 2, tail: i.s.endsWith(' ') });
      }
      const cells = [];
      for (const w of words) {
        const c = cells[cells.length - 1], gap = c ? w.x - c.e : 0;
        if (c && gap < r.h * 0.65) { c.t += (gap > r.h * 0.12 || w.lead || c.tail ? ' ' : '') + w.t; c.e = w.e; c.tail = w.tail; } else cells.push({ ...w });
      }
      return { y: r.y, h: r.h, cells: cells.map(c => ({ t: c.t.trim(), x: c.x, e: c.e })) };
    });
  },

  // Texto pegado: las columnas se separan con tabuladores, punto y coma, barras o varios espacios
  text(s) { return s.split(/\r?\n/).map((l, y) => ({ y: y * 12, h: 10, cells: l.split(/\t|;|\||\s{2,}/).map(t => t.trim()).filter(Boolean).map((t, i) => ({ t, x: i * 100, e: i * 100 + 50 })) })).filter(l => l.cells.length); },

  // Separa los números finales de una celda como «Arroz cocido 2,7 0,5»
  split(cells) {
    if (cells.some(c => Importar.number(c.t) !== null)) return cells;
    const c = cells[cells.length - 1], m = c && /^(.*?[^\d\s.,<≤~].*?)((?:\s+[<≤~]?\d{1,4}(?:[.,]\d{1,3})?(?:\s*(?:mg|g|gr))?)+)$/i.exec(c.t);
    if (!m) return cells;
    const nums = m[2].trim().match(/[<≤~]?\d{1,4}(?:[.,]\d{1,3})?(?:\s*(?:mg|gr|g)\b)?/gi);
    return [...cells.slice(0, -1), { t: m[1].trim(), x: c.x, e: c.x + 1 }, ...nums.map((t, i) => ({ t, x: c.x + 1000 + i * 100, e: c.x + 1050 + i * 100 }))];
  },

  page(lines) {
    const recs = [], heads = [], num = l => l.cells.some(c => Importar.number(c.t) !== null);
    // Si la página tiene columnas, un título como «Lista 2026» no es un alimento
    const loose = lines.filter(l => !num(l) && Importar.split(l.cells) !== l.cells).length > lines.filter(num).length;
    for (const l of lines) {
      let cur = null, block = 0; const found = [];
      for (const c of loose ? Importar.split(l.cells) : l.cells) {
        const v = Importar.number(c.t);
        if (v === null) { if (cur && cur.nums.length) { found.push(cur); cur = null; block++; } if (/^(?:g|gr|mg|-+|\.+)$/i.test(c.t)) continue; cur = cur || { name: [], nums: [], block, y: l.y }; cur.name.push(c.t.replace(/[\s.·…_]{3,}$/, '')); } else if (cur) cur.nums.push({ v, c: (c.x + c.e) / 2 });
      }
      if (cur) found.push(cur);
      const ok = found.filter(r => r.nums.length && /\p{L}{2}/u.test(r.name.join(' ')));
      // Una cabecera puede llevar cifras, como «Proteínas por 100 g»
      if (ok.length && !/prote[ií]na|fenilalanina|\bphe\b/i.test(l.cells.map(c => c.t).join(' '))) recs.push(...ok); else heads.push(l);
    }
    // Agrupa los números en columnas según su posición horizontal
    const cols = [];
    for (const n of recs.flatMap(r => r.nums.map(n => ({ n, r }))).sort((a, b) => a.n.c - b.n.c)) {
      const k = cols[cols.length - 1];
      if (k && k.block === n.r.block && n.n.c - k.last < 14) { k.last = n.n.c; k.all.push(n.n); } else cols.push({ block: n.r.block, last: n.n.c, all: [n.n] });
    }
    for (const k of cols) k.c = k.all.reduce((a, n) => a + n.c, 0) / k.all.length;
    const slot = new Map();
    for (const b of new Set(cols.map(k => k.block))) cols.filter(k => k.block === b).forEach((k, i) => k.all.forEach(n => slot.set(n, i)));
    const first = recs.length ? recs[0].y : 0, title = [];
    for (const k of cols.filter(k => k.block === 0)) title.push(heads.filter(l => l.y < first && first - l.y < 90).flatMap(l => l.cells).filter(c => c.x - 12 <= k.c && c.e + 12 >= k.c && c.e - c.x < 260).map(c => c.t).join(' '));
    return { title, heads: heads.map(l => l.cells.map(c => c.t).join(' ')), recs: recs.map(r => { const v = []; r.nums.forEach(n => v[slot.get(n)] = n.v); return { n: r.name.join(' ').replace(/\s+/g, ' ').trim(), v: Array.from(v, x => x ?? null) }; }) };
  },

  // Propone qué es cada columna a partir de la cabecera. Devuelve '' si no está claro.
  guess(title, all) {
    const g = title.map(t => {
      t = t.toLowerCase();
      if (/fenil|\bphe\b|\bfa\b/.test(t)) return /prot/.test(t) ? '' : /100/.test(t) ? 'phe' : '';
      if (/prot/.test(t)) return /100\s*(?:g|ml)/.test(t) ? 'per' : /(?:por|para|=|aportan?|contienen?)\s*1\s*g/.test(t) ? 'one' : 'prot?';
      return /gramo|peso|cantidad|raci[oó]n|porci[oó]n|\(g\)/.test(t) ? 'g' : '';
    });
    const whole = /(?:por|cada|en|\/)\s*100\s*(?:g|ml)/i.test(all);
    if (g.length === 1 && !g[0] && whole && /prote/i.test(all) && !/fenil|\bphe\b/i.test(all)) return ['per'];
    return g.map(x => x !== 'prot?' ? x : g.includes('g') ? 'prot' : whole ? 'per' : '');
  },

  parse(pages) {
    const ps = pages.map(Importar.page).filter(p => p.recs.length), recs = ps.flatMap(p => p.recs), n = Math.max(0, ...recs.map(r => r.v.length));
    const title = Array.from({ length: n }, (_, i) => (ps.find(p => p.title[i]) || { title: [] }).title[i] || ''), skipped = pages.map(Importar.page).flatMap(p => p.heads);
    return { recs, cols: n, title, skipped, guess: Importar.guess(title, skipped.join(' ')) };
  },

  // kinds: qué es cada columna. Devuelve alimentos {n, p, f, why}; p es proteína por 100 g o null.
  foods(recs, kinds) {
    const val = (r, k) => { const i = kinds.indexOf(k); return i < 0 ? null : r.v[i] ?? null; }, out = [], seen = new Map();
    for (const r of recs) {
      const g = val(r, 'g'), pr = val(r, 'prot'), one = val(r, 'one');
      let p = val(r, 'per');
      if (!kinds.includes('per')) p = pr !== null && g ? pr * 100 / g : one ? 100 / one : null;
      if (p !== null) p = Math.round(p * 100) / 100;
      const x = { n: r.n.slice(0, 60), p, f: val(r, 'phe'), why: p === null ? 'No se ha podido leer el valor.' : p > 100 ? 'No puede haber más de 100 g de proteína en 100 g.' : '' };
      const old = seen.get(x.n.toLowerCase());
      if (old && old.p === x.p) continue;
      if (old) old.why = x.why = 'Aparece dos veces con valores distintos.'; else seen.set(x.n.toLowerCase(), x);
      out.push(x);
    }
    return out;
  }
};
if (typeof module !== 'undefined') module.exports = Importar;
