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
function exercise(i){
 const n=2+Math.floor(Math.random()*8);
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
$('catalog').innerHTML=tools.map((t,i)=>`<button class="card" onclick="openTool(${i})"><span class="heading"><svg viewBox="0 0 24 24"><path d="${t.icon}"/></svg><span><strong>${t.title}</strong>${t.sub}</span></span><span class="art" style="--pos:${20*i}%"></span><span class="open">Abrir herramienta</span></button>`).join('');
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
function calculate(i){
 try{
 const v=[...$('fields').querySelectorAll('input,select')].map((e,j)=>{
 if(!e.value.trim()||!e.checkValidity())throw Error('Completa todos los campos.');
 if(e.type!=='text')return e.value;
 const [,d,min,max]=tools[i].fields[j],x=Number(e.value.trim().replace(',','.'));
 if(!Number.isFinite(x)||x<min||x>max)throw Error(tools[i].fields[j][0]+' debe estar entre '+num(min)+' y '+num(max)+'.');
 return x
 });
 const result=tools[i].calc(v);
 $('results').innerHTML=Object.entries(result).map(([k,x])=>'<div><span>'+k+'</span><output>'+x+'</output></div>').join('')+graph(i,v);
 const detail=tools[i].fields.map(([name],j)=>name+' · '+v[j]).concat(Object.entries(result).map(x=>x.join(' · '))).join('\n');
 window.addPilotSave?.($('results'),'calculation',tools[i].title,null,detail);
 }catch(e){$('results').textContent=e.message}
}
function fields(i){
 $('fields').innerHTML=tools[i].fields.map(([name,d])=>'<label>'+name+(Array.isArray(d)?'<select>'+d.map(x=>'<option>'+x+'</option>').join('')+'</select>':'<input required '+(typeof d==='number'?'type="text" inputmode="decimal"':'type="time"')+' value="'+d+'">')+'</label>').join('');
 $('fields').oninput=()=>calculate(i);
 if(i===4)$('fields').querySelector('select').onchange=e=>{
 const input=$('fields').querySelector('input'),value=Number(input.value.replace(',','.'));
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

if(/^#[0-5]$/.test(location.hash))openTool(Number(location.hash.slice(1)));
