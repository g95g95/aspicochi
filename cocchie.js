/* Open Cocchia: il disegno delle cocchie, uguale in tutti i giochi della suite.
   Ricavato da L'unione fa la cocchia (unione.html): stesse cocchie animate (con la faccina) e inanimate.
   Espone window.CocchiaArt = { paintShell, sprite, paintInto, SHELL_A, SHELL_I, RAD, rng }. */
(function(){
"use strict";
var TAU=Math.PI*2,PI=Math.PI;
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function ell(g,x,y,rx,ry,rot){g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,TAU);}
var SHELL=[
 {c:["#f1e3bd","#c4ad7c"],p:function(g){ell(g,.66,0,.17,.72,.1);g.fillStyle="#86a646";g.fill();g.lineWidth=.05;g.strokeStyle="#5c7a2c";g.stroke();
   g.strokeStyle="rgba(120,96,50,.35)";g.lineWidth=.03;for(var i=0;i<4;i++){g.beginPath();g.arc(-1.6,0,1.1+i*.33,-.5,.5);g.stroke();}}},
 {c:["#cf9450","#85501f"],p:function(g){ell(g,0,-.86,.62,.34);g.fillStyle="#ead2a2";g.fill();g.strokeStyle="rgba(90,50,15,.4)";g.lineWidth=.04;g.stroke();
   g.strokeStyle="rgba(255,220,170,.22)";g.lineWidth=.05;for(var i=-2;i<=2;i++){g.beginPath();g.moveTo(i*.3,-.5);g.quadraticCurveTo(i*.42,.2,i*.22,.95);g.stroke();}}},
 {c:["#e6c08a","#ad7e44"],p:function(g){var r=rng(7);g.fillStyle="rgba(110,70,25,.38)";for(var i=0;i<34;i++){var a=r()*TAU,d=Math.sqrt(r())*.92;ell(g,Math.cos(a)*d,Math.sin(a)*d,.035+r()*.03,.06+r()*.04,a);g.fill();}}},
 {c:["#9a4426","#4a1a0d"],p:function(g){ell(g,0,.92,.66,.3);g.fillStyle="#dcc08f";g.fill();
   g.strokeStyle="rgba(255,170,120,.2)";g.lineWidth=.06;for(var i=-2;i<=2;i++){g.beginPath();g.moveTo(i*.12,-.95);g.quadraticCurveTo(i*.55,-.1,i*.36,.7);g.stroke();}
   g.fillStyle="#dcc08f";g.beginPath();g.moveTo(-.12,-.86);g.lineTo(0,-1.02);g.lineTo(.12,-.86);g.fill();}},
 {c:["#dab078","#946a33"],p:function(g){g.strokeStyle="rgba(80,50,15,.45)";g.lineWidth=.08;g.beginPath();g.moveTo(0,-1);g.quadraticCurveTo(.1,0,0,1);g.stroke();
   var r=rng(3);g.lineWidth=.05;g.strokeStyle="rgba(80,50,15,.3)";for(var i=0;i<14;i++){var s=i%2?1:-1,x=s*(.2+r()*.55),y=-.8+r()*1.6;g.beginPath();g.arc(x,y,.14+r()*.14,r()*TAU,r()*TAU+2.4);g.stroke();}}},
 {c:["#fff8e8","#dccdaa"],p:function(g){var r=rng(11);g.fillStyle="rgba(150,105,60,.4)";for(var i=0;i<22;i++){var a=r()*TAU,d=Math.sqrt(r())*.9;ell(g,Math.cos(a)*d,Math.sin(a)*d,.025+r()*.035,.025+r()*.03);g.fill();}
   g.fillStyle="rgba(240,130,110,.35)";ell(g,-.52,.36,.14,.09);g.fill();ell(g,.52,.36,.14,.09);g.fill();}},
 {c:["#f6d9c9","#c9917f"],p:function(g){g.strokeStyle="rgba(140,75,60,.4)";g.lineWidth=.045;for(var i=-6;i<=6;i++){var a=-Math.PI/2+i*.2;g.beginPath();g.moveTo(0,1);g.lineTo(Math.cos(a)*2.2,1+Math.sin(a)*2.2);g.stroke();}
   g.strokeStyle="rgba(255,255,255,.3)";g.lineWidth=.07;for(var k=1;k<=4;k++){g.beginPath();g.arc(0,1,k*.45,0,TAU);g.stroke();}
   g.fillStyle="#b57a68";ell(g,0,1,.22,.14);g.fill();}},
 {c:["#f0aa3f","#ab5c17"],p:function(g){g.strokeStyle="#6f3810";g.lineWidth=.1;g.lineCap="round";g.beginPath();for(var a=0;a<=TAU*2.7;a+=.12){var d=.05+a*.052,x=Math.cos(a)*d+.05,y=Math.sin(a)*d-.1;if(a===0)g.moveTo(x,y);else g.lineTo(x,y);}g.stroke();
   g.strokeStyle="rgba(255,235,180,.3)";g.lineWidth=.035;for(var i=0;i<12;i++){var b=i/12*TAU;g.beginPath();g.moveTo(Math.cos(b)*.72,Math.sin(b)*.72);g.lineTo(Math.cos(b)*.98,Math.sin(b)*.98);g.stroke();}}},
 {c:["#a674c2","#583270"],p:function(g){for(var k=-4;k<=4;k++){for(var j=-8;j<=8;j++){var y=j/9,x=(k/4.4)*Math.sqrt(1-y*y)*.96;g.fillStyle=k%2?"rgba(245,225,250,.85)":"rgba(210,170,230,.75)";ell(g,x,y,.05,.05);g.fill();}}}},
 {c:["#80583a","#382210"],p:function(g){var r=rng(5);g.lineCap="round";for(var i=0;i<90;i++){var a=r()*TAU,d=Math.sqrt(r())*.95,x=Math.cos(a)*d,y=Math.sin(a)*d;g.strokeStyle=i%2?"rgba(215,170,120,.28)":"rgba(30,15,5,.3)";g.lineWidth=.03;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*.1,y+.12+r()*.16);g.stroke();}
   g.fillStyle="rgba(25,12,4,.55)";ell(g,0,-.62,.09,.07);g.fill();ell(g,-.2,-.48,.08,.06);g.fill();ell(g,.2,-.48,.08,.06);g.fill();}},
 {c:["#7ba540","#365a1c"],p:function(g){g.strokeStyle="#274414";g.lineWidth=.07;g.lineJoin="round";var i,a;
   g.fillStyle="rgba(190,225,120,.28)";g.beginPath();for(i=0;i<6;i++){a=i/6*TAU+TAU/12;g.lineTo(Math.cos(a)*.4,Math.sin(a)*.4);}g.closePath();g.fill();g.stroke();
   for(i=0;i<6;i++){a=i/6*TAU+TAU/12;g.beginPath();g.moveTo(Math.cos(a)*.4,Math.sin(a)*.4);g.lineTo(Math.cos(a)*.8,Math.sin(a)*.8);g.stroke();}
   g.beginPath();for(i=0;i<6;i++){a=i/6*TAU+TAU/12;g.lineTo(Math.cos(a)*.8,Math.sin(a)*.8);}g.closePath();g.stroke();
   for(i=0;i<12;i++){a=i/12*TAU+TAU/24;g.beginPath();g.moveTo(Math.cos(a)*.78,Math.sin(a)*.78);g.lineTo(Math.cos(a),Math.sin(a));g.stroke();}}}
];

