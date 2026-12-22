(() => {
"use strict";

const $ = s => document.querySelector(s);

const tools = [
["todo","To-do-Liste","Produktivität","Aufgaben organisieren und abhaken.","☑"],
["notes","Notizen","Produktivität","Gedanken speichern.","✎"],
["timer","Timer & Stoppuhr","Produktivität","Countdown mit Start und Pause.","◷"],
["pomodoro","Pomodoro-Timer","Produktivität","Fokusphasen planen.","◉"],
["calendar","Mini-Kalender","Produktivität","Kalenderübersicht anzeigen.","▦"],
["wordcounter","Wortzähler","Text","Wörter und Zeichen zählen.","¶"],
["texteditor","Text-Editor","Text","Texte bearbeiten und kopieren.","▤"],
["textcompare","Textvergleich","Text","Zwei Texte vergleichen.","⇄"],
["lorem","Lorem-Ipsum-Generator","Text","Platzhaltertext erzeugen.","Aa"],
["calculator","Taschenrechner","Mathe","Rechnungen lösen.","＋"],
["percentage","Prozentrechner","Mathe","Prozentwerte berechnen.","%"],
["ruleofthree","Dreisatz-Rechner","Mathe","Proportionale Werte berechnen.","∝"],
["average","Durchschnittsrechner","Mathe","Mittelwerte berechnen.","∑"],
["vat","MwSt-Rechner","Mathe","Netto und Brutto berechnen.","€"],
["converter","Einheiten-Umrechner","Mathe","Einheiten umrechnen.","⇌"],
["bmi","BMI-Rechner","Mathe","BMI berechnen.","⚖"],
["discount","Rabattrechner","Mathe","Rabatte berechnen.","%"],
["json","JSON Formatter","Entwickler","JSON formatieren.","{}"],
["base64","Base64 Encoder","Entwickler","Base64 kodieren und dekodieren.","⇄"],
["url","URL Encoder","Entwickler","URLs kodieren und dekodieren.","↗"],
["hash","SHA-256 Hash","Entwickler","SHA-256-Hash erzeugen.","#"],
["slug","Slug Generator","Entwickler","URL-Slugs erzeugen.","/"],
["uuid","UUID Generator","Entwickler","UUID erzeugen.","⌗"],
["filesize","Dateigrößen-Rechner","Entwickler","Dateigrößen umrechnen.","▤"],
["color","Farb-Konverter","Design","HEX in RGB umwandeln.","◉"],
["qrcode","QR-Code-Generator","Design","QR-Codes erstellen.","▦"],
["gradient","Gradient Generator","Design","Farbverläufe erzeugen.","◒"],
["password","Passwort-Generator","Sicherheit","Passwörter erzeugen.","♙"],
["date","Datumsrechner","Produktivität","Tage zwischen Daten berechnen.","▣"],
["age","Altersrechner","Produktivität","Alter berechnen.","◷"]
];

let activeFilter="all";
let favorites=new Set(JSON.parse(localStorage.getItem("tf-favorites")||"[]"));
let timerId=null;
let timerSeconds=0;

function escapeHTML(s){
 return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function toast(message){
 const el=document.createElement("div");
 el.className="toast";
 el.textContent=message;
 ($("#toastContainer")||document.body).append(el);
 setTimeout(()=>el.remove(),2500);
}

function renderTools(){
 const grid=$("#toolsGrid");
 if(!grid)return;

 const query=($("#toolSearch")?.value||"").toLowerCase();
 const onlyFav=$("#favoritesOnly")?.classList.contains("active");

 const list=tools.filter(t=>
  (activeFilter==="all"||t[2]===activeFilter)&&
  (!onlyFav||favorites.has(t[0]))&&
  t.join(" ").toLowerCase().includes(query)
 );

 grid.innerHTML=list.map(t=>`
 <article class="tool-card">
  <div class="tool-card-top">
   <div class="tool-icon">${t[4]}</div>
   <button class="favorite-button ${favorites.has(t[0])?"active":""}" data-favorite="${t[0]}">${favorites.has(t[0])?"♥":"♡"}</button>
  </div>
  <h3>${t[1]}</h3>
  <p>${t[3]}</p>
  <div class="tool-card-bottom">
   <small>${t[2]}</small>
   <button data-open="${t[0]}">Öffnen ↗</button>
  </div>
 </article>`).join("");

 if($("#visibleToolCount"))$("#visibleToolCount").textContent=`${list.length} von ${tools.length} Werkzeugen`;
 if($("#noResults"))$("#noResults").hidden=list.length>0;
}

function result(html){
 const el=$("#toolResult");
 if(el)el.innerHTML=html;
}

function field(label,id,placeholder="",type="text"){
 return `<label class="tool-label">${label}<input id="${id}" type="${type}" placeholder="${placeholder}"></label>`;
}

function area(label,id,placeholder=""){
 return `<label class="tool-label">${label}<textarea id="${id}" placeholder="${placeholder}"></textarea></label>`;
}

function action(label){
 return `<button class="primary-button" id="runTool">${label}</button>`;
}

function openTool(id){
 const t=tools.find(x=>x[0]===id);
 if(!t)return;

 clearInterval(timerId);
 timerId=null;

 let html="";

 switch(id){

 case "todo":
 html=`<h3>Deine Aufgaben</h3>${field("Neue Aufgabe","todoInput","Aufgabe eingeben")}${action("Hinzufügen")}<ul id="todoList"></ul>`;
 break;

 case "notes":
 html=`<h3>Deine Notizen</h3>${area("Notiz","notesInput","Schreibe hier...")}<button class="primary-button" id="saveNotes">Speichern</button>`;
 break;

 case "timer":
 html=`<h3>Timer</h3>${field("Sekunden","timerInput","60","number")}<div class="big-result" id="timerDisplay">00:00</div><button class="primary-button" id="startTimer">Start</button><button class="secondary-button" id="pauseTimer">Pause</button><button class="secondary-button" id="resetTimer">Reset</button>`;
 break;

 case "pomodoro":
 html=`<h3>Pomodoro</h3><div class="big-result" id="pomoDisplay">25:00</div><button class="primary-button" id="pomoStart">Start</button><button class="secondary-button" id="pomoReset">Reset</button><p>25 Minuten Fokus, danach 5 Minuten Pause.</p>`;
 break;

 case "calendar":
 html=`<h3>Kalender</h3><div id="calendarView"></div>`;
 break;

 case "wordcounter":
 html=`<h3>Text analysieren</h3>${area("Dein Text","wordInput","Text eingeben")}<div id="wordStats" class="stats-grid"></div>`;
 break;

 case "texteditor":
 html=`<h3>Text-Editor</h3>${area("Text","editorInput","Schreibe hier...")}<button class="secondary-button" id="upperText">GROSS</button><button class="secondary-button" id="lowerText">klein</button><button class="secondary-button" id="copyEditor">Kopieren</button>`;
 break;

 case "textcompare":
 html=`<h3>Texte vergleichen</h3>${area("Text A","compareA")}${area("Text B","compareB")}${action("Vergleichen")}${resultBox()}`;
 break;

 case "lorem":
 html=`<h3>Lorem Ipsum</h3>${field("Absätze","loremCount","3","number")}${action("Erstellen")}${area("Ergebnis","loremResult")}`;
 break;

 case "calculator":
 html=`<h3>Taschenrechner</h3>${field("Rechnung","calcInput","(12+8)*3")}${action("Berechnen")}${resultBox()}`;
 break;

 case "percentage":
 html=`<h3>Prozentrechner</h3>${field("Grundwert","percentBase","100","number")}${field("Prozent","percentRate","20","number")}${action("Berechnen")}${resultBox()}`;
 break;

 case "ruleofthree":
 html=`<h3>Dreisatz</h3>${field("Wert A","ruleA","2","number")}${field("Wert B","ruleB","10","number")}${field("Wert C","ruleC","5","number")}${action("Berechnen")}${resultBox()}`;
 break;

 case "average":
 html=`<h3>Durchschnitt</h3>${area("Zahlen","averageInput","10, 20, 30")}${action("Berechnen")}${resultBox()}`;
 break;

 case "vat":
 html=`<h3>MwSt-Rechner</h3>${field("Netto","vatAmount","100","number")}<label class="tool-label">Steuersatz<select id="vatRate"><option value="19">19 %</option><option value="7">7 %</option></select></label>${action("Berechnen")}${resultBox()}`;
 break;

 case "converter":
 html=`<h3>Einheiten umrechnen</h3>${field("Wert","convertValue","1","number")}<select id="convertType"><option value="km-mi">Kilometer → Meilen</option><option value="mi-km">Meilen → Kilometer</option><option value="kg-lb">Kilogramm → Pfund</option><option value="lb-kg">Pfund → Kilogramm</option><option value="cm-in">Zentimeter → Zoll</option><option value="in-cm">Zoll → Zentimeter</option></select>${action("Umrechnen")}${resultBox()}`;
 break;

 case "bmi":
 html=`<h3>BMI-Rechner</h3>${field("Gewicht kg","bmiWeight","70","number")}${field("Größe cm","bmiHeight","175","number")}${action("Berechnen")}${resultBox()}`;
 break;

 case "discount":
 html=`<h3>Rabattrechner</h3>${field("Preis €","discountPrice","100","number")}${field("Rabatt %","discountRate","20","number")}${action("Berechnen")}${resultBox()}`;
 break;

 case "json":
 html=`<h3>JSON Formatter</h3>${area("JSON","jsonInput",'{"name":"ToolForge"}')}${action("Formatieren")}${resultBox()}`;
 break;

 case "base64":
 html=`<h3>Base64</h3>${area("Text","baseInput")}<button class="primary-button" id="baseEncode">Kodieren</button><button class="secondary-button" id="baseDecode">Dekodieren</button>${resultBox()}`;
 break;

 case "url":
 html=`<h3>URL Encoder</h3>${area("Text","urlInput")}<button class="primary-button" id="urlEncode">Kodieren</button><button class="secondary-button" id="urlDecode">Dekodieren</button>${resultBox()}`;
 break;

 case "hash":
 html=`<h3>SHA-256</h3>${area("Text","hashInput")}${action("Hash erzeugen")}${resultBox()}`;
 break;

 case "slug":
 html=`<h3>Slug Generator</h3>${field("Text","slugInput","Mein toller Artikel")}${action("Erzeugen")}${resultBox()}`;
 break;

 case "uuid":
 html=`<h3>UUID Generator</h3>${action("UUID erzeugen")}${resultBox()}`;
 break;

 case "filesize":
 html=`<h3>Dateigrößen-Rechner</h3>${field("Wert","sizeInput","1024","number")}<select id="sizeUnit"><option>Bytes</option><option>KB</option><option>MB</option><option>GB</option></select>${action("Umrechnen")}${resultBox()}`;
 break;

 case "color":
 html=`<h3>Farb-Konverter</h3>${field("HEX-Farbe","colorInput","#6366ff")}${action("Umwandeln")}${resultBox()}`;
 break;

 case "qrcode":
 html=`<h3>QR-Code</h3>${field("Text oder URL","qrInput","https://example.com")}${action("Erstellen")}${resultBox()}`;
 break;

 case "gradient":
 html=`<h3>Gradient Generator</h3><input type="color" id="gradA" value="#6366f1"><input type="color" id="gradB" value="#ec4899">${action("Erstellen")}${resultBox()}`;
 break;

 case "password":
 html=`<h3>Passwort-Generator</h3>${field("Länge","passLength","16","number")}<label><input type="checkbox" id="passSymbols" checked> Sonderzeichen</label>${action("Erzeugen")}${resultBox()}`;
 break;

 case "date":
 html=`<h3>Datumsrechner</h3>${field("Startdatum","dateA","","date")}${field("Enddatum","dateB","","date")}${action("Berechnen")}${resultBox()}`;
 break;

 case "age":
 html=`<h3>Altersrechner</h3>${field("Geburtsdatum","birthDate","","date")}${action("Berechnen")}${resultBox()}`;
 break;
 }

 function resultBox(){return `<div class="tool-result" id="toolResult"></div>`}

 $("#modalTitle").textContent=t[1];
 $("#modalDescription").textContent=t[3];
 $("#modalContent").innerHTML=html;
 $("#toolModal").classList.add("active");
 $("#toolModal").setAttribute("aria-hidden","false");

 connectTool(id);
}

function connectTool(id){
 const bind=(button,fn)=>$("#"+button)?.addEventListener("click",fn);
 const run=fn=>bind("runTool",fn);
 const num=id=>Number($("#"+id)?.value);

 if(id==="todo"){
 let items=JSON.parse(localStorage.getItem("tf-todos")||"[]");
 const draw=()=>{
 $("#todoList").innerHTML=items.map((x,i)=>`<li><label><input type="checkbox" data-done="${i}" ${x.done?"checked":""}>${escapeHTML(x.text)}</label><button data-remove="${i}">✕</button></li>`).join("");
 localStorage.setItem("tf-todos",JSON.stringify(items));
 };
 draw();
 run(()=>{const v=$("#todoInput").value.trim();if(v){items.push({text:v,done:false});$("#todoInput").value="";draw()}});
 $("#todoList").addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(b){items.splice(+b.dataset.remove,1);draw()}});
 $("#todoList").addEventListener("change",e=>{const b=e.target.closest("[data-done]");if(b){items[+b.dataset.done].done=b.checked;draw()}});
 }

 if(id==="notes"){
 $("#notesInput").value=localStorage.getItem("tf-notes")||"";
 bind("saveNotes",()=>{localStorage.setItem("tf-notes",$("#notesInput").value);toast("Gespeichert!")});
 }

 if(id==="wordcounter"){
 const update=()=>{
 const s=$("#wordInput").value.trim();
 $("#wordStats").innerHTML=`
 <div>${s?s.split(/\s+/).length:0}<small>Wörter</small></div>
 <div>${$("#wordInput").value.length}<small>Zeichen</small></div>
 <div>${s?s.split(/[.!?]+/).filter(Boolean).length:0}<small>Sätze</small></div>`;
 };
 $("#wordInput").addEventListener("input",update);
 update();
 }

 if(id==="texteditor"){
 bind("upperText",()=>$("#editorInput").value=$("#editorInput").value.toUpperCase());
 bind("lowerText",()=>$("#editorInput").value=$("#editorInput").value.toLowerCase());
 bind("copyEditor",()=>navigator.clipboard.writeText($("#editorInput").value).then(()=>toast("Kopiert!")));
 }

 if(id==="calendar"){
 const d=new Date();
 const first=(new Date(d.getFullYear(),d.getMonth(),1).getDay()+6)%7;
 const days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
 $("#calendarView").innerHTML=`<h4>${d.toLocaleDateString("de-DE",{month:"long",year:"numeric"})}</h4><div class="calendar-grid">${["Mo","Di","Mi","Do","Fr","Sa","So"].map(x=>`<b>${x}</b>`).join("")}${Array.from({length:first},()=>"<span></span>").join("")}${Array.from({length:days},(_,i)=>`<span>${i+1}</span>`).join("")}</div>`;
 }

 if(id==="textcompare")run(()=>result($("#compareA").value===$("#compareB").value?"Texte sind identisch.":"Texte unterscheiden sich."));

 if(id==="lorem")run(()=>{
 const count=Math.max(1,Math.min(20,num("loremCount")||3));
 $("#loremResult").value=Array.from({length:count},()=>"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.").join("\n\n");
 });

 if(id==="calculator")run(()=>{
 try{
 const s=$("#calcInput").value;
 if(!/^[\d+\-*/().%\s]+$/.test(s))throw Error();
 const v=Function('"use strict";return ('+s+')')();
 if(!Number.isFinite(v))throw Error();
 result("Ergebnis: <b>"+v+"</b>");
 }catch{result("Ungültige Rechnung.");}
 });

 if(id==="percentage")run(()=>result("Ergebnis: <b>"+(num("percentBase")*num("percentRate")/100).toLocaleString("de-DE")+"</b>"));

 if(id==="ruleofthree")run(()=>result("Ergebnis: <b>"+(num("ruleB")*num("ruleC")/num("ruleA")).toLocaleString("de-DE")+"</b>"));

 if(id==="average")run(()=>{
 const a=$("#averageInput").value.split(/[,\s;]+/).filter(Boolean).map(Number);
 if(!a.length||a.some(x=>!Number.isFinite(x)))return result("Bitte gültige Zahlen eingeben.");
 result("Durchschnitt: <b>"+(a.reduce((x,y)=>x+y,0)/a.length).toLocaleString("de-DE")+"</b>");
 });

 if(id==="vat")run(()=>{
 const n=num("vatAmount"),r=num("vatRate");
 result(`Netto: ${n.toFixed(2)} €<br>Brutto: <b>${(n*(1+r/100)).toFixed(2)} €</b><br>MwSt: ${(n*r/100).toFixed(2)} €`);
 });

 if(id==="converter")run(()=>{
 const v=num("convertValue");
 const factors={"km-mi":.621371,"mi-km":1.60934,"kg-lb":2.20462,"lb-kg":.453592,"cm-in":.393701,"in-cm":2.54};
 const k=$("#convertType").value;
 const value=factors[k]?v*factors[k]:v;
 result("Ergebnis: <b>"+value.toLocaleString("de-DE")+"</b>");
 });

 if(id==="bmi")run(()=>{
 const h=num("bmiHeight")/100,w=num("bmiWeight");
 if(h<=0||w<=0)return result("Bitte Werte eingeben.");
 result("BMI: <b>"+(w/(h*h)).toFixed(1)+"</b>");
 });

 if(id==="discount")run(()=>{
 const p=num("discountPrice"),r=num("discountRate");
 result("Neuer Preis: <b>"+(p*(1-r/100)).toFixed(2)+" €</b><br>Du sparst: "+(p*r/100).toFixed(2)+" €");
 });

 if(id==="json")run(()=>{
 try{result("<pre>"+escapeHTML(JSON.stringify(JSON.parse($("#jsonInput").value),null,2))+"</pre>");}
 catch{result("Ungültiges JSON.");}
 });

 if(id==="base64"){
 bind("baseEncode",()=>result(btoa(unescape(encodeURIComponent($("#baseInput").value)))));
 bind("baseDecode",()=>{try{result(escapeHTML(decodeURIComponent(escape(atob($("#baseInput").value)))));}catch{result("Ungültiger Base64-Text.");}});
 }

 if(id==="url"){
 bind("urlEncode",()=>result(escapeHTML(encodeURIComponent($("#urlInput").value))));
 bind("urlDecode",()=>{try{result(escapeHTML(decodeURIComponent($("#urlInput").value)));}catch{result("Ungültiger Text.");}});
 }

 if(id==="hash")run(async()=>{
 if(!crypto.subtle)return result("SHA-256 wird nicht unterstützt.");
 const data=new TextEncoder().encode($("#hashInput").value);
 const hash=await crypto.subtle.digest("SHA-256",data);
 result(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join(""));
 });

 if(id==="slug")run(()=>{
 const s=$("#slugInput").value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ß/g,"ss").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 result(escapeHTML(s));
 });

 if(id==="uuid")run(()=>result(crypto.randomUUID?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)})));

 if(id==="filesize")run(()=>{
 const v=num("sizeInput"),u=$("#sizeUnit").value;
 const factor={Bytes:1,KB:1024,MB:1048576,GB:1073741824};
 result((v*factor[u]).toLocaleString("de-DE")+" Bytes<br>"+(v*factor[u]/1024).toLocaleString("de-DE")+" KB<br>"+(v*factor[u]/1048576).toLocaleString("de-DE")+" MB");
 });

 if(id==="color")run(()=>{
 let c=$("#colorInput").value.trim().replace("#","");
 if(!/^[0-9a-f]{6}$/i.test(c))return result("Bitte eine gültige HEX-Farbe eingeben.");
 result(`HEX: #${c.toUpperCase()}<br>RGB: ${parseInt(c.slice(0,2),16)}, ${parseInt(c.slice(2,4),16)}, ${parseInt(c.slice(4,6),16)}`);
 });

 if(id==="qrcode")run(()=>{
 const v=$("#qrInput").value.trim();
 if(!v)return result("Bitte Text eingeben.");
 result(`<img alt="QR-Code" style="max-width:220px;width:100%" src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(v)}">`);
 });

 if(id==="gradient")run(()=>{
 const css=`linear-gradient(135deg, ${$("#gradA").value}, ${$("#gradB").value})`;
 result(`<div style="height:100px;border-radius:12px;background:${css}"></div><pre>${css}</pre><button id="copyGradient">CSS kopieren</button>`);
 bind("copyGradient",()=>navigator.clipboard.writeText(`background: ${css};`).then(()=>toast("Kopiert!")));
 });

 if(id==="password")run(()=>{
 const length=Math.max(8,Math.min(128,num("passLength")||16));
 const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"+($("#passSymbols").checked?"!@#$%&*_-+=":"");
 const random=new Uint32Array(length);
 crypto.getRandomValues(random);
 let p="";
 for(const n of random)p+=chars[n%chars.length];
 result(`<b>${escapeHTML(p)}</b><br><button id="copyPassword">Kopieren</button>`);
 bind("copyPassword",()=>navigator.clipboard.writeText(p).then(()=>toast("Kopiert!")));
 });

 if(id==="date")run(()=>{
 const a=new Date($("#dateA").value),b=new Date($("#dateB").value);
 if(isNaN(a)||isNaN(b))return result("Bitte beide Daten auswählen.");
 result("Differenz: <b>"+Math.abs(Math.round((b-a)/86400000))+" Tage</b>");
 });

 if(id==="age")run(()=>{
 const d=new Date($("#birthDate").value),n=new Date();
 if(isNaN(d)||d>n)return result("Bitte ein gültiges Geburtsdatum eingeben.");
 let age=n.getFullYear()-d.getFullYear();
 if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))age--;
 result("Alter: <b>"+age+" Jahre</b>");
 });

 if(id==="timer"||id==="pomodoro"){
 let seconds=id==="timer"?0:1500;
 const display=$("#"+(id==="timer"?"timerDisplay":"pomoDisplay"));
 const paint=()=>display.textContent=String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
 const reset=()=>{clearInterval(timerId);timerId=null;seconds=id==="timer"?0:1500;paint()};
 const start=()=>{
 if(timerId)return;
 if(id==="timer"&&seconds===0)seconds=Math.max(1,num("timerInput")||60);
 const end=Date.now()+seconds*1000;
 timerId=setInterval(()=>{
 seconds=Math.max(0,Math.ceil((end-Date.now())/1000));
 paint();
 if(seconds===0){clearInterval(timerId);timerId=null;toast("Zeit abgelaufen!");}
 },250);
 };
 paint();
 bind(id==="timer"?"startTimer":"pomoStart",start);
 bind(id==="timer"?"pauseTimer":"pomoReset",reset);
 if(id==="timer")bind("resetTimer",reset);
 }
}

