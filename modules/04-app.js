
/* STEP 16B FIXED — SUPABASE ADMIN EMAIL LOGIN */
const PK_ADMIN_EMAIL='allan.astoriano@deped.gov.ph';
let pkAdminAccessToken=localStorage.getItem('pk_admin_access_token')||'';
let pkAdminRefreshToken=localStorage.getItem('pk_admin_refresh_token')||'';

/* STEP 24B-2B — robust Supabase callback handler for GitHub Pages. */
(function pk24b2bHandleAuthReturn(){
  async function finishAdminReturn(){
    try{
      const st=document.getElementById('pkAuthStatus');
      const authErr=sessionStorage.getItem('pk_admin_auth_error')||'';
      if(st && pkAdminAccessToken) st.innerHTML='✓ ONLINE ADMIN AUTHENTICATED — READY TO SYNC';
      else if(st && authErr) st.innerHTML='⚠ SIGN-IN RETURNED AN ERROR: '+authErr;
      else if(st && sessionStorage.getItem('pk_admin_return')==='1') st.innerHTML='⚠ SIGN-IN RETURNED WITHOUT A SESSION. REQUEST ONE NEW SIGN-IN LINK.';
      sessionStorage.removeItem('pk_admin_auth_error');
      const admin=document.getElementById('admin')||document.querySelector('[id*="admin"]');
      if(admin){ admin.style.display='block'; try{admin.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){} }
      sessionStorage.removeItem('pk_admin_return');
    }catch(e){}
  }
  async function handle(){
    try{
      const q=new URLSearchParams(location.search);
      const h=new URLSearchParams((location.hash||'').replace(/^#/,''));
      let access=h.get('access_token')||q.get('access_token')||'';
      let refresh=h.get('refresh_token')||q.get('refresh_token')||'';
      const authError=h.get('error_description')||q.get('error_description')||h.get('error')||q.get('error')||'';
      if(authError){
        sessionStorage.setItem('pk_admin_auth_error',authError);
      }
      if(access){
        pkAdminAccessToken=access; pkAdminRefreshToken=refresh||pkAdminRefreshToken;
        localStorage.setItem('pk_admin_access_token',pkAdminAccessToken);
        if(pkAdminRefreshToken) localStorage.setItem('pk_admin_refresh_token',pkAdminRefreshToken);
        sessionStorage.setItem('pk_admin_return','1');
        history.replaceState(null,'',location.pathname+'?pk_admin_return=1');
      }
      if(q.get('pk_admin_return')==='1'||access||sessionStorage.getItem('pk_admin_return')==='1'){
        if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>setTimeout(finishAdminReturn,500));
        else setTimeout(finishAdminReturn,500);
      }
    }catch(e){}
  }
  handle();
})();

async function pkAuthRequest(path, body){
  const res=await fetch(PK_ONLINE_URL+path,{
    method:'POST',
    headers:{'apikey':PK_ONLINE_KEY,'Authorization':'Bearer '+PK_ONLINE_KEY,'Content-Type':'application/json'},
    body:JSON.stringify(body)
  });
  const text=await res.text(); let data={};
  try{data=text?JSON.parse(text):{}}catch(e){data={message:text}}
  if(!res.ok) throw new Error(data.msg||data.message||data.error_description||text||('HTTP '+res.status));
  return data;
}
async function pkSendAdminMagicLink(){
  const email=(document.getElementById('pkAdminEmail').value||'').trim().toLowerCase();
  if(email!==PK_ADMIN_EMAIL){alert('Please use the authorized PADARA KET Admin email.');return}
  try{
    const callback='https://allanastoriano-commits.github.io/padara-ket/?pk_admin_return=1';
    sessionStorage.setItem('pk_admin_return','1');
    await pkAuthRequest('/auth/v1/otp?redirect_to='+encodeURIComponent(callback),{email:email,create_user:true});
    document.getElementById('pkAuthStatus').innerHTML='✓ SIGN-IN LINK SENT. OPEN THE NEW EMAIL AND TAP SIGN IN.';
  }catch(err){document.getElementById('pkAuthStatus').innerHTML='⚠ '+err.message}
}
async function pkRefreshAdminSession(){
  if(!pkAdminRefreshToken) return false;
  try{
    const data=await pkAuthRequest('/auth/v1/token?grant_type=refresh_token',{refresh_token:pkAdminRefreshToken});
    pkAdminAccessToken=data.access_token||'';
    pkAdminRefreshToken=data.refresh_token||pkAdminRefreshToken;
    if(!pkAdminAccessToken) return false;
    localStorage.setItem('pk_admin_access_token',pkAdminAccessToken);
    localStorage.setItem('pk_admin_refresh_token',pkAdminRefreshToken);
    const st=document.getElementById('pkAuthStatus');
    if(st) st.innerHTML='✓ ONLINE ADMIN SESSION REFRESHED';
    return true;
  }catch(err){
    pkAdminAccessToken=''; pkAdminRefreshToken='';
    localStorage.removeItem('pk_admin_access_token');
    localStorage.removeItem('pk_admin_refresh_token');
    return false;
  }
}
async function pkAdminOnlineRequest(path, options={}, retry=true){
  if(!pkAdminAccessToken){
    const refreshed=await pkRefreshAdminSession();
    if(!refreshed) throw new Error('Online Admin session expired. Please request a new sign-in link.');
  }
  const headers=Object.assign({
    'apikey':PK_ONLINE_KEY,'Authorization':'Bearer '+pkAdminAccessToken,'Content-Type':'application/json'
  },options.headers||{});
  const res=await fetch(PK_ONLINE_URL+path,Object.assign({},options,{headers}));
  if(res.status===401 && retry){
    const refreshed=await pkRefreshAdminSession();
    if(refreshed) return await pkAdminOnlineRequest(path,options,false);
  }
  const text=await res.text(); let data=null;
  try{data=text?JSON.parse(text):null}catch(e){data=text}
  if(res.status===401){
    pkAdminAccessToken=''; pkAdminRefreshToken='';
    localStorage.removeItem('pk_admin_access_token');
    localStorage.removeItem('pk_admin_refresh_token');
  }
  if(!res.ok) throw new Error((data&&data.message)||text||('HTTP '+res.status));
  return data;
}
/* Replace Step 16B online-admin reads/updates with authenticated requests. */
pkFetchOnlineDeliveries=async function(){
  return await pkAdminOnlineRequest('/rest/v1/deliveries?select=*&order=created_at.desc');
};
pkOnlineUpdate=async function(tracking,patch){
  const body={};
  const map={status:'status',paymentStatus:'payment_status',fee:'fee',quoteApproved:'quote_approved',
    quoteNote:'quote_note',quoteDate:'quote_approved_at',paidAmount:'paid_amount',paidMethod:'paid_method',
    paidReference:'paid_reference',paidNote:'paid_note',paidAt:'paid_at',podReceiver:'pod_receiver',
    podNote:'pod_note',podLatitude:'pod_latitude',podLongitude:'pod_longitude'};
  Object.keys(patch).forEach(k=>{if(map[k])body[map[k]]=patch[k]});
  await pkAdminOnlineRequest('/rest/v1/deliveries?tracking_number=eq.'+encodeURIComponent(tracking),{
    method:'PATCH',headers:{'Prefer':'return=minimal'},body:JSON.stringify(body)
  });
};

/* PK27 — authenticated online customer bookings / pending quotation panel */
function pk27Esc(v){
  return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function pk27Money(v){
  const n=Number(v); return Number.isFinite(n)?'₱'+n.toFixed(2):'PENDING ADMIN QUOTATION';
}
async function pk27LoadCustomerBookings(){
  const list=document.getElementById('pk27list'), msg=document.getElementById('pk27msg');
  if(!list)return;
  if(!pkAdminAccessToken){
    list.innerHTML='<div class="pk27notice">Please sign in to Online Admin first.</div>';
    return;
  }
  try{
    if(msg) msg.textContent='Loading online customer bookings…';
    const rows=await pkFetchOnlineDeliveries();
    sessionStorage.setItem('pk27_rows',JSON.stringify(rows));
    const customer=rows.filter(r=>String(r.service||'').toUpperCase()!=='BOOK RIDER');
    if(!customer.length){
      list.innerHTML='<div class="pk27notice">No online customer delivery bookings found.</div>';
    }else{
      list.innerHTML=customer.map(r=>{
        const pending=(r.fee===null || r.fee==='' || !Number.isFinite(Number(r.fee)));
        return '<div class="pk27card'+(pending?' pk27pending':'')+'">'+
          '<div class="pk27track">'+pk27Esc(r.tracking_number)+'</div>'+
          '<div><b>Route:</b> '+pk27Esc(r.route)+' · '+pk27Esc(r.service)+'</div>'+
          '<div><b>Recipient:</b> '+pk27Esc(r.recipient_name)+'</div>'+
          '<div><b>Parcel:</b> '+pk27Esc(r.parcel_description)+'</div>'+
          '<div><b>Status:</b> '+pk27Esc(r.status)+'</div>'+
          '<div><b>Delivery Fee:</b> '+(pending?'<span class="pk27warn">PENDING ADMIN QUOTATION</span>':pk27Money(r.fee))+'</div>'+
          (r.quote_required?'<div><b>Customer confirmation:</b> '+pk27Esc(r.customer_quote_decision||'PENDING')+'</div><div><b>Details:</b> '+pk27Esc(r.instructions||'')+'</div>':'')+
          ((pending||(r.quote_required&&r.status==='BOOKED'&&r.payment_status==='UNPAID'))?'<button type="button" onclick="pk27OpenQuote(\''+pk27Esc(r.tracking_number)+'\')">ISSUE / REVISE QUOTATION</button>':'')+
        '</div>';
      }).join('');
    }
    if(msg) msg.textContent='✓ '+customer.length+' ONLINE CUSTOMER BOOKING(S) LOADED';
  }catch(err){
    if(msg) msg.textContent='⚠ '+String(err.message||err);
  }
}
function pk27OpenQuote(tracking){
  const rows=JSON.parse(sessionStorage.getItem('pk27_rows')||'[]');
  let r=rows.find(x=>x.tracking_number===tracking);
  if(!r){
    r={tracking_number:tracking};
  }
  document.getElementById('pk27tracking').value=tracking;
  document.getElementById('pk27quoteTitle').textContent='Quotation for '+tracking;
  document.getElementById('pk27amount').value=r.fee==null?'':r.fee;
  document.getElementById('pk27note').value=r.quote_note||'';
  document.getElementById('pk27quote').style.display='block';
  document.getElementById('pk27amount').focus();
}
async function pk27RefreshAndCache(){
  if(!pkAdminAccessToken)return;
  try{
    const rows=await pkFetchOnlineDeliveries();
    sessionStorage.setItem('pk27_rows',JSON.stringify(rows));
  }catch(e){}
}
async function pk27ApproveQuote(){
  const tracking=document.getElementById('pk27tracking').value;
  const amount=Number(document.getElementById('pk27amount').value);
  const note=document.getElementById('pk27note').value.trim();
  if(!tracking)return alert('Tracking number is missing.');
  if(!Number.isFinite(amount)||amount<30)return alert('Minimum delivery fee is ₱30.');
  if(!confirm('Approve delivery quotation of ₱'+amount.toFixed(2)+' for '+tracking+'?'))return;
  try{
    await pkOnlineUpdate(tracking,{fee:amount,quoteApproved:true,quoteNote:note,quoteDate:new Date().toISOString()});
    document.getElementById('pk27quote').style.display='none';
    await pk27RefreshAndCache();
    await pk27LoadCustomerBookings();
    alert('ONLINE QUOTATION APPROVED. Customer tracking will now show ₱'+amount.toFixed(2)+'.');
  }catch(err){
    alert('QUOTATION NOT SAVED ONLINE: '+String(err.message||err));
  }
}
function pk27Install(){
  if(document.getElementById('pk27'))return;
  const rider=document.getElementById('pk18');
  const admin=document.getElementById('admin');
  const host=rider&&rider.parentNode ? rider.parentNode : admin;
  if(!host)return;
  const box=document.createElement('section');
  box.id='pk27';
  box.innerHTML='<h3>📦 ONLINE CUSTOMER BOOKINGS / PENDING QUOTATIONS</h3>'+
    '<p>Authenticated Admin view for synchronized customer delivery bookings.</p>'+
    '<button type="button" onclick="pk27RefreshAndCache().then(pk27LoadCustomerBookings)">REFRESH ONLINE CUSTOMER BOOKINGS</button>'+
    '<div id="pk27msg"></div><div id="pk27list"><div class="pk27notice">Open this panel after Online Admin sign-in.</div></div>'+
    '<div id="pk27quote" style="display:none">'+
      '<h4 id="pk27quoteTitle">Approve Quotation</h4>'+
      '<input id="pk27tracking" type="hidden">'+
      '<label>APPROVED DELIVERY FEE (₱)</label><input id="pk27amount" type="number" min="30" step="0.01" inputmode="decimal">'+
      '<label>QUOTATION NOTE (OPTIONAL)</label><textarea id="pk27note" rows="3"></textarea>'+
      '<button type="button" onclick="pk27ApproveQuote()">APPROVE & SAVE ONLINE</button>'+
      '<button type="button" onclick="document.getElementById(\'pk27quote\').style.display=\'none\'">CANCEL</button>'+
    '</div>';
  if(rider) host.insertBefore(box,rider); else host.appendChild(box);
  pk27RefreshAndCache().then(pk27LoadCustomerBookings);
}
window.addEventListener('load',()=>setTimeout(pk27Install,3900));


/* PK28 — persistent Online Admin session */
async function pk28RefreshAdminSession(){
  const refresh=localStorage.getItem('pk_admin_refresh_token')||'';
  if(!refresh) return false;
  try{
    const res=await fetch(PK_SB+'/auth/v1/token?grant_type=refresh_token',{
      method:'POST',
      headers:{'apikey':PK_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({refresh_token:refresh})
    });
    const data=await res.json();
    if(!res.ok || !data.access_token) return false;
    pkAdminAccessToken=data.access_token;
    localStorage.setItem('pk_admin_access_token',data.access_token);
    if(data.refresh_token)localStorage.setItem('pk_admin_refresh_token',data.refresh_token);
    return true;
  }catch(e){ return false; }
}
async function pk28EnsureAdminSession(){
  if(pkAdminAccessToken) return true;
  pkAdminAccessToken=localStorage.getItem('pk_admin_access_token')||'';
  if(pkAdminAccessToken) return true;
  return await pk28RefreshAdminSession();
}
function pk28AdminSignOut(){
  if(!confirm('Sign out Online Admin on this device?')) return;
  pkAdminAccessToken='';
  localStorage.removeItem('pk_admin_access_token');
  localStorage.removeItem('pk_admin_refresh_token');
  alert('Online Admin signed out on this device.');
  location.reload();
}

function pkInstallRealAdminAuth(){
  const old=document.getElementById('pkOnlineAdminStatus');
  if(!old)return;
  const box=old.parentElement;
  box.innerHTML='<b>PADARA KET ONLINE ADMIN</b>'+
    '<p style="margin:7px 0">Secure online access. Your Admin PIN opens the Admin area; email verification protects synchronized customer records.</p>'+
    '<label>Admin Email</label><input id="pkAdminEmail" type="email" value="'+PK_ADMIN_EMAIL+'" readonly>'+
    '<button type="button" onclick="pkSendAdminMagicLink()" style="margin-top:7px">SEND SIGN-IN LINK</button>'+
    '<button type="button" onclick="pkSyncAdminFromOnline()" style="margin-top:7px">SYNC ONLINE BOOKINGS</button>'+
    '<p class="note" style="margin:7px 0 0">Open the newest Supabase email and tap Sign in. You will return to PADARA KET automatically. If your saved session expires, request a new sign-in link.</p>'+
    '<div id="pkAuthStatus" style="margin-top:8px;font-weight:700">'+(pkAdminAccessToken?'✓ SAVED ONLINE ADMIN SESSION':'NOT YET SIGNED IN ONLINE')+'</div>'+
    '<div id="pkOnlineAdminStatus" style="margin-top:5px"></div>';
  const syncResult=sessionStorage.getItem('pk25_sync_result');
  if(syncResult){
    const syncEl=document.getElementById('pkOnlineAdminStatus');
    if(syncEl) syncEl.innerHTML=syncResult;
    sessionStorage.removeItem('pk25_sync_result');
  }
}
window.addEventListener('DOMContentLoaded',()=>setTimeout(pkInstallRealAdminAuth,600));
