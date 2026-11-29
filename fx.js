/* MR JOO — fx: بيضيف العناصر الزخرفية. لو فشل، الموقع بيشتغل عادي. */
(function(){'use strict';
var d=document;function el(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e}
function sec(id,fn){var s=d.getElementById(id);if(s)try{fn(s)}catch(e){}}
function edge(s,kind){s.classList.add('fx-has');var e=el('div','fx-edge fx-'+kind);
  if(kind==='ruler'){e.innerHTML='<em style="left:12%">00:04</em><em style="left:34%">00:08</em><em style="left:56%">00:12</em><em style="left:78%">00:16</em><i class="fx-ph"><b>00:00:00:00</b></i>'}
  s.appendChild(e)}
sec('hero',function(s){s.appendChild(el('span','fx-ring fx-r1'));s.appendChild(el('span','fx-ring fx-r2'));s.appendChild(el('span','fx-ring fx-r3'));
  var h=s.querySelector('.hcard h1');if(h)h.insertAdjacentElement('afterend',el('div','fx-hline','<s style="left:22%"></s><s style="left:50%"></s><s style="left:78%"></s><b></b>'));edge(s,'torn')});
sec('works',function(s){var h=s.querySelector('h2');if(h){h.classList.add('fx-cn');h.insertAdjacentHTML('beforeend','<i></i><i></i><i></i><i></i>')}edge(s,'film')});
sec('services',function(s){s.appendChild(el('span','fx-blob fx-b1'));s.appendChild(el('span','fx-blob fx-b2'));
  var h=s.querySelector('h2');if(h)h.insertAdjacentElement('afterend',el('div','fx-sel','<i></i><i></i>'));edge(s,'ruler')});
sec('ba',function(s){edge(s,'film')});
sec('process',function(s){var c=['#2b3df2','#8da2ff','#ffb23e','#bcdcfb'];s.querySelectorAll('.board .pc').forEach(function(p,i){var n=el('span','fx-pin');n.style.setProperty('--pc',c[i%4]);p.appendChild(n)});edge(s,'ruler')});
sec('price',function(s){edge(s,'film')});
sec('contact',function(s){var e=s.querySelector('h2 em');if(e)e.insertAdjacentHTML('beforeend','<svg class="fx-scrib" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M8 22C6 6 70-2 94 12c12 10-14 26-54 24C8 34-2 22 14 10"/></svg>')});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(a){a.forEach(function(x){if(x.isIntersecting)x.target.classList.add('fx-in')})},{threshold:.3});d.querySelectorAll('section').forEach(function(s){io.observe(s)})}
else d.querySelectorAll('section').forEach(function(s){s.classList.add('fx-in')});
})();
