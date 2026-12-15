// ===== 0. Lasteskjerm =====
// Venter på startbildet, hotellbildet ovenfra og den første videoen (maks 5 sekunder)
(function () {
  var laster = document.getElementById("laster");
  if (!laster) {
    return;
  }
  var nivaa = document.getElementById("lasterNivaa");
  var prosentTekst = document.getElementById("lasterProsent");
  var ting = 3;
  var klare = 0;
  var start = Date.now();
  var ferdig = false;

  function vis(andel) {
    var h = 37 * andel;                       // tårnet er 37 enheter høyt (fra 11 til 48)
    nivaa.setAttribute("y", 48 - h);
    nivaa.setAttribute("height", h);
    prosentTekst.textContent = Math.round(andel * 100) + " %";
  }

  function skjul() {
    if (ferdig) {
      return;
    }
    ferdig = true;
    vis(1);
    var vent = Math.max(0, 700 - (Date.now() - start));   // vis den minst 0,7 sekunder
    setTimeout(function () {
      laster.classList.add("borte");
    }, vent + 300);
  }

  function enKlar() {
    klare++;
    vis(klare / ting);
    if (klare >= ting) {
      skjul();
    }
  }

  ["Bilder/hotell/hotell.jpg", "Bilder/hotell/hotell-slutt.jpg"].forEach(function (src) {
    var b = new Image();
    b.onload = enKlar;
    b.onerror = enKlar;
    b.src = src;
  });

  var forVideo = document.createElement("video");
  forVideo.muted = true;
  forVideo.preload = "auto";
  forVideo.addEventListener("canplaythrough", enKlar, { once: true });
  forVideo.addEventListener("error", enKlar, { once: true });
  forVideo.src = "Bilder/hotell/hotell-video.mp4";
  forVideo.load();

  setTimeout(skjul, 5000);                    // aldri vent lenger enn 5 sekunder
})();


// Mobil/nettbrett (ingen mus): første trykk viser info, andre trykk flyr inn
var beroring = window.matchMedia("(hover: none)").matches;

// ===== 1. Finn elementene på siden =====
var scene = document.getElementById("scene");
var kort = document.getElementById("tittel");
var typeTekst = document.getElementById("type");
var navn = document.getElementById("navn");
var sted = document.getElementById("sted");
var fakta = document.getElementById("fakta");

var omradeHotell = document.getElementById("omradeHotell");
var omradeGraa = document.getElementById("omradeGraa");
var fargeHotell = document.getElementById("fargeHotell");
var fargeGraa = document.getElementById("fargeGraa");


// ===== Bildene på startsiden (ligger i mappen Bilder/hotell) =====
// index.html og style.css peker til de gamle stedene, så vi setter riktig sti her.
var startBilde = "Bilder/hotell/hotell.jpg";
["grunn", "fargeHotell", "fargeGraa"].forEach(function (id) {
  var bilde = document.getElementById(id);
  if (bilde) {
    bilde.src = startBilde;
  }
});
var kameraLag = document.getElementById("kamera");
if (kameraLag) {
  kameraLag.style.backgroundImage = 'url("' + startBilde + '")';
}


// ===== 2. Hjørnene til bygningene =====
// Bildet er 1672 piksler bredt og 941 piksler høyt.
// Hvert punkt er [x, y]. Flytt tallene hvis utklippet ikke passer helt.
var hotellPunkter = [
  [581, 118], [835, 54], [1156, 147], [1161, 738], [738, 738], [738, 700], [743, 690], [743, 497], [595, 478]
];

var graaPunkter = [
  [421, 455], [742, 498], [742, 705], [300, 705], [291, 600]
];


// ===== 3. Hvor skal vi zoome inn? (i prosent av bildet) =====
var hotellMidt = "52% 42%";
var graaMidt = "31% 61%";


// ===== Info om bygningene =====
var info = {
  hotell: {
    type: "Hotell",
    navn: "Quality Hotel River Station",
    sted: "Dr. Hansteins Gate 7, 3044 Drammen",
    fakta: [
      ["Etasjer", "14 – byens høyeste bygg"],
      ["Rom", "247"],
      ["Tilbud", "Restaurant, bar, treningsrom og konferanse"],
      ["Tog", "35 min fra Oslo S"]
    ]
  },
  graa: {
    type: "Konferanse",
    navn: "Konferansebygget",
    sted: "Dr. Hansteins Gate 7, Drammen",
    fakta: [
      ["Storsal", "400 m²"],
      ["Plass til", "400 sittende / 500 stående"],
      ["Tilbud", "Møterom i ulike størrelser, popcorn og softis"],
      ["Møterom", "fra 970 kr / time"]
    ]
  }
};

// Fyller infokortet med tekst om en bygning
function visInfo(bygning) {
  var b = info[bygning];
  typeTekst.textContent = b.type;
  navn.textContent = b.navn;
  sted.textContent = b.sted;

  fakta.innerHTML = "";
  for (var i = 0; i < b.fakta.length; i++) {
    var li = document.createElement("li");
    li.innerHTML = '<span class="navn">' + b.fakta[i][0] + '</span><span>' + b.fakta[i][1] + '</span>';
    fakta.appendChild(li);
  }
  // hotellet: kortet til høyre, konferansebygget: til venstre
  if (bygning == "hotell") {
    kort.className = "aktiv hoyre";
  } else {
    kort.className = "aktiv";
  }
}

// Tilbake til vanlig tekst
function tomInfo() {
  typeTekst.textContent = "Quality Hotel River Station";
  navn.textContent = "Drammen";
  sted.textContent = "";
  kort.className = "";
}


// ===== 4. Gjør punktene om til tekst =====
// SVG vil ha: "578,115 835,52 ..."
function lagSvgTekst(punkter) {
  var tekst = "";
  for (var i = 0; i < punkter.length; i++) {
    tekst = tekst + punkter[i][0] + "," + punkter[i][1] + " ";
  }
  return tekst;
}

// CSS clip-path vil ha prosent: "polygon(34% 12%, 50% 5%, ...)"
function lagClipTekst(punkter) {
  var tekst = "polygon(";
  for (var i = 0; i < punkter.length; i++) {
    var x = punkter[i][0] / 1672 * 100;   // x i prosent
    var y = punkter[i][1] / 941 * 100;    // y i prosent
    tekst = tekst + x + "% " + y + "%";
    if (i < punkter.length - 1) {
      tekst = tekst + ", ";
    }
  }
  tekst = tekst + ")";
  return tekst;
}


// ===== 5. Sett formene på bygningene =====
omradeHotell.setAttribute("points", lagSvgTekst(hotellPunkter));
omradeGraa.setAttribute("points", lagSvgTekst(graaPunkter));

fargeHotell.style.clipPath = lagClipTekst(hotellPunkter);
fargeGraa.style.clipPath = lagClipTekst(graaPunkter);


// ===== 6. Hva skjer når musen er på en bygning? =====
function visHotell() {
  avbrytVenting();
  scene.className = "zoomHotell";          // CSS gjør resten (grått + zoom)
  scene.style.transformOrigin = hotellMidt;
  visInfo("hotell");
}

function visGraa() {
  avbrytVenting();
  scene.className = "zoomGraa";
  scene.style.transformOrigin = graaMidt;
  visInfo("graa");
}

// Vi venter litt før vi går tilbake til normal.
// Da hopper ikke bildet når musen går fra en bygning til en annen.
var ventetid = null;

function visNormal() {
  ventetid = setTimeout(function () {
    scene.className = "";                  // tilbake til vanlig bilde
    tomInfo();
  }, 250);
}

function avbrytVenting() {
  clearTimeout(ventetid);
}


// ===== 7. Koble det sammen =====
// Mus: peker på bygningen -> vis den, går bort -> normal
omradeHotell.addEventListener("mouseenter", visHotell);
omradeHotell.addEventListener("mouseleave", visNormal);

omradeGraa.addEventListener("mouseenter", visGraa);
omradeGraa.addEventListener("mouseleave", visNormal);

// Trykk på en bygning -> spill videoen til den bygningen
omradeHotell.addEventListener("click", function () {
  spillVideo("hotell");
});
omradeGraa.addEventListener("click", function () {
  spillVideo("graa");
});


// ===== 8. Videoen =====
var videoLag = document.getElementById("videoLag");
var video = document.getElementById("video");
var tilbake = document.getElementById("tilbake");
var sluttbilde = document.getElementById("sluttbilde");

