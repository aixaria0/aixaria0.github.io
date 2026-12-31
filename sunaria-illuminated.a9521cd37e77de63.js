// Decorative, schematic motion only. No live telemetry, dependencies, or network calls.
const root = document.documentElement;
const ns = 'http://www.w3.org/2000/svg';
const illustrations = {
  'Rho Verity': ['compare', `
   <path class="visual-track" d="M12 39H38L60 15H106L140 39M38 39L60 63H106L140 39H156"/>
   <circle class="visual-node" cx="12" cy="39" r="5"/>
   <circle class="visual-node" cx="60" cy="15" r="5"/><circle class="visual-node" cx="60" cy="63" r="5"/>
   <path class="visual-path" pathLength="100" d="M12 39H38L60 15H106L140 39"/>
   <path class="visual-path alt" pathLength="100" d="M12 39H38L60 63H106L140 39"/>
   <circle class="visual-arrival" cx="140" cy="39" r="10"/>
   <path d="m135 39 3 3 6-7" fill="none" stroke="#f4cc8f" stroke-width="1.8" stroke-linecap="round"/>`],
  'Rho Forge': ['build', `
   <path class="visual-track" d="M16 15H151M16 39H151M16 63H151"/>
   <path class="visual-track" stroke-dasharray="2 5" d="M17 7V71M151 7V71"/>
   <g class="visual-lane-a"><circle class="visual-node" cx="48" cy="15" r="7"/><circle class="visual-gold" cx="48" cy="15" r="2.4"/></g>
   <g class="visual-lane-b"><circle class="visual-node" cx="107" cy="39" r="7"/><circle class="visual-aqua" cx="107" cy="39" r="2.4"/></g>
   <g class="visual-lane-c"><circle class="visual-node" cx="72" cy="63" r="7"/><circle class="visual-gold" cx="72" cy="63" r="2.4"/></g>`],
  'Rho Foundry': ['compile', `
   <rect x="12" y="28" width="144" height="24" rx="5" fill="#8deedc25" stroke="#9ec7cb" stroke-width="1.4"/>
   <rect x="13" y="29" width="106.5" height="22" rx="3" fill="#8deedc"/>
   <rect x="119.5" y="29" width="35.5" height="22" rx="3" fill="#8deedc"/>
   <rect class="visual-allocated" x="119.5" y="29" width="35.5" height="22" rx="3" fill="#f4cc8f"/>
   <path d="M120 17V59" stroke="#f4cc8f" stroke-dasharray="2 3" stroke-width="1.5"/>
   <path class="visual-track" d="M12 58v5M48 58v5M84 58v5M120 58v5M156 58v5"/>
   <path class="visual-track" d="M12 14V9H156V14"/>
   <text x="84" y="7">Σ</text>`],
  'Rho Weave': ['recover', `
   <path class="visual-track" d="M17 14H64L86 38H119L151 63" stroke-dasharray="0"/>
   <path class="visual-track" stroke-dasharray="4 4" d="M64 14L87 14L110 25"/>
   <path class="visual-path alt" pathLength="100" d="M17 14H64L86 38H119L151 63"/>
   <circle class="visual-node" cx="17" cy="14" r="5"/><circle class="visual-node" cx="64" cy="14" r="6"/>
   <path d="m105 20 10 10m-10 0 10-10" stroke="#c9a07c" stroke-width="1.7"/>
   <circle class="visual-node" cx="86" cy="38" r="6"/><circle class="visual-node" cx="119" cy="38" r="6"/>
   <circle class="visual-arrival" cx="151" cy="63" r="9"/><path d="m147 63 3 3 5-6" fill="none" stroke="#f4cc8f" stroke-width="1.8"/>
   <circle class="visual-rank" cx="17" cy="14" r="2.5" style="--delay:-1.8s"/>
   <circle class="visual-rank" cx="64" cy="14" r="2.5" style="--delay:-1.1s"/>
   <circle class="visual-rank" cx="86" cy="38" r="2.5" style="--delay:-.5s"/>
   <circle class="visual-rank" cx="119" cy="38" r="2.5"/>`]
};
const targets=[];
for (const article of document.querySelectorAll('.portfolio-edition .rho-tool')) {
  const title=article.querySelector('h3')?.textContent.trim();
  const spec=illustrations[title];
  const old=article.querySelector('svg.rho-mini');
  if (!spec || !old) continue;
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('class','rho-mini');
  svg.setAttribute('viewBox','0 0 166 78');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('focusable','false');
  // Constant authored SVG only: no document or user-provided values are interpolated.
  svg.innerHTML=spec[1];
  article.dataset.visualSystem=spec[0];
  old.replaceWith(svg);
  targets.push(article);
}
if ('IntersectionObserver' in window && targets.length) {
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const connection=navigator.connection;
  const visible=new Set();
  const allowed=()=>!media.matches&&!document.hidden&&!connection?.saveData&&root.dataset.motion==='running';
  const sync=()=>targets.forEach(el=>el.classList.toggle('visual-running',allowed()&&visible.has(el)));
  const watcher=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    sync();
  },{threshold:.15});
  targets.forEach(el=>watcher.observe(el));
  document.addEventListener('sunaria:motion',sync);
  document.addEventListener('visibilitychange',sync);
  media.addEventListener?.('change',sync);
  connection?.addEventListener?.('change',sync);
  sync();
}
