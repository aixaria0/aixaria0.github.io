import './orbit.c8ab5b0e74b7aa7d.js';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const isFa = document.documentElement.lang === 'fa';
const localeText = (en, fa) => isFa ? fa : en;
const languageFa = {Python:'پایتون',Rust:'راست',TypeScript:'تایپ‌اسکریپت',JavaScript:'جاوااسکریپت','Lean 4':'لین ۴',HTML:'اچ‌تی‌ام‌ال',CSS:'شیوه‌نامه',Shell:'پوسته',Lean:'لین'};
const projects = $$('[data-project]');
let category = 'all';
let expanded = false;

function filterProjects(animate = false) {
  let count = 0;
  for (const project of projects) {
    const show = category === 'all' ? expanded || project.dataset.selected === 'true' : project.dataset.categories.split('|').includes(category);
    project.hidden = !show;
    project.classList.remove('filter-enter');
    if (show) { count++; if (animate && !reducedMotion.matches && document.documentElement.dataset.motion !== 'paused') project.classList.add('filter-enter'); }
  }
  $$('.filter').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  $('#work-count').textContent = isFa ? `${count.toLocaleString('fa-IR')} پروژه` : `${count} project${count === 1 ? '' : 's'}`;
  $('#work-empty').hidden = count > 0;
  const showAll = $('#show-all');
  showAll.hidden = category !== 'all';
  showAll.setAttribute('aria-expanded', String(expanded));
  showAll.textContent = expanded ? localeText('Back to selected work ↖','بازگشت به پروژه‌های برگزیده ↖') : isFa ? `دیدن همهٔ ${projects.length.toLocaleString('fa-IR')} پروژه ↗` : `Explore all ${projects.length} projects ↗`;
}
// Install handlers before revealing progressively enhanced controls.
$$('.filter').forEach(button => button.addEventListener('click', () => {
  category = button.dataset.filter;
  filterProjects(true);
}));
$('#show-all').addEventListener('click', () => {
  expanded = !expanded;
  filterProjects(true);
  if (!expanded) $('#work').scrollIntoView({behavior: reducedMotion.matches || document.documentElement.dataset.motion === 'paused' ? 'instant' : 'smooth'});
});
$('#reset-filter').addEventListener('click', () => { category = 'all'; filterProjects(); $('.filter').focus(); });
filterProjects();
$$('[data-js-only]').forEach(element => { element.hidden = false; });
$('.locale-switch').addEventListener('click', event => { if(location.hash) event.currentTarget.href=event.currentTarget.pathname+location.hash; });

const menuButton = $('.menu-toggle');
const menu = $('#mobile-nav');
function closeMenu(restoreFocus = false) {
  menu.hidden = true;
  menuButton.setAttribute('aria-expanded','false');
  menuButton.setAttribute('aria-label',localeText('Open navigation','باز کردن فهرست'));
  if (restoreFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label',open ? localeText('Close navigation','بستن فهرست') : localeText('Open navigation','باز کردن فهرست'));
});
menu.addEventListener('click', event => { if(event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if(event.key === 'Escape' && !menu.hidden) closeMenu(true); });
document.addEventListener('click', event => { if(!menu.hidden && !event.target.closest('.site-header')) closeMenu(); });
window.matchMedia('(min-width:901px)').addEventListener('change',event=>{if(event.matches)closeMenu();});

const persianDialog = $('#persian-dialog');
const dialogTrigger = $('#open-persian');
dialogTrigger.addEventListener('click', () => persianDialog.showModal());
persianDialog.addEventListener('close', () => dialogTrigger.focus());
persianDialog.querySelector('.dialog-close').addEventListener('click', () => persianDialog.close());
persianDialog.addEventListener('click',event=>{
  const r=persianDialog.getBoundingClientRect();
  if(event.target === persianDialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) persianDialog.close();
});
$('#year').textContent = isFa ? new Date().getFullYear().toLocaleString('fa-IR',{useGrouping:false}) : new Date().getFullYear();

if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting) {
      $$('.desktop-nav a[href^="#"]').forEach(a=>{ if(a.hash === '#'+entry.target.id || (a.hash === '#current-work' && entry.target.id === 'work'))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current'); });
    }
  },{rootMargin:'-15% 0px -60% 0px',threshold:0});
  $$('section[id]').forEach(section=>navObserver.observe(section));
}

