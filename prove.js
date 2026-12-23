/* node prove.js */
const A = require("assert"), C = require("./cuore.js");
const H = 3600, rnd = () => .5;
const p = (n, f) => { f(); console.log("ok  " + n); };

p("cresce: brodo, gelatina, aspichino, aspic", () => {
  const s = C.nuovo("Ugo", 0); C.avanza(s, 30, rnd); A.equal(s.fase, 0);
  C.avanza(s, 61, rnd); A.equal(s.fase, 1); C.avanza(s, 46 * 60, rnd); A.equal(s.fase, 2);
});
p("due cocchie uguali si uniscono, a catena", () => {
  const s = C.nuovo("Ugo", 0); s.fame = 10; s.pancia = [{ id: 90, r: 1 }];
  A(C.mangia(s, 0).ok); A.equal(C.unisci(s), null);
  A(C.mangia(s, 0).ok); A.equal(C.unisci(s).a.r, 1); A.equal(C.unisci(s).a.r, 2); A.equal(C.unisci(s), null);
  A.deepEqual(s.pancia.map(x => x.r), [2]);
});
p("pancia piena: entra solo una cocchia uguale", () => {
  const s = C.nuovo("Ugo", 0); s.pancia = [1, 2, 3, 4, 5, 6].map(r => ({ id: r, r })); s.dispensa = Array(16).fill(1);
  A(!C.mangia(s, 0).ok); A(C.mangia(s, 3).ok); while (C.unisci(s)); A.deepEqual(s.pancia.map(x => x.r), [1, 2, 7]);
});
p("chi se ne prende cura ogni 3 ore lo tiene in salute per 5 giorni", () => {
  const s = C.nuovo("Ugo", 0); let ora = 0, r = 1; const g = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) {
    ora += 3 * H; C.avanza(s, ora, g);
    if (s.dorme) continue;
    C.cura(s); s.manopola = Math.min(10, Math.max(0, 6 + Math.round(s.caldo)));
    while (s.lustro < 90 || s.gusci) C.lucida(s);
    C.incassa(s, [2, 1, 0]);
    for (let k = 0; k < 16; k++) while (s.fame < 90 && C.mangia(s, k).ok) while (C.unisci(s));
    if (s.sonno < 50) C.luce(s);
  }
  A(!s.sciolto); A(s.salute > 80, "salute " + s.salute); A.equal(s.fase, 3); A.equal(s.forma, "bosco"); A(s.eta >= C.BUFFET);
});
p("una notte e una giornata fuori non lo sciolgono, una settimana sì", () => {
  const s = C.nuovo("Ugo", 0); C.avanza(s, 20 * H, rnd); A(!s.sciolto, "salute " + s.salute);
  C.avanza(s, 7 * 24 * H, rnd); A(s.sciolto);
});
p("nel congelatore il tempo si ferma", () => {
  const s = C.nuovo("Ugo", 0); C.congela(s); const f = s.fame; C.avanza(s, 30 * 24 * H, rnd); A.equal(s.fame, f);
  C.congela(s); C.avanza(s, 30 * 24 * H + 60, rnd); A(s.eta <= 61);
});
p("la dieta decide la forma", () => {
  for (const [d, m, f] of [["mare", 0, "mare"], ["aia", 0, "aia"], ["oro", 9, "oro"], ["mare", 9, "tremolino"]]) {
    const s = C.nuovo("Ugo", 0); s.fase = 2; s.eta = 24 * H - 1; s.dieta[d] = 50; s.mancanze = m; C.avanza(s, 2, rnd);
    A.equal(s.forma, f); A.equal(s.album[f], 1);
  }
});
p("dormendo al buio si sveglia riposato", () => {
  const s = C.nuovo("Ugo", 0); s.sonno = 20; C.luce(s); C.avanza(s, 60, rnd); A(s.dorme);
  C.avanza(s, 7 * H, rnd); A(!s.dorme); A(s.luce); A(s.sonno > 90);
});
p("a manopola bassa si scalda e perde salute", () => {
  const s = C.nuovo("Ugo", 0); s.manopola = 0; C.avanza(s, H, rnd); A(s.temp > 8); A(s.salute < 100);
});
p("lo stato sopravvive a JSON e la generazione dopo eredita album e dispensa", () => {
  const s = JSON.parse(JSON.stringify(C.nuovo("Ugo", 0))); s.album.mare = 1; s.dispensa[7] = 3;
  const t = C.nuovo("Ada", 9, s); A.equal(t.generazione, 2); A.equal(t.album.mare, 1); A.equal(t.dispensa[7], 3);
});
p("la base dà il gel e indirizza la forma, i contorni il carattere", () => {
  const s = C.nuovo("Ugo", 0, null, { base: [7, 8, 11], contorni: ["funghi", "uovo"] }), t = C.nuovo("Ada", 0);
  A.equal(s.dieta.mare, 24); C.avanza(s, 2 * H, rnd); C.avanza(t, 2 * H, rnd); A(s.fame > t.fame);
  s.fase = 2; s.eta = 24 * H - 1; C.avanza(s, 2 * H + 2, rnd); A.equal(s.forma, "mare");
});
