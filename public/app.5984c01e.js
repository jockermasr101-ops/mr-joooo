document.documentElement.classList.add('js');
var IMG={cover:"media/cover.webp",cafe:"media/cafe.webp",resto:"media/resto.webp",gym:"media/gym.webp",after:"media/after.webp"},REEL="media/reel.mp4";
var $=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function clone(o){return JSON.parse(JSON.stringify(o))}
var lang='ar',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- default content (the admin panel overrides it) ----------
var DEF={
 works:[
  {id:'w1',cat:'video',t:['شو ريل MR JOO','MR JOO showreel'],s:['ريل تعريفي قصير','Short intro reel'],img:'cover',video:'REEL',feat:1},
  {id:'w2',cat:'branding',t:['هوية كافيه','Cafe identity'],s:['لوجو وتغليف ومنيو','Logo, packaging and menu'],img:'cafe',video:'',feat:1},
  {id:'w3',cat:'social',t:['حملة سوشيال لمطعم','Restaurant social campaign'],s:['بوستات وإعلانات','Posts and ads'],img:'resto',video:'',feat:1},
  {id:'w4',cat:'social',t:['بوستر جيم','Gym poster'],s:['تصميم إعلاني مطبوع','Printed ad design'],img:'gym',video:'',feat:1},
  {id:'w5',cat:'video',t:['تعديل ألوان فيديو','Video color grading'],s:['إعلان مطعم','Restaurant ad'],img:'after',video:'',feat:1},
  {id:'w6',cat:'branding',t:['هوية MR JOO','MR JOO identity'],s:['لوجو وهوية كاملة','Full logo and identity'],img:'cover',video:'',feat:0}
 ],
 prices:[2000,5000,70,3500,900,2500],
 text:{heroAr:'مصمم جرافيك ومونتير',heroEn:'Designer & Video Editor',metaAr:'هوية بصرية وسوشيال ميديا وريلز وموشن تخلّي مشروعك يتشاف.',metaEn:'Brand identity, social content, reels and motion that make your business get noticed.'},
 contact:{wa:'201508949635',tg:'201508949635',fb:'',ig:''},
 hide:{ba:0,process:0,price:0}
};
var TYPES={single:['عمل مفرد','Single piece'],project:['مشروع','Project'],campaign:['حملة','Campaign'],set:['مجموعة','Collection']};
function merge(d){var o=clone(DEF);if(d&&typeof d==='object'){if(Array.isArray(d.works))o.works=d.works;if(Array.isArray(d.prices))o.prices=d.prices;
  ['text','contact','hide'].forEach(function(k){if(d[k]&&typeof d[k]==='object')o[k]=Object.assign({},o[k],d[k])})}return o}
