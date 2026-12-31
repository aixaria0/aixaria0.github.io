// Four independent mathematical motifs. Geometry is calculated once; only transforms
// and opacity change per frame. No textures, images, network or random runtime state.
const TAU = 2 * Math.PI;
let atlas;
function contour(fn, levels, n, maskRadius=1) {
  const grid = new Float32Array((n+1)*(n+1));
  for(let j=0;j<=n;j++) for(let i=0;i<=n;i++) grid[j*(n+1)+i]=fn(2*i/n-1,2*j/n-1);
  const paths=levels.map(()=>new Path2D());
  const edges=[[0,1],[1,2],[2,3],[3,0]];
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){
    const x=2*i/n-1,y=2*j/n-1,d=2/n;
    if(Math.hypot(x+d/2,y+d/2)>maskRadius) continue;
    const p=[[x,y],[x+d,y],[x+d,y+d],[x,y+d]];
    const v=[grid[j*(n+1)+i],grid[j*(n+1)+i+1],grid[(j+1)*(n+1)+i+1],grid[(j+1)*(n+1)+i]];
    for(let k=0;k<levels.length;k++){
      const z=levels[k],cross=[];
      for(const [a,b] of edges) if((v[a]>=z)!==(v[b]>=z)){
        const u=(z-v[a])/(v[b]-v[a]);cross.push([p[a][0]+u*(p[b][0]-p[a][0]),p[a][1]+u*(p[b][1]-p[a][1])]);
      }
      for(let q=0;q+1<cross.length;q+=2){paths[k].moveTo(...cross[q]);paths[k].lineTo(...cross[q+1]);}
    }
  }
  return paths;
}
// Finite-iteration contours of the quadratic Julia recurrence z -> z² + c.
function julia(){
  return contour((x,y)=>{let a=x*1.52,b=y*1.52,k=0;while(k<60&&a*a+b*b<=16){const next=a*a-b*b-.72;b=2*a*b+.20;a=next;k++}return k;},[6.5,12.5,24.5,46.5],100);
}
// Five wave directions at 72 degrees: interference contours, not periodic tiles.
function quasicrystal(){
  const dir=Array.from({length:5},(_,k)=>[Math.cos(k*TAU/5),Math.sin(k*TAU/5)]);
  return contour((x,y)=>dir.reduce((s,[a,b])=>s+Math.cos(17*(a*x+b*y)),0),[-1.8,-.5,.8,2],76,.94);
}
// Boundary-to-boundary circular geodesics orthogonal to the unit disk.
function disk(){
  const p=new Path2D(),fine=new Path2D();p.arc(0,0,.98,0,TAU);
  const n=13;
  for(let k=0;k<n;k++)for(const step of [2,4,6]){
    const a=k*TAU/n,b=(k+step)*TAU/n,m=(a+b)/2,d=(b-a)/2;
    const cx=.98*Math.cos(m)/Math.cos(d),cy=.98*Math.sin(m)/Math.cos(d),r=.98*Math.tan(d);
    const start=Math.atan2(.98*Math.sin(a)-cy,.98*Math.cos(a)-cx);
    const end=Math.atan2(.98*Math.sin(b)-cy,.98*Math.cos(b)-cx);
    const dt=((end-start+3*Math.PI)%TAU)-Math.PI;
    const path=step===2?p:fine;path.moveTo(cx+r*Math.cos(start),cy+r*Math.sin(start));path.arc(cx,cy,r,start,start+dt,dt<0);
  }
  return [p,fine];
}
// Seven-level deterministic bifurcation with a golden-ratio length contraction.
function branching(){
  const a=new Path2D(),b=new Path2D();const phi=(1+Math.sqrt(5))/2;
  function tree(x,y,t,l,depth){
    if(depth<0)return;const x2=x+l*Math.cos(t),y2=y+l*Math.sin(t),p=depth>2?a:b;
    p.moveTo(x,y);p.lineTo(x2,y2);
    tree(x2,y2,t-.48,l/phi,depth-1);tree(x2,y2,t+.48,l/phi,depth-1);
  }
  for(let k=0;k<5;k++)tree(0,0,k*TAU/5,.38,7);
  return [a,b];
}
function geometry(){return atlas??=(typeof Path2D==='function'?[julia(),disk(),quasicrystal(),branching()]:[])}