// Video, sluttbilde og fart for hver bygning
// fart: 1 = vanlig, 2 = dobbelt så fort, 3 = tre ganger så fort
// klasse: hvilket sluttbilde vi ender på (hotell = etasjene, graa = glasskortet)
var videoer = {
  hotell:        { video: "Bilder/hotell/hotell-video.mp4",    bilde: "Bilder/hotell/hotell-slutt.jpg", fart: 1.5, klasse: "hotell" },
  graa:          { video: "Bilder/graa/graa-video.mp4",      bilde: "Bilder/graa/graa-slutt.webp",   fart: 2.5, klasse: "graa" },
  hotellTilGraa: { video: "Bilder/graa/hotell-til-graa.mp4", bilde: "Bilder/graa/graa-slutt.webp",   fart: 2.5, klasse: "graa" },
  graaTilHotell: { video: "Bilder/graa/graa-til-hotell.mp4", bilde: "Bilder/hotell/hotell-slutt.jpg", fart: 2.5, klasse: "hotell" },
  hotellTilRom:  { video: "Bilder/suite/suite-inn.mp4",  bilde: "Bilder/suite/rom-slutt.jpg",    fart: 3.5, klasse: "rom" },
  romTilHotell:  { video: "Bilder/suite/suite-ut.mp4",  bilde: "Bilder/hotell/hotell-slutt.jpg", fart: 3.5, klasse: "hotell" },
  graaTilStorsal: { video: "Bilder/storsal/storsal-inn.mp4", bilde: "Bilder/storsal/storsal-slutt.jpg", fart: 4, klasse: "rom" },
  storsalTilGraa: { video: "Bilder/storsal/storsal-ut.mp4",  bilde: "Bilder/graa/graa-slutt.webp",     fart: 4, klasse: "graa" }
};
var nyttSluttbilde = "";

// Last inn sluttbildene med en gang, så de er klare
for (var navnVideo in videoer) {
  var forBilde = new Image();
  forBilde.src = videoer[navnVideo].bilde;
}
var aktivVideo = "hotell";

// Fart på videoen: 1 = vanlig, 1.5 = 50 % raskere, 2 = dobbelt så fort
var fart = 1.5;

function spillVideo(hvilken) {
  if (!videoer[hvilken]) {
    hvilken = "hotell";
  }
  var v = videoer[hvilken];
  avbrytVenting();
  skjulRomInfo();
  aktivVideo = v.klasse;

  // Står vi allerede på et sluttbilde (f.eks. hotellet ovenfra)?
  // Da blir bildet liggende til den nye videoen har startet, og så tones det ut.
  var fraSluttbilde = videoLag.classList.contains("ferdig");

  if (video.getAttribute("src") != v.video) {
    video.src = v.video;
  }
  video.currentTime = 0;
  video.playbackRate = v.fart;               // hvor fort videoen spilles
  document.body.className = "video";         // skjuler infokortet og musområdene

  if (fraSluttbilde) {
    nyttSluttbilde = v.bilde;                // byttes når det gamle bildet er tonet ut
    videoLag.className = "vis laster " + v.klasse;
  } else {
    sluttbilde.src = v.bilde;
    videoLag.className = "vis " + v.klasse;  // video tones inn
  }
  var forsok = video.play();
  if (forsok && forsok.catch) {
    forsok.catch(spillFeil(video.getAttribute("src")));       // videoen kunne ikke spilles
  }
}

// Finnes ikke videoen (feil navn eller mangler i Bilder)?
// Da hopper vi rett til sluttbildet, så siden aldri står fast.
var sistFeil = "";

// play() kan bli avbrutt når vi bytter video – det er ikke en ekte feil.
// Feilen gjelder bare hvis det fortsatt er den samme videoen som spilles.
function spillFeil(srcVedStart) {
  return function (feil) {
    if (feil && feil.name == "AbortError") {
      return;
    }
    if (video.getAttribute("src") != srcVedStart) {
      return;                                  // feilen gjaldt en video vi har byttet bort fra
    }
    hoppTilSluttbilde();
  };
}

function hoppTilSluttbilde() {
  if (!videoLag.classList.contains("vis") || videoLag.classList.contains("ferdig")) {
    return;
  }
  var src = video.getAttribute("src");
  if (src == sistFeil) {
    return;                                  // samme feil meldt to ganger
  }
  sistFeil = src;
  // Mangler fly-inn-videoen til et rom? Prøv neste video, ellers zoom inn i vinduet.
  if (aktivVideo == "rom") {
    if (innKoe.length > 0) {
      var neste = innKoe.shift();
      videoer.hotellTilRom.video = neste;
      settUtVideo(neste);
      video.src = neste;
      video.playbackRate = videoer.hotellTilRom.fart;
      var forsok = video.play();
      if (forsok && forsok.catch) {
        forsok.catch(spillFeil(video.getAttribute("src")));
      }
    } else {
      zoomInnIRom(sistKlikk[0], sistKlikk[1]);
    }
    return;
  }
  var v = null;
  for (var navnVideo in videoer) {
    if (videoer[navnVideo].video == video.getAttribute("src")) {
      v = videoer[navnVideo];
    }
  }
  if (v) {
    sluttbilde.src = v.bilde;
  }
  videoLag.className = "vis ferdig " + aktivVideo;
}

video.addEventListener("error", function () {
  // video.error er tom hvis feilen gjaldt en video vi allerede har byttet bort fra
  if (video.error) {
    hoppTilSluttbilde();
  }
});

// Den nye videoen har startet: det gamle sluttbildet tones ut over videoen
video.addEventListener("playing", function () {
  if (videoLag.classList.contains("laster")) {
    videoLag.className = "vis " + aktivVideo;
    setTimeout(function () {
      sluttbilde.src = nyttSluttbilde;
    }, 800);                                   // vent til det gamle bildet er helt borte
  }
});

// Når videoen er ferdig: det skarpe bildet kommer, og etasjene kan brukes
video.addEventListener("ended", function () {
  videoLag.className = "vis ferdig " + aktivVideo;   // etasjene virker bare for hotellet
});

// Tilbake til bildet
function lukkVideo() {
  videoLag.className = "";
  document.body.className = "";
  skjulRomInfo();
  scene.className = "";
  tomInfo();
  setTimeout(function () {
    video.pause();
    video.currentTime = 0;
  }, 800);                                 // vent til videoen har tonet ut
}

tilbake.addEventListener("click", lukkVideo);

// Esc-tasten lukker også videoen
document.addEventListener("keydown", function (e) {
  if (e.key == "Escape") {
    lukkVideo();
  }
});


// ===== 9. Etasjene på sluttbildet =====
// Sluttbildet er også 1672 x 941 piksler.
// Hotellet har tre kanter: venstre, hjørnet og høyre.
// Kantene står litt på skrå, derfor har de to x-verdier:
//   xOppe = kanten ved taket,  xNede = kanten der treverket slutter.
// y-verdiene:
//   tak   = hvor taket er,
//   topp  = toppen av øverste vanlige etasje,
//   bakke = der treverket slutter nederst (toppen av glassetasjen).
// Flytt tallene hvis etasjene ikke passer helt.
var kanter = [
  { xOppe: 533,  xNede: 563,  tak: 165, topp: 186, bakke: 785 },   // venstre kant
  { xOppe: 830,  xNede: 817,  tak: 105, topp: 198, bakke: 860 },   // hjørnet
  { xOppe: 1153, xNede: 1141, tak: 87,  topp: 172, bakke: 748 }    // høyre kant
];

// 1. etasje er glass og står litt inn under treverket, så den har egne punkter
var forsteEtasje = [
  [595, 795], [817, 860], [1141, 748],      // oppe (under treverket)
  [1141, 790], [817, 900], [597, 825]       // nede (bakken)
];

// Det grå bygget foran hotellet (der skal etasjene ikke lyse)
var graaForan = [
  [928, 941], [928, 712], [1223, 570], [1581, 621], [1572, 700], [1563, 941]
];

// Parkeringsplassen til venstre for hotellet
var parkering = [
  [0, 537], [87, 520], [230, 513], [427, 575], [553, 548],
  [553, 690], [400, 702], [270, 681], [0, 767]
];

// Sett til true for å se alle etasjene med strek (fint når du justerer tallene)
var visLinjer = false;


// ===== Info om hver etasje (endre tekstene som du vil) =====
// ===== Video for hver romtype =====
// Hver romtype har sine egne videoer. Står det null, finnes det ingen video ennå
// (da kan man ikke fly inn i det rommet, bare se info).
//   inn      = video der kameraet flyr inn i rommet
//   ut       = samme video baklengs (fly ut igjen)
//   slutt    = bildet der inn-videoen slutter
//   tur      = romtur-video (pilene), turBak = samme baklengs
//   stopp    = sekundene der kameraet kommer fram til hvert rom
//   avgang   = sekundene der kameraet begynner å gå videre (slutten av pausen),
//              så pilen starter bevegelsen med en gang
//   navn     = navnet på hvert stopp
// Rom med dobbeltseng (etasje 5–8) – samme videoer for Standard og Superior
var dobbeltromVideo = {
  inn: "Bilder/dobbel/dobbel-inn.mp4",
  ut: "Bilder/dobbel/dobbel-ut.mp4",
  slutt: "Bilder/dobbel/dobbel-slutt.jpg",
  tur: "Bilder/dobbel/dobbel-tur.mp4",
  turBak: "Bilder/dobbel/dobbel-tur-baklengs.mp4",
  stopp: [0, 2.6, 4.6, 8.4],
  avgang: [1.35, 3.43, 5.97],
  navn: ["Rommet", "Seng", "Skrivebord", "Bad"],
  // info ved hvert stopp (kilde: hotellets nettside + det som synes på bildene)
  stoppInfo: [
    {
      tittel: "Rommet",
      tekst: "Lyst rom med naturmaterialer, varme farger og myk belysning.",
      ting: ["Dobbeltseng", "Speil fra gulv til tak", "Lenestol", "Stort vindu med gardiner"]
    },
    {
      tittel: "Seng",
      tekst: "Dobbeltseng med sengegavl i mørkt tre og gule puter.",
      ting: ["Dobbeltseng (160 cm i standardrom)", "Leselampe på hver side", "Hylle og stikkontakt ved senga", "Myke puter og dyne"]
    },
    {
      tittel: "Skrivebord",
      tekst: "Arbeidsplass med lampe, og TV på veggen.",
      ting: ["Skrivebord og stol", "Flatskjerm-TV", "Hylle til klær", "Gratis Wi-Fi"]
    },
    {
      tittel: "Bad",
      tekst: "Lyst bad med hvite fliser.",
      ting: ["Dusj med glassvegg", "Hårføner og sminkespeil", "Såpe og sjampo", "Rene håndklær"]
    }
  ]
};

