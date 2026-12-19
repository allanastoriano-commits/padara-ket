
async function pk23hLoad(){
 const sb=window.S18||window.supabaseClient||window._supabase;
 const a=[...document.querySelectorAll('button')].find(b=>(b.textContent||'').includes('ASSIGN & NOTIFY ONLINE')); if(!sb||!a)return;
 let p=document.getElementById('pk23h'); if(!p){p=document.createElement('div');p.id='pk23h';p.style='display:block!important;visibility:visible!important;margin:14px 0;padding:14px;border:2px solid #f58220;border-radius:14px;background:white';const box=a.closest('#pk18')||a.parentElement;const firstInput=box.querySelector('#pk18t');box.insertBefore(p,firstInput||a)}
 const q=await sb.rpc('pending_book_rider_requests');
 if(q.error){p.innerHTML='<b>📥 PENDING BOOK RIDER REQUESTS</b><p>Unable to load requests. Tap REFRESH PENDING REQUESTS to try again.</p><button type="button" onclick="pk23hLoadPending()">REFRESH PENDING REQUESTS</button>';return}
 p.innerHTML='<b>📥 PENDING BOOK RIDER REQUESTS</b>'+(!q.data.length?'<p>No pending requests.</p>':q.data.map((x,i)=>'<button type="button" data-i="'+i+'" style="width:100%;text-align:left;padding:12px;margin:6px 0;background:#fff;color:#222;border:1px solid #aaa;border-radius:10px"><b>'+x.tracking_number+'</b><br>'+x.route+'<br><small>'+x.parcel_description+' • BOOKED</small></button>').join(''));
 p.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 let x=q.data[+b.dataset.i];
 window.pk23hSelectedTracking=x.tracking_number||'';
 window.pk23hSelectedRoute=x.route||'';
 const tr=document.getElementById('pk18t'),rt=document.getElementById('pk18route');
 if(tr)tr.value=window.pk23hSelectedTracking;
 if(rt)rt.value=window.pk23hSelectedRoute;
 a.scrollIntoView({behavior:'smooth',block:'center'});
});
}
window.pk23hLoadPending=pk23hLoad;

function pk23hRestoreSelectedRequest(){
 if(!window.pk23hSelectedTracking)return;
 const tr=document.getElementById('pk18t'),rt=document.getElementById('pk18route');
 if(tr&&!tr.value)tr.value=window.pk23hSelectedTracking;
 if(rt&&!rt.value)rt.value=window.pk23hSelectedRoute||'';
}
document.addEventListener('change',e=>{
 if(e.target&&e.target.id==='pk18ar'){
   setTimeout(pk23hRestoreSelectedRequest,50);
   setTimeout(pk23hRestoreSelectedRequest,300);
   setTimeout(pk23hRestoreSelectedRequest,800);
 }
});
setInterval(pk23hRestoreSelectedRequest,500);

// Step 23H-2: wait until the dynamically-created Online Rider panel actually exists.
// This prevents the loader from running once too early and remaining stuck on "Loading...".
(function pk23hStartLoader(){
 let tries=0;
 const timer=setInterval(async()=>{
   tries++;
   const assignBtn=[...document.querySelectorAll('button')].find(b=>(b.textContent||'').includes('ASSIGN & NOTIFY ONLINE'));
   const panel=document.getElementById('pk23h');
   if(assignBtn && panel){
     clearInterval(timer);
     panel.innerHTML='<b>📥 PENDING BOOK RIDER REQUESTS</b><p>Connecting to online requests…</p>';
     try{
       await pk23hLoad();
     }catch(err){
       panel.innerHTML='<b>📥 PENDING BOOK RIDER REQUESTS</b><p>Unable to load: '+String(err?.message||err)+'</p><button type="button" onclick="pk23hLoadPending()">REFRESH PENDING REQUESTS</button>';
     }
   }else if(tries>=30){
     clearInterval(timer);
     if(panel) panel.innerHTML='<b>📥 PENDING BOOK RIDER REQUESTS</b><p>Online Rider panel was not ready. Tap REFRESH.</p><button type="button" onclick="pk23hLoadPending()">REFRESH PENDING REQUESTS</button>';
   }
 },500);
})();

document.addEventListener('click',e=>{
 if((e.target.textContent||'').toUpperCase().includes('ADMIN')) setTimeout(()=>pk23hLoad().catch(()=>{}),1200);
});
