const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const course=require('../public_html/academy.json');
const nodes={};
const element=id=>nodes[id]??={value:'',focus(){},scrollIntoView(){},querySelectorAll(){return []}};
const sandbox={document:{getElementById:element},window:{pilotAPI:{user:()=>null},addEventListener(){},scrollTo(){}},location:{hash:''},localStorage:{setItem(){}},assert,course,console};
const source=fs.readFileSync(__dirname+'/../public_html/academy.js','utf8');
vm.runInNewContext(source.slice(0,source.lastIndexOf('run(load)'))+`
levels=course.levels;lessons=course.lessons;ids=Object.keys(lessons);local=data={done:[],passed:[],attempts:[]};
assert.equal(ids.length,39);
assert.equal(levels.length,6);
intro();topicPage();
for(const id of ids){
 const item=lessons[id];lesson(id);
 assert(item.refs.length&&item.refs.every(r=>r[1].startsWith('https://')));
 assert.equal(new Set(item.terms.map(t=>t[0])).size,5);
 assert.equal(questions('lesson:'+id).length,5);
}
for(let n=1;n<=6;n++){
 level(n);assert.equal(groups(n).length,2);
 for(const g of groups(n)){
 const key=entries(n).find(k=>lessons[k].group===g);
 assert.equal(questions('module:'+key).length,15)
 }
 assert.equal(questions('level:'+n).length,25)
}
for(let i=0;i<50;i++)assert.equal(new Set(questions('final').map(x=>x.join('/'))).size,50);
connected=true;examine('final');assert(root.innerHTML.includes('Iniciar sesión'));
connected=false;examine('final');
progress();assert(!root.innerHTML.includes('Imprimir o guardar'));
data.done=ids;data.passed=['final',...levels.map((_,i)=>'level:'+(i+1))];progress();
assert(root.innerHTML.includes('Imprimir o guardar'));
console.log('OK: 39 lessons, 12 modules, 6 levels, 50-question final and certificate gate');
`,sandbox);
