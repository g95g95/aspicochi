/* Aspicochi: l'interfaccia. Lega le regole (cuore.js) al disegno (disegno.js). */
(function () {
"use strict";
const C = window.Cuore, D = window.Disegno, Art = window.CocchiaArt, $ = id => document.getElementById(id);
const CHIAVE = "aspicochi.v1", adesso = () => Date.now() / 1000;
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
const esc = t => String(t).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const maiusc = t => t[0].toUpperCase() + t.slice(1);
let s = null, gioco = null, ricetta = null;

/* ---------- memoria ---------- */
function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(s)); } catch (e) {} }
function carica() { try { const x = JSON.parse(localStorage.getItem(CHIAVE)); if (x && x.v === 1 && Array.isArray(x.base)) return x; } catch (e) {} return null; }

/* ---------- suoni ---------- */
let ac = null;
function nota(f, d, ritardo, tipo, f2) {
  if (s && s.muto) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime + (ritardo || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .03);
  } catch (e) {}
}
const suono = {
  gnam: () => { nota(190, .16, 0, "sine", 90); nota(260, .14, .13, "sine", 120); },
  unione: r => { const b = 330 * Math.pow(1.06, r); nota(b, .16); nota(b * 1.25, .16, .08); nota(b * 1.5, .3, .16); },
  no: () => nota(170, .2, 0, "triangle", 120), bloop: () => nota(300, .18, 0, "sine", 520), clic: () => nota(520, .07, 0, "triangle"),
  cresce: () => [392, 494, 587, 784].forEach((f, i) => nota(f, .3, i * .12)), giu: () => [330, 262, 196].forEach((f, i) => nota(f, .4, i * .2, "triangle"))
};

/* ---------- la voce ---------- */
let detto = "", finoA = 0;
function di(t, sec) { detto = t; finoA = performance.now() + (sec || 2.6) * 1000; }
function fai(r) { if (r.dice) di(r.dice); if (!r.ok) suono.no(); salva(); mostra(); return r.ok; }

/* ---------- pannello ---------- */
const BARRE = [["fame", "Pancia"], ["gioia", "Allegria"], ["lustro", "Lucido"], ["sonno", "Energia"]];
$("barre").innerHTML = BARRE.map(([k, n]) => `<div class="b" id="b-${k}" role="meter" aria-label="${n}" aria-valuemin="0" aria-valuemax="100">${n}<i></i></div>`).join("");
let firma = "";
function cocchiaBtn(r, quante) {
  const b = document.createElement("button"); b.className = "co"; b.title = maiusc(C.NOMI[r]);
  const c = document.createElement("canvas"); c.width = c.height = 100; Art.paintInto(c, r); b.append(c, C.NOMI[r].split(" di ")[0]);
  if (quante) { const n = document.createElement("b"); n.textContent = quante; b.append(n); b.setAttribute("aria-label", `${C.NOMI[r]}, ne hai ${quante}`); }
  return b;
}
function mostra() {
  if (!s) return;
  for (const [k] of BARRE) { const e = $("b-" + k), v = Math.round(s[k]); e.style.setProperty("--q", v + "%"); e.classList.toggle("giu", v < 25); e.setAttribute("aria-valuenow", v); }
  $("gradi").textContent = Math.round(s.temp) + " °C"; $("gradi").classList.toggle("giu", s.temp > 7 || s.temp < 1);
  if (document.activeElement !== $("manopola")) $("manopola").value = s.manopola;
  $("cura").classList.toggle("serve", s.malato);
  $("luce").textContent = s.luce ? "Spegni" : "Accendi";
  $("audio").setAttribute("aria-pressed", s.muto);
  const nome = s.fase === 3 ? C.FORME[s.forma].nome : C.FASI[s.fase];
  $("chi").textContent = gioco ? "Prendi le cocchie, schiva le cose" : `${s.nome}, ${nome.replace(/^Aspic /, "aspic ").replace(/^(Brodo|Gelatina|Aspichino)$/, x => x.toLowerCase())} · ${quanto(s.eta)}`;
  $("voce").textContent = gioco ? "" : performance.now() < finoA ? detto : C.pensiero(s);
  document.title = (C.chiama(s) ? "(!) " : "") + "Aspicochi";
  for (const id of ["gioca", "lucida", "luce", "cura", "libro", "manopola"]) $(id).disabled = !!gioco;
  const f = s.dispensa.join() + "|" + s.pancia.map(p => p.r) + "|" + !!gioco;
  if (f !== firma) {
    firma = f; const box = $("cocchie"), sx = box.scrollLeft; box.textContent = "";
    s.dispensa.forEach((n, r) => { if (!n) return; const b = cocchiaBtn(r, n); b.disabled = !!gioco; b.classList.toggle("pari", r < 14 && s.pancia.some(p => p.r === r)); b.onclick = () => nutri(r); box.append(b); });
    if (!box.children.length) { const p = document.createElement("p"); p.textContent = "Cassetto vuoto. Gioca per raccogliere cocchie, oppure aspetta la spesa: ne arriva una ogni mezz'ora."; box.append(p); }
    box.scrollLeft = sx;
  }
}
function quanto(t) { return t < 3600 ? Math.floor(t / 60) + " min" : t < 7200 ? "1 ora" : t < 86400 ? Math.floor(t / 3600) + " ore" : t < 172800 ? "1 giorno" : Math.floor(t / 86400) + " giorni"; }

