const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const load=f=>fs.readFileSync(__dirname+'/../public_html/'+f,'utf8');
const nodes={};
const mock={document:{querySelectorAll:()=>[],getElementById:id=>nodes[id]??={value:''}},location:{hash:''},window:{addEventListener(){}},assert,console};
vm.runInNewContext(load('tools.js')+`
const {metar,routes,distance,airportNames}=flightModule;
assert.equal(tools.length,18);
assert.equal(airportNames.length,50);
assert.equal(($('catalog').innerHTML.match(/data-open=/g)||[]).length,18);
for(const [i,t] of tools.entries()){
 let args=t.fields.map(([,d])=>Array.isArray(d)?d[0]:d);
 const res=t.calc(i===8?[sample]:args);
 assert(!/NaN|undefined|Infinity/.test(JSON.stringify(res)),t.title);
 assert(t.icon&&t.lesson.length&&Number.isFinite(exercise(i)[1]),t.title);
}
assert.equal(tools[0].calc([9000,3000,150,3])['Inicio del descenso'],'18,84 NM antes');
assert.equal(tools[6].calc([150,10,1000])['Régimen vertical'],'−796 ft/min');
assert.equal(tools[7].calc(['NM',1]).Metros,'1852 m');
assert.equal(tools[13].calc(['Horas',.71]).Duración,'0 h 42 min 36 s');
assert.equal(tools[10].calc(['EUR',100,2,60,100,20,0])['Total virtual'],'320 EUR');
assert.equal(tools[15].calc([350,10])['Giro más corto'],'20°');
assert.equal(tools[4].calc(['hPa',1014])['A dos decimales'],'29,94 inHg');
const r=metar(sample);assert(r.Nubes.includes('2500')&&r.Viento.includes('20 kt'));
assert.equal(metar('KJFK 101230Z VRB05KT 1 1/2SM -RA M02/M05 A2992').Temperatura,'-2 °C');
assert(metar('LEBL CAVOK XYZ').CAVOK);
assert.equal(metar('LEBL CAVOK XYZ')['Grupos sin interpretar'],'XYZ');
assert.throws(()=>routes(['España','Cualquiera',900,10,120]));
for(let i=0;i<50;i++){
 const a=routes(['Colombia','Cualquiera',100,600,150]);
 assert(a.Salida!==a.Destino&&a.Destino.startsWith('SK')&&a.Salida.startsWith('SK'));
 const d=distance(a.Salida,a.Destino);assert(d>=100&&d<=600)
}
console.log('OK: 18 tools, 50 airports, METAR and unit checks')
`,mock)

// A previous page can still include flight.js or lack the search toolbar.
for(const legacy of ['',load('flight.js')]){
 const cards={};
 vm.runInNewContext(legacy+'\n'+load('tools.js'),{...mock,document:{...mock.document,getElementById:id=>['groups','findTool','total'].includes(id)?null:(cards[id]??={})}});
 assert.equal(cards.catalog.innerHTML.match(/data-open=/g).length,18);
}
