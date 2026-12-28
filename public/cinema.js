/* A template is a subject, a composition and a camera/interaction.
 * IDs are stable across sorting, translations, language and palette changes. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./concepts'), require('./scene-models'), require('./studios'));
  } else root.Cinema = factory(root.CineConcepts, root.CineModels, root.CineStudios);
})(typeof self !== 'undefined' ? self : this, function (concepts, models, studios) {
  'use strict';
  const layouts = {
    split: ['دو قاب','Split screen'],
    poster: ['پوستر','Poster'],
    editorial: ['مجله','Editorial'],
    arch: ['طاق','Arch'],
    tiles: ['شبکه‌ای','Mosaic'],
    orbit: ['مداری','Orbital']
  };
  const motions = {
    turn: ['چرخش ۳۶۰°','Turntable','برای چرخش بکشید','Drag to rotate'],
    light: ['نورپردازی','Studio light','جهت نور را عوض کنید','Move the light'],
    macro: ['نمای نزدیک','Close-up','جزئیات را بزرگ کنید','Zoom into the details'],
    wipe: ['مقایسه','Compare','دو نما را مقایسه کنید','Compare the views'],
    scroll: ['روایت اسکرولی','Scroll story','با پیمایش، زاویه را تغییر دهید','Scroll to change perspective']
  };
  // The order also defines the first curated group of gallery covers.
  const fields = {
    scarf: ['شال و روسری','Drapery','پرنیان','Parnian','#a35062'],
    lighting: ['نور و روشنایی','Light','فروغ','Forough','#e4aa65'],
    jewelry: ['جواهرات','Jewelry','زرین','Zarin','#e9ba79'],
    ceramics: ['سفال و سرامیک','Clay','خاک','Khaak','#be744b'],
    tech: ['فناوری','Tech','مدار','Madar','#85acf8'],
    perfume: ['عطر و زیبایی','Scent','رایحه','Rayeheh','#cc9965'],
    coffee: ['قهوه و کافه','Coffee','بُن','Bon','#ad704a'],
    realestate: ['معماری و املاک','Spaces','رواق','Ravaq','#ad8a70'],
    objects: ['هنر و مجسمه','Forms','فرم','Forma','#a18bd7'],
    tea: ['چای و دمنوش','Tea','برگ','Barg','#82a984'],
    restaurant: ['رستوران','Dining','نمک','Namak','#dc775e'],
    fashion: ['مد و پوشاک','Fashion','تار','Taar','#ae7e91'],
    tables: ['مبلمان و دکور','Living','چوبین','Choobin','#9a674a'],
    fitness: ['ورزش','Fitness','توان','Tavan','#a6ca53'],
    clinic: ['سلامت و درمان','Care','نفس','Nafas','#5ca1a8'],
    flacon: ['شیشهٔ عطر','Flacon','شمیم','Shamim','#cb788b']
  };
  // Field-specific collection headings and calls to action in layout order.
  // Each row is [Persian heading, English heading, Persian CTA, English CTA].
  const directions = {
    scarf: [
      ['سه راه برای بستن شال','Three ways to wrap','دیدن مدل‌ها','See the wraps'],
      ['شال در قاب نزدیک','Drapes up close','کشف استایل‌ها','Explore the looks'],
      ['روایت چین و تا','The art of the fold','مرور مدل‌ها','Browse the folds'],
      ['قاب نرم صورت','Framing the face','انتخاب مدل','Choose a wrap'],
      ['کنار هم، چین به چین','Fold by fold','مقایسهٔ مدل‌ها','Compare wraps'],
      ['گردش پارچه روی شانه','Fabric in motion','دیدن فرم‌ها','See the drapes']
    ],
    tea: [
      ['سه انتخاب برای وقت چای','Three teatime picks','دیدن انتخاب‌ها','See the picks'],
      ['چای به سلیقهٔ شما','Tea your way','کشف مجموعه','Explore the range'],
      ['از برگ تا فنجان','From leaf to cup','مرور گزیده‌ها','Browse tea stories'],
      ['قرار عصرانه','An afternoon ritual','دیدن میز چای','See the tea table'],
      ['کنار سینی چای','On the tea tray','انتخاب از مجموعه','Choose a favourite'],
      ['دور میز چای','Around the tea table','گشت در مجموعه','Explore the table']
    ],
    coffee: [
      ['سه انتخاب برای قهوه','Three coffee picks','دیدن گزیده‌ها','See the selection'],
      ['قهوه به وقت شما','Coffee on your time','کشف انتخاب‌ها','Find your pick'],
      ['یادداشت‌های باریستا','Barista notes','مرور گزیده‌ها','Browse the edit'],
      ['گوشهٔ دنج کافه','The café corner','دیدن مجموعه','Visit the corner'],
      ['روی پیشخوان','On the counter','انتخاب از پیشخوان','Browse the counter'],
      ['در مدار قهوه','The coffee circle','گشت در کافه','Explore the picks']
    ],
    perfume: [
      ['سه انتخاب از میز عطر','Three fragrance picks','دیدن گزیده‌ها','See the edit'],
      ['امضای یک رایحه','A signature scent','کشف مجموعه','Discover the range'],
      ['دفتر عطرساز','The perfumer’s journal','مرور انتخاب‌ها','Browse the selection'],
      ['پشت ویترین عطر','The fragrance window','دیدن ویترین','View the display'],
      ['کنار هم روی میز عطر','The scent shelf','دیدن انتخاب‌ها','See the shelf'],
      ['ردی از رایحه','A trail of scent','گشت در مجموعه','Explore the collection']
    ],
    jewelry: [
      ['سه قطعه زیر نور','Three pieces in light','دیدن قطعه‌ها','View pieces'],
      ['درخشش از نزدیک','A closer glint','کشف زیورها','Discover the jewels'],
      ['از دفتر طراح','From the designer’s book','مرور طرح‌ها','Browse designs'],
      ['ویترین زرگر','The jeweller’s window','دیدن ویترین','View the display'],
      ['گزیده‌های جعبهٔ زیور','The jewellery box','انتخاب قطعه','Choose a piece'],
      ['بازی نور و تراش','Light on every edge','دیدن جزئیات','Explore the pieces']
    ],
    realestate: [
      ['سه نگاه به فضا','Three takes on space','دیدن بناها','View buildings'],
      ['خط آسمان','The skyline','کشف پروژه‌ها','Discover projects'],
      ['دفتر معماری','Architecture notes','مرور پروژه‌ها','Browse projects'],
      ['در قاب معماری','Framed architecture','دیدن نمونه‌ها','View the selection'],
      ['حجم‌ها در کنار هم','Forms side by side','مقایسهٔ بناها','Compare buildings'],
      ['گرداگرد بنا','Around the building','انتخاب پروژه','Select a project']
    ],
    restaurant: [
      ['سه پیشنهاد از منو','Three menu picks','دیدن پیشنهادها','See the picks'],
      ['ستاره‌های میز','Stars of the table','کشف منو','Explore the menu'],
      ['به انتخاب سرآشپز','The chef’s selection','مرور انتخاب‌ها','Browse the picks'],
      ['یک میز برای شما','A table for you','دیدن میز','View the table'],
      ['طعم‌ها کنار هم','Flavours side by side','انتخاب از منو','Browse the menu'],
      ['دور میز مزه‌ها','A table of tastes','گشت در منو','Explore the dishes']
    ],
    fitness: [
      ['سه همراه تمرین','Three training essentials','دیدن وسایل','View gear'],
      ['آمادهٔ حرکت','Ready to move','کشف تجهیزات','Explore equipment'],
      ['دفتر تمرین','Training notes','مرور انتخاب‌ها','Browse the edit'],
      ['گوشهٔ تمرین شما','Your training corner','دیدن مجموعه','See the range'],
      ['وسایل تمرین در یک نگاه','Training gear at a glance','مقایسهٔ مدل‌ها','Compare gear'],
      ['در ریتم حرکت','In motion','انتخاب وسیله','Pick your gear']
    ],
    clinic: [
      ['سه موضوع سلامت','Three health topics','دیدن موضوع‌ها','See topics'],
      ['نگاهی به مراقبت','Care in focus','انتخاب موضوع','Choose a topic'],
      ['دفترچهٔ سلامت','Health journal','مرور موضوع‌ها','Browse topics'],
      ['دریچه‌ای به سلامت','A window on health','آشنایی با موضوع‌ها','Explore topics'],
      ['موضوع‌ها در یک نگاه','Topics at a glance','دیدن بخش‌ها','View sections'],
      ['گشتی در دنیای سلامت','Exploring health','دیدن گزیده‌ها','View highlights']
    ],
    tech: [
      ['سه انتخاب فناوری','Three tech picks','مشاهدهٔ مدل‌ها','View models'],
      ['سخت‌افزار زیر نور','Hardware spotlight','کشف دستگاه‌ها','Discover the gear'],
      ['از میز طراح صنعتی','From the design desk','مرور طراحی‌ها','Browse designs'],
      ['ویترین فناوری','The tech showcase','ورود به ویترین','See the showcase'],
      ['دستگاه‌ها کنار هم','Devices side by side','مقایسهٔ مدل‌ها','Compare models'],
      ['سخت‌افزار از هر زاویه','Hardware from every angle','انتخاب مدل','Select a model']
    ],
    fashion: [
      ['سه انتخاب برای استایل شما','Three style picks','دیدن انتخاب‌ها','See the picks'],
      ['در قاب مد','Fashion in focus','کشف استایل‌ها','Explore the looks'],
      ['گزیدهٔ سردبیر مد','The fashion edit','مرور گزیده‌ها','Browse the edit'],
      ['ویترین بوتیک','The boutique window','دیدن ویترین','See the window'],
      ['روی رگال و قفسه','Rack and shelf','دیدن مدل‌ها','Browse the pieces'],
      ['فرم در حرکت','Silhouettes in motion','انتخاب طرح','Pick a design']
    ],
    ceramics: [
      ['سه فرم از دل خاک','Three forms in clay','دیدن فرم‌ها','View forms'],
      ['سفال از نزدیک','Clay up close','کشف سفال‌ها','Explore ceramics'],
      ['از چرخ تا کوره','From wheel to kiln','مرور آثار','Browse the work'],
      ['طاقچهٔ سفال','The pottery shelf','دیدن طاقچه','Explore the shelf'],
      ['هم‌نشینی فرم و لعاب','Glaze meets form','مقایسهٔ طرح‌ها','Compare designs'],
      ['روی چرخ سفالگر','On the potter’s wheel','انتخاب قطعه','Select a piece']
    ],
    lighting: [
      ['سه فرم برای نور','Three forms of light','دیدن چراغ‌ها','View lights'],
      ['چراغ‌ها در کانون توجه','Lighting in focus','کشف مدل‌ها','Explore the lights'],
      ['مطالعهٔ نور و سایه','Studies in light and shade','مرور طرح‌ها','Browse designs'],
      ['در قاب روشنایی','Framing light','دیدن مجموعه','See the range'],
      ['چراغ‌ها کنار هم','Lights side by side','مقایسهٔ چراغ‌ها','Compare lights'],
      ['گردش نور در فضا','Light in the round','انتخاب چراغ','Choose a light']
    ],
    objects: [
      ['سه اثر از یک گالری','Three gallery pieces','دیدن آثار','View works'],
      ['حجم در مرکز قاب','Sculpture in focus','کشف حجم‌ها','Explore forms'],
      ['یادداشت‌های مجسمه‌ساز','Sculptor’s notes','مرور آثار','Browse works'],
      ['تالار مجسمه‌ها','The sculpture hall','دیدن تالار','Visit the hall'],
      ['گفت‌وگوی فرم‌ها','Forms in dialogue','دیدن ترکیب‌ها','View compositions'],
      ['گرداگرد حجم','Sculpture in the round','انتخاب اثر','Select a work']
    ],
    tables: [
      ['سه میز برای خانه','Three tables for home','مشاهدهٔ میزها','See the tables'],
      ['میز در مرکز اتاق','The centrepiece','کشف طرح‌ها','Discover designs'],
      ['از دفتر طراح مبلمان','Furniture design notes','مرور مدل‌ها','Browse the tables'],
      ['گوشه‌ای برای میز','A place for a table','دیدن مجموعه','View the collection'],
      ['سطح و پایه در کنار هم','Tops and bases','مقایسهٔ میزها','Compare tables'],
      ['دور تا دور میز','Around the table','انتخاب میز','Choose a table']
    ],
    flacon: [
      ['سه طرح برای شیشهٔ عطر','Three bottle designs','دیدن شیشه‌ها','View bottles'],
      ['شیشه در نور','Glass in the spotlight','کشف فرم‌ها','Explore the shapes'],
      ['دفتر طراحی شیشه','Glass design journal','مرور طرح‌ها','Browse designs'],
      ['ویترین شیشه‌ها','The flacon showcase','دیدن ویترین','View the showcase'],
      ['بطری‌ها کنار هم','Bottles side by side','مقایسهٔ مدل‌ها','Compare bottles'],
      ['بازتاب در شیشه','Reflections in glass','انتخاب شیشه','Choose a bottle']
    ]
  };
  const palettes = [
    ['#21151a','#fcf1e4','#f8c5b9','#69323e'],
    ['#f3ebdf','#362b20','#8d4530','#d8bba2'],
    ['#111817','#f7f4d8','#d1dd86','#455449'],
    ['#e6e7f8','#242333','#584399','#b9afdc'],
    ['#1c1830','#faf6ff','#d2bcff','#524077'],
    ['#e6e9dc','#243329','#415d35','#afbea6'],
    ['#0f171f','#f0f6ff','#a2d4f5','#324f69'],
    ['#f9e5de','#552c32','#963341','#dca29a'],
    ['#1d1611','#fff4df','#ffc786','#6e4c32'],
    ['#edeae6','#23211d','#70533b','#c4beb4']
  ];
  const layoutsList = Object.keys(layouts), motionsList = Object.keys(motions);
  const list = [], byId = new Map();
  const idFor = (field,variant,layout,motion) =>
    [field,String(variant+1).padStart(2,'0'),layout,motion].join('-');
  // Traverse the product in a different order for each field. Consecutive
  // covers mix subjects and layouts even with a single field selected.
  for (let step=0;step<10*layoutsList.length*motionsList.length;step++) {
    Object.keys(fields).forEach((field,index)=>{
      const variant=step%10;
      const group=Math.floor(step/10);
      const layout=layoutsList[(index+variant+group)%layoutsList.length];
      const motion=motionsList[(index+variant+Math.floor(group/layoutsList.length))%motionsList.length];
      const id=idFor(field,variant,layout,motion);
      const entry={id,field,variant,layout,motion};
      list.push(entry);
      byId.set(id,entry);
    });
  }
  // Pair each lead with two supporting objects from the same field. A new
  // layout changes the second object, a new interaction changes the third.
  function cast({variant,layout,motion}) {
    const offset=layoutsList.indexOf(layout)+1;
    const last=(offset+motionsList.indexOf(motion))%9+1;
    return [variant,(variant+offset)%10,(variant+last)%10];
  }
  function lookup(id) { return byId.get(id); }
  function defaults(id,lang='fa') {
    const entry=lookup(id);
    if (!entry) throw new Error('Unknown cinematic template');
    const {field,variant,layout,motion}=entry, en=lang==='en'?1:0;
    const f=fields[field], topics=concepts[field], topic=topics[variant];
    const l=layoutsList.indexOf(layout);
    const direction=directions[field][l];
    const palette=(Object.keys(fields).indexOf(field)*7 + variant*3 + l + motionsList.indexOf(motion)*5)%palettes.length;
    const [bg,fg,accent]=palettes[palette];
    return {
      template:id,field,lang,brand:f[2+en],fieldLabel:f[en],heroTitle:topic[en],
      description:topic[2+en],overlays:[[topic[2+en]]],palette,
      eyebrow:en?'Selection':'گزیده‌ها',collectionTitle:direction[en],
      shopLabel:direction[2+en],
      items:cast(entry).map(n=>{
        const t=topics[n];
        return {name:t[en],desc:t[2+en]};
      }),
      footerNote:en?'All rights reserved.':'همهٔ حقوق محفوظ است.',
      footerLinks:[],bg,fg,accent,finish:f[4]
    };
  }

  // This function runs inside a downloaded page. It must stay independent
  // of the builder, remote assets, and other templates in the library.
  function play(config, model, paint, playTrail) {
    const {field,variant,mode,finish,preview} = config;
    const $=selector=>document.querySelector(selector);
    const canvas=$('#product'), slider=$('#dial'), stage=$('.stage');
    let meshes=model(field,variant), angle=config.yaw, active=0;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resolution=()=>preview?340:Math.min(1040,Math.max(460,Math.round(canvas.clientWidth*1.8)));
    function draw(target, shape, position, size, light=0){
      paint(target,shape,position,finish,field,size,0,null,light);
    }
    const back=$('#reverse');
    function views(){
      if(back) draw(back,meshes,angle+config.reverse,resolution());
      document.querySelectorAll('.detail').forEach((c,i)=>draw(c,meshes,angle+(i?1.65:-.9),preview?130:300));
    }
    let pending,settle;
    function update(fast=false){
      const v=Number(slider.value)/100;
      stage.style.setProperty('--pos',v*100+'%');
      let yaw=angle, light=0;
      if(mode==='turn') yaw+=(v-.5)*Math.PI*2;
      if(mode==='scroll') yaw+=v*Math.PI*1.6;
      if(mode==='light') light=(v-.5)*Math.PI*2;
      if(mode==='macro') canvas.style.transform='scale('+(1+v*1.65)+')';
      if(mode==='scroll') {
        canvas.style.transform='scale('+(1+.22*Math.sin(Math.PI*v))+')';
        $('.story').style.setProperty('--progress',v*100+'%');
      }
      if(fast && (mode==='wipe'||mode==='macro'))return;
      draw(canvas,meshes,yaw,fast?300:resolution(),light);
    }
    // Introductory camera moves are short and stop on interaction. The
    // slider and the camera share one value, including during playback.
    const playButton=$('#play');
    let clip;
    function stop(){
      if(!clip)return;
      cancelAnimationFrame(clip);
      clip=0;
      playButton.setAttribute('aria-pressed','false');
      update();
    }
    function animate(){
      if(clip){stop();return;}
      const start=performance.now(),base=Number(slider.defaultValue);
      playButton.setAttribute('aria-pressed','true');
      const frame=now=>{
        const t=Math.min(1,(now-start)/4250);
        const smooth=0.5-0.5*Math.cos(Math.PI*t);
        const curve=Math.sin(smooth*Math.PI);
        const position={
          turn:50+49*Math.sin(smooth*Math.PI*2)*curve,
          macro:base+57*curve,
          light:50-50*Math.sin(smooth*Math.PI*2),
          wipe:50+49*Math.sin(smooth*Math.PI*2),
          scroll:80*curve
        };
        slider.value=position[mode];
        update(true);
        if(t===1)stop();
        else clip=requestAnimationFrame(frame);
      };
      clip=requestAnimationFrame(frame);
    }
    function change(v){
      stop();
      slider.value=Math.round(Math.max(0,Math.min(100,v)));
      cancelAnimationFrame(pending);
      pending=requestAnimationFrame(()=>update(true));
      clearTimeout(settle);
      settle=setTimeout(()=>update(),140);
    }
    views();update();
    if (preview) return;
    const refreshTrail=playTrail((target,yaw,size,light)=>draw(target,meshes,yaw,size,light));
    playButton.onclick=animate;
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    slider.oninput=()=>change(slider.value);
    let pointer;
    stage.onpointerdown=e=>{
      if(!e.isPrimary) return;
      stage.setPointerCapture(e.pointerId);
      pointer=[e.clientX,Number(slider.value)];
    };
    stage.onpointermove=e=>{
      if(!pointer || !e.isPrimary)return;
      change(pointer[1]+(e.clientX-pointer[0])*100/stage.clientWidth);
    };
    stage.onlostpointercapture=()=>{pointer=null;};
    $('#reset').onclick=()=>change(slider.defaultValue);
    if (mode==='scroll'&&!still) {
      const story=$('.story');
      window.addEventListener('scroll',()=>{
        const r=story.getBoundingClientRect();
        if(r.bottom>0 && r.top<=innerHeight) change(-100*r.top/Math.max(innerHeight*.55,r.height-innerHeight));
      },{passive:true});
    }
    const cards=[...document.querySelectorAll('.item')];
    function choose(i) {
      stop();
      active=i;
      const button=cards[i];
      meshes=model(field,config.cast[i]);
      refreshTrail();
      $('#title').textContent=i?button.querySelector('strong').textContent:config.title;
      canvas.setAttribute('aria-label',$('#title').textContent);
      $('#copy').textContent=i?button.querySelector('.desc').textContent:config.copy;
      cards.forEach((card,n)=>card.setAttribute('aria-pressed',n===i));
      $('#num').textContent=String(i+1).padStart(2,'0');
      views();update();
    }
    cards.forEach((b,i)=>{
      const thumbnail=b.querySelector('canvas');
      if(thumbnail) {
        const render=()=>draw(thumbnail,model(field,config.cast[i]),-.38,410);
        if('IntersectionObserver' in window){
          const io=new IntersectionObserver(entries=>{
            if(entries[0].isIntersecting){render();io.disconnect();}
          },{rootMargin:'200px'});
          io.observe(thumbnail);
        }else render();
      }
      b.onclick=()=>{
        choose(i);
        $('#top').scrollIntoView({behavior:still?'instant':'smooth'});
        slider.focus({preventScroll:true});
      };
    });
    document.querySelectorAll('[data-step]').forEach(b=>{
      b.onclick=()=>choose((active+Number(b.dataset.step)+cards.length)%cards.length);
    });
  }

  const style=`
*{box-sizing:border-box}
html{scroll-behavior:smooth;overflow-x:clip}
body{margin:0;overflow-x:clip;background:var(--bg);color:var(--fg);font:16px/1.75 Vazirmatn,Tahoma,sans-serif;overflow-wrap:anywhere;--rule:color-mix(in srgb,var(--fg) 20%,transparent)}
a,button{color:inherit;text-decoration:none;cursor:pointer;font:inherit}
button{border:none;background:none;padding:0}a:hover{text-decoration:underline}
:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
.wrap{width:min(90%,1450px);margin:auto}
header,nav,.row,.controls,footer,.brand,.steps,.cta{display:flex;align-items:center;gap:22px}
header,.row,footer{justify-content:space-between}
header{min-height:80px;border-bottom:1px solid var(--rule);font-size:15px;position:relative;z-index:3}
.brand{font-size:24px;gap:11px;font-weight:700;line-height:1.3}
.mark{display:inline-block;width:27px;height:27px;border:6px double currentColor;border-radius:50% 0 50% 50%;transform:rotate(45deg);flex:none;color:var(--accent)}
.tag,.index,.huge,.latin{font-family:Georgia,serif;direction:ltr;line-height:1}
.tag{display:inline-block;color:var(--accent);font-style:italic;font-size:clamp(22px,2.1vw,40px)}
.index{letter-spacing:.18em;font:13px/1.2 monospace;text-transform:uppercase}
.hero{display:grid;align-items:center;grid-template-columns:1fr 1.12fr;gap:6%;min-height:calc(100svh - 80px);position:relative;padding:3.7vh 0 6vh;isolation:isolate}
.copy{position:relative;z-index:2;min-width:0}
h1,h2,p{margin:0}
h1{font-size:clamp(38px,5.5vw,100px);font-weight:700;line-height:1.32;margin:18px 0;text-wrap:balance}
[lang=en] h1,[lang=en] h2{font-family:Georgia,serif;font-weight:400;line-height:1.08;letter-spacing:-.045em}
#copy{opacity:.83;font-size:clamp(16px,1.36vw,23px);max-width:46ch;line-height:1.95}
.cta{background:var(--fg);color:var(--bg);display:inline-flex;margin-top:30px;padding:13px 25px;border-radius:40px;font-weight:600;max-width:100%}
.cta span{font:22px/1 Arial}
.art{position:relative;min-width:0}
.stage{position:relative;isolation:isolate;display:grid;place-items:center;overflow:hidden;background:radial-gradient(ellipse at 38% 30%,#ffffff50,transparent 64%),linear-gradient(135deg,var(--stage),color-mix(in srgb,var(--stage) 76%,#201b23));border-radius:24px;--pos:50%}
.stage:before{content:'';position:absolute;bottom:5%;left:20%;width:60%;height:6%;border-radius:50%;background:#160c1244;filter:blur(14px);z-index:-1}
.stage canvas{display:block;grid-area:1/1;width:min(100%,66svh);aspect-ratio:1;touch-action:pan-y;cursor:ew-resize;filter:drop-shadow(8px 19px 16px #120f182b)}
.stage{touch-action:pan-y;cursor:ew-resize}
.wipe .stage{grid-template-columns:minmax(0,1fr)}
.wipe .view{grid-area:1/1;display:grid;place-items:center;width:100%;pointer-events:none}
.wipe .front{clip-path:inset(0 calc(100% - var(--pos)) 0 0)}
.wipe .back{clip-path:inset(0 0 0 var(--pos))}
.wipe .stage:after{content:'';position:absolute;left:var(--pos);top:0;height:100%;width:2px;background:#fff9;pointer-events:none}
.light .stage{background:radial-gradient(ellipse at var(--pos) 25%,#ffffffbc,transparent 57%),var(--stage)}
.controls{gap:12px;margin:16px auto 0;min-height:38px;max-width:500px;font-size:14px;padding:0 7px}
.controls label{white-space:normal;flex-shrink:0;max-width:52%}
#dial{width:100%;min-width:48px;cursor:ew-resize;accent-color:var(--accent);direction:ltr}
#reset,#play,.steps button{width:40px;height:40px;flex:none;border-radius:50%;border:1px solid var(--rule);font:21px/1 Arial}
#play svg{width:17px;height:17px;fill:currentColor;vertical-align:middle}
#play[aria-pressed=true] .go,#play[aria-pressed=false] .pause{display:none}
[dir=rtl] .steps{justify-content:flex-end}
.steps{margin-top:28px;gap:10px}.steps span{font:italic 22px Georgia;color:var(--accent)}
.details,.huge{display:none}
.poster .hero{grid-template-columns:1fr;gap:0;align-content:center;text-align:center}
.poster .art{grid-row:1;isolation:isolate}
.poster .stage{background:radial-gradient(closest-side,var(--stage),transparent 98%);border-radius:0}
.poster .stage canvas{width:min(58svh,54vw)}
.poster .huge{display:block;white-space:nowrap;position:absolute;font-size:min(var(--headline),29svh);font-weight:bold;top:39%;left:50%;letter-spacing:-.064em;transform:translate(-50%,-50%);text-transform:uppercase;color:var(--accent);z-index:-1;opacity:.75}
.poster h1{font-size:clamp(34px,4vw,80px);margin:6px auto}.poster #copy,.poster .steps{margin:auto;justify-content:center}
.poster .tag{display:none}.poster .controls{margin-top:3px}.poster .cta,.poster .steps{margin-top:13px}
.editorial header{border-bottom:3px double var(--fg)}
.editorial .hero{grid-template-columns:1.2fr 1fr;gap:4%}
.editorial .art,.tiles .art{grid-column:1;grid-row:1}
.editorial .stage{border-radius:0}
.editorial h1{font-weight:400;font-size:clamp(42px,6vw,115px);border-block:1px solid var(--fg);padding-block:24px}
.editorial .cta{border-radius:0}
.editorial .copy:before{content:'N°';font:italic 6vw Georgia;opacity:.32;display:block;line-height:1.15;margin-bottom:18px}
.arch .hero{grid-template-columns:1fr 1fr;gap:10%}
.arch .stage{border-radius:48% 48% 6px 6px;outline:1px solid var(--rule);outline-offset:9px;padding-top:7%}
.arch .controls{margin-top:26px}
.arch .copy{text-align:center}
.arch .hero .steps,.poster .hero .steps{justify-content:center}
.arch .tag:before,.arch .tag:after{content:'✧';margin:0 12px;font-style:normal}
.arch .cta{background:transparent;color:inherit;border:1px solid currentColor}
.tiles .hero{gap:14px;grid-template-columns:1.25fr 1fr;grid-template-rows:auto auto;align-items:stretch}
.tiles .art{grid-row:1 / 3;grid-column:1;display:flex;flex-direction:column}
.tiles .stage{flex:1}
.tiles .copy{grid-area:1 / 2;background:color-mix(in srgb,var(--fg) 6%,var(--bg));border:1px solid var(--rule);border-radius:24px;padding:clamp(22px,3vw,54px)}
.tiles h1{font-size:clamp(36px,4vw,74px)}
.tiles .details{grid-area:2 / 2;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.detail{border-radius:22px;width:100%;display:block;aspect-ratio:1.38;object-fit:contain;background:var(--stage)}
.detail:last-child{background:color-mix(in srgb,var(--stage) 44%,var(--bg))}
.orbit{background:radial-gradient(ellipse 52vw 72vh at 28% 37vh,var(--stage),var(--bg))}
.orbit .hero{grid-template-columns: .9fr 1.25fr;gap:3%}
.orbit .stage{background:transparent;border-radius:50%;border:1px solid var(--rule);aspect-ratio:1}
.orbit .art:before,.orbit .art:after{content:'';border:1px solid var(--rule);position:absolute;width:109%;height:35%;transform:rotate(-28deg);border-radius:100%;top:27%;left:-5%;pointer-events:none;z-index:-1}
.orbit .art:after{transform:rotate(28deg)}
.orbit .stage canvas{width:85%}
.orbit h1{color:var(--accent)}
.collection{border-top:1px solid var(--rule);padding:80px 0}
.collection h2{font-size:clamp(30px,4vw,72px);margin:8px 0 32px;line-height:1.4}
.items{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:25px}
.item{text-align:start;align-self:start;line-height:1.7;min-width:0}
.media{display:grid;place-items:center;background:color-mix(in srgb,var(--stage) 65%,var(--bg));border-radius:20px;overflow:hidden;margin-bottom:14px;position:relative}
.media canvas,.media img{display:block;width:100%;aspect-ratio:1.14;object-fit:contain}
.media img{object-fit:cover}
.item strong{font-size:21px}.item small,.desc{display:block;opacity:.78}
.item[aria-pressed=true] .media{outline:2px solid var(--accent);outline-offset:4px}
.editorial .items,.orbit .items{grid-template-columns:1fr}
.editorial .item,.orbit .item{display:grid;grid-template-columns:1fr 2fr;align-items:center;gap:6%;border-bottom:1px solid var(--rule);padding-block:18px}
.editorial .media{border-radius:0}.orbit .media{border-radius:120px}
.arch .media{border-radius:45% 45% 0 0}
.poster .item:nth-child(2){margin-top:44px}
footer{font-size:14px;padding-block:32px;border-top:1px solid var(--rule);flex-wrap:wrap}
@media(min-width:761px) and (prefers-reduced-motion:no-preference){
 .scroll .story{height:205svh}
 .scroll .hero{position:sticky;top:0}
 .scroll .hero:after{content:'';position:absolute;bottom:1vh;height:2px;background:var(--accent);width:var(--progress,0%)}
}
@media(prefers-reduced-motion:no-preference){
 .hero .copy{animation:enter .64s both}
 .hero .stage{animation:appear .8s both}
 .poster .huge{animation:letters 1.25s both}
 .editorial h1{animation:reveal 1s both}
 .arch .stage{animation:raise 1s both}
 .tiles .detail{animation:enter .8s .2s both}
 .tiles .detail:last-child{animation-delay:.36s}
 .orbit .art:before{animation:track 1.6s both}
 @keyframes letters{from{opacity:0;letter-spacing:.16em}}
 @keyframes reveal{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0)}}
 @keyframes raise{from{opacity:0;transform:translateY(45px);border-radius:20%}}
 @keyframes track{from{opacity:0;transform:rotate(0deg)}}
 .item:hover canvas{transform:scale(1.05)}
 .item canvas{transition:transform .4s}
 @keyframes enter{from{opacity:0;transform:translateY(25px)}to{opacity:1;transform:none}}
 @keyframes appear{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:none}}
}
@media(max-width:760px){
 header{min-height:68px;font-size:13px;gap:10px}nav{gap:12px}
 .brand{font-size:19px;gap:6px}.mark{width:20px;height:20px;border-width:4px}
 header .index{display:none}
 body .hero{display:flex!important;flex-direction:column;gap:24px!important;padding:35px 0 48px;min-height:auto}
 .hero .art{order:-1;width:100%}.stage canvas,.poster .stage canvas{width:min(88%,47svh)}
 .orbit .stage,.arch .stage{width:min(90%,44svh);margin:auto}
 .orbit .art:before,.orbit .art:after{width:97%;left:1.5%}
 .poster .huge{font-size:min(var(--headline),19vw);top:37%}
 .hero .copy{width:100%}.hero h1{font-size:clamp(32px,9vw,58px);margin:10px 0}
 .hero .cta,.steps{margin-top:18px}.controls{margin-top:12px;font-size:12px;gap:7px;padding:0}.controls label{max-width:42%}#play,#reset{width:34px;height:34px}
 .hero .details{width:100%}
 .collection{padding:42px 0}.items{grid-template-columns:1fr;gap:32px}
 .poster .item:nth-child(2){margin:0}
 .editorial .item,.orbit .item{grid-template-columns:1fr 1.5fr}
 .editorial .copy:before{display:none}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
`;

  function render(c, {esc,safeHref,jsonForScript,head},preview=false) {
    const entry=lookup(c.template);
    const {field,layout,variant,motion}=entry;
    const en=c.lang==='en', lang=en?'en':'fa';
    const local=(fa,english)=>en?english:fa;
    const model=studios.catalog[field] ? studios.modelFor : models.modelFor;
    const copies=c.overlays.flat().join(' ');
    const composition=layoutsList.indexOf(layout);
    const config={field,variant,mode:motion,finish:c.finish,preview,title:String(c.heroTitle),copy:copies,
      cast:cast(entry),yaw:[-.38,.15,-.52,.32,-.2,.54][composition],
      reverse:[2.25,Math.PI,-1.55,1.65,2.7,-2.1][composition]};

    const angles=motion==='macro'?10:motion==='scroll'?0:50;
    const heading=fields[field][1];
    const numbers=String(variant+1).padStart(2,'0');
    const palette=palettes[c.palette];
    const {accent,bg,fg}=c.theme;
    const cards=preview?'':c.items.slice(0,3).map((it,i)=>{
      const image=it.image ? `<img alt="" loading="lazy" src="${esc(safeHref(it.image))}">`:'<canvas aria-hidden="true" width="410" height="410"></canvas>';
      return `<button class="item" aria-pressed="${i===0}"><span class="media">${image}</span>
      <span><strong>${esc(it.name)}</strong><span class="desc">${esc(it.desc)}</span>
      <small>${[it.blend,it.price,it.meta,it.badge].filter(Boolean).map(esc).join(' · ')}</small></span></button>`;
    }).join('');
    const contact=c.footerLinks.find(l=>safeHref(l.href)!=='#top');
    const links=c.footerLinks.map(l=>`<a href="${esc(safeHref(l.href))}">${esc(l.label)}</a>`).join('');
    return `<!DOCTYPE html>
<html lang="${lang}" dir="${en?'ltr':'rtl'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.title)}</title><meta name="description" content="${esc(c.description)}">
${head}
<style>:root{--bg:${bg};--fg:${fg};--accent:${accent};--stage:${palette[3]};--headline:${Math.min(22,124/heading.length)}vw}${style}${preview?'':studios.trailCSS}
${preview?'*{animation:none!important}body{overflow:hidden}header{min-height:66px}.hero{padding-block:2vh}.poster .stage canvas{width:min(48svh,44vw)}.poster #copy,.poster .cta,.poster .steps{display:none}':''}</style>
</head>
<body class="${layout} ${motion}" id="top">
<header class="wrap"><a class="brand" href="#top"><i class="mark"></i>${esc(c.brand)}</a>
<span class="index">${heading} &nbsp; / &nbsp; ${numbers}</span>
<nav>${preview?'':`<a href="#trail">${local('روایت','Story')}</a>`}${c.items.length?`<a href="#collection">${esc(c.eyebrow)}</a>`:''}${contact?`<a href="${esc(safeHref(contact.href))}">${esc(contact.label)}</a>`:`<a href="#contact">${local('دربارهٔ ما','About')}</a>`}</nav></header>
<main>
<div class="wrap story"><section class="hero">
<div class="copy">
<span class="tag">${heading} &nbsp; / &nbsp; ${numbers}</span>
<h1 id="title" aria-live="polite">${esc(c.heroTitle)}</h1>
<p id="copy">${esc(copies)}</p>
<a class="cta" href="${c.items.length?'#collection':'#contact'}">${esc(c.shopLabel)} <span aria-hidden="true">${en?'→':'←'}</span></a>
${c.items.length>1?`<div class="steps" dir="ltr"><button data-step="-1" aria-label="${local('قبلی','Previous')}">←</button><span id="num">01</span><button data-step="1" aria-label="${local('بعدی','Next')}">→</button></div>`:'<span hidden id="num"></span>'}
</div>
<div class="art">
<div class="stage">
${motion==='wipe'?'<div class="view front">':''}
<canvas id="product" width="600" height="600" role="img" aria-label="${esc(c.heroTitle)}"></canvas>
${motion==='wipe'?'</div><div class="view back"><canvas id="reverse" width="600" height="600" aria-hidden="true"></canvas></div>':''}
</div>
<div class="huge" aria-hidden="true">${heading}</div>
<div class="controls"><label for="dial">${motions[motion][en?3:2]}</label><button id="play" aria-pressed="false" aria-label="${local('پخش یا توقف حرکت','Play or pause motion')}" title="${local('پخش یا توقف حرکت','Play or pause motion')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M6 3v18l15-9Z"/><path class="pause" d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg></button><input id="dial" type="range" step="0.1" min="0" max="100"  value="${angles}"><button id="reset" aria-label="${local('بازنشانی نما','Reset view')}">↺</button></div>
</div>
${layout==='tiles'?'<div class="details" aria-hidden="true"><canvas class="detail"></canvas><canvas class="detail"></canvas></div>':''}
</section></div>
${preview?'':studios.trail(field,en,!!cards)}
${cards?`<section class="wrap collection" id="collection"><span class="tag">${esc(c.eyebrow)}</span><h2>${esc(c.collectionTitle)}</h2><div class="items">${cards}</div></section>`:''}
</main>
<footer class="wrap" id="contact"><span>© ${esc(c.year)} · ${esc(c.brand)} · ${esc(c.footerNote)}</span>${links||esc(c.description)}<a href="#top">${local('بازگشت به بالا','Back to top')} ↑</a></footer>
<script>(${play.toString()})(${jsonForScript(config)},${model.toString()},${studios.paint.toString()},${preview?'null':studios.playTrail.toString()});</script>
</body></html>`;
  }
  return {fields,layouts,motions,palettes,list,lookup,idFor,defaults,render};
});
