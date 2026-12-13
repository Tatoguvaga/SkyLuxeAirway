(()=>{
'use strict';
const el=id=>document.getElementById(id);
if(typeof flightModule==='undefined'||!flightModule.airports){
 el('plan').textContent='No se pudo cargar el catálogo. Vuelve a cargar la página.';
 return;
}
const {airports,airportNames:names,distance}=flightModule;
// Perfiles de juego editables: velocidad media, techo del escenario, NM por 1000 ft para subir y bajar, alcance orientativo.
const fleet={
 'Airbus A320neo':[420,35000,6,3300],
 'Diamond DA62':[160,14000,7,1000],
 'Baron G58':[175,14000,7,900],
 'Cessna 172':[110,9000,8,500],
 'Pilatus PC-12':[255,27000,6,1500],
 'ATR 72-600':[255,23000,6,750],
 'Airbus A330-200':[465,37000,7,6800]
};
const dep=el('dep'),arr=el('arr'),plane=el('plane'),plan=el('plan');
for(const select of [dep,arr])for(const name of [...names].sort())select.add(new Option(name,name));
for(const name of Object.keys(fleet))plane.add(new Option(name,name));
dep.value=names[0];arr.value=names[1];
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
let second=false,index=0;
function render(){
 const a=dep.value,b=arr.value;
 if(a===b){plan.textContent='Elige un destino distinto del origen.';return}
 const data=create(a,b),{direct,alts,via,other}=data;
 const [speed,cap,gradient,range]=fleet[plane.value];
 const d=second?other:direct,mins=Math.round(d*60/speed);
 const cruise=Math.min(cap,Math.floor(d*.8/gradient)*1000);
 const pt=via[0]||'P1';
 const button=(key,i,active,title,subtitle)=>'<button data-'+key+'="'+i+'" aria-pressed="'+active+'">'+title+'<small>'+subtitle+'</small></button>';
 plan.innerHTML='<div id="deck"><div id="chart">'+chart(data,alts[index].n,second)+'</div><div><h3>Ruta al destino</h3><div class="droutes">'+button('route',0,!second,'Principal · directa',nm(direct))+button('route',1,second,'Opcional vía '+pt,nm(other))+'</div>'+
 (via[0]?'<small>Referencia opcional · '+via[1]+'</small>':'<small>P1 · Punto virtual de desvío ('+via[2].toFixed(3)+', '+via[3].toFixed(3)+')</small>')+
 '<h3>Posibles alternos desde '+code(b)+'</h3><div class="dalt">'+alts.map(({n,d},i)=>button('alt',i,index===i,code(n),point(n)[1]+'<br>'+nm(d))).join('')+'</div><div id="brief" aria-live="polite">'+code(a)+' → '+(second?pt+' → ':'')+code(b)+' · ALT '+code(alts[index].n)+'<br>'+nm(d)+' · '+Math.floor(mins/60)+' h '+String(mins%60).padStart(2,'0')+' min<br>'+(d+alts[index].d>range?'Fuera del alcance estimado con alterno. Cambia de avión o añade una escala.':cruise<3000?'Tramo corto sin crucero sugerido':'Crucero sugerido · '+cruise.toLocaleString('es-ES')+' ft')+'</div><small>Tiempo directo sobre la ruta elegida a '+speed+' kt de media, sin alterno. El perfil reserva un 20 % del trayecto para crucero y estima '+gradient+' NM por cada 1000 ft de subida y bajada combinadas.</small></div></div>';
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
el('swap').onclick=()=>{[dep.value,arr.value]=[arr.value,dep.value];reset()};
if(location.hash==='#dispatch')el('dispatch').open=true;
render();
})();