const CACHE_KEY = 'sunaria-public-activity-v2';
const TTL = 15 * 60 * 1000;
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;
let busy = false;
const allowedRepositories = new Set([...document.querySelectorAll('.directory-entry h4 a')].map(a=>new URL(a.href).pathname.toLowerCase().replace(/\/$/,'')));
function readCache() {
  try {
    const cache=JSON.parse(localStorage.getItem(CACHE_KEY));
    if(!cache || !Array.isArray(cache.rows) || !Number.isFinite(cache.time) || cache.time > Date.now() || Date.now()-cache.time > MAX_AGE)return null;
    return {...cache,rows:validRows(cache.rows)};
  } catch { return null; }
}
function validRows(rows) {
  if(!Array.isArray(rows)) throw Error('Invalid activity response');
  return rows.filter(row=>{
    try { const u=new URL(row.html_url); return u.origin==='https://github.com' && allowedRepositories.has(u.pathname.toLowerCase().replace(/\/$/,'')) && row.private===false && row.name!=='aixaria0.github.io' && typeof row.name==='string' && Number.isFinite(Date.parse(row.pushed_at)); } catch { return false; }
  }).map(row=>({name:row.name,html_url:row.html_url,private:false,pushed_at:row.pushed_at,language:typeof row.language==='string' ? row.language : 'Source'}))
    .sort((a,b)=>Date.parse(b.pushed_at)-Date.parse(a.pushed_at)).slice(0,4);
}
function showActivity(rows) {
  const fragment=document.createDocumentFragment();
  if(!rows.length){ const message=document.createElement('p'); message.className='activity-empty'; message.textContent=localeText('No recent public repository activity was returned. Explore the source links above.','فعالیت عمومی تازه‌ای دریافت نشد. برای بررسی، به پیوندهای مخزن مراجعه کنید.'); fragment.append(message); }
  for(const row of rows){
    const item=document.createElement('div'); item.className='activity-row';
    const anchor=document.createElement('a'); anchor.href=row.html_url; anchor.target='_blank'; anchor.rel='noopener noreferrer';
    if(isFa){const name=document.createElement('bdi');name.dir='ltr';name.textContent=row.name;anchor.append(name,document.createTextNode(' ↗'));}else anchor.textContent=row.name+' ↗';
    const language=document.createElement('span'); language.textContent=isFa?(languageFa[row.language]||(row.language==='Source'?'کد':row.language)):row.language;
    if(isFa&&!languageFa[row.language]&&row.language!=='Source')language.dir='ltr';
    const time=document.createElement('time');time.dateTime=new Date(row.pushed_at).toISOString().slice(0,10);time.textContent=time.dateTime;time.dir='ltr';
    item.append(anchor,language,time);fragment.append(item);
  }
  $('#activity-list').replaceChildren(fragment);
}
async function refreshActivity(force = false) {
  if(busy)return;
  const cached=readCache();
  const status=$('#github-status');
  if(cached){ showActivity(cached.rows); status.textContent=localeText('Cached GitHub activity · ','فعالیت ذخیره‌شدهٔ گیت‌هاب · ')+new Date(cached.time).toLocaleDateString(isFa?'fa-IR-u-ca-gregory':'en-GB',{day:'numeric',month:'short'}); if(!force && Date.now()-cached.time < TTL)return; }
  busy=true;
  const button=$('#refresh-activity');button.disabled=true;button.setAttribute('aria-busy','true');
  status.textContent=localeText('Checking public GitHub activity…','در حال بررسی فعالیت عمومی گیت‌هاب…');
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),6000);
  try {
    const response=await fetch('https://api.github.com/users/aixaria0/repos?type=owner&sort=pushed&per_page=100',{signal:controller.signal,headers:{Accept:'application/vnd.github+json'},credentials:'omit'});
    if(!response.ok)throw Error(`GitHub returned ${response.status}`);
    const rows=validRows(await response.json());
    showActivity(rows);
    try {localStorage.setItem(CACHE_KEY,JSON.stringify({time:Date.now(),rows}));}catch{}
    status.textContent=rows.length ? localeText('Updated from public GitHub repositories','فعالیت مخزن‌های عمومی گیت‌هاب به‌روز شد') : localeText('GitHub returned no matching public activity','فعالیت عمومیِ منطبق در گیت‌هاب پیدا نشد');
  } catch {
    status.textContent=cached ? localeText('GitHub unavailable · showing cached activity','گیت‌هاب در دسترس نیست · نمایش داده‌های ذخیره‌شده') : localeText('GitHub unavailable · showing repository snapshot','گیت‌هاب در دسترس نیست · نمایش نمای ثبت‌شدهٔ مخزن‌ها');
  } finally {
    clearTimeout(timeout);busy=false;button.disabled=false;button.removeAttribute('aria-busy');
  }
}
$('#refresh-activity').addEventListener('click',()=>refreshActivity(true));
// Below-the-fold metadata never competes with the initial render.
let activityAutoRequested=false;
const autoRefreshActivity=()=>{if(activityAutoRequested)return;activityAutoRequested=true;refreshActivity();};
if('IntersectionObserver' in window){
  const activityObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){activityObserver.disconnect();autoRefreshActivity();}},{rootMargin:'200px'});
  activityObserver.observe($('.activity-section'));
} else { window.addEventListener('load',autoRefreshActivity,{once:true}); }
// Motion is tied to visibility; the first paint has no network dependency.
document.documentElement.classList.add('js');
const motionTargets=$$('.research-instruments .instrument, .project.featured');
if('IntersectionObserver' in window){
  const motionObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('motion-visible',entry.isIntersecting);
  },{rootMargin:'80px'});
  motionTargets.forEach(element=>motionObserver.observe(element));
}else motionTargets.forEach(element=>element.classList.add('motion-visible'));

