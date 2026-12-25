// plain page behaviour: works with or without 3D
(function(){
 var $=function(q,r){return(r||document).querySelector(q)},$$=function(q,r){return[].slice.call((r||document).querySelectorAll(q))};
 var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

 // header turns solid once you leave the top
 var hd=$('#hd');function hs(){hd.classList.toggle('solid',scrollY>30)}addEventListener('scroll',hs,{passive:true});hs();

 // videos load and play only while on screen, so the phone stays light
 var vs=$$('video[data-src]');
 if('IntersectionObserver'in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){if(!v.src){v.src=v.dataset.src}if(!calm){var p=v.play();if(p&&p.catch)p.catch(function(){})}}else if(v.src){v.pause()}})},{rootMargin:'200px 0px'});
  vs.forEach(function(v){io.observe(v)});
  // soft reveal of blocks
  var rv=$$('.band h2,.band .lead,.stats,.how,.proj,.feat,.blk,.mtext,.egrid');rv.forEach(function(el){el.classList.add('rv')});
  var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io2.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  rv.forEach(function(el){io2.observe(el)});
 }else{vs.forEach(function(v){v.src=v.dataset.src;v.controls=true})}
 if(calm)vs.forEach(function(v){v.controls=true});

 // before / after
 $$('.cmp').forEach(function(f){var r=$('input',f);function up(){f.style.setProperty('--p',r.value+'%')}r.addEventListener('input',up);up()});

 // carousel dots follow the swipe
 $$('.post').forEach(function(p){var s=$('.slides',p),d=$$('.dots i',p);function up(){var i=Math.round(s.scrollLeft/Math.max(1,s.clientWidth));d.forEach(function(x,j){x.className=j===i?'on':''})}s.addEventListener('scroll',up,{passive:true});up();
  d.forEach(function(x,j){x.addEventListener('click',function(){s.scrollTo({left:j*s.clientWidth,behavior:'smooth'})})})});

 // films open in a player
 var film=$('dialog'),fv=$('video',film),SRC='';
 $$('.play').forEach(function(b){b.addEventListener('click',function(){
  film.showModal();var nu=b.dataset.film||'../film/launch-film.mp4';
  if(nu!==SRC){SRC=nu;fv.src=SRC}
  var p=fv.play();if(p&&p.catch)p.catch(function(){})})});
 film.addEventListener('close',function(){fv.pause()});$('.x',film).addEventListener('click',function(){film.close()});
 film.addEventListener('click',function(e){if(e.target===film)film.close()});
})();