var romTyper = {
  storsal: {                       // Storsalen i konferansebygget (det grå bygget)
    slutt: "Bilder/storsal/storsal-slutt.jpg",
    tur: "Bilder/storsal/storsal-tur.mp4",
    turBak: "Bilder/storsal/storsal-tur-baklengs.mp4",
    stopp: [0, 2.5, 4.9, 7.95],
    avgang: [0, 2.5, 4.9],
    turFart: 1.6,
    navn: ["Salen", "Scenen", "Bord og stoler", "Foran scenen"],
    stoppInfo: [
      {
        tittel: "Storsalen",
        tekst: "Hotellets største sal, for konferanser og store arrangementer.",
        ting: ["5 meter takhøyde", "Kan deles i to", "Plass til 400 sittende", "Opptil 500 stående"]
      },
      {
        tittel: "Scenen",
        tekst: "Stort lerret og lys som kan farges etter arrangementet.",
        ting: ["Stort lerret", "Fargelys på scenen", "Lyd og bilde", "Tekniker på plass"]
      },
      {
        tittel: "Bord og stoler",
        tekst: "Salen kan settes opp med bord – perfekt for kurs og workshops.",
        ting: ["Bord i rader", "Eller bare stoler", "Prosjektleder hjelper deg", "Popcorn og softis"]
      },
      {
        tittel: "Foran scenen",
        tekst: "Fra scenen ser du hele salen.",
        ting: ["Utsikt over hele salen", "Skillevegger", "Mørke vegger for godt bilde", "Møterom fra 970 kr / time"],
        knapp: { tekst: "Spør om storsalen →", lenke: "kontakt.html" }
      }
    ]
  },
  konferanse: {                    // 2. etasje: møterom
    inn: "Bilder/etasje2/etasje2-inn.mp4",     // finnes ikke ennå → zoom inn i stedet
    ut: "Bilder/etasje2/etasje2-ut.mp4",       // finnes ikke ennå → zoom ut i stedet
    slutt: "Bilder/etasje2/etasje2-slutt.jpg",
    tur: "Bilder/etasje2/etasje2-tur.mp4",
    turBak: "Bilder/etasje2/etasje2-tur-baklengs.mp4",
    stopp: [0, 2.0, 2.875, 3.71, 4.54, 6.45],
    avgang: [0, 2.0, 2.875, 3.71, 4.54],
    turFart: 2,                          // turen i 2. etasje spilles dobbelt så fort
    navn: ["Kurssal", "Storsal", "Møterom", "Møterom med utsikt", "Delbart møterom", "Styrerom"],
    stoppInfo: [
      {
        tittel: "Kurssal",
        tekst: "Lyst rom med store vinduer, satt opp som klasserom.",
        ting: ["Bord og stoler i rader", "Stor skjerm på veggen", "Tavle", "Gardiner for mørklegging"]
      },
      {
        tittel: "Storsal",
        tekst: "Stor sal for konferanser og arrangementer.",
        ting: ["Lerret og prosjektør", "Mange sitteplasser", "Prosjektleder og tekniker", "Popcorn og softis"]
      },
      {
        tittel: "Møterom",
        tekst: "Hotellet har 8 møterom i ulike størrelser.",
        ting: ["Skjerm med HDMI", "Dagslys fra store vinduer", "Qbreak med kaffe og noe å bite i", "Lunsj kan bestilles"]
      },
      {
        tittel: "Møterom med utsikt",
        tekst: "Møte med utsikt over elva og jernbanen.",
        ting: ["Utsikt mot Drammenselva", "Skjerm på veggen", "Bord i rader", "Gardiner"]
      },
      {
        tittel: "Delbart møterom",
        tekst: "Skillevegg gjør rommet større eller mindre.",
        ting: ["Flyttbar skillevegg", "Passer små og store grupper", "Skjerm og tavle", "Store vinduer"]
      },
      {
        tittel: "Styrerom",
        tekst: "Langt bord og komfortable stoler for viktige møter.",
        ting: ["Langbord", "Stoler med armlener", "Sofa og bokhylle", "Utsikt over elva"],
        knapp: { tekst: "Spør om møterom →", lenke: "kontakt.html" }
      }
    ]
  },
  lobby: {                         // 1. etasje: resepsjon, bar, restaurant, frokost, trening
    inn: "Bilder/etasje1/etasje1-inn.mp4",     // finnes ikke ennå → zoom inn i stedet
    ut: "Bilder/etasje1/etasje1-ut.mp4",       // finnes ikke ennå → zoom ut i stedet
    slutt: "Bilder/etasje1/etasje1-slutt.jpg",
    tur: "Bilder/etasje1/etasje1-tur.mp4",
    turBak: "Bilder/etasje1/etasje1-tur-baklengs.mp4",
    stopp: [0, 2.29, 4.83, 8.1, 10.08, 12.83, 15.95],
    avgang: [0, 2.29, 4.83, 8.1, 10.08, 12.83],
    turFart: 2,                          // turen i 1. etasje spilles dobbelt så fort
    navn: ["Resepsjon", "Sidespor Bar", "Lounge", "The Social", "Frokostsal", "Frokostbuffet", "Treningsrom"],
    stoppInfo: [
      {
        tittel: "Resepsjon",
        tekst: "Velkommen! Resepsjonen er åpen døgnet rundt.",
        ting: ["Åpen hele døgnet", "Innsjekk fra kl. 15:00", "Utsjekk innen kl. 12:00", "Kontantfritt hotell"]
      },
      {
        tittel: "Sidespor Bar",
        tekst: "Baren i lobbyen, rett ved resepsjonen.",
        ting: ["Øl fra tappekran", "Barkrakker ved disken", "Fin plass å møtes", "Ligger i lobbyen"]
      },
      {
        tittel: "Lounge",
        tekst: "Myke sofaer og peis – slapp av etter en lang dag.",
        ting: ["Sofaer og lenestoler", "Peis midt i rommet", "Store vinduer", "Åpen for alle gjester"]
      },
      {
        tittel: "The Social Bar & Bistro",
        tekst: "Hotellets restaurant for lunsj og middag.",
        ting: ["Middag fra 295 kr", "Bar med flislagt disk", "Langbord og små bord", "Vinkjøleskap"],
        knapp: { tekst: "Bestill bord →", lenke: "bord.html" }
      },
      {
        tittel: "Frokostsal",
        tekst: "Lys sal med store vinduer og runde lamper.",
        ting: ["Frokost er inkludert", "God plass ved bordene", "Sofaer langs veggen", "Utsikt mot gata"]
      },
      {
        tittel: "Frokostbuffet",
        tekst: "Stor buffet med noe for alle.",
        ting: ["Ferskt brød", "Frukt og grønt", "Varme retter", "Kaffe og juice"]
      },
      {
        tittel: "Treningsrom",
        tekst: "Moderne treningsrom for hotellets gjester.",
        ting: ["Tredemølle og sykler", "Manualer", "Styrkeapparater", "Gratis for gjester"]
      }
    ]
  },
  enkelt: {                        // Standard rom (etasje 3–4)
    inn: "Bilder/standard/standard-inn.mp4",   // finnes ikke ennå → zoom inn i stedet
    ut: "Bilder/standard/standard-ut.mp4",     // finnes ikke ennå → zoom ut i stedet
    slutt: "Bilder/standard/standard-slutt.jpg",
    tur: "Bilder/standard/standard-tur.mp4",
    turBak: "Bilder/standard/standard-tur-baklengs.mp4",
    stopp: [0, 2.55, 4.88, 7.95],
    avgang: [0, 2.55, 4.88],
    turFart: 1.6,
    navn: ["Rommet", "Skrivebord", "Gang", "Bad"],
    stoppInfo: [
      {
        tittel: "Rommet",
        tekst: "Kompakt og lyst rom med alt du trenger for en god natt.",
        ting: ["Seng 140 cm", "Store vinduer med byutsikt", "Mørke gardiner", "TV på veggen"]
      },
      {
        tittel: "Skrivebord",
        tekst: "Plass til å jobbe ved vinduet.",
        ting: ["Skrivebord med lampe og stol", "Leselampe ved senga", "Gratis Wi-Fi", "Air condition"]
      },
      {
        tittel: "Gang",
        tekst: "Gangen fra døra, med plass til jakker og bagasje.",
        ting: ["Knagger og hylle til klær", "Speil", "Lydisolerte vinduer", "Parkettgulv"]
      },
      {
        tittel: "Bad",
        tekst: "Lyst bad med hvite fliser.",
        ting: ["Dusj med glassvegg", "Hårføner og sminkespeil", "Såpe og sjampo", "Rene håndklær"]
      }
    ]
  },
  dobbelt:    dobbeltromVideo,         // etasje 5–6
  superior:   dobbeltromVideo,         // etasje 7–8
  superiorTo: {                    // Superior med to senger (etasje 9–10)
    inn: "Bilder/superior/superior-inn.mp4",
    ut: "Bilder/superior/superior-ut.mp4",
    slutt: "Bilder/superior/superior-slutt.jpg",
    tur: "Bilder/superior/superior-tur.mp4",
    turBak: "Bilder/superior/superior-tur-baklengs.mp4",
    stopp: [0, 2.5, 5.95],
    avgang: [1.2, 4.25],
    navn: ["Soverom", "Vindusplass", "Bad"],
    // info ved hvert stopp (kilde: hotellets nettside + det som synes på bildene)
    stoppInfo: [
      {
        tittel: "Soverom",
        tekst: "Superior med to senger: ca. 16 m² med utsikt mot elva.",
        ting: ["To enkeltsenger", "Leselampe ved hver seng", "Vegg i mørkt tre bak sengene", "Kunst på veggen og myk belysning"]
      },
      {
        tittel: "Vindusplass",
        tekst: "En rolig krok ved vinduet med lys fra elva.",
        ting: ["Lenestol i tre og skinn", "Store vinduer med gardiner", "Nattbord med stikkontakt", "Gratis Wi-Fi og air condition"]
      },
      {
        tittel: "Bad",
        tekst: "Lyst bad med hvite fliser.",
        ting: ["Dusj med glassvegg", "Hårføner og sminkespeil", "Såpe og sjampo", "Rene håndklær"]
      }
    ]
  },

  familie: {
    inn: "Bilder/familie/familie-inn.mp4", // mangler videoen, zoomes det inn i vinduet i stedet
    ut: "Bilder/familie/familie-ut.mp4",   // samme video baklengs (fly ut)
    slutt: "Bilder/familie/familie-slutt.jpg",
    tur: "Bilder/familie/familie-tur.mp4",
    turBak: "Bilder/familie/familie-tur-baklengs.mp4",
    stopp: [0, 2.1, 4.1, 6.25, 8.25],
    avgang: [1.05, 3.13, 4.85, 7.0],
    navn: ["Gang", "Dobbeltseng", "Skrivebord", "Køyesenger", "Barnekrok"],
    // info som vises ved hvert stopp (samme rekkefølge som navn)
    // Kilde: hotellets nettside (Strawberry) + det som synes på bildene
    stoppInfo: [
      {
        tittel: "Velkommen inn",
        tekst: "Familierommet er på ca. 18 m² og har plass til opptil 4 personer.",
        ting: ["Elektronisk nøkkelkort", "Klesstativ og plass til bagasje", "Bad med dusj og hårføner", "Parkettgulv i hele rommet"]
      },
      {
        tittel: "Dobbeltseng",
        tekst: "Myk belysning, dempede farger og naturmaterialer.",
        ting: ["Dobbeltseng med myke puter uten fjær", "Leselampe på hver side", "Sittegruppe med sofa og bord", "Lydisolerte vinduer med byutsikt"]
      },
      {
        tittel: "Skrivebord og TV",
        tekst: "Plass til å jobbe litt – eller se en film med familien.",
        ting: ["Skrivebord med lampe og stol", "Flatskjerm-TV med satellittkanaler", "Gratis Wi-Fi", "Klimaanlegg og stikkontakt ved senga"]
      },
      {
        tittel: "Køyesenger",
        tekst: "Egen sovekrok for barna, med to senger over hverandre.",
        ting: ["Køyeseng i tre med stige", "Leselampe ved hver seng", "Myke dyner og puter", "Totalt plass til 4 personer"]
      },
      {
        tittel: "Barnekrok",
        tekst: "En lun krok ved vinduet – perfekt for lek og lesing.",
        ting: ["Hyller ved køyesenga", "Sittebenk med skinnputer", "Mørke gardiner for god søvn", "Utsikt over Drammen"]
      }
    ]
  },
  suite: {
    inn: "Bilder/suite/suite-inn.mp4",   // fly inn i suiten
    ut: "Bilder/suite/suite-ut.mp4",     // samme video baklengs: fly ut av suiten
    slutt: "Bilder/suite/rom-slutt.jpg",
    tur: "Bilder/suite/romtur.mp4",
    turBak: "Bilder/suite/romtur-baklengs.mp4",
    stopp: [0, 2.35, 5, 7],
    avgang: [0.05, 2.35, 5.42],
    turFart: 2,                          // romturen spilles dobbelt så fort (1 = vanlig)
    navn: ["Gang", "Stue", "Soverom", "Bad"],
    // info ved hvert stopp (kilde: hotellets nettside + det som synes på bildene)
    stoppInfo: [
      {
        tittel: "Velkommen til suiten",
        tekst: "Romslig suite på 36,8 m² høyt oppe, med plass til 2 personer.",
        ting: ["Egen stue og eget soverom", "Skrivebord med lampe og TV", "Stort speil og sittebenk i gangen", "Gulv i lyst tre"]
      },
      {
        tittel: "Stue",
        tekst: "Store vinduer fra gulv til tak med utsikt over Drammen.",
        ting: ["Sofa og lenestol", "Rundt bord med to stoler", "Stålampe og myk belysning", "Blendingsgardiner"]
      },
      {
        tittel: "Soverom",
        tekst: "Et rolig soverom med vegg i mørkt tre og varme farger.",
        ting: ["Dobbeltseng 180 cm", "Leselampe på hver side", "Sengebenk i skinn", "Lydisolerte vinduer"]
      },
      {
        tittel: "Bad",
        tekst: "Lyst bad med hvite fliser og glassvegg.",
        ting: ["Dusj med glassvegg", "Såpe og sjampo", "Hårføner og sminkespeil", "Rene håndklær"]
      }
    ]
  }
};

