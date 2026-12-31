// Scoped portfolio motion: no network, no continuous frame loop.
const root=document.documentElement;
const media=matchMedia('(prefers-reduced-motion: reduce)');
const connection=navigator.connection;
const allowed=()=>!media.matches&&!document.hidden&&!connection?.saveData&&root.dataset.motion==='running';
if('IntersectionObserver' in window){
 const moving=[...document.querySelectorAll('[data-rho-motion]')];
 const visible=new Set();
 const sync=()=>moving.forEach(el=>el.classList.toggle('rho-moving',allowed()&&visible.has(el)));
 const io=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting)visible.add(entry.target);else visible.delete(entry.target);
  }
  sync();
 },{threshold:.1});
 moving.forEach(el=>io.observe(el));
 const entering=new Set();
 const finish=el=>{el.classList.remove('rho-entering');entering.delete(el)};
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   reveal.unobserve(entry.target);
   if(allowed()){entry.target.classList.add('rho-entering');entering.add(entry.target)}
  }
 },{threshold:.08});
 for(const el of document.querySelectorAll('[data-rho-enter]')){
  el.addEventListener('animationend',event=>{if(event.target===el&&event.animationName==='rho-rise')finish(el)});
  el.addEventListener('animationcancel',event=>{if(event.target===el&&event.animationName==='rho-rise')finish(el)});
  el.addEventListener('focusin',()=>finish(el));reveal.observe(el);
 }
 const update=()=>{sync();if(!allowed())entering.forEach(finish)};
 document.addEventListener('sunaria:motion',update);
 document.addEventListener('visibilitychange',update);
 media.addEventListener?.('change',update);
 connection?.addEventListener?.('change',update);
 update();
}