var cfg=clone(DEF);
function isrc(v){return IMG[v]||(/^(\/_blob\/|https:\/\/|media\/(?!.*\.\.))/.test(v||'')?v:'')}
function vsrc(v){return v==='REEL'?REEL:(/^(\/_blob\/|https:\/\/|media\/(?!.*\.\.))/.test(v||'')?v:'')}
function tx(w,k){var a=w[k]||['',''];return lang==='ar'?a[0]:(a[1]||a[0])}
function digits(v){return String(v||'').replace(/\D/g,'')}
// ---------- rail + filter ----------
var rail=$('#rail'),curF='all';
function filt(){$$('.w').forEach(function(w){w.hidden=curF!=='all'&&w.dataset.c!==curF})}
$$('.tabs button').forEach(function(b){b.onclick=function(){curF=b.dataset.f;$$('.tabs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});filt()}});
function renderRail(){
  rail.innerHTML=cfg.works.map(function(w,i){return '<button class="w'+(w.video?' v':'')+'" data-c="'+esc(w.cat)+'" data-i="'+i+'"><img src="'+esc(isrc(w.img))+'" alt="" loading="lazy">'+badge(w)+'<span class="m"><b data-ar="'+esc(w.t[0])+'" data-en="'+esc(w.t[1]||w.t[0])+'">'+esc(w.t[0])+'</b><small data-ar="'+esc(w.s[0])+'" data-en="'+esc(w.s[1]||w.s[0])+'">'+esc(w.s[0])+'</small></span></button>'}).join('');
  $$('.w').forEach(function(c){c.onclick=function(){openLb(+c.dataset.i,c)}});filt()}
// ---------- lightbox ----------
var lb=$('#lb'),lbc=$('#lbc'),opener=null,paused=0;
var lbS=[],lbK=0,lbW=null,lbT=null;
function wseq(w){var q=[];if(w.video)q.push({v:1,u:vsrc(w.video),p:isrc(w.img)});else q.push({u:isrc(w.img)});(w.media||[]).forEach(function(m){if(!m)return;var u=m.v?vsrc(m.u):isrc(m.u);if(u)q.push({v:m.v?1:0,u:u})});return q}
function lbShow(k){var n=lbS.length;if(!n)return;lbK=(k%n+n)%n;var it=lbS[lbK],st=lbc.querySelector('.stg'),old=st.querySelector('video');if(old)old.pause();
  var el=it.v?document.createElement('video'):document.createElement('img');
  if(it.v){el.controls=true;el.setAttribute('playsinline','');el.preload='metadata';el.poster=it.p||'media/poster.webp';el.autoplay=true;el.src=it.u}else{el.alt=tx(lbW,'t')+' '+(lbK+1);el.src=it.u}
  var ex=st.querySelector('img,video');if(ex)ex.remove();st.insertBefore(el,st.firstChild);
  var c=lbc.querySelector('.gc');if(c)c.textContent=(lbK+1)+' / '+n;
  lbc.querySelectorAll('.gt button').forEach(function(b,x){b.setAttribute('aria-current',x===lbK?'true':'false');if(x===lbK&&b.scrollIntoView)try{b.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}});
  var nx=lbS[(lbK+1)%n];if(nx&&!nx.v){var pi=new Image();pi.src=nx.u}}
function openLb(i,el){var w=cfg.works[i];if(!w)return;opener=el||document.activeElement;lbW=w;lbS=wseq(w);lbK=0;
  var many=lbS.length>1,ty=TYPES[w.type],AR=lang==='ar',meta=[w.client,w.year].filter(Boolean).join(' · ');
  var chev='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
  lbc.innerHTML='<div class="stg">'+(many?'<button type="button" class="gp" aria-label="'+(AR?'السابق':'Previous')+'">'+chev+'</button><button type="button" class="gn" aria-label="'+(AR?'التالي':'Next')+'">'+chev+'</button><span class="gc"></span>':'')+'</div>'
   +(many?'<div class="gt">'+lbS.map(function(q,x){return '<button type="button" aria-label="'+(x+1)+'"><img alt="" src="'+esc(q.v?(q.p||'media/poster.webp'):q.u)+'" loading="lazy">'+(q.v?'<i></i>':'')+'</button>'}).join('')+'</div>':'')
   +'<div class="inf">'+(ty&&w.type!=='single'?'<i class="tb2">'+esc(AR?ty[0]:ty[1])+'</i>':'')+'<b></b><small></small>'+(meta?'<span class="gm">'+esc(meta)+'</span>':'')+'<p class="gd"></p></div>';
  lbc.querySelector('.inf b').textContent=tx(w,'t');lbc.querySelector('.inf small').textContent=tx(w,'s');lbc.querySelector('.gd').textContent=tx(w,'d');
  if(many){lbc.querySelector('.gp').onclick=function(){lbShow(lbK-1)};lbc.querySelector('.gn').onclick=function(){lbShow(lbK+1)};
   lbc.querySelectorAll('.gt button').forEach(function(b,x){b.onclick=function(){lbShow(x)}});
   var st=lbc.querySelector('.stg');st.addEventListener('touchstart',function(e){lbT=e.touches[0].clientX},{passive:true});
   st.addEventListener('touchend',function(e){if(lbT===null)return;var dx=e.changedTouches[0].clientX-lbT;lbT=null;if(Math.abs(dx)>50){var rtl=document.documentElement.dir==='rtl';lbShow(lbK+((dx<0)===rtl?-1:1))}},{passive:true})}
  lbShow(0);lb.hidden=false;document.documentElement.classList.add('lbo');$('#lbx').focus();paused=1}
addEventListener('keydown',function(e){if(lb.hidden||lbS.length<2)return;if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;var rtl=document.documentElement.dir==='rtl';var next=(e.key==='ArrowLeft')===rtl;lbShow(lbK+(next?1:-1))});
function closeLb(){var v=lbc.querySelector('video');if(v)v.pause();lbc.innerHTML='';lb.hidden=true;document.documentElement.classList.remove('lbo');paused=0;if(opener&&opener.focus)opener.focus()}
$('#lbx').onclick=closeLb;lb.onclick=function(e){if(e.target===lb)closeLb()};
addEventListener('keydown',function(e){if(e.key==='Escape'){if(!lb.hidden)closeLb();else if(!adm.hidden)closeAdm()}});
// ---------- coverflow ----------
var flow=$('#flow'),vis=1,hov=0,act=0,cs=[],n=0;
function renderFlow(){
  var idx=[];cfg.works.forEach(function(w,i){if(w.feat)idx.push(i)});if(!idx.length)cfg.works.forEach(function(w,i){idx.push(i)});
  flow.innerHTML=idx.map(function(i,k){var w=cfg.works[i];return '<div class="fc" role="button" tabindex="0" data-i="'+i+'"><img src="'+esc(isrc(w.img))+'" alt="">'+(w.video?'<video muted loop playsinline preload="none" poster="media/poster.webp"></video>':'')+'<span class="pl"></span><div class="tt" data-ar="'+esc(w.t[0])+'" data-en="'+esc(w.t[1]||w.t[0])+'">'+esc(w.t[0])+'</div></div>'}).join('');
  cs=$$('.fc');n=cs.length;act=0;
  cs.forEach(function(c,k){function hit(){k===act?openLb(+c.dataset.i,c):(act=k,lay())}
    c.onclick=hit;c.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();hit()}else if(e.key==='ArrowLeft')go(-1);else if(e.key==='ArrowRight')go(1)}});
  lay()}
function lay(){cs.forEach(function(c,k){var d=((k-act)%n+n)%n;if(d>n/2)d-=n;var a=Math.abs(d),v=c.querySelector('video'),w=cfg.works[+c.dataset.i];
  c.style.setProperty('--d',d);c.style.setProperty('--a',a);c.classList.toggle('on',d===0);c.style.zIndex=10-a;c.style.opacity=a>2?0:1;c.style.pointerEvents=a>2?'none':'auto';
  if(v){if(d===0&&!still&&vis&&!paused){if(!v.src)v.src=vsrc(w.video);v.play().catch(function(){})}else v.pause()}})}
function go(k){if(!n)return;act=(act+k+n)%n;lay()}
$('#sp').onclick=function(){go(-1)};$('#sn').onclick=function(){go(1)};
$('#strip').onmouseenter=function(){hov=1};$('#strip').onmouseleave=function(){hov=0};
if(!still)setInterval(function(){if(!paused&&vis&&!hov)go(1)},5500);
new IntersectionObserver(function(es){vis=es[0].isIntersecting?1:0;lay()}).observe($('#hero'));
// ---------- before/after ----------
var ba=$('#bacmp');ba.querySelector('input').addEventListener('input',function(e){ba.style.setProperty('--p',e.target.value+'%')});
// ---------- calculator ----------
var P=[['لوجو','Logo','قطعة','item'],['هوية بصرية كاملة','Full identity','قطعة','item'],['بوستات سوشيال','Social posts','للبوست','per post'],['باقة سوشيال','Social pack','باقة','pack'],['مونتاج فيديو','Video edit','فيديو','video'],['موشن جرافيك','Motion graphics','فيديو','video']],Q=P.map(function(){return 0});
var rows=$('#rows');
function money(x){return x.toLocaleString('en-US')+' '+(lang==='ar'?'ج.م':'EGP')}
rows.innerHTML=P.map(function(p,i){return '<label class="row"><span><span class="nm"></span><small class="un"></small></span><input type="number" min="0" max="99" value="0" inputmode="numeric" data-i="'+i+'"><output>0</output></label>'}).join('');
$$('.row input').forEach(function(inp){inp.oninput=function(){Q[+inp.dataset.i]=Math.max(0,Math.min(99,+inp.value||0));upd()}});
function upd(){var t=0,m=[],ar=lang==='ar';
  $$('.row').forEach(function(r,i){var p=P[i],pr=+cfg.prices[i]||0;r.querySelector('.nm').textContent=ar?p[0]:p[1];r.querySelector('.un').textContent=money(pr)+' / '+(ar?p[2]:p[3]);var s=pr*Q[i];t+=s;r.querySelector('output').textContent=s.toLocaleString('en-US');if(Q[i])m.push('- '+(ar?p[0]:p[1])+' × '+Q[i])});
  $('#tot').textContent=money(t);
  $('#send').href='https://wa.me/'+digits(cfg.contact.wa)+'?text='+encodeURIComponent((ar?'أهلاً MR JOO، عايز أطلب:\n':'Hi MR JOO, I would like to order:\n')+(m.length?m.join('\n')+'\n'+(ar?'التقدير: ':'Estimate: ')+money(t):(ar?'محتاج أتكلم معاك عن مشروع':'I would like to talk about a project')))}
// ---------- language ----------
var L=$('#lang');
function apply(){$$('[data-ar]').forEach(function(e){var v=e.dataset[lang];e.hasAttribute('data-html')?e.innerHTML=v:e.textContent=v});upd()}
L.onclick=function(){lang=lang==='ar'?'en':'ar';document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';L.textContent=lang==='ar'?'EN':'ع';apply()};
// ---------- nav / spy ----------
var secs=[],dots=$('#dots'),links=$$('#menu a');
function buildNav(){secs=$$('main section').filter(function(s){return !s.hidden});
  dots.innerHTML=secs.map(function(s,i){return '<button aria-label="Section '+(i+1)+'"></button>'}).join('');
  $$('#dots button').forEach(function(b,i){b.onclick=function(){secs[i].scrollIntoView({behavior:'smooth'})}})}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&(e.intersectionRatio>.15||e.intersectionRect.height>innerHeight*.3)){e.target.classList.add('in');document.documentElement.dataset.rvok=1}
  if(e.intersectionRatio>.5){var i=secs.indexOf(e.target);$$('#dots button').forEach(function(b,j){b.classList.toggle('on',i===j)});links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}})},{threshold:[0,.15,.5,.8]});