// ===== Priser (veiledende «fra»-pris per natt, frokost inkludert) =====
// Prisene varierer med dato. Endre tallene her om du vil.
var romPriser = {
  enkelt:     1290,   // Standard enkeltrom
  dobbelt:    1490,   // Standard dobbeltrom
  superior:   1590,   // Superior dobbeltrom
  superiorTo: 1590,   // Superior med to senger
  familie:    1790,   // Familierom
  suite:      2490    // Suite
};

function prisTekst(romtype) {
  return "fra " + romPriser[romtype].toLocaleString("nb-NO") + " kr";
}

// bilde = fotoet som vises øverst i boksen (bildene ligger i mappen Bilder).
// Hvilken romtype som er i hvilken etasje er bare et eksempel.
// Info fra strawberry.no. Romtyper og størrelser står ikke på siden,
// så rommene har felles info. Bytt ut hvis du finner mer.
var etasjeInfo = {
  1:  { romtype: "lobby", bilde: "Bilder/info/resepjon.jpg", navn: "Resepsjon, bar og restaurant", tekst: "Resepsjon døgnet rundt, Sidespor Bar i lobbyen og The Social Bar & Bistro.", fakta: [["Resepsjon", "Døgnåpen"], ["Innsjekk", "Fra kl. 15:00"], ["Utsjekk", "Innen kl. 12:00"]], pris: ["Middag", "fra 295 kr", "/ person"] },
  2:  { romtype: "konferanse", bilde: "Bilder/info/konferanse.jpg", navn: "Konferanse og møter", tekst: "Fleksible møterom i ulike størrelser, med prosjektleder og tekniker.", fakta: [["Storsal", "400 m²"], ["Plass til", "Opptil 400"], ["Ekstra", "Popcorn og softis"]], pris: ["Møterom", "fra 970 kr", "/ time"] },
  3:  { romtype: "enkelt", bilde: "Bilder/romfoto/standard-enkeltrom.jpg", navn: "Standard enkeltrom", tekst: "Lyst og praktisk rom for én person.", fakta: [["Seng", "140 cm"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  4:  { romtype: "enkelt", bilde: "Bilder/romfoto/standard-enkeltrom.jpg", navn: "Standard enkeltrom", tekst: "Lyst og praktisk rom for én person.", fakta: [["Seng", "140 cm"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  5:  { romtype: "dobbelt", bilde: "Bilder/romfoto/standard-dobbeltrom.jpg", navn: "Standard dobbeltrom", tekst: "Moderne rom med klassiske møbler og myk belysning.", fakta: [["Seng", "Dobbeltseng"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  6:  { romtype: "dobbelt", bilde: "Bilder/romfoto/standard-dobbeltrom.jpg", navn: "Standard dobbeltrom", tekst: "Moderne rom med klassiske møbler og myk belysning.", fakta: [["Seng", "Dobbeltseng"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  7:  { romtype: "superior", bilde: "Bilder/romfoto/superior-dobbeltrom.jpg", navn: "Superior dobbeltrom", tekst: "Større rom med god plass og fin utsikt.", fakta: [["Seng", "Dobbeltseng"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  8:  { romtype: "superior", bilde: "Bilder/romfoto/superior-dobbeltrom.jpg", navn: "Superior dobbeltrom", tekst: "Større rom med god plass og fin utsikt.", fakta: [["Seng", "Dobbeltseng"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  9:  { romtype: "superiorTo", bilde: "Bilder/romfoto/superior-to-senger.jpg", navn: "Superior med to senger", tekst: "Romslig rom med to enkeltsenger, fint for to venner eller kolleger.", fakta: [["Seng", "To enkeltsenger"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  10: { romtype: "superiorTo", bilde: "Bilder/romfoto/superior-to-senger.jpg", navn: "Superior med to senger", tekst: "Romslig rom med to enkeltsenger, fint for to venner eller kolleger.", fakta: [["Seng", "To enkeltsenger"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  11: { romtype: "familie", bilde: "Bilder/romfoto/familierom.jpg", navn: "Familierom", tekst: "Ekstra plass til hele familien.", fakta: [["For", "Familier"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  12: { romtype: "familie", bilde: "Bilder/romfoto/familierom.jpg", navn: "Familierom", tekst: "Ekstra plass til hele familien.", fakta: [["For", "Familier"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  13: { romtype: "suite", bilde: "Bilder/romfoto/suite.jpg", navn: "Suite", tekst: "Hotellets fineste rom, høyt oppe med utsikt over Drammen og åssidene.", fakta: [["Utsikt", "Elva og åssidene"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] },
  14: { romtype: "suite", bilde: "Bilder/romfoto/suite.jpg", navn: "Suite", tekst: "Hotellets fineste rom, høyt oppe med utsikt over Drammen og åssidene.", fakta: [["Utsikt", "Elva og åssidene"], ["Wi-Fi", "Gratis"], ["Klima", "Air condition"]] }
};

// Info om det grå bygget og parkeringen (også eksempeltekst)
// Priser (veiledende, fra hotellets egne tilbud):
// middag fra 295 kr = burger i The Social, møterom fra 970 kr/time = halvdagsmøte etter kl. 16 (4 850 kr for 5 timer)
// Storsalen: «etasjen» man går inn i fra det grå bygget
var storsalInfo = {
  romtype: "storsal",
  etasjeTekst: "Konferansebygget",
  navn: "Storsalen",
  tekst: "Storsal med 5 meter takhøyde, som kan deles i to.",
  fakta: [["Storsal", "400 m²"], ["Plass til", "400 sittende / 500 stående"], ["Med", "Prosjektleder og tekniker"]],
  pris: ["Møterom", "fra 970 kr", "/ time"]
};

var graaInfo = {
  bilde: "Bilder/info/konferansebygg.jpg",
  overskrift: "Konferanse",
  navn: "Konferansebygget",
  tekst: "Konferanse med storsal og møterom. Trykk for å se bygget.",
  fakta: [["Storsal", "400 m²"], ["Plass til", "400 sittende / 500 stående"], ["Med", "Prosjektleder og tekniker"]],
  pris: ["Møterom", "fra 970 kr", "/ time"]
};

var parkeringInfo = {
  bilde: "Bilder/info/parkering.png",
  overskrift: "Parkering",
  navn: "Parkering i nærheten",
  tekst: "Hotellet har ikke egen parkering, men det er mange parkeringsplasser like ved.",
  fakta: [["Parkering", "Ikke på hotellet"], ["P-hus", "Blichs gate og Strømsø senter"], ["Tog", "Stasjonen ved siden av"]],
  pris: ["Parkering", "maks 200 kr", "/ døgn"]   // makspris per døgn i P-huset på Strømsø senter
};


// Hvor ligger en etasjelinje på en kant?
// linje 0 = topp, linje 12 = bakke (12 etasjer i tre imellom)
function linjeY(kant, linje) {
  return kant.topp + (kant.bakke - kant.topp) * linje / 12;
}

// Kanten står på skrå: finn x for en bestemt høyde y
function kantX(kant, y) {
  var del = (y - kant.tak) / (kant.bakke - kant.tak);
  return kant.xOppe + (kant.xNede - kant.xOppe) * del;
}

// Lager hjørnene til én etasje (nr 1 = nederst, nr 14 = øverst)
function etasjePunkter(nr) {
  if (nr == 1) {
    return forsteEtasje;
  }
  var oppe = [];
  var nede = [];
  for (var i = 0; i < kanter.length; i++) {
    var k = kanter[i];
    var yOppe, yNede;
    if (nr == 14) {            // toppetasjen: fra taket ned til topp
      yOppe = k.tak;
      yNede = k.topp;
    } else {                   // etasje 2–13
      yOppe = linjeY(k, 13 - nr);
      yNede = linjeY(k, 14 - nr);
    }
    oppe.push([kantX(k, yOppe), yOppe]);
    nede.unshift([kantX(k, yNede), yNede]);   // nede går baklengs, så formen blir hel
  }
  return oppe.concat(nede);
}

var etasjeGruppe = document.getElementById("etasjeGruppe");
var romInfo = document.getElementById("romInfo");
var romEtasje = document.getElementById("romEtasje");
var romNavn = document.getElementById("romNavn");
var romTekst = document.getElementById("romTekst");
var romFakta = document.getElementById("romFakta");
var romBilde = document.getElementById("romBilde");

// Finnes ikke bildet i index.html? Da lager vi det her, så alt virker uansett
if (!romBilde) {
  romBilde = document.createElement("img");
  romBilde.id = "romBilde";
  romBilde.alt = "";
  romInfo.insertBefore(romBilde, romInfo.firstChild);
}

// Reservebilder: brukes hvis rommets eget bilde mangler.
// Prøves i rekkefølge – det første som finnes, vises.
var reserveBilder = [
  "Bilder/romfoto/standard-dobbeltrom.jpg",
  "Bilder/romfoto/original.jpg",
  "Bilder/romfoto/Srandart.jpg"
];
var reserveNr = 0;

romBilde.addEventListener("error", function () {
  if (reserveNr < reserveBilder.length) {
    romBilde.src = reserveBilder[reserveNr];   // prøv neste reservebilde
    reserveNr++;
  } else {
    romBilde.style.display = "none";           // ingen bilder funnet
  }
});
romBilde.addEventListener("load", function () {
  romBilde.style.display = "block";
});

// Last inn alle bildene med en gang, så de kommer fort når musen er på
function lastInnBilde(info) {
  if (info.bilde) {
    var forhand = new Image();
    forhand.src = info.bilde;
  }
}

// Lager et område som lyser og viser info når musen er på det
function lagOmrade(punkter, info, klasse, gruppe) {
  var p = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
  p.setAttribute("points", lagSvgTekst(punkter));
  p.setAttribute("class", klasse);
  p.info = info;
  p.addEventListener("mouseenter", visRomInfo);
  p.addEventListener("mousemove", flyttRomInfo);
  p.addEventListener("mouseleave", function () {
    if (!beroring) {          // på mobil skjules kortet først når man trykker et annet sted
      skjulRomInfo();
    }
  });
  p.addEventListener("click", function (e) {     // mobil: trykk
    visRomInfo(e);
    flyttRomInfo(e);
  });
  gruppe.appendChild(p);
  return p;
}

var forrigeTrykk = null;    // mobil: etasjen som ble trykket på sist

// Én polygon for hver etasje
for (var nr = 1; nr <= 14; nr++) {
  var etasje = etasjeInfo[nr];
  etasje.overskrift = nr + ". etasje";
  var etasjeOmrade = lagOmrade(etasjePunkter(nr), etasje, "etasje", etasjeGruppe);
  lastInnBilde(etasje);

  // Har romtypen sin egen video? Da kan man trykke og fly inn i rommet
  var type = romTyper[etasje.romtype];
  if (type) {
    etasje.tekst = etasje.tekst + (beroring ? " Trykk igjen for å gå inn." : " Trykk for å gå inn.");
    etasjeOmrade.nr = nr;
    etasjeOmrade.addEventListener("click", function (e) {
      // på mobil: første trykk viser bare kortet med romtype og pris
      if (beroring && forrigeTrykk != e.currentTarget) {
        forrigeTrykk = e.currentTarget;
        return;
      }
      forrigeTrykk = null;
      skjulRomInfo();
      valgtEtasje = e.currentTarget.nr;
      velgRomtype(etasjeInfo[valgtEtasje].romtype);
      sistKlikk = [e.clientX, e.clientY];
      // Rekkefølge: 1) egen video for denne etasjen  2) felles video for romtypen  3) zoom
      innKoe = [egenVideo(valgtEtasje, "inn")];
      if (romTyper[aktivRomtype].inn) {
        innKoe.push(romTyper[aktivRomtype].inn);
      }
      startNesteInn();
    });
  }
}
lastInnBilde(graaInfo);
lastInnBilde(parkeringInfo);

// Det grå bygget og parkeringen
var andreGruppe = document.getElementById("andreGruppe");
lagOmrade(parkering, parkeringInfo, "etasje", andreGruppe);
var graaOmrade = lagOmrade(graaForan, graaInfo, "etasje lys", andreGruppe);   // ligger foran hotellet

// Trykk på det grå bygget fra hotellet ovenfra -> fly over til det
graaOmrade.addEventListener("click", function () {
  spillVideo("hotellTilGraa");
});

// Masken: etasjene lyser ikke der det grå bygget står foran
document.getElementById("graaMaske").setAttribute("points", lagSvgTekst(graaForan));

if (visLinjer) {
  document.getElementById("etasjer").classList.add("linjer");
}

var aktivEtasje = null;
var aktivtBilde = null;
var valgtEtasje = 3;

function visRomInfo(e) {
  var p = e.currentTarget;
  if (aktivEtasje) {
    aktivEtasje.classList.remove("aktiv");
  }
  aktivEtasje = p;
  p.classList.add("aktiv");

  var r = p.info;
  if (r.bilde != aktivtBilde) {
    aktivtBilde = r.bilde;
    reserveNr = 0;
    if (r.bilde) {
      romBilde.src = r.bilde;
    } else {
      romBilde.src = reserveBilder[0];       // ingen eget bilde: vanlig rom
      reserveNr = 1;
    }
  }
  romEtasje.textContent = r.overskrift;
  romNavn.textContent = r.navn;
  romTekst.textContent = r.tekst;
  romFakta.innerHTML = "";
  for (var i = 0; i < r.fakta.length; i++) {
    var li = document.createElement("li");
    li.innerHTML = '<span class="navn">' + r.fakta[i][0] + '</span><span>' + r.fakta[i][1] + '</span>';
    romFakta.appendChild(li);
  }
  if (r.romtype && romPriser[r.romtype]) {
    var prisLi = document.createElement("li");
    prisLi.className = "pris";
    prisLi.innerHTML = '<span class="navn">Pris</span><span><strong>' + prisTekst(r.romtype) + '</strong> / natt</span>';
    romFakta.appendChild(prisLi);
  }
  // andre priser: middag i restauranten, møterom i konferansen
  // (pris: [navn, beløp, enhet])
  if (r.pris) {
    var andrePris = document.createElement("li");
    andrePris.className = "pris";
    andrePris.innerHTML = '<span class="navn">' + r.pris[0] + '</span><span><strong>' + r.pris[1] + '</strong> ' + r.pris[2] + '</span>';
    romFakta.appendChild(andrePris);
  }
  romInfo.className = "vis";
}

// Boksen følger musen (og hopper til venstre/oppover nær kanten av skjermen)
function flyttRomInfo(e) {
  var x = e.clientX + 20;
  var y = e.clientY + 20;
  if (x + romInfo.offsetWidth > window.innerWidth - 10) {
    x = e.clientX - romInfo.offsetWidth - 20;
  }
  if (y + romInfo.offsetHeight > window.innerHeight - 10) {
    y = e.clientY - romInfo.offsetHeight - 20;
  }
  // aldri under menyen øverst (52px) og aldri utenfor skjermen
  var minY = 62;
  var maxY = window.innerHeight - romInfo.offsetHeight - 10;
  if (y > maxY) { y = maxY; }
  if (y < minY) { y = minY; }
  if (x < 10) { x = 10; }
  romInfo.style.left = x + "px";
  romInfo.style.top = y + "px";
}

function skjulRomInfo() {
  romInfo.className = "";
  if (aktivEtasje) {
    aktivEtasje.classList.remove("aktiv");
    aktivEtasje = null;
  }
}

// Mobil: trykk et annet sted skjuler kortet
document.addEventListener("click", function (e) {
  if (beroring && !e.target.closest("polygon")) {
    skjulRomInfo();
    forrigeTrykk = null;
  }
});

// ===== 10. Menyen =====
var meny = document.getElementById("meny");
var menyKnapp = document.getElementById("menyKnapp");
var menyLenker = document.querySelectorAll("#lenker a");

// Mobil: ☰-knappen åpner og lukker menyen
if (menyKnapp) {
  menyKnapp.addEventListener("click", function () {
    meny.classList.toggle("apen");
  });
}

// Trykk på en lenke: den blir aktiv, og mobilmenyen lukkes
for (var i = 0; i < menyLenker.length; i++) {
  menyLenker[i].addEventListener("click", function (e) {
    for (var j = 0; j < menyLenker.length; j++) {
      menyLenker[j].classList.remove("aktiv");
    }
    if (!e.currentTarget.classList.contains("bestill")) {
      e.currentTarget.classList.add("aktiv");
    }
    if (meny) {
      meny.classList.remove("apen");
    }
  });
}



// ===== 11. Tilbake fra det grå bygget til hotellet =====
// Sluttbildet til det grå bygget (graa-slutt.jpg) er 1920 x 1080 piksler.
// Her er hjørnene til det oransje hotelltårnet på det bildet.
var hotellTaarn = [
  [378, 222], [470, 0], [720, 0], [1165, 108],   // venstre kant, toppen og høyre hjørne av tårnet
  [1165, 405], [680, 462], [648, 470],           // langs taket på det grå bygget
  [555, 535], [555, 1000],                       // venstre kant av det grå bygget
  [372, 1000], [368, 800], [372, 500]            // ned langs venstre side av tårnet
];

var hotellTaarnInfo = {
  bilde: "Bilder/hotell/hotell.jpg",
  overskrift: "Hotellet",
  navn: "Quality Hotel River Station",
  tekst: "Trykk for å fly tilbake til hotellet.",
  fakta: [["Etasjer", "14"], ["Rom", "247"]]
};

// Lag et eget lag med områder over sluttbildet til det grå bygget
var graaOmrader = document.createElementNS("http://www.w3.org/2000/svg", "svg");
graaOmrader.setAttribute("id", "graaOmrader");
graaOmrader.setAttribute("viewBox", "0 0 1920 1080");
graaOmrader.setAttribute("preserveAspectRatio", "xMidYMid slice");
videoLag.insertBefore(graaOmrader, romInfo);

var taarnOmrade = lagOmrade(hotellTaarn, hotellTaarnInfo, "etasje", graaOmrader);
lastInnBilde(hotellTaarnInfo);

taarnOmrade.addEventListener("click", function () {
  spillVideo("graaTilHotell");
});

// Det grå bygget på sluttbildet: trykk for å gå inn i storsalen
var storsalBygg = [[555, 560], [680, 465], [1500, 372], [1797, 387], [1797, 1000], [555, 1000]];
var storsalOmrade = lagOmrade(storsalBygg, {
  bilde: graaInfo.bilde, overskrift: "Konferansebygget", navn: "Storsalen",
  tekst: "Trykk for å gå inn i storsalen.", fakta: graaInfo.fakta, pris: graaInfo.pris
}, "etasje", graaOmrader);

function gaaInnIStorsal(x, y) {
  skjulRomInfo();
  valgtEtasje = "storsal";
  velgRomtype("storsal");
  sistKlikk = [x, y];
  innKoe = [];                            // mangler videoen, zoomer vi inn i stedet
  spillVideo("graaTilStorsal");
}
storsalOmrade.addEventListener("click", function (e) {
  if (beroring && forrigeTrykk != e.currentTarget) {    // mobil: første trykk viser info
    forrigeTrykk = e.currentTarget;
    return;
  }
  forrigeTrykk = null;
  gaaInnIStorsal(e.clientX, e.clientY);
});

// Knapp i kortet til det grå bygget
var graaKortEl = document.getElementById("graaKort");
if (graaKortEl) {
  var storsalKnapp = document.createElement("button");
  storsalKnapp.className = "kortKnapp storsalKnapp";
  storsalKnapp.textContent = "Gå inn i storsalen →";
  storsalKnapp.addEventListener("click", function () {
    gaaInnIStorsal(window.innerWidth * 0.62, window.innerHeight * 0.6);
  });
  graaKortEl.appendChild(storsalKnapp);
}


// ===== 12. Inne i rommet =====
// Glasskort med info om rommet man har flydd inn i
var romKort = document.createElement("div");
romKort.id = "romKort";
romKort.innerHTML =
  '<p class="kortType" id="romKortEtasje"></p>' +
  '<h2 class="kortNavn" id="romKortNavn"></h2>' +
  '<p class="kortTekst" id="romKortTekst"></p>' +
  '<ul class="kortFakta" id="romKortFakta"></ul>' +
  '<div class="kortPris"><span id="romKortPrisNavn">Veiledende pris</span><strong id="romKortPris"></strong></div>' +
  '<p class="prisMerk">per natt · frokost inkludert</p>' +
  '<button class="kortMer" id="romKortMer">Mer info ▾</button>' +
  '<a class="kortBestill" id="romKortBestill" href="bestill.html">Bestill dette rommet →</a>' +
  '<button class="kortKnapp" id="romKortUt">← Fly ut til hotellet</button>';
videoLag.appendChild(romKort);

function fyllRomKort() {
  var r = valgtEtasje == "storsal" ? storsalInfo : etasjeInfo[valgtEtasje];
  lukkRomKort();
  document.getElementById("romKortEtasje").textContent = r.etasjeTekst || (valgtEtasje + ". etasje");
  document.getElementById("romKortUt").textContent = r.romtype == "storsal" ? "← Tilbake til bygget" : "← Fly ut til hotellet";
  document.getElementById("romKortNavn").textContent = r.navn;
  document.getElementById("romKortTekst").textContent = r.tekst.replace(/ Trykk (igjen )?for å gå inn\./, "");
  var harRomPris = romPriser[r.romtype] != null;
  document.getElementById("romKortPris").textContent = harRomPris ? prisTekst(r.romtype) : (r.pris ? r.pris[1] + " " + r.pris[2] : "");
  document.getElementById("romKortPrisNavn").textContent = harRomPris ? "Veiledende pris" : (r.pris ? r.pris[0] : "");
  romKort.classList.toggle("ingenRompris", !harRomPris);   // skjuler «Bestill dette rommet» og «per natt»
  // knappen «Bestill dette rommet» tar med romtypen og etasjen til skjemaet
  document.getElementById("romKortBestill").href =
    "bestill.html?rom=" + encodeURIComponent(r.navn) + "&etasje=" + valgtEtasje;
  var liste = document.getElementById("romKortFakta");
  liste.innerHTML = "";
  for (var i = 0; i < r.fakta.length; i++) {
    var li = document.createElement("li");
    li.innerHTML = "<span>" + r.fakta[i][0] + "</span><span>" + r.fakta[i][1] + "</span>";
    liste.appendChild(li);
  }
}

// Fyll kortet når vi er framme i rommet
video.addEventListener("ended", function () {
  if (aktivVideo == "rom") {
    fyllRomKort();
  }
});

// Mobil: kortet er lite, «Mer info» åpner hele kortet
document.getElementById("romKortMer").addEventListener("click", function () {
  var apen = romKort.classList.toggle("apen");
  videoLag.classList.toggle("kortApen", apen);
  this.textContent = apen ? "Mindre ▴" : "Mer info ▾";
});

function lukkRomKort() {
  romKort.classList.remove("apen");
  videoLag.classList.remove("kortApen");
  document.getElementById("romKortMer").textContent = "Mer info ▾";
}

// Fly ut igjen til hotellet ovenfra
document.getElementById("romKortUt").addEventListener("click", function () {
  if (valgtEtasje == "storsal") {
    spillVideo("storsalTilGraa");           // ut av storsalen: tilbake til det grå bygget
  } else if (videoer.romTilHotell.video) {
    spillVideo("romTilHotell");             // med video
  } else {
    zoomUtAvRom();                          // uten video: zoom ut
  }
});


// ===== 13. Romtur med piler =====
// Én video der kameraet går gjennom alle rommene og står stille litt i hvert rom.
// stopp = sekundene i videoen der kameraet står i hvert rom (første er 0 = start).
// navn  = navnet på rommet ved hvert stopp.
// Fylles med videoene til romtypen man trykker på (se romTyper lenger opp)
var romTur = {
  stopp: [0],
  navn: [""],
  info: null,
  fart: 1
};

var turNr = 0;          // hvilket stopp vi står på
var turGaar = false;    // går videoen akkurat nå?

// Lag to videoer (fram og baklengs) og pilene
var turFram = document.createElement("video");
var turBak = document.createElement("video");
[turFram, turBak].forEach(function (v) {
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  v.className = "turVideo";
  videoLag.insertBefore(v, romInfo);
});

var pilVenstre = document.createElement("button");
var pilHoyre = document.createElement("button");
var turNavn = document.createElement("div");
pilVenstre.id = "pilVenstre";
pilHoyre.id = "pilHoyre";
turNavn.id = "turNavn";
pilVenstre.innerHTML = "&#8249;";
pilHoyre.innerHTML = "&#8250;";
videoLag.appendChild(pilVenstre);
videoLag.appendChild(pilHoyre);
videoLag.appendChild(turNavn);

// Finnes ikke romtur-videoen? Da vises ikke pilene.
turFram.addEventListener("error", function () {
  if (turFram.getAttribute("src")) {
    videoLag.classList.add("ingenTur");
  }
});

// Bytt til videoene for en romtype (kalles når man trykker på en etasje)
var aktivRomtype = "suite";
var sistKlikk = [window.innerWidth / 2, window.innerHeight / 2];

function velgRomtype(navn) {
  var t = romTyper[navn];
  aktivRomtype = navn;
  var forBilde = new Image();
  forBilde.src = t.slutt;                  // last inn bildet av rommet med en gang
  videoer.hotellTilRom.video = t.inn;
  videoer.hotellTilRom.bilde = t.slutt;
  videoer.romTilHotell.video = t.ut;

  videoLag.classList.remove("ingenTur");
  if (t.tur) {
    if (turFram.getAttribute("src") != t.tur) {
      turFram.src = t.tur;
      turBak.src = t.turBak;
    }
    romTur.stopp = t.stopp;
    romTur.avgang = t.avgang || t.stopp;
    romTur.navn = t.navn;
    romTur.info = t.stoppInfo || null;
    romTur.fart = t.turFart || 1;        // fart på romturen for denne romtypen
  } else {
    videoLag.classList.add("ingenTur");     // ingen romtur for denne typen ennå
    romTur.stopp = [0];
    romTur.navn = [""];
    romTur.info = null;
  }
  turNr = 0;
  oppdaterTurNavn();
}

function oppdaterTurNavn() {
  turNavn.innerHTML = romTur.navn[turNr] + " <span>" + (turNr + 1) + " / " + romTur.stopp.length + "</span>";
  pilVenstre.disabled = (turNr == 0);
  pilHoyre.disabled = (turNr == romTur.stopp.length - 1);
  visStoppInfo();
}

// Infokort for stedet i rommet man står ved (bare romtyper med stoppInfo)
var stoppKort = document.createElement("div");
stoppKort.id = "stoppKort";
videoLag.appendChild(stoppKort);
var stoppTimer = null;

function visStoppInfo() {
  var info = romTur.info ? romTur.info[turNr] : null;
  videoLag.classList.toggle("harStoppInfo", !!info);
  stoppKort.classList.remove("vis");
  clearTimeout(stoppTimer);
  if (!info) {
    return;
  }
  // bytt innholdet mens kortet er usynlig, og vis det igjen
  stoppTimer = setTimeout(function () {
    var html =
      '<p class="stoppNr">' + (turNr + 1) + " / " + romTur.stopp.length + "</p>" +
      "<h3>" + info.tittel + "</h3>" +
      "<p class=\"stoppTekst\">" + info.tekst + "</p><ul>";
    for (var i = 0; i < info.ting.length; i++) {
      html += "<li>" + info.ting[i] + "</li>";
    }
    html += "</ul>";
    // egen knapp for noen stopp (f.eks. «Bestill bord» i restauranten)
    if (info.knapp) {
      html += '<a class="stoppKnapp" href="' + info.knapp.lenke + '">' + info.knapp.tekst + "</a>";
    }
    stoppKort.innerHTML = html;
    stoppKort.classList.add("vis");
  }, 80);                                // kort pause før teksten kommer (var 250)
}

// Spill en video fra ett tidspunkt til et annet, og stopp der
function spillTil(v, fra, til, ferdig) {
  turGaar = true;
  videoLag.classList.add("turGaar");
  v.currentTime = fra;
  v.playbackRate = romTur.fart;
  v.play();
  function sjekk() {
    if (v.currentTime >= til - 0.04 || v.ended) {
      v.pause();
      v.currentTime = til;
      turGaar = false;
      videoLag.classList.remove("turGaar");
      ferdig();
    } else {
      requestAnimationFrame(sjekk);
    }
  }
  requestAnimationFrame(sjekk);
}

function visVideo(v) {
  turFram.classList.toggle("synlig", v == turFram);
  turBak.classList.toggle("synlig", v == turBak);
}

// Pil høyre: gå til neste rom
pilHoyre.addEventListener("click", function () {
  if (turGaar || turNr >= romTur.stopp.length - 1) {
    return;
  }
  videoLag.classList.add("tur");
  visVideo(turFram);
  var fra = romTur.avgang[turNr];            // hopp over pausen: start der kameraet begynner å gå
  var til = romTur.stopp[turNr + 1];
  spillTil(turFram, fra, til, function () {
    turNr++;
    oppdaterTurNavn();
  });
});

// Pil venstre: gå tilbake til forrige rom (spiller baklengs-videoen)
pilVenstre.addEventListener("click", function () {
  if (turGaar || turNr == 0) {
    return;
  }
  var lengde = turFram.duration;
  var fra = lengde - romTur.stopp[turNr];
  var til = lengde - romTur.avgang[turNr - 1];   // stopp der pausen i forrige rom slutter
  turBak.currentTime = fra;
  visVideo(turBak);
  spillTil(turBak, fra, til, function () {
    turNr--;
    turFram.currentTime = romTur.stopp[turNr];   // fram-videoen står klar på samme bilde
    visVideo(turFram);
    oppdaterTurNavn();
    if (turNr == 0) {
      videoLag.classList.remove("tur");          // tilbake ved start: vis det skarpe bildet
    }
  });
});

// Når vi kommer inn i rommet: start på første stopp.
// Når vi forlater rommet: skjul romturen.
function nullstillTur() {
  turNr = 0;
  turGaar = false;
  turFram.pause();
  turBak.pause();
  videoLag.classList.remove("tur", "turGaar");
  oppdaterTurNavn();
}

video.addEventListener("ended", function () {
  if (aktivVideo == "rom") {
    nullstillTur();
  }
});

var gammelSpillVideo = spillVideo;
spillVideo = function (hvilken) {
  sistFeil = "";
  if (videoLag.classList.contains("tur")) {
    videoLag.classList.remove("tur", "turGaar");   // romturen tones ut før vi flyr ut
  }
  gammelSpillVideo(hvilken);
};

oppdaterTurNavn();



// ===== 14. Rask zoom inn i rommet (for rom uten fly-inn-video) =====
var zoomPunkt = "50% 50%";

function zoomInnIRom(x, y) {
  var t = romTyper[aktivRomtype];
  skjulRomInfo();
  aktivVideo = "rom";
  zoomPunkt = (x / window.innerWidth * 100) + "% " + (y / window.innerHeight * 100) + "%";

  // 1. hotellbildet zoomer kraftig inn mot vinduet man trykket på
  videoLag.className = "vis laster rom";
  sluttbilde.style.transformOrigin = zoomPunkt;
  sluttbilde.style.transition = "transform 0.8s ease-in, filter 0.8s ease-in, opacity 0.4s ease";
  sluttbilde.style.transform = "scale(4)";
  sluttbilde.style.filter = "blur(8px) brightness(1.3)";

  // 2. rommet tones inn mens vi zoomer
  turFram.currentTime = 0;
  setTimeout(function () {
    visVideo(turFram);
    videoLag.classList.add("tur");
  }, 450);

  // 3. framme: rommet står stille, kortet og pilene kommer
  setTimeout(function () {
    sluttbilde.style.transition = "none";
    sluttbilde.style.transform = "";
    sluttbilde.style.filter = "";
    sluttbilde.src = t.slutt;
    videoLag.className = "vis ferdig rom tur";
    fyllRomKort();
    turNr = 0;
    oppdaterTurNavn();
    setTimeout(function () {
      sluttbilde.style.transition = "";
      sluttbilde.style.transformOrigin = "";
      videoLag.classList.remove("tur");     // det stille bildet av rommet tar over
    }, 100);
  }, 900);
}

function zoomUtAvRom(til) {
  til = til || "hotell";
  turFram.pause();
  turBak.pause();
  // hotellbildet starter innzoomet og uskarpt, og zoomer ut til vanlig
  sluttbilde.style.transition = "none";
  sluttbilde.src = til == "graa" ? videoer.graa.bilde : "Bilder/hotell/hotell-slutt.jpg";
  sluttbilde.style.transformOrigin = zoomPunkt;
  sluttbilde.style.transform = "scale(4)";
  sluttbilde.style.filter = "blur(8px) brightness(1.3)";
  aktivVideo = til;
  videoLag.className = "vis laster " + til;
  void sluttbilde.offsetWidth;              // sørg for at nettleseren ser startposisjonen
  sluttbilde.style.transition = "transform 0.8s ease-out, filter 0.8s ease-out";
  sluttbilde.style.transform = "scale(1)";
  sluttbilde.style.filter = "";
  setTimeout(function () {
    videoLag.className = "vis ferdig " + til;
    sluttbilde.style.transition = "";
    sluttbilde.style.transform = "";
    sluttbilde.style.transformOrigin = "";
  }, 850);
}



// ===== 15. Egen fly-inn-video for hver etasje =====
// Legg en fil i mappen Bilder/etasjer som heter etasje-NR-inn.mp4 (f.eks. etasje-6-inn.mp4),
// så brukes den for akkurat den etasjen. Baklengs: etasje-NR-ut.mp4.
// Finnes ikke filen, brukes fellesvideoen til romtypen, og ellers zoom.
var innKoe = [];

function egenVideo(nr, hva) {
  return "Bilder/etasjer/etasje-" + nr + "-" + hva + ".mp4";
}

// Velg riktig fly-ut-video til den fly-inn-videoen som faktisk ble brukt
function settUtVideo(innVideo) {
  if (innVideo == egenVideo(valgtEtasje, "inn")) {
    videoer.romTilHotell.video = egenVideo(valgtEtasje, "ut");
  } else {
    videoer.romTilHotell.video = romTyper[aktivRomtype].ut;
  }
}

function startNesteInn() {
  sistFeil = "";
  var forste = innKoe.shift();
  videoer.hotellTilRom.video = forste;
  settUtVideo(forste);
  spillVideo("hotellTilRom");
}


var visEtasjeHint = false;

// ===== 16. Kommer man fra «Start opplevelsen» (index.html#start)? Start flyturen =====
// «Bestill rom» (index.html#etasjer): fly rett til hotellet ovenfra, der man velger etasje
if (window.location.hash == "#start" || window.location.hash == "#etasjer") {
  visEtasjeHint = (window.location.hash == "#etasjer");
  setTimeout(function () {
    spillVideo("hotell");
  }, 600);
}


// ===== 17. Bunnlinje (footer) på forsiden =====
var forsideBunn = document.createElement("footer");
forsideBunn.id = "forsideBunn";
forsideBunn.innerHTML =
  '<span>© 2026 Quality Hotel River Station · Dr. Hansteins gate 7, 3044 Drammen</span>' +
  '<span class="demoTekst">Studentprosjekt – ikke hotellets offisielle nettside · Foto: Strawberry · Video: laget med KI</span>' +
  '<span><a href="tel:+4731911900">+47 31 91 19 00</a>' +
  '<a href="beliggenhet.html">Beliggenhet</a>' +
  '<a href="kontakt.html">Kontakt</a></span>';
document.body.appendChild(forsideBunn);


// ===== 18. Last undersidene i forveien når musen er over menyen =====
var forhandslastet = {};
document.querySelectorAll("#meny a[href$='.html']").forEach(function (lenke) {
  lenke.addEventListener("mouseenter", function () {
    var href = lenke.getAttribute("href");
    if (forhandslastet[href]) {
      return;
    }
    forhandslastet[href] = true;
    var l = document.createElement("link");
    l.rel = "prefetch";
    l.href = href;
    document.head.appendChild(l);
  });
});



// ===== 19. «Bestill rom» på forsiden: fly til etasjene og vis et hint =====
var etasjeHint = document.createElement("div");
etasjeHint.id = "etasjeHint";
etasjeHint.innerHTML = beroring
  ? '<strong>Velg en etasje</strong><span>Trykk på en etasje for å se rommet og prisen</span>'
  : '<strong>Velg en etasje</strong><span>Hold musen over hotellet og trykk på etasjen du vil bo i</span>';
videoLag.appendChild(etasjeHint);

function visHint() {
  etasjeHint.className = "vis";
  setTimeout(function () {
    etasjeHint.className = "";
  }, 4500);
}

// når hotellet ovenfra er framme, og vi kom via «Bestill rom»
video.addEventListener("ended", function () {
  if (visEtasjeHint && aktivVideo == "hotell") {
    visEtasjeHint = false;
    setTimeout(visHint, 400);
  }
});

document.querySelectorAll("#meny a.bestill").forEach(function (knapp) {
  knapp.addEventListener("click", function (e) {
    e.preventDefault();
    if (meny) {
      meny.classList.remove("apen");
    }
    // står vi allerede ved etasjene? Da bare vis hintet
    if (videoLag.className.indexOf("ferdig hotell") != -1) {
      visHint();
      return;
    }
    visEtasjeHint = true;
    if (videoLag.classList.contains("vis")) {
      lukkVideo();
      setTimeout(function () { spillVideo("hotell"); }, 850);
    } else {
      spillVideo("hotell");
    }
  });
});