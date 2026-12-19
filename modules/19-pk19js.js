
(function(){
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}
function input(){return [...document.querySelectorAll('input')].find(x=>(x.placeholder||'').toUpperCase().includes('TRACKING')&&x.value)}
function host(i){return (i.closest('form')||i.parentElement).parentElement||i.parentElement}
async function check19(){
 let i=input(); if(!i||!window.S18)return;
 let t=i.value.trim().toUpperCase();
 let z=await S18.from('rider_assignments').select('tracking_number,rider_name,route,status,updated_at,assigned_at').eq('tracking_number',t).order('assigned_at',{ascending:false}).limit(1);
 document.querySelectorAll('.pk19done').forEach(x=>x.remove());
 if(z.error||!z.data||!z.data[0]||z.data[0].status!=='DELIVERED')return;
 let a=z.data[0],d=document.createElement('section');d.className='pk19done';
 let when=a.updated_at?new Date(a.updated_at).toLocaleString():'Recorded online';
 d.innerHTML='<h3>DELIVERY COMPLETION</h3><span class="pk19badge">✓ DELIVERED</span><div class="pk19grid"><div class="pk19lab">Tracking Number</div><div>'+esc(a.tracking_number)+'</div><div class="pk19lab">Assigned Rider</div><div>'+esc(a.rider_name||'—')+'</div><div class="pk19lab">Route / Destination</div><div>'+esc(a.route||'—')+'</div><div class="pk19lab">Completed</div><div>'+esc(when)+'</div></div><p><small>This completed delivery remains recorded in PADARA KET delivery history.</small></p>';
 host(i).appendChild(d);
}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(b&&((b.textContent||'').toUpperCase().includes('TRACK')))setTimeout(check19,500)},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===input())setTimeout(check19,500)},true);
window.checkPADARAKETCompletion=check19;
})();
