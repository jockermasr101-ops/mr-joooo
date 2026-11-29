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
  try{localStorage.removeItem('mjth')}catch(e){}})();
})();
