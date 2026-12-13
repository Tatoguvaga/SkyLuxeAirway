const $=id=>document.getElementById(id);
const rad=Math.PI/180,feet=1852/.3048,pressure=33.8638866667;
const num=(n,d=2)=>n.toLocaleString('es-ES',{maximumFractionDigits:d});
const pad=n=>String(n).padStart(2,'0');
function duration(minutes){
 const t=Math.round(minutes*60);
 return Math.floor(t/3600)+' h '+pad(Math.floor(t/60)%60)+' min '+pad(t%60)+' s'
}
const gs=['Velocidad GS (kt)',150,1,1500],dist=['Distancia (NM)',180,.01,25000];
const tools=[
{title:'Descenso',sub:'Distancia, tiempo y velocidad vertical.',icon:'M3 5l5 4 3-1 6 6 4 2-1 2L5 12zM3 21h18',
fields:[['Altitud actual (ft)',9000,-1500,65000],['Altitud objetivo (ft)',3000,-1500,65000],gs,['Ángulo (°)',3,.1,30]],
calc:([a,b,v,g])=>{
 if(a<=b)throw Error('La altitud objetivo debe ser menor que la actual.');
 const d=(a-b)/(feet*Math.tan(g*rad)),t=60*d/v;
 return {'Inicio del descenso':num(d)+' NM antes','Velocidad vertical':'−'+num((a-b)/t,0)+' ft/min','Tiempo':duration(t),'Altura que perder':num(a-b)+' ft'}
},lesson:['Resta la altitud objetivo de la actual. Ambas deben usar la misma referencia.','Distancia en NM = diferencia en pies ÷ (6.076,12 × tangente del ángulo).','Minutos = 60 × distancia ÷ GS. Divide los pies que pierdes entre los minutos para obtener el régimen de descenso. El signo negativo indica descenso.','El punto de inicio se mide desde donde quieres alcanzar la altitud objetivo. Se suponen velocidad y ángulo constantes.']},
{title:'Ascenso',sub:'Tiempo y distancia hasta el crucero.',icon:'M2 14l5-1 8-7q6-4 7-1L9 17H4zM4 22Q14 23 20 13',
fields:[['Altitud inicial (ft)',1000,-1500,65000],['Altitud de crucero (ft)',9000,-1500,65000],gs,['Régimen (ft/min)',800,1,15000]],
calc:([a,b,v,r])=>{
 if(b<=a)throw Error('Elige una altitud de crucero mayor que la inicial.');
 const t=(b-a)/r,d=t*v/60;
 return {'Tiempo hasta crucero':duration(t),'Distancia recorrida':num(d)+' NM','Ángulo':num(Math.atan((b-a)/(feet*d))/rad)+'°','Altura ganada':num(b-a)+' ft'}
},lesson:['Minutos = (altitud de crucero − altitud inicial) ÷ régimen de ascenso.','Distancia en NM = GS × minutos ÷ 60. El ángulo es el arcotangente de la altura ganada dividida por la distancia horizontal, ambas en pies.','El modelo mantiene constantes el régimen y la velocidad sobre el suelo.']},
{title:'Combustible',sub:'Consumo, alternativo y reservas.',icon:'M3 22V3h11v19M1 22h15M3 10h11m0 3q4 0 4 3v2a2 2 0 0 0 4 0V8l-4-4M19 6v4h3',
fields:[['Unidad',['kg','L','gal US']],['Consumo total por hora',60,.01,50000],dist,gs,['Contingencia (%)',5,0,100],['Al alternativo (min)',20,0,1000],['Reserva (min)',30,0,1000],['Rodaje y extras (unidad elegida)',5,0,50000]],
calc:([u,c,d,v,p,a,r,e])=>{
 let trip=c*d/v,con=trip*p/100,alt=c*a/60,res=c*r/60;
 const f=x=>num(x)+' '+u;
 return {'Total estimado':f(trip+con+alt+res+e),'Trayecto':f(trip),'Contingencia':f(con),'Alternativo':f(alt),'Reserva':f(res),'Rodaje y extras':f(e)}
},lesson:['Trayecto = consumo horario de todos los motores × distancia ÷ GS. Usa el consumo de tu simulador con la carga seleccionada.','Contingencia = trayecto × porcentaje ÷ 100. Para alternativo y reserva multiplica los minutos de cada tramo por el consumo horario y divide entre 60.','Suma todas las cantidades y el rodaje. Cambiar la unidad interpreta los números en la nueva unidad, sin convertirlos.','El consumo es uniforme. Los valores iniciales son ejemplos ficticios, sin mínimos reglamentarios ni perfiles de aeronave.']},
{title:'Tiempo de vuelo',sub:'Duración y hora de llegada.',icon:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 2h4m-2 0v3m0 9 3-5M19 7l2-2',
fields:[dist,gs,['Salida (UTC)','14:30']],
calc:([d,v,clock])=>{
 const [h,m]=clock.split(':').map(Number),t=60*d/v,seconds=Math.round(t*60)+h*3600+m*60,days=Math.floor(seconds/86400);
 return {'Duración':duration(t),'Llegada UTC':pad(Math.floor(seconds/3600)%24)+':'+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60)+(days?' (+'+days+' d)':''),'Horas decimales':num(t/60,4)+' h','Minutos':num(t)}
},lesson:['Horas = distancia en millas náuticas ÷ velocidad sobre el suelo en nudos.','Multiplica la fracción decimal por 60 para convertirla a minutos. Por ejemplo, 0,71 h equivalen a 42 min y 36 s.','Suma la duración a la salida en UTC. El cálculo no incluye esperas ni rodaje.']},
{title:'Conversor QNH',sub:'Convierte entre hPa e inHg.',icon:'M2 19a10 10 0 1 1 20 0H2zm10-5 5-5M5 11l1 1m6-6v2',
fields:[['Convertir desde',['hPa','inHg']],['Presión',1014,.01,2000]],
calc:([u,x])=>{
 let h=u==='hPa'?x:x*pressure;
 return {'Presión en hPa':num(h,3)+' hPa','Presión en inHg':num(h/pressure,3)+' inHg','A dos decimales':(h/pressure).toFixed(2).replace('.',',')+' inHg','Referencia estándar':'1013,25 hPa'}
},lesson:['El QNH es un ajuste de presión del altímetro. El conversor representa la misma presión en dos unidades.','inHg = hPa ÷ 33,86389. Para volver a hPa, multiplica por el mismo factor.','La presión estándar de 1013,25 hPa equivale aproximadamente a 29,92 inHg.']},
{title:'Viento cruzado',sub:'Componentes de viento en pista.',icon:'M3 22V3l18 3v6L3 15M8 4v10m5-9v8m4-7v6',
fields:[['Rumbo de pista (°)',270,0,360],['Viento desde (°)',300,0,360],['Intensidad (kt)',20,0,300]],
calc:([p,w,v])=>{
 const angle=(w-p)*rad,cross=v*Math.sin(angle),head=v*Math.cos(angle);
 return {'Viento cruzado':num(Math.abs(cross),1)+' kt'+(Math.abs(cross)<.05?'':cross>0?' desde la derecha':' desde la izquierda'),[head<-.05?'Viento de cola':'Viento de cara']:num(Math.abs(head),1)+' kt','Diferencia angular':num(Math.acos(Math.cos(angle))/rad,1)+'°'}
},lesson:['Introduce el rumbo en grados, por ejemplo 270° para el ejercicio de la pista 27. Usa la dirección desde la que viene el viento y la misma referencia de norte para ambos datos.','Diferencia = dirección del viento − rumbo de pista. Componente lateral = intensidad × seno de la diferencia. Un resultado positivo indica viento desde la derecha.','Componente longitudinal = intensidad × coseno de la diferencia. Un resultado negativo indica viento de cola.']}
];
expandTools();
function exercise(i){
 const n=2+Math.floor(Math.random()*8);
 if(tools[i].exercise)return tools[i].exercise(n);
 return [
 ['Desciendes '+n*1000+' ft en 10 minutos. ¿Cuántos ft/min pierdes en valor absoluto?',n*100,'Divide la altura perdida entre 10.'],
 ['Subes '+n*1000+' ft a 500 ft/min. ¿Cuántos minutos tardas?',n*2,'Divide la altura entre 500.'],
 ['El consumo es de '+n*10+' L/h durante 90 minutos. ¿Cuántos litros consumes?',n*15,'Multiplica el consumo por 1,5 horas.'],
 ['Vuelas '+n*20+' NM a 120 kt. ¿Cuántos minutos tardas?',n*10,'A 120 kt recorres 2 NM por minuto.'],
 ['Convierte '+(1000+n*2)+' hPa a inHg con dos decimales.',Number(((1000+n*2)/pressure).toFixed(2)),'Divide la presión entre 33,86389.'],
 ['Pista 270°, viento desde 300° a '+n*4+' kt. ¿Cuántos nudos de viento cruzado hay?',n*2,'El seno de 30° es 0,5. Multiplica la intensidad por 0,5.']
 ][i]
}
const tabs=[...document.querySelectorAll('.tabs button')],scores=tools.map(()=>[0,0]);
$('toggle').onclick=()=>$('toggle').setAttribute('aria-expanded',$('links').classList.toggle('open'));
const groups=['Todas',...new Set(tools.map(t=>t.group)),'Favoritas'];
let current='Todas',favorites=[];
try{const saved=JSON.parse(localStorage.getItem('sky-tools'));if(Array.isArray(saved))favorites=saved}catch{}
const clean=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const aliases=['tod top of descent bajar','toc subir','fuel consumo','duración ete eta','presión barométrica','crosswind','tres grados 3 grados senda','nm km mi','meteo','generador de rutas aleatorias','precio gastos','combustible','nudos','tiempo','ángulo','opuesto','fuel masa','ruta distancia'];
function catalog(){
 const query=clean($('findTool').value).trim().split(/\s+/);
 $('groups').innerHTML=groups.map((g,j)=>'<button aria-pressed="'+(g===current)+'" data-group="'+j+'">'+g+'</button>').join('');
 const cards=tools.map((t,i)=>{
  const favorite=favorites.includes(i);
  if(current!=='Todas'&&(current==='Favoritas'?!favorite:t.group!==current))return '';
  const text=clean([t.title,t.sub,t.group,aliases[i]].join(' '));
  if(!query.every(s=>text.includes(s)))return '';
  const art=i<6?'<span class="art" style="--pos:'+20*i+'%"></span>':illustrate(i);
  return `<article class="toolBox"><button class="card" data-open="${i}"><span class="heading"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${t.icon}"/></svg><span><strong>${t.title}</strong>${t.sub}</span></span>${art}<span class="open">Abrir herramienta →</span></button><button class="star" data-star="${i}" aria-label="Favorita · ${t.title}" aria-pressed="${favorite}">${favorite?'★':'☆'}</button></article>`
 }).filter(Boolean);
 $('total').textContent=cards.length+' de '+tools.length;
 $('catalog').innerHTML=cards.join('')||'<p class="empty">'+(current==='Favoritas'&&!favorites.length?'Pulsa ☆ en una tarjeta para guardar tus favoritas en este navegador.':'Sin coincidencias. Prueba otra búsqueda o categoría.')+'</p>';
}
function illustrate(i){
 const [txt,sub,shape]=[
 ['3°','SENDA','M8 28L182 86H8ZM140 86q0-12 5-12'],
 ['1 NM','1,852 km','M10 55H185M10 40V70M185 40V70M55 48v14M100 48v14M145 48v14'],
 ['Q1014','27012KT','M32 65a19 19 0 1 1 1-38A34 34 0 0 1 97 36a20 20 0 1 1 4 38H32M34 83l-5 10M65 83l-5 10M95 83l-5 10'],
 ['DCT','VUELO LIBRE','M15 88Q77 -15 179 40M10 80v14h14M170 30h14v14'],
 ['€ / h','COSTE','M20 85h170M36 76V51h20v25M80 76V32h20v44M124 76V17h20v59'],
 ['NM','ALCANCE','M26 88a68 68 0 1 1 136 0M94 88l41-52M47 64l-12-5M94 34v-9'],
 ['KT','km/h  ·  mph','M20 33h78M51 53h127l-26-20M178 53l-26 20M14 73h94'],
 ['0,71 h','42 min 36 s','M100 15a40 40 0 1 1-1 0M100 27v29l23 13'],
 ['FT/MIN','PERFIL','M20 20V87H184M21 21l160 65M163 68l18 18-21 1'],
 ['HDG','000° – 359°','M100 15a40 40 0 1 1-1 0M75 80l15-36 35-14-14 35z'],
 ['KG / L','DENSIDAD','M55 20h70v68H55zM55 39h70M125 49q23-7 23 22a9 9 0 0 0 18 0V36l-11-12'],
 ['ICAO','DISTANCIA','M16 77Q97 -33 184 77M18 77h164M15 67v20M185 67v20']
 ][i-6];
 return `<svg class="graphic" aria-hidden="true" viewBox="0 0 360 110"><path d="${shape}"/><text x="270" y="52">${txt}</text><text x="270" y="77" class="caption">${sub}</text></svg>`
}
$('groups').onclick=e=>{if(e.target.dataset.group===undefined)return;current=groups[e.target.dataset.group];catalog();$('groups').querySelector('[aria-pressed=true]').focus({preventScroll:true})};
$('findTool').oninput=catalog;
$('catalog').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.open!==undefined){openTool(+b.dataset.open);return}
 const i=+b.dataset.star;
 favorites=favorites.includes(i)?favorites.filter(n=>n!==i):[...favorites,i];
 try{localStorage.setItem('sky-tools',JSON.stringify(favorites))}catch{}
 catalog();$('catalog').querySelector('[data-star="'+i+'"]')?.focus({preventScroll:true})
};
catalog();
$('close').onclick=()=>$('tool').close();
function tab(i){
 tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);$(['calc','learn','practice'][j]).hidden=j!==i})
}
tabs.forEach((b,i)=>b.onclick=()=>tab(i));
function graph(i,v){
 let path='';
 if(i<2){
 const drop=i===0,angle=drop?v[3]:Math.atan(v[3]*60/(v[2]*feet))/rad;
 const h=Math.min(86,Math.tan(angle*rad)*780),a=drop?96-h:96,b=drop?96:96-h;
 path='<path stroke="#53758e" stroke-dasharray="4 5" d="M10 96H310"/><path d="M10 '+a+'L310 '+b+'"/><circle cx="10" cy="'+a+'" r="4"/><circle cx="310" cy="'+b+'" r="4"/>'
 }else if(i===5){
 path='<rect x="148" y="5" width="24" height="100" stroke="#69869e"/><path stroke-dasharray="6" d="M160 10V100"/>'+(v[2]?'<path transform="rotate('+(v[1]-v[0])+' 160 55)" d="M160 9V55m-6-8 6 8 6-8"/>':'')
 }else return '';
 return '<svg viewBox="0 0 320 112" style="color:#ffcb78" role="img" aria-label="'+(i===5?'Viento respecto al eje de pista':'Perfil ilustrativo sin escala')+'">'+path+'</svg>'
}
const sample='METAR LEBL 121250Z 27012G20KT 9999 SCT025 BKN045 18/12 Q1014 NOSIG';
let previous='';
function calculate(i){
 try{
 const v=i===8?[$('reportText').value]:[...$('fields').querySelectorAll('input,select')].map((e,j)=>{
 if(!e.value.trim()||!e.checkValidity())throw Error('Completa todos los campos.');
 if(e.type!=='text')return e.value;
 const [name,,min,max]=tools[i].fields[j],x=Number(e.value.trim().replace(',','.'));
 if(!Number.isFinite(x)||x<min||x>max)throw Error(name+' debe estar entre '+num(min,5)+' y '+num(max)+'.');
 return x
 });
 const result=tools[i].calc(v,previous);
 if(i===9)previous=result.Salida+result.Destino;
 const box=$('results');box.replaceChildren();
 for(const [key,value] of Object.entries(result)){
  const cell=document.createElement('div'),label=document.createElement('span'),out=document.createElement('output');
  label.textContent=key;out.textContent=value;cell.append(label,out);box.append(cell)
 }
 box.insertAdjacentHTML('beforeend',graph(i,v));
 if(i!==8&&i!==9){
 const detail=tools[i].fields.map(([name],j)=>name+' · '+v[j]).concat(Object.entries(result).map(x=>x.join(' · '))).join('\n');
 window.addPilotSave?.(box,'calculation',tools[i].title,null,detail);
 }
 }catch(e){$('results').textContent=e.message}
}
function fields(i){
 const f=$('fields');
 f.oninput=null;
 if(i===8){
 f.innerHTML='<label class="wide">Informe METAR de ejemplo · reemplázalo por el tuyo<textarea id="reportText" rows="3" maxlength="700" spellcheck="false">'+sample+'</textarea></label><p class="wide">Lectura parcial de un informe pegado. Sin consulta en vivo. Revisa los grupos sin interpretar.</p>';
 f.oninput=()=>calculate(i);calculate(i);return
 }
 f.innerHTML=tools[i].fields.map(([name,d])=>'<label>'+name+(Array.isArray(d)?'<select>'+d.map(x=>'<option>'+x+'</option>').join('')+'</select>':'<input required '+(typeof d==='number'?'type="text" inputmode="decimal"':'type="time"')+' value="'+d+'">')+'</label>').join('');
 if(i===9){
 f.insertAdjacentHTML('beforeend','<button class="btn gold wide" id="randomize">Generar otra ruta</button><p class="wide">Trayecto directo entre aeropuertos del simulador, sin aerovías ni procedimientos.</p>');
 $('randomize').onclick=()=>calculate(9);
 }
 f.oninput=()=>calculate(i);
 if(i===4)f.querySelector('select').onchange=e=>{
 const input=f.querySelector('input'),value=Number(input.value.replace(',','.'));
 if(value>0&&value<=2000)input.value=+(value*(e.target.value==='hPa'?pressure:1/pressure)).toFixed(6);
 calculate(i)
 };
 calculate(i)
}
function practice(i){
 const [q,a,why]=exercise(i),score=scores[i];
 $('practice').innerHTML='<p id="score"></p><form><label>'+q+'<input required inputmode="decimal"></label><button class="btn gold">Comprobar</button></form><div role="status" id="feedback"></div>';
 const show=()=>$('score').textContent='Aciertos en esta sesión · '+score.join(' / ');show();
 $('practice').querySelector('form').onsubmit=e=>{
 e.preventDefault();const input=e.target.querySelector('input'),v=input.value.trim().replace(',','.');
 if(!v||!Number.isFinite(Number(v))){$('feedback').textContent='Introduce un número.';return}
 const ok=Math.abs(Number(v)-a)<.00001;
 score[1]++;if(ok)score[0]++;show();input.disabled=true;e.target.querySelector('button').remove();
 $('feedback').innerHTML='<b>'+(ok?'¡Correcto!':'La respuesta es '+num(a)+'.')+'</b> '+why+'<br><button class="btn" onclick="practice('+i+')">Otro ejercicio</button>';
 window.addPilotSave?.($('feedback'),'practice','Práctica · '+tools[i].title,ok?100:0,q+' · Respuesta correcta: '+a);
 }
}
function openTool(i){
 const t=tools[i];$('name').textContent=t.title;
 $('learn').innerHTML=t.lesson.map(x=>'<p>'+x+'</p>').join('');
 $('reset').onclick=()=>fields(i);
 fields(i);practice(i);tab(0);$('tool').showModal();$('tool').scrollTop=0
}

const slugs=['tod','ascenso','combustible','duracion','qnh','viento','3-grados','millas','metar','rutas','coste','autonomia','velocidad','horas','perfil','rumbos','unidades','aeropuertos'];
function fromHash(){
 const key=location.hash.slice(1),id=/^\d+$/.test(key)?Number(key):slugs.indexOf(key);
 if(tools[id])openTool(id)
}
window.addEventListener('hashchange',fromHash);fromHash();
