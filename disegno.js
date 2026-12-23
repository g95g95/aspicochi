/* Aspicochi: il disegno. L'interno del frigorifero e l'aspic di gelatina, tutto a mano su canvas.
   La luce viene sempre dall'alto a sinistra. */
(function () {
"use strict";
const TAU = Math.PI * 2, { sprite, rng } = window.CocchiaArt;
const mix = (a, b, t) => a + (b - a) * t;
const liscio = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
const fondi = (a, b, t) => hex(rgb(a).map((v, i) => mix(v, rgb(b)[i], t)));

/* il gel che si estrae da ogni cocchia */
const GEL = ["#b4c944","#f0c266","#e2973c","#f2b46c","#c9502a","#c98838","#ffdc72","#f59f88","#4f74cc","#f5a02a","#a25fcb","#f25a36","#a96f45","#74b545","#f8c21c","#ffcb35"];
function colori(base) {
  /* la media dei tre, con la tinta ravvivata: mescolando colori lontani verrebbe fango */
  const v = [0, 1, 2].map(i => base.reduce((a, r) => a + rgb(GEL[r])[i], 0) / base.length), alto = Math.max(...v), basso = Math.min(...v);
  const c = hex(v.map(x => mix(95, 236, (x - basso) / Math.max(24, alto - basso)) * .72 + x * .28));
  return [fondi(c, "#fff6cf", .5), c, fondi(c, "#4a1c10", .42)];
}

/* sagome: metà larghezza a ogni altezza h (0 base, 1 cima), più proporzioni; tinta: colore proprio e quanto pesa sul gel */
const cupola = (h, p, q) => Math.pow(Math.max(0, 1 - Math.pow(h, p)), 1 / q);
const SAGOME = {
  gelatina:  { a: .30, b: .46, w: h => mix(1, .9, h) * cupola(h, 9, 3.2), coste: 0 },
  aspichino: { a: .33, b: .56, w: h => mix(1, .86, h) * cupola(h, 3.4, 2.1), coste: 3 },
  bosco:     { a: .37, b: .78, w: h => (1 - .24 * liscio(.42, .52, h)) * cupola(h, 4.5, 2.2), coste: 4 },
  mare:      { a: .42, b: .66, w: h => (.74 + .3 * Math.sin(Math.min(1, h * 1.25) * Math.PI * .62)) * cupola(h, 3, 1.9), coste: 5 },
  aia:       { a: .37, b: .76, w: h => (.86 + .16 * Math.sin(h * Math.PI)) * cupola(h, 2.5, 2), coste: 2 },
  tremolino: { a: .42, b: .54, w: h => (1.02 - .22 * h + .05 * Math.sin(h * 15)) * cupola(h, 3, 2), coste: 0, tinta: ["#b4668f", .45] },
  oro:       { a: .40, b: .84, w: h => (1 - .2 * liscio(.3, .37, h) - .2 * liscio(.6, .67, h)) * cupola(h, 6, 2.4), coste: 4, tinta: ["#f5c02a", .85] }
};
/* dove stanno le cocchie in pancia: u di lato, v in altezza */
const POSTI = [[-.52, .17], [.5, .18], [0, .15], [-.62, .46], [.6, .47], [-.3, .82], [.3, .83]];

function ell(g, x, y, rx, ry, r) { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), r || 0, 0, TAU); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

/* ---------- i contorni, di raggio circa z ---------- */
function contorno(g, c, x, y, z, rot) {
  g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(z, z); g.lineWidth = .12; g.lineJoin = "round";
  if (c === "funghi") {
    g.fillStyle = "#fff3dc"; g.strokeStyle = "#7d5a3a"; g.beginPath(); g.moveTo(-.28, 0); g.lineTo(-.22, .85); g.quadraticCurveTo(0, 1, .22, .85); g.lineTo(.28, 0); g.fill(); g.stroke();
    g.fillStyle = "#c79a6b"; g.beginPath(); g.moveTo(-1, .12); g.bezierCurveTo(-1, -1.1, 1, -1.1, 1, .12); g.quadraticCurveTo(0, .36, -1, .12); g.fill(); g.stroke();
    g.fillStyle = "#ffffff66"; ell(g, -.38, -.4, .24, .14, -.5); g.fill();
  } else if (c === "carote") {
    g.fillStyle = "#f4772c"; g.strokeStyle = "#b34a10"; ell(g, 0, 0, .95, .95); g.fill(); g.stroke(); g.fillStyle = "#ffa552"; ell(g, 0, 0, .45, .45); g.fill();
    g.strokeStyle = "#ffbe7c"; g.lineWidth = .08; for (let i = 0; i < 7; i++) { const t = i / 7 * TAU; g.beginPath(); g.moveTo(Math.cos(t) * .5, Math.sin(t) * .5); g.lineTo(Math.cos(t) * .78, Math.sin(t) * .78); g.stroke(); }
  } else if (c === "piselli") {
    g.strokeStyle = "#47701c"; for (const [a, b] of [[-.45, .3], [.45, .35], [0, -.45]]) { g.fillStyle = "#86b83c"; ell(g, a, b, .5, .5); g.fill(); g.stroke(); g.fillStyle = "#ffffff88"; ell(g, a - .15, b - .17, .13, .1); g.fill(); }
  } else if (c === "uovo") {
    g.fillStyle = "#fffdf4"; g.strokeStyle = "#cfc09a"; ell(g, 0, 0, .85, 1.05); g.fill(); g.stroke(); g.fillStyle = "#f8b52c"; ell(g, 0, .14, .48, .48); g.fill(); g.fillStyle = "#ffffff77"; ell(g, -.15, -.02, .13, .1); g.fill();
  } else if (c === "olive") {
    g.fillStyle = "#7f9638"; g.strokeStyle = "#4a5c1a"; ell(g, 0, 0, 1, .78); g.fill(); g.stroke(); g.fillStyle = "#d84a2c"; ell(g, .52, 0, .26, .26); g.fill(); g.fillStyle = "#ffffff77"; ell(g, -.3, -.34, .26, .13, -.3); g.fill();
  } else if (c === "cetrioli") {
    g.fillStyle = "#5d8f2c"; ell(g, 0, 0, .95, .95); g.fill(); g.fillStyle = "#cfe39a"; ell(g, 0, 0, .78, .78); g.fill(); g.fillStyle = "#f4f6d2"; for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; ell(g, Math.cos(t) * .4, Math.sin(t) * .4, .15, .08, t); g.fill(); }
  }
  g.restore();
}