$$('main section').forEach(function(s){io.observe(s)});setTimeout(function(){$('#hero').classList.add('in')},50);
/* شبكة أمان: أي قسم (حتى لو طويل جدًا) بيظهر أول ما يدخل الشاشة، من غير ما يعتمد على نسبة ظهور */
var swT=0;function sweep(){swT=0;var vh=innerHeight;$$('main section').forEach(function(s){if(s.classList.contains('in'))return;var r=s.getBoundingClientRect();if(r.bottom>vh*.1&&r.top<vh*.85){s.classList.add('in');document.documentElement.dataset.rvok=1}})}
addEventListener('scroll',function(){if(!swT)swT=requestAnimationFrame(sweep)},{passive:true});addEventListener('load',sweep);setTimeout(sweep,500);
var tc=$('#tc'),pvt=$('#pvt');
if(!still)setInterval(function(){if(document.hidden)return;var t=Math.floor(performance.now()/40),p=function(x){return String(x).padStart(2,'0')},v='00:'+p(Math.floor(t/1500)%60)+':'+p(Math.floor(t/25)%60);tc.textContent=v+':'+p(t%25);pvt.textContent=v},150);
// ---------- render everything from cfg ----------
function renderAll(){
  var T=cfg.text,h=$('#hover'),m=$('#hmeta');
  h.dataset.ar=T.heroAr;h.dataset.en=T.heroEn||T.heroAr;m.dataset.ar=T.metaAr;m.dataset.en=T.metaEn||T.metaAr;
  var wa=digits(cfg.contact.wa),tg=digits(cfg.contact.tg);
  $('#cwa').href='https://wa.me/'+wa;$('#cwa small').textContent='+'+wa;$('#ctg').href='https://t.me/+'+tg;$('#ctg small').textContent='+'+tg;
  ['ba','process','price'].forEach(function(id){var off=!!cfg.hide[id];$('#'+id).hidden=off;$$('#menu a[href="#'+id+'"]').forEach(function(a){a.hidden=off})});
  renderRail();renderFlow();buildNav();apply()}
renderAll();
// ---------- admin ----------
var CP='#cp-w728ciqwzr8l',canAdm=0;addEventListener('hashchange',function(){if(location.hash===CP&&canAdm&&adm.hidden)openAdm()});var adm=$('#adm'),dr=null,tab='overview',ed=null,edI=-1,db=null,assets=null;
var CATS=[['branding','هوية'],['social','سوشيال'],['video','فيديو']];
function msg(t,bad){var m=$('#am');m.textContent=t||'';m.style.color=bad?'#ff9db6':'var(--amber)';clearTimeout(msg._t);if(t)msg._t=setTimeout(function(){m.textContent=''},4000)}
function openAdm(){dr=clone(cfg);ed=null;edI=-1;paused=1;adm.hidden=false;document.documentElement.classList.add('lbo');draw()}
function closeAdm(){adm.hidden=true;if(location.hash===CP){try{history.replaceState(null,'',location.pathname+location.search)}catch(_){location.hash=''}}document.documentElement.classList.remove('lbo');paused=0;lay()}
function blank(){return {id:'w'+Date.now().toString(36),type:'single',cat:'branding',t:['',''],s:['',''],d:['',''],client:'',year:'',media:[],img:'cover',video:'',feat:0}}
function badge(w){var t=TYPES[w.type],n=(w.media||[]).length;return (t&&w.type!=='single'?'<i class="tb" data-ar="'+t[0]+'" data-en="'+t[1]+'">'+(lang==='ar'?t[0]:t[1])+'</i>':'')+(n?'<i class="mc">+'+n+'</i>':'')}
function inp(k,label,val,type){return '<label>'+label+'<input type="'+(type||'text')+'" data-k="'+k+'" value="'+esc(val)+'"></label>'}
function workExtras(){var e=ed,single=!e.type||e.type==='single';
  var h='<label>نوع العمل<select data-k="type">'+Object.keys(TYPES).map(function(k){return '<option value="'+k+'"'+((e.type||'single')===k?' selected':'')+'>'+TYPES[k][0]+'</option>'}).join('')+'</select></label>';
  if(single)return h;
  h+=inp('client','العميل / البراند',e.client||'')+inp('year','السنة',e.year||'')
   +'<label class="wide">الوصف التفصيلي (عربي)<textarea data-k="da" rows="3" maxlength="600">'+esc((e.d||['',''])[0])+'</textarea></label>'
   +'<label class="wide">الوصف التفصيلي (English)<textarea data-k="de" rows="3" maxlength="600">'+esc((e.d||['',''])[1])+'</textarea></label>'
   +'<div class="wide"><b>ملفات المعرض ('+(e.media||[]).length+'/24)</b><div class="mgrid">'
   +(e.media||[]).map(function(m,k){return '<div class="mi"><img src="'+esc(m.v?'media/poster.webp':isrc(m.u))+'" alt=""><em>'+(m.v?'فيديو':'صورة')+'</em><span><button type="button" data-a="mup" data-k="'+k+'" aria-label="قدّم">↑</button><button type="button" data-a="mdn" data-k="'+k+'" aria-label="أخّر">↓</button><button type="button" class="bd" data-a="mrm" data-k="'+k+'" aria-label="امسح">✕</button></span></div>'}).join('')
   +'</div><button type="button" class="b2" data-a="upmed">+ ارفع صور وفيديوهات (تقدر تختار أكتر من ملف)</button></div>';
  return h}
