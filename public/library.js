/* Static gallery and site editor. Only the current page gets preview frames. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {fields,layouts,motions,list,lookup,palettes}=Cinema;
  const fa=n=>n.toLocaleString('fa-IR');
  const size=12, params=new URLSearchParams(location.search);
  const stored=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}};
  const previous=stored('np.saved');
  const saved=new Set(Array.isArray(previous)?previous.filter(id=>lookup(id)):[]);
  let current, page=1, field='', onlySaved=false, timer, notice;
  function toast(text) {
    const el=$('notice');
    ($('viewer').open?$('viewer'):document.body).append(el);
    el.textContent=text;el.className='show';
    clearTimeout(notice);notice=setTimeout(()=>el.className='',2500);
  }
  function persist(key,value) {
    try { localStorage.setItem(key,JSON.stringify(value)); }
    catch { toast('ذخیره در مرورگر ممکن نیست. فایل HTML را دانلود کنید.'); }
  }
  const clean=s=>s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\u200c\s]/g,'');
  const index=list.map(e=>clean([e.id,...fields[e.field],...CineConcepts[e.field][e.variant],
    ...layouts[e.layout],...motions[e.motion]].join(' ')));
  function writeURL() {
    const u=new URL(location.href);
    for(const [k,v] of Object.entries({field,layout:$('layout').value,motion:$('motion').value,
      q:$('query').value,saved:onlySaved?1:'',page:page>1?page:'',template:current?.id})) {
      if(v) u.searchParams.set(k,v);else u.searchParams.delete(k);
    }
    try { history.replaceState(null,'',u); } catch { /* local file or sandbox */ }
  }
  for(const [key,values] of [['layout',layouts],['motion',motions]]) {
    for (const [k,v] of Object.entries(values)) $(key).add(new Option(v[0],k));
    if(Object.hasOwn(values,params.get(key))) $(key).value=params.get(key);
    $(key).onchange=()=>filter();
  }
  for(const [key,label] of [['','همه'],...Object.entries(fields).map(([k,v])=>[k,v[0]])]){
    const button=document.createElement('button');
    if(!key)button.innerHTML='<svg><use href="#grid"/></svg>';
    button.append(label);
    button.dataset.field=key;
    button.onclick=()=>{field=key;filter();button.scrollIntoView({block:'nearest',inline:'nearest'});};
    $('chips').append(button);
  }
  const atEnd=()=>Math.abs($('chips').scrollLeft)+$('chips').clientWidth>=$('chips').scrollWidth-2;
  $('more').onclick=()=>{
    const el=$('chips');
    el.scrollTo({left:atEnd()?0:el.scrollLeft-el.clientWidth*.75,behavior:'smooth'});
  };
  function scrollHint(){
    const end=atEnd();
    $('more').style.transform=end?'rotate(180deg)':'';
    $('chips').style.maskImage=end?'none':'';
  }
  $('chips').onscroll=scrollHint;
  new ResizeObserver(scrollHint).observe($('chips'));
  $('saved').onclick=()=>{onlySaved=!onlySaved;filter();$('results').scrollIntoView();};
  $('query').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>filter(),180);};
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!$('viewer').open&&e.target!==$('query')){e.preventDefault();$('query').focus();}
  });
  $('clear').onclick=$('empty').querySelector('button').onclick=()=>{
    field='';onlySaved=false;
    for(const id of ['query','layout','motion'])$(id).value='';
    $('chips').scrollLeft=0;filter();
  };
  let matches=[];
  $('random').onclick=()=>open((matches.length?matches:list)[Math.floor(Math.random()*(matches.length||list.length))]);
  $('prev').onclick=()=>filter(page-1,true);
  $('next').onclick=()=>filter(page+1,true);
  const sizes=new ResizeObserver(entries=>{
    entries.forEach(({target,contentRect})=>target.style.setProperty('--scale',contentRect.width/1140));
  });
  const visible=new IntersectionObserver(entries=>{
    for(const {isIntersecting,target} of entries) {
      if(!target.isConnected || !isIntersecting) continue;
      visible.unobserve(target);
      target.querySelector('iframe').srcdoc=CWG.generate({template:target.dataset.id},{thumbnail:true});
    }
  },{rootMargin:'230px'});
  function card(e){
    const item=document.createElement('article'),title=CineConcepts[e.field][e.variant][0];
    item.className='card';
    item.innerHTML=`<button class="shot" data-id="${e.id}" aria-label="پیش‌نمایش ${title}">
      <iframe tabindex="-1" aria-hidden="true" title="${title}" sandbox="allow-scripts" inert></iframe>
      <span class="veil"><span>پیش‌نمایش و ویرایش ←</span></span></button>
      <div class="caption"><div><a href="?template=${e.id}">${title}</a>
      <div class="meta"><span>${fields[e.field][0]}</span><span>${layouts[e.layout][0]}</span><span>${motions[e.motion][0]}</span></div></div>
      <button class="save" aria-pressed="${saved.has(e.id)}" aria-label="ذخیرهٔ ${title}"><svg><use href="#heart"/></svg></button></div>`;
    const shot=item.querySelector('.shot');
    sizes.observe(shot);visible.observe(shot);
    shot.onclick=()=>open(e);
    item.querySelector('a').onclick=ev=>{if(!ev.ctrlKey&&!ev.metaKey){ev.preventDefault();open(e);}};
    item.querySelector('.save').onclick=ev=>{
      if(saved.has(e.id))saved.delete(e.id);else saved.add(e.id);
      persist('np.saved',[...saved]);
      ev.currentTarget.setAttribute('aria-pressed',saved.has(e.id));
      $('count').textContent=fa(saved.size);
      if(onlySaved) filter(page);
    };
    return item;
  }
  function filter(n=1,scroll=false) {
    const search=$('query').value.trim().split(/\s+/).map(clean);
    const layout=$('layout').value, motion=$('motion').value;
    matches=list.filter((e,i)=>(!field||e.field===field)&&(!layout||layout===e.layout)&&(!motion||motion===e.motion)&&
      (!onlySaved||saved.has(e.id))&&search.every(q=>index[i].includes(q)));
    const pages=Math.max(1,Math.ceil(matches.length/size));
    page=Math.min(Math.max(1,Math.floor(n)||1),pages);
    $('name').textContent=onlySaved?'ذخیره‌ها':field?fields[field][0]:'همهٔ قالب‌ها';
    $('total').textContent=fa(matches.length)+' قالب';
    $('count').textContent=fa(saved.size);
    $('saved').setAttribute('aria-pressed',onlySaved);
    $('saved').setAttribute('aria-label','ذخیره‌ها '+fa(saved.size));
    for(const el of $('chips').children)el.setAttribute('aria-pressed',field===el.dataset.field);
    $('clear').hidden=!(onlySaved||field||layout||motion||search[0]);
    sizes.disconnect();visible.disconnect();
    $('grid-list').replaceChildren(...matches.slice((page-1)*size,page*size).map(card));
    $('empty').hidden=matches.length>0;
    $('empty').firstElementChild.textContent=onlySaved&&!saved.size?'با دکمهٔ قلب، قالب‌های دلخواهتان را ذخیره کنید.':'قالبی با این مشخصات پیدا نشد.';
    $('prev').parentNode.hidden=pages<=1;
    $('prev').disabled=page<=1;$('next').disabled=page>=pages;
    $('page').textContent='صفحهٔ '+fa(page)+' از '+fa(pages);
    if(scroll)$('results').scrollIntoView();
    writeURL();
  }

  // The preview and the downloaded file always come from the same config.
  let palette,draftTimer,live;
  const draftKey=()=> 'np.design.'+current.id+'.'+$('lang').value;
  const controls=['brand','title','intro','cta','collection','finish','contact','note'];
  for(let i=0;i<3;i++){
    const section=document.createElement('details');
    section.innerHTML=`<summary>کارت شمارهٔ ${fa(i+1)}</summary>
       <label>نام<input id="item${i}" maxlength="85"></label>
       <label>توضیحات<textarea rows="3" id="desc${i}" maxlength="450"></textarea></label>
       <label>قیمت یا جزئیات<input id="price${i}" maxlength="75"></label>`;
    controls.push('item'+i,'desc'+i,'price'+i);
    $('products').append(section);
  }
  palettes.forEach(([bg,fg,accent],i)=>{
    const button=document.createElement('button');
    button.type='button';button.setAttribute('aria-label','رنگ‌بندی '+fa(i+1));
    button.style.background=`linear-gradient(130deg,${bg} 50%,${accent} 50% 74%,${fg} 74%)`;
    button.onclick=()=>{pick(i);save();};
    $('palettes').append(button);
  });
  function pick(i){
    palette=i;
    [...$('palettes').children].forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
  }
  function populate(reset=false){
    const c=Cinema.defaults(current.id,$('lang').value);
    const values={brand:c.brand,title:c.heroTitle,intro:c.description,finish:c.finish,cta:c.shopLabel,
      collection:c.collectionTitle,note:c.footerNote,contact:'',palette:c.palette};
    c.items.forEach((item,i)=>{
      values['item'+i]=item.name;values['desc'+i]=item.desc;values['price'+i]='';
    });
    const draft=reset?null:stored(draftKey());
    controls.forEach(id=>$(id).value=typeof draft?.[id]==='string'?draft[id]:values[id]);
    pick(Number.isInteger(draft?.palette)&&palettes[draft.palette]?draft.palette:values.palette);
    refresh();
  }
  function generate(){
    const lang=$('lang').value;
    const items=[0,1,2].map(i=>({name:$('item'+i).value,desc:$('desc'+i).value,price:$('price'+i).value}));
    const contact=$('contact').value.trim();
    const footerLinks=/^https?:\/\//i.test(contact)&&$('contact').validity.valid?
      [{label:lang==='en'?'Get in touch':'تماس و سفارش',href:contact}]:[];
    return CWG.generate({template:current.id,lang,palette,brand:$('brand').value,heroTitle:$('title').value,
      finish:$('finish').value,shopLabel:$('cta').value,overlays:[[$('intro').value]],description:$('intro').value,
      collectionTitle:$('collection').value,footerNote:$('note').value,footerLinks,items});
  }
  function refresh(){
    clearTimeout(draftTimer);
    live=generate();
    $('frame').srcdoc=live;
  }
  function save(){
    persist(draftKey(),{palette,...Object.fromEntries(controls.map(key=>[key,$(key).value]))});
    clearTimeout(draftTimer);draftTimer=setTimeout(refresh,320);
  }
  $('settings').onsubmit=e=>e.preventDefault();
  $('settings').oninput=e=>{if(e.target.id!=='lang')save();};
  $('lang').onchange=()=>{persist('np.lang.'+current.id,$('lang').value);populate();};
  $('reset').onclick=()=>{
    if(!confirm('تغییرات همین نسخهٔ زبانی پاک شود؟'))return;
    persist(draftKey(),null);populate(true);
  };
  function edit(on){
    $('customize').setAttribute('aria-pressed',on);
    $('settings').hidden=!on;
    $('customize').querySelector('span').textContent=on?'پیش‌نمایش':'ویرایش قالب';
    if(!on&&current)refresh();
  }
  function device(mobile){
    $('viewer').classList.toggle('mobile',mobile);
    $('desktop-view').setAttribute('aria-pressed',!mobile);
    $('mobile-view').setAttribute('aria-pressed',mobile);
  }
  $('desktop-view').onclick=()=>device(false);
  $('mobile-view').onclick=()=>device(true);
  $('customize').onclick=()=>edit($('settings').hidden);
  $('done').onclick=()=>edit(false);
  function open(e){
    current=e;
    $('template-title').textContent=CineConcepts[e.field][e.variant][0];
    $('lang').value=stored('np.lang.'+e.id)==='en'?'en':'fa';
    $('viewer').showModal();
    device(false);
    $('settings').hidden=true;
    $('customize').setAttribute('aria-pressed','false');
    $('customize').querySelector('span').textContent='ویرایش قالب';
    populate();
    writeURL();
  }
  $('share').onclick=async()=>{
    const url=new URL(location.href);
    url.search='?template='+current.id;
    try{await navigator.clipboard.writeText(url.href);toast('لینک قالب اصلی کپی شد.');}
    catch{prompt('لینک قالب اصلی',url.href);}
  };
  $('export').onclick=()=>{
    if($('contact').value&&(!$('contact').validity.valid||!/^https?:\/\//i.test($('contact').value))){
      edit(true);$('contact').focus();toast('لینک تماس را با https:// وارد کنید.');return;
    }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([generate()],{type:'text/html;charset=utf-8'}));
    a.download=current.id+'.html';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  };
  $('close').onclick=()=>$('viewer').close();
  $('viewer').onclose=()=>{
    clearTimeout(draftTimer);current=null;
    $('frame').srcdoc='';writeURL();
  };
  $('query').value=params.get('q')||'';
  onlySaved=params.get('saved')==='1';
  if(Object.hasOwn(fields,params.get('field')))field=params.get('field');
  filter(Number(params.get('page')));
  if(field)$('chips').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
  if(lookup(params.get('template')))open(lookup(params.get('template')));
})();
