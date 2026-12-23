// Each section has its own object and shares one animation loop.
const showcase = (() => {
  const dialog = document.querySelector('dialog');
  const find = id => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current, animation, lastTime = 0, opening;

  const tools = [
    ['Python','I use functions and loops to break programming problems into smaller steps.','def squares(n):\n    return [x*x for x in range(n)]'],
    ['HTML','I give each part of a page a purpose, from the navigation to the project links.','<nav>\n  <a href="#projects">Projects</a>\n</nav>'],
    ['CSS','I shape layouts for different screens and use perspective to give this keyboard depth.','.stage {\n  perspective: 1200px;\n}'],
    ['Bash','I navigate project folders and search through source files from the terminal.','cd Arnav_Portfolio\ngrep -n "skills" index.html'],
    ['Git','I use branches to try an idea and commits to record the changes that worked.','git switch -c new-layout\ngit add style.css\ngit commit -m "Adjust spacing"'],
    ['GitHub','I share projects, review changes and contribute through pull requests.','Open source · Microsoft Security 101\nFive pull requests for my coursework']
  ];
  const keys = [...document.querySelectorAll('.keys button')];
  const projects = [
    ['Huisweeper','Huisweeper','A logic puzzle with Indian sweets. Use the clues to uncover the board across three difficulty levels.','1.6% 1%','#9263ff'],
    ['SOLEHUB','shoe-store','A sneaker storefront with product browsing, categories and a shopping cart.','98.4% 1%','#ff755c'],
    ['BoloBill','BoloBill','A billing prototype for kirana shops with voice orders in Hindi and English, plus inventory tracking.','1.6% 49%','#3ae5c1'],
    ['Ghewar','Ghewar','A chatbot interface for asking questions and revisiting earlier conversations.','98.4% 49%','#4caaff'],
    ['Driplet','clothing-store','A clothing storefront where I explored product presentation and layout.','1.6% 98.6%','#468dff'],
    ['Calculator','calculator','An everyday calculator with an on-screen keypad for basic arithmetic.','98.4% 98.6%','#ffb658']
  ];
  let skill = 0, work = 0;

  function accent(color) { dialog.style.setProperty('--glow',color) }
  function pop(element) {
    if(!motion.matches)element.animate([
      {opacity:.25,transform:'translateY(9px)'},
      {opacity:1,transform:'translateY(0)'}
    ],{duration:320,easing:'ease-out'});
  }
  function chooseSkill(index) {
    skill=index;
    const [name,use,example]=tools[index];
    keys.forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
    accent(keys[index].style.getPropertyValue('--key'));
    find('skillName').textContent=name;
    find('skillUse').textContent=use;
    find('sample').textContent=example;
    pop(find('skillInfo'));
  }
  function chooseProject(index) {
    work=index;
    const [name,path,description,position,color]=projects[index];
    accent(color);
    find('workName').textContent=name;
    find('workText').textContent=description;
    find('repo').href='https://github.com/arnavsharma294-png/'+path;
    find('art').style.setProperty('--image',position);
    picks.forEach((button,i)=>button.setAttribute('aria-pressed',index===i));
    pop(find('art'));
    pop(find('workName').parentElement);
  }

  // Draw each key's symbol locally, so the keypad needs no icon service.
  function keycap(button,index){
    const canvas=button.querySelector('canvas');
    canvas.width=canvas.height=160;
    canvas.setAttribute('aria-hidden','true');
    const c=canvas.getContext('2d');
    c.scale(1.6,1.6);
    function fill(path,colour){c.fillStyle=colour;c.fill(new Path2D(path))}
    function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()}
    if(index===0){
      for(const color of ['#5daff4','#ffda53']){
        fill('M50 4 Q26 4 26 16 V24 H51 V29 H17 Q4 29 4 50 Q4 70 16 70 H23 V59 Q23 47 36 47 H63 Q74 47 74 35 V17 Q74 4 50 4',color);
        dot(37,16,3.8,'white');c.translate(100,100);c.rotate(Math.PI);
      }
    }else if(index===1||index===2){
      fill('M7 4 H93 L85 86 L50 96 L15 86 Z',index===1?'#ef5127':'#2965e5');
      fill('M50 11 H85 L78 80 L50 88 Z',index===1?'#ff7b42':'#49b2fb');
      fill(index===1?'M23 21 H77 L76 32 H36 L37 43 H75 L72 72 L50 79 L28 72 L27 57 H38 L39 64 L50 67 L62 64 L63 54 H27 Z':'M23 21 H77 L72 72 L50 79 L28 72 L27 58 H38 L39 64 L50 67 L62 64 L63 54 H30 L29 43 H64 L65 32 H24 Z','white');
    }else if(index===3){
      fill('M50 3 L91 26 V74 L50 97 L9 74 V26 Z','#56deb2');
      fill('M50 10 L85 30 V70 L50 90 L15 70 V30 Z','#14323a');
      c.fillStyle='#afffe1';c.font='bold 42px monospace';c.fillText('$_',25,62);
    }else if(index===4){
      fill('M44 6 Q50 0 56 6 L94 44 Q100 50 94 56 L56 94 Q50 100 44 94 L6 56 Q0 50 6 44 Z','#ff6547');
      c.strokeStyle='white';c.lineWidth=6;c.beginPath();c.moveTo(28,21);c.lineTo(69,62);c.moveTo(48,41);c.lineTo(48,74);c.stroke();
      for(const [x,y] of [[48,41],[69,62],[48,74]])dot(x,y,7,'white');
    }else{
      c.scale(4.15,4.15);fill(document.querySelector('.github path').getAttribute('d'),'#f3eeff');
    }
  }
  keys.forEach((button,i)=>{
    keycap(button,i);
    button.onclick=()=>chooseSkill(i);
  });
  const picks=projects.map(([name],i)=>{
    const button=document.createElement('button');
    button.textContent=name;
    button.onclick=()=>chooseProject(i);
    dialog.querySelector('.projectButtons').append(button);
    return button;
  });
  function browse(buttons,select,cols){
    buttons.forEach((button,i)=>button.onkeydown=e=>{
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:cols,ArrowUp:-cols}[e.key];
      if(!delta)return;
      e.preventDefault();
      const next=(i+delta+buttons.length)%buttons.length;
      buttons[next].focus({preventScroll:true});
      select(next);
    });
  }
  browse(keys,chooseSkill,3);
  browse(picks,chooseProject,1);
  dialog.querySelectorAll('.stage').forEach(stage=>{
    stage.onpointermove=e=>{
      if(motion.matches||e.pointerType!=='mouse')return;
      const r=stage.getBoundingClientRect();
      stage.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*24+'deg');
      stage.style.setProperty('--rx',((e.clientY-r.top)/r.height-.5)*-16+'deg');
    };
    stage.onpointerleave=()=>{stage.style.removeProperty('--ry');stage.style.removeProperty('--rx')};
  });

  // Project a rotating, stitched cricket ball onto the canvas. A fixed light
  // illuminates the curved leather while the seam travels around the surface.
  const ball=find('ball').querySelector('canvas');
  const ctx=ball.getContext('2d');
  let globe, map, spin=.32, extra=0;
  function buildBall(){
    const size=ball.width=ball.height=420;
    globe=ctx.createImageData(size,size);
    map=[];
    for(let row=0;row<size;row++){
      for(let col=0;col<size;col++){
        const x=2*(col+.5)/size-1,y=2*(row+.5)/size-1;
        if(x*x+y*y>1)continue;
        const z=Math.sqrt(1-x*x-y*y);
        const diffuse=Math.max(0,-.56*x-.62*y+.53*z);
        const highlight=Math.pow(Math.max(0,-.34*x-.42*y+.84*z),38);
        const rim=Math.pow(1-z,2);
        const light=.16+.87*diffuse;
        const noise=(Math.random()-.5)*13;
        const shine=highlight*102;
        map.push({i:(row*size+col)*4,x:x*.82+y*.572,y:y*.82-x*.572,z,
          r:210*light+shine+rim*150+noise,g:12+diffuse*18+shine+rim*83+noise,
          b:24+diffuse*20+shine+rim*103+noise,light});
      }
    }
  }
  function drawBall(){
    if(!map)buildBall();
    const data=globe.data, co=Math.cos(spin),si=Math.sin(spin);
    for(const p of map){
      const seam=p.x*co+p.z*si;
      const d=Math.abs(seam),i=p.i;
      let r=p.r,g=p.g,b=p.b;
      if(d<.142){
        const ridge=Math.cos(d*145);
        const groove=d<.009?.29:.86+ridge*.12;
        r*=groove;g*=groove;b*=groove;
        const phase=Math.atan2(p.y,p.z*co-p.x*si)*106;
        const thread=Math.abs((d-.009)% .042-.021);
        if(d<.135 && d>.01 && thread<.009 && Math.cos(phase+seam*19)>-.6){
          const l=(.34+.72*p.light)*(1-thread*39);
          r=254*l;g=222*l;b=165*l;
        }
      }
      data[i]=r;data[i+1]=g;data[i+2]=b;data[i+3]=255;
    }
    ctx.putImageData(globe,0,0);
  }
  find('ball').onclick=()=>{
    if(motion.matches){spin+=.8;drawBall()}
    else extra=5.5;
  };

  const mail=find('mail');
  mail.onclick=()=>{
    clearTimeout(opening);
    mail.setAttribute('aria-expanded',mail.getAttribute('aria-expanded')!=='true');
  };
  find('copyProfile').onclick=async()=>{
    const url='https://github.com/arnavsharma294-png';
    try{
      await navigator.clipboard.writeText(url);
      find('copyStatus').textContent='Profile link copied.';
    }catch{
      find('copyStatus').textContent=url;
    }
  };

  const stars=find('stars'), sky=stars.getContext('2d');
  const points=Array.from({length:94},()=>[Math.random(),Math.random(),Math.random()]);
  function skyFrame(time){
    if(stars.width!==innerWidth||stars.height!==innerHeight){
      stars.width=innerWidth;stars.height=innerHeight;
    }
    sky.clearRect(0,0,stars.width,stars.height);
    for(const [x,y,z] of points){
      const phase=time*.00035+z*22;
      sky.globalAlpha=.38+.27*Math.sin(phase*2);
      sky.fillStyle=z>.72?'#ffcc89':'#ebeeff';
      sky.beginPath();
      sky.arc(x*stars.width+Math.sin(phase)*10,(y*stars.height-time*.003*z%stars.height+stars.height)%stars.height,.5+z*1.4,0,Math.PI*2);sky.fill();
    }
  }
  function tick(time){
    if(!dialog.open || document.hidden || motion.matches)return;
    if(time-lastTime>33){
      const dt=Math.min(100,time-lastTime)*.001;
      skyFrame(time);
      if(current==='about'){
        spin+=dt*(.52+extra);extra*=Math.exp(-dt*2);drawBall();
      }
      lastTime=time;
    }
    animation=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(animation);
    if(!dialog.open)return;
    skyFrame(0);
    if(current==='about')drawBall();
    if(!motion.matches&&!document.hidden)animation=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  function stop(){
    cancelAnimationFrame(animation);clearTimeout(opening);
    current=null;
  }
  function show(page){
    stop(); current=page;
    dialog.querySelectorAll('nav a').forEach(a=>{
      if(a.hash==='#'+page)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    if(page==='skills')chooseSkill(skill);
    if(page==='projects')chooseProject(work);
    if(page==='about')accent('#bd3857');
    if(page==='contact'){
      accent('#d75e5b');
      find('copyStatus').textContent='';
      mail.setAttribute('aria-expanded',motion.matches);
      if(!motion.matches)opening=setTimeout(()=>mail.setAttribute('aria-expanded','true'),590);
    }
    sync();
  }
  return {show,stop};
})();
