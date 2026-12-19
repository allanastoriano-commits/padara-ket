
/* Step 19 correction: restore the proven PADARA KET navigation targets.
   This replaces the later recursive footer handler without changing the dashboard. */
(function(){
  function go(dest){
    if(dest==='home'){
      window.scrollTo({top:0,behavior:'smooth'});
      return;
    }
    var target = dest==='request' ? 'order' : dest==='track' ? 'track' : 'admin';
    try{
      if(typeof window.tab==='function'){
        window.tab(target);
        var el=document.getElementById(target);
        if(el) setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'});},50);
        return;
      }
    }catch(e){}
    var el=document.getElementById(target);
    if(el){
      el.classList.remove('hide');
      el.style.display='';
      el.scrollIntoView({behavior:'smooth',block:'start'});
    }
  }

  function repair(){
    var nav=document.querySelector('.pk17-bottom');
    if(!nav) return;
    nav.querySelectorAll('button').forEach(function(btn){
      var t=(btn.textContent||'').toUpperCase();
      var dest=t.includes('PROFILE')||t.includes('ADMIN') ? 'admin' :
               t.includes('REQUEST') ? 'request' :
               t.includes('TRACK') ? 'track' :
               t.includes('HOME') ? 'home' : '';
      if(!dest) return;
      btn.onclick=function(ev){
        if(ev){ev.preventDefault();ev.stopPropagation();}
        go(dest);
      };
      btn.ontouchend=null;
      btn.style.pointerEvents='auto';
    });
  }

  window.pk19Go=go;
  
})();
