const rows=document.querySelector('#rows'), report=document.querySelector('#report'), error=document.querySelector('#error');
const api=(window.SHIPPROOF_API||'').replace(/\/$/,'');
function add(url='https://example.com',status=200){
 if(rows.children.length>=5)return;
 const el=document.createElement('div');el.className='check';
 el.innerHTML='<label>Public URL</label><input class="url" type="url" required><label>Expected status</label><input class="status" type="number" min="100" max="599" required><label>Required response text (optional)</label><input class="contains" maxlength="200"><button type="button" class="remove">Remove</button>';
 el.querySelector('.url').value=url;el.querySelector('.status').value=status;
 el.querySelector('.remove').onclick=()=>{if(rows.children.length>1)el.remove();};rows.append(el);
}
add();document.querySelector('#add').onclick=()=>add(''); 
document.querySelector('#checks').onsubmit=async e=>{
 e.preventDefault();error.textContent='';const button=e.submitter;button.disabled=true;button.textContent='Checking…';
 try{
 const checks=[...rows.children].map(r=>({url:r.querySelector('.url').value,status:Number(r.querySelector('.status').value),contains:r.querySelector('.contains').value}));
 const res=await fetch(api+'/api/check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({checks})});
 const data=await res.json();if(!res.ok)throw Error(data.error||'Verification failed');
 report.replaceChildren();
 const score=document.createElement('div');score.className='score';score.textContent=data.score+'%';report.append(score);
 const meta=document.createElement('p');meta.textContent=data.passed+' / '+data.total+' checks passed · '+data.createdAt;report.append(meta);
 for(const r of data.results){const el=document.createElement('div');el.className='result';const title=document.createElement('strong');title.className=r.passed?'pass':'fail';title.textContent=(r.passed?'PASS':'FAIL')+' · '+r.url;el.append(title);const detail=document.createElement('div');detail.textContent=r.detail+(r.status?' (HTTP '+r.status+')':'');el.append(detail);report.append(el);}
 const download=document.createElement('button');download.textContent='Download JSON report';download.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='shipproof-'+data.id+'.json';a.click();URL.revokeObjectURL(url);};report.append(download);
 }catch(e){error.textContent=e.message+' — check API configuration and connectivity.';}finally{button.disabled=false;button.textContent='Run verification';}
};