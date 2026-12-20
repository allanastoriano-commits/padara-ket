
(function(){
 function mobileOK(v){return /^09\d{9}$/.test(String(v||"").replace(/\s+/g,""));}
 async function run(){
  const g=id=>document.getElementById(id), btn=g("pkSubmitV18"), notice=g("success");
  const R=g("route"),S=g("service"),SN=g("sender"),SC=g("sc"),RN=g("recipient"),RC=g("rc"),
        PU=g("pickup"),DO=g("dropoff"),PA=g("parcel"),SZ=g("size"),PM=g("payment"),IN=g("instructions");

  const weight=Number(g("pkWeightKg")?.value), declared=Number(g("pkDeclaredValue")?.value);
  if(!g("pkWeightKg")?.value || !Number.isFinite(weight)||weight<=0 || !g("pkDeclaredValue")?.value || !Number.isFinite(declared)||declared<0){alert("Please enter a valid parcel weight and declared value.");return;}
  const fields=[["Sender Name",SN],["Sender Contact Number",SC],["Recipient Name",RN],
    ["Recipient Contact Number",RC],["Pick-up Address",PU],["Delivery Address",DO],["Parcel Description",PA]];
  const miss=fields.find(x=>!x[1]||!String(x[1].value||"").trim());
  if(miss){alert("Please complete: "+miss[0]+".");return;}
  if(!mobileOK(SC.value)){alert("Sender Contact Number must be 11 digits beginning with 09.");return;}
  if(!mobileOK(RC.value)){alert("Recipient Contact Number must be 11 digits beginning with 09.");return;}

  if(!confirm("All required fields are complete. Submit this delivery request ONLINE?"))return;

  btn.disabled=true;btn.textContent="SAVING ONLINE...";
  const tr=pkOnlineTracking(), routeText=R.options[R.selectedIndex].text;
  const serviceText=R.value==="local"?"Local Gamay Delivery":(S&&S.selectedIndex>=0?S.options[S.selectedIndex].text:"Inter-town Delivery");
  const row={tracking_number:tr,route:routeText.toUpperCase(),service:serviceText.toUpperCase(),
   sender_name:SN.value.trim().toUpperCase(),sender_contact:SC.value.trim(),
   recipient_name:RN.value.trim().toUpperCase(),recipient_contact:RC.value.trim(),
   pickup:PU.value.trim().toUpperCase(),dropoff:DO.value.trim().toUpperCase(),
   parcel_description:PA.value.trim().toUpperCase(),parcel_size:SZ.value.toUpperCase(),
   instructions:["Weight: "+weight+" kg","Declared value: PHP "+declared.toFixed(2),IN.value.trim()].filter(Boolean).join(" | "),
   customer_payment_method:PM.value.toUpperCase(),fee:null,quote_required:true,status:"BOOKED",payment_status:"UNPAID"};
  try{
   const saved=await pkOnlineRequest("/rest/v1/deliveries?select=tracking_number,route,pickup,dropoff,status",
    {method:"POST",headers:{"Prefer":"return=minimal"},body:JSON.stringify(row)});
   alert("REQUEST RECEIVED — AWAITING ADMIN QUOTATION (minimum PHP 30). Tracking Number: "+tr);
   if(notice)notice.innerHTML='<div style="padding:14px;background:#eaf8ee;color:#176b2c;border-radius:10px;font-weight:900">✓ REQUEST RECEIVED — AWAITING ADMIN QUOTATION (minimum PHP 30)<br>TRACKING NUMBER: '+tr+'</div>';
  }catch(err){
   alert("NOT SAVED ONLINE: "+String(err.message||err));
   if(notice)notice.innerHTML='<div style="padding:14px;background:#ffe9e9;color:#9b111e;border-radius:10px;font-weight:900">✕ NOT SAVED ONLINE</div>';
  }finally{btn.disabled=false;btn.textContent="SUBMIT DELIVERY REQUEST";}
 }
 function bind(){const b=document.getElementById("pkSubmitV18");if(b&&!b.dataset.v19){b.dataset.v19="1";b.addEventListener("click",run);}}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind);else bind();
})();