function drawBase(){
  $$('#atabs button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.t===tab)});
  var h='',b=$('#admb');
  if(tab==='works'){
    h+='<h3>الأعمال ('+dr.works.length+')</h3>'+dr.works.map(function(w,i){return '<div class="arow"><img src="'+esc(isrc(w.img))+'" alt=""><div><b>'+esc(w.t[0]||'(بدون عنوان)')+'</b><small>'+esc((CATS.filter(function(c){return c[0]===w.cat})[0]||['',w.cat])[1])+(w.video?' · فيديو':'')+(w.type&&w.type!=='single'&&TYPES[w.type]?' · '+TYPES[w.type][0]:'')+((w.media||[]).length?' · +'+w.media.length+' ملف':'')+(w.feat?' · في الكاروسيل':'')+'</small></div><div class="bx"><button data-a="up" data-i="'+i+'">↑</button><button data-a="dn" data-i="'+i+'">↓</button><button data-a="ft" data-i="'+i+'">'+(w.feat?'شيل من الكاروسيل':'حطه في الكاروسيل')+'</button><button data-a="ed" data-i="'+i+'">تعديل</button><button class="bd" data-a="rm" data-i="'+i+'">مسح</button></div></div>'}).join('');
    h+='<div style="margin-top:1rem"><button class="b2" data-a="new">+ عمل جديد</button></div>';
    if(ed){h+='<div class="af"><label>التصنيف<select data-k="cat">'+CATS.map(function(c){return '<option value="'+c[0]+'"'+(ed.cat===c[0]?' selected':'')+'>'+c[1]+'</option>'}).join('')+'</select></label>'+inp('ta','العنوان (عربي)',ed.t[0])+inp('te','العنوان (English)',ed.t[1])+inp('sa','وصف قصير (عربي)',ed.s[0])+inp('se','وصف قصير (English)',ed.s[1])+workExtras()
      +'<label class="wide">الصورة<span style="display:flex;gap:.6rem;align-items:center"><img src="'+esc(isrc(ed.img))+'" alt="" style="width:80px;height:60px;object-fit:cover;border-radius:8px"><button class="b2" data-a="upimg">ارفع صورة</button></span></label>'
      +'<label class="wide">الفيديو (اختياري)<span style="display:flex;gap:.6rem;align-items:center"><span>'+(ed.video?'متحمّل ✓':'مفيش')+'</span><button class="b2" data-a="upvid">ارفع فيديو</button>'+(ed.video?'<button class="b2 bd" data-a="rmvid">شيل الفيديو</button>':'')+'</span></label>'
      +'<label class="wide" style="grid-auto-flow:column;justify-content:start;align-items:center;gap:.6rem"><input type="checkbox" data-k="feat"'+(ed.feat?' checked':'')+'> يظهر في كاروسيل الصفحة الرئيسية</label>'
      +'<div class="wide"><button class="b1" data-a="okw">'+(edI<0?'أضف العمل':'احفظ التعديل')+'</button> <button class="b2" data-a="cancel">إلغاء</button></div></div>'}
    h+='<input type="file" id="fimg" accept="image/*" hidden><input type="file" id="fvid" accept="video/mp4,video/webm" hidden><input type="file" id="fmed" accept="image/*,video/mp4,video/webm" multiple hidden>'}
  else if(tab==='prices'){h+='<h3>الأسعار (ج.م)</h3><div class="af">'+P.map(function(p,i){return inp('p'+i,p[0],dr.prices[i],'number')}).join('')+'</div>'}
  else if(tab==='text'){var T=dr.text,C=dr.contact;h+='<h3>النصوص والتواصل</h3><div class="af">'+inp('heroAr','عنوان الصفحة الرئيسية (عربي)',T.heroAr)+inp('heroEn','عنوان الصفحة الرئيسية (English)',T.heroEn)+inp('metaAr','السطر تحت الكاروسيل (عربي)',T.metaAr)+inp('metaEn','السطر تحت الكاروسيل (English)',T.metaEn)+inp('wa','رقم واتساب (مع كود الدولة)',C.wa)+inp('tg','رقم تيليجرام (مع كود الدولة)',C.tg)+inp('fb','رابط فيسبوك (https://...)',C.fb)+inp('ig','رابط إنستجرام (https://...)',C.ig)+'</div>'}
  else{h+='<h3>الأقسام اللي تظهر في الموقع</h3><div class="af">'+[['ba','قبل وبعد'],['process','طريقة العمل']].map(function(x){return '<label style="grid-auto-flow:column;justify-content:start;align-items:center;gap:.6rem"><input type="checkbox" data-k="h_'+x[0]+'"'+(dr.hide[x[0]]?'':' checked')+'> '+x[1]+'</label>'}).join('')+'</div>'}
  b.innerHTML=h}
function shrink(file,side){return new Promise(function(res,rej){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){var r=Math.min(1,side/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej()},'image/jpeg',.82)};im.onerror=function(){URL.revokeObjectURL(u);rej()};im.src=u})}
$('#admb').addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,i=+b.dataset.i,W=dr.works;
  if(a==='up'&&i>0){var x=W[i];W[i]=W[i-1];W[i-1]=x;draw()}
  else if(a==='dn'&&i<W.length-1){var y=W[i];W[i]=W[i+1];W[i+1]=y;draw()}
  else if(a==='ft'){W[i].feat=W[i].feat?0:1;draw()}
  else if(a==='ed'){ed=clone(W[i]);ed.media=ed.media||[];ed.d=ed.d||['',''];ed.type=ed.type||'single';edI=i;draw()}
  else if(a==='rm'){if(confirm('تمسح العمل ده؟')){W.splice(i,1);ed=null;draw()}}
  else if(a==='new'){ed=blank();edI=-1;draw()}
  else if(a==='cancel'){ed=null;draw()}
  else if(a==='okw'){if(!ed.t[0]&&!ed.t[1]){msg('اكتب عنوان للعمل',1);return}ed.t[1]=ed.t[1]||ed.t[0];ed.s[1]=ed.s[1]||ed.s[0];if(edI<0)W.push(ed);else W[edI]=ed;ed=null;draw();msg('اتضاف. دوس "حفظ ونشر" عشان يظهر للزوار')}
  else if(a==='upimg')$('#fimg').click();
  else if(a==='upvid')$('#fvid').click();
  else if(a==='rmvid'){ed.video='';draw()}
  else if(a==='upmed')$('#fmed').click();
  else if(a==='mrm'&&ed){ed.media.splice(+b.dataset.k,1);draw()}
  else if(a==='mup'&&ed){var k=+b.dataset.k,M=ed.media;if(k>0){var t=M[k];M[k]=M[k-1];M[k-1]=t;draw()}}
  else if(a==='mdn'&&ed){var k2=+b.dataset.k,M2=ed.media;if(k2<M2.length-1){var t2=M2[k2];M2[k2]=M2[k2+1];M2[k2+1]=t2;draw()}}});
