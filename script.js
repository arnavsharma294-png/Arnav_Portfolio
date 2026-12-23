const get = id => document.getElementById(id);
const exterior = get('exterior');
const building = get('building');
const render = apartment(building);
const room = get('room');
const panel = document.querySelector('dialog');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let edge=0, previous=0;
let angle = .36, goal = .36, frame = 0, lastMove;
let dragging = false, startX, startY, startAngle, moved;

function draw() {
  const now = performance.now();
  if(edge) goal += edge * Math.min(30,now-previous)*.0011;
  previous=now;
  frame = 0;
  const moving = edge || Math.abs(goal-angle) > .001;
  if (moving && !reducedMotion.matches) {
    angle += (goal-angle)*.26;
    frame = requestAnimationFrame(draw);
  } else angle = goal;
  render(angle,moving);
  document.querySelector('.dial').style.backgroundPositionX = (angle-.36)*80+'px';
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw);
}

// Drag in either direction continuously. Mouse movement also gives a small orbit.
exterior.onpointerdown = event => {
  if(event.button!==0 || !event.isPrimary)return;
  startX=event.clientX; startY=event.clientY; startAngle=goal;
  edge=0;dragging=true; moved=false;
  exterior.setPointerCapture(event.pointerId);
};
exterior.onpointermove = event => {
  if(!event.isPrimary)return;
  if(dragging){
    const distance = event.clientX-startX;
    if(Math.hypot(distance,event.clientY-startY)>5)moved=true;
    if(moved){
      goal=startAngle-distance*2*Math.PI/(innerWidth*.78);
      schedule();
    }
  } else if(event.pointerType==='mouse' && !reducedMotion.matches && !panel.open) {
    if(lastMove!==undefined) goal-=(event.clientX-lastMove)*.5/innerWidth;
    lastMove=event.clientX;
    const pointer=event.clientX/innerWidth;
    edge=pointer<.09?1-pointer/.09:pointer>.91?(.91-pointer)/.09:0;
    schedule();
  }
};
exterior.onpointerleave=()=>{edge=0;lastMove=undefined};
exterior.onpointercancel=()=>{dragging=false;lastMove=undefined};
exterior.onpointerup = event => {
  if(!dragging || !event.isPrimary)return;
  dragging=false;lastMove=undefined;
  exterior.style.transformOrigin=event.clientX+"px "+event.clientY+"px";
  const rect=building.getBoundingClientRect();
  const px=Math.floor((event.clientX-rect.left)*building.width/rect.width);
  const py=Math.floor((event.clientY-rect.top)*building.height/rect.height);
  if(!moved && building.getContext('2d').getImageData(px,py,1,1).data[3]){
    location.hash='room';
  }
};
window.addEventListener('keydown',event=>{
  if(panel.open)return;
  if(document.body.classList.contains('inside')){
    if(event.key==='Escape')location.hash='home';
    return;
  }
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();
    goal+=event.key==='ArrowLeft'?Math.PI/8:-Math.PI/8;
    schedule();
  }
  if(event.target===building && ['Enter',' '].includes(event.key)){
    event.preventDefault();location.hash='room';
  }
});

