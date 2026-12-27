/* Three scroll sequences. Every frame is a pure function of scroll position. */
function shopStory(shop,canvas,drawing) {
  const {sin,cos,PI,pow,min,max}=Math, tau=PI*2;
  const norm=t=>min(1,max(0,t));
  if(shop==='atelier'){
    drawing.innerHTML='<svg viewBox="0 0 520 650" aria-hidden="true">'+
       ['M205 65L112 98Q80 104 65 181L25 365L83 384L126 226L150 305L91 574Q246 606 426 573L365 299L389 225L437 385L495 367L452 160Q442 113 412 99L311 65Z',
        'M203 65Q195 49 211 30L306 30Q320 46 314 64L267 204L205 65ZM205 65L159 116L208 144L179 163L309 315L307 588M314 64L360 113L310 147L338 164L257 253',
        'M148 288Q249 300 370 288L374 321Q256 336 144 321Z M236 291V324H283V291Z M286 329L347 464L371 452L302 327M137 384L209 356M381 383L319 356M42 324L94 337M424 333L482 317',
        'M129 225Q142 140 111 104M389 225Q373 142 411 102M93 556Q251 585 423 554M76 52H154M77 589H34M53 60V576M63 72L53 59L43 72M43 564L53 578L63 564M137 615H387']
        .map(p=>'<path pathLength="1" d="'+p+'"/>').join('')+'</svg>';
    const lines=[...drawing.querySelectorAll('path')];
    return t=>lines.forEach((s,i)=>s.style.setProperty('--seam',1-norm(t*2.3-i*.32)));
  }
  const g=canvas.getContext('2d');
  const surface=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  function setup(){
    const ratio=min(1.7,devicePixelRatio,1250/max(canvas.clientWidth,canvas.clientHeight));
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;}
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
    const scale=min(w,h)/670;
    g.setTransform(scale,0,0,scale,w/2,h/2);
  }
  if(shop==='gelato'){
    // Orthographic projection of a revolving double scoop, seeds and fruit.
    const berry=surface(90),b=berry.getContext('2d');
    for(let j=0;j<6;j++)for(let i=0;i<=3+j;i++){
      const a=i*tau/(4+j)+.8*j,x=45+sin(a)*(9+j*4.4),y=14+j*10+cos(a)*6;
      const grad=b.createRadialGradient(x-3,y-4,0,x,y,11);
      grad.addColorStop(0,'#ffbf9c');grad.addColorStop(.28,'#e22d53');grad.addColorStop(1,'#760521');
      b.fillStyle=grad;b.beginPath();b.arc(x,y,10,0,tau);b.fill();
    }
    const makeScoop=(base,shadow)=>{
      const c=surface(460),p=c.getContext('2d');
      const grad=p.createRadialGradient(151,113,16,230,206,239);
      grad.addColorStop(0,'#fff1d9');grad.addColorStop(.41,base);grad.addColorStop(1,shadow);
      p.fillStyle=grad;
      p.beginPath();for(let i=0;i<=640;i++){
        let a=tau*i/640,r=201+5*sin(17*a)+3*cos(a*57)+2*sin(a*71)+max(0,sin(a))*sin(21*a)*12;
        p.lineTo(230+r*cos(a),230+r*sin(a));
      }p.clip();p.fillRect(0,0,460,460);
      for(let n=1;n<14000;n++){
        let x=230+212*sin(n*62.4),y=230+212*sin(n*1.05);
        p.strokeStyle=n%3?'#58201723':'#fffff855';p.lineWidth=.8+3*pow(sin(n*3),4);
        p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+2,y-2,x+2+14*pow(sin(n*.13),8),y-5);p.stroke();
      }return c;
    };
    const scoops=[makeScoop('#c5cb79','#656024'),makeScoop('#f9627b','#961d4a')];
    const cone=surface(360,460),c=cone.getContext('2d');
    c.beginPath();c.moveTo(14,16);c.lineTo(346,16);c.lineTo(180,453);c.closePath();c.clip();
    const grad=c.createLinearGradient(6,0,346,0);['#58230c','#ffbf61','#bb6229','#4d1d0e'].forEach((color,i)=>grad.addColorStop(i/3,color));
    c.fillStyle=grad;c.fillRect(0,0,360,460);
    for(let j=-16;j<32;j++)for(let sign of [-1,1]){
      c.beginPath();c.moveTo(j*33,0);c.lineTo((j+sign*11)*33,460);
      c.lineWidth=9;c.strokeStyle='#783408b0';c.stroke();c.lineWidth=4;c.strokeStyle='#ffcf81bb';c.stroke();
    }
    return t=>{
      setup();const mix=norm(t*1.44),spread=1-mix;
      const parts=[];
      for(let j=0;j<78;j++){
        const a=j*2.399+t*4.6,r=166+86*sin(j*64)+65*spread;
        parts.push({x:r*cos(a),y:(j%7-3)*63+34*sin(a*2)-66*mix,z:r*sin(a),j});
      }
      function dust(front){
        for(const {x,y,z,j} of parts){
          if((z>=0)!==front)continue;
          g.save();g.translate(x,y);g.rotate(j+t*4);
          const f=(1+z/470)*(.9+.16*sin(j));
          g.scale(f,f);
          if(j%12===0)g.drawImage(berry,-23,-23,46,46);
          else{g.fillStyle=['#a3ba47','#faeb81','#805237','#e9b780'][j%4];g.fillRect(-4,-7,7,12);}
          g.restore();
        }
      }
      dust(false);g.rotate(-.2+.3*t);g.drawImage(cone,-88,12+119*spread,176,251);
      g.drawImage(scoops[0],-115+55*spread,-123+27*spread,230,206);
      g.drawImage(scoops[1],-109-82*spread,-254-76*spread,218,209);
      dust(true);
    };
  }

  // Build a jacquard repeat, then project each strip of a moving silk surface.
  const jacquard=surface(1440,1440),p=jacquard.getContext('2d');
  p.fillStyle='#02605c';p.fillRect(0,0,1440,1440);
  p.strokeStyle='#efbf6e';p.fillStyle='#fed997';
  const flower=(x,y,r)=>{
    p.save();p.translate(x,y);
    for(let i=0;i<8;i++){
      p.rotate(PI/4);p.beginPath();p.ellipse(r*.62,0,r*.34,r*.157,0,0,tau);p.stroke();
    }p.beginPath();p.arc(0,0,r*.23,0,tau);p.fill();p.restore();
  };
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    p.save();p.translate(144+288*i,144+288*j);p.rotate(.35+(i+j)%2*PI);
    for(let l=0;l<3;l++){
      p.lineWidth=l===1?2:5;
      p.beginPath();p.moveTo(71,-113);p.bezierCurveTo(-30,-113,-105,1,-61,73);
      p.bezierCurveTo(-4,151,105,75,52,0);p.bezierCurveTo(20,-43,19,-80,71,-113);p.stroke();p.scale(.886,.886);
    }
    flower(-9,37,49);flower(-16,-38,23);flower(-98,-118,34);
    p.restore();
  }
  for(let k of [8,16,35,44,65,78]){
    p.lineWidth=k===35?18:4;p.strokeRect(k,k,1440-2*k,1440-2*k);
  }
  return t=>{
    setup();g.rotate(-.32+sin(t*4)*.22);
    const point=u=>{
      const x=510*(u-.5),phase=u*12-t*7;
      const z=68*sin(phase)+24*cos(phase*2.12)+15*sin(u*31-t*7);
      const k=800/(800-z),y=57*cos(phase*.54)+20*sin(phase*1.6);
      return [x*k,y,k,z];
    };
    const n=430;let a=point(0);
    for(let i=0;i<n;i++){
      let b=point((i+1)/n);
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[3]-a[3];
      const slope=dz/Math.hypot(dx,dz);
      const light=pow(max(0,.5+slope*.5),5);
      g.save();g.transform(dx,dy,0,a[2],a[0],a[1]);
      g.drawImage(jacquard,i*1440/n,0,1440/n+1,1440,0,-247,1.5,494);
      g.fillStyle='rgba(0,6,14,'+(.29+.26*slope+.19*cos(i/n*7))+')';g.fillRect(0,-247,1.3,494);
      g.fillStyle='rgba(255,241,203,'+(light*.45)+')';g.fillRect(0,-247,1.3,494);
      g.restore();a=b;
    }
  };
}
