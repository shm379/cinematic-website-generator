(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const routes=window.JourneyRoutes;
  const params=new URLSearchParams(location.search);
  const id=Object.hasOwn(routes,params.get('story'))?params.get('story'):Object.keys(routes)[0];
  const data=routes[id],portable=window.journeyFiles;
  const fa=n=>Number(n).toLocaleString('fa-IR');
  const names=['آغاز',...data.steps.map(s=>s[0]),'نتیجه'];
  const picks=data.steps.map((s,i)=>Math.min(s[4].length-1,Number(params.get('path')?.[i])||0));
  const scene=$('scene'),main=$('journey'),canvas=$('world'),panel=$('panel');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const manual=()=>still.matches||main.offsetHeight<=scene.offsetHeight;
  let stop=-1,progress=0,spin=0,frame=0,timer,startAt,lock=false;
  document.title=data.name+' | '+data.category;
  document.documentElement.style.setProperty('--tone',data.color);
  scene.dataset.kind=data.motif;
  $('word').querySelector('span').textContent=data.word;
  $('make').hidden=$('gallery').hidden=!!portable;
  const photos=data.images.map((name,i)=>{
    const photo=new Image();
    photo.alt='';photo.fetchPriority=i?'low':'high';
    photo.src=portable?portable[i]:'journeys/'+name+'.webp';
    document.querySelector('.photos').append(photo);
    return photo;
  });
  let paint;
  try{paint=journeyWorld(canvas,data.motif,data.color);}catch(e){canvas.hidden=true;}
  function go(i,instant=false){
    const useButtons=manual();
    if(useButtons||instant){
      sync(i/4);
      window.scrollTo({top:useButtons?0:i/4*(main.offsetHeight-scene.offsetHeight),behavior:'instant'});
    }else window.scrollTo({top:i/4*(main.offsetHeight-scene.offsetHeight),behavior:'smooth'});
  }
  const stops=names.map((name,i)=>{
    const button=document.createElement('button'),label=document.createElement('b');
    label.textContent=name;button.append(label);button.onclick=()=>go(i);
    $('rail').append(button);return button;
  });
  const rows=()=>data.steps.map((s,i)=>s[4][picks[i]]);
  function breakdown(p){
    const [a,b,c]=picks;
    switch(id){
      case 'range':{
        const size=a?75:50,km=[90,180,320][c],rate=b?23:18;
        const left=size-Math.round(km*p)*rate/100;
        const remaining=Math.max(0,Math.floor(100*left/rate));
        return [fa(Math.max(0,Math.round(left*100/size)))+'٪ شارژ · '+fa(remaining)+' کیلومتر برد',
          left<0?'برای رسیدن به مقصد، دست‌کم '+fa(Math.ceil(-left))+' کیلووات‌ساعت شارژ در راه لازم است.':
          fa(remaining)+' کیلومتر برد فرضی باقی می‌ماند.'+(remaining<50?' پیش از بازگشت شارژ کن.':'')];
      }
      case 'drive':return [(b?'قفل باز':'قفل بسته')+' · '+fa(2+4*c)+' ریال عمان',
        'بازگشت ساعت '+fa(17+2*c)+' به '+rows()[0][0]+'، '+fa(2+4*c)+' ریال عمان. '+(b?'قفل را موقع تحویل ببند.':'خودرو هنوز قفل است.')];
      case 'summit':return [fa(7*(15+30*b))+' دقیقه در هفته',
        'روز هفتم، '+(a?'پوستر':'منوی')+' نهایی را به '+rows()[2][0]+' نشان بده. نسخهٔ اول را هم برای مقایسه ببر.'];
      case 'haven':return [fa(Math.round(6+15*p))+' به وقت محلی',rows().map(r=>r[1]).join(' ')];
      case 'signal':{
        const ready=!a&&b&&c;
        return [ready?'آمادهٔ بررسی انسانی':'نیاز به بررسی',
          !b?'ظرفیت مدل کافی نیست. فعلاً پیشنهاد نفرست.':a?'مدرک خرید را پیدا کن. گزارش بندر به‌تنهایی کافی نیست.':!c?'اول هویت خریدار را احراز کن.':'شرایط ضمانت را برای بازبینی مسئول فروش آماده کن.'];
      }
      case 'perfume':return [fa(Math.round(p*8))+' ساعت روی پوست',rows().map(r=>r[0]).join('، سپس ')+'. روی نوار تست، هر سه مرحله را جداگانه بسنج.'];
      case 'jewelry':return [fa(a?14:6)+' وجه · '+rows()[1][0],'حلقهٔ '+rows()[1][0]+' با تراش '+rows()[0][0]+'، '+(c===2?'بدون حکاکی.':'با نشان '+rows()[2][0]+' در سطح داخلی.')];
      case 'restaurant':{
        const cost=fa((2+2*a)*((b?580:320)+120*c)*1000)+' تومان';
        return [cost,'جمع میز '+rows()[0][0]+' با '+rows()[1][0]+' و '+rows()[2][0]+'، '+cost+'.'];
      }
      case 'fitness':{
        const count=3+3*c,sec=(a+b+2)*20*count;
        return [fa(sec)+' ثانیه',fa(count)+' دور، هر بار '+fa(20+a*20)+' ثانیه حرکت و '+fa(20+20*b)+' ثانیه مکث.'];
      }
      case 'tech':return [['بم +۲','میانی +۲','تراز'][b],rows().map(r=>r[1]).join(' ')];
      case 'coffee':{
        const g=(c+1)*15,w=g*(b?17:14);
        return [fa(g)+' گرم قهوه · '+fa(w)+' گرم آب',fa(g)+' گرم قهوه با '+fa(w)+' گرم آب. '+rows()[0][1]+' '+rows()[2][1]];
      }
    }
  }
  function timerStop(){
    clearInterval(timer);timer=null;$('timer').textContent='شروع زمان‌سنج';
  }
  $('timer').onclick=()=>{
    if(timer){timerStop();return;}
    const [a,b,c]=picks,work=20+a*20,len=work+20+b*20;
    startAt=Date.now();
    function tick(){
      const elapsed=Math.floor((Date.now()-startAt)/1000),part=elapsed%len;
      if(elapsed>=len*(3+3*c)){timerStop();$('timer').textContent='تمام شد · تکرار';return;}
      $('timer').textContent=(part<work?'حرکت ':'مکث ')+fa((part<work?work:len)-part)+' · توقف';
    }
    timer=setInterval(tick,250);tick();
  };
  function updateChoice(){
    if(stop>0&&stop<4){
      [...$('options').children].forEach((b,i)=>b.setAttribute('aria-pressed',picks[stop-1]===i));
      $('effect').textContent=rows()[stop-1][1];
    }
    if(stop===4){
      $('effect').textContent=breakdown(1)[1];
      $('intro').textContent=rows().map(r=>r[0]).join('   /   ');
    }
    $('readout').textContent=stop===0?'برای شروع، پایین بروید':(stop<4?rows()[stop-1][0]+'   ·   برای چرخش بکشید':'');
  }
  function show(i){
    stop=i;scene.dataset.stop=i;timerStop();
    const step=data.steps[i-1],last=i===4;
    const title=step?step.slice(1,3):last?data.end:data.title;
    $('eyebrow').textContent=data.line+'   /   0'+(i+1);
    const second=document.createElement('span');second.textContent=title[1];
    $('heading').replaceChildren(title[0],second);
    $('intro').textContent=step?step[3]:data.intro;
    $('effect').textContent='';$('options').replaceChildren();
    if(step)step[4].forEach(([label],j)=>{
      const button=document.createElement('button');button.textContent=label;
      button.onclick=()=>{
        picks[i-1]=j;updateChoice();sync(progress);
        if(!portable){
          const dest=new URL(location.href);
          dest.searchParams.set('path',picks.join(''));history.replaceState(null,'',dest);
        }
      };
      $('options').append(button);
    });
    $('next').querySelector('span').textContent=last?data.save:i===0?'شروع مسیر':i===3?'دیدن نتیجه':'ادامهٔ مسیر';
    $('reset').hidden=!last;$('timer').hidden=!last||id!=='fitness';
    if(data.contact&&/^https:\/\//.test(data.contact)){
      $('contact').hidden=!last;$('contact').href=data.contact;$('contact').textContent='ارتباط با '+data.name;
    }
    stops.forEach((b,j)=>{if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    updateChoice();
    if(!still.matches)document.querySelector('.copy').animate([{opacity:.1,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:340,easing:'ease-out'});
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  function sync(p){
    progress=clamp(p);const pos=progress*4,i=Math.round(pos);
    if(i!==stop)show(i);
    const pc=(100*progress).toFixed(2)+'%';
    scene.style.setProperty('--fraction',pc);
    $('percent').textContent=fa(Math.round(100*progress))+'٪';
    $('gauge').querySelector('span').textContent=breakdown(i===4?1:progress)[0];
    const mix=[1,clamp((pos-.64)*1.5),clamp((pos-2.33)*1.5)];
    photos.forEach((img,j)=>{img.style.opacity=mix[j];});
    canvas.tabIndex=i===4||(!i&&data.motif!=='helix')?-1:0;
    if((i!==0||data.motif==='helix')&&i<4&&paint)paint(clamp((progress-.06)/.82),picks,spin);
  }
  function scroll(){
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      sync(manual()?progress:scrollY/Math.max(1,main.offsetHeight-scene.offsetHeight));
    });
  }
  addEventListener('scroll',scroll,{passive:true});addEventListener('resize',scroll);
  still.addEventListener('change',()=>go(stop,true));
  let drag;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);drag=[e.clientX,spin];
  };
  canvas.onpointermove=e=>{if(drag){spin=drag[1]+(e.clientX-drag[0])*.012;scroll();}};
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();spin+=e.key==='ArrowLeft'?-.2:.2;scroll();}
  };
  $('word').onclick=e=>{e.preventDefault();go(0);};
  $('reset').onclick=()=>{
    picks.fill(0);spin=0;
    if(!portable){const u=new URL(location.href);u.searchParams.delete('path');history.replaceState(null,'',u);}
    go(0);
  };
  const save=(blob,name)=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  };
  $('next').onclick=()=>{
    if(stop<4){go(stop+1);return;}
    const lines=[data.name,data.end.join(' '),'',...rows().map(([label,e],n)=>names[n+1]+' — '+label+'\n'+e+'\n'),breakdown(1)[1],'','این نتیجهٔ یک شبیه‌سازی است. سفارشی ثبت نشده است.'];
    save(new Blob(['\uFEFF'+lines.join('\n')],{type:'text/plain;charset=utf-8'}),id+'-plan.txt');
  };
  function open(title){
    $('panelTitle').textContent=title;$('inside').replaceChildren();panel.showModal();
    return $('inside');
  }
  $('map').onclick=()=>{
    const inside=open('نقشهٔ مسیر');
    names.forEach((name,i)=>{
      const btn=document.createElement('button');btn.className='stop';
      const marker=document.createElement('strong');marker.textContent=fa(i+1)+' · '+name;
      const selected=document.createElement('span');selected.textContent=i===4?data.end.join(' '):i===0?data.title.join(' '):rows()[i-1][0];
      btn.append(marker,selected);btn.onclick=()=>{panel.close();go(i);};inside.append(btn);
    });
    const info=document.createElement('p');info.textContent='این مسیر آزمایشی است. روی هر ایستگاه بزن تا به آن برگردی و انتخابت را تغییر بدهی. هیچ سفارش یا رزروی ارسال نمی‌شود.';inside.append(info);
  };
  if(!portable)$('make').onclick=()=>{
    const inside=open('ساخت سایت از این مسیر');
    inside.innerHTML='<label>نام برند<input id="brand" maxlength="24" required></label><label>خط اول عنوان<input id="one" maxlength="24" required></label><label>خط دوم عنوان<input id="two" maxlength="24" required></label><label>لینک تماس در پایان مسیر (اختیاری)<input id="link" dir="ltr" placeholder="https://" type="url" pattern="https://.+"></label><p>صفحهٔ کامل با تصاویر، مدل تعاملی و انتخاب‌ها در یک فایل HTML ذخیره می‌شود.</p><button class="primary" id="download">دانلود سایت</button><small role="status"></small>';
    $('brand').value=data.name;$('one').value=data.title[0];$('two').value=data.title[1];
    $('download').onclick=async()=>{
      if(lock)return;
      const inputs=[...inside.querySelectorAll('input')];
      if(inputs.some(el=>!el.reportValidity()))return;
      const [name,one,two,contact]=inputs.map(el=>el.value.trim());
      const notice=inside.querySelector('small');
      if(!name||!one||!two){notice.textContent='نام و عنوان را کامل کن.';return;}
      lock=true;notice.textContent='در حال آماده کردن فایل…';
      try{
        const custom={...data,word:name,name,title:[one,two],contact};
        await bundle(custom);notice.textContent='فایل آماده شد.';
      }catch(e){notice.textContent='دریافت فایل‌ها کامل نشد. دوباره تلاش کن.';}
      finally{lock=false;}
    };
  };
  async function bundle(custom){
    async function fetchFile(url){
      const r=await fetch(url);if(!r.ok)throw Error(url);return r;
    }
    async function base64(url){
      const blob=await (await fetchFile(url)).blob();
      return new Promise((ok,fail)=>{
        const read=new FileReader();read.onload=()=>ok(read.result);read.onerror=fail;read.readAsDataURL(blob);
      });
    }
    const [html,css,world,script]=await Promise.all(['stories.html','journeys/story.css','journeys/world.js','journeys/story.js'].map(async path=>(await fetchFile(path)).text()));
    const assets=await Promise.all(photos.map(x=>base64(x.src)));
    const [license,credits]=await Promise.all(['shops/licenses.txt','journeys/credits.txt'].map(async url=>(await fetchFile(url)).text()));
    const rights=license+'\n'+credits.split('\n').filter((line,i)=>i<3||data.images.some(name=>line.startsWith(name+'.webp'))).join('\n');
    const fonts=await Promise.all(['Regular','Bold','Light'].map(async (weight,i)=>
      '@font-face{font-family:Vazirmatn;font-weight:'+ [400,700,300][i]+';src:url('+await base64('fonts/vazirmatn/Vazirmatn-'+weight+'.woff2')+')}'));
    const json=obj=>JSON.stringify(obj).replace(/</g,'\\u003c');
    const source=html.replace(/<link[^>]+stylesheet[^>]+>/g,'').replace('</head>',()=>'<style>/*'+rights+'*/'+fonts.join('')+css+'</style></head>')
      .replace(/<script src=[\s\S]*<\/script>/,()=>'<script>window.journeyFiles='+json(assets)+';window.JourneyRoutes='+json({[id]:custom})+';\n'+world+'\n'+script.replace(/<\/script/gi,'<\\/script')+'\n</script>');
    save(new Blob([source],{type:'text/html;charset=utf-8'}),id+'.html');
  }
  sync(0);scroll();
})();