/* ---------- l'interno del frigorifero, disegnato una volta per misura ---------- */
let sfondo = null, chiave = "";
function interno(W, H, dpr) {
  const k = W + "x" + H + "x" + dpr; if (k === chiave) return sfondo;
  chiave = k; sfondo = document.createElement("canvas"); sfondo.width = W * dpr; sfondo.height = H * dpr;
  const g = sfondo.getContext("2d"); g.scale(dpr, dpr);
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#f6faf3"); gr.addColorStop(1, "#b9d3cd");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const m = W * .07;
  g.fillStyle = "rgba(90,130,128,.20)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(m, 0); g.lineTo(m, H * .8); g.lineTo(0, H); g.fill();
  g.fillStyle = "rgba(60,100,102,.30)"; g.beginPath(); g.moveTo(W, 0); g.lineTo(W - m, 0); g.lineTo(W - m, H * .8); g.lineTo(W, H); g.fill();
  g.strokeStyle = "rgba(80,120,118,.13)"; g.lineWidth = 2;
  for (let y = H * .4; y < H * .76; y += H * .06) { g.beginPath(); g.moveTo(m + 14, y); g.lineTo(W - m - 14, y); g.stroke(); }
  /* ripiano alto, con la roba di casa */
  const y1 = H * .3, u = Math.min(H * .15, W * .19);
  spesa(g, W, y1, u, m);
  g.fillStyle = "rgba(235,250,247,.9)"; g.fillRect(m * .5, y1, W - m, 4); g.fillStyle = "rgba(70,125,122,.45)"; g.fillRect(m * .5, y1 + 4, W - m, 3);
  gr = g.createLinearGradient(0, y1 + 7, 0, y1 + 34); gr.addColorStop(0, "rgba(50,95,95,.22)"); gr.addColorStop(1, "rgba(50,95,95,0)"); g.fillStyle = gr; g.fillRect(m, y1 + 7, W - 2 * m, 27);
  /* ripiano dell'aspic */
  const y2 = H * .8; gr = g.createLinearGradient(0, y2, 0, H * .95);
  gr.addColorStop(0, "#d5e9e4"); gr.addColorStop(1, "#f3fbf7"); g.fillStyle = gr;
  g.beginPath(); g.moveTo(m, y2); g.lineTo(W - m, y2); g.lineTo(W, H * .95); g.lineTo(0, H * .95); g.fill();
  g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 7; g.beginPath(); g.moveTo(W * .2, y2 + 3); g.lineTo(W * .1, H * .945); g.moveTo(W * .27, y2 + 3); g.lineTo(W * .19, H * .945); g.stroke();
  g.fillStyle = "#7fb0aa"; g.fillRect(0, H * .95, W, H * .05); g.fillStyle = "#e9f7f3"; g.fillRect(0, H * .95, W, 3);
  return sfondo;
}
function spesa(g, W, y, u, m) {
  /* vaso di olive */
  let x = m + u * .75, h = u * 1.05, w = u * .8;
  g.fillStyle = "#c8d9a2"; rr(g, x - w / 2, y - h * .82, w, h * .82, 9); g.fill();
  const r = rng(4); for (let i = 0; i < 15; i++) {
    const ox = x + ((i % 4) - 1.5) * w * .235, oy = y - h * .1 - Math.floor(i / 4) * h * .185, s = u * .1;
    g.fillStyle = i % 3 ? "#7d9440" : "#657c30"; ell(g, ox, oy, s * 1.1, s, r() * 3); g.fill(); g.fillStyle = "rgba(255,255,255,.4)"; ell(g, ox - s * .35, oy - s * .35, s * .28, s * .18); g.fill();
  }
  g.fillStyle = "#c8402a"; rr(g, x - w * .47, y - h, w * .94, h * .2, 4); g.fill(); g.fillStyle = "rgba(255,255,255,.45)"; rr(g, x - w * .4, y - h * .74, w * .1, h * .6, 4); g.fill();
  /* bottiglia di latte */
  x = m + u * 1.85; h = u * 1.3; w = u * .46;
  g.fillStyle = "#fffdf6"; g.strokeStyle = "rgba(90,130,128,.35)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * .55); g.quadraticCurveTo(x - w * .22, y - h * .7, x - w * .22, y - h * .92); g.lineTo(x + w * .22, y - h * .92); g.quadraticCurveTo(x + w * .22, y - h * .7, x + w / 2, y - h * .55); g.lineTo(x + w / 2, y); g.fill(); g.stroke();
  g.fillStyle = "#3f7fb5"; rr(g, x - w * .27, y - h, w * .54, h * .11, 3); g.fill(); g.fillRect(x - w / 2, y - h * .4, w, h * .18);
  /* spicchio di formaggio */
  x = W - m - u * .85; w = u * 1.25; h = u * .62;
  g.fillStyle = "#f7cf55"; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * .45); g.lineTo(x + w / 2, y - h * .55); g.lineTo(x + w / 2, y); g.fill();
  g.fillStyle = "#ffe588"; g.beginPath(); g.moveTo(x - w / 2, y - h * .45); g.lineTo(x + w * .3, y - h); g.quadraticCurveTo(x + w / 2, y - h * .85, x + w / 2, y - h * .55); g.fill();
  g.fillStyle = "#dca22c"; ell(g, x - w * .15, y - h * .2, w * .07, h * .1); g.fill(); ell(g, x + w * .2, y - h * .28, w * .1, h * .13); g.fill(); ell(g, x + w * .4, y - h * .1, w * .05, h * .06); g.fill();
}