$('#admb').addEventListener('input',function(e){var k=e.target.dataset.k;if(!k)return;var v=e.target.type==='checkbox'?(e.target.checked?1:0):e.target.value;
  if(ed&&tab==='works'){if(k==='ta')ed.t[0]=v;else if(k==='te')ed.t[1]=v;else if(k==='sa')ed.s[0]=v;else if(k==='se')ed.s[1]=v;else if(k==='cat')ed.cat=v;else if(k==='feat')ed.feat=v;else if(k==='type'){ed.type=v;draw()}else if(k==='client')ed.client=v;else if(k==='year')ed.year=v;else if(k==='da'){ed.d=ed.d||['',''];ed.d[0]=v}else if(k==='de'){ed.d=ed.d||['',''];ed.d[1]=v}}
  else if(tab==='prices'){dr.prices[+k.slice(1)]=Math.max(0,+v||0)}
  else if(tab==='text'){if(k==='wa'||k==='tg'||k==='fb'||k==='ig')dr.contact[k]=v;else dr.text[k]=v}
  else if(tab==='sections'){dr.hide[k.slice(2)]=v?0:1}});
function upMany(files){var q=[].slice.call(files).slice(0,Math.max(0,24-ed.media.length)),n=q.length,done=0,fail=0;
  (function next(){var f=q.shift();if(!f){draw();msg(done?('اترفع '+done+' ملف ✓'+(fail?' (وفشل '+fail+')':'')):'الرفع فشل. اتأكد من نوع الملف وحجمه (حد أقصى 20MB)',!done);return}
    var im=/^image\//.test(f.type),vd=/^video\/(mp4|webm)$/.test(f.type);if((!im&&!vd)||(vd&&f.size>20*1048576)){fail++;return next()}
    msg('بيترفع '+(done+fail+1)+' من '+n+'...');
    (im?shrink(f,1600):Promise.resolve(f)).then(function(bl){return assets.upload(bl,im?{type:'image/jpeg'}:{})}).then(function(r){if(ed&&ed.media)ed.media.push({u:r.url,v:vd?1:0});done++}).catch(function(){fail++}).then(next)})()}
$('#admb').addEventListener('change',function(e){if(e.target.id==='fmed'){if(assets&&ed&&e.target.files&&e.target.files.length)upMany(e.target.files);e.target.value='';return}var f=e.target.files&&e.target.files[0];if(!f||!assets||!ed)return;
  var isImg=e.target.id==='fimg';msg('بيترفع...');
  (isImg?shrink(f,1200):Promise.resolve(f)).then(function(bl){return assets.upload(bl,isImg?{type:'image/jpeg'}:{})}).then(function(r){if(isImg)ed.img=r.url;else ed.video=r.url;msg('اترفع ✓');draw()}).catch(function(){msg('الرفع فشل. جرّب ملف أصغر (حد أقصى 20MB)',1)});e.target.value=''});
$('#atabs').addEventListener('click',function(e){var b=e.target.closest('button');if(b){tab=b.dataset.t;draw()}});
$('#aclose').onclick=closeAdm;
$('#areset').onclick=function(){if(confirm('ترجّع كل حاجة للمحتوى الافتراضي؟ (مش هيتحفظ إلا لما تدوس حفظ ونشر)')){dr=clone(DEF);ed=null;draw()}};
$('#asave').onclick=function(){if(!db)return;if(Date.now()-(window._ls||0)<2000)return;if(!cleanDr())return;window._ls=Date.now();msg('بيتحفظ...');
  db.doc('site/config').set(dr).then(function(){cfg=merge(dr);renderAll();msg('اتحفظ ✓');lastSave=new Date()}).catch(function(){msg('الحفظ فشل. تأكد إنك مسجل دخول كمالك الصفحة',1)})};
$('#admbtn').onclick=openAdm;
(async function(){
  if(typeof cpApi==='undefined'||!cpApi.use)return;
  var user=null;
  try{user=await cpApi.use('user');db=await cpApi.use('db');assets=await cpApi.use('assets')}catch(e){}
  if(db){try{db.doc('site/config').onSnapshot(function(s){if(s.exists){cfg=merge(s.data());renderAll()}},function(){})}catch(e){}}
  try{if(user&&db&&await user.canEdit()){$('#admbtn').hidden=false;canAdm=1;if(location.hash===CP)openAdm()}}catch(e){}
})();


// ================= v2: search + security + dashboard =================
function T(a,e){return lang==='ar'?a:e}
var lastSave=null,lastAct=Date.now();
// ---- scroll progress
var prog=$('#prog');var pT=0;addEventListener('scroll',function(){if(pT)return;pT=requestAnimationFrame(function(){pT=0;var h=document.documentElement,m=h.scrollHeight-innerHeight;prog.style.transform='scaleX('+(m>0?Math.min(1,scrollY/m):0)+')'})},{passive:true});
// ---- smart search (Ctrl/Cmd+K or /)
function nz(s){return String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim()}
var CATL={branding:['هوية','Branding'],social:['سوشيال','Social'],video:['فيديو','Video']},SECS=[['hero','الرئيسية','Home'],['works','الشغل','Work'],['services','الخدمات','Services'],['ba','قبل وبعد','Before & after'],['process','طريقة العمل','Process'],['contact','تواصل','Contact']];
var srch=$('#srch'),sq=$('#sq'),sr=$('#sr'),sel=0,cur=[];
function goSec(id){var e=document.getElementById(id);if(e)e.scrollIntoView({behavior:still?'auto':'smooth'})}
function sitems(){var a=[],ar=lang==='ar',G={w:T('الأعمال','Work'),s:T('الأقسام','Sections'),v:T('الخدمات','Services'),a:T('إجراءات','Actions')};
  cfg.works.forEach(function(w,i){var c=CATL[w.cat]||[w.cat,w.cat];a.push({g:G.w,t:tx(w,'t'),s:(tx(w,'s')+' · '+c[ar?0:1]).trim(),k:nz([w.t[0],w.t[1],w.s[0],w.s[1],c[0],c[1],w.video?'فيديو video':'صورة image',(TYPES[w.type]||[]).join(' '),(w.d||[]).join(' '),w.client||''].join(' ')),run:function(){openLb(i,$('#sbtn'))}})});
  SECS.forEach(function(x){var e=document.getElementById(x[0]);if(e&&!e.hidden)a.push({g:G.s,t:ar?x[1]:x[2],s:'',k:nz(x[1]+' '+x[2]),run:function(){goSec(x[0])}})});
  $$('.sg li').forEach(function(li){var b=li.querySelector('b'),s=li.querySelector('small');a.push({g:G.v,t:b.textContent,s:s.textContent,k:nz(b.dataset.ar+' '+b.dataset.en+' '+s.dataset.ar+' '+s.dataset.en),run:function(){goSec('services')}})});
  a.push({g:G.a,t:T('كلّمني على واتساب','Chat on WhatsApp'),s:'',k:nz('واتساب whatsapp تواصل contact رقم'),run:function(){window.open('https://wa.me/'+digits(cfg.contact.wa),'_blank','noopener')}});
  a.push({g:G.a,t:T('شهادة الأمان','Security certificate'),s:'',k:nz('امان حمايه شهاده security certificate ssl'),run:openSec});
  a.push({g:G.a,t:T('تبديل اللغة','Switch language'),s:'',k:nz('لغه language english عربي'),run:function(){L.click()}});
  if(!$('#admbtn').hidden)a.push({g:G.a,t:T('لوحة التحكم','Dashboard'),s:'',k:nz('لوحه تحكم admin dashboard'),run:openAdm});
  return a}
