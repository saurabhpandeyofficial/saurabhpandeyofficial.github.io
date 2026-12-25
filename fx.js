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
  var lenis=window.lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},anchors:{offset:-64}});
  lenis.on('scroll',ST.update);g.ticker.add(function(t){lenis.raf(t*1000)});g.ticker.lagSmoothing(0);
  document.querySelector('dialog').addEventListener('close',function(){lenis.start()});
  $$('.play').forEach(function(b){b.addEventListener('click',function(){lenis.stop()})});
 }

 // trailer intro, once per visit: light streak, three lines, then the metal title card
 var seen=false;try{seen=sessionStorage.getItem('sp-intro')==='1';sessionStorage.setItem('sp-intro','1')}catch(e){}
 var intro=document.getElementById('intro'),IN=0,heroIn=g.timeline({paused:true});
 if(intro&&!seen){intro.style.animation='none';if(window.lenis)lenis.stop();
  var q=function(c){return intro.querySelector(c)},fl=q('.flare');
  var done=function(){heroIn.play();if(intro.parentNode)intro.parentNode.removeChild(intro);if(window.lenis)lenis.start()};
  var tl=g.timeline({onComplete:done});
  tl.to(fl,{scaleX:1,opacity:1,duration:.55,ease:'expo.out'})
   .to(fl,{opacity:0,scaleY:6,duration:.4,ease:'power2.in'},'+=.05');
  ['.t1','.t2','.t3'].forEach(function(c,i){
   tl.fromTo(q(c),{opacity:0,scale:1.35,filter:'blur(14px)',letterSpacing:'.2em'},{opacity:1,scale:1,filter:'blur(0px)',letterSpacing:'0em',duration:.6,ease:'expo.out'},i?'+=.05':'-=.2')
    .to(q(c),{opacity:0,scale:.92,filter:'blur(8px)',duration:.35,ease:'power2.in'},'+=.35');
  });
  tl.set(fl,{scaleY:1,scaleX:0,opacity:0})
   .to(fl,{scaleX:1,opacity:1,duration:.35,ease:'expo.out'})
   .fromTo(q('.card'),{opacity:0,scale:1.25,filter:'blur(18px)'},{opacity:1,scale:1,filter:'blur(0px)',duration:.9,ease:'expo.out'},'-=.15')
   .to(fl,{opacity:0,duration:.5},'<.2')
   .from(q('.card-sub'),{opacity:0,letterSpacing:'1.2em',duration:.8,ease:'power3.out'},'<.3')
   .to(q('.card'),{scale:1.08,duration:1,ease:'none'},'-=.2')
   .to(intro,{opacity:0,duration:.6,ease:'power2.inOut'},'-=.3');
  tl.call(function(){heroIn.play()},null,'-=.45');
  q('.skip').addEventListener('click',function(){tl.progress(1)});
 }else{if(intro)intro.parentNode.removeChild(intro);heroIn.play()}

 // the gold word under the heading keeps changing
 var rw=[].slice.call(document.querySelectorAll('.rw b')),ri=0;
 if(rw.length){rw[0].classList.add('on');setInterval(function(){var a=rw[ri];a.classList.remove('on');a.classList.add('off');ri=(ri+1)%rw.length;var b=rw[ri];b.classList.remove('off');void b.offsetWidth;b.classList.add('on');setTimeout(function(){a.classList.remove('off')},700)},2200)}

 // hero title tilts a little toward the pointer
 var title=document.querySelector('.title');
 if(title&&matchMedia('(hover:hover) and (pointer:fine)').matches){g.set(title,{transformPerspective:900});var rx=g.quickTo(title,'rotationX',{duration:.8,ease:'power3'}),ry=g.quickTo(title,'rotationY',{duration:.8,ease:'power3'});
  document.querySelector('.hero').addEventListener('pointermove',function(e){rx((e.clientY/innerHeight-.5)*-10);ry((e.clientX/innerWidth-.5)*14)})}

 // gold line at the top that fills as you read
 g.to('#prog',{scaleX:1,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.3}});

 // plain headings rise word by word; metal movie titles are revealed whole
 var heads=$$('h2:not(.metal),h3');
 document.fonts.ready.then(function(){
  heads.forEach(function(h){
   if(!window.SplitText){g.from(h,{y:30,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:h,start:'top 88%'}});return}
   SplitText.create(h,{type:'lines,words',mask:'lines',wordsClass:'w',autoSplit:true,onSplit:function(s){
    return g.from(s.words,{yPercent:115,rotate:5,transformOrigin:'0% 100%',duration:.95,ease:'expo.out',stagger:.045,scrollTrigger:{trigger:h,start:'top 88%',once:true}})}});
  });
  ST.refresh();
 });
 // hero title slams in from the camera
 heroIn.from('.title .metal',{scale:1.6,yPercent:30,opacity:0,filter:'blur(16px)',duration:1.3,ease:'expo.out',stagger:.16,clearProps:'filter'},0);
 // chapter cards wipe open like a comic panel, then the title punches in
 $$('.ch').forEach(function(c){
  var t=g.timeline({scrollTrigger:{trigger:c,start:'top 82%',once:true}});
  t.fromTo(c,{clipPath:'polygon(0% 0%,0% 0%,-10% 100%,-10% 100%)'},{clipPath:'polygon(0% -20%,130% -20%,120% 130%,0% 130%)',duration:1.05,ease:'expo.inOut',clearProps:'clipPath'})
   .from(c.querySelector('.ch-no'),{xPercent:-120,opacity:0,duration:.6,ease:'expo.out'},.25)
   .from(c.querySelector('.ch-title'),{scale:1.35,opacity:0,filter:'blur(10px)',transformOrigin:'0% 60%',duration:1,ease:'expo.out',clearProps:'filter'},.35);
 });
 $$('.end h2.metal').forEach(function(h){g.from(h,{scale:1.5,opacity:0,filter:'blur(14px)',transformOrigin:'0% 60%',duration:1.2,ease:'expo.out',clearProps:'filter',scrollTrigger:{trigger:h,start:'top 85%',once:true}})});

 // first screen: text drifts up and fades as the page moves on
 g.to('.hero-in',{scale:1.45,yPercent:-12,opacity:0,filter:'blur(8px)',ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom 30%',scrub:true}});
 g.to('.hero-cta',{y:-60,opacity:0,ease:'none',scrollTrigger:{trigger:'.hero',start:'5% top',end:'45% top',scrub:true}});
 heroIn.from('.hero .eyebrow,.tagline,.rot,.hero-cta .btn,.billing',{y:24,opacity:0,duration:1,ease:'power3.out',stagger:.1},.6);

 // small blocks rise into place
 function rise(sel,o){$$(sel).forEach(function(el){g.from(el,Object.assign({y:46,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}},o||{}))})}
 rise('.band .kicker,.moment .kicker,.end .kicker,.lead,.blk>p,.mtext p,.mtext .btn,.end p,.end .row,.feat p');

 // numbers count up
 $$('.stat b').forEach(function(b){
  b.innerHTML=b.textContent.replace(/\d+(\.\d+)?/g,function(m){return'<span class="n" data-n="'+m+'">0</span>'});
  $$('.n',b).forEach(function(n){var to=parseFloat(n.dataset.n),dec=(n.dataset.n.split('.')[1]||'').length,o={v:0};
   g.to(o,{v:to,duration:1.8,ease:'power2.out',scrollTrigger:{trigger:b,start:'top 88%',once:true},onUpdate:function(){n.textContent=o.v.toFixed(dec)}})});
 });
 g.from('.stat',{y:40,scale:.7,rotate:function(i){return[-6,4,-3,6][i%4]},opacity:0,duration:.9,ease:'back.out(1.7)',stagger:.09,scrollTrigger:{trigger:'.stats',start:'top 85%',once:true}});
 g.from('.how article',{y:50,opacity:0,duration:.9,ease:'power3.out',stagger:.1,scrollTrigger:{trigger:'.how',start:'top 85%',once:true}});

 // the word bands slide sideways as you scroll
 $$('.marq .track').forEach(function(t,i){g.fromTo(t,{xPercent:i%2?-35:0},{xPercent:i%2?0:-35,ease:'none',scrollTrigger:{trigger:t.parentNode,start:'top bottom',end:'bottom top',scrub:.6}})});

 // project cards: card rises, picture inside moves slower than the card
 g.from('.pcard',{y:90,rotate:function(i){return i?3:-3},opacity:0,duration:1.1,ease:'power3.out',stagger:.14,scrollTrigger:{trigger:'.proj',start:'top 85%',once:true}});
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
 $$('.stage.split').forEach(function(s){g.fromTo(s,{scale:.84,borderRadius:'60px'},{scale:1,borderRadius:'8px',ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'top 30%',scrub:.5}})});

 // the end: photo rises into its light, the big name comes up from the floor
 g.from('.me img',{yPercent:30,opacity:0,ease:'none',scrollTrigger:{trigger:'.end',start:'top bottom',end:'top 25%',scrub:.6}});
 g.from('.me .halo',{scale:.4,opacity:0,ease:'none',scrollTrigger:{trigger:'.end',start:'top 80%',end:'top 20%',scrub:.6}});
 g.from('.talk',{scale:.3,rotate:-120,opacity:0,duration:1.2,ease:'back.out(1.6)',scrollTrigger:{trigger:'.end',start:'top 60%',once:true}});
 g.fromTo('.bigname span',{yPercent:70,scale:.92},{yPercent:8,scale:1,ease:'none',scrollTrigger:{trigger:'.bigname',start:'top bottom',end:'bottom bottom',scrub:.6}});
 g.from('.end .glow',{opacity:0,ease:'none',scrollTrigger:{trigger:'.end',start:'top bottom',end:'top 30%',scrub:true}});

 // end credits roll up the screen as you scroll
 g.fromTo('.roll',{yPercent:30},{yPercent:-15,ease:'none',scrollTrigger:{trigger:'.credits',start:'top bottom',end:'bottom top',scrub:true}});
 g.from('.cr-head,.credits dl div,.cr-note',{opacity:0,y:40,ease:'none',stagger:.15,scrollTrigger:{trigger:'.credits',start:'top 85%',end:'center 50%',scrub:true}});

 // buttons lean toward the pointer a little
 if(matchMedia('(hover:hover) and (pointer:fine)').matches)$$('.btn').forEach(function(b){
  b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();g.to(b,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.25,duration:.4,ease:'power3.out'})});
  b.addEventListener('pointerleave',function(){g.to(b,{x:0,y:0,duration:.6,ease:'elastic.out(1,.5)'})});
 });


 // sparks drifting up through the first screen and the last one, drawn only while on screen
 $$('canvas.embers,canvas.embers2').forEach(function(cv){
  var cx=cv.getContext('2d');if(!cx)return;
  var W=0,H=0,P=[],on=false,raf=0,dpr=Math.min(1.5,devicePixelRatio||1),last=0;
  function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr|0;cv.height=H*dpr|0;cx.setTransform(dpr,0,0,dpr,0,0);
   var n=Math.min(140,Math.round(W*H/9000));while(P.length<n)P.push(mk(true));P.length=n}
  function mk(any){return{x:Math.random()*W,y:any?Math.random()*H:H+10,r:Math.random()*1.8+.4,v:Math.random()*40+18,w:Math.random()*2*Math.PI,s:Math.random()*.8+.3,h:Math.random()<.2?48:Math.random()*25+12,l:Math.random()}}
  function tick(t){raf=requestAnimationFrame(tick);var dt=Math.min(.05,(t-last)/1000||0);last=t;
   cx.clearRect(0,0,W,H);cx.globalCompositeOperation='lighter';
   for(var i=0;i<P.length;i++){var p=P[i];p.y-=p.v*dt;p.w+=dt*p.s;p.x+=Math.sin(p.w)*12*dt;
    if(p.y<-10){P[i]=mk(false);continue}
    var a=Math.min(1,p.y/H*1.6)*(.55+.45*Math.sin(t/180+p.l*9));
    cx.fillStyle='hsla('+p.h+',100%,'+(p.h>40?70:60)+'%,'+a.toFixed(3)+')';
    cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fill();
    cx.fillStyle='hsla('+p.h+',100%,55%,'+(a*.18).toFixed(3)+')';cx.beginPath();cx.arc(p.x,p.y,p.r*4,0,6.283);cx.fill()}
   cx.globalCompositeOperation='source-over'}
  size();addEventListener('resize',size);
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!on){on=true;last=performance.now();raf=requestAnimationFrame(tick)}else if(!v&&on){on=false;cancelAnimationFrame(raf)}}).observe(cv);
 });

 addEventListener('load',function(){ST.refresh()});
})();
