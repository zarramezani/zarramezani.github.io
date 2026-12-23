// Orthographic drawing of the thesis workflow. The two visible façade pairs
// summarize the predicted classes in the manuscript’s in-range test example.
// These are redrawings, not a simulator or per-sensor data.
(() => {
  const panel = document.querySelector('.model');
  const svg = panel.querySelector('svg.block-scene');
  const controls = panel.querySelectorAll('[data-stage]');
  const play = panel.querySelector('.play');
  const metric = panel.querySelector('#metric');
  const legend = panel.querySelector('.key');
  const note = panel.querySelector('#metric-note');
  const desc = panel.querySelector('#scene-desc');
  const status = panel.querySelector('.phase');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const palette = { red:'#ff6951', orange:'#ff9d38', yellow:'#ffdf4a', green:'#3cdbad' };
  const metrics = [
    {
      text:'The share of skylight reaching the façade under a standard overcast sky.',
      key:[['red','<5%'],['orange','5–15%'],['yellow','15–27%'],['green','≥27%']],
      alt:'Most visible parts of both buildings have high sky access. Some areas at the base receive less.',
      faces:['green','green','green','green']
    },
    {
      text:'Vertical illuminance at a façade point as a percentage of outdoor reference illuminance under an overcast sky.',
      key:[['red','<8%'],['yellow','8–12%'],['green','≥12%']],
      alt:'Both buildings fall predominantly in the highest daylight factor class.',
      faces:['green','green','green','green']
    },
    {
      text:'The percentage of daylight hours each year when a point on the façade receives direct sun.',
      key:[['red','<25%'],['orange','25–50%'],['yellow','50–75%'],['green','≥75%']],
      alt:'The faces on the left receive direct sun for a larger share of the year than those on the right.',
      faces:['orange','red','orange','red']
    },
    {
      text:'The duration of direct sunlight on each façade on 21 March.',
      key:[['red','<1.5 h'],['orange','1.5–3 h'],['yellow','3–4 h'],['green','≥4 h']],
      alt:'On 21 March the two left faces receive more hours of direct sunlight.',
      faces:['green','red','green','red']
    },
    {
      text:'The highest solar power reaching each square metre of the façade at any instant.',
      key:[['green','≤250 W/m²'],['red','>250 W/m²']],
      alt:'The two left faces exceed the peak irradiance threshold. The right faces stay below it.',
      faces:['red','green','red','green']
    },
    {
      text:'The share of green space targets visible from a sensor along unobstructed sightlines.',
      key:[['red','<25%'],['orange','25–50%'],['yellow','50–75%'],['green','≥75%']],
      alt:'The right sides have wider views of green space. The lower part of the taller tower has more limited views.',
      faces:['red','green','red','green']
    }
  ];
  const byId = id => svg.querySelector('#'+id);
  const el = (parent, name, attrs = {}) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg',name);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    parent.append(node);
    return node;
  };
  const put = (node,key,value) => node.setAttribute(key,value);
  const transform = (node,value) => put(node,'transform',value);
  const clamp = x => Math.min(1,Math.max(0,x));
  const ease = x => { x=clamp(x); return x*x*(3-2*x); };
  const shape = (parent,d,fill,stroke,w=1) => el(parent,'path',{d,fill,stroke,'stroke-width':w,'stroke-linejoin':'round'});
  const rect = (parent,x,y,width,height,fill) => el(parent,'rect',{x,y,width,height,fill});
  const group = (parent,attrs={}) => el(parent,'g',attrs);
  const tile = (parent,x,y,r,fill,stroke) => shape(parent,
    'M'+(x-r)+' '+y+'l'+r+' -'+r/2+'l'+r+' '+r/2+'l-'+r+' '+r/2+'Z',fill,stroke);
  const grid=byId('terrain'), shadows=byId('shadows'), city=byId('city');
  const blocks=[], targets=[];
  // Col, row, half width in projection, storeys. The voids preserve open space.
  const lots=[
    [0,0,20,2], [1,0,41,6], [0,1,44,4], [2,0,41,7], [0,2,31,11],
    [3,0,36,12], [2,1,59,11], [0,3,51,13],
    [1,3,44,13,1], [3,2,34,9], [2,3,58,7,2], [3,3,21,10]
  ];
  for(let i=0;i<4;i++)for(let j=0;j<4;j++) {
    const x=360+78*(i-j),y=248+39*(i+j-3);
    const planted=(i===3&&j===1)||(i===1&&j===1);
    tile(grid,x,y,72,planted?'#3e756e':'#54779a','#83a2ba');
    tile(grid,x,y,67,planted?'#31685e':'#426588','#6588a9');
    if(planted){
      for(const [a,b,size] of [[-22,-5,9],[10,-10,11],[31,2,8],[-1,10,10],[-24,9,7]]) {
        const tree=group(grid,{transform:'translate('+(x+a)+' '+(y+b)+')'});
        el(tree,'ellipse',{cx:6,cy:1,rx:size,ry:3,fill:'#193e43'});
        rect(tree,-1,-9,2,10,'#b2d8be');
        el(tree,'ellipse',{cx:0,cy:-size-4,rx:size*.77,ry:size+2,fill:'url(#canopy)'});
      }
    }
  }
  for(const [i,j,r,floors,target] of lots) {
    const x=360+78*(i-j),y=248+39*(i+j-3),h=floors*9.5;
    const base=group(city,{transform:'translate('+x+' '+y+')'});
    const shade=shape(shadows,'','#0a1a34','none');
    put(shade,"opacity",.44);
    const walls=group(base),top=group(base);
    const block={x,y,r,h,shade,walls,top,delay:(i+j)*0.13};
    blocks.push(block);
    for(let side=0;side<2;side++) {
      const wall=group(walls,{transform:side?'matrix(1 -.5 0 1 0 '+r/2+')':'matrix(1 .5 0 1 -'+r+' 0)'});
      rect(wall,0,-h,r,h,target?(side?'#1e4362':'#305c82'):'url(#'+(side?'east':'west')+')');
      const levels=[];
      for(let f=0;f<floors;f++) {
        const z=-(f+1)*9.5;
        levels.push('M0 '+z+'h'+r);
        if(!target) {
          const cols=Math.floor(r/9);
          for(let c=0;c<cols;c++){
            const light = (3*i+5*j+c*7+f*3+side)%17===0;
            const pane=rect(wall,(c+.22)*r/cols,z+2,r/cols*.6,4.6,light?'#ffe5a0':'#163b60');
            put(pane,'opacity',light ? .85 : side ? .34 : .24);
          }
        }
      }
      if(target) {
        const dots=group(wall);
        const cols=target===1?4:5;
        const rows=[];
        for(let f=0;f<floors;f++){
          const row=group(dots);
          for(let c=0;c<cols;c++) el(row,'circle',{cx:(c+.5)*r/cols,cy:-(f+.5)*9.5,r:2.55,fill:'#ffde6e'});
          rows.push(row);
        }
        const layer=group(wall);
        const color=rect(layer,0,-h,r,h,palette.green);
        const patch=shape(layer,'','none','none');
        rect(layer,0,-h,r,h,side?'#183e5d':'#fff').setAttribute('opacity',side ? .11 : .045);
        const edge=rect(wall,0,-h,r,h,'none');
        put(edge,'stroke','#ffdb62');put(edge,'stroke-width',1.8);
        targets.push({r,h,side,layer,rows,color,patch,edge});
        for(let c=1;c<cols;c++) levels.push('M'+r*c/cols+' 0v-'+h);
      }
      const lines=shape(wall,levels.join(' '),'none','#122e49',target ? .95 : .82);
      put(lines,'opacity',target ? .32 : .24);
    }
    tile(top,0,0,r,target?'#ffe4a0':'url(#roof)','#deedf8');
    tile(top,0,0,r*.86,target?'#ccb682':'#91acc5',target?'#fdf0be':'#e0ebf4');
    tile(top,0,1.5,r*.80,target?'#ffe6aa':'#d0e0ec','none');
    if(!target&&r>28) {
      tile(top,0,1,r*.27,'#86a0b7','none');
      tile(top,0,-2,r*.27,'#ecf5f9','#bacfdf');
    }
  }
  const sun=byId('sun'),ray=byId('ray'),pulse=byId('pulse');
  const chooseMap=()=>{
    const k=Number(metric.value),m=metrics[k];
    targets.forEach(({color,patch,r,h},index)=>{
      put(color,'fill',palette[m.faces[index]]);
      // Approximate boundaries read from the visible faces in the source figure.
      let area='';
      if(k===0&&index===1) area='M0 0v-17H'+r*.41+'v-14H'+r+'V0Z';
      if(k===0&&index===3) area='M0 0v-8H'+r*.35+'v-10H'+r+'V0Z';
      if(k===5&&index===1) area='M0 0V-'+h*.57+'H'+r*.33+'V-'+h*.38+'H'+r+'V0Z';
      put(patch,'fill',k===0?palette.yellow:palette.red);
      put(patch,'d',area);
    });
    legend.replaceChildren();
    for(const [c,text] of m.key) {
      const li=document.createElement('li');
      li.textContent=text;
      li.style.setProperty('--swatch',palette[c]);
      legend.append(li);
    }
    note.textContent=m.text;
  };
  const end=8.5;
  let stage=-1, position=end, playing=false, previous=0, frame=0, visible=false;
  const draw=t=>{
    const sunTime=.1+t/end*.74;
    const sx=54+612*sunTime, sy=189-604*sunTime*(1-sunTime);
    transform(sun,'translate('+sx+' '+sy+')');
    const fraction=clamp((t-5.45)/1.8);
    const raised=ease((t-2.45)/1.2);
    for(const b of blocks){
      const f=.04+.96*ease((t-b.delay)/1.42),z=b.h*f;
      transform(b.walls,'scale(1 '+f+')');
      transform(b.top,'translate(0 '+(-z)+')');
      const dx=(360-sx)*.003*z,dy=.23*z;
      const {x,y,r}=b;
      // Convex outline of the footprint and its projected roof shadow.
      const offset=dx<0?-1:1;
      const a=offset*r;
      const sides=Math.abs(dx)>2*dy?
        [[0,-r/2],[dx,dy-r/2],[dx+a,dy],[dx,dy+r/2],[0,r/2],[-a,0]]:
        [[0,-r/2],[r,0],[r+dx,dy],[dx,dy+r/2],[-r+dx,dy],[-r,0]];
      put(b.shade,'d','M'+sides.map(([u,v])=>(x+u)+','+(y+v)).join('L')+'Z');
    }
    for(const face of targets){
      put(face.edge,'opacity',raised*(1-fraction));
      put(face.layer,'opacity',ease(fraction));
      face.rows.forEach((row,n)=>put(row,'opacity',ease((t-2.4-n*.102)/.32)*(1-fraction)));
    }
    const showRay=ease(t-2.1)*(1-ease(t-5.1));
    put(ray,'d','M'+sx+' '+sy+'L187.5 220');
    put(ray,'opacity',showRay*.85);put(ray,'stroke-dashoffset',-t*33);
    put(pulse,'opacity',showRay);put(pulse,'r',8+3*Math.sin(t*5));
    const next=t<2.35?0:t<5.55?1:2;
    if(next!==stage){
      stage=next;
      controls.forEach((b,i)=>put(b,'aria-pressed',String(i===stage)));
      status.textContent=['The 4 × 4 layout includes buildings, vacant plots, and green space.','Virtual sensors sample two buildings at mid-storey height, every 5 m along the façades.', 'Schematic heatmap based on LightGBM predictions for one test layout.'][stage];
      desc.textContent=status.textContent+(stage===2?' '+metrics[metric.value].alt:'');
      panel.dataset.step=stage;
    }
  };
  const sync=()=>{
    const label=playing?'Pause':position>=end?'Replay':'Play';
    play.dataset.action=label;
    play.querySelector('span').textContent=label;
    put(play,'aria-label',label+' research animation');
  };
  const tick=now=>{
    if(!playing||!visible)return;
    if(!previous)previous=now;
    const elapsed=now-previous;
    if(elapsed>=1000/32){
      position=Math.min(end,position+Math.min(elapsed,100)/1000);
      previous=now;
      draw(position);
    }
    if(position>=end){playing=false;sync();return;}
    frame=requestAnimationFrame(tick);
  };
  const start=()=>{
    cancelAnimationFrame(frame);
    previous=0;
    if(playing&&visible)frame=requestAnimationFrame(tick);
    sync();
  };
  const jump=value=>{
    playing=false;
    stage=-1;
    position=value;
    draw(position);
    start();
  };
  controls.forEach((button,index)=>button.addEventListener('click',()=>jump([2.3,4.6,end][index])));
  play.addEventListener('click',()=>{
    if(position>=end){position=0;draw(position);}
    playing=!playing;
    start();
  });
  metric.addEventListener('change',()=>{
    chooseMap();
    jump(end);
  });
  chooseMap();
  draw(end);
  sync();
  if(!media.matches && 'IntersectionObserver' in window) {
    position=0;draw(0);
    playing=true;
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      start();
    },{threshold:.18});
    observer.observe(svg);
  } else visible=true;
  media.addEventListener?.('change',e=>{if(e.matches)jump(end);});
})();