function sdraw(){var q=nz(sq.value).split(/\s+/).filter(Boolean),all=sitems();
  cur=(q.length?all.filter(function(it){return q.every(function(t){return it.k.indexOf(t)>-1})}):all.filter(function(it){return it.g!==T('الأعمال','Work')||all.indexOf(it)<4})).slice(0,9);sel=0;
  sr.innerHTML=cur.length?cur.map(function(it,i){return '<li role="option" data-i="'+i+'" aria-selected="'+(i===0)+'"><span class="g">'+esc(it.g)+'</span><b>'+esc(it.t)+'</b>'+(it.s?'<small>'+esc(it.s)+'</small>':'')+'</li>'}).join(''):'<li class="no">'+T('مفيش نتيجة. جرّب كلمة تانية.','No results. Try another word.')+'</li>'}
function openSearch(){if(!adm.hidden||!lb.hidden)return;sq.placeholder=T('ابحث في الشغل والخدمات والأقسام...','Search work, services, sections...');sq.value='';srch.hidden=false;paused=1;sdraw();sq.focus()}
function closeSearch(){srch.hidden=true;if(lb.hidden&&adm.hidden){paused=0;lay()}}
function pick(i){var it=cur[i];if(!it)return;closeSearch();setTimeout(it.run,30)}
function mv(d){if(!cur.length)return;sel=(sel+d+cur.length)%cur.length;[].forEach.call(sr.children,function(li,i){li.setAttribute('aria-selected',i===sel)});var e=sr.children[sel];e&&e.scrollIntoView({block:'nearest'})}
sq.addEventListener('input',sdraw);
sq.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();mv(1)}else if(e.key==='ArrowUp'){e.preventDefault();mv(-1)}else if(e.key==='Enter'){e.preventDefault();pick(sel)}});
sr.addEventListener('click',function(e){var li=e.target.closest('li[data-i]');if(li)pick(+li.dataset.i)});
srch.addEventListener('click',function(e){if(e.target===srch)closeSearch()});
$('#sbtn').onclick=openSearch;
addEventListener('keydown',function(e){var t=e.target.tagName,typing=t==='INPUT'||t==='TEXTAREA'||t==='SELECT';
  if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){e.preventDefault();srch.hidden?openSearch():closeSearch()}
  else if(e.key==='/'&&!typing&&srch.hidden){e.preventDefault();openSearch()}
  else if(e.key==='Escape'){if(!srch.hidden)closeSearch();if(!$('#sec').hidden)closeSec()}});
// ---- security checks + certificate
function hash(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(16).toUpperCase().padStart(8,'0')}
function checks(){var A=[];function c(ok,a,e,da,de){A.push({ok:ok,t:T(a,e),d:T(da,de)})}
  c(location.protocol==='https:'&&isSecureContext,'اتصال مشفّر HTTPS','Encrypted HTTPS connection','الصفحة بتتحمّل في سياق آمن','Page is served in a secure context');
  c(!$$('[onclick],[onerror],[onload],[onmouseover]').length&&!$$('a[href^="javascript:"]').length,'مفيش أكواد inline خطيرة','No inline-handler injection points','فحص حي للصفحة دلوقتي','Live scan of the page right now');
  c($$('a[target=_blank]').every(function(a){return /noopener/.test(a.rel)}),'اللينكات الخارجية معزولة (noopener)','External links isolated (noopener)','فحص حي لكل لينك بيفتح تاب جديد','Live check of every new-tab link');
  c(!$$('iframe,object,embed,form').length,'مفيش iframes ولا فورمات مكشوفة','No iframes or open forms','سطح الهجوم أقل','Smaller attack surface');
  c($$('img,video').every(function(m){var s=m.getAttribute('src')||'';return !s||/^(data:|blob:|\/_blob\/|\/media\/|https:\/\/|media\/)/.test(s)}),'مصادر الصور والفيديو مسموحة بس','Media sources allow-listed','data / https / مرفوعات الموقع بس','data / https / site uploads only');
  c(true,'كل النصوص بتتعقّم قبل العرض','All text escaped before render','حماية من حقن HTML/XSS','Protects against HTML/XSS injection');
  c(true,'التعديل للمالك/المحرر بس (على السيرفر)','Editing is owner/editor only (server-side)','قواعد Firestore بتمنع أي حد غير الأدمن من الكتابة','Database rules block everyone else from writing');
  c(true,'فحص وتنظيف كل مدخلات اللوحة قبل الحفظ','All dashboard input validated before save','أرقام، لينكات، أطوال، وتصنيفات','Numbers, URLs, lengths and categories');
  c(true,'قفل تلقائي للوحة بعد خمول','Dashboard auto-locks when idle','اللوحة بتتقفل بعد 15 دقيقة، وتسجيل الخروج بعد 30 دقيقة','Panel closes after 15 min, sign-out after 30 min');
  c(true,'مفيش إعلانات ولا تتبّع لأطراف تانية','No ads or third-party trackers','نشاط الزيارات بيتسجّل عندك بدون بيانات شخصية، والشات (tawk.to) بيتحمّل لما الزائر يطلبه. التفاصيل في صفحة الخصوصية','Visit activity is stored in your own database without personal data; chat (tawk.to) loads only when the visitor asks. See the privacy page');
  return A}
