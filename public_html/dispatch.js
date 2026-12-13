(()=>{
'use strict';
const el=id=>document.getElementById(id);
if(typeof flightModule==='undefined'||!flightModule.airports){
 el('plan').textContent='No se pudo cargar el catálogo. Vuelve a cargar la página.';
 return;
}
const {airports,airportNames:names,distance}=flightModule;
// Valores de juego por familia. No son prestaciones certificadas.
const fleet={};
function family(speed,cap,gradient,range,models){
 for(const model of models.split('|'))fleet[model]=[speed,cap,gradient,range];
}
family(420,35000,6,3300,'Airbus A320neo|Airbus A320-200|Airbus A319|Airbus A318|Airbus A321-200|Boeing 737-700|Boeing 737-800|Boeing 737-900ER');
family(430,37000,6,3600,'Airbus A220-100|Airbus A220-300|Airbus A319neo|Airbus A321neo|Boeing 737 MAX 8|Boeing 737 MAX 9');
family(435,37000,6,4500,'Airbus A321LR|Airbus A321XLR|Boeing 757-200|Boeing 757-300');
family(465,37000,7,6800,'Airbus A330-200|Airbus A330-300|Airbus A340-300|Airbus A340-600|Boeing 777-200ER|Boeing 747-400|Boeing 787-10');
family(480,39000,7,7800,'Airbus A350-900|Airbus A350-1000|Airbus A380-800|Boeing 747-8|Boeing 777-300ER|Boeing 777-200LR|Boeing 787-8|Boeing 787-9|Airbus A330-900neo|Airbus A330-800neo');
family(440,35000,7,4700,'Airbus A310-304|Airbus A300-600|Boeing 767-300ER|Boeing 767-400ER|McDonnell Douglas MD-11');
family(400,33000,6,2100,'Boeing 727-200|Boeing 737-200|Boeing 737-300|Boeing 737-400|Boeing 737-500|McDonnell Douglas MD-80|Boeing 717|Fokker 100|BAe 146-300');
family(395,33000,6,1800,'Embraer ERJ 145|Embraer E170|Embraer E175|Embraer E190|Embraer E195|Embraer E190-E2|Embraer E195-E2|Bombardier CRJ200|Bombardier CRJ700|Bombardier CRJ900|Bombardier CRJ1000');
family(255,23000,6,750,'ATR 72-600|ATR 42-600|ATR 72-500|ATR 42-500|Saab 340|Fokker 50|De Havilland Dash 8-300');
family(315,25000,6,1100,'De Havilland Dash 8 Q400|Saab 2000|Dornier 328|Embraer EMB 120');
family(255,27000,6,1500,'Pilatus PC-12|Pilatus PC-12 NGX|Beechcraft King Air 350i|Beechcraft King Air 200|Beechcraft King Air C90|Piper M500|Piper M600');
family(300,29000,6,1500,'Daher TBM 850|Daher TBM 930|Daher TBM 960|Epic E1000');
family(155,12000,7,700,'Cessna 208 Caravan|Cessna 208B Grand Caravan EX|DHC-6 Twin Otter|Daher Kodiak 100|Pilatus PC-6|Britten-Norman Islander');
family(160,14000,7,1000,'Diamond DA62|Diamond DA42|Cirrus SR22|Beechcraft Bonanza G36|Piper PA-34 Seneca|Cessna 310R');
family(175,14000,7,900,'Baron G58|Beechcraft Baron 58|Piper PA-44 Seminole|Cessna 210|Piper PA-28 Arrow');
family(110,9000,8,500,'Cessna 172|Cessna 172 G1000|Cessna 152|Cessna 150|Diamond DA20|Piper PA-28 Warrior|Piper PA-28 Archer|Tecnam P92|Robin DR400|Van’s RV-12');
family(135,12000,8,750,'Diamond DA40|Diamond DA40 NG|Cessna 182|Cessna 206|Cirrus SR20|Tecnam P2006T|Mooney M20|Van’s RV-7');
family(90,7000,8,350,'Piper J-3 Cub|Piper Super Cub|CubCrafters XCub|Zlin Savage Cub|DHC-2 Beaver|Aviat Husky');
family(290,28000,6,1100,'Cirrus Vision Jet G2|Cessna Citation Mustang|Eclipse 500|Embraer Phenom 100');
family(385,37000,6,1800,'HondaJet HA-420|Pilatus PC-24|Cessna Citation CJ4|Embraer Phenom 300|Cessna Citation CJ3|Learjet 45');
family(430,39000,7,3200,'Cessna Citation Longitude|Cessna Citation Latitude|Cessna Citation X|Bombardier Challenger 350|Bombardier Challenger 650|Embraer Praetor 600');
family(465,41000,7,6500,'Gulfstream G650|Gulfstream G700|Bombardier Global 7500|Dassault Falcon 8X|Dassault Falcon 7X');
family(105,6000,9,260,'Airbus H125|Airbus H135|Airbus H145|Bell 206|Bell 407|Robinson R44|Robinson R66|Guimbal Cabri G2');
family(135,8000,9,400,'Airbus H160|Leonardo AW109|Leonardo AW139|Sikorsky S-76|Bell 429');
const plan=el('plan'),dep=el('dep'),arr=el('arr'),plane=el('plane');
const countries={LE:'España',GC:'España',LP:'Portugal',LF:'Francia',LI:'Italia',EG:'Reino Unido',EH:'Países Bajos',ED:'Alemania',LS:'Suiza',SK:'Colombia',MP:'Panamá',SE:'Ecuador',SP:'Perú',KM:'Estados Unidos',KJ:'Estados Unidos',MM:'México',SC:'Chile',SA:'Argentina'};
const country=n=>countries[n.slice(0,2)];
const city=n=>({'LEAS':'Castrillón','GCLP':'Telde','GCTS':'Granadilla de Abona','GCRR':'San Bartolomé','LEMH':'Mahón','LFPO':'París','LEST':'Santiago de Compostela'}[n.slice(0,4)]||n.split(' · ')[1]);
const sorted=list=>[...new Set(list)].sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
function fill(node,items,value){
 node.replaceChildren(...items.map(n=>new Option(n,n)));
 node.value=items.includes(value)?value:items[0];
}
function locationPicker(field,id,initial){
 const region=el(id+'Country'),town=el(id+'City');
 function update(name){
  fill(region,sorted(names.map(country)),name?country(name):region.value);
  const local=names.filter(n=>country(n)===region.value);
  fill(town,sorted(local.map(city)),name?city(name):town.value);
  const matches=sorted(local.filter(n=>city(n)===town.value));
  fill(field,matches,name||field.value);
  field.disabled=matches.length===1;
 }
 region.onchange=town.onchange=()=>{update();reset()};
 update(initial);
 return update;
}
const setDep=locationPicker(dep,'dep',names[0]),setArr=locationPicker(arr,'arr',names[1]);
const search=el('airSearch'),models=sorted(Object.keys(fleet));
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function filterPlanes(){
 const query=norm(search.value);
 const found=models.filter(n=>norm(n).includes(query));
 el('airCount').textContent=found.length?found.length+' modelos':'Sin coincidencias. Se mantiene la selección.';
 fill(plane,found.length?found:models,plane.value||'Airbus A320neo');
}
filterPlanes();
search.oninput=()=>{filterPlanes();render()};
const point=n=>airports[names.indexOf(n)],code=n=>n.slice(0,4);
const nm=d=>d.toFixed(1).replace('.',',')+' NM';
function create(a,b){
 const direct=distance(a,b);
 const candidates=names.filter(n=>n!==a&&n!==b).map(n=>({n,d:distance(b,n),leg:distance(a,n)})).sort((x,y)=>x.d-y.d);
 const via=candidates.filter(x=>Math.min(x.d,x.leg)>.18*direct&&x.d+x.leg<direct*1.35&&x.d+x.leg>direct*1.005).sort((x,y)=>Math.abs(x.leg-x.d)-Math.abs(y.leg-y.d))[0];
 const [,,lat,lon]=point(a),[,,y,x]=point(b);
 const c=Math.cos((lat+y)*Math.PI/360);
 const mid=[null,null,(lat+y)/2+(x-lon)*c*.12,(lon+x)/2-(y-lat)*.12/c];
 function arc([,,u,v]){
  const r=Math.PI/180;
  return 2*6371.0088/1.852*Math.asin(Math.sqrt(Math.sin((mid[2]-u)*r/2)**2+Math.cos(u*r)*Math.cos(mid[2]*r)*Math.sin((mid[3]-v)*r/2)**2))
 }
 return {a,b,direct,alts:candidates.slice(0,3),via:via?point(via.n):mid,other:via?via.d+via.leg:arc(point(a))+arc(point(b)),c}
}
function chart({a,b,via,c},alt,second){
 const pts=[point(a),point(b),via,point(alt)].map(([id,,y,x])=>[x*c,-y,id||'P1']);
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const center=z=>(Math.min(...z)+Math.max(...z))/2;
 const scale=Math.min(440/(Math.max(...xs)-Math.min(...xs)),196/(Math.max(...ys)-Math.min(...ys)));
 const xy=pts.map(([x,y])=>[290+(x-center(xs))*scale,150+(y-center(ys))*scale]);
 const route=(indices,on)=>'<polyline points="'+indices.map(i=>xy[i].join(',')).join(' ')+'" fill="none" stroke="'+(on?'#ffcb78':'#8296b1')+'" stroke-width="'+(on?4:2)+'" stroke-dasharray="'+(on?'none':'6 6')+'"/>';
 const labels=[];
 const markers=xy.map(([x,y],i)=>{
  let tx=x,ty=y-18;
  for(const [dx,dy] of [[0,-18],[0,32],[44,6],[-44,6],[0,-44],[0,55]]){
   if(y+dy<18||y+dy>291||x+dx<32||x+dx>548)continue;
   if(labels.every(([u,v])=>Math.abs(x+dx-u)>62||Math.abs(y+dy-v)>23)){tx=x+dx;ty=y+dy;break}
  }
  labels.push([tx,ty]);
  return '<g fill="'+(i===3?'#85e7dc':i===2&&!second?'#a2b3c9':'#ffcb78')+'"><circle cx="'+x+'" cy="'+y+'" r="7" stroke="#071320" stroke-width="3"/><text x="'+tx+'" y="'+ty+'" text-anchor="middle" stroke="#071320" stroke-width="5" paint-order="stroke" font-family="monospace" font-size="21" font-weight="bold">'+pts[i][2]+'</text></g>'
 }).join('');
 return '<svg viewBox="0 0 580 330" role="img" aria-label="Esquema de las rutas y el alterno elegido"><text x="16" y="24" fill="#aec4db">↑ N</text>'+route([0,1],!second)+route([0,2,1],second)+'<path d="M'+xy[1]+'L'+xy[3]+'" stroke="#85e7dc" stroke-width="3" stroke-dasharray="4 5"/>'+markers+'<text x="18" y="318" fill="#ffcb78" font-size="17">━ Ruta elegida</text><text x="196" y="318" fill="#85e7dc" font-size="17">┄ Alterno</text></svg>'
}
const rules=el('rules'),sector=el('sector'),variation=el('variation');
function bearing([,,a,b],[,,x,y]){
 const r=Math.PI/180,l=(y-b)*r;
 return (360+Math.atan2(Math.sin(l)*Math.cos(x*r),Math.cos(a*r)*Math.sin(x*r)-Math.sin(a*r)*Math.cos(x*r)*Math.cos(l))/r)%360
}
function level(track,spanish,vfr,limit){
 const odd=spanish?track>=90&&track<270:track<180;
 const offset=vfr?500:0;
 let k=Math.floor((Math.min(limit,vfr?18500:41000)-offset)/1000);
 if(k%2!==Number(odd))k--;
 return {odd,ft:k>=3?k*1000+offset:0}
}
function levels(a,b,via,limit){
 const es=sector.value==='es'||(sector.value!=='std'&&country(a)==='España'&&country(b)==='España');
 const vfr=rules.value==='VFR',mag=variation.value!=='';
 if(variation.validity?.badInput||Math.abs(Number(variation.value))>180)return 'Revisa la declinación (−180 a 180°).';
 const path=second?[point(a),via,point(b)]:[point(a),point(b)];
 return (vfr?'VFR · +500 ft':'IFR')+' · '+(es?'España':'General')+'<small>Impares '+(es?'090–269° · pares 270–089°':'000–179° · pares 180–359°')+'</small>'+path.slice(1).map((p,i)=>{
 const track=(bearing(path[i],p)-Number(variation.value)+360)%360;
 const {odd,ft}=level(track,es,vfr,limit);
 return '<small>'+(path[i][0]||'P1')+' → '+(p[0]||'P1')+' · '+(Math.floor(track*10)/10).toFixed(1)+'° '+(mag?'magnéticos':'verdaderos (aprox.)')+' · '+(odd?'impar':'par')+'</small>'+(ft?ft.toLocaleString('es-ES')+' ft':'Sin nivel compatible');
 }).join('<br>')
}
// Interpolar el arco de círculo máximo entre puntos del simulador.
function arcPoints(a,b){
 const r=Math.PI/180,vec=([,,y,x])=>[Math.cos(y*r)*Math.cos(x*r),Math.cos(y*r)*Math.sin(x*r),Math.sin(y*r)];
 const u=vec(a),v=vec(b);
 return Array.from({length:65},(_,i)=>{
 const [x,y,z]=u.map((n,j)=>n*(64-i)+v[j]*i);
 return [Math.atan2(z,Math.hypot(x,y))/r,Math.atan2(y,x)/r]
 })
}
let map,loading=false;
function geography(data,alt){
 const box=el('geo');
 if(!box||!el('dispatch').open)return;
 if(!window.L){
  if(loading)return;
  loading=true;
  const js=document.createElement('script');
  js.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  js.onload=render;
  js.onerror=()=>{loading=false;el('mapNote').textContent='Mapa sin conexión · vista esquemática'};
  document.head.append(js);return
 }
 const L=window.L;
 const a=point(data.a),b=point(data.b),v=data.via,t=point(alt);
 const xy=p=>p.slice(2);
 box.hidden=false;
 el('chart').hidden=true;
 map=L.map(box,{scrollWheelZoom:false,attributionControl:true});
 const active=map;
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
 let loaded=0;
 tiles.on('tileload',()=>{loaded++});
 tiles.on('tileerror',()=>{if(map===active)el('mapNote').textContent='Cartografía incompleta · revisa la conexión.'});
 tiles.on('load',()=>{
  if(map!==active||loaded)return;
  box.hidden=true;el('chart').hidden=false;
  el('mapNote').textContent='Mapa sin conexión · vista esquemática'
 });
 const primary=arcPoints(a,b),optional=arcPoints(a,v).concat(arcPoints(v,b)),alternate=arcPoints(b,t);
 map.fitBounds(L.latLngBounds([...primary,...optional,...alternate]),{padding:[42,44],maxZoom:12});
 const line=(path,color,dashArray,weight)=>L.polyline(path,{color,dashArray,weight,interactive:false}).addTo(map);
 line(second?primary:optional,'#535481','7 7',3);
 line(second?optional:primary,'#092344',null,7);
 line(second?optional:primary,'#ffb32b',null,4);
 line(alternate,'#007669','7 5',4);
 const seen=new Set();
 for(const p of [a,b,t,v]){
  const id=p[0]||'P1';if(seen.has(id))continue;seen.add(id);
  L.circleMarker(xy(p),{radius:6,color:'#081828',weight:2,fillColor:p===t?'#48efd3':'#ffc04a',fillOpacity:1}).addTo(map).bindTooltip(id,{permanent:true,direction:p===a||p===t?'bottom':'top',className:'icaoTag',offset:[0,p===a||p===t?6:-6]}).bindPopup(p[1]||'Punto virtual');
 }
}
let second=false,index=0;
function render(){
 if(map){map.remove();map=null}
 const a=dep.value,b=arr.value;
 if(a===b){plan.textContent='Elige un destino distinto del origen.';return}
 const data=create(a,b),{direct,alts,via,other}=data;
 const [speed,cap,gradient,range]=fleet[plane.value];
 const d=second?other:direct,mins=Math.round(d*60/speed);
 const cruise=Math.min(cap,d*.8/gradient*1000);
 const pt=via[0]||'P1';
 const button=(key,i,active,title,subtitle)=>'<button data-'+key+'="'+i+'" aria-pressed="'+active+'">'+title+'<small>'+subtitle+'</small></button>';
 plan.innerHTML='<div id="deck"><div class="mapFrame"><div id="geo" hidden></div><div id="chart">'+chart(data,alts[index].n,second)+'</div><small id="mapNote"></small><small class="legend22">🟠 Elegida · 🟢 Alterno · ╌ Otra ruta</small></div><div><h3>Ruta al destino</h3><div class="droutes">'+button('route',0,!second,'Principal · directa',nm(direct))+button('route',1,second,'Opcional vía '+pt,nm(other))+'</div>'+
 (via[0]?'<small>Referencia opcional · '+via[1]+'</small>':'<small>P1 · Punto virtual de desvío ('+via[2].toFixed(3)+', '+via[3].toFixed(3)+')</small>')+
 '<h3>Posibles alternos desde '+code(b)+'</h3><div class="dalt">'+alts.map(({n,d},i)=>button('alt',i,index===i,code(n),point(n)[1]+'<br>'+nm(d))).join('')+'</div><div id="brief" aria-live="polite">'+code(a)+' → '+(second?pt+' → ':'')+code(b)+' · ALT '+code(alts[index].n)+'<br>'+nm(d)+' · '+Math.floor(mins/60)+' h '+String(mins%60).padStart(2,'0')+' min<br>'+(d+alts[index].d>range?'Fuera del alcance estimado con alterno. Cambia de avión o añade una escala.':levels(a,b,via,cruise))+'</div><small>Tiempo directo sobre la ruta elegida a '+speed+' kt de media, sin alterno. El perfil reserva un 20 % del trayecto para crucero y estima '+gradient+' NM por cada 1000 ft de subida y bajada combinadas.</small></div></div>';
 geography(data,alts[index].n);
}
plan.onclick=e=>{
 const btn=e.target.closest('button');
 if(!btn)return;
 const key=btn.dataset.alt!==undefined?'alt':'route';
 if(key==='alt')index=Number(btn.dataset.alt);else second=btn.dataset.route==='1';
 render();plan.querySelector('[data-'+key+'][aria-pressed=true]').focus({preventScroll:true})
};
function reset(){index=0;second=false;render()}
dep.onchange=arr.onchange=reset;plane.onchange=render;
el('swap').onclick=()=>{const old=dep.value;setDep(arr.value);setArr(old);reset()};
rules.onchange=sector.onchange=variation.oninput=render;
el('dispatch').ontoggle=()=>{if(el('dispatch').open)render()};
if(location.hash==='#dispatch')el('dispatch').open=true;
render();
})();
