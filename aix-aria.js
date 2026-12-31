/* Sunaria's bilingual local guide + explicitly connected general model. */
const version=new URL(import.meta.url).search;
const moduleUrl=name=>{const url=new URL('./'+name,import.meta.url);url.search=version;return url.href};
const [{localAnswer,languageOf,safeUrl},{MODEL_NAME,PROVIDER_DOCS,validKey,generateWithAI}, {knowledge}]=await Promise.all([
  import(moduleUrl('aix-aria-core.js')),import(moduleUrl('aix-aria-provider.js')),import(moduleUrl('aix-aria-kb.js'))
]);
const doc=document,site=doc.documentElement.lang==='fa'?'fa':'en',base=site==='fa'?'../':'./';
const t=(en,fa)=>site==='fa'?fa:en;
const tr=(lang,en,fa)=>lang==='fa'?fa:en;
const words={
 open:t('Open AIX Aria','باز کردن AIX Aria'),close:t('Close AIX Aria','بستن AIX Aria'),
 intro:t('Welcome. I can explain all five RhoVision tools, compare their roles, and find public project sources. General questions can use an optional model you connect yourself in Settings.','خوش آمدید. می‌توانم ابزارهای روویژن را توضیح بدهم، نقش آن‌ها را مقایسه کنم و منابع عمومی پروژه‌ها را پیدا کنم. برای پرسش‌های عمومی می‌توانید مدل اختیاری را در تنظیمات متصل کنید.'),
 placeholder:t('Ask a question…','پرسش خود را بنویسید…'),
 settings:t('Settings and online connection','تنظیمات و اتصال آنلاین'),
 guide:t('PUBLIC GUIDE · LOCAL','راهنمای عمومی · محلی'),
 ready:t('ONLINE ENABLED · NOT YET VERIFIED','آنلاین فعال · هنوز آزموده نشده'),
 online:t('ONLINE · LAST REQUEST ANSWERED','آنلاین · آخرین درخواست پاسخ داده شد'),
 unavailable:t('ONLINE UNAVAILABLE · GUIDE READY','آنلاین در دسترس نیست · راهنما آماده'),
 composing:t('Preparing your answer…','در حال آماده کردن پاسخ…'),
 privacy:t('The public guide runs locally in this page. No messages are sent to an external provider by default. If you enable online mode, general questions and up to four recent online turns go to Pollinations; their terms and possible usage charges apply. Known portfolio questions still use local public sources. Do not enter sensitive information.','راهنمای عمومی در همین صفحه اجرا می‌شود. در حالت پیش‌فرض هیچ پیامی به سرویس‌دهندهٔ خارجی ارسال نمی‌شود. اگر حالت آنلاین را فعال کنید، پرسش عمومی و حداکثر چهار پیام اخیرِ آنلاین به Pollinations ارسال می‌شود؛ شرایط و هزینه‌های احتمالی آن سرویس اعمال می‌شوند. پرسش‌های شناخته‌شدهٔ نمونه‌کار همچنان از منابع عمومی محلی پاسخ می‌گیرند. اطلاعات حساس وارد نکنید.'),
 keyLabel:t('Your temporary, model-scoped Pollinations key (never an account-wide key)','کلید موقت و محدود به مدلِ Pollinations خودتان (نه کلید کامل حساب)'),
 consent:t('I authorize sending my general questions and recent online context to Pollinations with my key, and accept possible usage costs.','اجازه می‌دهم پرسش‌های عمومی و متن اخیرِ آنلاین با کلید خودم به Pollinations ارسال شود و هزینه‌های احتمالی را می‌پذیرم.'),
 badKey:t('Enter a temporary key and confirm your consent. No request was sent.','کلید موقت و رضایت خودتان را وارد کنید. هیچ درخواستی ارسال نشد.'),
 connected:t('Online mode is enabled. Your key exists only in this page’s memory; no verification request or charge has been initiated. Ask a general question to use it.','حالت آنلاین فعال شد. کلید فقط در حافظهٔ همین صفحه است؛ هیچ درخواست آزمایشی یا هزینه‌ای آغاز نشده است. برای استفاده، پرسشی عمومی بپرسید.'),
 off:t('Online mode is disabled. The public guide is available.','حالت آنلاین غیرفعال است. راهنمای عمومی در دسترس است.'),
 clear:t('Clear conversation','پاک کردن گفت‌وگو')
};
let key='',consented=false,onlineHistory=[],last=[],busy=false,active=null,sequence=0;
let transcript=[]; // session only; deliberately no persistent client-side storage.
let catalog=[]; // load only the public projection; no old memory/private arrays.
const catalogAbort=new AbortController();
const catalogTimeout=setTimeout(()=>catalogAbort.abort(),5000);
const catalogReady=fetch(moduleUrl('data/registry.json'),{credentials:'omit',cache:'no-cache',signal:catalogAbort.signal}).then(res=>{
  if(!res.ok)throw new Error('catalog');
  return res.json()
}).then(data=>{catalog=Array.isArray(data.public_catalog)?data.public_catalog.filter(x=>x?.visibility==='public'):[]}).catch(()=>{catalog=[]}).finally(()=>clearTimeout(catalogTimeout));

