import { lookup } from 'node:dns/promises';
import { request as http } from 'node:http';
import { request as https } from 'node:https';
import { isIP } from 'node:net';
export function publicIP(ip) {
  if (isIP(ip)!==4) return false;
  const [a,b,c]=ip.split('.').map(Number);
  return a>0 && a<224 && a!==10 && a!==127 && !(a===169&&b===254) &&
    !(a===172&&b>=16&&b<=31) && !(a===192&&b===168) &&
    !(a===100&&b>=64&&b<=127) && !(a===192&&b===0) &&
    !(a===198&&(b===18||b===19||b===51)) && !(a===203&&b===0) &&
    !(a===192&&b===88&&c===99);
}
export function parseTarget(value) {
  const u=new URL(value);
  if (!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port||
      u.hostname==='localhost'||u.hostname.endsWith('.localhost')||u.hostname.includes(':'))
    throw new Error('Use a public HTTP(S) URL on its default port');
  return u;
}
export async function check(input) {
  const u=parseTarget(input.url);
  const addresses=await lookup(u.hostname,{all:true,family:4});
  if(!addresses.length||addresses.some(a=>!publicIP(a.address))) throw new Error('Destination is not public');
  const ip=addresses[0].address, start=Date.now();
  return await new Promise((resolve,reject)=>{
    const req=(u.protocol==='https:'?https:http)(u,{method:'GET',agent:false,
      lookup:(_host,opts,cb)=>opts.all?cb(null,[{address:ip,family:4}]):cb(null,ip,4),
      headers:{'User-Agent':'ShipProof/1.0','Accept-Encoding':'identity'}},res=>{
      let body='',bytes=0;
      res.setEncoding('utf8');
      res.on('data',chunk=>{bytes+=Buffer.byteLength(chunk); if(bytes>65536){req.destroy(new Error('Response exceeds 64 KB'));return;} body+=chunk;});
      res.on('end',()=>{const status=res.statusCode||0;const expected=input.status??200;
        const passed=status===expected&&(!input.contains||body.includes(input.contains));
        resolve({url:u.href,status,expected,passed,ms:Date.now()-start,detail:passed?'Expected response received':'Status or response content mismatch'});});
      res.on('error',reject);
    });
    const timer=setTimeout(()=>req.destroy(new Error('Request timed out')),10000);
    req.on('close',()=>clearTimeout(timer));req.on('error',reject);req.end();
  });
}
export function summarize(results) {
  const passed=results.filter(x=>x.passed).length;
  return {passed,total:results.length,score:results.length?Math.round(100*passed/results.length):0};
}
