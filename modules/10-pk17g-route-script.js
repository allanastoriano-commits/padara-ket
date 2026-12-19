
let pk17gRoutes=JSON.parse(localStorage.getItem('pk_admin_routes')||'null')||[
 {id:'LOCAL',origin:'GAMAY',destination:'WITHIN GAMAY',fee:40,active:true,doorPickup:true,doorDelivery:true},
 {id:'GC',origin:'GAMAY',destination:'CATARMAN',fee:60,active:true,doorPickup:true,doorDelivery:true},
 {id:'CG',origin:'CATARMAN',destination:'GAMAY',fee:60,active:true,doorPickup:true,doorDelivery:true}
];
function pk17gSave(){localStorage.setItem('pk_admin_routes',JSON.stringify(pk17gRoutes))}
function pk17gAdd(){
 const o=(document.getElementById('pk17gOrigin').value||'').trim().toUpperCase();
 const d=(document.getElementById('pk17gDest').value||'').trim().toUpperCase();
 const f=Number(document.getElementById('pk17gFee').value);
 if(!o||!d){alert('Enter both origin and destination.');return}
 if(!Number.isFinite(f)||f<0){alert('Enter a valid base/transport fee.');return}
 if(pk17gRoutes.some(r=>r.origin===o&&r.destination===d)){alert('That route already exists.');return}
 pk17gRoutes.push({id:'RT'+Date.now(),origin:o,destination:d,fee:f,active:true,
  doorPickup:document.getElementById('pk17gPickup').checked,
  doorDelivery:document.getElementById('pk17gDelivery').checked});
 pk17gSave();pk17gRender();pk17gApplyToCustomer();
 document.getElementById('pk17gOrigin').value='';document.getElementById('pk17gDest').value='';document.getElementById('pk17gFee').value='';
}
function pk17gToggle(id){
 const r=pk17gRoutes.find(x=>x.id===id);if(!r)return;r.active=!r.active;pk17gSave();pk17gRender();pk17gApplyToCustomer()
}
function pk17gDelete(id){
 const r=pk17gRoutes.find(x=>x.id===id);if(!r)return;
 if(!confirm('Delete '+r.origin+' → '+r.destination+' from Route Management?'))return;
 pk17gRoutes=pk17gRoutes.filter(x=>x.id!==id);pk17gSave();pk17gRender();pk17gApplyToCustomer()
}
function pk17gEditFee(id){
 const r=pk17gRoutes.find(x=>x.id===id);if(!r)return;
 const n=Number(prompt('New base/transport fee for '+r.origin+' → '+r.destination+':',r.fee));
 if(!Number.isFinite(n)||n<0)return;r.fee=n;pk17gSave();pk17gRender();pk17gApplyToCustomer()
}
function pk17gRender(){
 const b=document.getElementById('pk17gList');if(!b)return;
 b.innerHTML=pk17gRoutes.map(r=>`<div class="pk17g-route"><b>${r.origin} → ${r.destination}</b>
 <br><small>BASE/TRANSPORT FEE: ₱${Number(r.fee).toFixed(2)} • ${r.active?'ACTIVE':'INACTIVE'} • DOOR PICKUP: ${r.doorPickup?'YES':'NO'} • DOOR DELIVERY: ${r.doorDelivery?'YES':'NO'}</small>
 <div class="pk17g-actions"><button onclick="pk17gEditFee('${r.id}')">EDIT FEE</button><button onclick="pk17gToggle('${r.id}')">${r.active?'DEACTIVATE':'ACTIVATE'}</button><button onclick="pk17gDelete('${r.id}')">DELETE</button></div></div>`).join('');
}
function pk17gFindRouteSelect(){
 const selects=[...document.querySelectorAll('select')];
 return selects.find(s=>/delivery route|route/i.test((s.previousElementSibling?.textContent||'')+' '+(s.id||'')+' '+(s.name||'')))
   ||document.getElementById('route');
}
function pk17gApplyToCustomer(){
 const s=pk17gFindRouteSelect();if(!s)return;
 if(!s.dataset.pk17gOriginal)s.dataset.pk17gOriginal=s.innerHTML;
 const current=s.value;
 const original=[...s.options].filter(o=>o.value&&/within gamay|gamay.*catarman|catarman.*gamay/i.test(o.textContent));
 const extras=pk17gRoutes.filter(r=>r.active&&!['LOCAL','GC','CG'].includes(r.id));
 // Preserve original working built-in route values and append Admin-created routes.
 const base=s.dataset.pk17gOriginal;
 s.innerHTML=base;
 extras.forEach(r=>{
  const op=document.createElement('option');op.value='ADMIN_ROUTE:'+r.id;
  op.textContent=r.origin+' → '+r.destination+' — ₱'+Number(r.fee).toFixed(0);
  op.dataset.fee=r.fee;s.appendChild(op);
 });
 if([...s.options].some(o=>o.value===current))s.value=current;
}
function pk17gInstall(){
 if(document.getElementById('pk17gRoutes'))return;
 const admin=document.getElementById('admin')||document.querySelector('[id*="admin"]');if(!admin)return;
 const box=document.createElement('section');box.id='pk17gRoutes';
 box.innerHTML=`<h3>ROUTE MANAGEMENT</h3><p>Admin can add and manage delivery routes without changing the dashboard.</p>
 <div class="pk17g-grid"><input id="pk17gOrigin" placeholder="ORIGIN (E.G. GAMAY)"><input id="pk17gDest" placeholder="DESTINATION (E.G. MAPANAS)">
 <input id="pk17gFee" type="number" min="0" step="1" placeholder="BASE / TRANSPORT FEE">
 <div><label><input id="pk17gPickup" type="checkbox" checked> Door Pickup</label> &nbsp; <label><input id="pk17gDelivery" type="checkbox" checked> Door Delivery</label></div></div>
 <button onclick="pk17gAdd()" style="margin-top:9px">+ ADD ROUTE</button>
 <p><b>Suggested expansion:</b> GAMAY → MAPANAS, MAPANAS → GAMAY, GAMAY → LAPINIG, LAPINIG → GAMAY.</p>
 <div id="pk17gList"></div>`;
 admin.appendChild(box);pk17gRender();pk17gApplyToCustomer();
}
window.addEventListener('DOMContentLoaded',()=>setTimeout(pk17gInstall,2100));