var XTRA={
 ara:{c:["#f0d9a6","#b48e4e"],p:function(g){g.strokeStyle="rgba(120,85,35,.38)";g.lineWidth=.04;for(var i=-6;i<=6;i++){g.beginPath();g.moveTo(i*.3-1,-1);g.lineTo(i*.3+1,1);g.stroke();g.beginPath();g.moveTo(i*.3+1,-1);g.lineTo(i*.3-1,1);g.stroke();}
   g.strokeStyle="rgba(120,85,35,.3)";g.lineWidth=.07;g.beginPath();g.moveTo(-1,-.05);g.quadraticCurveTo(0,.12,1,-.05);g.stroke();}},
 coz:{c:["#4b5d96","#10152c"],p:function(g){g.lineWidth=.05;for(var k=1;k<=7;k++){g.strokeStyle=k%2?"rgba(150,180,240,.4)":"rgba(90,110,190,.35)";g.beginPath();g.arc(0,1,k*.27,0,TAU);g.stroke();}
   g.fillStyle="rgba(200,215,255,.18)";ell(g,.3,-.3,.5,.22,.7);g.fill();}},
 gra:{c:["#ee6a48","#961f12"],p:function(g){var r=rng(9);g.fillStyle="rgba(255,200,170,.4)";for(var i=0;i<40;i++){var a=r()*TAU,d=Math.sqrt(r())*.92;ell(g,Math.cos(a)*d,Math.sin(a)*d,.03+r()*.03,.03+r()*.03);g.fill();}
   g.strokeStyle="rgba(90,15,8,.45)";g.lineWidth=.06;g.lineCap="round";g.beginPath();g.arc(-.75,-.1,.6,-.9,.9);g.stroke();g.beginPath();g.arc(.75,-.1,.6,Math.PI-.9,Math.PI+.9);g.stroke();
   g.fillStyle="#961f12";for(var s=-3;s<=3;s++){if(!s)continue;var b=-Math.PI/2+s*.28;g.beginPath();g.moveTo(Math.cos(b-.07)*.86,Math.sin(b-.07)*.86);g.lineTo(Math.cos(b)*1.02,Math.sin(b)*1.02);g.lineTo(Math.cos(b+.07)*.86,Math.sin(b+.07)*.86);g.fill();}}},
 oro:{c:["#fff0a0","#c98510"],p:function(g){for(var i=0;i<16;i++){var a=i/16*TAU;g.fillStyle=i%2?"rgba(255,255,255,.26)":"rgba(160,95,0,.2)";g.beginPath();g.moveTo(0,0);g.arc(0,0,1.1,a,a+TAU/16);g.fill();}
   g.strokeStyle="rgba(140,85,0,.5)";g.lineWidth=.06;g.beginPath();g.arc(0,0,.8,0,TAU);g.stroke();
   g.fillStyle="#fffbe0";g.beginPath();for(var k=0;k<8;k++){var b=k/8*TAU-Math.PI/2,d=k%2?.07:.26;g.lineTo(Math.cos(b)*d,-.55+Math.sin(b)*d);}g.fill();}}
};
SHELL=[SHELL[0],XTRA.ara,SHELL[1],SHELL[2],SHELL[3],SHELL[4],SHELL[5],SHELL[6],XTRA.coz,SHELL[7],SHELL[8],XTRA.gra,SHELL[9],SHELL[10],XTRA.oro];

