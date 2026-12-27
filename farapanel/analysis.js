const $ = selector => document.querySelector(selector);
const sections = [...document.querySelectorAll('nav a:not(.up)')];
function highlight(){
  const current = sections.filter(a => $(a.hash).getBoundingClientRect().top <= 110).pop();
  for (const link of sections) {
    link.classList.toggle('active', link === current);
    if(link === current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();
function selectButton(button) {
  for (const option of button.parentElement.querySelectorAll('button')) {
    option.setAttribute('aria-pressed',String(option === button));
  }
}
for (const button of document.querySelectorAll('[data-map]')) {
  button.addEventListener('click',()=>{
    selectButton(button);
    for(const id of ['autonomy','exposure']){
      $('#'+id).hidden = $('#'+id+'-text').hidden = button.dataset.map!==id;
    }
  });
}
const loadInfo = {
  total:['Annual heating and cooling loads (kWh)', $('#finding').textContent, $('#finding-body').textContent],
  cool:['Annual cooling load (kWh)', '12.7% less cooling with shade', 'The unshaded atrium had the highest cooling load. Shading the atrium reduced annual cooling demand by 23,817 kWh, from 186,933 to 163,116 kWh.'],
  heat:['Annual heating load (kWh)', 'More heat needed in winter', 'Shading also reduced useful winter solar gains. Annual heating demand rose from 76,772 to 86,956 kWh, an increase of 13.3%.']
};
const number = n=>Math.round(n).toLocaleString('en-US');
const rows=[...document.querySelectorAll('[data-total]')];
for(const button of document.querySelectorAll('[data-load]')){
  button.addEventListener('click',()=>{
    selectButton(button);
    const key=button.dataset.load;
    const max=Math.max(...rows.map(row=>Number(row.dataset[key])));
    const [label,heading,explanation]=loadInfo[key];
    $('#load-unit').textContent=label;
    $('#finding').textContent=heading;
    $('#finding-body').textContent=explanation;
    for(const row of rows){
      const value=Number(row.dataset[key]);
      row.querySelector('b').textContent=number(value);
      row.querySelector('i').style.width=(100*value/max)+'%';
    }
  });
}
const months=[...document.querySelectorAll('#months button')];
months.forEach((button,index)=>{
  function inspect(){
    selectButton(button);
    const base=Number(button.dataset.base), improved=Number(button.dataset.upgrade);
    $('#month').textContent=button.dataset.name;
    $('#original').textContent=number(base)+' kWh';
    $('#improved').textContent=number(improved)+' kWh';
    $('#delta').textContent=(Math.abs(improved-base)*100/base).toFixed(1)+'% '+(improved>base?'higher':'lower');
  }
  button.addEventListener('click',inspect);
  button.addEventListener('focus',inspect);
  button.addEventListener('pointerenter',event=>{ if(event.pointerType==='mouse')inspect() });
  button.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    months[(index+(event.key==='ArrowRight'?1:-1)+months.length)%months.length].focus();
  });
});

const modal = $('dialog');
const viewport = $('.viewer');
const canvas = $('.canvas');
const zoomIn = $('[data-in]');
const zoomOut = $('[data-out]');
const fit = $('[data-fit]');
let scale = 1;
let active = null;
function zoomTo(value) {
  const x = (viewport.scrollLeft + viewport.clientWidth/2)/canvas.offsetWidth;
  const y = (viewport.scrollTop + viewport.clientHeight/2)/canvas.offsetHeight;
  scale = Math.max(1,Math.min(4,value));
  canvas.style.width = scale*100+'%';
  canvas.style.height = scale*100+'%';
  viewport.scrollLeft = x*canvas.offsetWidth - viewport.clientWidth/2;
  viewport.scrollTop = y*canvas.offsetHeight - viewport.clientHeight/2;
  zoomIn.disabled = scale>=4;
  zoomOut.disabled = scale<=1;
  fit.textContent = Math.round(scale*100)+'%';
  viewport.classList.toggle('magnified',scale>1);
}
function display(trigger,visual,title){
  active=trigger;
  const copy = visual.cloneNode(true);
  copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
  copy.querySelectorAll('svg defs').forEach(node=>node.remove());
  if(copy.matches('img'))copy.loading='eager';
  else copy.querySelectorAll('img').forEach(img=>img.loading='eager');
  canvas.replaceChildren(copy);
  $('dialog figcaption').textContent = title;
  modal.showModal();
  zoomTo(1);
}
for(const image of document.querySelectorAll('main figure img')){

  const trigger = document.createElement('button');
  trigger.className = 'zoom';
  trigger.setAttribute('aria-label','Enlarge '+image.alt);
  trigger.setAttribute('aria-haspopup','dialog');
  image.replaceWith(trigger);
  trigger.append(image);
  trigger.addEventListener('click',()=>display(trigger,image,image.closest('figure')?.querySelector('figcaption')?.textContent || image.alt));
}
zoomIn.addEventListener('click',()=>zoomTo(scale*1.5));
zoomOut.addEventListener('click',()=>zoomTo(scale/1.5));
fit.addEventListener('click',()=>zoomTo(1));
modal.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(['+','=','-','0'].includes(e.key)){
    e.preventDefault();
    zoomTo(e.key==='0'?1:e.key==='-'?scale/1.5:scale*1.5);
  }
});
let grab;
viewport.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||scale===1||e.button!==0)return;
  e.preventDefault();
  viewport.setPointerCapture(e.pointerId);
  grab=[viewport.scrollLeft+e.clientX,viewport.scrollTop+e.clientY];
});
viewport.addEventListener('pointermove',e=>{
  if(!grab)return;
  viewport.scrollLeft = grab[0] - e.clientX;
  viewport.scrollTop = grab[1] - e.clientY;
});
viewport.addEventListener('lostpointercapture',()=>grab=null);
$('.close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('close',()=>{canvas.replaceChildren();active?.focus({preventScroll:true})});
