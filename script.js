
const definitions = [
  ['words','🔢','Wort- und Zeichenzähler','Zähle Wörter, Zeichen und Absätze.','Text'],
  ['case','🔠','Groß- und Kleinschreibung','Verwandle Texte in verschiedene Schreibweisen.','Text'],
  ['reverse','🔄','Text umdrehen','Drehe Zeichen oder Wörter um.','Text'],
  ['remove','🧹','Doppelte Zeilen entfernen','Entferne wiederholte Einträge aus Listen.','Text'],
  ['sort','📋','Listen sortieren','Sortiere Zeilen alphabetisch.','Text'],
  ['spaces','🧽','Leerzeichen entfernen','Bereinige überflüssige Leerzeichen.','Text'],
  ['lines','↕️','Zeilenumbruch entfernen','Verbinde mehrere Zeilen.','Text'],
  ['lorem','📝','Lorem-Ipsum-Generator','Erzeuge Platzhaltertexte.','Text'],
  ['slug','🔗','URL-Slug-Generator','Erzeuge saubere URL-Namen.','Text'],
  ['countlines','📏','Zeilenzähler','Zähle alle Zeilen eines Textes.','Text'],
  ['json','{}','JSON-Formatierer','Formatiere und überprüfe JSON.','Entwickler'],
  ['base64','🔣','Base64-Konverter','Codieren und decodieren.','Entwickler'],
  ['url','🌐','URL-Encoder','Wandle URL-Zeichen um.','Entwickler'],
  ['html','🏷️','HTML-Encoder','Sichere HTML-Sonderzeichen.','Entwickler'],
  ['uuid','🆔','UUID-Generator','Erzeuge eindeutige IDs.','Entwickler'],
  ['timestamp','🕒','Zeitstempel-Konverter','Wandle Unix-Zeitstempel um.','Entwickler'],
  ['hex','🎨','HEX-Farbkonverter','Wandle HEX in RGB um.','Entwickler'],
  ['binary','💾','Binär-Konverter','Wandle Text in Binärzahlen um.','Entwickler'],
  ['morse','📡','Morsecode-Konverter','Übersetze Text in Morsecode.','Entwickler'],
  ['regex','🔍','Regex-Tester','Teste reguläre Ausdrücke.','Entwickler'],
  ['password','🔐','Passwort-Generator','Erzeuge zufällige Passwörter.','Sicherheit'],
  ['strength','🛡️','Passwort-Stärke prüfen','Prüfe ein Passwort lokal.','Sicherheit'],
  ['hash','#️⃣','SHA-256-Generator','Erzeuge einen SHA-256-Hash.','Sicherheit'],
  ['random','🎲','Zufallszahl-Generator','Erzeuge Zufallszahlen in einem Bereich.','Sicherheit'],
  ['coin','🪙','Münzwurf','Wirf eine virtuelle Münze.','Sicherheit'],
  ['dice','🎲','Würfel','Würfle mit einem sechsseitigen Würfel.','Sicherheit'],
  ['shuffle','🔀','Listen-Mischer','Mische die Reihenfolge deiner Liste.','Alltag'],
  ['pick','🎯','Zufallsauswahl','Lass den Zufall aus einer Liste wählen.','Alltag'],
  ['percentage','％','Prozent-Rechner','Berechne Prozentwerte.','Alltag'],
  ['discount','🏷️','Rabatt-Rechner','Berechne reduzierte Preise.','Alltag'],
  ['tip','🍽️','Trinkgeld-Rechner','Berechne Trinkgeld und Gesamtbetrag.','Alltag'],
  ['vat','🧾','Mehrwertsteuer-Rechner','Berechne Netto und Brutto.','Alltag'],
  ['average','📊','Durchschnitts-Rechner','Berechne den Mittelwert von Zahlen.','Alltag'],
  ['age','🎂','Alters-Rechner','Berechne dein Alter.','Alltag'],
  ['date','📅','Tage zwischen Daten','Berechne den Abstand zweier Daten.','Alltag'],
  ['bmi','⚖️','BMI-Rechner','Berechne deinen Body-Mass-Index.','Alltag'],
  ['length','📐','Längen-Umrechner','Rechne Meter, Zentimeter und Kilometer um.','Alltag'],
  ['weight','⚖️','Gewichts-Umrechner','Rechne Gramm, Kilogramm und Pfund um.','Alltag'],
  ['temperature','🌡️','Temperatur-Umrechner','Wandle Celsius und Fahrenheit um.','Alltag'],
  ['storage','💽','Datengrößen-Umrechner','Rechne KB, MB und GB um.','Alltag'],
  ['time','⏱️','Zeit-Umrechner','Wandle Sekunden, Minuten und Stunden um.','Alltag'],
  ['calculator','🧮','Taschenrechner','Berechne einfache Rechenaufgaben.','Alltag'],
  ['loan','🏦','Kreditraten-Rechner','Schätze monatliche Kreditraten.','Alltag'],
  ['fuel','⛽','Spritkosten-Rechner','Berechne Fahrtkosten.','Alltag'],
  ['split','👥','Rechnung aufteilen','Teile Beträge auf mehrere Personen auf.','Alltag'],
  ['budget','💰','Budget-Rechner','Berechne dein verbleibendes Budget.','Alltag'],
  ['imageinfo','🖼️','Bild-Informationen','Zeige Bildgröße und Format an.','Dateien'],
  ['compress','📦','Bild-Kompressor','Verkleinere Bilder lokal im Browser.','Dateien'],
  ['textfile','💾','Text-Datei erstellen','Speichere Text als TXT-Datei.','Dateien'],
  ['csv','📑','CSV-Vorschau','Lies CSV-Dateien direkt im Browser.','Dateien']
].map(x => ({
  id:x[0], emoji:x[1], name:x[2], desc:x[3], cat:x[4]
}));