// Silhouettes at the foot of the towers.
function garden(){
  const c=get('garden'),g=c.getContext('2d');
  c.width=innerWidth*2;c.height=c.clientHeight*2;
  g.scale(2,2);
  const W=c.width/2,H=c.height/2;
  let seed=180;
  const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  function palm(x,y,h) {
    g.save();g.translate(x,y);g.scale(h/160,h/160);
    g.fillStyle='#0c1425';g.strokeStyle='#0c1425';
    g.beginPath();g.moveTo(-6,0);g.quadraticCurveTo(-9,-70,0,-160);
    g.quadraticCurveTo(-2,-83,6,0);g.fill();
    g.translate(0,-160);
    for(let j=0;j<21;j++){
      g.save();g.scale(j%2?-1:1,1);g.rotate(rand()*2.4-1.1);
      let length=rand()*42+38;
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(length*.53,-26,length,12);g.stroke();
      for(let i=1;i<length;i+=1.15){
        let t=i/length, y=-52*t*(1-t)+12*t*t;
        g.beginPath();g.moveTo(i,y);g.lineTo(i+3+rand()*4,y+rand()*5+Math.sin(t*3)*17);g.lineTo(i+1.8,y);g.fill();
      }
      g.restore();
    }
    g.restore();
  }
  const b=building.getBoundingClientRect(), foot=b.bottom-.046*b.height;
  for(let i=0;i<3;i++){
    g.fillStyle=['#1b2035','#10182b','#0a1320'][i];
    for(let j=0;j<80;j++){
      const x=b.left+b.width*(rand()*1.24-.12),y=foot-b.height*(rand()*.056-i*.021);
      const size=b.height*(.03+.052*rand());
      g.fillRect(x-size,y,2*size,H-y);
      for(let k=0;k<230;k++){
        const theta=rand()*7,rad=size*Math.sqrt(rand());
        g.beginPath();g.arc(x+rad*Math.cos(theta),y+rad*.83*Math.sin(theta),size*rand()*.106,0,7);g.fill();
      }
    }
  }
  palm(b.left+b.width*.155,foot,b.height*.14);
  palm(b.left+b.width*.845,foot,b.height*.185);
  palm(b.left+b.width*.924,foot,b.height*.13);
  for(let i=0;i<25;i++){
    let x=b.left+b.width*(.08+.84*rand()),y=foot-b.height*(.01+rand()*.05);
    let glow=g.createRadialGradient(x,y,0,x,y,10);
    glow.addColorStop(0,'#ffdb8a');glow.addColorStop(.18,'#ffc98263');glow.addColorStop(1,'#f6893800');
    g.fillStyle=glow;g.fillRect(x-10,y-10,20,20);
  }
}

function resize(){
  schedule();garden();
  get('pan').scrollLeft=get('pan').scrollWidth*.65-innerWidth/2;
}
window.addEventListener('resize',resize);
resize();

// Use address fragments so visitors can go back or link to a project panel.
let view='home';
function navigate(){
  edge=0;
  const page=location.hash.slice(1);
  const pages=['about','skills','projects','contact'];
  if(pages.includes(page)){
    for(const id of pages)get(id).hidden=id!==page;
    get('panel-title').textContent=page;
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
    get('close').focus({preventScroll:true});
    return;
  }
  if(panel.open)panel.close();
  const inside=page==='room';
  view=inside?'room':'home';
  if(!inside)exterior.style.transformOrigin="";
  document.body.classList.toggle('inside',inside);
  room.inert=!inside;
  exterior.inert=inside;
  if(inside) get('pan').scrollLeft=get('pan').scrollWidth*.65-innerWidth/2;
}
function closePanel(){location.hash=view}
get('close').onclick=closePanel;
panel.oncancel=e=>{e.preventDefault();closePanel()};
panel.onclick=e=>{
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel();
};
window.addEventListener('hashchange',navigate);
navigate();

// A quiet, original ambient chord, off until the sound button is pressed.
let audio;
const sound=get('sound');
sound.onclick=async()=>{
  if(!audio){
    audio=new AudioContext();
    for(const [index,hz] of [146.83,220,277.18,329.63,440].entries()){
      const osc=audio.createOscillator(), gain=audio.createGain();
      const wave=audio.createOscillator(), depth=audio.createGain();
      gain.gain.value=.018/(1+index*.32);osc.frequency.value=hz;
      wave.frequency.value=.045+index*.019;depth.gain.value=gain.gain.value*.86;
      wave.connect(depth).connect(gain.gain);wave.start();
      osc.connect(gain).connect(audio.destination);osc.start();
    }
    await audio.resume();
  }else if(audio.state==='running') await audio.suspend();
  else await audio.resume();
  const on=audio.state==='running';
  sound.setAttribute('aria-pressed',on);
  sound.setAttribute('aria-label',on?'Mute ambient sound':'Turn on ambient sound');
};
const expand=get('expand');
if(!document.fullscreenEnabled)expand.style.display='none';
expand.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.onfullscreenchange=()=>{
  expand.setAttribute('aria-pressed',!!document.fullscreenElement);
  expand.title=document.fullscreenElement?'Exit full screen':'Full screen';
  expand.setAttribute('aria-label',expand.title);
};