function el(tag,cls,text){const node=doc.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
function button(cls,text,aria){const b=el('button',cls,text);b.type='button';if(aria)b.setAttribute('aria-label',aria);return b}
function link(label,url){const a=el('a','aix-source-link',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
const launcher=button('aix-launcher','',words.open);
launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','aix-aria-panel');
const launchAvatar=el('img','aix-launcher-avatar');launchAvatar.src=base+'aix-aria-avatar.webp';launchAvatar.alt='';launchAvatar.width=44;launchAvatar.height=44;
const launchCopy=el('span','aix-launcher-copy');launchCopy.append(el('b','','AIX Aria'),el('small','',t('Portfolio guide','راهنمای نمونه‌کارها')));
launcher.append(launchAvatar,launchCopy,el('i','aix-launcher-pulse'));
const panel=el('section','aix-panel');panel.id='aix-aria-panel';panel.hidden=true;panel.setAttribute('aria-label','AIX Aria');panel.setAttribute('role','region');
const head=el('header','aix-head');
const avatar=el('img','aix-head-avatar');avatar.src=base+'aix-aria-avatar.webp';avatar.alt='';avatar.width=46;avatar.height=46;
const headCopy=el('div','aix-head-copy');const headStatus=el('small','',words.guide);headStatus.setAttribute('role','status');
headCopy.append(el('b','','AIX Aria'),headStatus);
const settingsBtn=button('aix-head-action','⚙',words.settings);settingsBtn.setAttribute('aria-expanded','false');settingsBtn.setAttribute('aria-controls','aix-settings-panel');
const closeBtn=button('aix-close','×',words.close);
head.append(avatar,headCopy,settingsBtn,closeBtn);
const settings=el('section','aix-settings');settings.id='aix-settings-panel';settings.hidden=true;settings.setAttribute('aria-label',words.settings);
const settingsTop=el('div','aix-settings-top');
settingsTop.append(el('p','aix-settings-kicker',t('AIX / CONNECTION','AIX / اتصال')),el('h3','',t('Choose how AIX Aria answers','شیوهٔ پاسخ‌گویی را انتخاب کنید')),el('p','aix-settings-intro',words.privacy));
const modelRow=el('div','aix-model-row');modelRow.append(el('span','',t('Optional general model','مدل عمومی اختیاری')),el('b','',MODEL_NAME),el('em','',t('Pollinations','Pollinations')));
const keyLabel=el('label','aix-key-field',words.keyLabel);
const keyField=el('input');keyField.type='password';keyField.autocomplete='off';keyField.spellcheck=false;keyField.maxLength=512;keyField.placeholder=t('Temporary key','کلید موقت');keyLabel.append(keyField);
const consentLabel=el('label','aix-consent');const consentCheck=el('input');consentCheck.type='checkbox';consentLabel.append(consentCheck,el('span','',words.consent));
const controls=el('div','aix-settings-actions');const connect=button('aix-settings-primary',t('Enable online mode','فعال کردن حالت آنلاین'));const disconnect=button('aix-settings-secondary',t('Disconnect','قطع اتصال'));disconnect.disabled=true;controls.append(connect,disconnect);
const providerNote=el('p','aix-provider-note',words.off);providerNote.setAttribute('role','status');
const docs=link(t('Provider model and key documentation','مستندات مدل و کلید سرویس‌دهنده'),PROVIDER_DOCS);
const keyDocs=link(t('Authentication and permissions','احراز هویت و دسترسی‌ها'),'https://gen.pollinations.ai/docs/tag/authentication');
const clearBtn=button('aix-clear',words.clear);
settings.append(settingsTop,modelRow,keyLabel,consentLabel,controls,providerNote,docs,keyDocs,clearBtn);
const messages=el('div','aix-messages');messages.setAttribute('role','log');messages.setAttribute('aria-live','polite');messages.setAttribute('aria-relevant','additions');
const quick=el('div','aix-quick');
const prompts=t(['What is Rho Observer?','Compare the five Rho tools','Who is Aria Fani?','What evidence is verified?'],['Rho Observer چیست؟','پنج ابزار روویژن را مقایسه کن','آریا فانی کیست؟','چه شواهدی تأیید شده است؟']);
for(const prompt of prompts){const chip=button('aix-chip',prompt);chip.addEventListener('click',()=>submit(prompt));quick.append(chip)}
const form=el('form','aix-form');
const input=el('textarea');input.rows=2;input.maxLength=1200;input.placeholder=words.placeholder;input.setAttribute('aria-label',words.placeholder);
const send=el('button','aix-send',t('Send','ارسال'));send.type='submit';
form.append(input,send);
const foot=el('div','aix-foot');const footMode=el('span','aix-online',t('LOCAL','محلی'));footMode.dataset.mode='core';
foot.append(el('span','',t('Public sources · optional online mode','منابع عمومی · حالت آنلاین اختیاری')),footMode);
panel.append(head,settings,messages,quick,form,foot);doc.body.append(launcher,panel);

function status(mode,detail){
 headStatus.textContent=words[mode]||words.guide;headStatus.dataset.mode=mode;
 footMode.dataset.mode=mode==='online'?'extended':mode==='unavailable'?'fallback':'core';
 footMode.textContent=mode==='online'?t('ONLINE','آنلاین'):mode==='ready'?t('READY','آماده'):mode==='unavailable'?t('FALLBACK','جایگزین'):t('LOCAL','محلی');
 if(detail)providerNote.textContent=detail;
}
function addMessage(role,text,refs=[],lang=site,mode='guide'){
 const wrap=el('div','aix-message '+role);wrap.dir=lang==='fa'?'rtl':'ltr';
 const label=role==='user'?tr(lang,'You','شما'):mode==='online'?tr(lang,'AIX Aria · general model','AIX Aria · مدل عمومی'):tr(lang,'AIX Aria · public guide','AIX Aria · راهنمای عمومی');
 const body=el('p','aix-message-body',String(text));wrap.append(el('span','aix-message-label',label),body);
 if(refs.length){const row=el('div','aix-message-refs');row.setAttribute('aria-label',tr(lang,'Public sources','منابع عمومی'));
  for(const ref of refs){const url=safeUrl(ref.url);if(url)row.append(link(ref.label,url))}
  if(row.childElementCount)wrap.append(row)
 }
 messages.append(wrap);transcript.push({role,text:String(text),lang,mode});
 // Bound session memory and visible DOM independently.
 if(transcript.length>60)transcript=transcript.slice(-60);
 while(messages.childElementCount>60)messages.firstElementChild.remove();
 messages.scrollTop=messages.scrollHeight;
}
function typing(on){
 let node=messages.querySelector('.aix-typing');
 if(on&&!node){node=el('div','aix-message assistant aix-typing',words.composing);node.setAttribute('role','status');messages.append(node);messages.scrollTop=messages.scrollHeight}
 if(!on&&node)node.remove();
}
function setBusy(value){busy=value;send.disabled=value;input.disabled=value;quick.querySelectorAll('button').forEach(b=>b.disabled=value);typing(value)}
function setSettings(open){settings.hidden=!open;settingsBtn.setAttribute('aria-expanded',String(open));if(open)settingsBtn.focus({preventScroll:true});else {keyField.value='';consentCheck.checked=false;input.focus({preventScroll:true})}}
function setOpen(open){
 panel.hidden=!open;launcher.setAttribute('aria-expanded',String(open));launcher.setAttribute('aria-label',open?words.close:words.open);
 doc.documentElement.classList.toggle('aix-open',open);
 if(open){if(!messages.childElementCount)addMessage('assistant',words.intro);setTimeout(()=>input.focus({preventScroll:true}),30)}
 else{settings.hidden=true;settingsBtn.setAttribute('aria-expanded','false');keyField.value='';consentCheck.checked=false;launcher.focus({preventScroll:true})}
}
function disconnectNow(detail=words.off,mode='guide'){
 sequence++;active?.abort();active=null;key='';consented=false;onlineHistory=[];keyField.value='';consentCheck.checked=false;disconnect.disabled=true;connect.disabled=false;keyField.disabled=false;consentCheck.disabled=false;setBusy(false);status(mode,detail)
}
function failure(code,lang){
 const cases={
  AUTH_REQUIRED:['Pollinations did not accept the key. The connection has been cleared. Check its permissions or reconnect with a valid temporary key.','Pollinations کلید را نپذیرفت. اتصال پاک شد. دسترسی‌ها را بررسی کنید یا کلید موقت معتبر دیگری متصل کنید.'],
  AUTH_DENIED:['The key is not permitted to use this model. The connection has been cleared.','کلید اجازهٔ استفاده از این مدل را ندارد. اتصال پاک شد.'],
  CREDIT_REQUIRED:['The provider reported insufficient credit. No retry was attempted.','سرویس‌دهنده اعتبار ناکافی گزارش کرد؛ درخواست مجدد ارسال نشد.'],
  RATE_LIMITED:['The provider reported a rate limit. No retry was attempted.','سرویس‌دهنده محدودیت نرخ درخواست گزارش کرد؛ درخواست مجدد ارسال نشد.'],
  CANCELLED_OR_TIMEOUT:['The online request timed out or was cancelled. No retry was attempted.','درخواست آنلاین لغو شد یا مهلتش تمام شد؛ درخواست مجدد ارسال نشد.'],
  EMPTY_RESPONSE:['The provider returned no usable answer.','سرویس‌دهنده پاسخ قابل استفاده‌ای برنگرداند.']
 };
 const [en,fa]=cases[code]||['The online answer service is currently unavailable. No retry was attempted.','سرویس پاسخ آنلاین فعلاً در دسترس نیست؛ درخواست مجدد ارسال نشد.'];
 return tr(lang,en+' The public project guide remains available.',fa+' راهنمای عمومی پروژه‌ها همچنان در دسترس است.');
}
connect.addEventListener('click',()=>{
 const candidate=keyField.value.trim();
 if(!validKey(candidate)||consentCheck.checked!==true){providerNote.textContent=words.badKey;return}
 key=candidate;consented=true;onlineHistory=[];keyField.value='';consentCheck.checked=false;disconnect.disabled=false;connect.disabled=true;keyField.disabled=true;consentCheck.disabled=true;status('ready',words.connected)
});
disconnect.addEventListener('click',()=>disconnectNow());
clearBtn.addEventListener('click',()=>{
 sequence++;active?.abort();active=null;onlineHistory=[];transcript=[];last=[];messages.replaceChildren();quick.hidden=false;setBusy(false);addMessage('assistant',words.intro);
});
launcher.addEventListener('click',()=>setOpen(panel.hidden));
settingsBtn.addEventListener('click',()=>setSettings(settings.hidden));
closeBtn.addEventListener('click',()=>setOpen(false));
doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){if(!settings.hidden)setSettings(false);else setOpen(false)}});
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
form.addEventListener('submit',e=>{e.preventDefault();submit()});