/* il formaggio: rango 15 (dopo la Cocchia d'oro solo nell'elenco), le cocchie nuove del secondo giro del cocchiodromo */
XTRA.for={c:["#ffe88f","#e0a01c"],p:function(g){var h=[[-.62,-.3,.17,.14],[.1,-.62,.2,.15],[.66,-.24,.15,.17],[-.38,.72,.17,.12],[.5,.66,.2,.15],[-.8,.28,.1,.12],[.02,.86,.1,.07],[-.24,-.32,.08,.07],[.84,.26,.08,.1]];
  for(var i=0;i<h.length;i++){g.fillStyle="#c2820f";ell(g,h[i][0],h[i][1],h[i][2],h[i][3]);g.fill();g.fillStyle="#d99a1f";ell(g,h[i][0]+.02,h[i][1]+.035,h[i][2]*.82,h[i][3]*.78);g.fill();}
  g.fillStyle="rgba(240,130,60,.3)";ell(g,-.52,.36,.13,.08);g.fill();ell(g,.52,.36,.13,.08);g.fill();}};
XTRA.forI={c:["#e9a93f","#8a4a12"],p:function(g){var i,a;g.lineWidth=.03;g.strokeStyle="rgba(90,45,8,.35)";for(i=0;i<26;i++){a=i/26*TAU;g.beginPath();g.moveTo(Math.cos(a)*.84,Math.sin(a)*.84);g.lineTo(Math.cos(a),Math.sin(a));g.stroke();}
  g.fillStyle="#f6d778";g.beginPath();g.arc(0,0,.82,0,TAU);g.fill();g.lineWidth=.05;g.strokeStyle="rgba(150,90,20,.55)";g.stroke();
  dots(g,88,26,["rgba(190,125,25,.4)","rgba(255,245,200,.5)"],.02,.05);
  g.strokeStyle="rgba(165,100,25,.5)";g.lineWidth=.04;g.beginPath();g.arc(0,0,.5,0,TAU);g.stroke();
  g.beginPath();g.moveTo(.04,.02);g.arc(0,0,1.02,-.16,.72);g.closePath();g.fillStyle="#5a3410";g.fill();
  g.beginPath();g.moveTo(.04,.02);g.lineTo(Math.cos(.72)*.86,Math.sin(.72)*.86);g.lineTo(Math.cos(.72)*.86+.02,Math.sin(.72)*.86-.17);g.lineTo(.08,-.09);g.closePath();g.fillStyle="#fff0b4";g.fill();
  g.fillStyle="#d9a63a";ell(g,.3,.13,.055,.04,.7);g.fill();ell(g,.48,.32,.045,.035,.7);g.fill();}};
