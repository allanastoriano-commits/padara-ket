
function pk17dOpenRequest(){
 if(typeof pk17Go==='function') return pk17Go('order');
 if(typeof tab==='function') return tab('order');
 const e=document.getElementById('order'); if(e){e.style.display='block';e.scrollIntoView({behavior:'smooth'});}
}
function pk17dInstall(){
 const s=document.getElementById('pk17Shell'); if(!s||document.getElementById('pk17dVisual'))return;
 const v=document.createElement('div');v.id='pk17dVisual';
 v.innerHTML=`<img src="./assets/padara-banner.webp" alt="PADARA KET Delivery Service Dashboard"><button id="pk17dRequest" type="button" aria-label="Request Delivery Now" onclick="pk17dOpenRequest()"></button>`;
 s.insertBefore(v,s.firstChild);
}

