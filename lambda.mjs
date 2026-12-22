import {check,summarize,parseTarget} from './engine.mjs';
import {randomUUID} from 'node:crypto';
// Lambda Function URL handler. Configure CORS on the Function URL, and restrict
// destinations to an explicit allowlist of hostnames before enabling public access.
export async function handler(event) {
 const reply=(statusCode,data)=>({statusCode,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(data)});
 const method=event.requestContext?.http?.method;
 if(method==='GET'&&event.rawPath==='/health')return reply(200,{ok:true});
 if(method!=='POST'||event.rawPath!=='/api/check')return reply(404,{error:'Not found'});
 const allowed=(process.env.ALLOWED_HOSTS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
 if(!allowed.length)return reply(503,{error:'Configure ALLOWED_HOSTS before enabling checks'});
 try{
  const raw=event.isBase64Encoded?Buffer.from(event.body||'','base64').toString():event.body||'';
  if(raw.length>12000)return reply(413,{error:'Request too large'});
  const {checks}=JSON.parse(raw);
  if(!Array.isArray(checks)||checks.length<1||checks.length>5)throw Error('Provide 1–5 checks');
  for(const c of checks){
   if(!c||typeof c.url!=='string'||c.url.length>2048||!Number.isInteger(c.status??200)||(c.status??200)<100||(c.status??200)>599||typeof(c.contains??'')!=='string'||(c.contains||'').length>200)throw Error('Invalid check');
   if(!allowed.includes(parseTarget(c.url).hostname.toLowerCase()))throw Error('Host is not allowed');
  }
  const results=[];
  for(const c of checks){try{results.push(await check(c));}catch(e){results.push({url:c.url,passed:false,detail:e.message});}}
  return reply(200,{id:randomUUID(),createdAt:new Date().toISOString(),...summarize(results),results});
 }catch(e){return reply(400,{error:e.message});}
}
