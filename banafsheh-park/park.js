const $ = selector => document.querySelector(selector);
const measures = document.querySelectorAll('[data-measure]');
const views = document.querySelectorAll('[data-view]');
let measure = 'sun';
let view = 'model';
function render() {
  for (const button of measures) button.setAttribute('aria-pressed',String(measure===button.dataset.measure));
  for (const button of views) button.setAttribute('aria-pressed',String(view===button.dataset.view));
  for (const map of document.querySelectorAll('.maps figure')) map.hidden=map.id!==measure+'-'+view;
  for (const note of document.querySelectorAll('.readings > div')) note.hidden=note.id!==measure+'-reading';
}
for (const button of measures) button.addEventListener('click',()=>{ measure=button.dataset.measure; render(); });
for (const button of views) button.addEventListener('click',()=>{ view=button.dataset.view; render(); });
render();
$('.metrics').hidden=false;
$('.views').hidden=false;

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
  copy.className = '';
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
for(const image of document.querySelectorAll('.maps figure img')){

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
