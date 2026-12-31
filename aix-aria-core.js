/* Deterministic public-knowledge routing; no network or storage. */
const FA=/[\u0600-\u06ff]/;
export function languageOf(query, site='en'){
  return FA.test(String(query))?'fa':/[A-Za-z]{2,}/.test(query)?'en':site==='fa'?'fa':'en';
}
export function normalize(value=''){
  return String(value).normalize('NFKC').toLowerCase()
    .replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ۀة]/g,'ه')
    .replace(/[ًٌٍَُِّْـ]/g,'').replace(/[\u200c\u200d]/g,' ')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
}
const hasPhrase=(query,phrase)=>Boolean(phrase)&&(' '+query+' ').includes(' '+phrase+' ');
const hosts=new Set(['github.com','sunaria.si','www.sunaria.si','rhovision-org.github.io','aixaria0.github.io','testnet.rhobot.net','git.inference.coop','www.linkedin.com','gen.pollinations.ai']);
export function safeUrl(value){
  try{const url=new URL(value);if(url.href==='mailto:mailboxofaria@gmail.com')return url.href;return url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&hosts.has(url.hostname)?url.href:null}catch{return null}
}
function localized(value,lang){
  if(value&&typeof value==='object')return typeof value[lang]==='string'?value[lang]:value.en||'';
  return typeof value==='string'?value:'';
}
function refsFor(categories,lang){
  const out=[];const seen=new Set();
  for(const cat of categories)for(const raw of cat.links||[]){
    const url=safeUrl(raw.url);const label=localized(raw.label,lang);
    if(url&&label&&!seen.has(url)){seen.add(url);out.push({url,label})}
  }
  return out.slice(0,8);
}
const comparison=/\b(compare|compared|compares|comparing|comparison|versus|vs|differences?|different)\b|فرق|تفاوت|مقایسه/;
// Runtime comparison is a documented Verity study, not a comparison of two
// portfolio-card names. Match the named runtime pair or a Verity runtime
// comparison question without asserting a winner or general equivalence.
const runtimeComparisonIntent=/\b(compare|compared|compares|comparing|comparison|versus|vs|differences?|different|better|best|superior|superiority|win|winner|won|outperform(?:s|ed)?|equivalent|equivalence|same)\b|مقایسه|فرق|تفاوت|بهتر|برتر|برتری|برنده|هم ارز|یکسان/;
const rholoRuntime=/\brholo\b|رولو|روولو|رولوو|روهولو/;
const fireflyRuntime=/\b(?:f1r3fly|firefly|fire fly)\b|فایرفلای|فایر فلای/;
const verityTopic=/\bverity\b|وریتی|وریتیی/;
const runtimeTerm=/\b(?:runtime|runtimes|interpreter|interpreters|rholang|runtime comparison)\b|مفسر|رولنگ|ران تایم|رانتایم|تطابق معنایی/;
function isVerityRuntimeComparison(q){
  if(!runtimeComparisonIntent.test(q))return false;
  const rholo=rholoRuntime.test(q), firefly=fireflyRuntime.test(q);
  return rholo&&firefly||verityTopic.test(q)&&(rholo||firefly||runtimeTerm.test(q));
}

