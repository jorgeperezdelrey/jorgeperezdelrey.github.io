'use strict';
const en=document.documentElement.lang==='en';
const tr=(es,english)=>en?english:es;
const byId=id=>document.getElementById(id);
const cases=JSON.parse(byId('data').textContent);
const solved=new Set();
let current=0;
function element(type,text,cls=''){
  const node=document.createElement(type);
  node.textContent=text;
  node.className=cls;
  return node;
}
function drawList(){
  const list=byId('tickets'), bar=byId('bar');
  list.replaceChildren(); bar.replaceChildren();
  byId('count').textContent=solved.size+tr(' de ',' of ')+cases.length+tr(' resueltas',' resolved');
  cases.forEach((item,i)=>{
    const done=solved.has(i), id='INC-0'+(i+1);
    const button=element('button','','ticket'+(done?' solved':''));
    button.setAttribute('aria-current',String(i===current));
    button.setAttribute('aria-label',id+' '+item.title+(done?tr(', resuelta',', resolved'):''));
    const line=element('span','','line');
    line.append(element('span',id,'num'),element('span',done?tr('✓ Resuelta','✓ Resolved'):item.area,done?'ok':''));
    button.append(line,element('strong',item.title));
    button.onclick=()=>load(i,true);
    list.append(button);bar.append(element('span','',done?'done':''));
  });
}
function load(index,focus){
  current=index;
  drawList();
  const item=cases[index];
  byId('category').textContent='INC-0'+(index+1)+' / '+item.area;
  byId('subject').textContent=item.title;
  byId('host').textContent=item.host;
  byId('desc').textContent=item.detail;
  byId('trace').replaceChildren(...item.trace.map((s,i)=>element('span',(i?'\n':'')+s,s.includes('>')?'cmd':'')));
  byId('feedback').replaceChildren();
  byId('choices').replaceChildren();
  item.choices.forEach((text,i)=>{
    const button=element('button','','answer');
    button.append(element('b','ABC'[i]),element('span',text));
    button.onclick=()=>answer(i,true);
    byId('choices').append(button);
  });
  if(solved.has(index)) answer(item.right,false);
  if(focus) byId('subject').focus();
}
function answer(index,focus){
  const item=cases[current],ok=index===item.right,feedback=byId('feedback');
  const buttons=Array.from(byId('choices').children);
  buttons[index].classList.add(ok?'hit':'miss');
  buttons[index].disabled=true;
  feedback.className=ok?'':'warn';
  feedback.replaceChildren();
  if(!ok){
    feedback.append(element('strong',tr('Revisa las evidencias y prueba otra opción.','Review the evidence and try another option.')),element('p',item.why));
    if(focus) buttons.find(b=>!b.disabled).focus();
    return;
  }
  solved.add(current);drawList();
  buttons.forEach(b=>b.disabled=true);
  const next=cases.findIndex((_,i)=>!solved.has(i));
  feedback.append(element('strong',next<0?tr('Práctica completada. Has resuelto los cinco casos.','All five tickets resolved.'):tr('Diagnóstico correcto.','Correct diagnosis.')),element('p',item.why),element('p',tr('Verificación · ','Verification · ')+item.verify));
  if(next>=0){
    const button=element('button',tr('Siguiente incidencia →','Next ticket →'),'next');
    button.onclick=()=>load(next,true);
    feedback.append(button);
  }
  if(focus) feedback.focus();
}
byId('reset').onclick=()=>{solved.clear();load(0,true)};
load(0,false);
