/* Interactive product studios. The exported HTML inlines just the active
 * catalogue, renderer and controls. No WebGL, model downloads or tracking. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CineStudios = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // A surface is sampled once per style. Dragging only changes the camera.
  // Units are fractions of the height of the display, y points down.
  function modelFor(kind, style) {
    const {sin, cos, PI, pow, exp, sqrt, max, abs} = Math;
    const meshes = [];
    function surface(fn, material = 'body', rows = 72, cols = 128) {
      const points = [];
      for (let j = 0; j <= rows; j++) {
        for (let i = 0; i <= cols; i++) {
          const u = i / cols, v = j / rows;
          points.push(fn((u - .5) * 2 * PI, v));
        }
      }
      meshes.push({points, material, rows, cols});
    }
    function lathe(profile, material, flutes = 0, depth = 0, scale = 1) {
      surface((a, v) => {
        const t = v * (profile.length - 1);
        const n = Math.min(Math.floor(t), profile.length - 2);
        const [y, r] = profile[n], [y2, r2] = profile[n + 1];
        const radius = (r + (r2 - r) * (t - n)) * (1 + depth * cos(flutes * a));
        return [radius * sin(a), y + (y2 - y) * (t - n), scale * radius * cos(a)];
      }, material, profile.length - 1, 192);
    }
    if (kind === 'scarf') {
      // Matte porcelain bust. A tapered jaw and soft nose define the profile.
      surface((a, v) => {
        const t = PI * v, w = sin(t), h = -cos(t);
        const nose = exp(-a*a*46 - (h-.27)**2*16);
        const brow = exp(-a*a*5 - (h+.05)**2*70);
        return [.19*w*(1-.13*h)*sin(a), -.183+.239*h,
          .178*w*cos(a)+.068+.016*h+.028*nose+.006*brow];
      }, 'porcelain');
      lathe([[0,.09],[.13,.105],[.18,.139],[.24,.213],[.29,.272],[.34,.286],[.426,.28],[.44,.27],[.44,0]],'porcelain',0,0,.54);
      // An oval face opening sweeps over the crown, around the neck and
      // out over the shoulders. The hem and folds vary independently.
      const spread = [.31,.37,.275,.4,.234,.34][style];
      const skew = [0,.105,-.08,0,.05,-.14][style];
      const fall = [.191,.184,.242,.132,.055,.18][style];
      const edge = [.76,.68,.8,.86,.72,.74][style];
      // Hood and mantle in horizontal rings, open from forehead to chin.
      surface((a,v) => {
        const y = -.47+.90*v;
        const top = sqrt(max(0,1-((Math.min(0,y+.198))/.272)**2));
        const face = (y+.164)/.222;
        const gap = (edge+.055) * pow(max(0,1-face*face),.53) * (1-.09*face);
        const t = gap+(a+PI)*(1-gap/PI);
        const k = max(0,(y+.02)/.45), c = cos(t), s = sin(t);
        const twist = 5*k + style*.8;
        const folds = .009*sin(14*t+twist)+.004*cos(26*t-4*k)+.003*sin(38*t+twist);
        const edgeRoll = .004*cos(80*((PI-abs(t-PI))-gap))*exp(-13*((PI-abs(t-PI))-gap));
        const r = .221 + folds*(.22+.58*k) + edgeRoll - .028*exp(-((y-.045)**2)/.009);
        const front = max(0,c);
        const x = top*s*(r+(.122+.012*sin(2*t+style))*pow(k,1.5));
        const z = top*c*(r+.039-.075*k)+.028;
        return [x, y - k*k*(.115-.05*front + .022*sin(t+style)), z];
      },'hood',128,192);
      // Overlapping drape with catenary ridges, inset woven hem.
      surface((a,v) => {
        const s=sin(a), c=cos(a), f=max(c,0), b=pow(f,2.6);
        const line=.035+.029*b-.124*(1-b)+skew*s;
        const hem=.196+fall*b+skew*s+.015*cos(3*a+style);
        const y=line*(1-v)+hem*v;
        const fold=.009*sin((15+style)*v+3*s+style)+.004*cos(32*v+5*s);
        const r=(.253+v*(spread-.193)+.006*sin(12*a+v*3+style)*v);
        return [s*(r+fold),y,c*(.263+.058*v+fold+.016*sin(10*a+style)*v)+.043];
      }, 'wrap',80,160);
    } else if (kind === 'ceramics') {
      const path = [];
      for (let i=0;i<=80;i++) {
        const t=i/80;
        const radius=[.116+.168*pow(sin(PI*pow(t,1.6)),1.2), .19+.066*cos(4*PI*t+.5), .09+.17*sin(PI*sqrt(t))][style];
        path.push([-.36+.735*t,radius]);
      }
      const rim=path[0][1];
      lathe([[-.26,0],[-.26,rim-.02],[-.355,rim-.016],[-.363,rim-.009],...path,[.38,0]],'body',[32,16,48][style],.018);
    } else if (kind === 'lighting') {
      lathe([[-.68,.006],[-.26,.006],[-.26,.035],[-.18,.035]],'brass');
      lathe([[-.05,.01],[.09,.103],[.14,.099],[.185,.067],[.2,0]],'light');
      surface((a,v)=>{
        const t=v*PI/2, ripple=cos([48,24,32][style]*a);
        const r=[.33*sin(t),.345*v,.28*sin(t*1.6)][style]*(1+.018*ripple);
        return [r*sin(a),-.23+.36*(1-cos(t)),r*cos(a)];
      },'body',60,240);
    } else if (kind === 'objects') {
      // Sculptural torus with a variable number of lobes.
      surface((a,v)=>{
        const t=v*2*PI, m=style+2, r=.26+.046*cos(m*a)+.082*cos(t);
        return [r*sin(a),r*cos(a),.115*sin(m*a)+.083*sin(t)];
      },'metal',48,224);
    } else if (kind === 'tables') {
      const legs=[
        [[-.18,.12],[.22,.225],[.25,.218]],
        [[-.18,.20],[.03,.08],[.25,.215]],
        [[-.18,.16],[-.08,.213],[.04,.22],[.14,.192],[.25,.134]]
      ];
      lathe([...legs[style],[.25,0]],'body',36,.023);
      lathe([[-.227,0],[-.227,.34],[-.221,.35],[-.192,.35],[-.18,.34],[-.18,0]],'body');
      lathe([[.25,.143],[.26,.143],[.26,0]],'brass');
    } else {
      const radius=[.255,.2,.29][style];
      const path=[[-.23,0],[-.23,.061],[-.19,.071],[-.17,radius*.8],[-.15,radius*.98],[-.13,radius],[.264,radius],[.28,radius*.96],[.285,0]];
      lathe(path,'body',[36,8,24][style],.018,.66);
      lathe([[-.285,.078],[-.21,.078]],'brass');
      lathe([[-.384,0],[-.384,.122],[-.375,.13],[-.271,.13],[-.266,.122],[-.266,0]],'ink',28,.013);
    }
    return meshes;
  }

  // Orthographic software renderer. Interpolate depth and diffuse/specular
  // light across each triangle. Repaint on user input only.
  function paint(canvas, meshes, angle, hex, kind, quality, finish=0, print=null) {
    const w=quality, h=w;
    if (canvas.width!==w) canvas.width=canvas.height=w;
    const ctx=canvas.getContext('2d');
    const image=ctx.createImageData(w,h), pixels=image.data;
    const depth=new Float32Array(w*h).fill(-Infinity);
    const co=Math.cos(angle), si=Math.sin(angle);
    const pitch=kind==='tables' ? .30 : kind==='scarf' ? .04 : .14;
    const up=Math.sin(pitch), forward=Math.cos(pitch);
    const size=kind==='scarf' ? .95 : kind==='lighting' ? 1.14 : 1.06;
    const offset=kind==='lighting' ? .57 : .51;
    const materials={porcelain:'#f2e3ce',brass:'#dcb579',light:'#fff2c2',ink:'#262322'};
    function triangle(a,b,c,rgb,printed) {
      const minX=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)));
      const maxX=Math.min(w-1,Math.floor(Math.max(a.x,b.x,c.x)));
      const minY=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y)));
      const maxY=Math.min(h-1,Math.floor(Math.max(a.y,b.y,c.y)));
      const bx=b.x-a.x, by=b.y-a.y, cx=c.x-a.x, cy=c.y-a.y;
      const area=bx*cy-by*cx;
      if (!area) return;
      for (let y=minY;y<=maxY;y++) {
        for (let x=minX;x<=maxX;x++) {
          const u=((x-a.x)*cy-(y-a.y)*cx)/area;
          const v=((y-a.y)*bx-(x-a.x)*by)/area;
          const t=1-u-v;
          if (u< -1e-6||v< -1e-6||t< -1e-6) continue;
          const i=y*w+x, z=t*a.z+u*b.z+v*c.z;
          if (z<=depth[i]) continue;
          depth[i]=z;
          const light=t*a.l+u*b.l+v*c.l;
          const shine=t*a.s+u*b.s+v*c.s;
          if (printed) {
            // Orthographic projection makes barycentric interpolation exact.
            const tile=print.tile;
            const tx=Math.floor(t*a.u+u*b.u+v*c.u)%tile.width;
            const ty=Math.floor(t*a.v+u*b.v+v*c.v)%tile.height;
            const index=(ty*tile.width+tx)*4;
            const alpha=tile.data[index+3]/255;
            for(let k=0;k<3;k++) {
              const tone=rgb[k]*(1-alpha)+tile.data[index+k]*alpha;
              pixels[4*i+k]=tone*light+shine;
            }
          } else {
            for(let k=0;k<3;k++) pixels[4*i+k]=rgb[k]*light+shine;
          }
          pixels[4*i+3]=255;
        }
      }
    }
    for(const {points,material,rows,cols} of meshes) {
      const color=materials[material]||hex;
      const rgb=color.slice(1).match(/../g).map(x=>parseInt(x,16));
      const metal=material==='metal'||material==='brass';
      const fabric=material==='hood'||material==='wrap';
      const printed=!!print && fabric;
      const stride=cols+1;
      const p=points.map(([x,y,z])=>{
        const d=z*co-x*si;
        return {x:w*(.5+size*(x*co+z*si)),y:h*(offset+size*(y*forward+d*up)),z:d*forward-y*up};
      });
      for(let i=0;i<p.length;i++){
        const j=i%stride;
        const a=p[j===0?i:i-1], b=p[j===cols?i:i+1];
        const c=p[i-stride]||p[i], d=p[i+stride]||p[i];
        const ax=(b.x-a.x)/w, ay=(b.y-a.y)/h, az=b.z-a.z;
        const bx=(d.x-c.x)/w, by=(d.y-c.y)/h, bz=d.z-c.z;
        let nx=ay*bz-az*by, ny=az*bx-ax*bz, nz=ax*by-ay*bx;
        const length=(Math.hypot(nx,ny,nz)||1)*(nz<0?-1:1);
        nx/=length; ny/=length; nz/=length;
        const key=Math.max(0,-.62*nx-.55*ny+.56*nz);
        const edge=Math.pow(1-nz,3);
        const spec=Math.pow(Math.max(0,-.35*nx-.31*ny+.883*nz),metal?28:12);
        let l=.51+.68*key+.14*edge, s=spec*(fabric?27:19)+edge*14;
        if(metal) {
          l=.32+.68*key+.32*Math.cos(9*ny+3*nx);
          s=spec*146+edge*48+55*Math.pow(Math.abs(Math.cos(6*nx+ny)),12);
        }
        if(material==='light') l=1.2;
        if(material==='porcelain') l*=.85+.14*nz;
        if(fabric) {
          const row=Math.floor(i/stride);
          if(printed) {
            p[i].u=print.tile.width*print.repeats*j/cols;
            p[i].v=print.tile.height*print.repeats*row/rows*(material==='wrap' ? .21 : .53);
          }
          if(material==='wrap' && (row===rows-2||row===rows-5)) s+=44;
          if(material==='hood' && (j===2||j===cols-2)) s+=20;
          // Satin, linen, silk, crepe, chiffon, cotton, velvet and modal.
          const gloss=[1.5,.22,1.8,.55,.85,.24,.12,.74,.55,.85,.24,1.5][finish];
          s*=gloss;
          if (finish===6) { l*=.85; s+=edge*45; }
          l+=(gloss<.6 ? .038 : .008)*Math.sin(31*i);
        }
        p[i].l=l; p[i].s=s;
        if(i>=stride&&j) {
          triangle(p[i-stride-1],p[i-1],p[i],rgb,printed);
          triangle(p[i-stride-1],p[i-stride],p[i],rgb,printed);
        }
      }
    }
    ctx.putImageData(image,0,0);
  }

  const catalog = {
    scarf: {
      label:'شال و روسری', brand:'پرنیان', heroTitle:'اتاق پرو', en:'Drape studio',
      sub:'پارچه و مدل بستن را انتخاب کنید و مانکن را بچرخانید.',
      hint:'Choose a fabric and wrap, then turn the mannequin.',
      styles:['کلاسیک','یک‌طرفه','آبشاری','روی شانه','کوتاه','نامتقارن'],
      names:['Classic','Side wrap','Cascade','Shoulder','Short','Asymmetric'],
      colors:['#813947','#ae6754','#d9a59e','#d8bd94','#eee2c9','#939971','#2f6257','#48748a','#34405f','#67526f','#695449','#292829'],
      swatches:['ساتن اناری','کتان آجری','ابریشم گلبهی','کرپ عسلی','حریر شیری','نخی زیتونی','مخمل یشمی','مودال آبی','کرپ سورمه‌ای','حریر بنفش','نخی قهوه‌ای','ساتن مشکی'],
      shades:['Garnet satin','Clay linen','Peach silk','Honey crepe','Ivory chiffon','Olive cotton','Jade velvet','Blue modal','Navy crepe','Plum chiffon','Cocoa cotton','Black satin'],
      bg:'#f9f6f1', stage:'#decec0', ink:'#392724', accent:'#813947',
      series:'Drapery', group:'مدل بستن', groupEn:'Wrap', collectionTitle:'سه انتخاب برای شروع',
      products:['کلاسیک اناری','یک‌طرفه یشمی','آبشاری گلبهی'], picks:[0,6,2]
    },
    ceramics: {
      label:'سفال و سرامیک', brand:'خاک', heroTitle:'فرم و لعاب', en:'Form & glaze',
      sub:'فرم گلدان را عوض کنید و با چرخاندن آن، بازی نور روی لعاب را ببینید.',
      hint:'Shape a vessel and turn it to explore the glaze.',
      styles:['خمره‌ای','موج‌دار','قطره‌ای'],names:['Urn','Ripple','Drop'],
      colors:['#aa5737','#4c706b','#e8d4b0','#cc9071','#646046','#393632'],
      bg:'#f0ecde',stage:'#d9d2b9',ink:'#303628',accent:'#975039',
      series:'Stoneware',group:'فرم',groupEn:'Silhouette',collectionTitle:'از کارگاه سفال',products:['کوزهٔ کویر','موج دریا','قطرهٔ شیری']
    },
    lighting: {
      label:'نور و روشنایی',brand:'فروغ',heroTitle:'نور آویز',en:'Pendant lights',
      sub:'با تغییر کلاهک و رنگ بدنه، چراغ مناسب فضای خود را پیدا کنید.',
      hint:'Pair a shade with a finish for your space.',
      styles:['گنبدی','مخروطی','فانوسی'],names:['Dome','Cone','Lantern'],
      colors:['#d79542','#e7dac0','#bd5739','#426653','#84939a','#34313b'],
      bg:'#181815',stage:'#4b3827',ink:'#fff3dd',accent:'#edb66b',
      series:'Luminaire',group:'کلاهک',groupEn:'Shade',collectionTitle:'نور برای هر فضا',products:['آویز گنبدی','مخروط روشن','فانوس مسی']
    },
    objects: {
      label:'مجسمه و هنر',brand:'مدار',heroTitle:'حجم‌های پیوسته',en:'Infinite forms',
      sub:'خطوط را دور تا دور حجم دنبال کنید و بازتاب فلز را از زاویه‌های مختلف ببینید.',
      hint:'Rotate a continuous sculpture to explore its reflections.',
      styles:['مدار','گره','مدار چهارگانه'],names:['Orbit','Knot','Quatrefoil'],
      colors:['#c4acff','#e5b974','#d7e0ea','#ad674c','#71bade','#6fa884'],
      bg:'#191821',stage:'#3a374b',ink:'#f2efff',accent:'#c6affa',
      series:'Sculpture',group:'هندسه',groupEn:'Geometry',collectionTitle:'آثار مجموعه',products:['مدار بنفش','گره برنجی','مدار نقره‌ای']
    },
    tables: {
      label:'مبلمان و دکور',brand:'چوبین',heroTitle:'میزهای کنارمبلی',en:'Side tables',
      sub:'رنگ و پایه را کنار هم ببینید و طرح میزتان را ذخیره کنید.',
      hint:'Explore base profiles and save your preferred finish.',
      styles:['ستونی','ساعت شنی','بشکه‌ای'],names:['Column','Hourglass','Barrel'],
      colors:['#895638','#576355','#d7b99a','#cf7140','#373834','#a8afb0'],
      bg:'#e7ebe3',stage:'#c3cbbd',ink:'#233b33',accent:'#4c6554',
      series:'Furniture',group:'فرم پایه',groupEn:'Base',collectionTitle:'میزهای تک‌پایه',products:['ستون گردویی','ساعت شنی سبز','بشکه‌ای روشن']
    },
    flacon: {
      label:'طراحی شیشه عطر',brand:'شمیم',heroTitle:'شیشهٔ عطر',en:'Scent vessels',
      sub:'فرم شیشه را انتخاب کنید و رنگ دلخواهتان را روی آن ببینید.',
      hint:'Select a bottle and try a different colour.',
      styles:['شیاردار','هشت‌وجهی','پهن'],names:['Fluted','Octagon','Wide'],
      colors:['#a1586a','#cc873a','#4d566c','#403738','#7d9180','#deb6ad'],
      bg:'#f7eeef',stage:'#dec0c3',ink:'#452236',accent:'#883952',
      series:'Parfumerie',group:'برش شیشه',groupEn:'Cut',collectionTitle:'مجموعهٔ شیشه‌ها',products:['رز شیاردار','کهربا','شب']
    }
  };

  // Make a transparent, seamless repeat. Tone and shading are applied when
  // sampling this tile on the hood and the drape, never on the mannequin.
  function fabricControls(onChange) {
    const get = id => document.getElementById(id);
    const tile = document.createElement('canvas');
    tile.width = tile.height = 256;
    const ctx = tile.getContext('2d', {willReadFrequently:true});
    const choices = [...document.querySelectorAll('[data-print]')];
    const input = get('fabric-file'), scale = get('print-scale');
    let revision = 0, active = 0, uploaded;

    function drawMotif(n) {
      ctx.clearRect(0,0,256,256);
      ctx.fillStyle = '#ffedc9';
      ctx.strokeStyle = '#e7c587';
      ctx.lineWidth = 3;
      if (n === 1) {
        for (const [x,y] of [[64,64],[192,192]]) {
          ctx.beginPath();
          ctx.arc(x,y,13,0,Math.PI*2);
          ctx.fill();
        }
      } else if (n === 2) {
        for (let i=0; i<256; i+=128) {
          ctx.fillStyle = '#f3dbaa88';
          ctx.fillRect(i,0,19,256);
          ctx.fillRect(0,i,256,19);
          ctx.fillStyle = '#20121c99';
          ctx.fillRect(i+25,0,5,256);
          ctx.fillRect(0,i+25,256,5);
        }
      } else if (n === 3) {
        for (const [x,y] of [[128,128],[0,0],[0,256],[256,0],[256,256]]) {
          ctx.save();
          ctx.translate(x,y);
          for (let k=0;k<8;k++) {
            ctx.rotate(Math.PI/4);
            ctx.beginPath();
            ctx.moveTo(0,10);
            ctx.bezierCurveTo(33,46,0,52,0,72);
            ctx.bezierCurveTo(0,52,-33,46,0,10);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(0,35,4,11,0,0,Math.PI*2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (n === 4) {
        ctx.putImageData(uploaded,0,0);
      }
      return ctx.getImageData(0,0,256,256);
    }

    function apply(n) {
      revision++;
      active=n;
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
      get('print-options').hidden = !n;
      get('print-error').hidden = true;
      onChange(n ? {tile:drawMotif(n), repeats:14-Number(scale.value)} : null);
    }
    choices.forEach((b,i)=>b.onclick=()=>i===4 ? input.click() : apply(i));
    scale.oninput=()=>apply(active);
    input.onchange=async()=>{
      const file=input.files[0];
      input.value='';
      if(!file) return;
      const request=++revision;
      let image;
      try {
        if(!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>8*1024*1024) {
          throw new Error('Invalid file');
        }
        image=await createImageBitmap(file,{resizeWidth:256,resizeHeight:256,resizeQuality:'high'});
        if(revision!==request) return;
        ctx.clearRect(0,0,256,256);
        ctx.drawImage(image,0,0,256,256);
        uploaded=ctx.getImageData(0,0,256,256);
        apply(4);
      } catch {
        if(revision===request) get('print-error').hidden=false;
      } finally {
        if(image) image.close();
      }
    };
    return () => {
      scale.value=6;
      uploaded=null;
      apply(0);
    };
  }

  function controls(kind, data, modelFor, paint, fabricControls) {
    const $ = s => document.querySelector(s);
    const canvas = $('#model');
    const styles = [...document.querySelectorAll('[data-style]')];
    const colors = [...document.querySelectorAll('[data-color]')];
    const picks = [...document.querySelectorAll('[data-pick]')];
    let style = 0, color = 0, angle = -.38, meshes, frame, drag, print=null;
    const resetPrint=fabricControls && fabricControls(value=>{
      print=value;
      render();
    });
    function render(fast) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        paint(canvas, meshes, angle, data.colors[color], kind,
          fast ? 310 : Math.min(1050, Math.max(500, canvas.clientWidth*2)), color, print);
      });
    }
    function select(index, shade) {
      if (!meshes || index !== style) meshes = modelFor(kind, index);
      style = index;
      color = shade;
      styles.forEach((b,i)=>b.setAttribute('aria-pressed',i===style));
      colors.forEach((b,i)=>b.setAttribute('aria-pressed',i===color));
      $('#finish').textContent=colors[color].title;
      canvas.setAttribute('aria-label',styles[style].textContent+' · '+colors[color].title);
      render();
    }
    colors.forEach((b,i)=>b.onclick=()=>select(style,i));
    styles.forEach((b,i)=>b.onclick=()=>select(i,color));
    picks.forEach((b,i)=>{
      const n=data.picks ? data.picks[i] : i;
      b.onclick=()=>{
        angle=-.38;
        if(resetPrint) resetPrint();
        select(i,n);
        $('#studio').scrollIntoView();
        canvas.focus({preventScroll:true});
      };
      const thumbnail=b.querySelector('canvas');
      if(thumbnail) paint(thumbnail,modelFor(kind,i),-.38,data.colors[n],kind,420,n);
    });
    function rotate(step) { angle+=step; render(); }
    $('#prev').onclick=()=>rotate(-Math.PI/6);
    $('#next').onclick=()=>rotate(Math.PI/6);
    $('#reset').onclick=()=>{ angle=-.38; if(resetPrint) resetPrint(); select(0,0); };
    canvas.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();
        rotate((e.key==='ArrowLeft'?-1:1)*Math.PI/12);
      }
    };
    canvas.onpointerdown=e=>{
      if (!e.isPrimary) return;
      canvas.setPointerCapture(e.pointerId);
      drag={x:e.clientX,start:angle};
    };
    canvas.onpointermove=e=>{
      if(!drag||!e.isPrimary) return;
      angle=drag.start+(e.clientX-drag.x)*6/canvas.clientWidth;
      render(true);
    };
    canvas.onlostpointercapture=()=>{drag=null;render();};
    $('#download').onclick=()=>{
      const output=document.createElement('canvas');
      output.width=output.height=1200;
      paint(output,meshes,angle,data.colors[color],kind,1200,color,print);
      const ctx=output.getContext('2d');
      ctx.globalCompositeOperation='destination-over';
      ctx.fillStyle=data.stage;
      ctx.fillRect(0,0,1200,1200);
      const a=document.createElement('a');
      a.download=kind+'-'+(style+1)+'-'+(color+1)+'.png';
      a.href=output.toDataURL();
      a.click();
    };
    select(0,0);
  }

  function preset(kind) {
    const d=catalog[kind];
    return {
      label:d.label, heroTitle:d.heroTitle, accent:d.accent, bg:d.bg,
      motif:{shape:'soft', count:0, speed:0, size:1, glow:false},
      overlays:[[d.sub]], eyebrow:d.label, collectionTitle:d.collectionTitle,
      items:d.products.map((name,i)=>({name,blend:d.styles[i],desc:'',price:'',meta:''})),
      newsletterTitle:'',newsletterSub:'',footerNote:d.series
    };
  }

  const css = `
*{box-sizing:border-box}
body{margin:0;font-family:Vazirmatn,Tahoma,Arial,sans-serif;color:var(--ink);background:var(--bg);line-height:1.65}
a,button{color:inherit;font:inherit;cursor:pointer;text-decoration:none}
button{background:none;padding:0;border:none}
:focus-visible{outline:3px solid currentColor;outline-offset:4px}
svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round;vertical-align:middle}
header,footer,main{width:min(90%,1280px);margin:auto}
header,nav,.logo,.row,.toolbar,footer,.cta{display:flex;align-items:center;gap:14px}
header,footer,.row{justify-content:space-between}
header{height:86px;border-bottom:1px solid var(--line);font-size:14px}
.logo{font-weight:700;font-size:24px;gap:8px;overflow-wrap:anywhere}
.logo svg{width:36px;height:36px;stroke-width:1.1;color:var(--accent);flex:none}
nav{gap:32px}nav a:first-child{color:var(--accent);font-weight:700}
nav a:hover,footer a:hover{text-decoration:underline}
.serial{font:12px Georgia,serif;letter-spacing:.2em;text-transform:uppercase;direction:ltr}
#studio{display:grid;grid-template-columns:1.17fr 1fr;gap:clamp(40px,7vw,115px);align-items:center;padding:44px 0 64px;direction:ltr}
.panel{min-width:0;max-width:510px;width:100%;margin:auto;overflow-wrap:anywhere}
[dir=rtl] .panel{direction:rtl}
.kicker{font:italic 20px Georgia,serif;display:flex;align-items:center;gap:14px;color:var(--accent)}
.kicker:before{content:"";width:36px;height:1px;background:currentColor}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(38px,4.1vw,70px);font-weight:700;line-height:1.4;margin:10px 0 4px}
.intro{font-size:16px;opacity:.78;line-height:1.9}
.options{border-top:1px solid var(--line);margin-top:25px;padding-top:21px}
.row{font-size:16px;font-weight:600;margin-bottom:15px}
#finish{font-weight:400;font-size:14px}
.swatches{display:grid;grid-template-columns:repeat(6,1fr);gap:14px 5px}
.swatch{width:min(43px,10vw);aspect-ratio:1;position:relative;overflow:hidden;border-radius:50%;background:linear-gradient(125deg,#0003,#fff3 30%,transparent 47%,#0002 68%,#fff2),var(--color);box-shadow:inset 0 0 0 1px #0001}
.swatch:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(32deg,transparent 0 1px,#fff1 1px 2px)}
.swatch[aria-pressed=true]{outline:1.6px solid currentColor;outline-offset:4px}
.swatch:hover{transform:scale(1.06)}
.prints,.print-choices,#print-options:not([hidden]){display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.prints{justify-content:space-between;margin-top:23px;font-size:15px;font-weight:600}
.print-choices{gap:8px}
.print-choices button{border-radius:9px;padding:5px;border:1px solid var(--line);display:flex;gap:6px;align-items:center;height:40px;font-size:13px}
.print-choices button[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.print-choices i{display:block;border-radius:5px;width:28px;height:28px;background:var(--ink)}
[data-print="1"] i{background:radial-gradient(#fff 1px,var(--ink) 1.6px) center/7px 7px}
[data-print="2"] i{background:repeating-linear-gradient(0deg,#fffa 0 1px,transparent 1px 7px),repeating-linear-gradient(90deg,#fffa 0 1px,var(--ink) 1px 7px)}
[data-print="3"] i:before{content:"✿";font:21px/28px serif;color:var(--bg)}
.print-choices [data-print="4"]{padding:6px 10px;font-weight:500}
#print-options{margin-top:12px;font-size:13px}
#print-scale{flex:1;accent-color:var(--accent);cursor:pointer}
#print-error{color:var(--accent)}
@media(max-width:450px){.prints{gap:8px}.print-choices{width:100%;justify-content:space-between;gap:2px}.print-choices button{padding:4px}}
.styles{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.style{border:1px solid var(--line);border-radius:10px;padding:10px 3px;font-size:14px}
.style:hover,.style[aria-pressed=true]{border-color:var(--accent);color:var(--accent);background:color-mix(in srgb,var(--accent) 7%,transparent)}
.style[aria-pressed=true]{box-shadow:inset 0 0 0 .5px var(--accent);font-weight:700}
.actions{display:flex;gap:12px;margin-top:30px}
.cta,.reset{border-radius:12px;height:55px;justify-content:center}
.cta{flex:1;background:var(--ink);color:var(--bg);font-weight:600}
.reset{border:1px solid var(--line);width:55px}
.cta:hover,.reset:hover{opacity:.82}
.stage{position:relative;overflow:hidden;isolation:isolate;display:grid;place-items:center;min-height:100%;background:radial-gradient(ellipse at 29% 27%,#ffffff61,transparent 55%),linear-gradient(140deg,transparent 65%,#27170817),var(--stage);border-radius:26px;color:#33251f}
.stage:before{content:"";position:absolute;inset:-12%;background:linear-gradient(125deg,transparent 18%,#ffffff42 20% 33%,transparent 36% 42%,#ffffff35 45% 56%,transparent 59%);filter:blur(15px);z-index:-1}
.stage:after{content:"";width:60%;height:5%;background:radial-gradient(ellipse,#1f100961,transparent 70%);position:absolute;bottom:13%;filter:blur(7px);z-index:-1}
#model{width:100%;max-width:565px;display:block;aspect-ratio:1;cursor:grab;touch-action:pan-y;align-self:center;margin:16px 0 65px;filter:drop-shadow(13px 18px 13px #29151425)}
#model:active{cursor:grabbing}
#model:focus-visible{outline-offset:-4px}
.toolbar{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);white-space:nowrap;border:1px solid #fff8;background:#fff9;color:#382d28;border-radius:99px;backdrop-filter:blur(10px);padding:4px 7px;font-size:13px;gap:6px}
.toolbar button{width:39px;height:39px;border-radius:50%}
.toolbar button:hover{background:#fffc}
.degree{position:absolute;top:24px;left:24px;font:italic 17px Georgia,serif;z-index:1}
#collection{padding:48px 0 75px;border-top:1px solid var(--line)}
h2{font-size:clamp(26px,3vw,46px);margin:4px 0 25px}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.pick{display:block;width:100%;text-align:start;overflow-wrap:anywhere}
.thumb{display:grid;place-items:center;overflow:hidden;background:color-mix(in srgb,var(--stage) 64%,var(--bg));border-radius:18px;margin-bottom:14px}
.thumb canvas,.thumb img{display:block;width:100%;aspect-ratio:1;object-fit:cover}
.thumb canvas{width:82%;margin:9%}
.pick b{font-size:19px}.pick small{display:block;opacity:.76}
footer{border-top:1px solid var(--line);padding:32px 0;flex-wrap:wrap;font-size:14px}
.lighting .stage,.objects .stage{color:#fff}
.lighting .stage{background:radial-gradient(circle at 50% 53%,#efb45b 0%,#644529 32%,#29231c 67%)}
.lighting .stage:before,.lighting .stage:after{display:none}
.objects .stage{background:radial-gradient(ellipse at 50% 50%,#706887,#302c3c 69%);border-radius:50%}
.ceramics .stage{border-radius:50% 50% 8px 8px}
.tables .stage{border-radius:0}
.flacon .stage{border-radius:50% 50% 20px 20px/25% 25% 20px 20px}
@media(min-width:901px){
 .objects #studio,.tables #studio,.ceramics #studio{grid-template-columns:1fr 1.17fr}
 .objects .panel,.tables .panel,.ceramics .panel{grid-row:1;grid-column:1}
}
@media(max-width:900px){
 header{height:70px}.serial{display:none}.logo{font-size:20px}.logo svg{width:30px}
 nav{gap:16px;font-size:13px}
 #studio{grid-template-columns:1fr;gap:26px;padding:24px 0 40px}
 .stage{width:100%;min-height:0;max-width:540px;justify-self:center}
 #model{max-width:min(90%,49vh);margin:0 0 52px}
 .toolbar{bottom:10px;font-size:12px;padding:1px 3px}.toolbar button{height:36px;width:36px}
 .degree{left:18px;top:18px;font-size:14px}
 .options{padding-top:17px;margin-top:20px}.intro{font-size:14px}.kicker{font-size:17px}
 h1{font-size:34px;margin:6px 0}.grid{gap:12px}.pick b{font-size:15px}
 .swatch{justify-self:center}.actions{margin-top:20px}
}
@media(max-width:540px){.grid{grid-template-columns:1fr}.pick{margin-bottom:16px}.thumb canvas{width:65%;margin:5%}}
@media(prefers-reduced-motion:no-preference){.thumb canvas,.swatch{transition:transform .3s}.pick:hover canvas{transform:scale(1.05)}}
`;

  function studio(c, {esc, safeHref, jsonForScript, head}) {
    const kind=c.field, d=catalog[kind], en=c.lang==='en';
    const local=(fa,english)=>en?english:fa;
    const labels=en?d.names:d.styles;
    const colors=c.finishes.map(({color:hex,name},i)=>{
      const title=name||(en?d.shades:d.swatches)?.[i]||local('رنگ ','Colour ')+(i+1);
      return `<button class="swatch" style="--color:${hex}" data-color="${i}" aria-label="${esc(title)}" title="${esc(title)}"></button>`;
    }).join('');
    const styles=labels.map((label,i)=>`<button class="style" data-style="${i}">${label}</button>`).join('');
    function icon(path) {
      return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
    }
    const prints=kind==='scarf' ? `
      <div class="prints">
        <span>${local('طرح پارچه','Pattern')}</span>
        <div class="print-choices">
        ${local(['ساده','خال‌دار','چهارخانه','ترنج','عکس پارچه'],['Plain','Dots','Check','Rosette','Fabric photo']).map((name,i)=>
          `<button data-print="${i}" aria-pressed="${i===0}" title="${name}" aria-label="${name}">${i===4 ? icon('M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6')+name : '<i aria-hidden="true"></i>'}</button>`
        ).join('')}
        </div>
      </div>
      <input hidden type="file" id="fabric-file" accept="image/png,image/jpeg,image/webp">
      <div id="print-options" hidden>
        <label for="print-scale">${local('اندازهٔ نقش','Pattern size')}</label>
        <input type="range" min="1" max="12" value="6" id="print-scale">
      </div>
      <small id="print-error" role="alert" hidden>${local('عکس باز نشد. یک فایل PNG، JPG یا WebP تا ۸ مگابایت انتخاب کنید.','Unable to open. Choose a PNG, JPG or WebP up to 8 MB.')}</small>` : '';
    const mark=icon('M12 22 Q3 18 12 2 Q21 18 12 22Z M12 22 Q0 22 2 7 Q13 9 12 22Z M12 22 Q24 22 22 7 Q11 9 12 22Z');
    const cards=c.items.slice(0,3).map((item,i)=>{
      const image=item.image?`<img loading="lazy" alt="" src="${esc(safeHref(item.image))}">`:'<canvas aria-hidden="true"></canvas>';
      return `<button class="pick" data-pick="${i}"><span class="thumb">${image}</span>
        <b>${esc(item.name===d.products[i]?local(item.name,labels[i]):item.name)}</b>
        <small>${[item.blend===d.styles[i]?'':item.blend,item.desc,item.meta,item.price,item.badge].filter(Boolean).map(esc).join(' · ')}</small></button>`;
    }).join('');
    const intro=c.overlays.flat().join(' ');
    const title=c.heroTitle===d.heroTitle?local(c.heroTitle,d.en):c.heroTitle;
    const linkText=local('مجموعه','Collection');
    const back=local('بازنشانی','Reset');
    const config=jsonForScript({colors:c.finishes.map(f=>f.color),picks:d.picks,stage:d.stage});
    const links=c.footerLinks.filter(l=>safeHref(l.href)!=='#top').map(l=>`<a href="${esc(safeHref(l.href))}">${esc(l.label)}</a>`).join(' ');
    return `<!DOCTYPE html>
<html lang="${en?'en':'fa'}" dir="${en?'ltr':'rtl'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)}</title><meta name="description" content="${esc(c.description)}">
${head}
<style>:root{--bg:${c.theme.bg};--ink:${c.theme.fg};--stage:${d.stage};--accent:${c.theme.accent};--line:color-mix(in srgb,var(--ink) 18%,transparent)}${css}</style>
</head><body id="top" class="${kind}">
<header><a class="logo" href="#top">${mark}${esc(c.brand)}</a>
<nav><a href="#studio">${local('استودیوی سه‌بعدی','3D Studio')}</a>${cards?`<a href="#collection">${linkText}</a>`:''}</nav>
<span class="serial">${c.fieldLabel===d.label?d.series:esc(c.fieldLabel)} &nbsp; / &nbsp; 01</span></header>
<main>
<section id="studio">
<div class="stage"><span class="degree">360°</span>
<canvas id="model" width="520" height="520" tabindex="0" role="img"></canvas>
<div class="toolbar">
<button id="prev" aria-label="${local('چرخش به چپ','Rotate left')}">${icon('M14 6l-6 6 6 6')}</button>
<span>${local('برای چرخش بکشید','Drag to rotate')}</span>
<button id="next" aria-label="${local('چرخش به راست','Rotate right')}">${icon('M10 6l6 6-6 6')}</button>
</div></div>
<div class="panel">
<span class="kicker">${d.series}</span>
<h1>${esc(title)}</h1>
<p class="intro">${esc(intro===d.sub?local(d.sub,d.hint):intro)}</p>
<noscript>${local('برای نمایش مدل سه‌بعدی، جاوااسکریپت را فعال کنید.','Enable JavaScript to view the model.')}</noscript>
<div class="options"><div class="row"><span>${kind==='scarf'?local('انتخاب پارچه','Fabric'):local('رنگ بدنه','Finish')}</span>
<span id="finish" aria-live="polite"></span></div><div class="swatches">${colors}</div>${prints}</div>
<div class="options"><div class="row">${local(d.group,d.groupEn)}</div><div class="styles">${styles}</div></div>
<div class="actions"><button class="cta" id="download">${icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}${local('ذخیره تصویر','Save image')}</button>
<button class="reset" id="reset" aria-label="${back}" title="${back}">${icon('M3 11a9 9 0 1 1 2 7M3 4v7h7')}</button></div>
</div></section>
${cards?`<section id="collection"><span class="kicker">${esc(c.eyebrow===d.label?local(d.label,d.series):c.eyebrow)}</span>
<h2>${esc(c.collectionTitle===d.collectionTitle?local(d.collectionTitle,'Explore the collection'):c.collectionTitle)}</h2><div class="grid">${cards}</div></section>`:''}
</main>
<footer><span>© ${esc(c.year)} · ${esc(c.brand)} · ${esc(c.footerNote)}</span>${links}<a href="#top">${local('بازگشت به بالا','Back to top')} ↑</a></footer>
<script>(${controls.toString()})(${jsonForScript(kind)},${config},${modelFor.toString()},${paint.toString()},${kind==='scarf'?fabricControls.toString():'null'});</script>
</body></html>`;
  }

  return { catalog, preset, studio, modelFor, paint };
});
