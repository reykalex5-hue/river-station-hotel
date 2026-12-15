// ===== Bestillingsskjema =====
// Romtypene og etasjene (samme som på forsiden)
var romtyper = [
  { navn: "Standard enkeltrom",     etasjer: [3, 4],   bilde: "Bilder/romfoto/standard-enkeltrom.jpg", pris: 1290 },
  { navn: "Standard dobbeltrom",    etasjer: [5, 6],   bilde: "Bilder/romfoto/standard-dobbeltrom.jpg", pris: 1490 },
  { navn: "Superior dobbeltrom",    etasjer: [7, 8],   bilde: "Bilder/romfoto/superior-dobbeltrom.jpg", pris: 1590 },
  { navn: "Superior med to senger", etasjer: [9, 10],  bilde: "Bilder/romfoto/superior-to-senger.jpg", pris: 1590 },
  { navn: "Familierom",             etasjer: [11, 12], bilde: "Bilder/romfoto/familierom.jpg", pris: 1790 },
  { navn: "Suite",                  etasjer: [13, 14], bilde: "Bilder/romfoto/suite.jpg", pris: 2490 }
];
// pris = veiledende «fra»-pris per natt i kroner, frokost inkludert (endre tallene om du vil)
function kroner(tall) {
  return tall.toLocaleString("nb-NO") + " kr";
}
var reserveBilde = "Bilder/romfoto/standard-dobbeltrom.jpg";

var feltRom = document.getElementById("feltRom");
var feltEtasje = document.getElementById("feltEtasje");
var feltInn = document.getElementById("feltInn");
var feltUt = document.getElementById("feltUt");
var feltGjester = document.getElementById("feltGjester");
var feltFrokost = document.getElementById("feltFrokost");
var skjema = document.getElementById("bestillSkjema");
var sumBilde = document.getElementById("sumBilde");

// 1. Fyll romtypene i lista
romtyper.forEach(function (r, i) {
  var o = document.createElement("option");
  o.value = i;
  o.textContent = r.navn;
  feltRom.appendChild(o);
});

// 2. Les hvilket rom man kom fra (bestill.html?rom=Suite&etasje=13)
var adresse = new URLSearchParams(window.location.search);
var valgtNavn = adresse.get("rom");
var valgtEtasje = parseInt(adresse.get("etasje"), 10);
romtyper.forEach(function (r, i) {
  if (r.navn == valgtNavn) {
    feltRom.value = i;
  }
});

function fyllEtasjer() {
  var r = romtyper[feltRom.value];
  feltEtasje.innerHTML = "";
  r.etasjer.forEach(function (e) {
    var o = document.createElement("option");
    o.value = e;
    o.textContent = e + ". etasje";
    feltEtasje.appendChild(o);
  });
  if (r.etasjer.indexOf(valgtEtasje) != -1) {
    feltEtasje.value = valgtEtasje;
  }
  sumBilde.src = r.bilde;
}
sumBilde.addEventListener("error", function () {
  if (sumBilde.getAttribute("src") != reserveBilde) {
    sumBilde.src = reserveBilde;             // mangler bildet, bruk et vanlig rom
  }
});

// 3. Datoer: i dag og i morgen som start
function datoTekst(d) {
  return d.toISOString().slice(0, 10);
}
var idag = new Date();
var imorgen = new Date(idag.getTime() + 86400000);
feltInn.min = datoTekst(idag);
feltInn.value = datoTekst(idag);
feltUt.min = datoTekst(imorgen);
feltUt.value = datoTekst(imorgen);

function penDato(tekst) {
  if (!tekst) {
    return "–";
  }
  var d = new Date(tekst + "T12:00:00");
  return d.toLocaleDateString("nb-NO", { weekday: "short", day: "numeric", month: "short" });
}

// 4. Oppsummeringen til høyre oppdateres hele tiden
function oppdater() {
  var r = romtyper[feltRom.value];
  // utsjekk må være etter innsjekk
  var nesteDag = new Date(new Date(feltInn.value + "T12:00:00").getTime() + 86400000);
  feltUt.min = datoTekst(nesteDag);
  if (feltUt.value && feltUt.value <= feltInn.value) {
    feltUt.value = datoTekst(nesteDag);
  }
  var netter = Math.round((new Date(feltUt.value) - new Date(feltInn.value)) / 86400000);
  document.getElementById("sumRom").textContent = r.navn;
  document.getElementById("sumEtasje").textContent = feltEtasje.value + ". etasje";
  document.getElementById("sumInn").textContent = penDato(feltInn.value);
  document.getElementById("sumUt").textContent = penDato(feltUt.value);
  document.getElementById("sumNetter").textContent = netter > 0 ? netter : "–";
  document.getElementById("sumGjester").textContent = feltGjester.value;
  document.getElementById("sumFrokost").textContent = feltFrokost.checked ? "Ja" : "Nei";
  document.getElementById("sumPris").textContent = "fra " + kroner(r.pris);
  document.getElementById("sumTotal").textContent = netter > 0 ? "fra " + kroner(r.pris * netter) : "–";
}

feltRom.addEventListener("change", function () {
  valgtEtasje = null;
  fyllEtasjer();
  oppdater();
});
[feltEtasje, feltInn, feltUt, feltGjester, feltFrokost].forEach(function (f) {
  f.addEventListener("change", oppdater);
});

fyllEtasjer();
oppdater();

// 5. Send: sjekk feltene og vis bekreftelsen (ingenting sendes noe sted)
skjema.addEventListener("submit", function (e) {
  e.preventDefault();
  var feil = document.getElementById("skjemaFeil");
  var mangler = [];
  skjema.querySelectorAll("[required]").forEach(function (f) {
    f.classList.remove("feil");
    if (!f.value.trim() || !f.checkValidity()) {
      f.classList.add("feil");
      mangler.push(f);
    }
  });
  if (mangler.length > 0) {
    feil.textContent = "Fyll inn de røde feltene riktig.";
    mangler[0].focus();
    return;
  }
  feil.textContent = "";

  document.getElementById("bekNavn").textContent = document.getElementById("feltNavn").value.split(" ")[0];
  document.getElementById("bekRom").textContent = romtyper[feltRom.value].navn + ", " + feltEtasje.value + ". etasje";
  document.getElementById("bekTotal").textContent = document.getElementById("sumTotal").textContent;
  document.getElementById("bekRef").textContent = "RS-" + Math.floor(100000 + Math.random() * 900000);
  document.body.classList.add("sendt");
  window.scrollTo({ top: 0, behavior: "smooth" });
});