const categories = ['Alle','Text','Entwickler','Sicherheit','Alltag','Dateien'];
let activeCategory = 'Alle';
let favorites = new Set();
let favoritesOnly = false;
let current = null;

function renderCategories() {
  document.getElementById('categories').innerHTML = categories.map(c =>
    `<button class="chip ${activeCategory===c?'active':''}" onclick="setCategory('${c}')">${c==='Alle'?'✦ ':''}${c}</button>`
  ).join('');
}

function setCategory(c) {
  activeCategory = c;
  favoritesOnly = false;
  renderCategories();
  render();
}

function showFavorites() {
  favoritesOnly = !favoritesOnly;
  activeCategory = 'Alle';
  renderCategories();
  render();
}

function toggleFav(id,e) {
  e.stopPropagation();
  favorites.has(id) ? favorites.delete(id) : favorites.add(id);
  render();
}

function render() {
  const q = document.getElementById('search').value.toLowerCase();
  const list = definitions.filter(t =>
    (activeCategory==='Alle'||t.cat===activeCategory) &&
    (!favoritesOnly||favorites.has(t.id)) &&
    (t.name+' '+t.desc+' '+t.cat).toLowerCase().includes(q)
  );

  document.getElementById('heading').textContent =
    favoritesOnly ? 'Deine Favoriten' :
    activeCategory==='Alle' ? 'Alle Werkzeuge' : activeCategory;

  document.getElementById('count').textContent = list.length+' Werkzeuge';

  document.getElementById('grid').innerHTML = list.length ? list.map(t => `
    <div class="card">
      <div class="cardmain" onclick="openTool('${t.id}')">
        <div class="emoji">${t.emoji}</div>
        <h3>${t.name}</h3>
        <p>${t.desc}</p>
      </div>
      <div class="cardfoot">
        <span class="tag">${t.cat.toUpperCase()}</span>
        <button class="fav ${favorites.has(t.id)?'on':''}" onclick="toggleFav('${t.id}',event)" aria-label="Favorit">${favorites.has(t.id)?'★':'☆'}</button>
      </div>
    </div>
  `).join('') : '<div class="empty">Keine passenden Werkzeuge gefunden.</div>';
}

function closeTool() {
  document.getElementById('modal').classList.remove('open');
}

function openTool(id) {
  current = id;
  const t = definitions.find(x => x.id === id);
  document.getElementById('toolTitle').textContent = t.name;
  document.getElementById('toolBody').innerHTML = makeUI(id);
  document.getElementById('modal').classList.add('open');
}

function area(label='Eingabe',id='a',placeholder='Hier eingeben...') {
  return `<div class="field"><label>${label}</label><textarea id="${id}" placeholder="${placeholder}"></textarea></div>`;
}