// Animate registry-derived metrics only when they enter the viewport.
const metricValues=$$('[data-count]');
const formatMetric=n=>new Intl.NumberFormat(isFa?'fa-IR':'en-US').format(Math.round(n));
const animateMetric=el=>{
  const end=Number(el.dataset.count),motionAllowed=()=>!reducedMotion.matches&&document.documentElement.dataset.motion!=='paused'&&!document.hidden&&!navigator.connection?.saveData;if(!Number.isFinite(end)||!motionAllowed()){el.textContent=formatMetric(end||0);return}
  const start=performance.now(),duration=780;
  const tick=now=>{if(!motionAllowed()){el.textContent=formatMetric(end);return}const p=Math.min(1,(now-start)/duration),e=1-Math.pow(1-p,3);el.textContent=formatMetric(end*e);if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick);
};
if('IntersectionObserver'in window&&metricValues.length){const io=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){animateMetric(entry.target);io.unobserve(entry.target)}},{threshold:.45});metricValues.forEach(el=>io.observe(el))}else metricValues.forEach(el=>animateMetric(el));

// Repository atlas filters keep all public work visible by default.
const atlasCards=$$('.atlas-card[data-family]');
$$('[data-atlas-filter]').forEach(button=>button.addEventListener('click',()=>{
  const family=button.dataset.atlasFilter;
  $$('[data-atlas-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  for(const card of atlasCards)card.hidden=family!=='all'&&card.dataset.family!==family;
}));
