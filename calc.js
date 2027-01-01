// Cálculos puros, sin acceso a la pantalla. Las fechas son claves locales AAAA-MM-DD.
const Calc = {
  key(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  date(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); },
  add(k, n) { const d = Calc.date(k); d.setDate(d.getDate() + n); return Calc.key(d); },
  round(n) { return Math.round((n + Number.EPSILON) * 100) / 100; },
  // Admite coma o punto decimal. Devuelve null si no es un número válido y no negativo.
  num(s) { const t = String(s).trim().replace(',', '.'); return /^\d+(\.\d*)?$|^\.\d+$/.test(t) ? Number(t) : null; },
  protein(grams, per100) { return Calc.round(grams * per100 / 100); },
  sum(list) { return Calc.round((list || []).reduce((a, e) => a + e.p, 0)); },
  // El límite vigente ese día: cambiarlo hoy no altera los días anteriores.
  limit(limits, k) {
    const s = [...limits].sort((a, b) => a.from < b.from ? -1 : 1);
    let r = s[0].g;
    for (const l of s) if (l.from <= k) r = l.g;
    return r;
  },
  setLimit(limits, k, g) { return [...limits.filter(l => l.from !== k), { from: k, g }]; },
  week(k) { const m = Calc.add(k, -((Calc.date(k).getDay() + 6) % 7)); return Array.from({ length: 7 }, (_, i) => Calc.add(m, i)); },
  // Los días sin registro no cuentan como cero en la media.
  weekStats(days, limits, k) {
    const d = Calc.week(k).map(x => { const l = days[x] || []; const t = Calc.sum(l), g = Calc.limit(limits, x); return { k: x, n: l.length, t, g, over: t > g }; });
    const r = d.filter(x => x.n), total = Calc.round(r.reduce((a, x) => a + x.t, 0));
    return { d, total, logged: r.length, avg: r.length ? Calc.round(total / r.length) : null, over: r.filter(x => x.over).length };
  },
  month(y, m) { const s = Calc.week(Calc.key(new Date(y, m, 1, 12)))[0], out = []; for (let i = 0; i < 42; i++) out.push(Calc.add(s, i)); return Calc.date(out[35]).getMonth() === m ? out : out.slice(0, 35); },
  age(birth, k) { const [y, m, d] = birth.split('-').map(Number), [Y, M, D] = k.split('-').map(Number); return Y - y - (M < m || (M === m && D < d) ? 1 : 0); }
};
if (typeof module !== 'undefined') module.exports = Calc;
