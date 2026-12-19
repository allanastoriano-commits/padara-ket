
(function(){
 const ADMIN_EMAIL='allan.astoriano@deped.gov.ph';
 const gate=document.getElementById('pk24b1Gate'), msg=document.getElementById('pk24b1Msg');
 async function sb(){
   for(let i=0;i<80;i++){
     let c=window.supabaseClient||window.sb||window.supabase;
     if(c && c.auth && typeof c.auth.signInWithPassword==='function') return c;
     await new Promise(r=>setTimeout(r,100));
   }
   return null;
 }
 async function roleOK(c,user){
   if(!user || String(user.email||'').toLowerCase()!==ADMIN_EMAIL) return false;
   try{
     const q=await c.from('app_user_roles').select('role,active').eq('user_id',user.id).maybeSingle();
     return !q.error && q.data && q.data.role==='ADMIN' && q.data.active===true;
   }catch(e){ return false; }
 }
 window.pk24b1RequireAdmin=async function(){
   const c=await sb();
   if(!c){ alert('Secure Admin Login is not available yet. Customer functions remain unchanged.'); return false; }
   const g=await c.auth.getSession();
   if(g.data && g.data.session && await roleOK(c,g.data.session.user)) return true;
   gate.style.display='flex'; return false;
 };
 document.getElementById('pk24b1Login').onclick=async()=>{
   msg.textContent='Signing in securely...';
   const c=await sb(); if(!c){msg.textContent='Unable to connect to secure login.';return;}
   const email=document.getElementById('pk24b1Email').value.trim();
   const password=document.getElementById('pk24b1Pass').value;
   const x=await c.auth.signInWithPassword({email,password});
   if(x.error){msg.textContent='Login failed. Check the Admin email/password.';return;}
   if(!(await roleOK(c,x.data.user))){await c.auth.signOut();msg.textContent='This account is not an authorized PADARA KET Admin.';return;}
   document.getElementById('pk24b1Pass').value=''; msg.textContent='✓ ADMIN VERIFIED';
   setTimeout(()=>{gate.style.display='none';},500);
 };
 document.getElementById('pk24b1Cancel').onclick=()=>{gate.style.display='none';};
 // Intercept obvious Admin/Profile entry clicks without altering customer booking/tracking logic.
 document.addEventListener('click',async function(e){
   const el=e.target.closest('button,a,[role="button"]'); if(!el) return;
   const t=(el.innerText||el.textContent||'').trim().toUpperCase();
   if((t==='PROFILE/ADMIN'||t==='ADMIN'||t.includes('ADMIN /')) && !el.closest('#pk24b1Gate')){
     const c=await sb(); if(!c) return;
     const g=await c.auth.getSession();
     if(!(g.data&&g.data.session&&await roleOK(c,g.data.session.user))){
       e.preventDefault(); e.stopImmediatePropagation(); gate.style.display='flex';
     }
   }
 },true);
})();
