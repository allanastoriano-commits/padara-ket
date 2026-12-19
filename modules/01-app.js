
const PK_DEFAULT_ADMIN_PIN='2026';
function getAdminPin(){return localStorage.getItem('pk_admin_pin')||PK_DEFAULT_ADMIN_PIN}
function applyAdminAccess(){const ok=sessionStorage.getItem('pk_admin_session')==='1';const g=document.getElementById('adminGate'),p=document.getElementById('adminProtected');if(g)g.style.display=ok?'none':'block';if(p)p.style.display=ok?'block':'none'}
function adminLogin(){const i=document.getElementById('adminPinInput');if(i.value===getAdminPin()){sessionStorage.setItem('pk_admin_session','1');i.value='';applyAdminAccess();load();render()}else{alert('Incorrect Admin PIN.');i.value='';i.focus()}}
function adminLogout(){sessionStorage.removeItem('pk_admin_session');applyAdminAccess();alert('Admin has been logged out.')}
function changeAdminPin(){const current=prompt('Enter current Admin PIN:');if(current===null)return;if(current!==getAdminPin()){alert('Current PIN is incorrect.');return}const next=prompt('Enter a new Admin PIN (4 to 8 digits):');if(next===null)return;if(!/^\d{4,8}$/.test(next)){alert('PIN must contain 4 to 8 numbers.');return}const again=prompt('Confirm the new Admin PIN:');if(again!==next){alert('PIN confirmation did not match.');return}localStorage.setItem('pk_admin_pin',next);alert('Admin PIN changed successfully.')}
window.addEventListener('DOMContentLoaded',applyAdminAccess);

let rates=JSON.parse(localStorage.getItem('pk_rates'))||{local:40,transport:60,pickup:30,delivery:40,medium:20,van:30};
let orders=JSON.parse(localStorage.getItem('pk_orders'))||[];

function tab(x){['order','track','admin'].forEach(y=>document.getElementById(y).classList.toggle('hide',y!=x));if(x=='admin'){load();applyAdminAccess();if(sessionStorage.getItem('pk_admin_session')==='1')render()}}

function routeChanged(){
 let r=route.value, inter=r!='local';
 intertownBox.classList.toggle('hide',!inter);
 if(!inter){
   pickupLabel.innerText='Pick-up Address in Gamay';
   dropLabel.innerText='Delivery Address in Gamay';
   pickupWrap.classList.remove('hide'); dropWrap.classList.remove('hide');
 } else serviceChanged();
 calc();
}
function serviceChanged(){
 let r=route.value,s=service.value;
 let origin=r=='gc'?'Gamay':'Catarman', dest=r=='gc'?'Catarman':'Gamay';
 pickupWrap.classList.toggle('hide',s=='oo'||s=='od');
 dropWrap.classList.toggle('hide',s=='oo'||s=='do');
 pickupLabel.innerText='Door Pick-up Address in '+origin;
 dropLabel.innerText='Door Delivery Address in '+dest;
 let labels={
  oo:'Sender drops at the origin booking office; recipient picks up at the destination booking office.',
  do:'PADARA KET picks up from the sender; recipient picks up at the destination booking office.',
  od:'Sender drops at the origin booking office; PADARA KET delivers to the recipient address.',
  dd:'PADARA KET handles both door pick-up and final door delivery.'
 };
 serviceHelp.innerText=labels[s]; calc();
}
function getFee(){
 let z=size.value,n;
 if(route.value=='local') n=rates.local;
 else {
   let s=service.value;
   n=rates.transport+(s=='do'||s=='dd'?rates.pickup:0)+(s=='od'||s=='dd'?rates.delivery:0);
 }
 if(z=='medium')n+=rates.medium;
 return z=='custom'?null:n;
}
function calc(){let n=getFee();fee.innerText=n==null?'Delivery Fee: FOR ADMIN QUOTATION':'Estimated Delivery Fee: ₱'+n}
function requiredOK(){
 let fields=[sender,sc,recipient,rc,parcel];
 if(route.value=='local') fields.push(pickup,dropoff);
 else {if(service.value=='do'||service.value=='dd')fields.push(pickup);if(service.value=='od'||service.value=='dd')fields.push(dropoff)}
 return fields.every(x=>x.value.trim());
}
function clearOrderForm(){
 [sender,sc,recipient,rc,pickup,dropoff,parcel,instructions].forEach(x=>x.value='');
 size.value='small'; payment.selectedIndex=0; calc();
}
function validPHMobile(v){let p=String(v||'').replace(/[^0-9+]/g,'');return /^(09\d{9}|\+639\d{9})$/.test(p)}
function trackBookedParcel(tr){
 tab('track');
 var input=document.getElementById('trackNo');
 if(input){
   input.value=tr;
   trackIt();
   setTimeout(function(){input.scrollIntoView({behavior:'smooth',block:'start'});},50);
 }
}
function showBookingReceipt(o){
 success.innerHTML='<div class="c" style="border:2px solid #f58220;background:#fff8f1"><h2 style="color:#f58220;margin-top:0">Booking Confirmation</h2><p>PADARA KET — Padara Mo, Garantisado Ka!</p><div class="track">'+o.tracking+'</div><p><b>Route / Service:</b> '+o.route+' • '+o.service+'</p><p><b>Sender:</b> '+o.sender+' • '+o.senderContact+'</p><p><b>Recipient:</b> '+o.recipient+' • '+o.recipientContact+'</p><p><b>Parcel:</b> '+o.parcel+' • '+o.size+'</p><p><b>Delivery Fee:</b> '+(o.fee==null?'For Admin quotation':'₱'+Number(o.fee).toFixed(2))+'</p><p><b>Payment:</b> '+o.payment+'</p><p><b>Status:</b> '+o.status+'</p><p class="note">Please screenshot or save this tracking number. Use TRACK to check your parcel status.</p><button type="button" id="instantTrackBtn">TRACK THIS PARCEL</button><button type="button" onclick="window.print()">PRINT / SAVE RECEIPT</button></div>';
 var instantBtn=document.getElementById('instantTrackBtn');
 if(instantBtn){instantBtn.onclick=function(){trackBookedParcel(o.tracking);};}
 success.scrollIntoView({behavior:'smooth',block:'start'});
}

