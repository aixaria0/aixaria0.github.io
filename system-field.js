const canvas=document.querySelector('#system-field');
if(canvas){
  const ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=document.querySelector('.astral-hero');
  const GOLD='225,179,105',SILVER='157,190,158',GREEN='115,216,150';
  const PHI=(1+Math.sqrt(5))/2,GOLDEN=Math.PI*2*(1-1/PHI);
  let w=0,h=0,dpr=1,raf=0,last=0,segments=[],tips=[],tipLinks=[],stars=[],heroVisible=!!hero,running=!hero;
  const seed=()=>{let x=(innerWidth*2654435761^innerHeight*1597334677)>>>0;return()=>((x=Math.imul(x^x>>>15,1|x),x^=x+Math.imul(x^x>>>7,61|x),(x^x>>>14)>>>0)/4294967296)};
  const makeTree=(rand,x,y,a,len,depth,tone,birth=0)=>{if(depth<0||len<5)return;const bend=(rand()-.5)*.22,aa=a+bend,x2=x+Math.cos(aa)*len,y2=y+Math.sin(aa)*len;segments.push({x,y,x2,y2,a:aa,len,depth,tone,birth,phase:rand()});if(depth===0){tips.push({x:x2,y:y2,tone});return}const next=len/PHI,split=.28+GOLDEN*.22;makeTree(rand,x2,y2,aa-split,next,depth-1,tone,birth+1);makeTree(rand,x2,y2,aa+split,next,depth-1,tone,birth+1);if(depth>2&&rand()>.60)makeTree(rand,x2,y2,aa+(rand()-.5)*.18,next*.84,depth-2,tone,birth+1.4)};
  const rebuild=()=>{const rand=seed();segments=[];tips=[];tipLinks=[];stars=[];const compact=w<700,depth=compact?4:5,count=compact?32:68;for(let i=0;i<count;i++)stars.push({x:rand()*w,y:rand()*h,r:.3+rand()*.95,p:rand()*6.28,tone:rand()>.72?'green':rand()>.5?'silver':'gold'});makeTree(rand,w*.02,h*.26,.10,w*(compact?.13:.095),depth,'silver');makeTree(rand,w*.98,h*.38,Math.PI-.12,w*(compact?.14:.105),depth,'green');makeTree(rand,w*.06,h*.78,-.42,w*(compact?.12:.09),depth,'green');makeTree(rand,w*.94,h*.72,Math.PI+.42,w*(compact?.12:.09),depth,'silver');if(!compact){makeTree(rand,w*.50,h*.96,-Math.PI/2,w*.075,4,'gold');makeTree(rand,w*.50,h*.04,Math.PI/2,w*.06,4,'silver')}const maxDist=Math.min(w,h)*.16;for(let i=0;i<tips.length;i++)for(let j=i+1;j<tips.length;j++){const a=tips[i],b=tips[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(a.tone===b.tone&&d<maxDist)tipLinks.push({a,b,d,maxDist})}};
  const color=t=>t==='green'?GREEN:t==='silver'?SILVER:GOLD;
  const spiral=(cx,cy,scale,time,tone,dir=1)=>{ctx.beginPath();for(let i=0;i<72;i++){const a=i*.18*dir+time*.00004*dir,r=scale*Math.pow(PHI,i/38)/PHI,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.56;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.strokeStyle=`rgba(${color(tone)},${tone==='gold'?.07:.10})`;ctx.lineWidth=.6;ctx.stroke()};
  const draw=(time,staticFrame=false)=>{ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';const cycle=.5-.5*Math.cos(time*.00027),grow=staticFrame?1:.77+.23*cycle,fade=.8+.2*cycle;for(const s of stars){const a=.08+.13*(.5+.5*Math.sin(time*.001+s.p));ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.283);ctx.fillStyle=`rgba(${color(s.tone)},${a})`;ctx.fill()}spiral(w*.13,h*.22,w*.025,time,'silver',1);spiral(w*.87,h*.78,w*.023,time,'green',-1);for(const s of segments){const local=Math.max(0,Math.min(1,(grow*8-s.birth)/1.15));if(local<=0)continue;const ex=s.x+(s.x2-s.x)*local,ey=s.y+(s.y2-s.y)*local,pulse=.72+.28*Math.sin(time*.0009+s.phase*8);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.quadraticCurveTo((s.x+ex)/2-Math.sin(s.a)*s.len*.08,(s.y+ey)/2+Math.cos(s.a)*s.len*.08,ex,ey);ctx.strokeStyle=`rgba(${color(s.tone)},${(.15+s.depth*.046)*pulse*fade})`;ctx.lineWidth=.45+s.depth*.11;ctx.stroke();if(local>.6&&s.depth<=1){ctx.beginPath();ctx.arc(ex,ey,.7,0,6.283);ctx.fillStyle=`rgba(${color(s.tone)},${.40*fade})`;ctx.fill()}}for(const l of tipLinks){ctx.beginPath();ctx.moveTo(l.a.x,l.a.y);ctx.lineTo(l.b.x,l.b.y);ctx.strokeStyle=`rgba(${color(l.a.tone)},${.045*(1-l.d/l.maxDist)*fade})`;ctx.lineWidth=.4;ctx.stroke()}ctx.globalCompositeOperation='source-over';if(!staticFrame&&running&&!reduced.matches)raf=requestAnimationFrame(loop)};
  const loop=t=>{if(t-last<33){raf=requestAnimationFrame(loop);return}last=t;draw(t)};
  const sync=()=>{running=document.documentElement.dataset.motion!=='paused'&&!document.hidden&&!heroVisible&&!reduced.matches&&!navigator.connection?.saveData;if(running&&!raf)raf=requestAnimationFrame(loop);if(!running&&raf){cancelAnimationFrame(raf);raf=0}};
  const resize=()=>{w=document.documentElement.clientWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,w<700?1:1.25);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);rebuild();draw(performance.now(),true)};
  let resizeFrame=0;
  addEventListener('resize',()=>{if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize()})},{passive:true});
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('sunaria:motion',sync);
  reduced.addEventListener?.('change',()=>{draw(performance.now(),true);sync()});
  if(hero&&'IntersectionObserver'in window)new IntersectionObserver(([e])=>{heroVisible=e.isIntersecting;sync()},{threshold:.01}).observe(hero);else heroVisible=false;
  resize();sync();
}
