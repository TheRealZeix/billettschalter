'use strict';
// Regenerate the crawlable station index and sitemap from the current station data.
function buildStationFiles(root){
 const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert').strict;
 const win={};for(const f of ['daten.js','geo.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),{window:win},{filename:f});
 const S=win.STATIONS,G=win.STATION_GEO||{},origin='https://billettschalter.ch/';
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const stationName=s=>G[s.id]?.officialName||s.name;
 assert(Array.isArray(S)&&S.length>0);assert.equal(new Set(S.map(s=>s.id)).size,S.length);
 assert(S.every(s=>/^s[0-9]+$/.test(s.id)&&stationName(s)&&s.closure?.label));
 const byName=[...S].sort((a,b)=>stationName(a).localeCompare(stationName(b),'de-CH'));
 const groups={};for(const s of byName){const letter=stationName(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'')[0].toUpperCase();(groups[letter]??=[]).push(s);}
 const title='Billettschalter Schweiz: Stationen und Schliessungsdaten A–Z';
 const desc='Alphabetische Übersicht dokumentierter Schweizer Billettschalter und ihrer Schliessungsdaten. Stationen mit Quelle, Karte und Bahnhofsfotos im interaktiven Archiv.';
 const page='stationen.html',canonical=origin+page;
 const letters=Object.keys(groups).sort((a,b)=>a.localeCompare(b,'de-CH'));
 const image=origin+'bilder/wassen.jpg';
 const metadata='<title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="website"><meta property="og:site_name" content="Billettschalter.ch"><meta property="og:locale" content="de_CH"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+canonical+'"><meta property="og:image" content="'+image+'"><meta property="og:image:alt" content="Bahnhof Wassen – historisches Bahnhofsgebäude"><meta name="twitter:card" content="summary_large_image">';
 const structured=JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:title,description:desc,url:canonical,inLanguage:'de-CH',isPartOf:{'@type':'WebSite',name:'Billettschalter.ch',url:origin}});
 const links=letters.map(l=>'<a href="#buchstabe-'+esc(l.toLowerCase())+'">'+esc(l)+'</a>').join('');
 const groupHtml=letters.map(l=>'<section class="card station-letter" id="buchstabe-'+esc(l.toLowerCase())+'"><h2>'+esc(l)+'</h2><table><thead><tr><th scope="col">Bahnhof / Verkaufsstelle</th><th scope="col">Dokumentierte Schliessung</th><th scope="col">Stellwerksgeschichte (soweit bekannt)</th></tr></thead><tbody>'+groups[l].map(s=>{
 const name=stationName(s),g=G[s.id]||{};
 const place=g.canton||(s.row===124?'Frankreich':'');
 const alias=name!==s.name?s.name:'';
 const date=s.status==='planned'?'Angekündigt: '+s.closure.label:s.closure.precision==='unknown'?'Datum nicht bekannt':s.closure.label;
 const sub=[place,alias].filter(Boolean).join(' · ');
 return '<tr id="station-'+s.id+'"><td><a href="index.html?station='+encodeURIComponent(s.id)+'#archiv">'+esc(name)+'</a>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</td><td>'+esc(date)+'</td><td>'+(s.signalResearch?esc(s.signalResearch.date)+'<small>'+esc(s.signalResearch.event)+'</small>':s.signal.precision!=='unknown'?esc(s.signal.label)+'<small>Aufhebung Stellwerkbesetzung</small>':'–')+'</td></tr>';
 }).join('\n')+'</tbody></table></section>').join('\n');
 const html='<!doctype html>\n<html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#18343a">'+metadata+'<script type="application/ld+json">'+structured+'</script><link rel="icon" type="image/svg+xml" href="logo.svg"><link rel="stylesheet" href="stil.css"></head><body>\n'+
 '<header class="nav"><a class="brand" href="index.html"><img class="ticket-logo" src="logo.svg" alt="" aria-hidden="true"><span>billettschalter<span class="red">.ch</span><small>Ein Schweizer Bahnarchiv</small></span></a><nav aria-label="Hauptnavigation"><a href="index.html#entwicklung">Zeitreise</a><a href="index.html#archiv">Archiv</a><a href="stationen.html" aria-current="page">Stationen A–Z</a><a href="index.html#bilder">Bilder</a><a href="index.html#hintergrund">Über das Projekt</a></nav></header>\n'+
 '<main id="start" class="station-index"><section class="chapter station-index-intro"><p class="eyebrow">STATIONENARCHIV · SCHWEIZ</p><h1>Billettschalter – Stationen A–Z.</h1><p class="lede">Schliessungsdaten von '+S.length+' erfassten Bahnhöfen und Verkaufsstellen in der Schweiz und im angrenzenden Ausland.</p><p>Diese alphabetische Liste ist auch ohne JavaScript lesbar. Ein Klick auf den Bahnhof öffnet dessen Stationsporträt mit Karte, Quellen und Bildmaterial im interaktiven Archiv. Die Liste enthält dokumentierte Schliessungen und ursprünglich angekündigte Termine; genaue Daten und Zeiträume werden entsprechend gekennzeichnet. Den laufend nach Datum berechneten Status zeigt das interaktive Archiv. Fernsteuerungs- und Umbauangaben sind separat ausgewiesen; ein Fernsteuerungsdatum ist nicht automatisch der Tag der letzten örtlichen Stellwerkbesetzung.</p><p class="scope">Private, nicht vollständige historische Erhebung. Ein fehlender Eintrag ist kein Beleg dafür, dass ein Billettschalter noch betrieben wird.</p><a class="cta" href="index.html#archiv">Interaktives Archiv öffnen</a></section><nav class="station-letters" aria-label="Alphabet">'+links+'</nav><div class="station-letter-grid">'+groupHtml+'</div></main>\n'+
 '<footer><b>billettschalter.ch</b><span>Privates Dokumentationsprojekt von Lars Bärtschi</span><a href="index.html#impressum">Impressum &amp; Datenschutz</a><a href="#start">Nach oben ↑</a></footer></body></html>\n';
 const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>'+origin+'</loc></url>\n  <url><loc>'+canonical+'</loc></url>\n</urlset>\n';
 return {[page]:html,'sitemap.xml':sitemap,'robots.txt':'User-agent: *\nAllow: /\nSitemap: '+origin+'sitemap.xml\n',S,G};
}
const fs=require('fs'),path=require('path');const files=buildStationFiles(__dirname);delete files.S;delete files.G;for(const [n,v] of Object.entries(files))fs.writeFileSync(path.join(__dirname,n),v,'utf8');console.log('Generated stationen.html, sitemap.xml and robots.txt.');