// Draw at native density once per size. Only compositor transforms or opacity
// change during playback. No per-frame clearing of large canvases.
const root = document.documentElement;
const introduction = document.querySelector('.prologue');
const scene = introduction.querySelector('.portrait-scene');
const orbits = scene.querySelector('.ephemeris');
const sky = document.querySelector('.folio-sky');
const smallMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = matchMedia('(hover: hover) and (pointer: fine)');
const network = navigator.connection;
let visible = true, covering = false;
let measured = false, sampling = false;
const playButton = document.querySelector('.motion-control');
const introCopy = introduction.querySelector('.intro');
function endArrival(){introduction.classList.remove('arrive')}
introCopy.addEventListener('focusin',endArrival);
introCopy.addEventListener('animationend',event=>{
  if (event.target===introCopy.lastElementChild) endArrival();
});
const movable = () => root.dataset.motion === 'running' && !smallMotion.matches &&
  !network?.saveData && !document.hidden;
function sync() {
  const move = movable();
  root.classList.toggle('motion-rest', !move);
  root.classList.toggle('data-saver', Boolean(network?.saveData));
  if (playButton) {
    const action = playButton.textContent.trim();
    playButton.title=action;
    playButton.setAttribute('aria-label',action);
    playButton.removeAttribute('aria-pressed');
    playButton.classList.toggle('is-paused',root.dataset.motion==='paused');
  }
  if (!move) endArrival();
  else if (!measured && !sampling) {
    if (visible && !location.hash && performance.now()<3000 && !introduction.hasAttribute('data-shown')) introduction.classList.add('arrive');
    introduction.dataset.shown='';
    sampling=true;
    setTimeout(()=>requestAnimationFrame(samplePace),850);
  }
  introduction.classList.toggle('in-view', move && visible);
  sky.classList.toggle('in-view', move && !covering);
  if (!move || !visible || !pointer.matches) orbits.style.removeProperty('transform');
}
// This short sample runs once after the entry transition. Slow renderers keep
// the full-density artwork and a small moving highlight instead of repainting
// the entire composition. No user or performance data is sent or stored.
let firstFrame=0, count=0;
function samplePace(now) {
  if(!movable()) {firstFrame=count=0;sampling=false;return}
  if(!firstFrame) firstFrame=now;
  else count++;
  if(now-firstFrame<680){ requestAnimationFrame(samplePace);return; }
  measured=true;
  sampling=false;
  if(count*1000 < 36*(now-firstFrame)) {
    root.classList.add('light-motion');
    orbits.style.removeProperty('transform');
  }
}
function rng() {
  let value=175234;
  return () => ((value=Math.imul(value,1664525)+1013904223)>>>0) / 4294967296;
}

function paintMotif(ctx,w,h,index) {
  const radius=Math.min(w,h)*.486;
  ctx.translate(w/2,h/2);
  ctx.scale(radius,radius);
  ctx.lineCap='round';
  ctx.lineWidth=.87/radius;
  for (const [i,path] of (geometry()[index]||[]).entries()) {
    ctx.strokeStyle=['#ff645a','#ffa68c','#ff5061','#ffd1a9'][i];
    ctx.globalAlpha=1-i*.13;
    ctx.stroke(path);
  }
}

function starlight(ctx,w,h) {
  const rand=rng();
  for(let i=0;i<Math.min(410,w*.51);i++) {
    const x=w*rand(),y=h*rand(),intensity=rand()**3;
    const r=.26+intensity*1.04;
    ctx.fillStyle='rgba(255,214,185,'+(.22+.64*intensity)+')';
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    if (intensity>.91) {
      const glow=ctx.createRadialGradient(x,y,0,x,y,8);
      glow.addColorStop(0,'#ffae8b8c');glow.addColorStop(1,'#ff3a3600');
      ctx.fillStyle=glow;ctx.fillRect(x-8,y-8,16,16);
    }
  }
}

