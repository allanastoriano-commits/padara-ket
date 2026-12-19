
function pk17Go(which){
 if(typeof tab==='function'){tab(which)}
 const el=document.getElementById(which); if(el) el.scrollIntoView({behavior:'smooth',block:'start'})
}
function pk17BookRider(){
 let p=document.getElementById('pk23gBookRider');
 if(!p){
   p=document.createElement('section');
   p.id='pk23gBookRider';
   p.style.cssText='margin:18px auto 130px;max-width:760px;padding:22px;background:#fff;border:3px solid #f58220;border-radius:22px;box-shadow:0 8px 24px rgba(0,0,0,.14);position:relative;z-index:20';
   p.innerHTML=`<h2 style="margin:0 0 8px;font-size:30px">🏍 BOOK A RIDER</h2>
   <p style="margin:0 0 18px;color:#555">Pick up and deliver within Gamay.</p>
   <label style="font-weight:800">Pickup Location</label><input id="pk23gPickup" placeholder="PICKUP LOCATION" style="width:100%;padding:14px;margin:6px 0 12px;font-size:18px">
   <label style="font-weight:800">Drop-off Location</label><input id="pk23gDrop" placeholder="DROP-OFF LOCATION" style="width:100%;padding:14px;margin:6px 0 12px;font-size:18px">
   <label style="font-weight:800">Recipient Name</label><input id="pk23gRecipient" placeholder="RECIPIENT NAME" style="width:100%;padding:14px;margin:6px 0 12px;font-size:18px">
   <label style="font-weight:800">Mobile Number</label><input id="pk23gMobile" placeholder="MOBILE NUMBER" inputmode="tel" style="width:100%;padding:14px;margin:6px 0 12px;font-size:18px">
   <label style="font-weight:800">Service / Item</label><select id="pk23gParcel" style="width:100%;padding:14px;margin:6px 0 12px;font-size:18px"><option>SMALL PARCEL</option><option>FOOD / GROCERY</option><option>DOCUMENT</option><option>ERRAND / PURCHASE</option><option>OTHER</option></select>
   <label style="font-weight:800">Rider Instructions (optional)</label><textarea id="pk23gNotes" placeholder="RIDER INSTRUCTIONS" style="width:100%;min-height:90px;padding:14px;margin:6px 0 12px;font-size:18px"></textarea>
   <p><b>Fare:</b> calculated/approved using PADARA KET rates before confirmation.</p>
   <button onclick="pk23gSubmit()" style="width:100%;padding:16px;background:#f58220;color:#fff;border:0;border-radius:12px;font-size:18px;font-weight:900">CONTINUE RIDER REQUEST</button>
   <button onclick="document.getElementById('pk23gBookRider').remove();window.scrollTo(0,0)" style="width:100%;padding:12px;margin-top:8px;background:#555;color:#fff;border:0;border-radius:12px;font-weight:800">CLOSE</button>`;
   const shell=document.getElementById('pk17Shell');
   const nav=shell && shell.querySelector('.pk17-bottom');
   if(nav) nav.before(p);
   else (shell||document.querySelector('main')||document.body).appendChild(p);
 }
 if(typeof window.pkInstallRiderRouteControls==='function') window.pkInstallRiderRouteControls();
 p.scrollIntoView({block:'start'});
}
async function pk23gSubmit(){
 const g=id=>document.getElementById(id);
 const p=g('pk23gPickup').value.trim(),d=g('pk23gDrop').value.trim(),n=g('pk23gRecipient').value.trim(),m=g('pk23gMobile').value.trim();
 if(!p||!d||!n||!m){alert('Please complete PICKUP LOCATION, DROP-OFF LOCATION, RECIPIENT NAME and MOBILE NUMBER.');return}
 const sb=window.S18||window.supabaseClient||window._supabase;
 if(!sb||!sb.rpc){alert('Online connection is not ready. Please check internet connection.');return}
 const {data,error}=await sb.rpc('book_rider_request',{p_pickup:p,p_dropoff:d,p_recipient_name:n,p_recipient_contact:m,p_parcel_description:g('pk23gParcel').value,p_instructions:g('pk23gNotes').value.trim()||null});
 if(error){alert('Request not sent: '+error.message);return}
 alert('RIDER REQUEST SENT ONLINE\\n\\nTracking Number: '+data+'\\n\\nPlease keep this tracking number. Admin can now assign an authorized rider.');
}
function pk17Menu(){
 const p=document.getElementById('pk17MenuPanel'); if(p)p.style.display=p.style.display==='block'?'none':'block'
}
function pk17Latest(){
 let list=[];
 try{if(typeof orders!=='undefined'&&Array.isArray(orders))list=orders}catch(e){}
 if(!list.length){try{list=JSON.parse(localStorage.getItem('padara_orders')||'[]')}catch(e){}}
 return list.filter(o=>o.status!=='CANCELLED').sort((a,b)=>String(b.createdAt||b.created_at||'').localeCompare(String(a.createdAt||a.created_at||'')))[0]||null
}
function pk17RenderActive(){
 const box=document.getElementById('pk17Active'); if(!box)return;
 const o=pk17Latest();
 if(!o){box.innerHTML='<div class="pk17-active"><b>No Active Delivery</b><br><small>Your current booking will appear here after a delivery request is recorded.</small></div>';return}
 const tr=o.tracking||o.tracking_number||'PADARA KET DELIVERY';
 const route=o.route||''; const st=(o.status||'BOOKED').toUpperCase();
 const stages=['BOOKED','PICKED UP','IN TRANSIT','OUT FOR DELIVERY','DELIVERED'];
 let ix=stages.indexOf(st); if(ix<0)ix=st==='ARRIVED'?2:0;
 const labels=['Confirmed','Picked Up','On the way','Out for Delivery','Delivered'];
 const rider=(typeof pkAssign!=='undefined'&&pkAssign[tr])?pkAssign[tr].riderName:'';
 box.innerHTML=`<div class="pk17-active"><div class="pk17-orderline"><span class="pk17-parcel">📦</span><div class="pk17-grow"><b>${tr}</b><br><small>${route}${rider?' • RIDER: '+rider:''}</small></div><span class="pk17-status">${st}</span></div><div class="pk17-progress">${labels.map((x,i)=>`<div class="pk17-step ${i<=ix?'on':''}"><div class="pk17-dot"></div>${x}</div>`).join('')}</div></div>`
}
function pk17Install(){
 if(document.getElementById('pk17Shell'))return;
 const oldHeader=document.querySelector('body>header'); if(oldHeader)oldHeader.style.display='none';
 const oldTabs=document.querySelector('.tabs'); if(oldTabs)oldTabs.style.display='none';
 const anchor=document.querySelector('.w')||document.body.firstChild;
 const shell=document.createElement('section'); shell.id='pk17Shell';shell.className='pk17-shell';
 let logo=''; const img=oldHeader&&oldHeader.querySelector('img'); if(img)logo=img.src;
 shell.innerHTML=`<div class="pk17-top"><button class="pk17-menu" onclick="pk17Menu()">☰</button><div class="pk17-brand"><strong>PADARA <span>KET</span></strong><small>DELIVERY SERVICES</small><div class="pk17-tag">Padara Mo, Garantisado Ka!</div></div><button class="pk17-bell">♧</button>${logo?`<img class="pk17-logo" src="${logo}">`:''}</div>
 <div class="pk17-approvedHero">
  <img src="./assets/padara-card.webp" alt="PADARA KET — Send it now, without the hassle.">
  <button class="pk17-heroHotspot" onclick="pk17Go('order')" aria-label="Request Delivery Now"></button>
</div>
 <div class="pk17-section"><div class="pk17-titleRow"><h3>Quick Actions</h3><span class="pk17-link" onclick="pk17Go('order')">See all services →</span></div>
 <div class="pk17-quick"><button class="pk17-action" onclick="pk17BookRider()"><b>🏍</b>Book Rider<small>Pick up & deliver within Gamay</small></button><button class="pk17-action" onclick="pk17Go('order')"><b>📦</b>Send Parcel<small>Documents, packages & more</small></button><button class="pk17-action" onclick="pk17Go('track')"><b>⌖</b>Track Order<small>Check delivery status</small></button><button class="pk17-action" onclick="pk17Go('order');document.getElementById('payment').focus()"><b>₱</b>Pay Now<small>Payment & receipt</small></button></div>
 <div class="pk17-titleRow"><h3>Active Delivery</h3><span class="pk17-link" onclick="pk17Go('track')">View all →</span></div><div id="pk17Active"></div>
 <div class="pk17-titleRow"><h3>Why Choose PADARA KET?</h3></div><div class="pk17-why"><div><b>◆</b>Reliable Service<br><small>Your items are in safe hands</small></div><div><b>♟</b>Local Riders<br><small>We serve our community</small></div><div><b>◷</b>On-Time Delivery<br><small>Fast and efficient</small></div><div><b>♥</b>Customer First<br><small>Your satisfaction matters</small></div><div class="pk17-houses"></div></div></div></section>
 <div id="pk17MenuPanel" class="pk17-menuPanel"><b>PADARA KET MENU</b><button onclick="pk17Go('order');pk17Menu()">Delivery Services</button><button onclick="pk17Go('track');pk17Menu()">Track Delivery</button><button onclick="pk17Go('admin');pk17Menu()">Admin / Rider Management</button><button onclick="pk17Menu()">Help / Contact</button></div>
 <nav class="pk17-bottom"><button onclick="window.scrollTo({top:0,behavior:'smooth'})"><b>⌂</b>Home</button><button onclick="pk17Go('order')"><b>＋</b>Request</button><button onclick="pk17Go('track')"><b>⌖</b>Track</button><button onclick="pk17Go('admin')"><b>●</b>Profile / Admin</button></nav>`;
 anchor.parentNode.insertBefore(shell,anchor);
 pk17RenderActive();
}

