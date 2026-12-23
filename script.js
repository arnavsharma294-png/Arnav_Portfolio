const get = id => document.getElementById(id);
const exterior = get('exterior');
const building = get('building');
const render = apartment(building);
const room = get('room');
const panel = document.querySelector('dialog');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
// Turn once every 45 seconds. Freeze the view when the camera enters a window.
const turnDuration = 45000;
let angle = .36;
let rotationFrame = 0;
let lastTurn = 0;

function canRotate() {
  return !document.hidden && !reducedMotion.matches && !panel.open &&
    progress === 0 && target === 0;
}

function rotate(now) {
  rotationFrame = 0;
  if (!canRotate()) {
    lastTurn = 0;
    return;
  }
  if (!lastTurn) lastTurn = now;
  const elapsed = now - lastTurn;
  if (elapsed >= 32) {
    angle = (angle + elapsed * 2 * Math.PI / turnDuration) % (2 * Math.PI);
    lastTurn = now;
    render(angle, true);
  }
  rotationFrame = requestAnimationFrame(rotate);
}

function syncRotation() {
  if (canRotate()) {
    if (!rotationFrame) rotationFrame = requestAnimationFrame(rotate);
  } else {
    cancelAnimationFrame(rotationFrame);
    rotationFrame = 0;
    lastTurn = 0;
  }
}
document.addEventListener('visibilitychange', syncRotation);
reducedMotion.addEventListener('change', syncRotation);

// Keep the building itself as an optional shortcut into the room.
let press;
building.onpointerdown = event => { press = [event.clientX, event.clientY] };
building.onclick = event => {
  if (event.detail && press && Math.hypot(event.clientX - press[0], event.clientY - press[1]) > 6) return;
  if (progress || target || panel.open) return;
  const rect = building.getBoundingClientRect();
  const px = Math.floor((event.clientX - rect.left) * building.width / rect.width);
  const py = Math.floor((event.clientY - rect.top) * building.height / rect.height);
  if (!event.detail || building.getContext('2d').getImageData(px,py,1,1).data[3]) {
    visit('room');
  }
};
window.addEventListener('keydown',event=>{
  if(panel.open)return;
  if(event.key==='Escape' && (progress || target))visit('home');
  if(!progress && event.target===building && ['Enter',' '].includes(event.key)){
    event.preventDefault();visit('room');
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

// The fixed scene follows normal page scrolling.
const welcome=document.querySelector('.welcome');
const controls=document.querySelector('.controls');
const pan=get('pan');
let view='home', target=0, progress=0, cameraFrame=0, settle, focus;
let lastDirection=1, ready=false, lastTick=0;
const clamp=n=>Math.min(1,Math.max(0,n));
const ramp=n=>clamp(n)**2*(3-2*clamp(n));
const travel=()=>Math.max(1,document.scrollingElement.scrollHeight-innerHeight);
history.scrollRestoration='manual';

// Find a bright pane near the middle of the visible facade at any rotation.
function chooseWindow(){
  const w=building.width, h=building.height;
  const data=building.getContext('2d').getImageData(0,0,w,h).data;
  let best=-Infinity, u=.60, v=.44;
  for(let y=Math.floor(h*.28);y<h*.62;y+=3){
    for(let x=Math.floor(w*.28);x<w*.73;x+=3){
      const i=(y*w+x)*4;
      if(!data[i+3])continue;
      const score=data[i]+data[i+1]-data[i+2]-3200*((x/w-.59)**2+(y/h-.44)**2);
      if(score>best){best=score;u=x/w;v=y/h}
    }
  }
  const box=building.getBoundingClientRect();
  return {x:box.left+box.width*u,y:box.top+box.height*v};
}

function moveCamera(now){
  const elapsed=lastTick ? now-lastTick : 16;
  lastTick=now;
  cameraFrame=0;
  const remaining=target-progress;
  if(Math.abs(remaining)<=elapsed/760 || reducedMotion.matches){
    progress=target;
    lastTick=0;
  }
  else {
    progress+=Math.sign(remaining)*elapsed/760;
    cameraFrame=requestAnimationFrame(moveCamera);
  }
  const p=progress;
  if(p>0 && !focus){
    render(angle, false);
    focus=chooseWindow();
  }
  if(p===0){
    focus=null;
    syncRotation();
    exterior.style.transform='';
  }else if(!reducedMotion.matches){
    const t=ramp(p);
    const scale=Math.pow(10,t);
    const x=(innerWidth/2-focus.x)*t+(1-scale)*focus.x;
    const y=(innerHeight/2-focus.y)*t+(1-scale)*focus.y;
    exterior.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
  }
  const blend=reducedMotion.matches?Number(p>.5):ramp((p-.58)/.38);
  room.style.visibility=blend?'visible':'hidden';
  room.style.opacity=blend;
  const titleOpacity=1-ramp(p/.28);
  welcome.style.opacity=controls.style.opacity=titleOpacity;
  controls.inert=p>.28;
  const inside=p>=.98;
  room.inert=!inside;
  exterior.inert=inside;
  document.body.classList.toggle('inside',inside);
  if(p===0 || p===1){
    view=p===1?'room':'home';
    if(!panel.open && (location.hash || p===1) && location.hash!=='#'+view){
      history.replaceState(null,'','#'+view);
    }
  }
}
function updateTarget(next){
  if(next!==target)lastDirection=Math.sign(next-target);
  target=next;
  syncRotation();
  if(!cameraFrame)cameraFrame=requestAnimationFrame(moveCamera);
}
function visit(place){
  clearTimeout(settle);
  const next=place==='room'?1:0;
  scrollTo(0,next*travel());
  updateTarget(next);
}
window.addEventListener('scroll',()=>{
  if(panel.open)return;
  const p=scrollY>=travel()-1?1:clamp(scrollY/travel());
  updateTarget(p);
  clearTimeout(settle);
  // Finish a short scroll instead of leaving the viewer between scenes.
  if(p>0 && p<1)settle=setTimeout(()=>{
    if(!panel.open)visit(lastDirection>0?'room':'home');
  },210);
},{passive:true});

function resize(){
  const prior=exterior.style.transform;
  exterior.style.transform='';
  render(angle, canRotate());
  garden();
  if(focus)focus=chooseWindow();
  exterior.style.transform=prior;
  pan.scrollLeft=pan.scrollWidth*.65-innerWidth/2;
  if(ready && (target===1 || target===0))visit(target?'room':'home');
}
window.addEventListener('resize',resize);
resize();

// Preserve the room or the skyline when returning from a portfolio panel.
function navigate(){
  const page=location.hash.slice(1);
  const pages=['about','skills','projects','contact'];
  if(pages.includes(page)){
    clearTimeout(settle);
    for(const id of pages)get(id).hidden=id!==page;
    if(!panel.open)panel.showModal();
    syncRotation();
    panel.scrollTop=0;
    showcase.show(page);
    get('close').focus({preventScroll:true});
    return;
  }
  if(panel.open){showcase.stop();panel.close()}
  view=page==='room'?'room':'home';
  if(view==='room')pan.scrollLeft=pan.scrollWidth*.65-innerWidth/2;
  visit(view);
}
function closePanel(){location.hash=view}
get('close').onclick=closePanel;
panel.oncancel=e=>{e.preventDefault();closePanel()};
panel.onclick=e=>{
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel();
};
window.addEventListener('hashchange',navigate);
document.querySelector('.logo').onclick=e=>{e.preventDefault();visit('home')};
navigate();
ready=true;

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