async function submit(forced){
 const query=String(forced||input.value||'').trim().slice(0,1200);
 if(!query||busy)return;
 const ticket=++sequence;input.value='';setBusy(true);quick.hidden=true;
 const lang=languageOf(query,site);addMessage('user',query,[],lang);
 try{
  let local=localAnswer(query,{knowledge,catalog,site,last});
  if(!local.known){await catalogReady;local=localAnswer(query,{knowledge,catalog,site,last})}
  if(ticket!==sequence)return;
  if(local.ids.length)last=local.ids;
  if(local.known||!consented||!key){
   addMessage('assistant',local.text,local.refs,local.lang);
   if(!consented)status('guide');
   return;
  }
  active=new AbortController();
  try{
   const text=await generateWithAI({key,consent:consented,history:onlineHistory,prompt:query,language:lang,signal:active.signal});
   if(ticket!==sequence)return;
   status('online');
   onlineHistory.push({role:'user',text:query},{role:'assistant',text});onlineHistory=onlineHistory.slice(-4);
   addMessage('assistant',text,[],lang,'online');
  }catch(error){
   if(ticket!==sequence)return;
   const info=failure(error?.code,lang);
   if(['AUTH_REQUIRED','AUTH_DENIED','NOT_CONNECTED'].includes(error?.code)){
    disconnectNow(info,'unavailable');addMessage('assistant',info+'\n\n'+local.text,local.refs,lang);return
   }
   status('unavailable',info);addMessage('assistant',info+'\n\n'+local.text,local.refs,lang);
  }
 }catch{
  if(ticket===sequence)addMessage('assistant',tr(lang,'The guide could not finish this answer. Please try another public project question.','راهنما نتوانست پاسخ را کامل کند. لطفاً پرسش دیگری دربارهٔ پروژه‌های عمومی بپرسید.'),[],lang)
 }finally{
  if(ticket===sequence){active=null;setBusy(false);if(!panel.hidden&&settings.hidden)input.focus({preventScroll:true})}
 }
}
// On navigation, discard in-memory credentials and cancel any in-flight request.
window.addEventListener('pagehide',()=>disconnectNow());
status('guide');