function input(label,id,placeholder='',type='text') {
  return `<div class="field"><label>${label}</label><input id="${id}" type="${type}" placeholder="${placeholder}"></div>`;
}

function select(label,id,options) {
  return `<div class="field"><label>${label}</label><select id="${id}">${options.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></div>`;
}

function btn(label,action) {
  return `<button class="primary" onclick="${action}">${label}</button>`;
}

function result() {
  return '<div class="result" id="result"></div>';
}

function buttons(s) {
  return `<div class="actions">${s}</div>`;
}

function fileinput() {
  return '<div class="filebox"><input id="file" type="file"></div>';
}

function makeUI(id) {
  let a = area(), r = result();

  switch(id) {
    case 'words': case 'countlines':
      return a+buttons(btn('Analysieren','runTool()'))+r;
    case 'case':
      return a+buttons(btn('GROSS','runTool(1)')+btn('klein','runTool(2)')+btn('Jeden Anfang groß','runTool(3)')+btn('Satzschreibung','runTool(4)'))+r;
    case 'reverse':
      return a+select('Was umdrehen?','mode',[['chars','Zeichen'],['words','Wörter']])+buttons(btn('Umdrehen','runTool()'))+r;
    case 'remove': case 'sort': case 'spaces': case 'lines': case 'slug': case 'lorem':
      return a+buttons(btn('Ausführen','runTool()'))+r;
    case 'json': case 'base64': case 'url': case 'html': case 'binary': case 'morse':
      return a+buttons(btn('Umwandeln','runTool()')+btn('Kopieren','copyResult()'))+r;
    case 'uuid':
      return buttons(btn('Neue UUID erzeugen','runTool()'))+r;
    case 'timestamp':
      return input('Unix-Zeitstempel (Sekunden)','a','z. B. 1700000000')+buttons(btn('Umwandeln','runTool()')+btn('Aktuelle Zeit','runTool(1)'))+r;
    case 'hex':
      return input('HEX-Farbe','a','#8065ff')+buttons(btn('Umwandeln','runTool()'))+r;
    case 'regex':
      return input('Regulärer Ausdruck','b','^[A-Z]+$')+a+buttons(btn('Testen','runTool()'))+r;
    case 'password':
      return input('Länge','b','20','number')+'<div class="field"><label><input type="checkbox" id="symbols" checked> Sonderzeichen</label></div>'+buttons(btn('Passwort erzeugen','runTool()'))+r;
    case 'strength':
      return input('Passwort','a','Passwort eingeben')+buttons(btn('Prüfen','runTool()'))+r;
    case 'hash':
      return a+buttons(btn('SHA-256 erzeugen','runTool()'))+r;
    case 'random':
      return input('Minimum','a','1','number')+input('Maximum','b','100','number')+buttons(btn('Zufallszahl','runTool()'))+r;
    case 'coin': case 'dice':
      return buttons(btn('Los!','runTool()'))+r;
    case 'shuffle': case 'pick':
      return a+buttons(btn(id==='pick'?'Auswählen':'Mischen','runTool()'))+r;
    case 'percentage':
      return input('Grundwert','a','100','number')+input('Prozent','b','20','number')+buttons(btn('Berechnen','runTool()'))+r;
    case 'discount':
      return input('Originalpreis (€)','a','100','number')+input('Rabatt (%)','b','20','number')+buttons(btn('Rabatt berechnen','runTool()'))+r;
    case 'tip':
      return input('Rechnungsbetrag (€)','a','50','number')+input('Trinkgeld (%)','b','10','number')+input('Personen','c','1','number')+buttons(btn('Berechnen','runTool()'))+r;
    case 'vat':
      return input('Betrag (€)','a','119','number')+input('Steuersatz (%)','b','19','number')+select('Berechnung','mode',[['gross','Brutto aus Netto'],['net','Netto aus Brutto']])+buttons(btn('Berechnen','runTool()'))+r;
    case 'average':
      return a+buttons(btn('Durchschnitt berechnen','runTool()'))+r;
    case 'age':
      return input('Geburtsdatum','a','','date')+buttons(btn('Alter berechnen','runTool()'))+r;
    case 'date':
      return input('Startdatum','a','','date')+input('Enddatum','b','','date')+buttons(btn('Tage berechnen','runTool()'))+r;
    case 'bmi':
      return input('Gewicht (kg)','a','70','number')+input('Größe (cm)','b','175','number')+buttons(btn('BMI berechnen','runTool()'))+r;
    case 'length': case 'weight': case 'storage': case 'time':
      return input('Wert','a','1','number')+select('Von','b',unitOptions(id))+select('Nach','c',unitOptions(id))+buttons(btn('Umrechnen','runTool()'))+r;
    case 'temperature':
      return input('Temperatur','a','20','number')+select('Von','b',[['c','Celsius'],['f','Fahrenheit']])+select('Nach','c',[['c','Celsius'],['f','Fahrenheit']])+buttons(btn('Umrechnen','runTool()'))+r;
    case 'calculator':
      return input('Rechnung','a','(25 + 10) * 2')+buttons(btn('Berechnen','runTool()'))+r+'<p class="hint">Unterstützt Grundrechenarten und Klammern.</p>';
    case 'loan':
      return input('Kreditsumme (€)','a','10000','number')+input('Jahreszins (%)','b','5','number')+input('Laufzeit (Jahre)','c','5','number')+buttons(btn('Rate berechnen','runTool()'))+r;
    case 'fuel':
      return input('Strecke (km)','a','100','number')+input('Verbrauch (Liter/100 km)','b','7','number')+input('Literpreis (€)','c','1.80','number')+buttons(btn('Kosten berechnen','runTool()'))+r;
    case 'split':
      return input('Gesamtbetrag (€)','a','100','number')+input('Personen','b','4','number')+buttons(btn('Aufteilen','runTool()'))+r;
    case 'budget':
      return input('Budget (€)','a','1000','number')+input('Ausgaben (€)','b','350','number')+buttons(btn('Rest berechnen','runTool()'))+r;
    case 'imageinfo': case 'compress':
      return fileinput()+(id==='compress'?input('JPEG-Qualität (0.1–1)','b','0.8','number'):'')+buttons(btn(id==='compress'?'Bild komprimieren':'Informationen anzeigen','runTool()'))+r;
    case 'textfile':
      return a+input('Dateiname','b','mein-text.txt')+buttons(btn('Datei herunterladen','runTool()'))+r;
    case 'csv':
      return fileinput()+buttons(btn('CSV anzeigen','runTool()'))+r;
  }
}