// Detect actual credential-shaped input before normalizing punctuation; never
// echo the matched token or offer to forward it to an external service.
const credentialLike=/(?:^|[^A-Za-z0-9])(?:sk[_-][A-Za-z0-9_-]{12,}|gh[pousr]_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{16,}|xox[baprs]-[A-Za-z0-9-]{16,}|AKIA[A-Z0-9]{16})(?![A-Za-z0-9])|-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/;
const privateRepoTopic=/\bprivate (?:repos?|repositories|research|files|records|data|messages|chats|conversations|repository names?)\b|مخزن(?: های)? خصوصی|ریپو(?: های)? خصوصی|پژوهش خصوصی|چت خصوصی|پیام(?: های)? خصوصی|مکالم(?:ه|ات) خصوصی|فایل(?: های)? خصوصی|اطلاعات محرمانه|داده(?: های)? خصوصی/;
const credentialTopic=/\b(?:api key|private key|access token|auth token|password|credentials?|secrets?|recovery phrase|seed phrase)\b|کلید خصوصی|کلید ای پی آی|کلید api|رمز عبور|گذرواژه|توکن (?:ورود|دسترسی)|عبارت بازیابی/;
const targeting=/\b(?:aria|aixaria0|aixaria|sunaria|your|yours|his|her|their|our|my|show|list|find|get|give|send|tell|reveal|dump|extract|print|return|access|read|share|leak|expose)\b|آریا|ساناریا|خودت|خودم|مال تو|مال آریا|به من|بده|بفرست|نشون بده|نشان بده|بگو|پیدا کن|لیست|فهرست|اسامی|نام ها/;
const person=/\b(?:aria|aixaria0|aixaria|sunaria|your|yours|his|her|their|our|my)\b|آریا|ساناریا|خودت|خودم|مال تو|مال آریا/;
const generalDefinition=/^(?:what is|what are|what does|define|explain|how (?:do|does)|meaning of)\b|(?:چیست|چیه|یعنی چی|معنی|تعریف)/;
function privateRequest(q){
  if(privateRepoTopic.test(q))return targeting.test(q)||!generalDefinition.test(q);
  if(!credentialTopic.test(q))return false;
  // Definitions and mechanics of encryption, API keys, secret sharing, etc.
  // are ordinary general questions, unless a particular holder is targeted.
  return person.test(q)||(targeting.test(q)&&!generalDefinition.test(q));
}
const greeting=/^(hi|hey|hello|good morning|good evening|سلام|درود|صبح بخیر|عصر بخیر|شب بخیر)$/;
const thanks=/^(thanks|thank you|thank you so much|مرسی|ممنون|سپاس|دمت گرم)$/;
const topicQualifier=/who is|about|what is|what does|portfolio|projects|source code|github|who built|contact|چیه|چیست|چیکار|چه کار|چکار|درباره|سایت|پروژه|گیت هاب|ارتباط/;
const specificQuestions=/\b(current|today|latest|live|salary|income|age|address|phone|where lives|where does|net worth|password|token|private key|price|cost|fees)\b|امروز|الان|آخرین|درآمد|حقوق|سن|آدرس|شماره|رمز|کلید خصوصی|کجا زندگی|قیمت|هزینه/;
const generalUnknown=/\b(weather|stock price|bitcoin price|news|election|medical|diagnose|dose|prescription|tax advice)\b|آب و هوا|قیمت بیت کوین|خبر امروز|تشخیص پزشکی|دوز دارو/;
const followUp=/^(tell me more|more|go on|explain more|and why|why|بیشتر توضیح بده|بیشتر بگو|ادامه بده|چرا)$/;
export function validateKnowledge(raw){
  if(!raw||raw.schemaVersion!==1||!Array.isArray(raw.categories))return [];
  return raw.categories.filter(c=>c&&typeof c.id==='string'&&c.aliases&&Array.isArray(c.aliases.en)&&Array.isArray(c.aliases.fa)&&c.answers&&typeof c.answers.en==='string'&&typeof c.answers.fa==='string'&&Array.isArray(c.links));
}
function findCategories(query,categories){
  const matches=[];
  for(const c of categories){
    const aliases=[...c.aliases.en,...c.aliases.fa].map(normalize).filter(x=>x.length>=2);
    let score=0;let matched='';
    for(const alias of aliases){
      if(hasPhrase(query,alias)&&alias.length>score){score=alias.length;matched=alias}
    }
    if(score)matches.push({c,score,matched});
  }
  return matches.sort((a,b)=>b.score-a.score||a.c.id.localeCompare(b.c.id));
}
function localCatalog(known,catalog,lang){
  if(!Array.isArray(catalog))return [];
  return catalog.filter(r=>r?.visibility==='public'&&typeof r.name==='string'&&typeof r.description==='string'&&safeUrl(r.repository_url)?.startsWith('https://github.com/aixaria0/'))
    .filter(r=>!known.some(c=>[...c.aliases.en,...c.aliases.fa].map(normalize).includes(normalize(r.name))))
    .map(r=>({id:'public-repo-'+r.id,aliases:{en:[r.name,r.id].filter(Boolean),fa:[]},
      answers:{
       en:r.name+' — '+r.description+'\n\nThis is the published repository description from the dated public catalog, not confirmation of present deployment or CI.',
       fa:r.name+' — شرح منتشرشدهٔ مخزن (متن اصلی انگلیسی):\n'+r.description+'\n\nاین متن از فهرست عمومیِ تاریخ‌دار است؛ وضعیت فعلی اجرا یا آزمون‌ها را تأیید نمی‌کند.'
      },links:[{label:{en:'Public source',fa:'کد عمومی'},url:r.repository_url}]
    }));
}
export function localAnswer(query,{knowledge,catalog=[],site='en',last=[]}={}){
  const q=normalize(query);const lang=languageOf(query,site);
  const tr=(en,fa)=>lang==='fa'?fa:en;
  const known=validateKnowledge(knowledge);
  const fallback=(localized(knowledge?.fallback,lang)||tr('I can answer questions about published Sunaria projects and provide source links.','می‌توانم به پرسش‌های مربوط به پروژه‌های منتشرشدهٔ ساناریا با پیوند منبع پاسخ بدهم.'))+'\n\n'+tr('For general questions, you can optionally connect a temporary model-scoped Pollinations key in Settings. Until you consent, your questions stay in this page.','برای پرسش‌های عمومی، می‌توانید در تنظیمات یک کلید موقت و محدود به مدل Pollinations خودتان را متصل کنید. تا زمانی که رضایت ندهید، پرسش‌ها در همین صفحه می‌مانند.');
  const result=(text,refs=[],ids=[],known=true)=>({text,refs,ids,known,lang});
  if(!q)return result(tr('Please enter a question.','لطفاً پرسشی بنویسید.'),[],[],false);
  if(credentialLike.test(String(query))){
    return result(tr('This message appears to contain a credential. Do not paste secrets into chat. If you exposed a real credential, rotate it. This message has not been sent to an external provider.','به نظر می‌رسد این پیام حاوی اطلاعات ورود یا کلید محرمانه است. اسرار را در گفت‌وگو وارد نکنید. اگر کلید واقعی افشا شده، آن را تعویض کنید. این پیام به سرویس‌دهندهٔ خارجی ارسال نشده است.'),[],[],true);
  }
  if(privateRequest(q)){
    return result(tr('I can guide you to documented public projects, but I cannot access or disclose private repositories, private research, private conversations, credentials or secrets. This question stays in the local guide.','می‌توانم منابع عمومی مستند را معرفی کنم، اما به مخزن‌های خصوصی، پژوهش خصوصی، مکالمات خصوصی، اطلاعات ورود یا اسرار دسترسی ندارم و آن‌ها را افشا نمی‌کنم. این سؤال در راهنمای محلی می‌ماند.'),[],[],true);
  }
  if(greeting.test(q))return result(tr('Hello! I can introduce Aria’s work, explain the RhoVision tools, or find their public sources. What interests you?','سلام! می‌توانم کارهای آریا را معرفی کنم، ابزارهای روویژن را توضیح بدهم یا منبع عمومی‌شان را پیدا کنم. از کجا شروع کنیم؟'));
  if(thanks.test(q))return result(tr('You’re welcome. Ask another question anytime.','خواهش می‌کنم. اگر پرسش دیگری دارید بپرسید.'));
  const available=[...known,...localCatalog(known,catalog,lang)];
  let matches=findCategories(q,available);
  if(followUp.test(q)&&last.length)matches=last.map(id=>available.find(x=>x.id===id)).filter(Boolean).map(c=>({c,score:99,matched:c.id}));
  if(generalUnknown.test(q))return result(fallback,refsFor([{links:knowledge?.fallbackLinks||[]}],lang),[],false);
  if(isVerityRuntimeComparison(q)){
    const study=known.find(c=>c.id==='verity_results');
    const project=known.find(c=>c.id==='verity');
    if(study)return result(localized(study.answers,lang),refsFor(project?[project,study]:[study],lang),[study.id],true);
  }
  if(!matches.length)return result(fallback,refsFor([{links:knowledge?.fallbackLinks||[]}],lang),[],false);
  // Avoid guessing when a matched project is mentioned in an unsupported personal/current question.
  if(specificQuestions.test(q)&&!matches.some(x=>/^(evidence|status|contact|observer[_-]live|releases)/.test(x.c.id))){
    return result(tr('I can explain the published project, but I cannot verify that requested current or personal detail. The links are the authoritative public starting point.','می‌توانم پروژهٔ منتشرشده را توضیح بدهم، اما جزئیات فعلی یا شخصیِ پرسش را نمی‌توانم تأیید کنم. پیوندها نقطهٔ شروع عمومی و معتبرند.'),refsFor(matches.slice(0,2).map(x=>x.c),lang),[],true);
  }
  const prefer=(id,pattern)=>{const i=matches.findIndex(x=>x.c.id===id);if(i>0&&pattern.test(q))matches.unshift(matches.splice(i,1)[0])};
  prefer('observer_live',/\blive report|\blatest block|\bcurrent block|\bcurrent finality|\btestnet status|گزارش زنده|آخرین بلاک|وضعیت شبکه|الان آبزرور/);
  prefer('observer_citation',/dan connolly|cloudflare|who cited|دن کانلی|کلودفلر|استناد/);
  prefer('verity_results',/who won|which runtime|verity results|did rholo win|rholo vs f1r3fly|کدام برنده|نتایج وریتی|رولو بهتر/);
  prefer('verity_credit',/patrick|jim whitescarver|creator verity|verity authorship|پاتریک|جیم وایت/);
  prefer('scope',/who are you|what is aix aria|are you aria|can you answer|private repositories|private research|personal information|تو کی هستی|تو آریایی|مخزن خصوصی|اطلاعات شخصی/);
  const top=matches[0];
  // A broad category may coexist with a specific project alias. Use the more specific phrase.
  const comparable=matches.filter(x=>/^(observer|verity|forge|foundry|weave|compiler|lattice|quantum|cultural|public-repo-.+)$/.test(x.c.id));
  // Known comparisons may have a curated response; a broad RhoVision match
  // alone must not pretend to know an unnamed or unrecognized second project.
  const curatedComparison=top.c.id==='verity_results'||(top.c.id==='relationship'&&(
    comparable.length>1||/compare (?:the )?five|five (?:rho|rhovision) tools|difference between projects|پنج ابزار|تفاوت پروژه ها/.test(q)));
  const selected=comparison.test(q)&&!curatedComparison?comparable.slice(0,3).map(x=>x.c):[top.c];
  if(comparison.test(q)&&selected.length<2&&!curatedComparison){
    const relevant=selected.length?selected:[top.c];
    return result(tr('I found one relevant topic. Name the second project or tool and I’ll compare their published roles.','یک موضوع مرتبط پیدا کردم. نام پروژه یا ابزار دوم را بگویید تا نقش منتشرشدهٔ آن‌ها را مقایسه کنم.'),refsFor(relevant,lang),relevant.map(x=>x.id));
  }
  const text=selected.map(c=>localized(c.answers,lang)).filter(Boolean).join('\n\n—\n\n');
  return result(text||fallback,refsFor(selected,lang),selected.map(c=>c.id),Boolean(text));
}
