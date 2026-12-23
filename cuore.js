/* Aspicochi: le regole. Nessun disegno qui dentro, così si provano anche con Node (prove.js).
   Lo stato è un oggetto JSON semplice; il tempo passa solo con avanza(). */
(function (root) {
"use strict";
const NOMI = ["pistacchio","arachide","nocciola","mandorla","castagna","noce","uovo","vongola","cozza","lumaca","riccio di mare","granchio","cocco","tartaruga","Cocchia d'oro","formaggio"];
const DIETA = ["bosco","bosco","bosco","bosco","bosco","bosco","aia","mare","mare","aia","mare","mare","bosco","aia","oro","aia"];
const FASI = ["Brodo", "Gelatina", "Aspichino", "Aspic"];
const FORME = {
  bosco:     { nome: "Aspic del Bosco",      come: "Tanti gusci di terra: dal pistacchio alla noce, e il cocco." },
  mare:      { nome: "Aspic di Mare",        come: "Vongole, cozze, ricci e granchi." },
  aia:       { nome: "Aspic dell'Aia",       come: "Uova, lumache, tartarughe e formaggio." },
  tremolino: { nome: "Aspic Tremolino",      come: "Trascurato da piccolo, ma simpatico lo stesso." },
  oro:       { nome: "Aspic d'Oro",          come: "Una Cocchia d'oro nella pancia. Buona fortuna." }
};
/* i contorni: due per aspic, si vedono nella gelatina e rallentano un bisogno */
const CONTORNI = {
  funghi:    { nome: "Funghi",     dote: "dorme meglio" },
  carote:    { nome: "Carote",     dote: "si annoia di meno" },
  piselli:   { nome: "Piselli",    dote: "resta lucido più a lungo" },
  uovo:      { nome: "Uovo sodo",  dote: "ha fame più tardi" },
  olive:     { nome: "Olive",      dote: "sopporta il caldo" },
  cetrioli:  { nome: "Cetriolini", dote: "si ammala di rado" }
};
const MIN = 60, ORA = 3600, GIORNO = 86400;
const NASCE = [0, 1 * MIN, 45 * MIN, 1 * GIORNO];   // età a cui comincia ogni fase
const BUFFET = 4 * GIORNO;                          // da qui può andare al Gran Buffet
const POSTI = 6;                                    // cocchie in pancia
const DIGESTIONE = 40 * MIN;
const lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));

/* ricetta: {base: tre cocchie da cui si estrae il gel, contorni: due nomi} */
function nuovo(nome, ora, prima, ricetta) {
  const { base, contorni } = ricetta || { base: [0, 0, 0], contorni: [] };
  const dieta = { bosco: 0, mare: 0, aia: 0, oro: 0 };
  for (const r of base) dieta[DIETA[r]] += 8;
  return {
    base, contorni,
    v: 1, nome: String(nome || "Aspic").slice(0, 14), ultimo: ora, eta: 0, fase: 0, forma: null,
    fame: 55, gioia: 70, lustro: 90, sonno: 90, salute: 100,
    temp: 4, manopola: 6, caldo: 0, cambioTempo: 2 * ORA,
    luce: true, dorme: false, malato: false, gelo: false, sciolto: false,
    pancia: [], prossimo: 1, digest: DIGESTIONE, gusci: 0,
    dispensa: prima ? prima.dispensa : [6, 3, 2].concat(Array(13).fill(0)), rifornisce: 30 * MIN,
    dieta, mancanze: 0, giu: {},
    maxUnione: 0, unioni: 0, partite: 0, record: prima ? prima.record : 0,
    generazione: prima ? prima.generazione + 1 : 1, album: prima ? prima.album : {}, muto: prima ? prima.muto : false
  };
}

