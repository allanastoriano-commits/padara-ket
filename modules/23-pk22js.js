
(function(){
 function esc22(v){return String(v==null?'':v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]})}
 async function show22(t){
  var host=document.getElementById('pk22confirm');if(!host)return;
  host.style.display='none';host.innerHTML='';if(!t)return;
  try{
   var q=await S18.rpc('customer_delivery_confirmation',{p_tracking_number:String(t).trim().toUpperCase()});
   if(q.error||!q.data||!q.data[0])return;
   var d=q.data[0],when=d.pod_received_at?new Date(d.pod_received_at).toLocaleString():'';
   host.innerHTML='<div class="pk22title">✓ DELIVERED SUCCESSFULLY</div>'+
    (d.pod_recorded?'<div class="pk22pod">✓ PROOF OF DELIVERY RECORDED</div>':'')+
    (d.pod_receiver?'<div class="pk22row"><b>Received By:</b> '+esc22(d.pod_receiver)+'</div>':'')+
    (when?'<div class="pk22row"><b>Received Date/Time:</b> '+esc22(when)+'</div>':'');
   host.style.display='block';
  }catch(e){}
 }
 function install(){
  var track=document.getElementById('track');if(!track||document.getElementById('pk22confirm'))return;
  var box=document.createElement('div');box.id='pk22confirm';(track.querySelector('.card')||track).appendChild(box);
  track.addEventListener('click',function(ev){
   var b=ev.target.closest('button');if(!b)return;
   if((b.textContent||'').toUpperCase().includes('TRACK'))setTimeout(function(){var inp=track.querySelector('input');show22(inp?inp.value:'')},700);
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();
