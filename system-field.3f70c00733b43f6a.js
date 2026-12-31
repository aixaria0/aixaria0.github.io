import {drawFractalAtlas} from './fractal-motifs.598372b73d2b0e64.js';
const canvas=document.querySelector('#system-field');
if(canvas){
  const ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});
  if(ctx){
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const frameMs=1000/30;
    let w=0,h=0,dpr=1,raf=0,resizeFrame=0,last=null,elapsed=0,running=false,stars=[];
    function seed(){let x=0x71c9acc3;return()=>((x=Math.imul(x^x>>>15,1|x),x^=x+Math.imul(x^x>>>7,61|x),(x^x>>>14)>>>0)/4294967296)}
    function draw(){
      if(!w||!h)return;
      ctx.clearRect(0,0,w,h);
      ctx.globalCompositeOperation='lighter';
      for(const s of stars){const alpha=.07+.12*(.5+.5*Math.sin(elapsed*.0009+s.p));ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle='rgba(255,190,170,'+alpha+')';ctx.fill()}
      drawFractalAtlas(ctx,w,h,elapsed);
      ctx.globalCompositeOperation='source-over';
    }
    function resize(){
      w=Math.max(1,document.documentElement.clientWidth);h=Math.max(1,innerHeight);
      dpr=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(6000000/(w*h))));
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      canvas.style.width=w+'px';canvas.style.height=h+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const rand=seed();stars=Array.from({length:w<700?36:72},()=>({x:rand()*w,y:rand()*h,r:.35+rand()*.86,p:rand()*Math.PI*2}));
      draw();
    }
    function loop(t){
      raf=0;if(!running)return;
      if(last===null||t-last>=frameMs-1){if(last!==null)elapsed+=Math.min(100,t-last);last=t;draw()}
      if(running&&!raf)raf=requestAnimationFrame(loop);
    }
    function sync(){
      running=document.documentElement.dataset.motion!=='paused'&&!document.hidden&&!reduced.matches&&!navigator.connection?.saveData;
      if(!running){if(raf)cancelAnimationFrame(raf);raf=0;last=null}
      else if(!raf){last=null;raf=requestAnimationFrame(loop)}
    }
    addEventListener('resize',()=>{if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize()})},{passive:true});
    document.addEventListener('visibilitychange',sync);
    document.addEventListener('sunaria:motion',sync);
    reduced.addEventListener?.('change',sync);
    navigator.connection?.addEventListener?.('change',sync);
    resize();sync();
  }
}