function resultBox(){return `<div class="tool-result" id="toolResult"></div>`}

function closeTool(){
 clearInterval(timerId);
 timerId=null;
 $("#toolModal")?.classList.remove("active");
 $("#toolModal")?.setAttribute("aria-hidden","true");
 document.body.classList.remove("modal-open");
}

$("#toolFilters")?.addEventListener("click",e=>{
 const b=e.target.closest("[data-filter]");
 if(!b)return;
 activeFilter=b.dataset.filter;
 $("#toolFilters").querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));
 $("#favoritesOnly")?.classList.remove("active");
 renderTools();
});

$("#favoritesOnly")?.addEventListener("click",()=>{
 $("#favoritesOnly").classList.toggle("active");
 renderTools();
});

$("#toolSearch")?.addEventListener("input",renderTools);
$("#sortTools")?.addEventListener("change",renderTools);

$("#clearSearch")?.addEventListener("click",()=>{
 $("#toolSearch").value="";
 renderTools();
});

$("#resetFilters")?.addEventListener("click",()=>{
 $("#toolSearch").value="";
 activeFilter="all";
 renderTools();
});

$("#categories")?.addEventListener("click",e=>{
 const b=e.target.closest("[data-category]");
 if(b){
 activeFilter=b.dataset.category;
 renderTools();
 $("#tools")?.scrollIntoView({behavior:"smooth"});
 }
});