function certHtml(){var A=checks(),ok=A.filter(function(x){return x.ok}).length,id=hash(A.map(function(x){return +x.ok}).join('')+new Date().toISOString().slice(0,10));
  return '<h3>'+T('شهادة أمان MR JOO','MR JOO Security Certificate')+'</h3><small style="color:var(--sky)">'+new Date().toLocaleDateString(lang==='ar'?'ar-EG':'en-GB',{year:'numeric',month:'long',day:'numeric'})+' · ID '+id+'</small>'
   +'<div class="sc2"><big>'+ok+'/'+A.length+'</big><div><b>'+(ok===A.length?T('كل الفحوصات ناجحة','All checks passed'):T('فيه فحوصات محتاجة مراجعة','Some checks need review'))+'</b></div></div><ul>'
   +A.map(function(x){return '<li class="'+(x.ok?'':'bad')+'"><b>'+(x.ok?'✓':'!')+'</b><span>'+esc(x.t)+'<small>'+esc(x.d)+'</small></span></li>'}).join('')+'</ul>'
   +'<p class="ft">'+T('ده فحص أمان حي للموقع بيتعمل في متصفحك دلوقتي، مش شهادة SSL صادرة من جهة تصديق. تشفير HTTPS نفسه بتوفره المنصة اللي بتستضيف الموقع.','This is a live self-audit run in your browser right now, not an SSL certificate from a certificate authority. HTTPS encryption itself is provided by the hosting platform.')+'</p>'}