function piatto(g, x, y, r) {
  g.fillStyle = "rgba(40,80,82,.28)"; ell(g, x + r * .06, y + r * .13, r * 1.06, r * .2); g.fill();
  const gr = g.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, "#ffffff"); gr.addColorStop(.5, "#cfd8dc"); gr.addColorStop(1, "#8b9aa1");
  g.fillStyle = "#7c8b92"; ell(g, x, y + r * .06, r, r * .19); g.fill(); g.fillStyle = gr; ell(g, x, y, r, r * .19); g.fill();
  g.fillStyle = "rgba(110,128,136,.45)"; ell(g, x, y + r * .005, r * .8, r * .13); g.fill();
}

/* ---------- la faccia ---------- */
function faccia(g, s, o) {
  const e = s * .17, ey = -s * .02, ink = "#33160a";
  g.fillStyle = "rgba(238,90,70,.42)"; for (const k of [-1, 1]) { ell(g, k * s * .3, s * .1, s * .075, s * .045); g.fill(); }
  g.strokeStyle = g.fillStyle = ink; g.lineCap = "round"; g.lineWidth = s * .032;
  for (const k of [-1, 1]) {
    const x = k * e;
    if (o.dorme || o.chiusi) { g.beginPath(); g.arc(x, ey - s * .02, s * .055, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
    else if (o.umore === "festa") { g.beginPath(); g.arc(x, ey + s * .03, s * .06, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    else {
      ell(g, x, ey, s * .05, s * .07); g.fill(); g.fillStyle = "#fff"; ell(g, x - s * .016, ey - s * .027, s * .019, s * .023); g.fill(); g.fillStyle = ink;
      if (o.umore === "triste" || o.umore === "male") { g.beginPath(); g.moveTo(x - k * s * .055, ey - s * .125); g.lineTo(x + k * s * .055, ey - s * .092); g.stroke(); }
    }
  }
  const by = s * .115;
  if (o.bocca > .05) { g.fillStyle = "#6b1f14"; ell(g, 0, by + s * .02, s * .075, s * .1 * o.bocca); g.fill(); g.fillStyle = "#ef7d63"; ell(g, 0, by + s * .02 + s * .05 * o.bocca, s * .045, s * .035 * o.bocca); g.fill(); }
  else { g.beginPath();
    if (o.umore === "triste") g.arc(0, by + s * .055, s * .05, 1.2 * Math.PI, 1.8 * Math.PI);
    else if (o.umore === "male") { g.moveTo(-s * .07, by + s * .02); g.quadraticCurveTo(-s * .035, by - s * .02, 0, by + s * .02); g.quadraticCurveTo(s * .035, by + s * .06, s * .07, by + s * .02); }
    else if (o.dorme) g.arc(0, by, s * .025, 0, TAU);
    else g.arc(0, by - s * .025, s * .06, .15 * Math.PI, .85 * Math.PI);
    g.stroke(); }
}

/* ---------- l'aspic ----------
   o: {x, y (base), s, tipo, base, contorni, lean, sq, squaglio 0..1, lustro 0..1, pancia:[{r,u,v,k}], umore, dorme, chiusi, bocca} */
function aspic(g, o) {
  const S = SAGOME[o.tipo], sq = o.sq || 0, m = o.squaglio || 0, lustro = o.lustro == null ? 1 : o.lustro;
  let col = colori(o.base); if (S.tinta) col = col.map((c, i) => fondi(c, i ? i > 1 ? fondi(S.tinta[0], "#4a1c10", .42) : S.tinta[0] : fondi(S.tinta[0], "#fff6cf", .6), S.tinta[1]));
  const a = S.a * o.s * (1 + sq * .5 + m * .16), b = S.b * o.s * (1 - sq - m * .34);
  const largo = h => S.w(h) * a * (1 + m * .14 * Math.pow(1 - h, 3)), piega = h => (o.lean || 0) * h * h * a;
  g.save(); g.translate(o.x, o.y);
  if (m > .05) { g.fillStyle = col[1]; g.globalAlpha = .55; ell(g, 0, 0, a * (1 + m * .55), a * .16); g.fill(); g.globalAlpha = 1; }
  const N = 30, bordo = new Path2D(), riempi = () => g.fillRect(-a * 2, -b * 1.1, a * 4, b * 1.5);
  for (let i = 0; i <= N; i++) { const h = i / N; bordo.lineTo(-largo(h) + piega(h), -h * b); }
  for (let i = N; i >= 0; i--) { const h = i / N; bordo.lineTo(largo(h) + piega(h), -h * b); }
  bordo.quadraticCurveTo(0, a * .24, -largo(0), 0); bordo.closePath();

  g.save(); g.clip(bordo);
  let gr = g.createLinearGradient(-a * .5, -b, a * .5, a * .1);
  gr.addColorStop(0, col[0]); gr.addColorStop(.55, col[1]); gr.addColorStop(1, col[2]);
  g.globalAlpha = .93; g.fillStyle = gr; riempi(); g.globalAlpha = 1;
  gr = g.createRadialGradient(a * .2, -b * .2, 0, a * .2, -b * .2, a); gr.addColorStop(0, "rgba(255,244,190,.5)"); gr.addColorStop(1, "rgba(255,244,190,0)"); g.fillStyle = gr; riempi();
  /* contorni e bollicine nella gelatina */
  const r = rng(17), K = o.contorni || [];
  for (let i = 0; i < 9; i++) { const h = .06 + r() * .84, x = (r() * 2 - 1) * .82 * largo(h) + piega(h), z = a * (.02 + r() * .02); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 1.2; ell(g, x, -h * b, z, z); g.stroke(); }
  [[-.3, .3], [.34, .33], [-.72, .28], [.74, .3], [-.05, .88], [.48, .68], [-.5, .68]].forEach(([u, v], i) => { if (K.length) { g.globalAlpha = .88; contorno(g, K[i % K.length], u * largo(v) + piega(v), -v * b, a * .115, i * 1.3 - 2); } });
  g.globalAlpha = 1;
  /* le cocchie mangiate, sospese */
  for (const p of o.pancia || []) {
    const R = a * (.17 + p.r * .0085) * (p.k == null ? 1 : p.k); if (R < 1) continue;
    const im = sprite(p.r, Math.round(a * .3)), x = p.u * largo(p.v) + piega(p.v), y = -p.v * b;
    g.save(); g.translate(x, y); g.rotate(p.u * .5 + (o.lean || 0) * .5); g.globalAlpha = .92; g.drawImage(im, -R, -R, R * 2, R * 2); g.restore();
  }
  g.fillStyle = col[1]; g.globalAlpha = .18; riempi(); g.globalAlpha = 1;
  /* coste dello stampo */
  for (let i = 0; i < S.coste; i++) {
    const d = ((i + .5) / S.coste * 2 - 1) * .92;
    for (const [dx, c] of [[0, "rgba(255,255,255,.26)"], [.05, "rgba(110,45,0,.16)"]]) {
      g.strokeStyle = c; g.lineWidth = a * .035; g.beginPath();
      for (let k = 0; k <= 20; k++) { const h = k / 20 * .97; g.lineTo((d + dx) * largo(h) + piega(h), -h * b + a * .1 * (1 - d * d) * (1 - h)); } g.stroke();
    }
  }
  /* ombra a destra, bordo di luce a sinistra */
  g.strokeStyle = col[2]; g.globalAlpha = .38; g.lineWidth = a * .22; g.beginPath(); for (let k = 0; k <= 20; k++) { const h = k / 20; g.lineTo(largo(h) + piega(h), -h * b); } g.stroke();
  g.globalAlpha = .2 + .6 * lustro; g.strokeStyle = "#fffdf0"; g.lineWidth = a * .05; g.lineCap = "round"; g.beginPath(); for (let k = 3; k <= 17; k++) { const h = k / 20; g.lineTo(-largo(h) * .87 + piega(h), -h * b); } g.stroke();
  g.fillStyle = "#fff"; ell(g, -a * .38 + piega(.88), -b * .87, a * .19, a * .055, -.3); g.fill();
  g.globalAlpha = 1;
  /* appannato: velo e goccioline */
  if (lustro < .75) {
    const v = 1 - lustro / .75; g.fillStyle = "rgba(225,238,234," + .42 * v + ")"; riempi();
    const q = rng(31); for (let i = 0; i < 26 * v; i++) { const h = q() * .92, x = (q() * 2 - 1) * .9 * largo(h) + piega(h), z = a * (.015 + q() * .03);
      g.fillStyle = "rgba(255,255,255,.75)"; ell(g, x, -h * b, z, z * 1.35); g.fill(); g.fillStyle = "rgba(70,110,110,.35)"; ell(g, x + z * .3, -h * b + z * .5, z * .5, z * .5); g.fill(); }
  }
  if (o.umore === "male") { g.fillStyle = "rgba(120,150,60,.28)"; riempi(); }
  g.restore();
  g.strokeStyle = col[2]; g.lineWidth = Math.max(1.5, a * .022); g.stroke(bordo);
  guarnizione(g, o.tipo, a, b, piega(1));
  g.save(); g.translate(piega(.5), -b * .54); faccia(g, a * 1.55, o); g.restore();
  g.restore();
  return { a, b, bocca: { x: o.x + piega(.45), y: o.y - b * .54 + a * .2 }, cima: { x: o.x + piega(1), y: o.y - b } };
}
function guarnizione(g, tipo, a, b, px) {
  g.save(); g.translate(px, -b);
  if (tipo === "aspichino") { foglia(g, a * .3, -.5); foglia(g, a * .3, .5); }
  if (tipo === "bosco") { g.fillStyle = "#8a5426"; ell(g, 0, -a * .04, a * .3, a * .13); g.fill(); g.fillStyle = "#6a3d18"; for (let i = -2; i <= 2; i++) { ell(g, i * a * .1, -a * .05, a * .035, a * .05); g.fill(); } g.strokeStyle = "#6a3d18"; g.lineWidth = a * .06; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -a * .14); g.quadraticCurveTo(a * .02, -a * .24, a * .1, -a * .27); g.stroke(); g.translate(-a * .1, -a * .1); foglia(g, a * .34, -.9); }
  if (tipo === "mare") { g.fillStyle = "#f58a72"; g.strokeStyle = "#b34a3c"; g.lineWidth = a * .025; g.beginPath(); for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, d = a * (i % 2 ? .12 : .27); g.lineTo(Math.cos(t) * d, -a * .14 + Math.sin(t) * d); } g.closePath(); g.lineJoin = "round"; g.fill(); g.stroke(); }
  if (tipo === "aia") { g.fillStyle = "#fffaf0"; ell(g, 0, -a * .05, a * .32, a * .16); g.fill(); g.strokeStyle = "#d9cba6"; g.lineWidth = a * .02; g.stroke(); g.fillStyle = "#f5a623"; ell(g, 0, -a * .07, a * .15, a * .085); g.fill(); g.fillStyle = "rgba(255,255,255,.6)"; ell(g, -a * .05, -a * .1, a * .04, a * .02); g.fill(); }
  if (tipo === "tremolino") { g.strokeStyle = "#5e8a34"; g.lineWidth = a * .04; g.beginPath(); g.moveTo(0, a * .04); g.quadraticCurveTo(a * .16, -a * .06, a * .2, a * .1); g.stroke(); g.translate(a * .2, a * .08); foglia(g, a * .2, 1.9); }
  if (tipo === "oro") { g.fillStyle = "#e2553a"; g.strokeStyle = "#8f2a18"; g.lineWidth = a * .02; for (const k of [-1, 0, 1]) { ell(g, k * a * .19, -a * (.09 + (k ? 0 : .08)), a * .11, a * .11); g.fill(); g.stroke(); } foglia(g, a * .3, -1.2); foglia(g, a * .3, 1.2); }
  g.restore();
}
function foglia(g, l, rot) {
  g.save(); g.rotate(rot); g.fillStyle = "#5f9a34"; g.strokeStyle = "#3b6a1c"; g.lineWidth = Math.max(1, l * .05);
  g.beginPath(); g.moveTo(0, l * .1); g.bezierCurveTo(-l * .6, -l * .3, -l * .35, -l * .95, 0, -l); g.bezierCurveTo(l * .35, -l * .95, l * .6, -l * .3, 0, l * .1); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * .8); g.stroke(); g.restore();
}

/* la ciotola di brodo: com'è appena nato, e come torna se si scioglie */
function brodo(g, x, y, s, t, o) {
  const a = s * .42, col = colori(o.base); g.save(); g.translate(x, y);
  g.fillStyle = "rgba(40,80,82,.25)"; ell(g, a * .06, a * .05, a * .75, a * .12); g.fill();
  let gr = g.createLinearGradient(-a, 0, a, 0); gr.addColorStop(0, "#fffaf0"); gr.addColorStop(1, "#cdbd99");
  g.fillStyle = gr; g.beginPath(); g.moveTo(-a, -a * .72); g.bezierCurveTo(-a * .95, a * .02, -a * .4, a * .04, -a * .36, a * .06); g.lineTo(a * .36, a * .06); g.bezierCurveTo(a * .4, a * .04, a * .95, a * .02, a, -a * .72); g.fill();
  g.strokeStyle = "#5f7a34"; g.lineWidth = a * .05; g.beginPath(); g.moveTo(-a * .93, -a * .42); g.quadraticCurveTo(0, -a * .16, a * .93, -a * .42); g.stroke();
  g.fillStyle = "#fffdf6"; ell(g, 0, -a * .72, a, a * .28); g.fill();
  gr = g.createLinearGradient(-a, 0, a, 0); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); g.fillStyle = gr; ell(g, 0, -a * .7, a * .88, a * .22); g.fill();
  g.strokeStyle = "rgba(255,250,220,.8)"; g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const f = (t * .5 + i * .23) % 1; g.globalAlpha = 1 - f; ell(g, Math.sin(i * 2.4) * a * .6, -a * .7 + Math.cos(i * 3.1) * a * .1, a * .1 * f, a * .05 * f); g.stroke(); }
  g.globalAlpha = 1;
  if (!o.vuoto) { g.save(); g.translate(Math.sin(t * 1.3) * a * .06, -a * .74 + Math.sin(t * 2) * a * .02); g.scale(1, .72); faccia(g, a * .85, o); g.restore(); }
  g.restore();
}
/* la pentola dove si estrae il gel */
function pentola(g, x, y, s, t, base) {
  const a = s * .5, h = a * .95; g.save(); g.translate(x, y);
  g.fillStyle = "#3a7fd0"; for (let i = -4; i <= 4; i++) { const f = a * (.13 + .04 * Math.sin(t * 9 + i * 2)); g.beginPath(); g.moveTo(i * a * .16 - a * .06, a * .17); g.quadraticCurveTo(i * a * .16, a * .17 - f * 2, i * a * .16 + a * .06, a * .17); g.fill(); }
  g.fillStyle = "#29331a"; rr(g, -a * 1.1, a * .16, a * 2.2, a * .09, 3); g.fill();
  g.strokeStyle = "#7d2415"; g.lineWidth = a * .11; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * a * .98, -h * .62, a * .15, 0, TAU); g.stroke(); }
  let gr = g.createLinearGradient(-a, 0, a, 0); gr.addColorStop(0, "#ee6a4a"); gr.addColorStop(.3, "#d1452c"); gr.addColorStop(1, "#8c2a18"); g.fillStyle = gr;
  g.beginPath(); g.moveTo(-a * .95, -h); g.lineTo(-a * .9, -a * .08); g.quadraticCurveTo(-a * .88, a * .06, -a * .7, a * .06); g.lineTo(a * .7, a * .06); g.quadraticCurveTo(a * .88, a * .06, a * .9, -a * .08); g.lineTo(a * .95, -h); g.fill();
  g.fillStyle = "rgba(255,255,255,.35)"; rr(g, -a * .78, -h * .74, a * .09, h * .55, a * .04); g.fill();
  g.fillStyle = "#fbe4d2"; ell(g, 0, -h, a * .97, a * .26); g.fill(); g.fillStyle = "#6d2114"; ell(g, 0, -h, a * .88, a * .21); g.fill();
  g.save(); ell(g, 0, -h, a * .88, a * .21); g.clip();
  g.fillStyle = base.length ? colori(base)[1] : "#d9e8e6"; ell(g, 0, -h + a * .05, a * .86, a * .19); g.fill();
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const f = (t * .7 + i * .19) % 1; g.globalAlpha = 1 - f; ell(g, Math.sin(i * 2.4) * a * .7, -h + a * .05 + Math.cos(i * 3.1) * a * .1, a * .09 * f, a * .05 * f); g.stroke(); } g.restore();
  base.forEach((r, i) => { const R = a * .23, bx = (i - (base.length - 1) / 2) * a * .54, by = -h - a * .06 + Math.sin(t * 2.4 + i * 2) * a * .035; g.save(); g.beginPath(); g.rect(-a, -h * 2, a * 2, h * 1.09); g.clip(); g.translate(bx, by); g.rotate(Math.sin(t * 1.4 + i) * .2); g.drawImage(sprite(r, Math.round(R * 2)), -R, -R, R * 2, R * 2); g.restore(); });
  if (base.length) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineCap = "round"; g.lineWidth = a * .05; for (let i = -1; i <= 1; i++) { const f = (t * .35 + (i + 1) * .33) % 1; g.globalAlpha = Math.sin(f * Math.PI) * .8; g.beginPath(); for (let k = 0; k < 8; k++) g.lineTo(i * a * .45 + Math.sin(k * .9 + t * 2) * a * .05, -h - a * (.35 + f * .35 + k * .045)); g.stroke(); } }
  g.restore();
}
function guscio(g, x, y, r, i) {   /* guscio vuoto da portare via */
  g.save(); g.translate(x, y); g.rotate((i % 3 - 1) * .35); g.fillStyle = "rgba(40,80,82,.25)"; ell(g, 2, r * .9, r, r * .25); g.fill();
  g.fillStyle = ["#d9b070", "#c98d4a", "#e6d2a8"][i % 3]; g.strokeStyle = "#7a5222"; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#8a6030"; ell(g, 0, 0, r, r * .3); g.fill(); g.stroke(); g.restore();
}
const tipo = s => s.fase === 3 ? s.forma : s.fase === 2 ? "aspichino" : "gelatina";
window.Disegno = { interno, piatto, aspic, brodo, pentola, contorno, guscio, POSTI, tipo, ell, rr };
})();
