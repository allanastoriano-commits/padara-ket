
(function(){
 var ROUTES={local:["GAMAY","GAMAY"],gc:["GAMAY","CATARMAN"],cg:["CATARMAN","GAMAY"],gm:["GAMAY","MAPANAS"],mg:["MAPANAS","GAMAY"],gl:["GAMAY","LAPINIG"],lg:["LAPINIG","GAMAY"],gp:["GAMAY","PALAPAG"],pg:["PALAPAG","GAMAY"]};
 function inject(){
  var p=document.getElementById("pk23gPickup"),d=document.getElementById("pk23gDrop"); if(!p||!d)return;
  var route=document.getElementById("pkBookRouteV11");
  if(!route){
   route=document.createElement("select");route.id="pkBookRouteV11";
   route.innerHTML='<option value="local">Within Gamay</option><option value="gc">Gamay → Catarman</option><option value="cg">Catarman → Gamay</option><option value="gm">Gamay → Mapanas</option><option value="mg">Mapanas → Gamay</option><option value="gl">Gamay → Lapinig</option><option value="lg">Lapinig → Gamay</option><option value="gp">Gamay → Palapag</option><option value="pg">Palapag → Gamay</option>';
   var lab=document.createElement("div");lab.id="pkBookRouteLabelV11";lab.textContent="Delivery Route";lab.style.cssText="font-weight:800;font-size:18px;margin:8px 0";
   p.parentNode.insertBefore(route,p);p.parentNode.insertBefore(lab,route);
  }
  function btn(input,id){var b=document.getElementById(id);if(!b){b=document.createElement("button");b.type="button";b.id=id;b.className="pkBookRiderGamayBtn";input.insertAdjacentElement("afterend",b);}return b;}
  var pb=btn(p,"pkBookPickupBarangayBtnV11"),db=btn(d,"pkBookDropBarangayBtnV11");
  function sync(){var x=ROUTES[route.value]||ROUTES.local;var pickupLabel="SELECT "+x[0]+" PICK-UP BARANGAY",dropoffLabel="SELECT "+x[1]+" DROP-OFF BARANGAY";if(pb.textContent!==pickupLabel)pb.textContent=pickupLabel;if(db.textContent!==dropoffLabel)db.textContent=dropoffLabel;
   pb.onclick=function(e){e.preventDefault();window.pkOpenMunicipalityBarangayV11(p,x[0]);};
   db.onclick=function(e){e.preventDefault();window.pkOpenMunicipalityBarangayV11(d,x[1]);};}
  route.onchange=sync;sync();
 }
 window.pkInstallRiderRouteControls=inject;
})();