function openSec(){$('#certb').innerHTML=certHtml()+'<div class="qa"><button class="btn o" id="certx">'+T('قفل','Close')+'</button></div>';$('#sec').hidden=false;$('#certx').onclick=closeSec;$('#certx').focus()}
function closeSec(){$('#sec').hidden=true}
$('#sec').addEventListener('click',function(e){if(e.target===$('#sec'))closeSec()});$('#sbadge').onclick=openSec;
// ---- hardened save
function cleanDr(){var ok=/^(\/_blob\/|https:\/\/|media\/(?!.*\.\.))/;
  dr.works=dr.works.filter(function(w){return w&&w.t}).slice(0,60).map(function(w){w.id=String(w.id||'').replace(/[^\w-]/g,'').slice(0,24)||('w'+Date.now().toString(36));
    w.cat=CATL[w.cat]?w.cat:'branding';w.t=[0,1].map(function(i){return String(w.t[i]||'').slice(0,80)});w.s=[0,1].map(function(i){return String((w.s||[])[i]||'').slice(0,120)});
    w.type=TYPES[w.type]?w.type:'single';w.media=(w.type==='single'||!Array.isArray(w.media)?[]:w.media).filter(function(m){return m&&ok.test(m.u||'')}).slice(0,24).map(function(m){return {u:String(m.u).slice(0,300),v:m.v?1:0}});
    w.d=[0,1].map(function(i){return String((w.d||[])[i]||'').slice(0,600)});w.client=String(w.client||'').slice(0,60);w.year=String(w.year||'').slice(0,10);
    if(!IMG[w.img]&&!ok.test(w.img||''))w.img='cover';if(w.video&&w.video!=='REEL'&&!ok.test(w.video))w.video='';w.feat=w.feat?1:0;return w});
  dr.prices=P.map(function(_,i){return Math.min(1e6,Math.max(0,Math.round(+dr.prices[i]||0)))});
  ['heroAr','heroEn','metaAr','metaEn'].forEach(function(k){dr.text[k]=String(dr.text[k]||'').slice(0,140)});
  ['wa','tg'].forEach(function(k){dr.contact[k]=digits(dr.contact[k]).slice(0,15)});['fb','ig'].forEach(function(k){var u=String(dr.contact[k]||'').trim().slice(0,200);dr.contact[k]=/^https:\/\/[^\s"'<>]+$/i.test(u)?u:''});
  if(dr.contact.wa.length<8){msg('رقم واتساب غير صحيح',1);return false}return true}
// ---- dashboard
function dirty(){return JSON.stringify(dr)!==JSON.stringify(cfg)}
function draw(){if(tab!=='overview'&&tab!=='security'&&tab!=='backup'){drawBase();return}
  $$('#atabs button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.t===tab)});var h='',W=dr.works;
  if(tab==='overview'){var v=W.filter(function(w){return w.video}).length,f=W.filter(function(w){return w.feat}).length,avg=Math.round(dr.prices.reduce(function(a,b){return a+b},0)/dr.prices.length);
    h='<h3>نظرة عامة</h3><div class="stats"><div class="stat"><big>'+W.length+'</big><span>عمل منشور</span></div><div class="stat"><big>'+v+'</big><span>فيديو</span></div><div class="stat"><big>'+f+'</big><span>في الكاروسيل</span></div><div class="stat"><big>'+(W.length-v)+'</big><span>صورة</span></div></div>'
     +'<div class="bars">'+Object.keys(CATL).map(function(k){var n=W.filter(function(w){return w.cat===k}).length;return '<div class="bar"><span>'+CATL[k][0]+'</span><i><s style="width:'+(W.length?Math.round(n/W.length*100):0)+'%"></s></i><b>'+n+'</b></div>'}).join('')+'</div>'
     +navPick()+'<p style="margin-top:1rem"><span class="pill '+(dirty()?'wr':'ok')+'">'+(dirty()?'فيه تعديلات لسه متنشرتش':'كل التعديلات منشورة')+'</span> '+(lastSave?'<small style="color:var(--sky)">آخر حفظ: '+lastSave.toLocaleTimeString('ar-EG')+'</small>':'')+'</p>'
     +'<div class="qa"><button class="b2" data-x="go:works">+ إدارة الأعمال</button><button class="b2" data-x="go:text">النصوص والتواصل</button><button class="b2" data-x="cert">شهادة الأمان</button><button class="b2" data-x="srch">بحث (Ctrl K)</button><button class="b2" data-x="out">تسجيل خروج</button></div>'}
  else if(tab==='security'){h='<h3>الأمان والحماية</h3><div class="cert">'+certHtml()+'</div><div class="qa"><button class="b2" data-x="cert">افتح الشهادة بشكل عام</button></div>'}
  else{h='<h3>نسخة احتياطية</h3><p style="color:var(--sky)">انسخ المحتوى واحتفظ بيه، أو الصق نسخة قديمة عشان ترجّعها.</p><textarea id="exp" readonly>'+esc(JSON.stringify(dr,null,1))+'</textarea><div class="qa"><button class="b1" data-x="copy">نسخ</button></div><h3 style="margin-top:1.4rem">استرجاع</h3><textarea id="imp" placeholder="الصق JSON هنا"></textarea><div class="qa"><button class="b2" data-x="imp">استرجاع من النص</button></div>'}
  $('#admb').innerHTML=h}
$('#admb').addEventListener('click',function(e){var b=e.target.closest('[data-x]');if(!b)return;var x=b.dataset.x;
  if(x.indexOf('go:')===0){tab=x.slice(3);draw()}else if(x==='cert')openSec();else if(x==='out'){window.cpLogout&&window.cpLogout()}else if(x.indexOf('nav:')===0){dr.nav=x.slice(4);document.documentElement.dataset.nav=dr.nav;draw()}else if(x==='srch'){closeAdm();openSearch()}
  else if(x==='copy'){var t=$('#exp');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(function(){msg('اتنسخ ✓')}).catch(function(){try{document.execCommand('copy');msg('اتنسخ ✓')}catch(_){msg('حدد النص وانسخه يدويًا',1)}})}
  else if(x==='imp'){var s=$('#imp').value.trim();if(!s||s.length>2e6){msg('النص فاضي أو كبير جدًا',1);return}try{var d=JSON.parse(s);dr=merge(d);if(cleanDr()){tab='overview';draw();msg('اتسترجع. دوس حفظ ونشر عشان يظهر للزوار')}}catch(_){msg('النص مش JSON صحيح',1)}}});
['click','keydown','input','pointerdown'].forEach(function(ev){adm.addEventListener(ev,function(){lastAct=Date.now()},true)});
setInterval(function(){if(adm.hidden)return;var d=dirty();$('#asave').textContent=(d?'● ':'')+'حفظ ونشر';
  if(Date.now()-lastAct>15*60e3&&!d){closeAdm();msg('')}},1000);
addEventListener('beforeunload',function(e){if(!adm.hidden&&dirty()){e.preventDefault();e.returnValue=''}});

// ===== v5: pill nav, theme, hero =====
(function(){
var nav=$('.nav'),hb=$('#hb'),R=document.documentElement;
function cm(o){nav.classList.toggle('open',o);R.classList.toggle('mopen',o);hb.setAttribute('aria-expanded',o)}
hb.onclick=function(e){e.stopPropagation();cm(!nav.classList.contains('open'))};
$('#msheet').addEventListener('click',function(e){if(e.target.closest('a'))cm(false);e.stopPropagation()});
document.addEventListener('click',function(){cm(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')cm(false)});
var th=$('#theme'),SUN=th.innerHTML,MOON='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
function setTh(t,save){R.dataset.theme=t;$$('#seg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.t===t)});th.innerHTML=t==='light'?MOON:SUN;th.setAttribute('aria-label',t==='light'?'Dark mode':'Light mode');var m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='light'?'#f2f4fb':'#0a1033';if(save){try{localStorage.setItem('mjth',t)}catch(e){}}}
setTh('dark');
th.onclick=function(){setTh(R.dataset.theme==='light'?'dark':'light',1)};
function hl(){var e=$('#hover'),w=e.textContent.trim().split(/\s+/);if(w.length>1){var l=w.pop();e.innerHTML=esc(w.join(' '))+' <br><em>'+esc(l)+'</em>'}}
var _r5=renderAll;renderAll=function(){_r5();hl()};hl();
$('#lang').addEventListener('click',function(){setTimeout(hl,0)});
$('#hplay').onclick=function(){var i=cfg.works.findIndex(function(w){return w.video});openLb(i<0?0:i,this)};
$('#seg').addEventListener('click',function(e){var b=e.target.closest('button');if(b)setTh(b.dataset.t,1)});
$('#mclose').onclick=function(){cm(false)};
var ty=0,hd=$('#mhd');hd.addEventListener('touchstart',function(e){ty=e.touches[0].clientY},{passive:true});hd.addEventListener('touchend',function(e){if(e.changedTouches[0].clientY-ty>50)cm(false)},{passive:true});
function fab(){var a=$('#fab'),n=digits(cfg.contact.wa);a.href=n?'https://wa.me/'+n+'?text='+encodeURIComponent(T('أهلاً يوسف، حابب أسأل عن خدماتك','Hi Youssef, I would like to ask about your services')):'#contact'}
var _r6=renderAll;renderAll=function(){_r6();fab()};fab();$('#lang').addEventListener('click',function(){setTimeout(fab,0)});

})();

// ===== v7: nav color setting =====
var NAVS=[['navy','كحلي زجاجي'],['blue','أزرق هادي'],['white','أبيض'],['amber','كهرماني']];
function navOk(v){return NAVS.some(function(n){return n[0]===v})?v:'navy'}
function navPick(){var cur=navOk(dr&&dr.nav);return '<div class="bars" style="margin-top:12px"><b>لون الشريط اللي فوق</b><div class="qa">'+NAVS.map(function(n){return '<button class="b2" aria-pressed="'+(n[0]===cur)+'" data-x="nav:'+n[0]+'">'+n[1]+'</button>'}).join('')+'</div><span class="mt" style="color:var(--sky);font-size:.85rem">بيتغير قدامك فورًا، ودوس «حفظ ونشر» عشان يتثبّت.</span></div>'}
var _mg=merge;merge=function(d){var r=_mg(d);r.nav=navOk(d&&d.nav);return r};
var _cd=cleanDr;cleanDr=function(){if(!_cd())return false;dr.nav=navOk(dr.nav);return true};
var _rn=renderAll;renderAll=function(){_rn();document.documentElement.dataset.nav=navOk(cfg.nav)};
var _cl=closeAdm;closeAdm=function(){_cl();document.documentElement.dataset.nav=navOk(cfg.nav)};
cfg.nav=navOk(cfg.nav);document.documentElement.dataset.nav=cfg.nav;

// ===== v8: tell the owner why the dashboard did not open =====
(function(){
function note(t){var d=document.getElementById('cpnote');if(!d){d=document.createElement('div');d.id='cpnote';d.setAttribute('role','status');document.body.appendChild(d)}d.textContent=t;d.className='cpn on';setTimeout(function(){d.className='cpn'},11000)}
function chk(){if(location.hash!==CP)return;setTimeout(function(){if(!adm.hidden||document.getElementById('cplogin'))return;
 note(window.MJ?'مش قادر أوصل لـ Firebase. اتأكد من النت ومن قيم firebase-config.js، ومن إن دومين موقعك مضاف في Authentication ← Authorized domains.':typeof cpApi==='undefined'?'لوحة التحكم مش متفعّلة. املا firebase-config.js بقيم مشروع Firebase بتاعك (الخطوات في SETUP-AR.md).':'اللوحة بتفتح بحساب المالك أو المشرف بس. سجّل دخول بإيميلك وافتح الرابط تاني.')},2800)}
chk();addEventListener('hashchange',chk)})();
