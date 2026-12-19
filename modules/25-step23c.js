
async function pkSubmitBookRiderOnline(){
 const b=document.getElementById('pkBookRider'),a=[...b.querySelectorAll('input')],s=b.querySelector('select'),t=b.querySelector('textarea');
 const p=(a[0]?.value||'').trim(),d=(a[1]?.value||'').trim(),n=(a[2]?.value||'').trim(),m=(a[3]?.value||'').trim();
 if(!p||!d||!n||!m){alert('Please complete PICKUP LOCATION, DROP-OFF LOCATION, RECIPIENT NAME and MOBILE NUMBER.');return}
 const sb=window.S18||window.supabaseClient||window._supabase;
 if(!sb||!sb.rpc){alert('Online connection is not ready. Please check internet connection.');return}
 const {data,error}=await sb.rpc('book_rider_request',{p_pickup:p,p_dropoff:d,p_recipient_name:n,p_recipient_contact:m,p_parcel_description:(s?.value||'RIDER REQUEST'),p_instructions:(t?.value||'')||null});
 if(error){alert('Request not sent: '+error.message);return}
 alert('RIDER REQUEST SENT ONLINE\n\nTracking Number: '+data+'\n\nPlease keep this tracking number. Admin can now assign an authorized rider.');
}
