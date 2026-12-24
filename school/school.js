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
  upper: ['Upper rooms and planted terraces overlook the courts. The roof steps down towards the garden, making space for outdoor study above the classrooms.','First floor · Schematic redrawn from the competition plan'],
  routes: ['Four groups use different approaches to the school. Select a group to trace its route.','Circulation · Schematic routes over the original ground floor plan']
};
group('#drawing', id => {
  $('#drawing-note').textContent = notes[id][0];
  $('#plan-caption').textContent = notes[id][1];
  $('#plan-image').src = id==='upper' ? 'upper.svg' : 'ground.jpeg';
  $('#plan-image').alt = notes[id][1];
  $('#route-controls').hidden = id !== 'routes';
  $('#paths').toggleAttribute('hidden',id !== 'routes');
});
const routes = ['Pupils enter from the southwest and cross the shared court to reach the teaching wings and play areas.','Teachers approach from the eastern parking area and continue to the offices and teaching wings.','Parents approach from the west and north to reach the school offices.','Visitors approach the cultural and sports facilities along the northern edge of the campus.'];
function route(id,i){
  $('#route-description').textContent = routes[i];
  [...$('#paths').children].forEach((el,j)=>el.style.display = i===j?'':'none');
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
for(const image of document.querySelectorAll('main figure:not(.plans figure) img')){
  if (image.closest('.plan')) continue;
  const trigger = document.createElement('button');
  trigger.className = 'zoom';
  trigger.setAttribute('aria-label','Enlarge '+(image.id==='heat'?'selected daylight map':image.alt));
  trigger.setAttribute('aria-haspopup','dialog');
  image.replaceWith(trigger);
  trigger.append(image);
  trigger.addEventListener('click',()=>{
    $('dialog img').src = image.src;
    $('dialog img').alt = image.alt;
    $('dialog figcaption').textContent = image.closest('figure').querySelector('figcaption')?.textContent || image.alt;
    modal.showModal();
  });
}
$('.close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal) modal.close()});