/* ---------- scena ---------- */
const cv = $("scena"), g = cv.getContext("2d"); let W = 0, H = 0, dpr = 1;
const misura = new ResizeObserver(() => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; });
misura.observe(cv);
const m = { lean: 0, leanV: 0, sq: 0, sqV: 0, bocca: 0, chiusi: 0, prossimoBattito: 2, salto: 5, festa: 0, buio: 0, geom: null };
const pancia = new Map(), voli = []; let scintille = [], unire = 0;
function trema(k) { if (calmo) k *= .3; m.leanV += (Math.random() < .5 ? -1 : 1) * k * 2.4; m.sqV += k * 2; }
function sincronizzaPancia(dt) {
  const vivi = new Set();
  for (const p of s.pancia) {
    vivi.add(p.id); if (voli.some(v => v.id === p.id)) continue;
    let q = pancia.get(p.id);
    if (!q) { const presi = [...pancia.values()].map(x => x.posto); q = { r: p.r, posto: D.POSTI.findIndex((_, i) => !presi.includes(i)), u: 0, v: .5, k: .3 }; if (q.posto < 0) q.posto = 6; pancia.set(p.id, q); }
    const [u, v] = D.POSTI[q.posto], f = 1 - Math.exp(-dt * 4); q.u += (u - q.u) * f; q.v += (v - q.v) * f; q.k += (1 - q.k) * f * 1.6;
  }
  for (const [id, q] of pancia) if (!vivi.has(id)) { q.k -= dt * 4; if (q.k <= 0) pancia.delete(id); }
}
function umore() { return s.malato ? "male" : m.festa > 0 ? "festa" : C.chiama(s) ? "triste" : "bene"; }
function sprizza(x, y, n, col) { if (calmo) n = 4; for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 40 + Math.random() * 110; scintille.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: .8, col }); } }