function trackIt(){
 let q=trackNo.value.trim().toUpperCase(),o=orders.find(x=>x.tracking==q);
 if(!o){result.innerHTML='<p>No matching parcel found on this device.</p>';return}
 let flow=['BOOKED','PICKED UP','IN TRANSIT','ARRIVED','OUT FOR DELIVERY','DELIVERED'];
 let idx=flow.indexOf(o.status);
 let timeline=o.status=='CANCELLED'
   ?'<p style="color:#b00020"><b>This delivery has been CANCELLED.</b></p>'
   :'<div class="timeline">'+flow.map((s,i)=>'<span class="step '+(i<=idx?'done':'')+'">'+s+'</span>').join('')+'</div>';
 result.innerHTML='<div class="trackcard"><div class="track">'+o.tracking+'</div>'+
 '<p><b>Current Status:</b> '+o.status+'</p><p><b>Route:</b> '+(o.route||o.direction||'—')+' • '+o.service+'</p>'+
 '<p><b>Recipient:</b> '+o.recipient+'</p><p><b>Parcel:</b> '+(o.parcel||'—')+'</p>'+
 '<p><b>Delivery Fee:</b> '+(o.fee==null?'For quotation':'₱'+o.fee)+'</p>'+timeline+
 '<p class="note">Status is updated by PADARA KET Admin.</p></div>';
}
function load(){a.value=rates.local;b.value=rates.transport;c.value=rates.pickup;d.value=rates.delivery;e.value=rates.medium;f.value=rates.van}
function saveRates(){rates={local:+a.value,transport:+b.value,pickup:+c.value,delivery:+d.value,medium:+e.value,van:+f.value};localStorage.setItem('pk_rates',JSON.stringify(rates));calc();alert('Rates updated.')}
const sts=['BOOKED','PICKED UP','IN TRANSIT','ARRIVED','OUT FOR DELIVERY','DELIVERED','CANCELLED'];
function money(v){return '₱'+Number(v||0).toFixed(2)}
function jumpToText(txt){
 const all=[...document.querySelectorAll('h2,h3,label')];
 const el=all.find(x=>x.textContent.trim().includes(txt));
 if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
}
function renderAdminHome(){
 const el=document.getElementById('homeCards'); if(!el)return;
 const today=localDateKey(new Date());
 const todays=orders.filter(o=>localDateKey(o.date)==today && o.status!='CANCELLED');
 const active=todays.filter(o=>o.status!='DELIVERED').length;
 const delivered=todays.filter(o=>o.status=='DELIVERED').length;
 const paid=todays.filter(o=>(o.paymentStatus||'UNPAID')=='PAID');
 const unpaid=todays.filter(o=>(o.paymentStatus||'UNPAID')!='PAID');
 const collected=paid.reduce((s,o)=>s+Number(o.fee||0),0);
 const receivable=unpaid.reduce((s,o)=>s+Number(o.fee||0),0);
 const vanShare=paid.filter(o=>(o.route||'').includes('Catarman')).reduce((s,o)=>s+(Number(rates.transport)*(Number(rates.van)/100)),0);
 const cards=[['TODAY’S BOOKINGS',todays.length],['ACTIVE PARCELS',active],['DELIVERED TODAY',delivered],['COLLECTED',money(collected)],['RECEIVABLE',money(receivable)],['VAN SHARE DUE',money(vanShare)]];
 el.innerHTML=cards.map(c=>'<div style="background:white;border:1px solid #eee;border-radius:10px;padding:14px;text-align:center"><div style="font-size:12px;font-weight:bold">'+c[0]+'</div><div style="font-size:24px;font-weight:bold;color:#f58220;margin-top:5px">'+c[1]+'</div></div>').join('');
}
function render(){
 let filt=document.getElementById('filterStatus')?filterStatus.value:'ALL';
 // Backward compatibility for Step 4 records.
 orders.forEach(o=>{if(!o.paymentStatus)o.paymentStatus='UNPAID'});
 let active=orders.filter(o=>o.status!='DELIVERED'&&o.status!='CANCELLED').length;
 let delivered=orders.filter(o=>o.status=='DELIVERED').length;
 let valid=orders.filter(o=>o.status!='CANCELLED'&&o.fee!=null);
 let bookedFees=valid.reduce((s,o)=>s+Number(o.fee),0);
 let collected=valid.filter(o=>o.paymentStatus=='PAID').reduce((s,o)=>s+Number(o.fee),0);
 let receivable=valid.filter(o=>o.paymentStatus!='PAID').reduce((s,o)=>s+Number(o.fee),0);
 let intertownPaid=valid.filter(o=>o.paymentStatus=='PAID' && (o.route||'').includes('Catarman'));
 let vanShare=intertownPaid.reduce((s,o)=>s+(Number(rates.transport)*(Number(rates.van)/100)),0);
 let padaraAfterVan=collected-vanShare;
 if(document.getElementById('summary')) summary.innerHTML='Total: <b>'+orders.length+'</b> &nbsp; | &nbsp; Active: <b>'+active+'</b> &nbsp; | &nbsp; Delivered: <b>'+delivered+'</b> &nbsp; | &nbsp; Booked Fees: <b>₱'+bookedFees.toFixed(2)+'</b>';
 if(document.getElementById('financeSummary')) financeSummary.innerHTML='<h3 style="margin-top:0;color:#f58220">Simple Financial Record</h3>'+ 
 '<p><b>Collected / PAID:</b> ₱'+collected.toFixed(2)+' &nbsp; | &nbsp; <b>Unpaid / Receivable:</b> ₱'+receivable.toFixed(2)+'</p>'+ 
 '<p><b>Estimated Van Share:</b> ₱'+vanShare.toFixed(2)+' <small>('+rates.van+'% of the ₱'+rates.transport+' inter-town transport component for PAID inter-town transactions only)</small></p>'+ 
 '<p><b>PADARA KET after Van Share:</b> ₱'+padaraAfterVan.toFixed(2)+'</p>'+ 
 '<p class="note">This is a simple operating record, not yet a full accounting statement. Cancelled transactions are excluded.</p>';
 let list=orders.map((o,i)=>({o,i})).filter(x=>filt=='ALL'||x.o.status==filt);
 rows.innerHTML=list.length?list.map(x=>{let o=x.o,i=x.i;return '<tr><td><b>'+o.tracking+'</b></td><td>'+(o.route||o.direction||'')+'<br><small>'+o.service+'</small></td><td>'+o.sender+' → '+o.recipient+'</td><td>'+(o.fee==null?'Quote':'₱'+o.fee)+'</td><td><select onchange="setPayment('+i+',this.value)"><option '+(o.paymentStatus=='UNPAID'?'selected':'')+'>UNPAID</option><option '+(o.paymentStatus=='PAID'?'selected':'')+'>PAID</option></select></td><td><select onchange="setStatus('+i+',this.value)">'+sts.map(s=>'<option '+(s==o.status?'selected':'')+'>'+s+'</option>').join('')+'</select></td><td><button style="padding:7px" onclick="showDetail('+i+')">VIEW</button> <button style="padding:7px;margin-top:4px" onclick="openPOD('+i+')">POD</button> <button style="padding:7px;margin-top:4px" onclick="openQuote('+i+')">QUOTE</button> '+(o.paymentStatus=='PAID'?'<button style="padding:7px;margin-top:4px" onclick="showPaymentReceipt('+i+')">PAY RECEIPT</button>':'')+'</td></tr>'}).join(''):'<tr><td colspan="7">No records for this filter.</td></tr>';
 localStorage.setItem('pk_orders',JSON.stringify(orders));
 renderDailyReport();
 renderManifest();
 renderHistory();
 renderAdminHome();
}
function renderHistory(){
 let el=document.getElementById('historyReport'); if(!el)return;
 let q=(historySearch.value||'').trim().toLowerCase();
 let list=orders.map((o,i)=>({o,i})).filter(x=>x.o.status=='DELIVERED');
 if(q) list=list.filter(x=>{let o=x.o; return [o.tracking,o.sender,o.recipient,o.podDate,localDateKey(o.date)].join(' ').toLowerCase().includes(q)});
 el.innerHTML='<p><b>Completed Deliveries Found:</b> '+list.length+'</p>'+(list.length?'<div style="overflow:auto"><table><thead><tr><th>Tracking</th><th>Date</th><th>Sender → Recipient</th><th>Route / Service</th><th>Fee</th><th>Received By</th><th>POD</th></tr></thead><tbody>'+list.map(x=>{let o=x.o;return '<tr><td><b>'+o.tracking+'</b></td><td>'+(o.podDate||localDateKey(o.date))+'</td><td>'+o.sender+' → '+o.recipient+'</td><td>'+(o.route||o.direction||'')+'<br><small>'+o.service+'</small></td><td>'+(o.fee==null?'Quote':'₱'+Number(o.fee).toFixed(2))+'</td><td>'+(o.podReceiver||'<span title="No POD receiver was saved for this older record">Not recorded</span>')+'</td><td>'+(o.podReceiver?'<button style="padding:7px" onclick="showDetail('+x.i+')">VIEW POD</button>':'<button style="padding:7px" onclick="openPOD('+x.i+')">ADD POD</button>')+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="note">No completed deliveries match your search.</p>');
}
function renderManifest(){
 let el=document.getElementById('manifestReport'); if(!el)return;
 if(!manifestDate.value) manifestDate.value=localDateKey(new Date());
 let day=manifestDate.value, route=manifestRoute.value;
 let list=orders.filter(o=>localDateKey(o.date)==day && o.status!='CANCELLED' && (route=='ALL'||(o.route||o.direction||'')==route));
 let active=list.filter(o=>o.status!='DELIVERED');
 el.innerHTML='<p><b>Parcels Listed:</b> '+list.length+' &nbsp; | &nbsp; <b>Still Active:</b> '+active.length+'</p>'+(list.length?'<div style="overflow:auto"><table><thead><tr><th>Tracking</th><th>Sender / Contact</th><th>Recipient / Contact</th><th>Pick-up</th><th>Delivery</th><th>Parcel</th><th>Status</th></tr></thead><tbody>'+list.map(o=>'<tr><td><b>'+o.tracking+'</b></td><td>'+o.sender+'<br><small>'+(o.senderContact||'')+'</small></td><td>'+o.recipient+'<br><small>'+(o.recipientContact||'')+'</small></td><td>'+(o.pickup||'Booking Office')+'</td><td>'+(o.delivery||'Booking Office')+'</td><td>'+(o.parcel||'')+'<br><small>'+(o.size||'')+'</small></td><td>'+o.status+'</td></tr>').join('')+'</tbody></table></div>':'<p class="note">No parcels recorded for this date and route.</p>');
}
function printManifest(){
 renderManifest();
 let w=window.open('','_blank');
 w.document.write('<html><head><title>PADARA KET Delivery Manifest</title><style>body{font-family:Arial;padding:22px}h2{color:#f58220}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #888;padding:6px;text-align:left;vertical-align:top}small{color:#555}</style></head><body><h2>PADARA KET</h2><h3>Delivery / Parcel Manifest</h3><p><b>Date:</b> '+manifestDate.value+' &nbsp; | &nbsp; <b>Route:</b> '+manifestRoute.options[manifestRoute.selectedIndex].text+'</p>'+manifestReport.innerHTML+'<p style="margin-top:30px"><b>Prepared by:</b> ____________________ &nbsp;&nbsp; <b>Checked by:</b> ____________________</p></body></html>');
 w.document.close();w.focus();w.print();
}
function localDateKey(d){let x=new Date(d);if(isNaN(x))return '';let y=x.getFullYear(),m=String(x.getMonth()+1).padStart(2,'0'),day=String(x.getDate()).padStart(2,'0');return y+'-'+m+'-'+day}
function renderDailyReport(){
 let el=document.getElementById('dailyReport'); if(!el)return;
 if(!reportDate.value) reportDate.value=localDateKey(new Date());
 let day=reportDate.value;
 let list=orders.filter(o=>localDateKey(o.date)==day && o.status!='CANCELLED');
 let paid=list.filter(o=>(o.paymentStatus||'UNPAID')=='PAID');
 let unpaid=list.filter(o=>(o.paymentStatus||'UNPAID')!='PAID');
 let booked=list.reduce((s,o)=>s+Number(o.fee||0),0);
 let collected=paid.reduce((s,o)=>s+Number(o.fee||0),0);
 let receivable=unpaid.reduce((s,o)=>s+Number(o.fee||0),0);
 let vanShare=paid.filter(o=>(o.route||'').includes('Catarman')).reduce((s,o)=>s+(Number(rates.transport)*(Number(rates.van)/100)),0);
 let net=collected-vanShare;
 el.innerHTML='<p><b>Transactions:</b> '+list.length+' &nbsp; | &nbsp; <b>Booked Fees:</b> ₱'+booked.toFixed(2)+'</p><p><b>Collected:</b> ₱'+collected.toFixed(2)+' &nbsp; | &nbsp; <b>Receivable:</b> ₱'+receivable.toFixed(2)+'</p><p><b>Van Share Due:</b> ₱'+vanShare.toFixed(2)+' &nbsp; | &nbsp; <b>PADARA KET after Van Share:</b> ₱'+net.toFixed(2)+'</p>'+(list.length?'<div style="overflow:auto"><table><thead><tr><th>Tracking</th><th>Route / Service</th><th>Fee</th><th>Payment</th><th>Status</th></tr></thead><tbody>'+list.map(o=>'<tr><td>'+o.tracking+'</td><td>'+(o.route||o.direction||'')+'<br><small>'+o.service+'</small></td><td>₱'+Number(o.fee||0).toFixed(2)+'</td><td>'+(o.paymentStatus||'UNPAID')+'</td><td>'+o.status+'</td></tr>').join('')+'</tbody></table></div>':'<p class="note">No transactions recorded for this date.</p>');
}
function printDailyReport(){
 renderDailyReport();
 let w=window.open('','_blank');
 w.document.write(`<html><head><title>PADARA KET Daily Financial Report</title><style>body{font-family:Arial;padding:24px}h2{color:#f58220}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:7px;text-align:left}small{color:#555}</style><style id="pk19css">
.pk19done{margin-top:14px;padding:16px;border:2px solid #19723a;border-radius:14px;background:#f3fff6;color:#17231b}
.pk19done h3{margin:0 0 8px;color:#176a35}.pk19badge{display:inline-block;background:#176a35;color:white;font-weight:900;padding:6px 10px;border-radius:999px;margin-bottom:10px}
.pk19grid{display:grid;grid-template-columns:145px 1fr;gap:7px 10px;font-size:14px}.pk19lab{font-weight:800}
@media(max-width:600px){.pk19grid{grid-template-columns:1fr;gap:2px}.pk19lab{margin-top:7px}}
</style></head><body><h2>PADARA KET</h2><h3>Daily Financial Report</h3><p><b>Date:</b> ${reportDate.value}</p>${dailyReport.innerHTML}<p style="margin-top:35px">Prepared by: ______________________________</p></body></html>`);
 w.document.close(); w.focus(); w.print();
}
function setPayment(i,v){
 if(v=='PAID'){
  if(orders[i].fee==null){alert('Please approve the delivery quotation before confirming payment.');render();return}
  openPaymentConfirmation(i);return;
 }
 if(orders[i].paymentStatus=='PAID' && v=='UNPAID'){
  if(!confirm('Change this PAID transaction back to UNPAID? The saved payment confirmation will be cleared.')){render();return}
  orders[i].paymentStatus='UNPAID';delete orders[i].paidAt;delete orders[i].paidMethod;delete orders[i].paidReference;delete orders[i].paidNote;
  localStorage.setItem('pk_orders',JSON.stringify(orders));render();return;
 }
 orders[i].paymentStatus=v;localStorage.setItem('pk_orders',JSON.stringify(orders));render();
}
function openPaymentConfirmation(i){
 const o=orders[i];document.getElementById('payIndex').value=i;document.getElementById('payTracking').value=o.tracking||'';
 document.getElementById('payAmount').value=Number(o.fee||0).toFixed(2);
 document.getElementById('payMethod').value=(o.paidMethod||o.payment||'CASH').toUpperCase();
 if(![...document.getElementById('payMethod').options].some(x=>x.value==document.getElementById('payMethod').value))document.getElementById('payMethod').value='OTHER';
 document.getElementById('payReference').value=o.paidReference||'';document.getElementById('payNote').value=o.paidNote||'';
 const p=document.getElementById('paymentPanel');p.style.display='block';setTimeout(function(){p.scrollIntoView({behavior:'smooth',block:'center'});},50);
}
function cancelPaymentConfirmation(){document.getElementById('paymentPanel').style.display='none';render()}
function savePaymentConfirmation(){
 const i=Number(document.getElementById('payIndex').value),o=orders[i];
 o.paymentStatus='PAID';o.paidAmount=Number(o.fee||0);o.paidMethod=document.getElementById('payMethod').value;
 o.paidReference=document.getElementById('payReference').value.trim();o.paidNote=document.getElementById('payNote').value.trim();o.paidAt=new Date().toLocaleString();
 localStorage.setItem('pk_orders',JSON.stringify(orders));document.getElementById('paymentPanel').style.display='none';render();showPaymentReceipt(i);
 alert('Payment confirmed and receipt recorded.');
}
function showPaymentReceipt(i){
 const o=orders[i],r=document.getElementById('paymentReceipt');r.style.display='block';
 r.innerHTML='<h2 style="color:#f58220;margin-top:0">PADARA KET Payment Receipt</h2><p><b>Tracking Number:</b> '+o.tracking+'</p><p><b>Received From:</b> '+o.sender+'</p><p><b>Amount Paid:</b> ₱'+Number(o.paidAmount||o.fee||0).toFixed(2)+'</p><p><b>Payment Method:</b> '+(o.paidMethod||'—')+'</p><p><b>Reference / OR:</b> '+(o.paidReference||'NONE')+'</p><p><b>Date/Time Paid:</b> '+(o.paidAt||'—')+'</p><p><b>Payment Note:</b> '+(o.paidNote||'NONE')+'</p><p><b>Status:</b> PAID</p><button type="button" onclick="window.print()">PRINT / SAVE PAYMENT RECEIPT</button>';
 r.scrollIntoView({behavior:'smooth',block:'start'});
}

function setStatus(i,v){
 if(v=='DELIVERED' && !orders[i].podReceiver){
   alert('Please use the POD button to record the receiver before marking this parcel DELIVERED.');
   openPOD(i); render(); return;
 }
 orders[i].status=v;localStorage.setItem('pk_orders',JSON.stringify(orders));render()
}
function openQuote(i){
 const o=orders[i];document.getElementById('quoteIndex').value=i;document.getElementById('quoteTracking').value=o.tracking||'';
 document.getElementById('quoteAmount').value=o.fee==null?'':Number(o.fee);document.getElementById('quoteNote').value=o.quoteNote||'';
 const p=document.getElementById('quotePanel');p.style.display='block';setTimeout(function(){p.scrollIntoView({behavior:'smooth',block:'center'});},50);
}
async function saveQuote(){
 const i=Number(document.getElementById('quoteIndex').value),a=Number(document.getElementById('quoteAmount').value);
 if(!Number.isFinite(a)||a<=0){alert('Please enter a valid approved delivery fee greater than zero.');return}
 const o=orders[i];
 const note=document.getElementById('quoteNote').value.trim();
 const quoteDate=new Date().toISOString();
 if(!o||!o.tracking){alert('Quotation cannot be saved because the tracking number is missing.');return}
 if(!confirm('Approve delivery quotation of ₱'+a.toFixed(2)+' for '+o.tracking+'?'))return;
 try{
   await pkOnlineUpdate(o.tracking,{fee:a,quoteApproved:true,quoteNote:note,quoteDate:quoteDate});
   o.fee=a;o.quoteApproved=true;o.quoteNote=note;o.quoteDate=quoteDate;
   localStorage.setItem('pk_orders',JSON.stringify(orders));
   const qp=document.getElementById('quotePanel'); if(qp) qp.style.display='none';
   try{ if(typeof showDetail==='function') showDetail(i); }catch(e){}
   alert('ONLINE QUOTATION APPROVED. Customer tracking will now show ₱'+a.toFixed(2)+'.');
 }catch(err){
   alert('QUOTATION NOT SAVED ONLINE: '+String(err.message||err));
 }
}
let podPhotoData='';
function setupPODPhoto(){
 const f=document.getElementById('podPhoto'); if(!f||f.dataset.ready)return; f.dataset.ready='1';
 f.addEventListener('change',function(){
  const file=f.files&&f.files[0]; if(!file){podPhotoData='';document.getElementById('podPhotoPreview').style.display='none';return}
  if(!file.type.startsWith('image/')){alert('Please select or take a photo image.');f.value='';return}
  const reader=new FileReader(); reader.onload=function(ev){podPhotoData=ev.target.result;document.getElementById('podPhotoImg').src=podPhotoData;document.getElementById('podPhotoPreview').style.display='block'}; reader.readAsDataURL(file);
 });
}
function capturePODLocation(){
 const msg=document.getElementById('podLocationMsg');
 if(!navigator.geolocation){msg.textContent='LOCATION IS NOT SUPPORTED BY THIS BROWSER.';return}
 msg.textContent='GETTING CURRENT LOCATION...';
 navigator.geolocation.getCurrentPosition(function(p){
  document.getElementById('podLatitude').value=p.coords.latitude.toFixed(6);
  document.getElementById('podLongitude').value=p.coords.longitude.toFixed(6);
  msg.textContent='LOCATION CAPTURED • ACCURACY ABOUT '+Math.round(p.coords.accuracy)+' METERS';
 },function(){msg.textContent='LOCATION NOT CAPTURED. PLEASE ALLOW LOCATION PERMISSION AND TRY AGAIN.';},
 {enableHighAccuracy:true,timeout:12000,maximumAge:0});
}
function openPOD(i){
 const o=orders[i];
 setupPODPhoto(); podPhotoData=o.podPhoto||'';
 const panel=document.getElementById('podPanel');
 if(!panel){alert('POD form could not be opened. Please reload this updated file.');return;}
 document.getElementById('podIndex').value=i;
 document.getElementById('podTracking').value=o.tracking||'';
 document.getElementById('podReceiver').value=o.podReceiver||'';
 document.getElementById('podNote').value=o.podNote||'';
 document.getElementById('podLatitude').value=o.podLatitude||'';
 document.getElementById('podLongitude').value=o.podLongitude||'';
 document.getElementById('podLocationMsg').textContent=o.podLatitude?'SAVED LOCATION LOADED.':'LOCATION NOT YET CAPTURED.';
 document.getElementById('podPhoto').value='';
 document.getElementById('podPhotoPreview').style.display=podPhotoData?'block':'none';
 if(podPhotoData)document.getElementById('podPhotoImg').src=podPhotoData;
 const now=new Date();
 document.getElementById('podDate').value=o.podDate||localDateKey(now);
 document.getElementById('podTime').value=o.podTime||(String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'));
 panel.style.display='block';
 setTimeout(()=>panel.scrollIntoView({behavior:'smooth',block:'center'}),0);
}
function savePOD(){
 const idx=document.getElementById('podIndex');
 const receiver=document.getElementById('podReceiver');
 const date=document.getElementById('podDate');
 const time=document.getElementById('podTime');
 const note=document.getElementById('podNote');
 const lat=document.getElementById('podLatitude').value, lng=document.getElementById('podLongitude').value;
 const panel=document.getElementById('podPanel');
 const i=Number(idx.value);
 if(!receiver.value.trim()){alert('Please enter the name of the person who received the parcel.');receiver.focus();return;}
 if(!date.value||!time.value){alert('Please enter the date and time received.');return;}
 if(!podPhotoData){alert('Please take or upload a delivery photo as Proof of Delivery.');return;}
 if(!lat||!lng){alert('Please press GET CURRENT LOCATION to capture the delivery coordinates.');return;}
 orders[i].podReceiver=receiver.value.trim();
 orders[i].podDate=date.value;
 orders[i].podTime=time.value;
 orders[i].podNote=note.value.trim();
 orders[i].podPhoto=podPhotoData;orders[i].podLatitude=lat;orders[i].podLongitude=lng;orders[i].podLocationCapturedAt=new Date().toLocaleString();
 orders[i].status='DELIVERED';
 localStorage.setItem('pk_orders',JSON.stringify(orders));
 panel.style.display='none';
 render();
 showDetail(i);
 alert('Proof of Delivery saved. Parcel marked DELIVERED.');
}
function showDetail(i){
 let o=orders[i];
 adminDetail.innerHTML='<div class="c" style="background:#fff8f1"><h3 style="color:#f58220">'+o.tracking+'</h3>'+
 '<p><b>Status:</b> '+o.status+'</p><p><b>Date:</b> '+(o.date||'—')+'</p>'+
 '<p><b>Route:</b> '+(o.route||o.direction||'—')+' • '+o.service+'</p>'+
 '<p><b>Sender:</b> '+o.sender+' '+(o.senderContact?'• '+o.senderContact:'')+'</p>'+
 '<p><b>Recipient:</b> '+o.recipient+' '+(o.recipientContact?'• '+o.recipientContact:'')+'</p>'+
 '<p><b>Pick-up:</b> '+(o.pickup||'Booking Office')+'</p><p><b>Delivery:</b> '+(o.dropoff||'Booking Office')+'</p>'+
 '<p><b>Parcel:</b> '+(o.parcel||'—')+' • '+(o.size||'—')+'</p><p><b>Payment:</b> '+(o.payment||'—')+'</p>'+
 '<p><b>Fee:</b> '+(o.fee==null?'For quotation':'₱'+o.fee)+'</p><p><b>Payment Status:</b> '+(o.paymentStatus||'UNPAID')+'</p>'+(o.paymentStatus=='PAID'&&o.paidAt?'<p><b>Date/Time Paid:</b> '+o.paidAt+'</p><p><b>Payment Method:</b> '+(o.paidMethod||o.payment||'—')+'</p><p><b>Reference / OR:</b> '+(o.paidReference||'NONE')+'</p>':'')+''+(o.quoteApproved?'<p><b>Admin Quotation:</b> ₱'+Number(o.fee).toFixed(2)+' • Approved '+o.quoteDate+'</p><p><b>Quotation Note:</b> '+(o.quoteNote||'None')+'</p>':'')+'<p><b>Instructions:</b> '+(o.instructions||'None')+'</p>'+(o.podReceiver?'<hr><h3 style="color:#f58220">Proof of Delivery</h3><p><b>Received By:</b> '+o.podReceiver+'</p><p><b>Date/Time Received:</b> '+o.podDate+' '+o.podTime+'</p><p><b>GPS Coordinates:</b> '+(o.podLatitude&&o.podLongitude?o.podLatitude+', '+o.podLongitude:'Not recorded')+'</p><p><b>Delivery Note:</b> '+(o.podNote||'None')+'</p>'+(o.podPhoto?'<p><b>Delivery Photo:</b></p><img src="'+o.podPhoto+'" style="max-width:100%;max-height:380px;border-radius:10px;border:1px solid #ddd" alt="Proof of Delivery">':''):'')+'</div>';
}
routeChanged();
// Auto-uppercase all ordinary text entries, even when the keyboard is in lowercase.
document.addEventListener('input',function(e){
 const el=e.target;
 if(!el || !el.matches('input, textarea')) return;
 const type=(el.getAttribute('type')||'text').toLowerCase();
 // Do not alter PIN/password, numeric, date/time, hidden, or read-only fields.
 if(['password','number','date','time','hidden'].includes(type) || el.readOnly) return;
 const start=el.selectionStart, end=el.selectionEnd;
 const upper=el.value.toUpperCase();
 if(el.value!==upper){el.value=upper;try{el.setSelectionRange(start,end)}catch(err){}}
});
