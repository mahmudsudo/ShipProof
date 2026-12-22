import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { check, summarize, parseTarget } from './engine.mjs';
import { randomUUID } from 'node:crypto';
const reports=new Map();
const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/config.js':'config.js'};
const allowedOrigin=process.env.ALLOWED_ORIGIN || '';
const token=process.env.API_TOKEN || '';
const hits=new Map();
function send(res,status,obj){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj));}
async function body(req){let s='';for await(const c of req){s+=c;if(s.length>12000)throw Error('Request too large');}return JSON.parse(s);}
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const origin=req.headers.origin;
  if(origin&&allowedOrigin&&origin===allowedOrigin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');}
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
  if(path==='/health')return send(res,200,{ok:true});
  if(path.startsWith('/api/')){
    if(token&&req.headers.authorization!=='Bearer '+token)return send(res,401,{error:'Unauthorized'});
    if(origin&&origin!==allowedOrigin&&origin!==('http://'+req.headers.host)&&origin!==('https://'+req.headers.host))return send(res,403,{error:'Origin not allowed'});
    if(req.method==='POST'&&path==='/api/check'){
      const key=req.socket.remoteAddress,now=Date.now(),h=hits.get(key)||{n:0,t:now};
      if(now-h.t>60000){h.n=0;h.t=now;}h.n++;hits.set(key,h);
      if(h.n>10)return send(res,429,{error:'Rate limit exceeded'});
      try{
        const data=await body(req),checks=data.checks;
        if(!Array.isArray(checks)||checks.length<1||checks.length>5)throw Error('Provide 1–5 checks');
        for(const c of checks){if(!c||typeof c.url!=='string'||c.url.length>2048||!Number.isInteger(c.status??200)||(c.status??200)<100||(c.status??200)>599||typeof(c.contains??'')!=='string'||(c.contains||'').length>200)throw Error('Invalid check');parseTarget(c.url);}
        const results=[];
        for(const c of checks){try{results.push(await check(c));}catch(e){results.push({url:c.url,passed:false,detail:e.message});}}
        const report={id:randomUUID(),createdAt:new Date().toISOString(),...summarize(results),results};
        reports.set(report.id,report);if(reports.size>100)reports.delete(reports.keys().next().value);
        return send(res,200,report);
      }catch(e){return send(res,400,{error:e.message});}
    }
    if(req.method==='GET'&&path.startsWith('/api/reports/')){const r=reports.get(path.split('/').pop());return send(res,r?200:404,r||{error:'Report not found'});}
    return send(res,404,{error:'Not found'});
  }
  if(req.method==='GET'&&files[path]){try{const f=files[path];const data=f==='config.js'?'window.SHIPPROOF_API="";':await readFile(new URL('./public/'+f,import.meta.url));res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':f.endsWith('.css')?'text/css':'text/javascript'});return res.end(data);}catch{}}
  send(res,404,{error:'Not found'});
});
server.listen(process.env.PORT||3000,'0.0.0.0');
