
(function(){
 const E=v=>String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
 async function load23(){
   const L=document.getElementById('pk23list'); if(!L)return;
   L.textContent='Loading rider records…';
   let q=await S18.rpc('admin_rider_performance');
   if(q.error){L.innerHTML='<b>Panel is visible.</b><br>Online rider performance data is not available yet: '+E(q.error.message);return;}
   L.innerHTML='';
   (q.data||[]).forEach(r=>{
     const d=document.createElement('div'); d.className='pk23card';
     const flag=((r.merit_points||0)-(r.demerit_points||0)<0)?' • ADMIN REVIEW':'';
     d.innerHTML='<b>'+E(r.rider_name)+'</b><div class="pk23grid"><span>Status: '+E(r.rider_status)+'</span><span>Completed: '+E(r.completed_deliveries)+'</span><span class="pk23good">Merit: '+E(r.merit_points)+'</span><span class="pk23bad">Demerit: '+E(r.demerit_points)+flag+'</span></div>';
     const b=document.createElement('button'); b.type='button'; b.textContent='MERIT / DEMERIT & HISTORY';
     b.onclick=()=>open23(r.rider_id,r.rider_name); d.appendChild(b); L.appendChild(d);
   });
   if(!(q.data||[]).length)L.textContent='No rider records found.';
 }
 async function hist23(id){
   const H=document.getElementById('pk23hist'); H.textContent='Loading history…';
   let q=await S18.rpc('admin_rider_points_history',{p_rider_id:id});
   if(q.error){H.textContent='History unavailable: '+q.error.message;return;}
   H.innerHTML=(q.data||[]).length?q.data.map(x=>'<div class="pk23hist"><b>'+E(x.point_type)+' +'+E(x.points)+'</b> • '+E(new Date(x.created_at).toLocaleString())+'<br>'+E(x.reason)+(x.tracking_number?'<br>Tracking: '+E(x.tracking_number):'')+'</div>').join(''):'No merit/demerit history yet.';
 }
 async function open23(id,name){
   pk23rid.value=id; pk23rname.textContent=name; pk23form.style.display='block'; pk23msg.textContent=''; await hist23(id);
 }
 async function save23(){
   let id=pk23rid.value,type=pk23type.value,pts=parseInt(pk23points.value,10),reason=pk23reason.value.trim(),trk=pk23tracking.value.trim().toUpperCase();
   if(!reason)return alert('Reason is required.');
   if(!pts||pts<1)return alert('Enter points of 1 or more.');
   pk23msg.textContent='Saving…';
   let q=await S18.rpc('admin_add_rider_points',{p_rider_id:id,p_point_type:type,p_points:pts,p_reason:reason,p_tracking_number:trk||null});
   if(q.error){pk23msg.textContent='Not saved: '+q.error.message;return;}
   pk23msg.textContent='✓ Rider points saved online.'; pk23reason.value=''; pk23tracking.value=''; await load23(); await hist23(id);
 }
 window.pk23Load=load23; window.pk23Save=save23;
 window.addEventListener('load',()=>setTimeout(load23,3900));
})();