/* un passo di dt secondi (al massimo un minuto); aggiunge a ev quello che è successo */
function passo(s, dt, rnd, ev) {
  const h = dt / ORA, d = s.dorme, ha = (c, q) => s.contorni.includes(c) ? q : 1;
  s.eta += dt;

  /* il frigorifero: la manopola decide, la giornata ci mette del suo */
  s.cambioTempo -= dt;
  if (s.cambioTempo <= 0) { s.cambioTempo = (2 + rnd() * 3) * ORA; s.caldo = Math.round(rnd() * 50) / 10; ev.push("tempo"); }
  const meta = 10 - s.manopola + s.caldo;
  s.temp += (meta - s.temp) * (1 - Math.exp(-dt / 90));

  /* i bisogni */
  s.fame = lim(s.fame - h * (d ? 4 : 11) * ha("uovo", .75));
  s.gioia = lim(s.gioia - h * ((d ? 2 : 9) * ha("carote", .75) + (s.temp < 1 ? 8 : 0) + (!d && !s.luce ? 6 : 0) + (s.gusci > 3 ? 4 : 0)));
  s.lustro = lim(s.lustro - h * ((d ? 4 : 7) * ha("piselli", .7) + (s.temp > 6.5 ? 10 : 0)));
  s.sonno = lim(s.sonno + h * (d ? (s.luce ? 7 : 14) * ha("funghi", 1.4) : -6));
  if (!d && (s.sonno < 12 || (!s.luce && s.sonno < 88))) { s.dorme = true; ev.push("dorme"); }
  else if (d && (s.sonno >= 100 || (s.luce && s.sonno > 45))) { s.dorme = false; s.luce = true; ev.push("sveglio"); }

  /* la pancia: una cocchia alla volta, e resta il guscio */
  if (s.pancia.length) {
    s.digest -= dt;
    if (s.digest <= 0) { s.pancia.shift(); s.digest = DIGESTIONE; s.gusci = Math.min(8, s.gusci + 1); ev.push("guscio"); }
  }
  /* la spesa: la dispensa non resta mai vuota a lungo */
  s.rifornisce -= dt;
  if (s.rifornisce <= 0) {
    s.rifornisce = 30 * MIN;
    if (s.dispensa.reduce((a, b) => a + b, 0) < 8) { s.dispensa[Math.floor(rnd() * 3)]++; ev.push("spesa"); }
  }

  /* le mancanze: si contano una volta, quando un bisogno finisce a terra */
  for (const k of ["fame", "gioia", "lustro"]) {
    if (s[k] <= 5 && !s.giu[k]) { s.giu[k] = true; s.mancanze++; }
    else if (s[k] > 25) s.giu[k] = false;
  }
  const rischio = (s.gusci >= 5 ? .15 : 0) + (s.salute < 40 ? .2 : 0);
  if (!s.malato && s.fase > 0 && rischio && rnd() < rischio * h * ha("cetrioli", .35)) { s.malato = true; ev.push("malato"); }

  const danno = (s.fame <= 5 ? 2 : 0) + (s.gioia <= 5 ? 1.5 : 0) + (s.lustro <= 5 ? 1 : 0) + (s.temp > 8 ? 3 * ha("olive", .4) : 0) + (s.malato ? 2 : 0);
  s.salute = lim(s.salute + h * (danno ? -danno : 6));
  if (s.salute <= 0) { s.sciolto = true; s.dorme = false; ev.push("sciolto"); return; }

  while (s.fase < 3 && s.eta >= NASCE[s.fase + 1]) {
    s.fase++;
    if (s.fase === 3) { s.forma = scegliForma(s); segna(s); }
    ev.push("cresce");
  }
}
function segna(s) { s.album[s.forma] = (s.album[s.forma] || 0) + 1; }
function scegliForma(s) {
  if (s.dieta.oro) return "oro";
  if (s.mancanze >= 4) return "tremolino";
  return ["bosco", "mare", "aia"].reduce((a, b) => s.dieta[b] > s.dieta[a] ? b : a);
}

/* porta lo stato all'ora indicata (secondi); vale anche per le assenze lunghe */
function avanza(s, ora, rnd = Math.random) {
  const ev = [];
  let dt = Math.max(0, ora - s.ultimo);
  s.ultimo = ora;
  if (s.gelo || s.sciolto) return ev;
  dt = Math.min(dt, 14 * GIORNO);
  while (dt > 0 && !s.sciolto) { const p = Math.min(MIN, dt); passo(s, p, rnd, ev); dt -= p; }
  return ev;
}

