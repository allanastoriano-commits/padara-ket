
/* STEP 16A — PADARA KET ONLINE CUSTOMER CONNECTION
   Keeps Step 15 as the backup. New bookings and customer tracking use Supabase. */
const PK_ONLINE_URL='https://dtgitcfrpfdqexdfczpr.supabase.co';
const PK_ONLINE_KEY='sb_publishable_O5yMHBInDA6CJ-yO6wdZzg_iCOMHwsx';

async function pkOnlineRequest(path, options={}){
  const headers=Object.assign({
    'apikey':PK_ONLINE_KEY,
    'Authorization':'Bearer '+PK_ONLINE_KEY,
    'Content-Type':'application/json'
  }, options.headers||{});
  const res=await fetch(PK_ONLINE_URL+path,Object.assign({},options,{headers}));
  const text=await res.text();
  let data=null; try{data=text?JSON.parse(text):null}catch(e){data=text}
  if(!res.ok) throw new Error((data&&data.message)||text||('HTTP '+res.status));
  return data;
}
function pkOnlineTracking(){
  const d=new Date(), day=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
  const tail=String(Date.now()).slice(-6)+String(Math.floor(Math.random()*90+10));
  return 'PK-'+day+'-'+tail;
}
async function loadOnlineRates(){
  try{
    const data=await pkOnlineRequest('/rest/v1/app_rates?id=eq.1&select=*');
    if(data&&data[0]){
      const r=data[0];
      rates={local:+r.local_base,transport:+r.intertown_transport,pickup:+r.door_pickup,delivery:+r.door_delivery,medium:+r.medium_surcharge,van:+r.van_share_percent};
      localStorage.setItem('pk_rates',JSON.stringify(rates)); calc();
    }
  }catch(err){console.warn('Online rates unavailable; using saved local rates.',err)}
}

async function trackIt(){
 let q=trackNo.value.trim().toUpperCase();
 if(!q){result.innerHTML='<p>Please enter a tracking number.</p>';return}
 result.innerHTML='<p>Checking PADARA KET online tracking...</p>';
 try{
   const data=await pkOnlineRequest('/rest/v1/rpc/track_delivery',{
     method:'POST',body:JSON.stringify({p_tracking_number:q})
   });
   const o=data&&data[0];
   if(!o){result.innerHTML='<p>No matching online parcel found.</p>';return}
   let flow=['BOOKED','PICKED UP','IN TRANSIT','ARRIVED','OUT FOR DELIVERY','DELIVERED'];
   let idx=flow.indexOf(o.status);
   let timeline=o.status=='CANCELLED'
     ?'<p style="color:#b00020"><b>This delivery has been CANCELLED.</b></p>'
     :'<div class="timeline">'+flow.map((s,i)=>'<span class="step '+(i<=idx?'done':'')+'">'+s+'</span>').join('')+'</div>';
   result.innerHTML='<div class="trackcard"><div class="track">'+o.tracking_number+'</div>'+
    '<p><b>Current Status:</b> '+o.status+'</p><p><b>Route:</b> '+o.route+' • '+o.service+'</p>'+
    '<p><b>Recipient:</b> '+o.recipient_name+'</p><p><b>Parcel:</b> '+o.parcel_description+'</p>'+
    '<p><b>Delivery Fee:</b> '+(o.fee==null?'PENDING ADMIN QUOTATION':'₱'+Number(o.fee).toFixed(2))+'</p>'+timeline+
    '<p class="note">✓ This status was read from the PADARA KET online database.</p></div>';
   await pkPhase1QuoteControls(result,q);
 }catch(err){
   console.error(err); result.innerHTML='<p>Unable to reach online tracking. Please check your internet connection and try again.</p>';
 }
}

async function pkPhase1QuoteControls(host, tracking){
 const panel=document.createElement('section');
 panel.style.cssText='padding:12px;margin:12px 0;border:1px solid #f58220;border-radius:10px';
 host.appendChild(panel);
 try{
  const rows=await pkOnlineRequest('/rest/v1/rpc/pk_quote_status',{method:'POST',body:JSON.stringify({p_tracking:tracking})});
  const q=Array.isArray(rows)?rows[0]:rows;
  if(!q||!q.required){panel.remove();return;}
  const title=document.createElement('p');panel.appendChild(title);
  title.textContent=q.fee==null?'Awaiting Admin quotation — minimum ₱30':'Quoted delivery fee: ₱'+Number(q.fee).toFixed(2)+' — '+q.decision;
  if(q.fee==null||q.decision!=='PENDING')return;
  const input=document.createElement('input');input.type='tel';input.placeholder='Registered sender mobile number';input.autocomplete='tel';panel.appendChild(input);
  for(const decision of ['ACCEPTED','DECLINED']){
   const b=document.createElement('button');b.type='button';b.textContent=decision==='ACCEPTED'?'ACCEPT QUOTATION':'DECLINE QUOTATION';panel.appendChild(b);
   b.onclick=async()=>{
    const mobile=input.value.replace(/\s/g,'');
    if(!/^09\d{9}$/.test(mobile)){alert('Enter the registered sender mobile number.');return;}
    if(!confirm(b.textContent+' of ₱'+Number(q.fee).toFixed(2)+'?'))return;
    panel.querySelectorAll('button').forEach(x=>x.disabled=true);
    try{await pkOnlineRequest('/rest/v1/rpc/pk_quote_decide',{method:'POST',body:JSON.stringify({p_tracking:tracking,p_mobile:mobile,p_fee:q.fee,p_version:q.version,p_decision:decision})});await trackIt();}
    catch(e){alert('Confirmation not saved. Check the mobile number or refresh the quotation.');panel.querySelectorAll('button').forEach(x=>x.disabled=false);}
   };
  }
 }catch(e){panel.textContent='Quotation confirmation unavailable. Please refresh tracking.';}
}

window.addEventListener('DOMContentLoaded',function(){
  loadOnlineRates();
  const h=document.querySelector('header .tag');
  if(h)h.insertAdjacentHTML('afterend','<div style="font-size:12px;font-weight:700;margin-top:5px">STEP 16A • ONLINE CUSTOMER CONNECTION</div>');
});
