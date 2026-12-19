
/* Ensure Chat navigation exists and remains visible whenever Chat opens. */
(function(){
 function ensure(){
  var c=document.getElementById('pkChatCard'); if(!c)return;
  var n=document.getElementById('pkChatNav');
  if(!n){n=document.createElement('nav');n.id='pkChatNav';c.appendChild(n);}
      n.innerHTML=`<button type="button" onclick="pkChatGo('home')"><span>⌂</span>HOME</button><button type="button" onclick="pkChatGo('request')"><span>＋</span>REQUEST</button><button type="button" onclick="pkChatGo('track')"><span>⌖</span>TRACK</button><button type="button" onclick="pkChatGo('admin')"><span>⚙</span>PROFILE / ADMIN</button>`;
 }
 window.addEventListener('load',ensure);
 var old=window.pkOpenChat;
 window.pkOpenChat=function(){if(typeof old==='function')old();ensure();var n=document.getElementById('pkChatNav');if(n)n.style.display='flex';};
})();
