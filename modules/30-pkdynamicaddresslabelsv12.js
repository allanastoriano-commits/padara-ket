
(function(){
  var route=document.getElementById("route");
  var pickup=document.getElementById("pickup");
  var drop=document.getElementById("dropoff");
  var ROUTES={
    local:["Gamay","Gamay"],gc:["Gamay","Catarman"],cg:["Catarman","Gamay"],
    gm:["Gamay","Mapanas"],mg:["Mapanas","Gamay"],
    gl:["Gamay","Lapinig"],lg:["Lapinig","Gamay"],
    gp:["Gamay","Palapag"],pg:["Palapag","Gamay"]
  };

  function findLabel(input){
    if(!input) return null;
    var p=input.previousElementSibling;
    while(p){
      if((p.tagName==="LABEL") || /address/i.test(p.textContent||"")) return p;
      p=p.previousElementSibling;
    }
    var parent=input.parentElement;
    if(parent){
      var candidates=parent.querySelectorAll("label,h1,h2,h3,h4,strong,b,div");
      for(var i=0;i<candidates.length;i++){
        if(/address/i.test(candidates[i].textContent||"")) return candidates[i];
      }
    }
    return null;
  }

  function update(){
    if(!route) return;
    var pair=ROUTES[route.value];
    if(!pair) return;
    var pl=findLabel(pickup), dl=findLabel(drop);
    if(pl) pl.textContent="Pick-up Address in "+pair[0];
    if(dl) dl.textContent="Delivery Address in "+pair[1];
    if(pickup) pickup.placeholder="Barangay / landmark / complete address in "+pair[0];
    if(drop) drop.placeholder="Barangay / landmark / complete address in "+pair[1];
  }

  if(route) route.addEventListener("change",function(){setTimeout(update,0);});
  update();
  setInterval(update,1000);
})();
