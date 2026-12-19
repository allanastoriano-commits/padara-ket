
function pk21cEsc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]})}
async function openPOD21C(){
 var inp=document.getElementById('pk18t'),t=inp?inp.value.trim().toUpperCase():'';
 if(!t){alert('Enter the tracking number in ONLINE RIDER ASSIGNMENT first.');return}
 var modal=document.getElementById('pk21cmodal'),st=document.getElementById('pk21cstatus'),det=document.getElementById('pk21cdetails'),im=document.getElementById('pk21cphoto');
 modal.style.display='block';document.getElementById('pk21ctrack').textContent=t;
 st.textContent='LOADING PROOF OF DELIVERY…';det.innerHTML='';im.style.display='none';im.removeAttribute('src');
 try{
  var q=await S18.rpc('review_delivery_pod',{p_tracking_number:t});
  if(q.error)throw q.error;
  if(!q.data||!q.data[0]){st.textContent='NO PROOF OF DELIVERY RECORDED FOR THIS TRACKING NUMBER.';return}
  var d=q.data[0];
  st.innerHTML='<p class="pk21cok">✓ PROOF OF DELIVERY RECORDED</p>';
  var when=d.pod_received_at?new Date(d.pod_received_at).toLocaleString():'—';
  var gps=d.has_gps?'CAPTURED'+(d.pod_accuracy_meters?' • Accuracy about '+Math.round(d.pod_accuracy_meters)+' m':''):'NOT CAPTURED';
  det.innerHTML='<div class="row"><span class="lab">Tracking:</span> '+pk21cEsc(d.tracking_number)+'</div>'+
   '<div class="row"><span class="lab">Delivery Status:</span> '+pk21cEsc(d.delivery_status)+'</div>'+
   '<div class="row"><span class="lab">Received By:</span> '+pk21cEsc(d.pod_receiver||'—')+'</div>'+
   '<div class="row"><span class="lab">Received Date/Time:</span> '+pk21cEsc(when)+'</div>'+
   '<div class="row"><span class="lab">Delivery Note:</span> '+pk21cEsc(d.pod_note||'—')+'</div>'+
   '<div class="row"><span class="lab">GPS:</span> '+pk21cEsc(gps)+'</div>';
  if(d.pod_photo_path){
   var s=await S18.storage.from('pod-photos').createSignedUrl(d.pod_photo_path,300);
   if(!s.error&&s.data&&s.data.signedUrl){im.src=s.data.signedUrl;im.style.display='block'}
  }
 }catch(e){st.textContent='POD REVIEW ERROR: '+e.message}
}
