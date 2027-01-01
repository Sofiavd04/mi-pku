// Genera listas ficticias en PDF y comprueba su lectura en la app. Requiere el servidor local en el puerto 8123.
const { chromium } = require('playwright'), a = require('assert');
const tb = (h, r, s = '') => `<table style="border-collapse:collapse;${s}"><tr>${h.map(x => `<th style="padding:4px 14px;text-align:left">${x}</th>`).join('')}</tr>${r.map(x => `<tr>${x.map(y => `<td style="padding:4px 14px">${y}</td>`).join('')}</tr>`).join('')}</table>`;
const many = Array.from({ length: 90 }, (_, i) => [`Alimento ${String.fromCharCode(65 + i % 26)}${String.fromCharCode(97 + Math.floor(i / 26))}`, (i / 10 + 0.1).toFixed(1).replace('.', ',')]);
const half = (r, t) => `<td style="vertical-align:top;padding-right:30px"><b>${t}</b>${tb(['Alimento', 'Proteínas'], r)}</td>`;
const docs = {
  racion: { html: '<h1>Lista de alimentos 2026</h1>' + tb(['Alimento', 'Medida', 'Peso (g)', 'Proteínas (g)'], [['Manzana', '1 unidad mediana', '150', '0,5'], ['Patata cocida', '1 unidad pequeña', '100 g', '1,8 g'], ['Arroz blanco cocido', '3 cucharadas', '60', '1,6']]), kinds: ['g', 'prot'], rows: { 'Manzana 1 unidad mediana': 0.33, 'Patata cocida 1 unidad pequeña': 1.8, 'Arroz blanco cocido 3 cucharadas': 2.67 } },
  doble: { html: '<h2>Proteínas por 100 g de alimento</h2><table><tr>' + half(many.slice(0, 20), 'FRUTAS') + half(many.slice(20, 40), 'VERDURAS') + '</tr></table><div style="break-before:page"></div>' + tb(['Alimento', 'Proteínas'], many.slice(40)), kinds: ['per'], rows: Object.fromEntries(many.map(([n, p]) => [n, Number(p.replace(',', '.'))])) },
  intercambio: { html: tb(['Alimento', 'Gramos que aportan 1 g de proteína'], [['Calabacín', '80'], ['Tomate', '110'], ['Plátano', '90']]), kinds: ['one'], rows: { 'Calabacín': 1.25, 'Tomate': 0.91, 'Plátano': 1.11 } },
  puntos: { html: '<p>Proteína en 100 g</p><p>Arroz cocido ........ 2,7</p><p>Zanahoria ........ 0,9</p>', kinds: [''], pick: ['per'], rows: { 'Arroz cocido': 2.7, 'Zanahoria': 0.9 } },
  fenil: { html: tb(['Alimento', 'Proteína (g/100 g)', 'Fenilalanina (mg/100 g)'], [['Leche 1,5% grasa', '3,3', '160'], ['Aceite', '&lt;0,1', '0'], ['Gambas cocidas', '2,4', '95'], ['Pera', '0,4', '11'], ['Pera', '0,6', '14'], ['Error', '240', '5']]), kinds: ['per', 'phe'], rows: { 'Leche 1,5% grasa': 3.3, 'Aceite': 0.1, 'Gambas cocidas': 2.4, 'Pera': 0.4, 'Error': 240 } }
};
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES' }), p = await c.newPage(), er = [], out = [];
  p.on('pageerror', e => er.push(e.message)); p.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:8123/') && !r.url().startsWith('blob:')) out.push(r.url()); });
  const g = await c.newPage(); for (const d of Object.values(docs)) { await g.setContent(d.html); d.pdf = await g.pdf({ format: 'A4' }); }
  await g.setContent('<h1>Lista</h1><p>Manzana 0,3</p>'); const shot = (await g.screenshot()).toString('base64'); await g.setContent(`<img src="data:image/png;base64,${shot}">`); const scan = await g.pdf(); await g.close();
  await p.goto('http://127.0.0.1:8123/'); await p.click('[data-act=demo]'); a.ok(await p.isVisible('#dAviso')); await p.keyboard.press('Escape'); await p.screenshot({ path: '/tmp/i0.png' }); await p.click('[data-act=ackOk]'); await p.reload(); a.ok(!(await p.isVisible('#dAviso')));
  await p.click('[data-tab=mis]');
  const load = async buf => { await p.click('[data-act=imp]'); await p.setInputFiles('#iFile', { name: 'lista.pdf', mimeType: 'application/pdf', buffer: buf }); await p.waitForFunction(() => document.getElementById('iBusy').hidden && (!document.getElementById('iTwo').hidden || document.getElementById('iErr').textContent)); };
  const rows = () => p.evaluate(() => [...document.querySelectorAll('#iRows li')].map(l => [l.children[1].value, Number(l.children[2].value.replace(',', '.')), l.children[0].checked, l.querySelector('small')?.textContent || '']));
  for (const [k, d] of Object.entries(docs)) {
    await load(d.pdf); const got = await p.$$eval('#iCols select', s => s.map(x => x.value)); console.log(k, got);
    if (d.kinds[0] === '') a.ok(['', 'per'].includes(got[0])); else a.deepEqual(got, d.kinds, k);
    if (d.pick) for (const [i, v] of d.pick.entries()) await p.selectOption(`#iK${i}`, v);
    const r = await rows(); for (const [n, v] of Object.entries(d.rows)) a.ok(r.some(x => x[0] === n && x[1] === v), `${k}: ${n} ${v} en ${JSON.stringify(r.slice(0, 8))}`);
    if (k === 'doble') a.equal(r.length, 90);
    if (k === 'fenil') {
      await p.screenshot({ path: '/tmp/i1.png' }); a.deepEqual(r.filter(x => !x[2]).map(x => x[0]).sort(), ['Error', 'Pera', 'Pera']); a.match(r.find(x => x[0] === 'Gambas cocidas')[3], /USDA da 23,98/);
      await p.click('#iSave'); a.match(await p.textContent('#iE2'), /Compara los valores/); await p.check('#iOk'); await p.click('#iSave'); a.ok(!(await p.isVisible('#dImp')));
      a.match(await p.textContent('#own'), /Gambas cocidas2,4 g/); await p.evaluate(() => document.getElementById('toast').hidden = true); await p.locator('#cOwn').scrollIntoViewIfNeeded(); await p.screenshot({ path: '/tmp/i2.png' });
      await p.click('[data-ownadd]:has-text("Gambas")'); await p.click('[data-pick=com]'); await p.fill('#gG', '50'); a.equal(await p.textContent('#gC'), '1,2 g'); a.match(await p.textContent('#gF'), /48 mg, según tu lista/); await p.click('#gOk'); await p.click('[data-tab=hoy]'); a.match(await p.textContent('#meals'), /Gambas cocidas50 g servidos1,2 g/);
      await p.click('[data-add=cen]'); await p.click('[data-mode=food]'); await p.fill('#gQ', 'gambas cocidas'); a.equal(await p.locator('#gRes button').count(), 1); await p.click('[data-act=close]'); await p.click('[data-tab=mis]');
    } else await p.click('[data-act=impNo]');
  }
  await load(scan); a.match(await p.textContent('#iErr'), /foto o un escaneo/);
  await p.fill('#iTxt', 'Alimento\tProteína por 100 g\nMelón\t0,8\nCol lombarda cocida 1,4'); await p.click('[data-act=impTxt]'); a.equal((await rows()).length, 2); await p.check('#iOk'); await p.click('#iSave'); await p.click('#tU'); a.doesNotMatch(await p.textContent('#own'), /Melón/);
  await p.click('[data-act=clrOwn]'); await p.click('#kY'); a.doesNotMatch(await p.textContent('#own'), /Gambas/); await p.reload(); a.ok(await p.isVisible('#app'));
  a.deepEqual(er, []); a.deepEqual(out, []); console.log('importación OK, sin peticiones externas'); await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
