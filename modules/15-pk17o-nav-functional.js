
(function(){
 function hideChat(){
   var p=document.getElementById('pkChatPanel'); if(p)p.style.display='none';
   document.body.style.overflow='';
 }
 function findAndShow(ids, words){
   var e=null;
   for(var i=0;i<ids.length&&!e;i++) e=document.getElementById(ids[i]);
   if(!e){
     var all=document.querySelectorAll('section,div,main');
     for(var j=0;j<all.length;j++){
       var id=(all[j].id||'').toLowerCase();
       if(words.some(w=>id.includes(w))){e=all[j];break}
     }
   }
   if(e){e.style.display='';setTimeout(()=>e.scrollIntoView({behavior:'smooth',block:'start'}),80);return true}
   return false;
 }
 window.pkChatGo=function(target){
   hideChat();
   if(target==='home'){
     var home=document.getElementById('home')||document.querySelector('.pk17-home')||document.querySelector('main');
     if(home) home.scrollIntoView({behavior:'smooth',block:'start'}); else window.scrollTo({top:0,behavior:'smooth'});
   }else if(target==='request'){
     if(!findAndShow(['order','request','deliveryRequest'],['order','request'])) window.scrollTo({top:0,behavior:'smooth'});
   }else if(target==='track'){
     if(!findAndShow(['tracking','track'],['tracking','track'])) window.scrollTo({top:0,behavior:'smooth'});
   }else if(target==='admin'){
     if(!findAndShow(['admin'],['admin'])) window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'});
   }
 };
 function wire(){
   var n=document.getElementById('pkChatNav'); if(!n)return;
   var b=n.querySelectorAll('button'), targets=['home','request','track','admin'];
   b.forEach((x,i)=>{
     x.onclick=function(ev){ev.preventDefault();ev.stopPropagation();window.pkChatGo(targets[i]);};
     x.ontouchend=function(ev){ev.preventDefault();ev.stopPropagation();window.pkChatGo(targets[i]);};
   });
 }
 window.addEventListener('load',()=>setTimeout(wire,700));
 var old=window.pkOpenChat;
 window.pkOpenChat=function(){if(typeof old==='function')old();setTimeout(wire,50)};
})();
