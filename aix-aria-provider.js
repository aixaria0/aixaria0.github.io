/* Pollinations adapter. No embedded credentials, auto-connect, or automatic retry. */
export const MODEL_NAME = 'openai/gpt-oss-20b';
export const API_URL = 'https://gen.pollinations.ai/v1/chat/completions';
export const PROVIDER_DOCS = 'https://gen.pollinations.ai/docs/tag/text/POST/v1/chat/completions';

export class AIXProviderError extends Error {
  constructor(code) {
    super(code);
    this.name = 'AIXProviderError';
    this.code = code;
  }
}
export const validKey = key => typeof key === 'string' && key.length >= 11 &&
  key.length <= 512 && /^sk_[!-~]+$/.test(key);

export function makeMessages({history=[], prompt, language='en'}){
  const system = language==='fa'
    ? 'تو AIX Aria، دستیار عمومی سایت Sunaria هستی. به فارسی روشن و حرفه‌ای پاسخ بده. این پاسخ آنلاین مستقل از راهنمای محلی پروژه‌هاست. دربارهٔ آریا، ساناریا، پروژه‌ها یا اطلاعات خصوصی حدس نزن؛ برای آن‌ها کاربر را به راهنمای محلی و کد عمومی ارجاع بده. به وب زنده، ابزارها یا داده‌های خصوصی دسترسی نداری. هیچ کار انجام‌شده یا نتیجه‌ای را بدون شاهد ادعا نکن. کوتاه و مفید پاسخ بده.'
    : 'You are AIX Aria, the general assistant on Sunaria. Answer clearly and professionally. This online answer is separate from the local portfolio guide. Do not invent facts about Aria, Sunaria, its projects or private information; direct users to the local guide and public source for those questions. You do not have live browsing, tools or private data. Do not claim unperformed work or unsupported outcomes. Be concise and useful.';
  const messages=history.slice(-4).filter(x=>x&&['user','assistant'].includes(x.role)&&typeof x.text==='string')
    .map(x=>({role:x.role,content:x.text.slice(0,1200)}));
  return [{role:'system',content:system},...messages,{role:'user',content:String(prompt||'').slice(0,1200)}];
}

export async function generateWithAI({key, consent=false, history=[], prompt, language='en', signal, fetchImpl=globalThis.fetch}){
  if(consent!==true || !validKey(key)) throw new AIXProviderError('NOT_CONNECTED');
  if(!String(prompt||'').trim())throw new AIXProviderError('EMPTY_PROMPT');
  const controller=new AbortController();
  const abort=()=>controller.abort();
  signal?.addEventListener('abort',abort,{once:true});
  if(signal?.aborted)controller.abort();
  const timeout=setTimeout(abort,35000);
  try {
    const response=await fetchImpl(API_URL,{
      method:'POST',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',
      referrerPolicy:'no-referrer',signal:controller.signal,
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},
      body:JSON.stringify({model:MODEL_NAME,messages:makeMessages({history,prompt,language}),stream:false,max_tokens:800})
    });
    if(!response.ok){
      const code={401:'AUTH_REQUIRED',403:'AUTH_DENIED',402:'CREDIT_REQUIRED',429:'RATE_LIMITED'}[response.status]||'PROVIDER_UNAVAILABLE';
      throw new AIXProviderError(code);
    }
    const payload=await response.json();
    const text=payload?.choices?.[0]?.message?.content;
    if(typeof text!=='string'||!text.trim())throw new AIXProviderError('EMPTY_RESPONSE');
    return text.trim().slice(0,7000);
  } catch(error) {
    if(error instanceof AIXProviderError)throw error;
    throw new AIXProviderError(controller.signal.aborted?'CANCELLED_OR_TIMEOUT':'NETWORK_ERROR');
  } finally{
    clearTimeout(timeout);signal?.removeEventListener('abort',abort);
  }
}
