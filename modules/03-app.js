
/* STEP 16B — ONLINE ADMIN SYNC */
function pkFeeForOnline(){
  try{
    if(document.getElementById('size') && document.getElementById('size').value==='custom') return null;
    const v=getFee();
    if(v!==null && v!==undefined && v!=='' && !Number.isNaN(Number(v))) return Number(v);
  }catch(e){}
  /* fallback for ordinary selections using the current online rates */
  try{
    let f=0;
    if(route.value==='local') f=Number(rates.local||40);
    else {
      f=Number(rates.transport||60);
      if(service.value==='door-office'||service.value==='door-door') f+=Number(rates.pickup||30);
      if(service.value==='office-door'||service.value==='door-door') f+=Number(rates.delivery||40);
    }
    if(size.value==='medium') f+=Number(rates.medium||20);
    if(size.value==='large'||size.value==='special') return null;
    return f;
  }catch(e){return null}
}

async function pkFetchOnlineDeliveries(){
  return await pkOnlineRequest('/rest/v1/deliveries?select=*&order=created_at.desc');
}
function pkMapOnlineRow(r){
  return {
    _onlineId:r.id, tracking:r.tracking_number, date:r.created_at,
    sender:r.sender_name, senderContact:r.sender_contact,
    recipient:r.recipient_name, recipientContact:r.recipient_contact,
    route:r.route, service:r.service, pickup:r.pickup||'', dropoff:r.dropoff||'',
    parcel:r.parcel_description, size:r.parcel_size||'', instructions:r.instructions||'',
    payment:r.customer_payment_method||'', fee:r.fee==null?null:Number(r.fee),
    status:r.status, paymentStatus:r.payment_status,
    quoteApproved:!!r.quote_approved, quoteNote:r.quote_note||'', quoteDate:r.quote_approved_at||'',
    paidAmount:r.paid_amount==null?null:Number(r.paid_amount), paidMethod:r.paid_method||'',
    paidReference:r.paid_reference||'', paidNote:r.paid_note||'', paidAt:r.paid_at||'',
    podReceiver:r.pod_receiver||'', podNote:r.pod_note||'',
    podLatitude:r.pod_latitude, podLongitude:r.pod_longitude,
    podPhotoPath:r.pod_photo_path||''
  };
}
async function pkSyncAdminFromOnline(){
  const msg=document.getElementById('pkOnlineAdminStatus');
  try{
    if(msg) msg.innerHTML='CONNECTING TO ONLINE BOOKINGS...';
    const rows=await pkFetchOnlineDeliveries();
    if(!Array.isArray(rows)) throw new Error('Online response was not a booking list.');

    const mapped=rows.map(r=>{
      const o=pkMapOnlineRow(r);
      o.tracking=o.tracking||'';
      o.date=o.date||new Date().toISOString();
      o.sender=o.sender||'';
      o.senderContact=o.senderContact||'';
      o.recipient=o.recipient||'';
      o.recipientContact=o.recipientContact||'';
      o.route=o.route||'';
      o.service=o.service||'';
      o.pickup=o.pickup||'';
      o.dropoff=o.dropoff||'';
      o.delivery=o.dropoff||o.delivery||'';
      o.parcel=o.parcel||'';
      o.size=o.size||'';
      o.instructions=o.instructions||'';
      o.payment=o.payment||'';
      o.status=o.status||'BOOKED';
      o.paymentStatus=o.paymentStatus||'UNPAID';
      return o;
    });

    orders=mapped;
    localStorage.setItem('pk_orders',JSON.stringify(orders));
    sessionStorage.setItem('pk25_sync_result','✓ ONLINE ADMIN SYNC: '+orders.length+' BOOKING(S) LOADED');
    location.reload();
  }catch(err){
    console.error('PK26 sync error:',err);
    if(msg) msg.innerHTML='⚠ ONLINE SYNC ERROR: '+String(err.message||err);
  }
}
async function pkOnlineUpdate(tracking, patch){
  const body={};
  const map={
    status:'status',paymentStatus:'payment_status',fee:'fee',
    quoteApproved:'quote_approved',quoteNote:'quote_note',quoteDate:'quote_approved_at',
    paidAmount:'paid_amount',paidMethod:'paid_method',paidReference:'paid_reference',
    paidNote:'paid_note',paidAt:'paid_at',podReceiver:'pod_receiver',
    podNote:'pod_note',podLatitude:'pod_latitude',podLongitude:'pod_longitude'
  };
  Object.keys(patch).forEach(k=>{ if(map[k]) body[map[k]]=patch[k] });
  await pkOnlineRequest('/rest/v1/deliveries?tracking_number=eq.'+encodeURIComponent(tracking),{
    method:'PATCH',headers:{'Prefer':'return=minimal'},body:JSON.stringify(body)
  });
}
function pkInstallAdminSyncButton(){
  const admin=document.getElementById('admin')||document.querySelector('[id*="admin"]');
  if(!admin || document.getElementById('pkOnlineAdminStatus')) return;
  const box=document.createElement('div');
  box.style.cssText='margin:12px 0;padding:12px;border:2px solid #ff7a00;border-radius:10px;background:#fff8f0';
  box.innerHTML='<b>PADARA KET ONLINE ADMIN</b><br><span id="pkOnlineAdminStatus">Ready to load online bookings.</span><br><button type="button" id="pkSyncBtn" style="margin-top:8px">SYNC ONLINE BOOKINGS</button>';
  admin.insertBefore(box,admin.firstChild);
  document.getElementById('pkSyncBtn').onclick=pkSyncAdminFromOnline;
}
window.addEventListener('DOMContentLoaded',()=>{setTimeout(pkInstallAdminSyncButton,250)});
