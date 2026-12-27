/* A rectilinear camera in three equirectangular panoramas. The pin projection
   uses the same yaw, pitch and focal length as the canvas. No WebGL required. */
function shopTour({urls,labels,names,onProduct,still}) {
  const tour=document.getElementById('tour'), canvas=document.getElementById('view');
  const ctx=canvas.getContext('2d',{alpha:false}), pins=document.getElementById('pins');
  const stops=document.getElementById('stops'), guide=document.getElementById('guide');
  const {sin,cos,atan2,hypot,tan,PI}=Math;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  let yaw=0,pitch=0,fov=1.7,room=0,texture,waiting=0,frame,timer,drag,notice;
  const cache=[];
  const eyes=[[0,-1.58,1.63],[-2.66,.27,1.62],[2.66,.27,1.62]];
  const objects=[[-.85,1.97,1.22],[.88,1.9,1.12],[-4.5,-.16,1.46],[-4.5,.71,1.88],[4.5,.69,1.88],[4.5,-.16,1.46]];
  const buttons=objects.map((_,i)=>{
    const b=document.createElement('button');
    b.textContent=names[i];b.onclick=()=>onProduct(i);pins.append(b);return b;
  });
  const tabs=labels.map((label,i)=>{
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>move(i);stops.append(b);return b;
  });
  function draw(moving=false){
    if(!tour.open||!texture)return;
    const {width:tw,height:th,pixels}=texture;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const focal=Math.min(Math.max(w,h),1.7*w)*.5/tan(fov*.5);
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
    const [ox,oy,oz]=eyes[room];
    objects.forEach(([x,y,z],i)=>{
      const right=(x-ox)*cy-(y-oy)*sy,forward=(x-ox)*sy+(y-oy)*cy;
      const depth=forward*cp+(z-oz)*sp;
      const px=w/2+focal*right/depth,py=h/2-focal*((z-oz)*cp-forward*sp)/depth;
      const b=buttons[i];b.hidden=depth<.08||px<54||py<90||px>w-54||py>h-90;
      b.style.left=px+'px';b.style.top=py+'px';
    });
    // Render fewer rays while dragging. Restore the sharp image on release.
    const scale=Math.min(devicePixelRatio,(moving?530:1380)/Math.max(w,h));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    if(width<1||height<1)return;
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    const pixelsOut=ctx.createImageData(width,height), out=new Uint32Array(pixelsOut.data.buffer);
    const f=focal*scale;
    for(let j=0,idx=0;j<height;j++){
      const v=height/2-j,up=v*cp+f*sp,forward=f*cp-v*sp;
      for(let i=0;i<width;i++){
        const u=i-width/2;
        const tx=Math.floor((.5+(atan2(u,forward)+yaw)/(2*PI))*tw);
        const ty=Math.floor((.5-atan2(up,Math.sqrt(u*u+forward*forward))/PI)*th);
        out[idx++]=pixels[clamp(ty,0,th-1)*tw+((tx%tw)+tw)%tw];
      }
    }
    ctx.putImageData(pixelsOut,0,0);
  }
  function request(){
    cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>draw(true));
    clearTimeout(timer);timer=setTimeout(()=>draw(),132);
  }
  async function move(i){
    const key=++waiting;clearTimeout(notice);
    guide.hidden=false;guide.textContent='در حال ورود…';
    try{
      if(!cache[i]){
        const im=new Image();im.src=urls[i];await im.decode();
        if(key!==waiting)return;
        const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
        const g=c.getContext('2d');g.drawImage(im,0,0);
        const pixels=new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer);
        cache[i]={pixels,width:c.width,height:c.height};
      }
      if(key!==waiting||!tour.open)return;
      texture=cache[i];room=i;
      yaw=[0,-1.57,1.57][i];pitch=i?.02:-.06;fov=1.72;
      document.getElementById('roomTitle').textContent=labels[i];
      tabs.forEach((el,n)=>el.setAttribute('aria-pressed',n===i));
      draw();
      if(!still) canvas.animate([{opacity:.1,transform:'scale(1.1)'},{opacity:1,transform:'none'}],{duration:580});
      guide.textContent='برای چرخش بکشید. روی کالا بزنید.';
      notice=setTimeout(()=>guide.hidden=true,3900);
    }catch{guide.textContent='تصویر باز نشد. دوباره یک ایستگاه را انتخاب کنید.';}
  }
  function zoom(dir){fov=clamp(fov-.17*dir,.76,2.05);request();}
  tour.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>zoom(+b.dataset.zoom));
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const scale=fov/Math.min(Math.max(canvas.clientWidth,canvas.clientHeight),1.7*canvas.clientWidth);
    yaw=drag[2]-(e.clientX-drag[0])*scale;
    pitch=clamp(drag[3]+(e.clientY-drag[1])*scale,-1.13,1.13);request();
  };
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onwheel=e=>{e.preventDefault();zoom(-Math.sign(e.deltaY));};
  tour.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    yaw+=e.key==='ArrowRight'?.18:e.key==='ArrowLeft'?-.18:0;
    pitch=clamp(pitch+(e.key==='ArrowUp'?.13:e.key==='ArrowDown'?-.13:0),-1.13,1.13);
    request();
  };
  window.addEventListener('resize',()=>{if(tour.open)request();});
  tour.onclose=()=>{++waiting;cache.length=0;texture=null;};
  return ()=>{tour.showModal();canvas.focus();move(0);};
}