function nutri(r) {
  if (!fai(C.mangia(s, r))) return;
  const id = s.pancia[s.pancia.length - 1].id; voli.push({ id, r, t: 0, x: W * (.3 + Math.random() * .4) }); suono.bloop();
}
function scena(dt, t) {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(D.interno(W, H, dpr), 0, 0, W, H);
  /* molle della gelatina */
  m.leanV += (-m.lean * 130 - m.leanV * 4.2) * dt; m.lean += m.leanV * dt; m.sqV += (-m.sq * 190 - m.sqV * 6) * dt; m.sq += m.sqV * dt;
  m.lean = Math.max(-.6, Math.min(.6, m.lean)); m.sq = Math.max(-.22, Math.min(.3, m.sq));
  m.prossimoBattito -= dt; if (m.prossimoBattito < 0) { m.chiusi = .13; m.prossimoBattito = 2 + Math.random() * 3.5; } m.chiusi -= dt; m.festa -= dt;
  m.buio += ((s.luce ? 0 : 1) - m.buio) * Math.min(1, dt * 6);
  if (gioco) { giro(dt, t); return; }
  if (!s.dorme && !s.sciolto && !s.gelo) { m.salto -= dt; if (m.salto < 0) { m.salto = 4 + Math.random() * 5; trema(s.gioia > 60 ? .8 : .35); } }

  const x = W / 2, y = H * .845, sc = Math.min(W * .95, H * .66) * [1, .72, .85, 1][s.fase] * (s.fase === 3 ? .9 : 1);
  const bocche = voli.length ? 1 : 0; m.bocca += (bocche - m.bocca) * Math.min(1, dt * 14);
  if (s.sciolto) D.brodo(g, x, y + H * .03, sc, t, { base: s.base, vuoto: true });
  else if (s.fase === 0) { D.brodo(g, x, y + H * .03, sc * .72, t, { base: s.base, umore: umore(), dorme: s.dorme, chiusi: m.chiusi > 0, bocca: m.bocca }); m.geom = { a: sc * .3, b: sc * .3, bocca: { x, y: y - sc * .2 }, cima: { x, y: y - sc * .4 } }; }
  else {
    D.piatto(g, x, y, sc * .5);
    sincronizzaPancia(dt);
    const respiro = calmo ? 0 : Math.sin(t * (s.dorme ? 1.4 : 2.6)) * .012;
    m.geom = D.aspic(g, { x, y, s: sc, tipo: D.tipo(s), base: s.base, contorni: s.contorni, lean: m.lean + (calmo ? 0 : Math.sin(t * 1.9) * .015), sq: m.sq + respiro, squaglio: Math.max(0, Math.min(1, (s.temp - 6.5) / 3.5)), lustro: s.lustro / 100,
      pancia: [...pancia.values()], umore: umore(), dorme: s.dorme, chiusi: m.chiusi > 0, bocca: m.bocca });
  }
  /* i gusci da portare via */
  for (let i = 0; i < s.gusci; i++) { const p = postoGuscio(i); D.guscio(g, p.x, p.y, p.r, i); }
  /* cocchie in volo verso la bocca */
  for (let i = voli.length - 1; i >= 0; i--) {
    const v = voli[i]; v.t += dt * 2.1; const f = Math.min(1, v.t), b = m.geom.bocca, R = 24 * (1 - .35 * f);
    const px = v.x + (b.x - v.x) * f, py = H + 20 + (b.y - H - 20) * f - Math.sin(f * Math.PI) * H * .22;
    g.save(); g.translate(px, py); g.rotate(f * 5); g.drawImage(Art.sprite(v.r, 48), -R, -R, 2 * R, 2 * R); g.restore();
    if (f >= 1) { voli.splice(i, 1); suono.gnam(); trema(1); m.festa = Math.max(m.festa, .8); unire = .75; }
  }
  /* l'unione, una alla volta */
  if (unire > 0 && !voli.length && (unire -= dt) <= 0) {
    const u = C.unisci(s);
    if (u) {
      const A = pancia.get(u.da[0]), B = pancia.get(u.da[1]); pancia.delete(u.da[0]); pancia.delete(u.da[1]);
      pancia.set(u.a.id, { r: u.a.r, posto: A ? A.posto : 2, u: A && B ? (A.u + B.u) / 2 : 0, v: A && B ? (A.v + B.v) / 2 : .3, k: 1.7 });
      di(`L'unione fa la cocchia: ${C.NOMI[u.a.r]}!`, 3); suono.unione(u.a.r); trema(1.3); m.festa = 2; sprizza(W / 2, y - m.geom.b * .4, 18, "#f5b93b"); unire = .9; salva(); mostra();
    }
  }
  if (m.buio > .02) { const gr = g.createRadialGradient(x, y - sc * .3, sc * .2, x, y - sc * .3, Math.max(W, H) * .75); gr.addColorStop(0, `rgba(14,24,48,${.42 * m.buio})`); gr.addColorStop(1, `rgba(8,14,32,${.86 * m.buio})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  if (s.dorme) { g.fillStyle = "#fff"; g.strokeStyle = "#2b3619"; g.lineWidth = 4; g.lineJoin = "round"; for (let i = 0; i < 3; i++) { const f = (t * .35 + i / 3) % 1; g.globalAlpha = Math.sin(f * Math.PI); g.font = `800 ${14 + f * 16}px Figtree,sans-serif`; const zx = x + m.geom.a * .7 + f * 34, zy = m.geom.cima.y + 14 - f * 44; g.strokeText("z", zx, zy); g.fillText("z", zx, zy); } g.globalAlpha = 1; }
  if (s.gelo) { g.fillStyle = "rgba(190,228,248,.55)"; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; const r = Art.rng(8); for (let i = 0; i < 60; i++) { const px = r() * W, py = (r() * H + (calmo ? 0 : t * (8 + r() * 14))) % H; D.ell(g, px, py, 1.5 + r() * 2, 1.5 + r() * 2); g.fill(); } }
  polvere(dt);
}
function polvere(dt) {
  scintille = scintille.filter(p => (p.t -= dt) > 0);
  for (const p of scintille) { p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = p.col; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, d = k % 2 ? 2 : 6; g.lineTo(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d); } g.fill(); } g.globalAlpha = 1;
}
function postoGuscio(i) { const r = Math.min(15, W * .04), lato = i % 2 ? 1 : -1; return { x: W / 2 + lato * (W * .43 - Math.floor(i / 2) % 2 * r * 2.1), y: H * (.83 + Math.floor(i / 4) * .06), r }; }

/* ---------- toccare, lucidare ---------- */
let dito = null;
const punto = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
cv.addEventListener("pointerdown", e => {
  if (!s) return; const p = punto(e); cv.setPointerCapture(e.pointerId);
  if (gioco) { gioco.meta = p.x; return; }
  for (let i = 0; i < s.gusci; i++) { const q = postoGuscio(i); if (Math.hypot(p.x - q.x, p.y - q.y) < 26) { fai(C.lucida(s, 1)); suono.clic(); return; } }
  dito = { x: p.x, y: p.y, via: 0 };
  if (dentro(p) && !s.dorme) { trema(.6); suono.bloop(); }
});
const dentro = p => m.geom && Math.abs(p.x - W / 2) < m.geom.a * 1.1 && p.y > m.geom.cima.y - 10 && p.y < H * .9;
cv.addEventListener("pointermove", e => {
  const p = punto(e); if (gioco) { if (e.pointerType === "mouse" || e.buttons) gioco.meta = p.x; return; }
  if (!dito || !dentro(p) || s.dorme || s.gelo || s.sciolto) return;
  const d = Math.hypot(p.x - dito.x, p.y - dito.y); m.leanV += (p.x - dito.x) * .02 * (calmo ? .3 : 1); dito.x = p.x; dito.y = p.y; dito.via += d;
  if (dito.via > 90) { dito.via = 0; s.lustro = Math.min(100, s.lustro + 3); s.gioia = Math.min(100, s.gioia + .4); if (Math.random() < .4) sprizza(p.x, p.y, 2, "#fff"); m.festa = .5; mostra(); }
});
for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { if (dito) { dito = null; salva(); } });

/* ---------- il gioco: la pila di cocchie sulla testa ---------- */
const COSE = [0, 2, 3, 5, 7];   // inanimate: sasso, bottone, tappo, sasso di fiume, boccia
function comincia() {
  if (!fai(C.puoGiocare(s))) return;
  gioco = { x: W / 2, meta: W / 2, t: 30, cade: [], prossima: .4, pila: [], tasti: 0, urto: 0 }; $("punti").hidden = false; cv.focus({ preventScroll: true }); suono.cresce(); mostra();
}
function giro(dt, t) {
  const G = gioco, y = H * .93, sc = Math.min(W * .6, H * .4); G.t -= dt; G.urto -= dt;
  if (G.tasti) G.meta = G.x + G.tasti * 90;
  const a = sc * .36, px = G.x; G.x += (Math.max(a, Math.min(W - a, G.meta)) - G.x) * Math.min(1, dt * 11); m.leanV -= (G.x - px) * .05 * (calmo ? .3 : 1);
  G.prossima -= dt;
  if (G.prossima <= 0 && G.t > 1.4) {
    G.prossima = .42 + Math.random() * .3; const cosa = Math.random() < .24, top = G.pila[G.pila.length - 1];
    let r = Math.floor(Math.pow(Math.random(), 1.7) * (3 + s.fase)); if (top != null && top < 14 && Math.random() < .3) r = top; if (Math.random() < .015) r = 15;
    G.cade.push({ x: 26 + Math.random() * (W - 52), y: -30, v: H * (.42 + Math.random() * .16 + (30 - G.t) * .006), r: cosa ? COSE[Math.floor(Math.random() * COSE.length)] : r, cosa, rot: 0 });
  }
  const q = D.aspic(g, { x: G.x, y, s: sc, tipo: D.tipo(s), base: s.base, contorni: s.contorni, lean: m.lean, sq: m.sq, lustro: s.lustro / 100, umore: G.urto > 0 ? "triste" : "festa" });
  const R = Math.max(13, H * .036), cima = i => ({ x: q.cima.x + m.lean * i * 9, y: q.cima.y - R * .8 - i * R * 1.55 });
  G.pila.forEach((r, i) => { const c = cima(i); g.drawImage(Art.sprite(r, 40), c.x - R, c.y - R, 2 * R, 2 * R); });
  const c = cima(G.pila.length);
  for (let i = G.cade.length - 1; i >= 0; i--) {
    const o = G.cade[i], py = o.y; o.y += o.v * dt; o.rot += dt * 2;
    g.save(); g.translate(o.x, o.y); g.rotate(Math.sin(o.rot) * .4);
    if (o.cosa) { D.ell(g, 0, 0, 24, 24); g.fillStyle = "rgba(200,64,42,.3)"; g.fill(); }
    g.drawImage(Art.sprite(o.r, 44, o.cosa ? { set: "i" } : {}), -20, -20, 40, 40); g.restore();
    if (py <= c.y + 14 && o.y >= c.y - 14 && Math.abs(o.x - c.x) < a * .75 + 14) {
      G.cade.splice(i, 1);
      if (o.cosa) { G.pila.pop(); G.urto = .8; suono.no(); trema(1.2); }
      else {
        G.pila.push(o.r); let u = false;
        while (G.pila.length > 1) { const n = G.pila.length, z = G.pila[n - 1]; if (z !== G.pila[n - 2] || z >= 14) break; G.pila.splice(n - 2, 2, z + 1); u = true; suono.unione(z + 1); sprizza(o.x, o.y, 9, "#f5b93b"); }
        if (!u) suono.bloop(); trema(.5); if (G.pila.length > 7) G.pila.shift();
      }
      break;
    }
    if (o.y > H + 40) G.cade.splice(i, 1);
  }
  polvere(dt); $("punti").textContent = Math.max(0, Math.ceil(G.t));
  if (G.t <= 0) fine();
}
function fine() {
  const pila = gioco.pila; gioco = null; $("punti").hidden = true; const r = C.incassa(s, pila); m.festa = 2; salva(); mostra(); suono.cresce();
  carta(`<h2>${pila.length ? "Che pila!" : "Tutte per terra"}</h2><p class="num">${r.punti}</p><p>${r.nuovoRecord ? "Record nuovo." : "Record: " + s.record + "."} ${pila.length ? "Queste vanno nel cassetto:" : "Riprova: tocca o trascina per spostarlo sotto le cocchie."}</p><div class="pila"></div><div class="r"><button id="k-chiudi">Torna in frigo</button><button id="k-ancora" class="forte">Ancora</button></div>`);
  for (const x of pila) { const k = document.createElement("canvas"); k.width = k.height = 96; Art.paintInto(k, x); $("carta").querySelector(".pila").append(k); }
  $("k-chiudi").onclick = chiudi; $("k-ancora").onclick = () => { chiudi(); comincia(); };
}

/* ---------- le carte ---------- */
const K = $("carta");
function carta(html) { K.innerHTML = html; if (!K.open) K.showModal(); K.scrollTop = 0; }
function chiudi() { K.close(); mostra(); }
K.addEventListener("cancel", e => { if (ricetta || (s && s.sciolto)) e.preventDefault(); });

/* la cucina: base, contorno, nome */
function cucina(prima) { ricetta = { passo: 0, base: [], contorni: [], nome: "", prima: prima || null }; passoCucina(); }
function passoCucina() {
  const R = ricetta, tela = '<canvas id="cucina" role="img" aria-label="Quello che stai preparando"></canvas>';
  if (R.passo === 0) {
    carta(`<h2>La base</h2><p>Scegli tre cocchie: da loro si estrae il gel, che ne prende il colore.</p>${tela}<div class="scelte"></div><div class="r"><button id="k-via">Togli l'ultima</button><button id="k-avanti" class="forte">Estrai il gel</button></div>`);
    const box = K.querySelector(".scelte");
    for (let r = 0; r < 16; r++) { if (r === 14) continue; const b = cocchiaBtn(r); b.onclick = () => { if (R.base.length < 3) { R.base.push(r); suono.bloop(); agg(); } else suono.no(); }; box.append(b); }
    const agg = () => { $("k-via").disabled = !R.base.length; $("k-avanti").disabled = R.base.length < 3; }; agg();
    $("k-via").onclick = () => { R.base.pop(); suono.clic(); agg(); };
    $("k-avanti").onclick = () => { R.passo = 1; suono.cresce(); passoCucina(); };
  } else if (R.passo === 1) {
    carta(`<h2>Il contorno</h2><p>Scegline due: restano nella gelatina e gli danno il carattere.</p>${tela}<div class="contorni"></div><div class="r"><button id="k-via">Indietro</button><button id="k-avanti" class="forte">Versa nello stampo</button></div>`);
    const box = K.querySelector(".contorni"), agg = () => { [...box.children].forEach(b => b.setAttribute("aria-pressed", R.contorni.includes(b.value))); $("k-avanti").disabled = R.contorni.length < 2; };
    for (const [k, v] of Object.entries(C.CONTORNI)) {
      const b = document.createElement("button"), c = document.createElement("canvas"), d = document.createElement("div"); b.value = k; c.width = c.height = 80; D.contorno(c.getContext("2d"), k, 40, 40, 32); d.innerHTML = `${v.nome}<span>${v.dote}</span>`; b.append(c, d);
      b.onclick = () => { R.contorni = R.contorni.includes(k) ? R.contorni.filter(z => z !== k) : R.contorni.concat(k).slice(-2); suono.bloop(); agg(); }; box.append(b);
    }
    agg(); $("k-via").onclick = () => { R.passo = 0; passoCucina(); }; $("k-avanti").onclick = () => { R.passo = 2; suono.cresce(); passoCucina(); };
  } else {
    carta(`<h2>Come si chiama?</h2>${tela}<p>Nasce brodo. In un minuto si rapprende, poi cresce: la forma da grande dipende dalla base, da quello che mangia e da come lo tratti.</p><form><input id="k-nome" type="text" maxlength="14" autocomplete="off" aria-label="Nome dell'aspic" placeholder="Per esempio Tremolo"><div class="r"><button type="button" id="k-via">Indietro</button><button class="forte">In frigo</button></div></form>`);
    $("k-nome").value = R.nome; $("k-nome").oninput = e => { R.nome = e.target.value; }; $("k-via").onclick = () => { R.passo = 1; passoCucina(); };
    K.querySelector("form").onsubmit = e => {
      e.preventDefault(); s = C.nuovo(R.nome.trim() || "Tremolo", adesso(), R.prima, { base: R.base, contorni: R.contorni }); ricetta = null; pancia.clear(); voli.length = 0; firma = ""; salva(); chiudi(); suono.cresce();
      di("Piacere. Le cocchie sono nel cassetto qui sotto.", 6); mostra();
    };
  }
}
function disegnaCucina(t) {
  const c = $("cucina"); if (!c || !ricetta || !c.clientWidth) return; const w = c.clientWidth, h = c.clientHeight, k = Math.min(2, devicePixelRatio || 1);
  if (c.width !== Math.round(w * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); } const q = c.getContext("2d"); q.setTransform(k, 0, 0, k, 0, 0); q.clearRect(0, 0, w, h);
  if (ricetta.passo === 0) D.pentola(q, w / 2, h * .8, h * .94, t, ricetta.base);
  else { D.piatto(q, w / 2, h * .86, h * .56); D.aspic(q, { x: w / 2, y: h * .86, s: h * 1.16, tipo: "aspichino", base: ricetta.base, contorni: ricetta.contorni, lean: calmo ? 0 : Math.sin(t * 5) * .03, sq: 0, umore: "bene" }); }
}

/* il ricettario */
function ricettario() {
  const vecchio = s.fase === 3 && s.eta >= C.BUFFET;
  carta(`<h2>${esc(s.nome)}</h2><p>Aspic numero ${s.generazione}, ${quanto(s.eta)}. Salute ${Math.round(s.salute)} su 100.</p>
<p><b>Base:</b> ${s.base.map(r => C.NOMI[r]).join(", ")}. <b>Contorno:</b> ${s.contorni.map(k => C.CONTORNI[k].nome.toLowerCase()).join(" e ")}.</p>
<p><b>Unioni:</b> ${s.unioni}${s.maxUnione ? ", la più grossa " + C.NOMI[s.maxUnione] : ""}. <b>Record di pila:</b> ${s.record}.</p>
<div class="r"><button id="k-gelo">${s.gelo ? "Scongela" : "Metti nel congelatore"}</button>${vecchio ? '<button id="k-buffet" class="forte">Al Gran Buffet</button>' : ""}</div>
<p>${s.gelo ? "Il tempo è fermo." : "Parti per qualche giorno? Nel congelatore il tempo si ferma."}${vecchio ? " Al Gran Buffet va in pensione da ospite d'onore, e tu ne prepari un altro." : ""}</p>
<h3>Come può diventare da grande</h3><div class="forme"></div>
<h3>Come si fa</h3><p>Due cocchie uguali in pancia si uniscono in quella dopo: valgono più allegria e contano di più nella crescita. Nel cassetto, quelle cerchiate di giallo ne trovano una uguale.</p><p>Tienilo tra 1 e 7 gradi: il caldo cambia da solo durante la giornata. Strofinalo per lucidarlo, tocca i gusci vuoti per buttarli, spegni la luce quando ha sonno. Trascurato a lungo, si scioglie.</p>
<div class="r"><button id="k-chiudi" class="forte">Torna in frigo</button></div>`);
  const box = K.querySelector(".forme");
  for (const [k, f] of Object.entries(C.FORME)) {
    const d = document.createElement("div"), c = document.createElement("canvas"), visto = s.album[k]; c.width = c.height = 144; D.aspic(c.getContext("2d"), { x: 72, y: 132, s: 136, tipo: k, base: s.base, contorni: visto ? s.contorni : [], umore: "bene" });
    d.className = visto ? "" : "mai"; const p = document.createElement("p"); p.innerHTML = `<b>${f.nome}</b><span>${f.come}</span>`; d.append(c, p); box.append(d);
  }
  $("k-chiudi").onclick = chiudi; $("k-gelo").onclick = () => { fai(C.congela(s)); chiudi(); };
  if (vecchio) $("k-buffet").onclick = () => cucina(s);
}
function sciolto() {
  gioco = null; $("punti").hidden = true; suono.giu();
  carta(`<h2>${esc(s.nome)} si è sciolto</h2><p>È tornato brodo dopo ${quanto(s.eta)}. Succede: il brodo buono si riusa. Il cassetto e il ricettario restano tuoi.</p><div class="r"><button id="k-nuovo" class="forte">Nuova ricetta</button></div>`);
  $("k-nuovo").onclick = () => cucina(s);
}

/* ---------- eventi delle regole ---------- */
function succede(ev, assente) {
  if (ev.includes("sciolto")) return sciolto();
  if (ev.includes("cresce")) { const n = s.fase === 3 ? C.FORME[s.forma].nome : C.FASI[s.fase]; di(`È cresciuto: ${s.fase === 3 ? n : n.toLowerCase()}!`, 6); m.festa = 4; trema(2); if (!assente) { suono.cresce(); sprizza(W / 2, H * .55, 30, "#f5b93b"); } }
  else if (assente) { if (ev.includes("malato") && s.malato) di("Mentre non c'eri si è ammalato.", 5); else di("Eccoti! Ti aspettavo.", 4); }
  else if (ev.includes("malato")) suono.giu();
  else if (ev.includes("guscio")) di("Digerito. Ecco il guscio.", 4);
  else if (ev.includes("spesa")) di("È arrivata la spesa.", 3);
  else if (ev.includes("tempo") && s.caldo > 3) di("Che afa oggi. Occhio al termostato.", 5);
}

$("gioca").onclick = comincia; $("libro").onclick = ricettario;
$("lucida").onclick = () => { if (fai(C.lucida(s))) { suono.clic(); trema(.4); sprizza(W / 2, H * .55, 8, "#fff"); m.festa = 1; } };
$("luce").onclick = () => { if (fai(C.luce(s))) suono.clic(); };
$("cura").onclick = () => { if (fai(C.cura(s))) { suono.cresce(); sprizza(W / 2, H * .5, 16, "#7fb548"); m.festa = 2; } };
$("audio").onclick = () => { s.muto = !s.muto; salva(); mostra(); if (!s.muto) suono.bloop(); };
$("manopola").oninput = e => { s.manopola = +e.target.value; suono.clic(); salva(); };
addEventListener("keydown", e => { if (!gioco) return; if (e.key === "ArrowLeft") gioco.tasti = -1; else if (e.key === "ArrowRight") gioco.tasti = 1; else return; e.preventDefault(); });
addEventListener("keyup", e => { if (gioco && /^Arrow(Left|Right)$/.test(e.key)) { gioco.tasti = 0; gioco.meta = gioco.x; } });

/* ---------- avvio ---------- */
let ultimoGiro = 0, ultimoTic = 0;
function ciclo(ms) {
  requestAnimationFrame(ciclo); const dt = Math.min(.04, (ms - ultimoGiro) / 1000 || 0); ultimoGiro = ms;
  if (!W) return;
  if (s) {
    if (ms - ultimoTic > 500) {
      ultimoTic = ms; const via = adesso() - s.ultimo, ev = gioco || ricetta ? [] : C.avanza(s, adesso());
      if (ev.length || via > 600) succede(ev, via > 600); if (!unire && !voli.length && !gioco) unire = .01;
      if (!gioco && !ricetta) { salva(); mostra(); }
    }
    scena(dt, ms / 1000);
  } else { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(D.interno(W, H, dpr), 0, 0, W, H); }
  disegnaCucina(ms / 1000);
}
s = carica(); if (s) { if (s.sciolto) sciolto(); mostra(); } else { cucina(); }
requestAnimationFrame(ciclo);
window.Aspicochi = { stato: () => s, metti: x => { Object.assign(s, x); salva(); mostra(); } };   // per le prove
})();
