
function pkChatGo(target){
  pkCloseChat();
  if(target==='home'){window.scrollTo({top:0,behavior:'smooth'});return;}
  if(target==='request'){
    let e=document.getElementById('order')||document.getElementById('request')||document.querySelector('[id*="order"]');
    if(e){e.scrollIntoView({behavior:'smooth',block:'start'});} return;
  }
  if(target==='track'){
    let e=document.getElementById('tracking')||document.getElementById('track')||document.querySelector('[id*="track"]');
    if(e){e.scrollIntoView({behavior:'smooth',block:'start'});} return;
  }
  if(target==='admin'){
    let e=document.getElementById('admin')||document.querySelector('[id*="admin"]');
    if(e){e.scrollIntoView({behavior:'smooth',block:'start'});} return;
  }
}
window.addEventListener('DOMContentLoaded',()=>{
 setTimeout(()=>{
   let c=document.getElementById('pkChatCard');
   if(c&&!document.getElementById('pkChatNav')){
     let n=document.createElement('nav');n.id='pkChatNav';
      n.innerHTML=`<button type="button" onclick="pkChatGo('home')"><span>⌂</span>HOME</button><button type="button" onclick="pkChatGo('request')"><span>＋</span>REQUEST</button><button type="button" onclick="pkChatGo('track')"><span>⌖</span>TRACK</button><button type="button" onclick="pkChatGo('admin')"><span>⚙</span>PROFILE / ADMIN</button>`;
     c.appendChild(n);
   }
 },500);
});
