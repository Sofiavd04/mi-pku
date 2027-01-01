const C=require('../calc.js'),a=require('assert'),fs=require('fs');
a.equal(C.num('8,5'),8.5);a.equal(C.num('-1'),null);a.equal(C.num(''),null);a.equal(C.num('1,2,3'),null);
a.equal(C.protein(120,2.7),3.24);a.equal(C.sum([{p:.1},{p:.2}]),.3);
a.deepEqual([C.week('2027-01-01')[0],C.week('2027-01-01')[6]],['2026-12-28','2027-01-03']);
a.equal(C.add('2027-03-28',1),'2027-03-29');a.equal(C.add('2028-02-28',1),'2028-02-29');
let L=[{from:'2027-01-01',g:10}];L=C.setLimit(L,'2027-01-10',8);a.equal(C.limit(L,'2027-01-09'),10);a.equal(C.limit(L,'2027-01-10'),8);a.equal(C.limit(L,'2026-01-01'),10);
const w=C.weekStats({'2026-12-28':[{p:12}],'2027-01-01':[{p:10}]},L,'2027-01-02');a.deepEqual([w.total,w.avg,w.logged,w.over],[22,11,2,1]);
a.equal(C.age('2015-01-02','2027-01-01'),11);a.equal(C.age('2015-01-01','2027-01-01'),12);
for(let y=2026;y<2030;y++)for(let m=0;m<12;m++){const g=C.month(y,m),n=new Date(y,m+1,0).getDate();a.equal(g.filter(k=>C.date(k).getMonth()===m).length,n)}
console.log('cálculos OK');
