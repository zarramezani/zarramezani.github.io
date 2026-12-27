const $ = selector => document.querySelector(selector);
const choices = document.querySelectorAll('[data-choice]');
function selectGroup(value) {
  for (const button of choices) {
    const active = button.dataset.choice === value;
    button.setAttribute('aria-pressed', String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
  }
  for(const item of document.querySelectorAll('.plan span')) {
    item.classList.toggle('highlight', item.dataset.desk === value || (!item.dataset.desk && value === 'c'));
  }
}
for(const option of choices) option.addEventListener('click', () => selectGroup(option.dataset.choice));
selectGroup('a');
$('.choices').hidden = false;

// Only the angular positions come from the study. This drawing shows movement,
// without deriving or interpolating any daylight, thermal or glare values.
const angles = [13,30,45,60,70,90,115,135,155,170];
const slider = $('#angle');
const model = $('#folds');
const svgNS = 'http://www.w3.org/2000/svg';
function svgElement(tag, attributes) {
  const part = document.createElementNS(svgNS, tag);
  for (const [k,v] of Object.entries(attributes)) part.setAttribute(k,v);
  return part;
}
const edges = [];
const count = 24, strips = 6, pitch = 600 / count;
const cell = svgElement('g',{id:'unit'});
// Each column is a faceted ribbon with a zigzag spine.
for(let j=0; j<strips; j++){
  const y=j*40;
  const panel = [];
  for(let f=0; f<4; f++){
    const face = svgElement('polygon',{'stroke-linejoin':'round','stroke-width':'.45'});
    panel.push(face);
    cell.append(face);
  }
  edges.push({y, panel});
}
model.querySelector('defs').append(cell);
for(let i=0; i<count; i++){
  const pos=3.5+(i+.5)*pitch;
  $('#shade').append(svgElement('use',{href:'#unit',transform:'translate('+(pos+4)+' 2)'}));
  $('#panels').append(svgElement('use',{href:'#unit',transform:'translate('+(pos-6)+' 3)'}));
}
function draw(){
  const index = Number(slider.value);
  const a=angles[index];
  const rad=a*Math.PI/180;
  const width = 2.2+9.9*Math.abs(Math.cos(rad));
  const depth = 1.65+7.5*Math.sin(rad);
  const tilt = Math.cos(rad);
  const ridge = width*tilt*.35;
  const shades=[.96+.03*tilt, .83-.14*tilt, .69-.16*tilt, .83+.11*tilt];
  const colour=k=>'rgb('+[246,239,225].map(v=>Math.round(v*k)).join(',')+')';
  for(const {y,panel} of edges){
    const t=[ridge,y], b=[ridge,y+40], l=[-width,y+21], r=[width,y+19];
    const c=[-depth*.56,y+20+depth*.26];
    const faces=[[l,t,c], [t,r,c], [r,b,c], [b,l,c]];
    faces.forEach((face,i)=>{
      const points=face.map(p=>p.join(',')).join(' ');
      panel[i].setAttribute('points',points);
      panel[i].setAttribute('fill',colour(shades[i]));
      panel[i].setAttribute('stroke',colour(shades[i]*.92));
    });
  }
  $('#shade').setAttribute('opacity','.28');
  $('#shade').setAttribute('filter','brightness(.2)');
  $('#reading').textContent=a+'°';
  slider.setAttribute('aria-valuetext', a+' degrees');
  slider.style.setProperty('--pos',100*index/9+'%');
  model.setAttribute('aria-label','Schematic view of the folded shading screen at '+a+' degrees');
  $('.reset').disabled=a===45;
}
slider.addEventListener('input',draw);
$('.reset').addEventListener('click',()=>{slider.value='2';draw();slider.focus({preventScroll:true});});
draw();
model.removeAttribute('hidden');
$('.fallback').hidden=true;
$('.adjustment').hidden=false;
$('#angle-help').textContent='Move the slider to see the ten positions. This schematic shows geometry only.';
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
for(const image of document.querySelectorAll('figure[data-zoom] img')){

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
