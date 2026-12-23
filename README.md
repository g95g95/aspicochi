# Aspicochi

Un animaletto virtuale da accudire: un aspic di gelatina che vive in un vecchio frigorifero e mangia le cocchie di [L'unione fa la cocchia](https://github.com/g95g95/unione-fa-la-cocchia).

Si apre `index.html` nel browser: non c'è niente da installare o compilare.

## Il gioco

1. **La base.** Si scelgono tre cocchie, da cui si estrae il gel: ne prende il colore, e indirizzano la crescita.
2. **Il contorno.** Se ne scelgono due (funghi, carote, piselli, uovo sodo, olive, cetriolini). Si vedono nella gelatina e ognuno dà una dote.
3. **La crescita.** Brodo, gelatina dopo 1 minuto, aspichino dopo 45 minuti, aspic dopo 1 giorno. La forma da grande è una di cinque: Bosco, Mare, Aia, Tremolino, Oro. Dal quarto giorno può andare al Gran Buffet e si ricomincia.

Le cocchie mangiate restano in pancia, e due uguali si uniscono in quella dopo. Per il resto: lucidarlo, buttare i gusci vuoti, spegnergli la luce, curarlo col prezzemolo, tenerlo tra 1 e 7 gradi col termostato. Se è trascurato a lungo si scioglie; nel congelatore il tempo si ferma. Nel gioco della pila si raccolgono le cocchie per il cassetto.

Il tempo passa anche a pagina chiusa. La partita è salvata solo in quel browser (`localStorage`).

## I file

| File | Cosa fa |
|---|---|
| `cuore.js` | le regole e i tempi, senza grafica |
| `disegno.js` | aspic, frigorifero, pentola e contorni su canvas |
| `gioco.js` | interfaccia, suoni, gioco della pila |
| `cocchie.js` | il disegno delle cocchie, copiato da `suite/art.js` di L'unione fa la cocchia |
| `prove.js` | le prove delle regole: `node prove.js` |
