
function pk18aHideOldAssignment(){
  const online=document.getElementById('pk18');
  if(!online)return;
  const candidates=[...document.querySelectorAll('section,div')];
  for(const el of candidates){
    if(el===online || el.contains(online)) continue;
    const txt=(el.innerText||'').toUpperCase();
    if(txt.includes('RIDER ASSIGNMENT &') && txt.includes('ASSIGN & NOTIFY RIDER') && !txt.includes('ASSIGN & NOTIFY ONLINE')){
      el.classList.add('pk18a-hidden-old');
    }
  }
}
async function pk18aAfterAction(){
  try{await fillR();}catch(e){}
  try{await loadAdmin18();}catch(e){}
  try{await loadRider();}catch(e){}
}
const pk18aOriginalAct=window.act18;
window.act18=async function(id,s){
  let z=await S18.rpc('rider_assignment_action',{p_assignment_id:id,p_action:s});
  if(z.error)return alert(z.error.message);
  await pk18aAfterAction();
};
window.addEventListener('load',()=>setTimeout(pk18aHideOldAssignment,3800));
