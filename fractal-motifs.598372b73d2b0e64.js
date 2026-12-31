// Four independent mathematical motifs. Geometry is calculated once; only transforms
// and opacity change per frame. No textures, images, network or random runtime state.
const TAU = 2 * Math.PI;
const TONES = ['246,77,104','255,146,145','246,113,111','242,174,135'];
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
export function drawFractalAtlas(ctx,w,h,time,{hero=false}={}){
  if(!w||!h)return;
  const motifs=geometry();if(!motifs.length)return;
  const small=w<760,base=Math.min(w,h),t=time;
  const centers=hero?[[.08,.23],[.91,.25],[.88,.75],[.13,.78]]:[[.09,.22],[.90,.23],[.83,.76],[.16,.77]];
  const scale=hero?[1.03,.88,.93,.88]:[.98,1,.94,.9];
  const speed=[.000038,-.000029,.000017,-.000046];
  for(let k=0;k<motifs.length;k++){
    const phase=k*1.9,breath=.5+.5*Math.sin(t*.00028+phase);
    const size=Math.max(90,Math.min(340,base*(small?.24:.245)))*scale[k]*(.94+.12*breath);
    const cx=w*centers[k][0]+Math.sin(t*.00012+phase)*base*.022,cy=h*centers[k][1]+Math.cos(t*.00015+phase)*base*.026;
    ctx.save();ctx.translate(cx,cy);ctx.rotate(phase*.27+t*speed[k]);ctx.scale(size,size);
    ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=(small?.73:.88)/size;
    for(let j=0;j<motifs[k].length;j++){
      const pulse=.7+.3*Math.sin(t*.00036+phase+j*.85);
      const alpha=(hero?.13:.16)+(hero?.10:.14)*pulse;
      ctx.strokeStyle='rgba('+TONES[(k+j)%TONES.length]+','+(alpha*(1-j*.12)).toFixed(3)+')';
      ctx.stroke(motifs[k][j]);
    }
    ctx.restore();
  }
}
