// scroll effects: smooth scroll, animated headings, scroll-linked movement
(function(){
 var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(calm||!window.gsap||!window.ScrollTrigger)return;
 var g=window.gsap,ST=window.ScrollTrigger;g.registerPlugin(ST);if(window.SplitText)g.registerPlugin(window.SplitText);
 var $$=function(q,r){return[].slice.call((r||document).querySelectorAll(q))};
 var wide=matchMedia('(min-width:1001px)').matches;
 document.documentElement.classList.add('fx');

 // smooth scroll
 if(window.Lenis){
  var lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},anchors:{offset:-64}});
  lenis.on('scroll',ST.update);g.ticker.add(function(t){lenis.raf(t*1000)});g.ticker.lagSmoothing(0);
  document.querySelector('dialog').addEventListener('close',function(){lenis.start()});
  $$('.play').forEach(function(b){b.addEventListener('click',function(){lenis.stop()})});
 }

 // gold line at the top that fills as you read
 g.to('#prog',{scaleX:1,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.3}});

 // every heading rises word by word, the gold word gets its marker
 var heads=$$('h1,h2,h3');
 document.fonts.ready.then(function(){
  heads.forEach(function(h){
   var hero=h.tagName==='H1';
   if(!window.SplitText){g.from(h,{y:30,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:h,start:'top 88%'}});return}
   SplitText.create(h,{type:'lines,words',mask:'lines',wordsClass:'w',autoSplit:true,onSplit:function(s){
    return g.from(s.words,{yPercent:115,rotate:hero?0:5,transformOrigin:'0% 100%',duration:hero?1.1:.95,ease:'expo.out',stagger:hero?.07:.045,delay:hero?.25:0,
     scrollTrigger:hero?null:{trigger:h,start:'top 88%',once:true},onComplete:function(){h.classList.add('lit')}})}});
  });
  ST.refresh();
 });

 // first screen: text drifts up and fades as the page moves on
 g.to('.hero-in',{yPercent:-35,opacity:0,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom 25%',scrub:true}});
 g.to('.hero-cta',{y:-60,opacity:0,ease:'none',scrollTrigger:{trigger:'.hero',start:'5% top',end:'45% top',scrub:true}});
 g.from('.hero-in p,.hero-cta .btn',{y:24,opacity:0,duration:1,ease:'power3.out',delay:.7,stagger:.12});

 // small blocks rise into place
 function rise(sel,o){$$(sel).forEach(function(el){g.from(el,Object.assign({y:46,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}},o||{}))})}
 rise('.kicker,.lead,.blk>p,.mtext p,.mtext .btn,.end p,.end .row,.feat p');

 // numbers count up
 $$('.stat b').forEach(function(b){
  b.innerHTML=b.textContent.replace(/\d+(\.\d+)?/g,function(m){return'<span class="n" data-n="'+m+'">0</span>'});
  $$('.n',b).forEach(function(n){var to=parseFloat(n.dataset.n),dec=(n.dataset.n.split('.')[1]||'').length,o={v:0};
   g.to(o,{v:to,duration:1.8,ease:'power2.out',scrollTrigger:{trigger:b,start:'top 88%',once:true},onUpdate:function(){n.textContent=o.v.toFixed(dec)}})});
 });
 g.from('.stat',{y:60,opacity:0,rotateX:-25,transformOrigin:'50% 100%',duration:1,ease:'power3.out',stagger:.09,scrollTrigger:{trigger:'.stats',start:'top 85%',once:true}});
 g.from('.how article',{y:50,opacity:0,duration:.9,ease:'power3.out',stagger:.1,scrollTrigger:{trigger:'.how',start:'top 85%',once:true}});

 // the word bands slide sideways as you scroll
 $$('.marq .track').forEach(function(t,i){g.fromTo(t,{xPercent:i%2?-35:0},{xPercent:i%2?0:-35,ease:'none',scrollTrigger:{trigger:t.parentNode,start:'top bottom',end:'bottom top',scrub:.6}})});

 // project cards: card rises, picture inside moves slower than the card
 g.from('.pcard',{y:90,opacity:0,duration:1.1,ease:'power3.out',stagger:.14,scrollTrigger:{trigger:'.proj',start:'top 85%',once:true}});
 $$('.pcard .media>*').forEach(function(m){g.fromTo(m,{scale:1.18,yPercent:-6},{scale:1.02,yPercent:4,ease:'none',scrollTrigger:{trigger:m.parentNode,start:'top bottom',end:'bottom top',scrub:true}})});

 // launch film: the frame opens up
 g.fromTo('.feat .media',{clipPath:'inset(18% 18% 18% 18% round 40px)',scale:.92},{clipPath:'inset(0% 0% 0% 0% round 24px)',scale:1,ease:'none',scrollTrigger:{trigger:'.feat',start:'top 90%',end:'center 55%',scrub:.5}});

 // reels fan out like cards in a hand
 var rv=$$('.reels video');
 if(wide){var Y=[150,60,0,60,150],R=[-10,-5,0,5,10];
  g.fromTo(rv,{y:function(i){return Y[i]},rotate:function(i){return R[i]},scale:.86},{y:0,rotate:0,scale:1,ease:'none',scrollTrigger:{trigger:'.reels',start:'top bottom',end:'center 60%',scrub:.6}})}
 else g.from(rv,{y:70,opacity:0,duration:.9,ease:'power3.out',stagger:.08,scrollTrigger:{trigger:'.reels',start:'top 90%',once:true}});

 // animated films drift at different speeds
 $$('.tall3 video').forEach(function(v,i){g.fromTo(v,{y:[90,20,140][i]},{y:[-50,-10,-80][i],ease:'none',scrollTrigger:{trigger:'.tall3',start:'top bottom',end:'bottom top',scrub:true}})});

 // before / after: the line sweeps once by itself to show it moves
 $$('.cmp').forEach(function(f,i){var r=f.querySelector('input'),o={v:50};
  g.from(f,{y:60,opacity:0,duration:1,ease:'power3.out',delay:i*.1,scrollTrigger:{trigger:f,start:'top 88%',once:true}});
  g.timeline({scrollTrigger:{trigger:f,start:'top 70%',once:true},delay:.4+i*.15,onUpdate:function(){r.value=o.v;f.style.setProperty('--p',o.v+'%')}})
   .to(o,{v:8,duration:.8,ease:'power2.inOut'}).to(o,{v:92,duration:1.1,ease:'power2.inOut'}).to(o,{v:50,duration:.7,ease:'power2.out'});
 });

 // carousel posts deal in like cards
 g.from('.post',{y:110,rotate:function(i){return[-7,4,-4,7][i%4]},opacity:0,duration:1.1,ease:'back.out(1.4)',stagger:.1,scrollTrigger:{trigger:'.posts',start:'top 88%',once:true}});

 // 3D boxes grow open as they come in
 $$('.stage.split').forEach(function(s){g.fromTo(s,{scale:.84,borderRadius:'60px'},{scale:1,borderRadius:'28px',ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'top 30%',scrub:.5}})});

 // the end: photo rises from below
 g.from('.me img',{yPercent:30,opacity:0,ease:'none',scrollTrigger:{trigger:'.end',start:'top bottom',end:'top 25%',scrub:.6}});

 // buttons lean toward the pointer a little
 if(matchMedia('(hover:hover) and (pointer:fine)').matches)$$('.btn').forEach(function(b){
  b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();g.to(b,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.25,duration:.4,ease:'power3.out'})});
  b.addEventListener('pointerleave',function(){g.to(b,{x:0,y:0,duration:.6,ease:'elastic.out(1,.5)'})});
 });

 addEventListener('load',function(){ST.refresh()});
})();