SHELL.push(XTRA.for);

/* ---------- espansione: le cocchie inanimate ----------
   Stesse misure e stesse regole, ma sono cose: vetro, sassi, metacrilato, ginocchia. Essendo inanimate non hanno la faccina (nf). */
function dots(g,seed,n,cols,s0,s1){var r=rng(seed);for(var i=0;i<n;i++){var a=r()*TAU,d=Math.sqrt(r())*.95,s=s0+r()*(s1-s0);g.fillStyle=cols[i%cols.length];ell(g,Math.cos(a)*d,Math.sin(a)*d,s,s*(.6+r()*.6),r()*PI);g.fill();}}
var SHELL_I=[
 /* sassolino */
 {c:["#d6cebf","#837a6b"],p:function(g){dots(g,21,46,["rgba(60,52,40,.35)","rgba(255,250,240,.4)","rgba(60,52,40,.25)"],.02,.06);}},
 /* biglia di vetro, con l'occhio di gatto dentro */
 {c:["#eafaff","#5fa7bd"],p:function(g){var cl=["#e8452c","#f5b93b","#2c7be5"];
   for(var k=0;k<3;k++){g.save();g.rotate(k*TAU/3+.4);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.2,-.2,.55,-.16,.78,.1);g.bezierCurveTo(.5,0,.25,.1,0,0);g.fillStyle=cl[k];g.fill();g.restore();}
   g.lineWidth=.07;g.strokeStyle="rgba(255,255,255,.4)";g.beginPath();g.arc(0,0,.8,2.1,3.7);g.stroke();
   g.fillStyle="rgba(255,255,255,.55)";ell(g,.45,.5,.13,.06,-.7);g.fill();}},
 /* bottone */
 {c:["#e4614f","#8a2117"],p:function(g){g.lineWidth=.09;g.strokeStyle="rgba(60,10,5,.45)";g.beginPath();g.arc(0,0,.78,0,TAU);g.stroke();
   g.lineWidth=.05;g.strokeStyle="rgba(255,205,195,.3)";g.beginPath();g.arc(0,0,.68,0,TAU);g.stroke();
   g.strokeStyle="#f3e6c8";g.lineWidth=.07;g.lineCap="round";g.beginPath();g.moveTo(-.2,-.2);g.lineTo(.2,.2);g.moveTo(.2,-.2);g.lineTo(-.2,.2);g.stroke();
   g.fillStyle="#3a0d08";for(var i=0;i<4;i++){ell(g,i%2?.2:-.2,i<2?-.2:.2,.085,.085);g.fill();}}},
 /* tappo a corona */
 {c:["#f1f3f5","#8b929a"],p:function(g){var i,a;g.lineWidth=.08;g.strokeStyle="rgba(60,65,72,.45)";
   for(i=0;i<21;i++){a=i/21*TAU;g.beginPath();g.moveTo(Math.cos(a)*.78,Math.sin(a)*.78);g.lineTo(Math.cos(a),Math.sin(a));g.stroke();}
   g.fillStyle="#c8242b";g.beginPath();g.arc(0,0,.72,0,TAU);g.fill();g.lineWidth=.06;g.strokeStyle="#fff4e0";g.beginPath();g.arc(0,0,.52,0,TAU);g.stroke();
   g.fillStyle="#fff4e0";g.beginPath();for(i=0;i<10;i++){a=-PI/2+i*PI/5;var d=i%2?.13:.32;g.lineTo(Math.cos(a)*d,Math.sin(a)*d);}g.closePath();g.fill();}},
 /* metacrilato: trasparente, coi bordi che si accendono di verde acqua */
 {c:["#f6fdff","#a6cfdf"],p:function(g){g.fillStyle="rgba(185,228,244,.35)";g.strokeStyle="rgba(255,255,255,.8)";g.lineWidth=.05;
   g.beginPath();g.rect(-.52,-.52,1.04,1.04);g.fill();g.stroke();g.strokeStyle="rgba(70,170,175,.35)";g.beginPath();g.rect(-.42,-.42,.84,.84);g.stroke();
   g.lineCap="round";g.strokeStyle="rgba(255,255,255,.65)";g.lineWidth=.13;g.beginPath();g.moveTo(-.9,.3);g.lineTo(.3,-.9);g.stroke();
   g.lineWidth=.05;g.beginPath();g.moveTo(-.6,.75);g.lineTo(.75,-.6);g.stroke();
   g.lineWidth=.12;g.strokeStyle="rgba(60,190,175,.4)";g.beginPath();g.arc(0,0,.92,0,TAU);g.stroke();}},
 /* sasso di fiume, con la vena di quarzo */
 {c:["#9d9a92","#46443e"],p:function(g){dots(g,33,28,["rgba(30,28,24,.35)","rgba(230,225,215,.25)"],.025,.06);
   g.lineCap="round";g.strokeStyle="rgba(246,241,231,.8)";g.lineWidth=.14;g.beginPath();g.moveTo(-1,.28);g.quadraticCurveTo(0,-.04,1,.38);g.stroke();
   g.lineWidth=.04;g.strokeStyle="rgba(246,241,231,.55)";g.beginPath();g.moveTo(-1,-.38);g.quadraticCurveTo(0,-.55,1,-.22);g.stroke();}},
 /* ginocchio, col cerotto */
 {c:["#f6cbaa","#c47c58"],p:function(g){g.fillStyle="rgba(255,228,208,.6)";ell(g,0,-.16,.44,.38);g.fill();g.lineWidth=.04;g.strokeStyle="rgba(150,80,55,.35)";g.stroke();
   g.lineCap="round";g.lineWidth=.05;g.strokeStyle="rgba(140,70,45,.42)";g.beginPath();g.arc(0,.98,.48,-2.45,-.69);g.stroke();g.beginPath();g.arc(0,1.16,.58,-2.3,-.84);g.stroke();
   g.save();g.translate(.3,.18);g.rotate(-.62);rr(g,-.44,-.14,.88,.28,.13);g.fillStyle="#e7bd8a";g.fill();g.lineWidth=.025;g.strokeStyle="rgba(130,85,40,.45)";g.stroke();
   g.fillStyle="#f6dfba";g.fillRect(-.14,-.11,.28,.22);g.fillStyle="rgba(140,95,50,.45)";for(var i=-1;i<=1;i+=2)for(var j=-1;j<=1;j+=2){ell(g,i*.29,j*.05,.018,.018);g.fill();}
   g.restore();}},
 /* boccia d'acciaio */
 {c:["#e6eaee","#59616a"],p:function(g){g.lineWidth=.045;g.strokeStyle="rgba(40,45,52,.5)";ell(g,0,-.13,1,.36,.38);g.stroke();ell(g,0,.13,1,.36,.38);g.stroke();
   g.lineWidth=.1;g.strokeStyle="rgba(255,255,255,.4)";g.beginPath();g.arc(0,0,.72,3.5,4.6);g.stroke();}},
 /* pietra: granito */
 {c:["#c4b5a5","#6c5b4d"],p:function(g){dots(g,44,80,["rgba(30,25,22,.55)","rgba(250,245,238,.6)","rgba(205,128,118,.5)","rgba(90,80,75,.4)"],.03,.075);}},
 /* vetro verde, da bottiglia */
 {c:["#d2f0cf","#2b7746"],p:function(g){g.lineWidth=.1;g.strokeStyle="rgba(20,70,35,.35)";g.beginPath();g.arc(0,0,.82,0,TAU);g.stroke();
   g.fillStyle="rgba(232,255,232,.28)";ell(g,.22,.3,.55,.34,-.5);g.fill();
   var r=rng(55);g.lineWidth=.025;g.strokeStyle="rgba(255,255,255,.6)";for(var i=0;i<9;i++){g.beginPath();g.arc((r()-.5)*1.3,(r()-.5)*1.3,.025+r()*.04,0,TAU);g.stroke();}
   g.lineWidth=.06;g.strokeStyle="rgba(255,255,255,.5)";g.beginPath();g.arc(0,0,.9,.15,1.35);g.stroke();}},
 /* oblo': ottone, bulloni e mare dentro */
 {c:["#f0c66c","#8b5c10"],p:function(g){g.save();g.beginPath();g.arc(0,0,.64,0,TAU);var sea=g.createLinearGradient(0,-.64,0,.64);sea.addColorStop(0,"#8fd0ef");sea.addColorStop(1,"#1b4b78");g.fillStyle=sea;g.fill();g.clip();
   g.strokeStyle="rgba(255,255,255,.4)";g.lineWidth=.05;for(var w=0;w<2;w++){g.beginPath();for(var x=-.7;x<=.7;x+=.05)g.lineTo(x,.12+w*.2+Math.sin(x*12+w)*.03);g.stroke();}
   g.lineWidth=.07;g.strokeStyle="rgba(255,255,255,.5)";g.beginPath();g.arc(0,0,.48,3.7,4.5);g.stroke();g.restore();
   g.lineWidth=.07;g.strokeStyle="rgba(80,50,8,.6)";g.beginPath();g.arc(0,0,.66,0,TAU);g.stroke();
   for(var i=0;i<8;i++){var a=i/8*TAU+PI/8;g.fillStyle="#fff1c7";ell(g,Math.cos(a)*.83,Math.sin(a)*.83,.07,.07);g.fill();g.lineWidth=.025;g.strokeStyle="rgba(90,60,10,.6)";g.stroke();}}},
 /* palla da bowling */
 {c:["#4b55ba","#10133a"],p:function(g){var r=rng(66);g.lineCap="round";g.lineWidth=.06;
   for(var i=0;i<7;i++){g.strokeStyle=i%2?"rgba(175,145,255,.3)":"rgba(120,200,255,.2)";var y=-1+r()*2;g.beginPath();g.moveTo(-1,y);g.bezierCurveTo(-.3,y-.5+r(),.3,y-.5+r(),1,y+(r()-.5)*.6);g.stroke();}
   g.fillStyle="#05061a";g.strokeStyle="rgba(255,255,255,.18)";g.lineWidth=.03;ell(g,-.17,-.42,.095,.095);g.fill();g.stroke();ell(g,.17,-.42,.095,.095);g.fill();g.stroke();ell(g,0,.02,.12,.12);g.fill();g.stroke();}},
 /* macina di pietra, coi solchi e il foro quadro */
 {c:["#d1c7b5","#776b57"],p:function(g){var i,a;g.lineWidth=.05;g.strokeStyle="rgba(70,60,45,.45)";
   for(i=0;i<10;i++){a=i/10*TAU;g.beginPath();g.moveTo(Math.cos(a)*.24,Math.sin(a)*.24);g.lineTo(Math.cos(a+.5)*.98,Math.sin(a+.5)*.98);g.stroke();
     g.beginPath();g.moveTo(Math.cos(a+.28)*.6,Math.sin(a+.28)*.6);g.lineTo(Math.cos(a+.52)*.98,Math.sin(a+.52)*.98);g.stroke();}
   g.beginPath();g.arc(0,0,.92,0,TAU);g.stroke();g.save();g.rotate(PI/4);g.fillStyle="#2d271d";g.fillRect(-.15,-.15,.3,.3);g.restore();}},
 /* travertino, la pietra di Ascoli: vene orizzontali e forellini */
 {c:["#f3e9d2","#c4b088"],p:function(g){var r=rng(77),i,y;g.lineWidth=.035;
   for(i=-5;i<=5;i++){y=i*.17+(r()-.5)*.05;g.strokeStyle="rgba(150,118,68,"+(.18+r()*.2)+")";g.beginPath();g.moveTo(-1,y);g.bezierCurveTo(-.4,y-.07,.3,y+.07,1,y-.02);g.stroke();}
   g.fillStyle="rgba(110,85,45,.42)";for(i=0;i<22;i++){ell(g,(r()-.5)*1.8,(r()-.5)*1.8,.03+r()*.07,.012+r()*.02);g.fill();}}},
 /* la Cocchia d'oro resta lei, ma senza faccina */
 {c:XTRA.oro.c,p:XTRA.oro.p}
];
SHELL_I.push(XTRA.forI);
for(var si=0;si<SHELL_I.length;si++)SHELL_I[si].nf=true;
var SHELL_A=SHELL;
var RAD=[13,15,17,19,22,25,28,32,37,41,46,51,57,64,72];
/* t: rango 0..14, e 15 per il formaggio; o: {set:"a"|"i", face:false per toglierla, shiny:true per la variante lucente} */
function paintShell(g,t,o){
  o=o||{};var set=o.set==="i"?SHELL_I:SHELL_A,S=set[Math.max(0,Math.min(15,t|0))];
  g.save();g.beginPath();g.arc(0,0,1,0,TAU);g.clip();
  var gr=g.createRadialGradient(-.35,-.42,.08,0,0,1.2);gr.addColorStop(0,S.c[0]);gr.addColorStop(1,S.c[1]);
  g.fillStyle=gr;g.fillRect(-1,-1,2,2);
  S.p(g);
  var sh=g.createRadialGradient(-.2,-.25,.5,0,0,1);sh.addColorStop(0,"rgba(0,0,0,0)");sh.addColorStop(1,"rgba(0,0,0,.28)");
  g.fillStyle=sh;g.fillRect(-1,-1,2,2);
  if(o.shiny){var lg=g.createLinearGradient(-1,-1,1,1);lg.addColorStop(0,"rgba(255,255,255,0)");lg.addColorStop(.45,"rgba(255,250,200,.55)");lg.addColorStop(.55,"rgba(255,215,90,.5)");lg.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=lg;g.fillRect(-1,-1,2,2);}
  g.restore();
  g.lineWidth=.05;g.strokeStyle=o.shiny?"rgba(150,95,0,.9)":"rgba(15,20,8,.55)";g.beginPath();g.arc(0,0,.975,0,TAU);g.stroke();
  g.fillStyle="rgba(255,255,255,.34)";ell(g,-.4,-.52,.26,.13,-.65);g.fill();
  if(o.shiny){g.fillStyle="#fffbe0";for(var k=0;k<3;k++){var sx=[.62,-.7,.5][k],sy=[-.6,.45,.62][k],sz=[.16,.11,.09][k];g.beginPath();for(var j=0;j<8;j++){var b=j/8*TAU,d=j%2?sz*.3:sz;g.lineTo(sx+Math.cos(b)*d,sy+Math.sin(b)*d);}g.fill();}}
  if(S.nf||o.face===false)return;
  for(var s=-1;s<=1;s+=2){g.fillStyle="#fffaf0";ell(g,s*.3,.1,.13,.14);g.fill();g.fillStyle="#1a1408";ell(g,s*.3+.02,.12,.075,.085);g.fill();g.fillStyle="#fff";ell(g,s*.3-.01,.08,.028,.028);g.fill();}
  g.strokeStyle="#1a1408";g.lineWidth=.055;g.lineCap="round";g.beginPath();g.arc(0,.3,.13,.15*Math.PI,.85*Math.PI);g.stroke();
}
/* una cocchia gia' disegnata su un canvas, di raggio px: da usare con drawImage centrato */
var cache={};
function sprite(t,px,o){
  o=o||{};var k=t+"|"+Math.round(px)+"|"+(o.set||"a")+"|"+(o.face===false?0:1)+"|"+(o.shiny?1:0);if(cache[k])return cache[k];
  var c=document.createElement("canvas"),s=Math.max(8,Math.ceil(px*2)+4);c.width=c.height=s;
  var g=c.getContext("2d");g.translate(s/2,s/2);g.scale(px,px);paintShell(g,t,o);return cache[k]=c;
}
function paintInto(cv,t,o){var g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.translate(cv.width/2,cv.height/2);g.scale(cv.width/2-2,cv.width/2-2);paintShell(g,t,o);}
window.CocchiaArt={paintShell:paintShell,sprite:sprite,paintInto:paintInto,SHELL_A:SHELL_A,SHELL_I:SHELL_I,RAD:RAD,rng:rng,ell:ell,rr:rr};
})();
