(() => {
"use strict";
const tools = [
["todo","To-do-Liste","Produktivität","Aufgaben organisieren und abhaken.","☑"],
["notes","Notizen","Produktivität","Gedanken direkt im Browser festhalten.","✎"],
["timer","Timer & Stoppuhr","Produktivität","Countdown mit Start und Pause.","◷"],
["pomodoro","Pomodoro-Timer","Produktivität","Fokusphasen mit kurzen Pausen.","◉"],
["calendar","Mini-Kalender","Produktivität","Datum und Kalenderübersicht anzeigen.","▦"],
["wordcounter","Wortzähler","Text","Wörter, Zeichen und Sätze zählen.","¶"],
["texteditor","Text-Editor","Text","Text schreiben, umwandeln und kopieren.","▤"],
["textcompare","Textvergleich","Text","Zwei Texte auf Gleichheit prüfen.","⇄"],
["lorem","Lorem-Ipsum-Generator","Text","Platzhaltertext erzeugen.","Aa"],
["calculator","Taschenrechner","Mathe","Mathematische Ausdrücke berechnen.","＋"],
["percentage","Prozentrechner","Mathe","Prozentwert aus Grundwert berechnen.","%"],
["ruleofthree","Dreisatz-Rechner","Mathe","Proportionale Werte berechnen.","∝"],
["average","Durchschnittsrechner","Mathe","Mittelwert aus mehreren Zahlen berechnen.","∑"],
["vat","MwSt-Rechner","Mathe","Netto, Brutto und Steuer berechnen.","€"],
["converter","Einheiten-Umrechner","Mathe","Längen, Gewichte und Temperaturen umrechnen.","⇌"],
["bmi","BMI-Rechner","Mathe","BMI als grobe Kennzahl berechnen.","⚖"],
["discount","Rabattrechner","Mathe","Rabatt und Endpreis berechnen.","%"],
["json","JSON Formatter","Entwickler","JSON lesbar formatieren und validieren.","{}"],
["base64","Base64 Encoder","Entwickler","Text in Base64 kodieren und dekodieren.","⇄"],
["url","URL Encoder","Entwickler","URL-Text kodieren und dekodieren.","↗"],
["hash","SHA-256 Hash","Entwickler","SHA-256-Hash aus Text erzeugen.","#"],
["slug","Slug Generator","Entwickler","SEO-freundliche URL-Slugs erzeugen.","/"],
["uuid","UUID Generator","Entwickler","Eindeutige UUID erzeugen.","⌗"],
["filesize","Dateigrößen-Rechner","Entwickler","KB, MB und GB umrechnen.","▤"],
["color","Farb-Konverter","Design","HEX-Farben in RGB umwandeln.","◉"],
["qrcode","QR-Code-Generator","Design","QR-Code für Text oder URL erstellen.","▦"],
["gradient","Gradient Generator","Design","CSS-Farbverlauf erzeugen.","◒"],
["password","Passwort-Generator","Sicherheit","Zufälliges starkes Passwort erzeugen.","♙"],
["date","Datumsrechner","Produktivität","Tage zwischen zwei Daten berechnen.","▣"],
["age","Altersrechner","Produktivität","Alter anhand des Geburtsdatums berechnen.","◷"]
];
const $ = s => document.querySelector(s);
const grid=$("#toolsGrid"), modal=$("#toolModal"), content=$("#modalContent");
let activeFilter="all", favorites=new Set(JSON.parse(localStorage.getItem("tf-favorites")||"[]")), timerId=null, timerRemaining=0, timerEnd=0;
const descriptions=Object.fromEntries(tools.map(t=>[t[0],t[3]]));
function toast(message){const el=document.createElement("div");el.className="toast";el.textContent=message;$("#toastContainer").append(el);setTimeout(()=>el.remove(),2400)}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderTools(){
 const q=$("#toolSearch").value.trim().toLocaleLowerCase("de"), sort=$("#sortTools").value;
 let list=tools.filter(t=>(activeFilter==="all"||t[2]===activeFilter)&&(!$("#favoritesOnly").classList.contains("active")||favorites.has(t[0]))&&(t[1]+" "+t[2]+" "+t[3]).toLocaleLowerCase("de").includes(q));
 if(sort==="az")list.sort((a,b)=>a[1].localeCompare(b[1],"de"));
 if(sort==="za")list.sort((a,b)=>b[1].localeCompare(a[1],"de"));
 if(sort==="favorites")list.sort((a,b)=>Number(favorites.has(b[0]))-Number(favorites.has(a[0])));
 grid.innerHTML=list.map((t,i)=>`<article class="tool-card" style="animation-delay:${Math.min(i*25,250)}ms"><div class="tool-card-top"><div class="tool-icon">${t[4]}</div><button class="favorite-button ${favorites.has(t[0])?"active":""}" data-favorite="${t[0]}" aria-label="Favorit umschalten">${favorites.has(t[0])?"♥":"♡"}</button></div><h3>${t[1]}</h3><p>${t[3]}</p><div class="tool-card-bottom"><small>${t[2]}</small><button data-open="${t[0]}">Öffnen ↗</button></div></article>`).join("");
 $("#visibleToolCount").textContent=`${list.length} von ${tools.length} Werkzeugen`;
 $("#noResults").hidden=list.length!==0;
}
function setFilter(filter){activeFilter=filter;$("#toolFilters").querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("active",b.dataset.filter===filter));$("#favoritesOnly").classList.remove("active");renderTools()}
$("#toolFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(b)setFilter(b.dataset.filter)});
$("#favoritesOnly").addEventListener("click",()=>{$("#favoritesOnly").classList.toggle("active");renderTools()});
$("#toolSearch").addEventListener("input",renderTools);$("#sortTools").addEventListener("change",renderTools);
$("#clearSearch").addEventListener("click",()=>{$("#toolSearch").value="";renderTools()});
$("#resetFilters").addEventListener("click",()=>{$("#toolSearch").value="";setFilter("all")});
$("#categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(b){setFilter(b.dataset.category);$("#tools").scrollIntoView({behavior:"smooth"})}});
grid.addEventListener("click",e=>{const fav=e.target.closest("[data-favorite]");if(fav){const id=fav.dataset.favorite;favorites.has(id)?favorites.delete(id):favorites.add(id);localStorage.setItem("tf-favorites",JSON.stringify([...favorites]));renderTools();return}const open=e.target.closest("[data-open]");if(open)openTool(open.dataset.open)});
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("tf-theme",document.body.classList.contains("light")?"light":"dark")});
if(localStorage.getItem("tf-theme")==="light")document.body.classList.add("light");
$("#currentYear").textContent=new Date().getFullYear();
$("#menuToggle").addEventListener("click",()=>$(".header").classList.toggle("menu-open"));
window.addEventListener("scroll",()=>$("#backToTop").classList.toggle("show",window.scrollY>500));
$("#backToTop").addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