// Project a family of curved strands across the lower edge of the portrait.
// The two folds meet near the right-hand edge. A few points pick up the light.
function filament(ctx,w,h) {
  const rand=rng();
  const tint=ctx.createLinearGradient(0,h,w,0);
  for (const [pos,color] of [[0,'#e32e4000'],[.17,'#f72e420d'],[.38,'#ff3539'],
    [.53,'#ffb189'],[.63,'#ff4142'],[.81,'#ff5250'],[1,'#f8203300']]) tint.addColorStop(pos,color);
  ctx.strokeStyle=tint;
  ctx.lineCap='round';
  const n=84;
  for (let j=0;j<n;j++) {
    const u=j/(n-1);
    ctx.globalAlpha=.18+.54*(1-u)**3+.13*Math.cos(u*9)**2;
    ctx.lineWidth=j%11 ? .52 : 1.06;
    ctx.beginPath();
    ctx.moveTo(0,h*(.72+.34*u));
    ctx.bezierCurveTo(w*.26,h*(.24+.38*u),w*.35,h*(1.24-.36*u),w*.60,h*(.62+.125*u));
    ctx.bezierCurveTo(w*.81,h*(.10+u*.78),w*.89,h*(.32-.54*u),w,h*(-.15+.56*u));
    ctx.stroke();
  }
  ctx.fillStyle='#ffd7a9';
  for(let j=0;j<98;j++){
    const x=rand(),y=.58-.25*Math.cos(6.1*x)+(rand()-.5)*.54;
    ctx.globalAlpha=rand()*.72;
    ctx.beginPath();ctx.arc(w*x,h*y,.25+rand()*.95,0,TAU);ctx.fill();
  }
}

const sizes=new WeakMap();
function raster(canvas) {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w || !h) return;
  const d=Math.min(devicePixelRatio||1,3,Math.sqrt(2800000/(w*h)));
  const width=Math.round(w*d),height=Math.round(h*d);
  const key=[w,h,width,height].join('/');
  if(sizes.get(canvas)===key)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  canvas.width=width;canvas.height=height;
  ctx.setTransform(width/w,0,0,height/h,0,0);
  if(canvas.classList.contains('starlight'))starlight(ctx,w,h);
  else if(canvas.classList.contains('filament'))filament(ctx,w,h);
  else paintMotif(ctx,w,h,Number(canvas.dataset.motif));
  sizes.set(canvas,key);
}
const drawings = [...document.querySelectorAll('.portrait-scene canvas,.folio-sky canvas')];
let resizeTimer;
function render(){
  drawings.forEach(raster);
}
function queueRender(){
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(render,120);
}
const resizeWatcher = 'ResizeObserver' in window ? new ResizeObserver(queueRender) : null;
drawings.forEach(canvas=>resizeWatcher?.observe(canvas));
addEventListener('resize',queueRender,{passive:true});
document.addEventListener('sunaria:motion',sync);
document.addEventListener('visibilitychange',sync);
smallMotion.addEventListener?.('change',sync);
pointer.addEventListener?.('change',sync);
network?.addEventListener?.('change',sync);
if ('IntersectionObserver' in window) {
  // The sticky header can hide a final strip of the portrait. Observe the
  // portrait row, not the nav band. A separate observer gates the fixed sky.
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  },{rootMargin:'-62px 0px 0px 0px'});
  observer.observe(introduction.querySelector('.spread'));
  const backdrop=new IntersectionObserver(([entry])=>{
    covering=entry.isIntersecting && entry.intersectionRect.bottom>=innerHeight-104;
    sync();
  },{threshold:[0,.025,.09,.2,.35,.5,.7,.85,.92,.97,1]});
  backdrop.observe(introduction);
}

// Let the browser interpolate a very small change in perspective on fine pointers.
// Pointer listeners never move the text, hit targets or portrait.
let ticket=0, x=0, y=0;
function drift(){
  ticket=0;
  if (visible && movable() && pointer.matches && !root.classList.contains('light-motion')) {
    orbits.style.transform='translate3d('+x+'px,'+y+'px,0)';
  }
}
introduction.addEventListener('pointermove',event=>{
  if(root.classList.contains('light-motion') || !pointer.matches || !visible || !movable() || event.pointerType==='touch')return;
  x=(event.clientX/innerWidth-.5)*22;
  y=(event.clientY/innerHeight-.5)*14;
  if(!ticket)ticket=requestAnimationFrame(drift);
},{passive:true});
introduction.addEventListener('pointerleave',()=>{
  if(ticket)cancelAnimationFrame(ticket);
  ticket=0;orbits.style.removeProperty('transform');
},{passive:true});

sync();
render();