/* ---------- le azioni: rispondono {ok, dice} ---------- */
const no = dice => ({ ok: false, dice });
const si = (dice, altro) => Object.assign({ ok: true, dice }, altro);
function libero(s) {
  if (s.sciolto) return no("Qui c'è solo brodo.");
  if (s.gelo) return no("È nel congelatore: prima va scongelato.");
  if (s.dorme) return no("Dorme. Accendi la luce per svegliarlo.");
  return null;
}
function mangia(s, r) {
  const b = libero(s); if (b) return b;
  if (!s.dispensa[r]) return no("Questa cocchia è finita.");
  if (s.malato) return no("Non ha fame: gli serve il prezzemolo.");
  const uguale = s.pancia.some(p => p.r === r) && r < 14;
  if (s.pancia.length >= POSTI && !uguale) return no("La pancia è piena. Ci sta solo una cocchia uguale a una che ha già.");
  if (s.fame >= 97 && !uguale) return no("È sazio. Magari una cocchia che si unisce…");
  s.dispensa[r]--;
  if (!s.pancia.length) s.digest = DIGESTIONE;
  s.pancia.push({ id: s.prossimo++, r });
  s.fame = lim(s.fame + 10 + r * 3);
  s.gioia = lim(s.gioia + 2);
  s.dieta[DIETA[r]] += 1 + r;
  return si(uguale ? "Due uguali: si uniscono." : "Gnam. " + NOMI[r][0].toUpperCase() + NOMI[r].slice(1) + ".");
}
/* L'unione: due cocchie uguali in pancia ne fanno una del rango dopo. Una per chiamata. */
function unisci(s) {
  for (let i = 0; i < s.pancia.length; i++) for (let j = i + 1; j < s.pancia.length; j++) {
    const a = s.pancia[i], b = s.pancia[j];
    if (a.r !== b.r || a.r >= 14) continue;
    const c = { id: s.prossimo++, r: a.r + 1 };
    s.pancia.splice(j, 1); s.pancia.splice(i, 1); s.pancia.push(c);
    s.unioni++; s.maxUnione = Math.max(s.maxUnione, c.r);
    s.gioia = lim(s.gioia + 8 + c.r); s.fame = lim(s.fame + 3);
    s.dieta[DIETA[c.r]] += 1 + c.r;
    if (c.r === 14 && s.fase === 3 && s.forma !== "oro") { s.forma = "oro"; segna(s); }
    return { da: [a.id, b.id], a: c };
  }
  return null;
}
function lucida(s, q = 18) {
  const b = libero(s); if (b) return b;
  const prima = s.lustro;
  s.lustro = lim(s.lustro + q); s.gioia = lim(s.gioia + q / 9);
  if (s.gusci) { s.gusci--; return si("Via un guscio dal ripiano."); }
  return si(prima >= 99 ? "Ti ci puoi già specchiare." : "Che lucentezza.");
}
function luce(s) {
  if (s.sciolto || s.gelo) return libero(s);
  s.luce = !s.luce;
  if (s.luce) { const d = s.dorme; s.dorme = false; if (d && s.sonno < 70) s.gioia = lim(s.gioia - 6); return si(d ? "Sveglio. Più o meno." : "Luce."); }
  return si(s.sonno < 88 ? "Buonanotte." : "Al buio, ma non ha sonno.");
}
function cura(s) {
  const b = libero(s); if (b) return b;
  if (!s.malato) return no("Sta bene, il prezzemolo non serve.");
  s.malato = false; s.salute = lim(s.salute + 25); return si("Un ciuffo di prezzemolo ed è come nuovo.");
}
function congela(s) {
  if (s.sciolto) return no("Qui c'è solo brodo.");
  s.gelo = !s.gelo; return si(s.gelo ? "Nel congelatore il tempo si ferma. Buon viaggio." : "Scongelato. Dov'eravamo?");
}
function puoGiocare(s) {
  const b = libero(s); if (b) return b;
  if (s.fase === 0) return no("È ancora brodo: aspetta che si rapprenda.");
  if (s.malato) return no("Non se la sente: gli serve il prezzemolo.");
  if (s.sonno < 15) return no("È troppo stanco per giocare.");
  return si("");
}
/* fine del gioco: la pila di cocchie va in dispensa */
function incassa(s, pila) {
  for (const r of pila) s.dispensa[r] = Math.min(99, s.dispensa[r] + 1);
  const punti = pila.reduce((a, r) => a + 2 ** r, 0), nuovoRecord = punti > s.record;
  s.record = Math.max(s.record, punti); s.partite++;
  s.gioia = lim(s.gioia + 22); s.sonno = lim(s.sonno - 5); s.fame = lim(s.fame - 4);
  return { punti, nuovoRecord };
}
/* quello che gli serve di più adesso, in parole sue */
function pensiero(s) {
  if (s.sciolto) return "";
  if (s.gelo) return "Brrr. Tempo fermo.";
  if (s.dorme) return s.luce ? "Dorme, ma con la luce accesa riposa a metà." : "Dorme. Zitti, trema appena.";
  if (s.malato) return "Mi sento sfatto. C'è del prezzemolo?";
  if (s.temp > 7) return "Fa caldo. Mi sto sciogliendo!";
  if (s.temp < 1) return "Che gelo. Alza un po' la temperatura.";
  if (s.fame < 25) return "Ho un buco nella gelatina. Cocchie?";
  if (s.gusci > 3) return "Quanti gusci sul ripiano…";
  if (s.sonno < 25) return "Ho gli occhi pesanti. Spegni la luce?";
  if (s.lustro < 25) return "Sono tutto appannato. Una lucidata?";
  if (s.gioia < 25) return "Mi annoio. Giochiamo?";
  if (s.fase === 0) return "Glu glu. Mi sto rapprendendo.";
  return s.gioia > 75 ? "Tremo di contentezza." : "Sto fresco e tranquillo.";
}
const chiama = s => !s.sciolto && !s.gelo && !s.dorme && (s.malato || s.temp > 7 || s.temp < 1 || s.fame < 25 || s.sonno < 25 || s.lustro < 25 || s.gioia < 25 || s.gusci > 3);

const C = { NOMI, CONTORNI, FASI, FORME, POSTI, BUFFET, NASCE, nuovo, avanza, mangia, unisci, lucida, luce, cura, congela, puoGiocare, incassa, pensiero, chiama };
if (typeof module !== "undefined") module.exports = C; else root.Cuore = C;
})(typeof self !== "undefined" ? self : this);
