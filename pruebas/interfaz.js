const {chromium}=require('playwright'),a=require('assert');
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'es-ES',timezoneId:'Europe/Madrid'});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()=='error'&&er.push(m.text()));
const U='http://127.0.0.1:8123/';
await p.goto(U+'icon.svg');for(const s of[192,512]){await p.setViewportSize({width:s,height:s});await p.screenshot({path:`icon-${s}.png`})}
await p.setViewportSize({width:390,height:844});er.length=0;
await p.goto(U);await p.waitForTimeout(400);await p.screenshot({path:'/tmp/s1.png',fullPage:true});
await p.click('text=Empezar');a.match(await p.textContent('#aErr'),/nombre/);
await p.fill('#aNom','<b>Ana</b>');await p.fill('#aNac','2015-06-01');await p.fill('#aLim','8,5');await p.click('text=Empezar');await p.click('[data-act=ackOk]');
await p.click('[data-add=com]');await p.fill('#gQ','arroz blanco');await p.click('[data-food]');await p.fill('#gG','120');a.match(await p.textContent('#gL'),/5,27/);a.match(await p.textContent('#gF'),/173 mg, según USDA/);await p.screenshot({path:'/tmp/s2.png'});await p.click('#gOk');
a.equal(await p.textContent('#pN'),'3,23');
await p.click('[data-add=cen]');a.ok(await p.isVisible('#gMine'));await p.click('[data-mode=food]');await p.fill('#gQ','Galleta <i>x');await p.fill('#gPer','6');await p.fill('#gG','100');await p.click('#gOk');a.equal(await p.textContent('#pN'),'9,23');a.match(await p.textContent('#dM'),/0,73 g por encima/);
await p.reload();a.equal(await p.textContent('#pN'),'9,23');
await p.click('[data-edit]');await p.fill('#gG','100');await p.click('#gOk');a.equal(await p.textContent('#pN'),'8,69');
await p.click('[data-edit]');await p.click('#gDel');a.equal(await p.textContent('#pN'),'6');await p.click('#tU');a.equal(await p.textContent('#pN'),'8,69');
await p.click('[data-add=mer]');await p.click('[data-mode=man]');await p.fill('#gN','Zumo');await p.fill('#gP','0,5');await p.click('#gOk');a.equal(await p.textContent('#pN'),'9,19');

await p.click('[data-add=mer]');await p.click('[data-mode=food]');for(const[q,n]of[['PLATANOS','Plátano'],['patatas','Patata asada sin piel'],['batata','Boniato cocido'],['durazno','Melocotón']]){await p.fill('#gQ',q);a.ok((await p.textContent('#gRes button')).startsWith(n),q)}await p.fill('#gQ','');for(const[c,n]of[['Pescado y marisco','Almejas'],['Carne','Alitas']]){await p.click(`[data-cat="${c}"]`);a.ok((await p.textContent('#gRes button')).startsWith(n),c)}await p.screenshot({path:'/tmp/s8.png'});await p.click('[data-cat=""]');await p.fill('#gQ','gambas');a.equal(await p.locator('#gRes button').count(),2);
await p.fill('#gQ','pan');await p.screenshot({path:'/tmp/s7.png'});await p.click('#gLab');await p.fill('#gQ','Pan especial');await p.fill('#gPer','1');await p.fill('#gG','50');a.match(await p.textContent('#gF'),/unos 25 mg/);await p.click('#gOk');a.equal(await p.textContent('#pN'),'9,69');
await p.click('#meals >> text=Pan especial');await p.click('#gDel');a.equal(await p.textContent('#pN'),'9,19');
await p.click('[data-tab=mis]');a.match(await p.textContent('#own'),/Pan especial/);await p.click('[data-own="0"]');a.doesNotMatch(await p.textContent('#own'),/Pan especial/);await p.click('[data-tab=aj]');a.equal(await p.textContent('#jN'),'<b>Ana</b>');await p.fill('#jLim','12');await p.click('text=Guardar cambios');a.match(await p.textContent('#jE'),/12 g/);
const bk=await p.evaluate(()=>localStorage.getItem('mi-pku-v1'));
await p.fill('#jRes','{"v":1}');await p.click('[data-act=restore]');a.match(await p.textContent('#rErr'),/no es una copia/);
await p.click('[data-act=wipe]');await p.click('#kY');a.ok(await p.isVisible('#alta'));
await p.click('[data-act=demo]');await p.click('[data-act=ackOk]');await p.waitForTimeout(700);await p.evaluate(()=>document.getElementById('toast').hidden=true);await p.screenshot({path:'/tmp/s3.png',fullPage:true});
await p.click('[data-tab=cal]');await p.click('[data-act=mPrev]');await p.screenshot({path:'/tmp/s4.png',fullPage:true});
await p.click('[data-tab=info]');await p.screenshot({path:'/tmp/s5.png',fullPage:true});

