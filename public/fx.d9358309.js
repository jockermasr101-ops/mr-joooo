/* MR JOO — fx: بيضيف العناصر الزخرفية. لو فشل، الموقع بيشتغل عادي. */
(function(){'use strict';
var d=document;function el(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e}
function sec(id,fn){var s=d.getElementById(id);if(s)try{fn(s)}catch(e){}}
function edge(s,kind){s.classList.add('fx-has');var e=el('div','fx-edge fx-'+kind);
  if(kind==='ruler'){e.innerHTML='<em style="left:12%">00:04</em><em style="left:34%">00:08</em><em style="left:56%">00:12</em><em style="left:78%">00:16</em><i class="fx-ph"><b>00:00:00:00</b></i>'}
  s.appendChild(e)}
sec('hero',function(s){s.appendChild(el('span','fx-ring fx-r1'));s.appendChild(el('span','fx-ring fx-r2'));s.appendChild(el('span','fx-ring fx-r3'));
  var h=s.querySelector('.hcard h1');if(h)h.insertAdjacentElement('afterend',el('div','fx-hline','<s style="left:22%"></s><s style="left:50%"></s><s style="left:78%"></s><b></b>'));0});
sec('works',function(s){0});
sec('services',function(s){s.appendChild(el('span','fx-blob fx-b1'));s.appendChild(el('span','fx-blob fx-b2'));
  0});
sec('ba',function(s){0});
sec('cases',function(s){0});
sec('voices',function(s){0});
sec('process',function(s){var c=['#2b3df2','#8da2ff','#ffb23e','#bcdcfb'];s.querySelectorAll('.board .pc').forEach(function(p,i){var n=el('span','fx-pin');n.style.setProperty('--pc',c[i%4]);p.appendChild(n)});0});
sec('price',function(s){0});
sec('contact',function(s){var e=s.querySelector('h2 em');if(e)e.insertAdjacentHTML('beforeend','<svg class="fx-scrib" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M8 22C6 6 70-2 94 12c12 10-14 26-54 24C8 34-2 22 14 10"/></svg>')});
d.querySelectorAll('section[data-edge]').forEach(function(s){edge(s,s.dataset.edge)});
var PG={hero:'/',ba:'/',voices:'/',works:'/works',library:'/works',services:'/services',process:'/services',price:'/services',cases:'/cases',contact:'/contact'};
var og=window.goSec;window.goSec=function(id){var e=d.getElementById(id);if(e&&e.hidden&&PG[id]){location.href=PG[id]+'#'+id;return}if(og)og(id)};
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(a){a.forEach(function(x){if(x.isIntersecting)x.target.classList.add('fx-in')})},{threshold:.3});d.querySelectorAll('section').forEach(function(s){io.observe(s)})}
else d.querySelectorAll('section').forEach(function(s){s.classList.add('fx-in')});

/* اللغة: افتراضيًا حسب لغة المتصفح، وبتتحفظ بين الصفحات */
(function(){var b=d.getElementById('lang');if(!b||typeof lang==='undefined')return;var K='mjlang',s='';try{s=localStorage.getItem(K)||''}catch(e){}
  if(!s)s=/^ar/i.test(navigator.language||'ar')?'ar':'en';
  if(s==='en'&&lang==='ar')b.click();
  b.addEventListener('click',function(){setTimeout(function(){try{localStorage.setItem(K,lang)}catch(e){}},0)});
  })();

/* v6: أزرار +/− للحاسبة، روابط الفوتر من إعدادات التواصل، وزر للأعلى */
(function(){
function steppers(){d.querySelectorAll('#rows .row').forEach(function(r){var i=r.querySelector('input');if(!i||r.querySelector('.stg'))return;
  var g=el('div','stg');i.parentNode.insertBefore(g,i);
  function mk(t,k,l){var b=el('button','stp');b.type='button';b.textContent=t;b.setAttribute('aria-label',l);b.addEventListener('click',function(e){e.preventDefault();var v=Math.max(0,(+i.value||0)+k),mx=+i.max;if(mx&&v>mx)v=mx;i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))});return b}
  g.appendChild(mk('\u2212',-1,'-1'));g.appendChild(i);g.appendChild(mk('+',1,'+1'))})}
