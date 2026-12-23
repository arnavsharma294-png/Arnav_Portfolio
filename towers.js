// Apartment model. Horizontal coordinates are x and z, and heights are in metres.
// Each wall has a hand-drawn texture. A depth map hides walls behind other walls.
function apartment(canvas) {
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  const walls = [];
  let seed = 42;
  function random() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed/4294967296;
  }

  function paint(width,height,draw) {
    const board = document.createElement('canvas');
    const w = board.width = Math.ceil(width * 22);
    const h = board.height = Math.ceil(height * 22);
    const c = board.getContext('2d',{willReadFrequently:true});
    c.scale(w/width,h/height);
    function rect(x,y,dx,dy,color) {
      c.fillStyle=color;
      c.fillRect(x,y,dx,dy);
    }
    function fade(x,y,xx,yy,...colors) {
      const fill=c.createLinearGradient(x,y,xx,yy);
      colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));
      return fill;
    }
    function glow(x,y,r,color) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,'transparent');
      rect(x-r,y-r,r*2,r*2,g);
    }
    draw(c,rect,fade,glow);
    return {w,h,pixels:new Uint32Array(c.getImageData(0,0,w,h).data.buffer)};
  }

  const height=46;
  function facade(width,side,back,mirror) {
    return paint(width,height,(c,r,fade,glow)=>{
      if(mirror){c.translate(width,0);c.scale(-1,1)}
      const light = back ? '#878498' : side ? '#696f8d' : '#ecbc95';
      const stone = back ? '#63677e' : side ? '#454b6b' : '#c89880';
      const shade = side ? '#282e50' : '#584c61';
      r(0,0,width,height,fade(0,0,0,height,light,stone,side?'#303554':'#876b70'));
      function ledge(x,y,w,s){
        r(x,y,w,s*1.8,fade(0,y,0,y+s*1.8,'#181830b3','#18183000'));
        r(x,y-s,w,s,fade(0,y-s,0,y,light,stone,shade));
        r(x-.045,y-s,w+.09,.06,light);
        r(x,y-s*.53,w,.055,shade);
      }
      function pillar(x,y,w,h){
        r(x,y,w,h,fade(x,0,x+w,0,light,stone,stone,shade));
        r(x+w,y,.2,h,'#19192a52');
        ledge(x-.12,y+.35,w+.24,.32);ledge(x-.13,y+h,w+.26,.3);
      }
      function windowPane(x,y,w,h,lit,trim){
        if(trim){
          r(x-.2,y-.23,w+.4,h+.49,light);
          r(x-.1,y-.13,w+.22,h+.3,shade);
          ledge(x-.34,y-.12,w+.68,.19);
          ledge(x-.25,y+h+.24,w+.5,.17);
        }
        r(x-.08,y-.08,w+.16,h+.16,'#292438');
        let glass;
        if(lit){
          const bright=random()>.38;
          glass=fade(x,y,x+.15,y+h,bright?'#ffd37b':'#d67a48',bright?'#fff2af':'#ffce78',bright?'#ffbb58':'#b35b39');
        }else glass=fade(x,y,x+.6,y+h,'#111832',random()>.5?'#383952':'#232b47','#161a31');
        r(x,y,w,h,glass);
        if(lit){
          r(x,y,random()*w*.42,h,'#aa402451');
          r(x+w*.8,y,w*.2,h,'#9d391b55');
          if(random()>.6)r(x+w*.12,y+h*.73,w*.52,h*.27,'#784636a3');
          glow(x+w*.5,y+h*.52,w*1.4,'#ffc66261');
        }
        r(x+w*.49,y,.065,h,'#141327be');
        r(x,y,w,.105,'#22152497');
        r(x,y+h-.06,w,.06,'#fff4cc55');
      }
      function balcony(x,y,w){
        r(x-.12,y-.22,w+.24,3,fade(0,y-.22,0,y+2.78,'#101128',shade,'#221e39'));
        const lit=random()>.49;
        windowPane(x+.35,y+.24,w-.7,2.15,lit,false);
        if(lit)glow(x+w*.5,y+.1,1.5,'#ff9a4099');
        if(random()>.55){
          const px=x+.42+random()*(w-.84);
          r(px-.19,y+1.94,.38,.48,'#402b33');
          for(let i=0;i<17;i++)r(px-.36+random()*.69,y+1.25+random()*.7,.15,.39,'#162835');
        }
        r(x-.1,y+1.49,w+.2,1,'#12182d58');
        for(let j=0;j<w;j+=.22) r(x+j,y+1.49,.055,1,'#16172c');
        r(x-.1,y+1.49,w+.2,.09,'#131425');
        r(x-.1,y+1.45,w+.2,.045,light);
        ledge(x-.18,y+2.77,w+.36,.36);
      }
      const bays=side ? [2.25,5.45,8.55,11.75] : [2.35,7.95,13.64];
      const recesses=side?[]:[4.12,9.85];
      for(let x of recesses){
        r(x-.55,0,3.2,42,fade(x-.55,0,x+2.65,0,shade,'#101329',shade));
      }
      for(let floor=0;floor<14;floor++){
        let y=floor*3+.18;
        r(0,y,width,.045,'#29213a45');
        for(const x of bays){
          let w=side?1.28:1.56;
          const lit=random()>(side?.64:.54);
          windowPane(x-w*.5,y+.61,w,1.7,lit,!side && floor%2===0);
        }
        for(const x of recesses) balcony(x,y,2.1);
        if(side){
          r(.3,y+.3,.3,2.6,'#15173044');
          r(width-.6,y+.3,.3,2.6,'#15173044');
        }
      }
      // Ground-floor lobby, classical pilasters and roof mouldings.
      r(0,42,width,4,shade);
      for(let i=0;i<width;i+=2) windowPane(i+.18,42.4,1.65,3.45,random()>.2,false);
      for(const x of [.12, width*.25-.27,width*.5-.27,width*.75-.27,width-.68])pillar(x,42,.56,4);
      for(const y of [9.46,39.4,42.3,.6])ledge(0,y,width,.54);
      for(const x of [.14,width-.72,...(side?[]:[3.22,6.39,9.07,12.25])]){
        pillar(x,.43,.55,8.56); pillar(x,39.34,.55,2.54);
        if(!side)glow(x+.3,8.44,2.05,'#ffbc65ba');
      }
      for(let k=0;k<width*height*7;k++)r(random()*width,random()*height,.045+random()*.08,.09,random()>.5?'#fff4ec10':'#05072913');
      r(0,0,width,height,fade(0,0,width,0,'#15133161','#13133100','#0c102100','#13142c55'));
      r(0,0,width,height,fade(0,33,0,46,'#10132500','#0a1021da'));
    });
  }
  function wall(x,z,X,Z,bottom,top,texture) {
    walls.push({x,z,X,Z,bottom,top,texture});
  }
  function box(x,z,w,d,y,h,materials){
    const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2;
    wall(l,f,r,f,y,y+h,materials[0]);
    wall(r,f,r,b,y,y+h,materials[1]);
    wall(r,b,l,b,y,y+h,materials[2]);
    wall(l,b,l,f,y,y+h,materials[3]);
  }
  function trim(width,side) {
    return paint(width,1,(c,r,fade)=>{
      r(0,0,width,1,fade(0,0,0,1,...(side?['#9898aa','#464e6e','#202440','#747087','#292a43']:['#ffe4ae','#cea58d','#6d5260','#ffce91','#544153'])));
      for(let i=0;i<width;i+=.34)r(i,.39,.13,.22,'#28193199');
    });
  }
  const roof=[trim(17,false),trim(15,true),trim(17,true),trim(15,false)];
  const gable=paint(7,2.1,(c,r,fade)=>{
    c.beginPath();c.moveTo(0,2.1);c.lineTo(3.5,.04);c.lineTo(7,2.1);c.closePath();
    c.fillStyle=fade(0,0,0,2.1,'#a27269','#efb984');c.fill();
    c.lineWidth=.23;c.strokeStyle='#ffe1ae';c.stroke();
    c.lineWidth=.07;c.strokeStyle='#46374c';c.stroke();
    c.beginPath();c.arc(3.5,1.32,.29,0,7);c.fillStyle='#655368';c.fill();
  });
  for(const x of [-9.75,9.75]){
    const z=x>0?1:-1;
    box(x,z,16,14,0,height,[facade(16,false,false,x<0),facade(14,true,false,false),facade(16,false,true,false),facade(14,true,true,true)]);
    box(x,z,16.84,14.86,45.72,.82,roof);
    for(let h of [3.7,36.71])box(x,z,16.46,14.46,h,.49,roof);
    const center=x-Math.sign(x)*3.2;
    wall(center-3.5,z+7.34,center+3.5,z+7.34,46.4,48.5,gable);
    wall(center+3.5,z-7.34,center-3.5,z-7.34,46.4,48.5,gable);
  }
  const link=paint(4,40,(c,r,fade)=>{
    r(0,0,4,40,fade(0,0,4,0,'#141735','#49435a','#1b1430'));
    for(let y=1;y<40;y+=3){
      r(1.2,y,1.6,1.4,random()>.55?'#ec985c':'#171932');
      r(0,y+2,4,.26,'#706074');
    }
  });
  box(0,0,4,5,0,40,[link,link,link,link]);

  // Project each visible wall into the camera, one scan line at a time.
  let frame,depth;
  function render(angle,fast){
    const resolution=fast ? Math.min(1.5,1200/canvas.clientHeight) : Math.min(2.25,Math.max(1.65,devicePixelRatio));
    const w=Math.round(canvas.clientWidth*resolution),h=Math.round(canvas.clientHeight*resolution);
    if(!w || !h)return;
    if(!frame || canvas.width!==w || canvas.height!==h){
      canvas.width=w;canvas.height=h;
      frame=ctx.createImageData(w,h);
      depth=new Float32Array(w*h);
    }
    const pixels=new Uint32Array(frame.data.buffer);
    pixels.fill(0);depth.fill(0);
    const a=Math.sin(angle),b=Math.cos(angle), focal=h*1.39;
    const cx=w/2,cy=h*.892, camera=78,tilt=.25;
    for(const {x,z,X,Z,bottom,top,texture:t} of walls){
      const L=x*b-z*a, R=X*b-Z*a;
      const D=camera-x*a-z*b, E=camera-X*a-Z*b;
      if(L*E>=R*D)continue;
      const high=top-3,low=bottom-3;
      const start=Math.max(0,Math.floor(cy-focal*high/(Math.min(D,E)+tilt*high)));
      const end=Math.min(h,Math.ceil(cy-focal*low/((low<0?Math.min:Math.max)(D,E)+tilt*low)));
      const denom=R*D-L*E;
      for(let row=start;row<end;row++){
        const q=(cy-row-.5)/focal, f=1-q*tilt;
        const left=Math.max(0,Math.ceil(cx+focal*f*L/D-.5));
        const right=Math.min(w,Math.ceil(cx+focal*f*R/E-.5));
        const k=q/f;
        const delta=(D-E)/(denom*focal*f);
        let inv=(R-L+(left+.5-cx)*(D-E)/(focal*f))/denom;
        for(let i=left;i<right;i++,inv+=delta){
          const offset=row*w+i;
          if(inv<=depth[offset])continue;
          const level=k/inv;
          if(level>high || level<=low)continue;
          const u=(((i+.5-cx)*D/(focal*f)-L)/(denom*inv))*t.w;
          const v=(high-level)*t.h/(top-bottom);
          const color=t.pixels[(v|0)*t.w+(u|0)];
          if(color>>>24>100){pixels[offset]=color;depth[offset]=inv}
        }
      }
    }
    ctx.putImageData(frame,0,0);
  }
  return render;
}
