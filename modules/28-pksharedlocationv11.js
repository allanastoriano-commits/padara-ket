
(function(){
 var DATA={"GAMAY": ["ANITO", "BANGON", "BATO", "BONIFACIO", "CABARASAN", "CADAC-AN", "CADE-AN", "CAGAMUTAN DEL NORTE", "DAO", "G. M. OSIAS", "GUIBUANGAN", "HENOGAWE", "LONOY", "LUNETA", "MALIDONG", "GAMAY CENTRAL", "GAMAY OCCIDENTAL I", "GAMAY ORIENTAL I", "RIZAL", "SAN ANTONIO", "BAYBAY DISTRICT", "BURABOD", "CAGAMUTAN DEL SUR", "LIBERTAD", "OCCIDENTAL II", "ORIENTAL II"], "MAPANAS": ["BURGOS", "JUBASAN", "MAGSAYSAY", "MAGTAON", "DEL NORTE", "DEL SUR", "QUEZON", "SAN JOSE", "SILJAGON", "NAPARASAN", "E. LAODENIO", "MANAYBANAY", "SANTA POTENCIANA"], "LAPINIG": ["ALANG-ALANG", "BAGACAY", "CAHAGWAYAN", "CAN MARIA", "CAN OMANIO", "IMELDA", "LAPINIG DEL SUR", "LAPINIG DEL NORTE", "LO-OK", "MABINI", "MAY-IGOT", "PALANAS", "PIO DEL PILAR", "POTONG", "POTONG DEL SUR"], "PALAPAG": ["ASUM", "BAGACAY", "BANGON", "BINAY", "CABARIWAN", "CABATUAN", "CAMPEDICO", "CAPACUJAN", "JANGTUD", "LANIWAN", "MABARAS", "MAGSAYSAY", "MANAJAO", "MAPNO", "MARAGANO", "MATAMBAG", "MONBON", "NAGBOBTAC", "NAPO", "NATAWO", "NIPA", "OSMEÑA", "PANGPANG", "PAYSUD", "SANGAY", "SIMORA", "SINALARAN", "SUMOROY", "TALOLORA", "TAMBANGAN", "TINAMPO", "BENIGNO S. AQUINO, JR."], "CATARMAN": ["AGUINALDO", "AIRPORT VILLAGE", "BAYBAY", "BOCSOL", "CABAYHAN", "CAG-ABACA", "CAL-IGANG", "CAWAYAN", "CERVANTES", "CULARIMA", "DAGANAS", "GALUTAN", "GENERAL MALVAR", "GUBA", "GEBALAGNAN", "GEBULWANGAN", "DOÑA PULQUERIA", "HINATAD", "IMELDA", "LIBERTY", "LIBJO", "MABINI", "MACAGTAS", "MCKINLEY", "NEW RIZAL", "OLD RIZAL", "PATICUA", "POLANGI", "QUEZON", "SALVACION", "SAN JULIAN", "SOMOGE", "TINOWARAN", "TRANGUE", "WASHINGTON", "UEP I", "UEP II", "UEP III", "ACACIA", "TALISAY", "MOLAVE", "YAKAL", "IPIL-IPIL", "JOSE ABAD SANTOS", "KASOY", "LAPU-LAPU", "SANTOL", "NARRA", "CALACHUCHI", "SAMPAGUITA", "MABOLO", "JOSE P. RIZAL", "BANGKEROHAN", "DALAKIT", "SAN PASCUAL"]};
 var ROUTES={
  local:["GAMAY","GAMAY"],gc:["GAMAY","CATARMAN"],cg:["CATARMAN","GAMAY"],
  gm:["GAMAY","MAPANAS"],mg:["MAPANAS","GAMAY"],gl:["GAMAY","LAPINIG"],lg:["LAPINIG","GAMAY"],
  gp:["GAMAY","PALAPAG"],pg:["PALAPAG","GAMAY"]
 };
 var overlay=document.getElementById("pkGamayV7Overlay"),list=document.getElementById("pkGamayV7List");
 var heading=overlay.querySelector("#pkGamayV7Head strong"),target=null;
 var pickup=document.getElementById("pickup"),drop=document.getElementById("dropoff");
 var pbtn=document.getElementById("pkGamayPickupBtn"),dbtn=document.getElementById("pkGamayDropBtn");
 var route=document.getElementById("route");
 function closeList(){overlay.classList.remove("show");}
 function openList(el,muni){
   if(!DATA[muni]) return;
   target=el; heading.textContent="SELECT "+muni+" BARANGAY";list.innerHTML="";
   DATA[muni].forEach(function(n){
    var b=document.createElement("button");b.type="button";b.className="pkGamayV7Item";b.textContent=n;
    b.style.setProperty("color","#111","important");b.style.setProperty("-webkit-text-fill-color","#111","important");
    b.onclick=function(){target.value=n;target.dispatchEvent(new Event("input",{bubbles:true}));closeList();};
    list.appendChild(b);
   });
   overlay.classList.add("show");
 }
 function pair(){return route&&ROUTES[route.value]?ROUTES[route.value]:null;}
 function sync(){
   var x=pair(),show=!!x;
   if(pbtn){pbtn.style.display=show?"block":"none";if(x)pbtn.textContent="SELECT "+x[0]+" PICK-UP BARANGAY";}
   if(dbtn){dbtn.style.display=show?"block":"none";if(x)dbtn.textContent="SELECT "+x[1]+" DELIVERY BARANGAY";}
 }
 if(pbtn)pbtn.onclick=function(e){e.preventDefault();var x=pair();if(x)openList(pickup,x[0]);};
 if(dbtn)dbtn.onclick=function(e){e.preventDefault();var x=pair();if(x)openList(drop,x[1]);};
 document.getElementById("pkGamayV7Close").onclick=closeList;
 overlay.onclick=function(e){if(e.target===overlay)closeList();};
 if(route)route.addEventListener("change",sync);sync();
 window.pkOpenMunicipalityBarangayV11=openList;
})();