$("#toolsGrid")?.addEventListener("click",e=>{
 const fav=e.target.closest("[data-favorite]");
 if(fav){
 const id=fav.dataset.favorite;
 favorites.has(id)?favorites.delete(id):favorites.add(id);
 localStorage.setItem("tf-favorites",JSON.stringify([...favorites]));
 renderTools();
 return;
 }
 const open=e.target.closest("[data-open]");
 if(open)openTool(open.dataset.open);
});

$("#themeToggle")?.addEventListener("click",()=>{
 document.body.classList.toggle("light");
 localStorage.setItem("tf-theme",document.body.classList.contains("light")?"light":"dark");
});

if(localStorage.getItem("tf-theme")==="light")document.body.classList.add("light");

$("#closeModal")?.addEventListener("click",closeTool);
$("#toolModal")?.addEventListener("click",e=>{if(e.target.id==="toolModal")closeTool()});

document.addEventListener("keydown",e=>{if(e.key==="Escape")closeTool()});

$("#menuToggle")?.addEventListener("click",()=>$(".header")?.classList.toggle("menu-open"));

window.addEventListener("scroll",()=>{
 $("#backToTop")?.classList.toggle("show",window.scrollY>500);
});

$("#backToTop")?.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));

if($("#currentYear"))$("#currentYear").textContent=new Date().getFullYear();

renderTools();

})();