await p.click('[data-tab=mis]');await p.click('[data-act=newDish]');await p.click('#fDish .pri');a.match(await p.textContent('#hE'),/nombre/);
await p.fill('#hN','Ensalada <b>x');for(const[q,g]of[['Tomate','100'],['Lechuga romana','50']]){await p.click('[data-act=addItem]');await p.fill('#gQ',q);await p.click('#gRes button');await p.fill('#gG',g);await p.click('#gOk')}
a.equal(await p.textContent('#hC'),'1,5 g');await p.screenshot({path:'/tmp/s9.png'});await p.click('[data-item="1"]');await p.fill('#gG','100');await p.click('#gOk');a.equal(await p.textContent('#hC'),'2,11 g');await p.click('#fDish .pri');
a.match(await p.textContent('#mL'),/Ensalada <b>x/);await p.evaluate(()=>document.getElementById('toast').hidden=true);await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:'/tmp/s10.png'});
await p.click('.dish:has-text("Ensalada") [data-log]');await p.screenshot({path:'/tmp/s11.png'});await p.click('[data-pick=cen]');await p.click('[data-tab=hoy]');a.match(await p.textContent('#meals'),/Ensalada <b>x200 g servidos2,11 g/);a.equal(await p.textContent('#pN'),'7,24');
await p.click('#meals >> text=Ensalada');await p.fill('#gG','100');await p.click('#gOk');a.equal(await p.textContent('#pN'),'6,19');
await p.click('[data-add=mer]');await p.screenshot({path:'/tmp/s12.png'});await p.click('#gMine [data-use] >> nth=0');a.ok((await p.textContent('#meals')).includes('Arroz con verduras'));await p.click('#tU');a.equal(await p.textContent('#pN'),'6,19');
await p.click('[data-keep=des]');a.equal(await p.locator('#hL li').count(),2);await p.fill('#hN','Mi desayuno');await p.click('#fDish .pri');await p.click('[data-tab=mis]');a.match(await p.textContent('#mL'),/Mi desayuno/);
await p.click('.dish:has-text("Mi desayuno") [data-dish]');await p.click('#hDel');a.doesNotMatch(await p.textContent('#mL'),/Mi desayuno/);
await p.reload();await p.click('[data-tab=mis]');a.match(await p.textContent('#mL'),/Ensalada/);
const v1=JSON.parse(bk);delete v1.saved;delete v1.ack;await p.evaluate(x=>localStorage.setItem('mi-pku-v1',x),JSON.stringify(v1));await p.reload();await p.click('[data-act=ackOk]');a.equal(await p.textContent('#pN'),'9,19');await p.click('[data-tab=mis]');a.match(await p.textContent('#mR'),/Arroz blanco cocido/);await p.click('[data-star] >> nth=0');a.ok(await p.isVisible('.dish'));
await p.click('[data-tab=aj]');await p.fill('#jRes',JSON.stringify(v1));await p.click('[data-act=restore]');await p.click('#kY');await p.click('[data-act=ackOk]');a.equal(await p.textContent('#pN'),'9,19');
for(const w of[360,720]){await p.setViewportSize({width:w,height:800});for(const t of['hoy','mis','cal','info','aj']){await p.click(`[data-tab=${t}]`);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+t)}}
await p.emulateMedia({colorScheme:'dark'});await p.setViewportSize({width:390,height:844});await p.click('[data-tab=cal]');await p.screenshot({path:'/tmp/s6.png'});
await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(500);await c.setOffline(true);await p.reload();a.ok(await p.isVisible('#app'));
console.log('interfaz OK, sin conexión OK, errores:',er);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
