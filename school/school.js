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
function group(selector,action){
  const buttons = [...$(selector).querySelectorAll('button')];
  buttons.forEach((button,i) => button.addEventListener('click', () => {
    buttons.forEach(el=>el.setAttribute('aria-pressed',el===button));
    action(button.dataset.id,i);
  }));
}
const notes = {
  ground: [$('#drawing-note').textContent,$('#plan-caption').textContent],
  upper: ['Upper rooms and planted terraces overlook the courts. The roof steps down towards the garden, making space for outdoor study above the classrooms.','First floor · Redrawn from the competition plan'],
  routes: ['Four groups use different approaches to the school. Select a group to trace its route.','Circulation · Schematic routes over the original ground floor plan']
};
group('#drawing', id => {
  $('#drawing-note').textContent = notes[id][0];
  $('#plan-caption').textContent = notes[id][1];
  $('#plan-image').src = id==='upper' ? 'first-floor.svg' : 'ground.jpeg';
  $('#plan-image').alt = notes[id][1];
  $('#route-controls').hidden = id !== 'routes';
  $('#paths').toggleAttribute('hidden',id !== 'routes');
  if(id==='routes')showRouteCaption();
});
const routes = [
  ['Pupils','Yellow dashes trace the routes from the teaching wings to the courts, play spaces and rain garden.'],
  ['Teachers','Red dots connect the eastern parking area to the staff offices, courts and classroom wings.'],
  ['Parents','Green dots follow the western approach to the school offices and the central courtyard.'],
  ['Visitors','Blue dots trace public access to the auditorium and sports facilities along the northern edge.']
];
function showRouteCaption(){
  const item=document.querySelector('#route-controls [aria-pressed=true]');
  $('#plan-caption').textContent = item.textContent + ' · Circulation redrawn from the competition plan';
  $('#plan-image').alt = item.textContent+' circulation on the ground floor';
}
function route(id,i){
  if (!$('#route-controls').hidden) showRouteCaption();
  $('#route-description').textContent = routes[i][1];
  [...document.querySelectorAll('#paths g[data-route]')].forEach((el,j)=>el.style.display = i===j?'':'none');
}
group('#route-controls',route);
route(null,0);
const measures = {
  sda: [$('#heat').alt,$('#reading').textContent],
  ase: ['Areas of high annual sunlight exposure marked in yellow.','Yellow marks areas receiving over 1,000 lux of direct sunlight for more than 250 hours a year (ASE). Exposure was high in the atrium and within the study limits in classrooms.'],
  views: ['Quality views map with qualifying positions in blue.','Blue marks areas that met the study’s criteria for a view outdoors. The classroom wings look onto the courts and planting.'],
  glare: ['Glare analysis with sight lines and coloured assessment points.','The spatial disturbing glare study (sDG) identifies where bright light in a pupil’s field of view could cause discomfort.'],
  lux: ['False-colour map of illuminance across the teaching wings.','The project reported an average of 2,500 lux. The map shows how light levels change with distance from the windows.']
};
group('.measures',id=>{
  $('#heat').src = id+'.jpeg';
  $('#heat').alt = measures[id][0];
  $('#reading').textContent = measures[id][1];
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
const planButton=$('.expand-plan');
planButton.addEventListener('click',()=>display(planButton,$('.plan'),$('#plan-caption').textContent));
for(const image of document.querySelectorAll('main figure img, .process img')){
  if (image.closest('.plan')) continue;
  const trigger = document.createElement('button');
  trigger.className = 'zoom';
  trigger.setAttribute('aria-label','Enlarge '+(image.id==='heat'?'selected daylight map':image.alt));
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
