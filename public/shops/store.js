(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const all=selector=>[...document.querySelectorAll(selector)];
  const fa=n=>Number(n).toLocaleString('fa-IR');
  const price=n=>fa(n)+' تومان';
  const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shops={
    silk:{
      brand:'پرنیان',word:'SOIE',title:'روسری و شال',theme:['#061917','#112a28','#ecc88e','#145954'],
      series:'THE SILK EDIT',collection:'نقشی برای هر روز',try:'پرو روی مدل',action:'اتاق پرو',tour:'در گالری ابریشم',
      stops:['ورودی گالری','شال‌های سبک','روسری‌های ساتن'],
      story:[
        ['MAISON DE SOIE','روایتی از','ابریشم','از پیچ‌وتاب یک بته‌جقه تا قابی که دور چهره می‌نشیند.'],
        ['THE WEAVE','باد میان','تار و پود','با هر چین، رگه‌های طلایی پارچه در نور پیدا و پنهان می‌شوند.'],
        ['THE FITTING','یک چهره،','شش روایت','میان نقش‌ها ورق بزنید. برای دیدن هر شش طرح روی دو چهره، به اتاق پرو بروید.']
      ],
      items:[
        ['ترنج','سبز نفتی با بته‌جقه‌های طلایی',1280000],['نسترن','گل‌های شیری روی زمینهٔ صورتی',1050000],
        ['کاشان','نقش کاشی‌های لاجوردی روی عاجی',1390000],['انار','ساتن زرشکی با حاشیهٔ طلایی',1170000],
        ['خورشید','آبی سیر با شمسه‌های مسی',1450000],['شن','ساتن شامپاینی با خطوط مشکی',1190000]
      ],
      sizes:['۹۰ × ۹۰','۱۱۰ × ۱۱۰','۱۴۰ × ۱۴۰'],
      detail:'روسری مربعی با لبهٔ دست‌دوز. با آب سرد و شویندهٔ ملایم بشویید و در سایه خشک کنید.',
      guide:'اندازه‌ها به سانتی‌متر هستند. قوارهٔ ۹۰ برای گرهٔ کوتاه، ۱۱۰ برای بستن روی شانه و ۱۴۰ برای پوشش آزاد مناسب است.'
    },
    atelier:{
      brand:'آتلیه',word:'ATELIER',title:'پوشاک',theme:['#1b120e','#2d221d','#edcea0','#714832'],
      series:'THE CAPSULE',collection:'شش برش، شش استایل',try:'پرو لباس',action:'اتاق پرو',tour:'در مزون آتلیه',
      stops:['سالن اصلی','رگال روزمره','رگال مهمانی'],
      story:[
        ['ATELIER N° 06','از یک خط','تا یک استایل','یقه‌ای پهن، کمری جمع و دامنی که با هر قدم حرکت می‌کند.'],
        ['THE PATTERN','روی میز','برش','خط سرشانه، برگردان یقه و دوخت‌های کمر را از اولین خط الگو دنبال کنید.'],
        ['THE RUNWAY','شش قاب','از یک روز','از بارانی صبحگاهی تا پیراهن شب. استایل‌ها را روی دو مدل کنار هم ببینید.']
      ],
      items:[
        ['بارانی صدف','کت بلند کمربنددار با یقهٔ پهن',4250000],['کت شب','کت مشکی با برش کلاسیک',3290000],
        ['ست ماه','شومیز روشن و دامن پلیسه',3580000],['پیراهن آذر','فرم آزاد با کمربند پهن',2750000],
        ['کت زیتون','کت جیب‌دار با شلوار همرنگ',3890000],['شومیز آسمان','برش آزاد، آبی روشن',1690000]
      ],
      sizes:['XS','S','M','L','XL'],
      detail:'مدل و اندازه را انتخاب کنید. تصویر مدل برای دیدن استایل است و اندازهٔ شخصی شما را تعیین نمی‌کند.',
      guide:'راهنمای تقریبی دور سینه بر حسب سانتی‌متر\nXS  ۸۰–۸۴  •  S  ۸۵–۸۹  •  M  ۹۰–۹۵  •  L  ۹۶–۱۰۲  •  XL  ۱۰۳–۱۱۰'
    },
    gelato:{
      brand:'فردو',word:'FREDDO',title:'بستنی',theme:['#23070d','#3a121a','#ffc7b3','#830b2d'],
      series:'THE TASTING MENU',collection:'طعم امروزت کدام است؟',try:'بستنی‌ات را بساز',action:'ترکیب طعم‌ها',tour:'پشت ویترین جلاتو',
      stops:['پیشخوان','دیوار طعم‌ها','مخلفات'],
      story:[
        ['GELATO ARTIGIANALE','یک اسکوپ','تابستان','ترشی تمشک، عطر پسته و صدای اولین گاز از نان وافلی.'],
        ['THE ASSEMBLY','اول پسته،','بعد تمشک','با حرکت صفحه، اسکوپ‌ها را روی هم بچینید تا به نان ترد برسند.'],
        ['THE TASTING','طعم بعدی','با شما','طعم‌ها را ببینید و اسکوپ دوم و رویهٔ بستنی را خودتان انتخاب کنید.']
      ],
      items:[
        ['تمشک وحشی','تمشک تازه و خامه',115000],['پسته','مغز پسته و شیر',145000],
        ['شکلات تلخ','کاکائوی تلخ و تراشهٔ شکلات',129000],['وانیل','وانیل و خامه',99000],
        ['انبه','سوربهٔ انبه و لیمو',108000],['بلوبری','شیر و پورهٔ بلوبری',125000]
      ],
      sizes:['نان وافلی','لیوان'],
      detail:'ممکن است حاوی شیر، گلوتن و مغزهای درختی باشد. اگر حساسیت غذایی دارید پیش از سفارش از فروشنده بپرسید.',
      guide:'قیمت پایه برای یک اسکوپ است. برای ترکیب دو طعم، اسکوپ دوم و سپس رویه را انتخاب کنید. هزینه پیش از افزودن به سبد نمایش داده می‌شود.'
    }
  };
  const request=new URLSearchParams(location.search).get('shop');
  const packaged=window.SHOP_DATA;
  const shop=packaged?.shop||(Object.hasOwn(shops,request)?request:'silk');
  const ice=shop==='gelato', defaults=shops[shop],key='np.shop.'+shop+'.';
  function get(name,def){try{return JSON.parse(localStorage.getItem(key+name))??def;}catch{return def;}}
  function put(name,value){try{localStorage.setItem(key+name,JSON.stringify(value));}catch{toast('مرورگر امکان ذخیرهٔ محلی را ندارد.');}}
  const settings=packaged?.settings||get('design',{});
  const s={...defaults,...settings};
  const src=suffix=>packaged?.images[suffix]||new URL('shops/'+shop+suffix+'.webp',document.baseURI).href;
  const names=s.items.map(a=>a[0]);
  let model=0,selected=0,previous=1,quantity=1,size=0,extra=-1,topping=0,rotator,alertTimer;
  const toppings=[['بدون رویه',0],['خرده پسته',35000],['سس شکلات',20000],['تمشک',30000]];
  const choices=Object.keys(shops);
  const listKey=shop+'.'+s.brand+'.'+(s.phone||'demo');
  const read=(k,def)=>get(listKey+k,def),store=(k,v)=>put(listKey+k,v);
  let cart=read('cart',[]).filter(item=>s.items[item.id]);
  let saved=new Set(read('saved',[]).filter(i=>s.items[i]));
  const sales=read('sales',[]);
  const modal=$('modal'),panel=$('panel'),root=document.documentElement.style;
  const text=(id,v)=>$(id).textContent=v;
  const show=(id,visible)=>$(id).hidden=!visible;
  document.body.className=shop;
  document.title=s.brand+' | '+s.title;
  ['--bg','--panel','--gold','--shade'].forEach((v,i)=>root.setProperty(v,s.theme[i]));
  root.setProperty('--photo','url("'+src('')+'")');
  root.setProperty('--room','url("'+src('-0')+'")');
  for(const name of ['a','b'])root.setProperty('--sheet-'+name,'url("'+src(ice?'-a':'-'+name)+'")');
  text('wordmark',s.word);text('navTry',s.action);text('brand',s.brand);
  text('series',s.series);text('collectionTitle',s.collection);text('tourTitle',s.tour);
  if(ice){text('navShop','طعم‌ها');show('model',false);}
  if(packaged)all('[data-do="shops"],[data-do="edit"],#back').forEach(el=>el.hidden=true);
  $('flower').innerHTML=Array.from({length:ice?6:8},(_,i)=>'<ellipse transform="rotate('+i*(ice?60:45)+' 20 20)" cx="20" cy="12" rx="'+(ice?6:4.3)+'" ry="10.5"/>').join('');
  function toast(msg){
    (modal.open?modal:$('tour').open?$('tour'):document.body).append($('message'));
    text('message',msg);$('message').className='show';
    clearTimeout(alertTimer);alertTimer=setTimeout(()=>$('message').className='',2900);
  }
  function frame(i,m=model,transition=false){
    return '<span class="fabric'+(transition&&!still?' next':'')+'" style="--sheet:var(--sheet-'+(m?'b':'a')+');--x:'+((i%3)*50)+'%;--y:'+(i>2?100:0)+'%"></span>';
  }
  function flip(el,i,m){
    const prev=[...el.children].filter(n=>n.classList.contains('fabric')).at(-1);
    el.querySelectorAll(':scope > .fabric').forEach(old=>{if(old!==prev)old.remove();});
    if(prev)prev.classList.remove('next');
    el.insertAdjacentHTML('beforeend',frame(i,m,!!prev));
    el.setAttribute('aria-label',names[i]);
  }
  const favButton=i=>'<button class="icon" data-fav="'+i+'" aria-label="ذخیرهٔ '+esc(names[i])+'" aria-pressed="'+saved.has(i)+'">'+icon('heart')+'</button>';
  function catalog(){
    const ids=names.map((_,i)=>i);
    ids.sort((a,b)=>Number($('sort').value)*(s.items[a][2]-s.items[b][2]));
    $('products').innerHTML=ids.map(i=>'<article><button class="full" data-item="'+i+'"><span class="portrait">'+frame(i)+'</span><span class="name">'+esc(names[i])+'<span class="price">'+price(s.items[i][2])+'</span></span><span class="muted">'+esc(s.items[i][1])+' '+icon('corner')+'</span></button>'+favButton(i)+'</article>').join('');
  }
  $('sort').onchange=catalog;catalog();
  const info=[
    [ice?'چطور دو طعم را ترکیب کنم؟':'چه اندازه‌ای را انتخاب کنم؟',s.guide],
    [ice?'مواد حساسیت‌زا کدام‌اند؟':'چطور روی مدل امتحان کنم؟',ice?s.detail:'در اتاق پرو روی مدل اول یا دوم بزنید، سپس طرح‌ها را ورق بزنید. برای بررسی بافت، روی عکس بزنید. تصاویر از پیش آماده شده‌اند.'],
    ['سفارش چگونه ثبت می‌شود؟',s.phone?'پس از مرور سبد، سفارش را برای فروشنده در واتس‌اپ بفرستید. هماهنگی ارسال و پرداخت پس از تأیید فروشنده است.':'این فروشگاه نمایشی است. سفارش روی همین دستگاه آزمایش می‌شود و پرداخت یا ارسال واقعی ندارد.'],
    ['نشانی و تماس',s.address||'برای بررسی ویترین‌ها وارد تور مجازی شوید. نشانی شعبه هنوز ثبت نشده است.']
  ];
  $('questions').innerHTML=info.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+esc(a)+'</p></details>').join('');
  // The chapters share progress, but use separate sets, props and copy.
  let chapter=-1,look=-1,render,progress=0,playRAF=0,scrollFrame;
  const scenes=['cover','making','reveal'];
  const clamp=n=>Math.min(1,Math.max(0,n));
  const duration=()=>Math.max(1,$('home').offsetHeight-document.querySelector('.stage').offsetHeight);
  const act=(label,doIt,cls='primary',arrow='arrow')=>'<button class="'+cls+'" data-do="'+doIt+'">'+esc(label)+' '+icon(arrow)+'</button>';
  $('chapters').innerHTML=scenes.map((_,i)=>'<button data-step="'+i+'" aria-label="فصل '+fa(i+1)+'"></button>').join('');
  function story(p){
    progress=clamp(p);
    const n=progress<.26?0:progress<.64?1:2;
    if(chapter!==n){
      chapter=n;
      scenes.forEach((id,i)=>$(id).classList.toggle('current',i===n));
      all('[data-step]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.step===n));
      const [k,a,b,c]=s.story[n],heading=n?'div':'h1';
      $('storyCopy').innerHTML='<span class="eyebrow">'+k+'</span><'+heading+' class="chapter">'+esc(a)+' <em>'+esc(b)+'</em></'+heading+'><p>'+esc(c)+'</p><div class="heroButtons">'+act(s.try,'try')+act('تور مجازی','tour','ghost','spin')+'</div>';

      $('scroll').innerHTML=(n===2?'خرید از مجموعه':'ادامهٔ روایت')+' '+icon('down');
    }
    text('index',fa(Math.round(progress*100))+'٪');
    $('chapters').style.setProperty('--travel',(progress*100)+'%');
    $('progress').style.transform='scaleX('+progress+')';
    if(n===1){
      render??=shopStory(shop,$('render'),$('drawing'));
      render(clamp((progress-.26)/.35));
    }
    if(n===2){
      const i=Math.min(5,Math.floor((progress-.64)/.06+1e-6));
      if(look!==i){look=i;flip($('storyFrame'),i,model);}
    }
    if(n===0)$('cover').style.opacity=1;
    else $('cover').style.opacity=0;
  }
  function sync(){
    document.querySelector('header').classList.toggle('solid',scrollY>innerHeight*.85);
    if(!still&&scrollY<=duration()+innerHeight&&!modal.open)story(scrollY/duration());
  }
  function go(n){
    if(still){scrollTo({top:0,behavior:'instant'});story([0,.6,.68][n]);}
    else scrollTo({top:duration()*[0,.43,.73][n],behavior:'smooth'});
  }
  function playback(){
    if(playRAF){stop();return;}
    const start=performance.now(),base=progress>.955?0:progress;
    function tick(now){
      const p=clamp(base+(now-start)/17500);
      if(still)story(p);else scrollTo({top:p*duration(),behavior:'instant'});
      if(p<1)playRAF=requestAnimationFrame(tick);else stop();
    }
    $('movie').innerHTML=icon('pause')+' مکث';playRAF=requestAnimationFrame(tick);
  }
  function stop(){
    cancelAnimationFrame(playRAF);playRAF=0;
    $('movie').innerHTML=icon('play')+' پخش خودکار';
  }
  stop();story(0);sync();
  for(const ev of ['wheel','touchstart','keydown'])addEventListener(ev,()=>{if(playRAF)stop();},{passive:true});
  addEventListener('scroll',()=>{cancelAnimationFrame(scrollFrame);scrollFrame=requestAnimationFrame(sync);},{passive:true});
  addEventListener('resize',()=>{if(still)story(progress);else sync();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();halt();}});
  // Product fitting, flavor options and basket.
  function halt(){clearInterval(rotator);rotator=0;}
  function open(title,html,wide=false){
    halt();stop();text('modalTitle',title);modal.classList.toggle('wide',wide);
    panel.innerHTML=html;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  modal.onclose=()=>{halt();panel.replaceChildren();};
  const options=(items,id,active)=>items.map((a,i)=>'<button class="opt" data-'+id+'="'+i+'" aria-pressed="'+(active===i)+'">'+esc(a)+'</button>').join('');
  function focusItem(i){
    selected=i;previous=(i+1)%names.length;quantity=1;extra=-1;topping=0;size=shop==='atelier'?2:0;
    open(s.action,'<div class="fit"><section><button class="portrait" id="fitting" data-do="zoom" aria-label="بزرگ‌نمایی">'+frame(i)+'<span class="overlayButton">'+icon('size')+'</span></button>'+
      '<div class="row" id="models">'+(!ice?options(['مدل اول','مدل دوم'],'person',model):'')+'<button class="opt" data-do="spin" id="loop">پخش خودکار</button>'+
      (ice?'':'<button class="opt" data-do="compare" id="compare" aria-pressed="false">مقایسه</button>')+'</div>'+
      '<label hidden id="comparison"><span id="versus"></span><input type="range" id="split" dir="ltr" min="0" max="100" value="50" aria-label="مرز دو طرح"></label></section>'+
      '<section><small>'+esc(s.series)+'</small><h2 id="productTitle"></h2><div id="desc" class="muted"></div>'+
      '<div class="row" id="selectItem"></div><div class="row" id="sizes">'+options(s.sizes,'size',size)+'</div>'+
      (ice?'<label>اسکوپ دوم<select id="extra"><option value="-1">یک اسکوپ</option>'+s.items.map(([name,_,v],j)=>'<option value="'+j+'">'+esc(name)+' + '+price(v)+'</option>').join('')+'</select></label><label>رویه<select id="topper">'+toppings.map(([name,v],j)=>'<option value="'+j+'">'+name+(v?' + '+price(v):'')+'</option>').join('')+'</select></label>':'')+
      '<details><summary>'+(ice?'ترکیبات و حساسیت':'راهنمای اندازه')+'</summary><p class="muted">'+(ice?s.detail:s.guide)+'</p></details>'+
      '<div class="row" style="justify-content:space-between"><div class="quantity"><button data-unit="-1">−</button><span id="qty"></span><button data-unit="1">+</button></div><b id="amount" class="price"></b></div>'+
      act('افزودن به سبد','add','primary','bag')+'</section></div>',true);
    $('fitting').onpointermove=e=>{
      const r=e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--ox',100*(e.clientX-r.x)/r.width+'%');
      e.currentTarget.style.setProperty('--oy',100*(e.clientY-r.y)/r.height+'%');
    };
    $('split').oninput=e=>$('fitting').style.setProperty('--cut',e.target.value+'%');
    if(ice){
      $('extra').onchange=e=>{extra=+e.target.value;halt();refreshProduct();};
      $('topper').onchange=e=>{topping=+e.target.value;halt();refreshProduct();};
    }
    refreshProduct();
  }
  function totalUnit(i,e,t){return s.items[i][2]+(e>=0?s.items[e][2]:0)+toppings[t][1];}
  function refreshProduct(change=false){
    if(change){
      flip($('fitting'),selected,model);
      if(chapter===2)flip($('storyFrame'),look,model);
    }
    text('productTitle',names[selected]);text('desc',s.items[selected][1]);
    text('amount',price(quantity*totalUnit(selected,extra,topping)));text('qty',fa(quantity));
    text('loop',rotator?'مکث':'پخش خودکار');
    $('selectItem').innerHTML=names.map((name,n)=>'<button class="portrait thumb" aria-label="'+esc(name)+'" aria-pressed="'+(n===selected)+'" data-pick="'+n+'">'+frame(n)+'</button>').join('');
    all('[data-person]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.person===model));
    all('[data-size]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.size===size));
    all('[data-unit]').forEach(b=>b.disabled=quantity+Number(b.dataset.unit)<1||quantity+Number(b.dataset.unit)>20);
    const fitting=$('fitting');
    fitting.querySelector('.layer')?.remove();
    if(ice){
      fitting.classList.toggle('double',extra>=0);
      fitting.classList.toggle('inCup',size===1);
      const layer=document.createElement('span');
      layer.className='layer';
      if(extra>=0)layer.innerHTML='<span class="extra">'+frame(extra)+'</span>';
      if(size)layer.insertAdjacentHTML('beforeend','<span class="cup">'+esc(s.word)+'</span>');
      if(topping){
        const bits=topping===2
          ?'<svg viewBox="0 0 140 95"><path d="M14 57 Q38 21 96 26 T17 61 Q45 29 119 36 T22 69 Q62 42 128 57" fill="none" stroke="#4e2117" stroke-width="6"/></svg>'
          :Array.from({length:topping===3?7:40},(_,i)=>{
            const x=44+Math.cos(i*2.4)*Math.sqrt(i)*(topping===3?13:6);
            const y=34+Math.sin(i*2.4)*Math.sqrt(i)*(topping===3?10:4);
            return '<i style="left:'+x+'%;top:'+y+'%;transform:rotate('+i*87+'deg)"></i>';
          }).join('');
        layer.insertAdjacentHTML('beforeend','<span class="sprinkle type'+topping+'">'+bits+'</span>');
      }
      fitting.append(layer);
    }else if(!$('comparison').hidden){
      const layer=document.createElement('span');
      layer.className='layer comparison';layer.innerHTML=frame(previous);
      fitting.append(layer);text('versus',names[previous]+' / '+names[selected]);
    }
  }
  function recount(){store('cart',cart);text('count',fa(cart.reduce((a,b)=>a+b.qty,0)));}
  recount();
  function add(){
    halt();
    const found=cart.find(item=>item.id===selected&&item.size===size&&item.extra===extra&&item.topping===topping);
    if(found&&found.qty+quantity>20){toast('حداکثر ۲۰ عدد از هر انتخاب');return;}
    if(found)found.qty+=quantity;
    else cart.push({id:selected,size,extra,topping,qty:quantity});
    recount();basket();
  }
  const description=o=>[names[o.id],s.sizes[o.size],o.extra>=0?names[o.extra]:'',o.topping?toppings[o.topping][0]:''].filter(Boolean).join(' · ');
  const cost=o=>o.qty*totalUnit(o.id,o.extra,o.topping);
  const total=()=>cart.reduce((v,o)=>v+cost(o),0);
  const bill=()=>'<div class="bill">جمع محصولات<b class="price">'+price(total())+'</b></div>';
  function basket(){
    if(!cart.length){open('سبد خرید','سبد شما خالی است.'+act('مشاهدهٔ محصولات','catalog'));return;}
    open('سبد خرید',cart.map((item,i)=>'<div class="row line"><span class="mini portrait">'+frame(item.id)+'</span><div class="flex">'+esc(description(item))+'<div class="price">'+price(cost(item))+'</div></div>'+
      '<div><div class="quantity"><button data-minus="'+i+'">−</button>'+fa(item.qty)+'<button data-plus="'+i+'" '+(item.qty>=20?'disabled':'')+'>+</button></div><br><button class="remove" data-remove="'+i+'">حذف</button></div></div>').join('')+
      bill()+act('ادامهٔ خرید و تحویل','checkout')+act('بازگشت به فروشگاه','close','ghost'));
  }
  function checkout(){
    if(!cart.length)return basket();
    open('تحویل سفارش','<form id="order">'+
      '<p class="muted">'+(s.phone?'سفارش برای ارسال در واتس‌اپ آماده می‌شود. هزینهٔ ارسال و پرداخت با فروشنده هماهنگ خواهد شد.':'خرید آزمایشی است. از نام و نشانی نمونه استفاده کنید. هیچ پرداخت یا ارسالی انجام نمی‌شود.')+'</p>'+
      '<label>نام گیرنده<input required maxlength="60" name="name" autocomplete="off" pattern=".*\\S.*"></label><label>نحوهٔ تحویل<select name="method" id="delivery"><option>تحویل حضوری</option><option>ارسال به نشانی</option></select></label>'+
      '<label id="addressBox" hidden>نشانی تحویل<textarea name="address" maxlength="300" rows="2"></textarea></label>'+
      '<label>توضیحات سفارش<input name="note" maxlength="140"></label>'+bill()+
      '<button class="primary">'+(s.phone?'مرور و آماده‌سازی سفارش':'ثبت سفارش آزمایشی')+'</button></form>'+act('بازگشت به سبد','cart','ghost'));
    const form=$('order');
    $('delivery').onchange=e=>{const send=e.target.selectedIndex===1;show('addressBox',send);form.elements.address.required=send;};
    form.onsubmit=e=>{
      e.preventDefault();
      const fields=Object.fromEntries(new FormData(form));
      const code=Date.now().toString().slice(-7);
      const lines=[s.brand+' · '+code,...cart.map(item=>fa(item.qty)+' × '+description(item)+' — '+price(cost(item))),'جمع '+price(total()),fields.method];
      const summary=lines.join('\n');
      if(s.phone){
        const msg=[summary,fields.name,$('delivery').selectedIndex?fields.address:'',fields.note].filter(Boolean).join('\n');
        open('مرور سفارش','<pre>'+esc(msg)+'</pre><p class="muted">برای نهایی شدن، پیام را در واتس‌اپ ارسال کنید. این صفحه ارسال یا تأیید را بررسی نمی‌کند.</p><a class="primary" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+s.phone+'?text='+encodeURIComponent(msg)+'">ارسال در واتس‌اپ ↗</a>'+act('بازگشت به سبد','cart','ghost'));
      }else{
        sales.unshift(summary);sales.length=Math.min(sales.length,15);store('sales',sales);
        cart=[];recount();
        open('رسید آزمایشی','<h2>سفارش آزمایشی ثبت شد.</h2><pre>'+esc(summary)+'</pre><p class="muted">رسید فقط روی این دستگاه ذخیره شد.</p>'+act('دیدن سفارش‌ها','orders'));
      }
    };
  }
  function design(){
    const input=(label,id,value,attr='')=>'<label>'+label+'<input required maxlength="'+(id==='intro'?150:60)+'" name="'+id+'" value="'+esc(value)+'" '+attr+'></label>';
    open('ساخت فروشگاه من','<form id="design"><p class="muted">نام، متن و قیمت‌های نمونه را تغییر دهید. نسخهٔ ذخیره‌شده در این مرورگر می‌ماند. برای انتشار خروجی HTML بگیرید.</p>'+
      input('نام برند','brand',s.brand)+input('نشان نوشتاری','word',s.word)+
      input('تیتر اصلی','one',s.story[0][1])+input('ادامهٔ تیتر','two',s.story[0][2])+
      input('توضیح صفحه','intro',s.story[0][3])+
      '<label>نشانی و راه ارتباطی<textarea rows="2" maxlength="320" name="address">'+esc(s.address||'')+'</textarea></label>'+
      '<label>شمارهٔ واتس‌اپ فروشنده، اختیاری<input dir="ltr" name="phone" placeholder="مثال 989121234567" pattern="[1-9][0-9]{7,14}" title="شمارهٔ بین‌المللی با رقم انگلیسی و بدون علامت +" value="'+esc(s.phone||'')+'"></label>'+
      '<p class="muted">شماره در فایل خروجی عمومی است. بدون شماره، خرید آزمایشی می‌ماند.</p>'+
      s.items.map(([a,b,v],i)=>'<details><summary>'+esc(a)+'</summary>'+input('نام','n'+i,a)+input('معرفی','d'+i,b)+input('تومان','p'+i,v,'type="number" min="1" max="999999999"')+'</details>').join('')+
      '<button class="primary" value="save">ذخیره و پیش‌نمایش</button><button class="ghost" value="file" id="exportShop">دانلود فروشگاه HTML</button></form>');
    $('design').onsubmit=async e=>{
      e.preventDefault();
      const form=Object.fromEntries(new FormData(e.target));
      const data={word:form.word,brand:form.brand,phone:form.phone,address:form.address,
        story:[[s.story[0][0],form.one,form.two,form.intro],...s.story.slice(1)],
        items:s.items.map((_,i)=>[form['n'+i],form['d'+i],Number(form['p'+i])])};
      if(e.submitter?.value==='file'){
        const btn=e.submitter;btn.disabled=true;btn.textContent='در حال آماده‌سازی…';
        try{await pack(data);} catch{toast('فایل‌ها دریافت نشدند. اتصال را بررسی و دوباره تلاش کنید.');}
        finally{btn.disabled=false;btn.textContent='دانلود فروشگاه HTML';}
      }else{
        try{localStorage.setItem(key+'design',JSON.stringify(data));location.reload();}
        catch{toast('ذخیره در مرورگر غیرفعال است. خروجی HTML بگیرید.');}
      }
    };
  }
  // Export only store configuration and public assets. Basket, orders,
  // address fields and preferences are never copied from the live document.
  async function pack(settings){
    async function resource(path){
      const response=await fetch(path);
      if(!response.ok)throw new Error(path);
      return response;
    }
    const readFile=async path=>(await resource(path)).text();
    async function uri(path){
      const blob=await (await resource(path)).blob();
      return new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onload=()=>resolve(reader.result);
        reader.onerror=reject;reader.readAsDataURL(blob);
      });
    }
    const images={};
    await Promise.all(['','-0','-1','-2','-a',...(ice?[]:['-b'])].map(async id=>images[id]=await uri(src(id))));
    const scripts=await Promise.all(['story','tour','store'].map(n=>readFile('shops/'+n+'.js')));
    const css=await readFile('shops/store.css');
    let fonts=await readFile('fonts/vazirmatn.css');
    for(const [url,file] of fonts.matchAll(/url\('\/(fonts\/[^']+)'\)/g)){
      const data=await uri(file);
      fonts=fonts.replace(url,()=>'url("'+data+'")');
    }
    const license=await readFile('shops/licenses.txt');
    let html=await readFile('shops.html');
    const config=JSON.stringify({shop,images,settings}).replaceAll('<','\\u003c');
    const body='<script>window.SHOP_DATA='+config+';<\/script>'+scripts.map(s=>'<script>'+s.replaceAll('</script','<\\/script')+'<\/script>').join('\n');
    html=html.replace(/<link rel="stylesheet"[^>]*>/g,'')
      .replace('</head>',()=>'<style>/*'+license+'*/\n'+fonts+css+'</style></head>')
      .replace(/<script\s+src="shops\/[\s\S]*?<\/body>/,()=>body+'</body>');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    a.download=shop+'-store.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000);
  }
  const enter=shopTour({urls:[0,1,2].map(i=>src('-'+i)),labels:s.stops,names,onProduct:focusItem,still});
  function routeMap(){
    open('نقشهٔ مسیر',s.story.map((t,i)=>
      '<button class="waypoint" data-step="'+i+'" aria-current="'+(chapter===i?'step':'false')+'">'+
      '<b>'+fa(i+1)+' · '+esc(t[1]+' '+t[2])+'</b><span>'+esc(t[3])+'</span></button>'
    ).join('')+'<div class="row mapLinks">'+act(s.try,'try')+act('تور مجازی','tour','ghost','spin')+act('مجموعه','catalog','ghost')+'</div>'+
      (packaged?'':'<a href="./#showcase">همهٔ داستان‌ها ←</a>'));
  }
  const commands={
    map:routeMap,
    close:()=>modal.close(),cart:basket,checkout,edit:design,add,
    orders:()=>open('سفارش‌های من',sales.length?sales.map(v=>'<pre>'+esc(v)+'</pre>').join(''):'هنوز رسیدی روی این دستگاه ندارید.'),
    tour:()=>{modal.close();enter();},exitTour:()=>$('tour').close(),
    try:()=>focusItem(chapter===2?look:0),movie:playback,
    model:()=>{model=1-model;catalog();toast(model?'مدل دوم':'مدل اول');},
    next:()=>chapter<2?go(chapter+1):commands.catalog(),
    catalog:()=>{modal.close();$('tour').close();$('collection').scrollIntoView();},
    zoom:()=>$('fitting').classList.toggle('zoom'),
    compare:()=>{
      halt();
      show('comparison',$('comparison').hidden);
      $('compare').setAttribute('aria-pressed',!$('comparison').hidden);
      refreshProduct();
    },
    spin:()=>{
      if(rotator)halt();
      else rotator=setInterval(()=>{
        previous=selected;selected=(selected+1)%names.length;refreshProduct(true);
      },2600);
      refreshProduct();
    },
    saved:()=>open('علاقه‌مندی‌ها',saved.size?[...saved].map(i=>'<div class="line row"><span class="portrait mini">'+frame(i)+'</span><button class="flex" data-item="'+i+'">'+esc(names[i])+'</button>'+favButton(i)+'</div>').join(''):'با زدن روی قلب، محصولات دلخواهتان را ذخیره کنید.'),
    shops:()=>open('فروشگاه‌های مجازی',choices.map(id=>'<a class="destination" style="--poster:url('+new URL('shops/'+id+'.webp',document.baseURI).href+')" href="shops.html?shop='+id+'"><b>'+shops[id].title+'</b>'+shops[id].brand+' ←</a>').join('')+'<a href="library.html">بازگشت به کتابخانهٔ قالب‌ها ←</a>'),
    menu:()=>open(s.brand,act('محصولات','catalog')+act(s.try,'try','ghost')+act('تور مجازی','tour','ghost')+act('علاقه‌مندی‌ها','saved','ghost')+act('سفارش‌های من','orders','ghost')+(!packaged?act('ساخت فروشگاه من','edit','ghost'):''))
  };
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button,a');if(!btn)return;
    const d=btn.dataset;
    if(playRAF&&d.do!=='movie')stop();
    if(d.do&&Object.hasOwn(commands,d.do)){commands[d.do]();return;}
    if('step'in d){ modal.close();go(+d.step); }
    if('item'in d)focusItem(+d.item);
    if('fav'in d){
      const id=+d.fav;
      if(saved.has(id))saved.delete(id);else saved.add(id);
      store('saved',[...saved]);catalog();if(modal.open)commands.saved();
    }
    if('person'in d||'pick'in d||'size'in d||'unit'in d){
      halt();if('person'in d){model=+d.person;catalog();}
      if('pick'in d&&+d.pick!==selected){previous=selected;selected=+d.pick;}
      if('size'in d)size=+d.size;
      if('unit'in d)quantity=Math.max(1,Math.min(20,quantity+Number(d.unit)));
      refreshProduct('person'in d||'pick'in d);
    }
    if('remove'in d||'minus'in d||'plus'in d){
      const i=Number(d.remove??d.plus??d.minus);
      if('remove'in d||('minus'in d&&cart[i].qty===1))cart.splice(i,1);
      else cart[i].qty+='minus'in d?-1:1;
      recount();basket();
    }
  });
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const box=modal.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  });
})();