function unitOptions(id) {
  const sets = {
    length:[['m','Meter'],['cm','Zentimeter'],['km','Kilometer'],['mm','Millimeter'],['mi','Meilen'],['ft','Fuß']],
    weight:[['kg','Kilogramm'],['g','Gramm'],['mg','Milligramm'],['lb','Pfund']],
    storage:[['B','Byte'],['KB','Kilobyte'],['MB','Megabyte'],['GB','Gigabyte'],['TB','Terabyte']],
    time:[['s','Sekunden'],['min','Minuten'],['h','Stunden'],['d','Tage']]
  };
  return sets[id];
}

function v(id) {
  return document.getElementById(id)?.value ?? '';
}

function out(s) {
  document.getElementById('result').textContent = String(s);
}

function copyResult() {
  const s = document.getElementById('result')?.textContent || '';
  if (!s) return;
  navigator.clipboard?.writeText(s).then(() => {}).catch(() => {});
}

function num(id) {
  return Number(v(id));
}

function valid(...n) {
  return n.every(Number.isFinite);
}

function runTool(arg) {
  const s = v('a'), n = num('a'), b = num('b'), c = num('c');

  try {
    switch(current) {
      case 'words': {
        const words = s.trim() ? s.trim().split(/\s+/).length : 0;
        out(`Wörter: ${words}\nZeichen: ${s.length}\nOhne Leerzeichen: ${s.replace(/\s/g,'').length}\nZeilen: ${s?s.split(/\r?\n/).length:0}\nSätze: ${(s.match(/[.!?]+/g)||[]).length}`);
        break;
      }
      case 'countlines':
        out('Zeilen: '+(s?s.split(/\r?\n/).length:0));
        break;
      case 'case':
        out([
          s.toUpperCase(),
          s.toLowerCase(),
          s.toLowerCase().replace(/\b\p{L}/gu,x=>x.toUpperCase()),
          s.charAt(0).toUpperCase()+s.slice(1).toLowerCase()
        ][arg-1] ?? s);
        break;
      case 'reverse':
        out(v('mode')==='words'?s.split(/\s+/).reverse().join(' '):[...s].reverse().join(''));
        break;
      case 'remove':
        out([...new Set(s.split(/\r?\n/))].join('\n'));
        break;
      case 'sort':
        out(s.split(/\r?\n/).sort((a,b)=>a.localeCompare(b,'de')).join('\n'));
        break;
      case 'spaces':
        out(s.trim().replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n'));
        break;
      case 'lines':
        out(s.replace(/\s*\n\s*/g,' ').replace(/ {2,}/g,' '));
        break;
      case 'slug':
        out(s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
        break;
      case 'lorem':
        out(('Lorem ipsum dolor sit amet, consectetur adipiscing elit. ').repeat(30).trim());
        break;
      case 'json':
        out(JSON.stringify(JSON.parse(s),null,2));
        break;
      case 'base64':
        out(btoa(unescape(encodeURIComponent(s))));
        break;
      case 'url':
        out(encodeURIComponent(s));
        break;
      case 'html':
        out(s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'));
        break;
      case 'uuid':
        out(crypto.randomUUID());
        break;
      case 'timestamp':
        out(arg===1?Math.floor(Date.now()/1000):new Date(n*1000).toLocaleString('de-DE'));
        break;
      case 'hex': {
        const h = s.replace('#','');
        if (!/^[0-9a-f]{6}$/i.test(h)) throw Error('Bitte eine gültige sechsstellige HEX-Farbe eingeben.');
        const x = parseInt(h,16);
        out(`#${h.toUpperCase()}\nRGB(${x>>16}, ${(x>>8)&255}, ${x&255})`);
        break;
      }
      case 'binary':
        out([...new TextEncoder().encode(s)].map(x=>x.toString(2).padStart(8,'0')).join(' '));
        break;
      case 'morse': {
        const map = {a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..','0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.',' ':'/'};
        out([...s.toLowerCase()].map(x=>map[x]||'?').join(' '));
        break;
      }
      case 'regex': {
        const re = new RegExp(v('b'),'g');
        const matches = s.match(re)||[];
        out(`${matches.length} Treffer\n${matches.join('\n')}`);
        break;
      }
      case 'password': {
        const len = Math.max(4,Math.min(128,Math.floor(b)||20));
        let chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
        if (document.getElementById('symbols').checked) chars += '!@#$%&*+-_?';
        const bytes = crypto.getRandomValues(new Uint32Array(len));
        out([...bytes].map(x=>chars[x%chars.length]).join(''));
        break;
      }
      case 'strength': {
        let score = 0;
        if(s.length>=8) score++;
        if(s.length>=12) score++;
        if(/[a-z]/.test(s)&&/[A-Z]/.test(s)) score++;
        if(/\d/.test(s)) score++;
        if(/[^A-Za-z0-9]/.test(s)) score++;
        out(['Sehr schwach','Schwach','Mittel','Gut','Stark','Sehr stark'][score]+'\nLänge: '+s.length+' Zeichen');
        break;
      }
      case 'hash': {
        crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(h=>out([...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')));
        break;
      }
      case 'random':
        if(!valid(n,b)||n>b) throw Error('Bitte gültige Grenzen eingeben.');
        out(Math.floor(Math.random()*(b-n+1))+n);
        break;
      case 'coin':
        out(Math.random()<.5?'KOPF 🪙':'ZAHL 🪙');
        break;
      case 'dice':
        out('🎲 '+(1+Math.floor(Math.random()*6)));
        break;
      case 'shuffle': {
        const a = s.split(/\r?\n/);
        for(let i=a.length-1;i>0;i--) {
          let j=Math.floor(Math.random()*(i+1));
          [a[i],a[j]]=[a[j],a[i]];
        }
        out(a.join('\n'));
        break;
      }
      case 'pick': {
        const a = s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
        if(!a.length) throw Error('Bitte Einträge eingeben.');
        out('🎯 '+a[Math.floor(Math.random()*a.length)]);
        break;
      }
      case 'percentage':
        if(!valid(n,b)) throw Error('Ungültige Zahlen.');
        out((n*b/100).toLocaleString('de-DE')+' ('+b+' % von '+n+')');
        break;
      case 'discount':
        if(!valid(n,b)) throw Error('Ungültige Zahlen.');
        out(`Rabatt: ${(n*b/100).toFixed(2)} €\nNeuer Preis: ${(n-n*b/100).toFixed(2)} €`);
        break;
      case 'tip':
        if(!valid(n,b,c)||c<=0) throw Error('Bitte gültige Werte eingeben.');
        out(`Trinkgeld: ${(n*b/100).toFixed(2)} €\nGesamt: ${(n*(1+b/100)).toFixed(2)} €\nPro Person: ${(n*(1+b/100)/c).toFixed(2)} €`);
        break;
      case 'vat':
        if(!valid(n,b)||b<0) throw Error('Ungültige Werte.');
        out(v('mode')==='gross'?`Netto: ${n.toFixed(2)} €\nSteuer: ${(n*b/100).toFixed(2)} €\nBrutto: ${(n*(1+b/100)).toFixed(2)} €`:`Netto: ${(n/(1+b/100)).toFixed(2)} €\nSteuer: ${(n-n/(1+b/100)).toFixed(2)} €`);
        break;
      case 'average': {
        const a = s.split(/[,;\s]+/).filter(Boolean).map(Number);
        if(!a.length||!valid(...a)) throw Error('Bitte Zahlen eingeben, getrennt durch Leerzeichen oder Kommas.');
        out('Durchschnitt: '+(a.reduce((x,y)=>x+y,0)/a.length)+'\nAnzahl: '+a.length);
        break;
      }
      case 'age': {
        const d = new Date(s), now = new Date();
        if(!s||isNaN(d)||d>now) throw Error('Ungültiges Geburtsdatum.');
        let y=now.getFullYear()-d.getFullYear();
        if(now.getMonth()<d.getMonth()||(now.getMonth()===d.getMonth()&&now.getDate()<d.getDate())) y--;
        out('Du bist '+y+' Jahre alt.');
        break;
      }
      case 'date': {
        const x=new Date(s),y=new Date(v('b'));
        if(!s||!v('b')||isNaN(x)||isNaN(y)) throw Error('Bitte beide Daten auswählen.');
        out(Math.abs(Math.round((y-x)/86400000))+' Tage');
        break;
      }
      case 'bmi':
        if(!valid(n,b)||n<=0||b<=0) throw Error('Bitte gültige Werte eingeben.');
        out('BMI: '+(n/((b/100)**2)).toFixed(1)+'\nOrientierung für Erwachsene, keine Diagnose.');
        break;
      case 'length': case 'weight': case 'storage': case 'time': {
        const factors = {
          length:{m:1,cm:.01,km:1000,mm:.001,mi:1609.344,ft:.3048},
          weight:{kg:1,g:.001,mg:.000001,lb:.45359237},
          storage:{B:1,KB:1000,MB:1e6,GB:1e9,TB:1e12},
          time:{s:1,min:60,h:3600,d:86400}
        };
        if(!valid(n)) throw Error('Bitte eine Zahl eingeben.');
        out((n*factors[current][v('b')]/factors[current][v('c')]).toLocaleString('de-DE',{maximumFractionDigits:8})+' '+v('c'));
        break;
      }
      case 'temperature': {
        if(!valid(n)) throw Error('Bitte eine Zahl eingeben.');
        let celsius=v('b')==='f'?(n-32)*5/9:n;
        let ans=v('c')==='f'?celsius*9/5+32:celsius;
        out(ans.toFixed(2)+' °'+v('c').toUpperCase());
        break;
      }
      case 'calculator':
        out(safeCalculate(s));
        break;
      case 'loan': {
        if(!valid(n,b,c)||n<0||c<=0) throw Error('Bitte gültige Werte eingeben.');
        const rate=b/1200, months=c*12;
        const payment=rate===0?n/months:n*rate/(1-Math.pow(1+rate,-months));
        out(`Monatliche Rate: ${payment.toFixed(2)} €\nGesamt: ${(payment*months).toFixed(2)} €\nZinsen: ${(payment*months-n).toFixed(2)} €`);
        break;
      }
      case 'fuel':
        if(!valid(n,b,c)) throw Error('Bitte gültige Werte eingeben.');
        out(`Verbrauch: ${(n*b/100).toFixed(2)} Liter\nKosten: ${(n*b/100*c).toFixed(2)} €`);
        break;
      case 'split':
        if(!valid(n,b)||b<=0) throw Error('Bitte gültige Werte eingeben.');
        out('Pro Person: '+(n/b).toFixed(2)+' €');
        break;
      case 'budget':
        if(!valid(n,b)) throw Error('Bitte gültige Werte eingeben.');
        out(`Übrig: ${(n-b).toFixed(2)} €\nVerbraucht: ${(b/n*100).toFixed(1)} %`);
        break;
      case 'textfile': {
        const blob = new Blob([s],{type:'text/plain;charset=utf-8'});
        downloadBlob(blob,v('b')||'text.txt');
        out('Datei erstellt.');
        break;
      }
      case 'imageinfo': case 'compress': case 'csv':
        handleFile();
        break;
    }
  } catch(e) {
    out('Fehler: '+e.message);
  }
}

function safeCalculate(s) {
  if(!/^[0-9+\-*/().%\s]+$/.test(s)) throw Error('Nur Zahlen und Rechenzeichen erlaubt.');
  let i=0;

  function expr() {
    let x=term();
    while(s[i]==='+'||s[i]==='-') {
      let op=s[i++],y=term();
      x=op==='+'?x+y:x-y;
    }
    return x;
  }

  function term() {
    let x=factor();
    while(s[i]==='*'||s[i]==='/'||s[i]==='%') {
      let op=s[i++],y=factor();
      if((op==='/'||op==='%')&&y===0) throw Error('Division durch null.');
      x=op==='*'?x*y:op==='/'?x/y:x%y;
    }
    return x;
  }

  function factor() {
    while(s[i]===' ') i++;
    if(s[i]==='-') {i++;return-factor();}
    if(s[i]==='+') {i++;return factor();}
    if(s[i]==='(') {
      i++;
      let x=expr();
      while(s[i]===' ') i++;
      if(s[i++]!==')') throw Error('Klammer fehlt.');
      return x;
    }
    let start=i;
    while(/[0-9.]/.test(s[i]||'')&&i<s.length) i++;
    if(start===i) throw Error('Ungültige Rechnung.');
    let x=Number(s.slice(start,i));
    if(!Number.isFinite(x)) throw Error('Ungültige Zahl.');
    return x;
  }

  const answer=expr();
  while(s[i]===' ') i++;
  if(i!==s.length||!Number.isFinite(answer)) throw Error('Ungültige Rechnung.');
  return answer;
}

function downloadBlob(blob,name) {
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function handleFile() {
  const f=document.getElementById('file')?.files?.[0];
  if(!f) throw Error('Bitte eine Datei auswählen.');

  if(current==='csv') {
    if(f.size>2e6) throw Error('CSV-Datei ist größer als 2 MB.');
    const reader=new FileReader();
    reader.onload=()=>out(String(reader.result).split(/\r?\n/).slice(0,30).join('\n'));
    reader.readAsText(f);
    return;
  }

  if(!f.type.startsWith('image/')) throw Error('Bitte eine Bilddatei auswählen.');

  const url=URL.createObjectURL(f);
  const img=new Image();

  img.onload=()=>{
    if(current==='imageinfo') {
      out(`Name: ${f.name}\nFormat: ${f.type}\nGröße: ${(f.size/1024).toFixed(1)} KB\nBreite: ${img.width}px\nHöhe: ${img.height}px`);
      URL.revokeObjectURL(url);
      return;
    }

    const canvas=document.createElement('canvas');
    canvas.width=img.width;
    canvas.height=img.height;
    canvas.getContext('2d').drawImage(img,0,0);

    const quality=Math.max(.1,Math.min(1,Number(v('b'))||.8));

    canvas.toBlob(blob=>{
      if(!blob) {
        out('Bild konnte nicht komprimiert werden.');
        URL.revokeObjectURL(url);
        return;
      }

      downloadBlob(blob,'toolforge-komprimiert.jpg');
      out(`Vorher: ${(f.size/1024).toFixed(1)} KB\nNachher: ${(blob.size/1024).toFixed(1)} KB\nKomprimiertes Bild heruntergeladen.`);
      URL.revokeObjectURL(url);
    },'image/jpeg',quality);
  };

  img.onerror=()=>{
    out('Bild konnte nicht gelesen werden.');
    URL.revokeObjectURL(url);
  };

  img.src=url;
}

function toggleTheme() {
  const root=document.documentElement;
  root.dataset.theme=root.dataset.theme==='light'?'dark':'light';
}

renderCategories();
render();
