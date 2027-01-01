// Verkaufsstellen werden im gemeinsamen Archiv angezeigt; die Quelldaten bleiben getrennt.
(()=>{const records=window.STATIONS||[], geo=window.STATION_GEO||{}, unknown={date:null,year:null,month:null,precision:'unknown',label:'Nicht belegt',qualifier:'',sort:''};
const meta=[
['e1','Basel Stadt Bider & Tanner','BS',47.55342718,7.592186292],
['e2','Spreitenbach Tivoli','AG',47.42216755,8.36983119],
['e3','Konstanz','',47.6588055,9.177142326,'DE'],
['e4','Genève Balexert','GE',46.2187064,6.113376856],
['e5','Fribourg/Freiburg (Busbahnhof)','FR'],
['e6','Winterthur – ZVV-Contact','ZH'],
['e7','Zürich HB – ZVV-Contact','ZH'],
['e8','Laupen BE (Hotelplan)','BE']];
for(const [i,x] of (window.EXTRA_SALES||[]).entries()){const key=x.name; const exact=meta.find(m=>m[1]===key || m[1]===key+' – ZVV-Contact'); const stable=[...key].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,0); const [id,n,canton,lat,lon,country='CH']=exact||['e'+(100+stable),key,''];if(!id||records.some(s=>s.id===id))continue;records.push({id,name:n,extra:true,infra:'',operator:x.operator,status:'open',closure:{...unknown},signal:{...unknown},sales:{own:{...unknown},third:null,self:{...unknown}},hours:x.hours,hoursAsOf:'01.01.2027',hoursSources:x.sources||[],closureSources:[],note:x.note||''});geo[id]={officialName:n,canton,country,...(Number.isFinite(lat)&&Number.isFinite(lon)?{lat,lon}:{})};}
window.STATIONS=records;window.STATION_GEO=geo;})();