try{steppers();var rw=d.getElementById('rows');if(rw&&window.MutationObserver)new MutationObserver(steppers).observe(rw,{childList:true})}catch(e){}
function foot(){try{if(typeof cfg==='undefined'||!cfg.contact)return;var w=String(cfg.contact.wa||'').replace(/\D/g,''),t=String(cfg.contact.tg||'').replace(/\D/g,''),a=d.getElementById('ftwa'),b=d.getElementById('fttg');if(a&&w)a.href='https://wa.me/'+w;if(b&&t)b.href='https://t.me/+'+t;[['ftfb','fb'],['ftig','ig']].forEach(function(x){var e=d.getElementById(x[0]),u=String(cfg.contact[x[1]]||'');if(e){var ok=/^https:\/\//i.test(u);e.hidden=!ok;if(ok)e.href=u}})}catch(e){}}
foot();try{if(typeof renderAll==='function'){var ra=renderAll;renderAll=function(){var r=ra.apply(this,arguments);foot();return r}}}catch(e){}
var up=el('button','up-b');up.type='button';up.id='toTop';up.setAttribute('aria-label','Back to top');up.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>';d.body.appendChild(up);
up.addEventListener('click',function(){var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;window.scrollTo({top:0,behavior:rm?'auto':'smooth'})});
var lastY=window.pageYOffset||0,dirUp=false;
function upv(){var y=window.pageYOffset||d.documentElement.scrollTop,dy=y-lastY;
 if(Math.abs(dy)>6){dirUp=dy<0;lastY=y}
 var nearEnd=(y+innerHeight)>=(d.documentElement.scrollHeight-160),sb=d.getElementById('sup');
 up.classList.toggle('on',y>700&&(dirUp||nearEnd));
 if(sb){var pOpen=!d.getElementById('supp').hidden;sb.classList.toggle('hide',!pOpen&&y>240&&!dirUp&&!nearEnd)}}
window.addEventListener('scroll',upv,{passive:true});upv();
})();

/* v7: زر الدعم العائم + لوحة الدعم. الشات من tawk.to (بيتحمّل أول ما الزائر يدوس "دردش") */
(function(){
var TAWK='https://embed.tawk.to/6b0cb9957a11e467e28ed611/1k8kr9stp';
function L(a,e){return (typeof lang!=='undefined'&&lang==='en')?e:a}
function ic(p){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var HS='<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>';
var X='<path d="M18 6 6 18M6 6l12 12"/>',CH='<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',WA='<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.8A8 8 0 1 1 21 12z"/>',TG='<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',ML='<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>';
var btn=el('button','sup-b');btn.type='button';btn.id='sup';btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','supp');btn.setAttribute('aria-label',L('الدعم الفني','Support'));
btn.innerHTML='<span class="i-h">'+ic(HS).replace('width="22" height="22"','width="26" height="26"')+'</span><span class="i-x">'+ic(X).replace('width="22" height="22"','width="26" height="26"')+'</span><span class="sup-l" data-ar="الدعم" data-en="Support">'+L('الدعم','Support')+'</span>';
var p=el('div','sup-p');p.id='supp';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label',L('الدعم الفني','Support'));
function card(cls,i,t1,t2,id){var ico=i.indexOf('img:')===0?'<img src="'+i.slice(4)+'" alt="" width="42" height="42" decoding="async">':ic(i);return '<'+(id==='sc'?'button type="button"':'a')+' class="'+cls+'" id="'+id+'"'+(id==='sc'?'':' target="_blank" rel="noopener noreferrer"')+'><span class="ic">'+ico+'</span><span><b data-ar="'+t1[0]+'" data-en="'+t1[1]+'">'+L(t1[0],t1[1])+'</b><small data-ar="'+t2[0]+'" data-en="'+t2[1]+'">'+L(t2[0],t2[1])+'</small></span></'+(id==='sc'?'button':'a')+'>'}
p.innerHTML='<div class="sup-h"><div class="br">MR JOO.</div><h3 data-ar="الدعم الفني" data-en="Support">'+L('الدعم الفني','Support')+'</h3><p data-ar="اسأل عن الخدمات أو الأسعار أو أي مشكلة، وهنرد عليك." data-en="Ask about services, pricing or any issue and we will reply.">'+L('اسأل عن الخدمات أو الأسعار أو أي مشكلة، وهنرد عليك.','Ask about services, pricing or any issue and we will reply.')+'</p></div><div class="sup-c">'
 +card('pri',CH,['دردش معنا الآن','Chat with us now'],['ابعت رسالتك وهنرد عليك','Send a message and we will reply'],'sc')
 +card('','img:/media/ic/wa.webp',['واتساب','WhatsApp'],['كلّمنا مباشرة على واتساب','Message us on WhatsApp'],'swa')
 +card('','img:/media/ic/tg.webp',['تيليجرام','Telegram'],['راسلنا على تيليجرام','Message us on Telegram'],'stg')
 +card('','img:/media/ic/ml.webp',['إيميل','Email'],['info.youssef.alaa@gmail.com','info.youssef.alaa@gmail.com'],'sml')+'<div class="sup-s" id="sups" hidden><span data-ar="تابعنا" data-en="Follow us">'+L('تابعنا','Follow us')+'</span><a id="sfb" href="#" target="_blank" rel="noopener noreferrer" aria-label="Facebook" hidden><img src="/media/ic/fb.webp" alt="" width="42" height="42"></a><a id="sig" href="#" target="_blank" rel="noopener noreferrer" aria-label="Instagram" hidden><img src="/media/ic/ig.webp" alt="" width="42" height="42"></a></div></div>';
d.body.appendChild(p);d.body.appendChild(btn);
function links(){try{var f=d.getElementById('fab'),w=p.querySelector('#swa'),t=p.querySelector('#stg'),m=p.querySelector('#sml');if(f&&f.href)w.href=f.href;else w.href='/contact';var tg=(typeof cfg!=='undefined'&&cfg.contact)?String(cfg.contact.tg||'').replace(/\D/g,''):'';t.href=tg?'https://t.me/+'+tg:'/contact';m.href='mailto:info.youssef.alaa@gmail.com';var so=d.getElementById('sups'),any=0;[['sfb','fb'],['sig','ig']].forEach(function(x){var e=d.getElementById(x[0]),u=(typeof cfg!=='undefined'&&cfg.contact)?String(cfg.contact[x[1]]||''):'',ok=/^https:\/\//i.test(u);if(e){e.hidden=!ok;if(ok){e.href=u;any=1}}});if(so)so.hidden=!any}catch(e){}}
links();try{if(typeof renderAll==='function'){var r0=renderAll;renderAll=function(){var r=r0.apply(this,arguments);links();return r}}}catch(e){}
var lb=d.getElementById('lang');if(lb)lb.addEventListener('click',function(){setTimeout(function(){btn.setAttribute('aria-label',L('الدعم الفني','Support'));p.setAttribute('aria-label',L('الدعم الفني','Support'));links()},0)});
function open_(o){p.hidden=!o;btn.setAttribute('aria-expanded',o?'true':'false');if(o){var f=p.querySelector('#sc');if(f)f.focus()}}
btn.addEventListener('click',function(){open_(p.hidden)});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){open_(false);btn.focus()}});
d.addEventListener('click',function(e){if(!p.hidden&&!p.contains(e.target)&&!btn.contains(e.target))open_(false)});
/* tawk.to */
var state=0;
function tw(cb){window.Tawk_API=window.Tawk_API||{};
  if(state===2){cb();return}
  Tawk_API.onLoad=function(){state=2;try{Tawk_API.hideWidget()}catch(e){}cb()};
  Tawk_API.onChatMinimized=function(){try{Tawk_API.hideWidget()}catch(e){}};
  Tawk_API.onChatEnded=function(){try{Tawk_API.hideWidget()}catch(e){}};
  if(state===0){state=1;window.Tawk_LoadStart=new Date();var s=d.createElement('script');s.async=true;s.src=TAWK;s.charset='UTF-8';s.setAttribute('crossorigin','*');s.onerror=function(){state=0;fail()};d.head.appendChild(s)}}
function fail(){var b=p.querySelector('#sc b');if(b){b.textContent=L('تعذّر تحميل الشات، جرّب واتساب','Chat failed to load, try WhatsApp');setTimeout(function(){b.textContent=L('دردش معنا الآن','Chat with us now')},5000)}}
p.querySelector('#sc').addEventListener('click',function(){var b=this.querySelector('b');b.textContent=L('جاري الاتصال...','Connecting...');
  tw(function(){b.textContent=L('دردش معنا الآن','Chat with us now');try{Tawk_API.showWidget();Tawk_API.maximize()}catch(e){fail()}open_(false)});
  setTimeout(function(){if(state!==2)fail()},9000)});
})();

/* v8: aria-label لحقول الفورم بلغة الصفحة */
(function(){
function L(a,e){return (typeof lang!=='undefined'&&lang==='en')?e:a}
function sync(){[['bn','الاسم','Name'],['bc','طريقة التواصل','Contact'],['bs','الخدمة','Service'],['bm','الرسالة','Message']].forEach(function(x){var e=d.getElementById(x[0]);if(e)e.setAttribute('aria-label',L(x[1],x[2]))})}
sync();var lb=d.getElementById('lang');if(lb)lb.addEventListener('click',function(){setTimeout(sync,0)});
})();

/* v13: أي بطاقة لسه نصها "اكتب هنا/اسم العميل" بتفضل مخفية لحد ما تتكتب فعلًا */
(function(){
var PH=/اكتب هنا|اسم العميل|النشاط \/ المدينة|Describe the|Write the client|Client name|Business \/ City/;
function ph(n){var bad=0;n.querySelectorAll('[data-ar],[data-en]').forEach(function(x){if(PH.test((x.getAttribute('data-ar')||'')+' '+(x.getAttribute('data-en')||'')))bad=1});return bad}
var cs=d.querySelectorAll('.fx-case'),qs=d.querySelectorAll('.fx-q'),sh=0;
cs.forEach(function(c){if(ph(c))c.hidden=true;else sh++});
qs.forEach(function(q){if(ph(q))q.hidden=true});
var cw=d.querySelector('.fx-cases');
if(cw&&cs.length&&!sh){var e=el('div','fx-empty');e.innerHTML='<span data-ar="بنجهّز دراسات الحالة من شغل حقيقي وهتتضاف هنا قريبًا." data-en="Case studies from real projects are coming soon.">'+L2('بنجهّز دراسات الحالة من شغل حقيقي وهتتضاف هنا قريبًا.','Case studies from real projects are coming soon.')+'</span><br><a href="/works" data-ar="شوف الأعمال" data-en="See the work">'+L2('شوف الأعمال','See the work')+'</a>';cw.appendChild(e)}
var vs=d.getElementById('voices');if(vs&&qs.length){var any=0;qs.forEach(function(q){if(!q.hidden)any=1});if(!any)vs.hidden=true}
function L2(a,b){return (typeof lang!=='undefined'&&lang==='en')?b:a}
})();

/* v13b: في صفحة التواصل مفيش داعي لتكرار زر "ابدأ مشروعك" في الفوتر */
(function(){if(/\/contact(\.html)?\/?$/.test(location.pathname)){var f=d.querySelector('.ft-cta');if(f)f.hidden=true}})();
})();

/* v16: كلمات MR JOO الكبيرة تتظبط على عرض الشاشة مهما كان الخط */
(function(){
function fit(){document.querySelectorAll('.hcard .wm,.ft-mark').forEach(function(e){e.style.fontSize='';var box=e.parentElement,max=box.clientWidth-parseFloat(getComputedStyle(box).paddingLeft||0)-parseFloat(getComputedStyle(box).paddingRight||0);if(!max)return;var w=e.scrollWidth;if(w>max){var fs=parseFloat(getComputedStyle(e).fontSize);e.style.fontSize=Math.floor(fs*max/w*0.97)+'px'}})}
window.__fitWm=fit;fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);window.addEventListener('resize',fit);window.addEventListener('load',fit);
})();

/* v20: خطوط جوجل بدون inline handler، وEnter يبعت الفورم، وبديل لو الباك إند مش متفعّل */
(function(){
var g=document.getElementById('gf');if(g){var on=function(){g.media='all'};if(g.sheet)on();else g.addEventListener('load',on);setTimeout(on,3000)}
var bb=document.getElementById('bb');if(!bb)return;
['bn','bc'].forEach(function(id){var e=document.getElementById(id);if(e)e.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();bb.click()}})});
if(!window.MJ){bb.addEventListener('click',function(){var bo=document.getElementById('bo'),w=(typeof cfg!=='undefined'&&cfg.contact)?String(cfg.contact.wa||'').replace(/\D/g,''):'';var ar=document.documentElement.lang!=='en';var m=(document.getElementById('bm')||{}).value||'',n=(document.getElementById('bn')||{}).value||'';
 if(!bo)return;bo.className='bo er';bo.innerHTML=(ar?'الإرسال المباشر مش متاح دلوقتي. ابعت رسالتك على واتساب: ':'Direct sending is unavailable right now. Send your message on WhatsApp: ')+(w?'<a href="https://wa.me/'+w+'?text='+encodeURIComponent((n?n+' — ':'')+m)+'" target="_blank" rel="noopener">'+(ar?'واتساب':'WhatsApp')+'</a>':'')})}
})();
