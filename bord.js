// ===== Bestill bord i The Social =====
var feltDato = document.getElementById("feltDato");
var feltTid = document.getElementById("feltTid");
var feltGjester = document.getElementById("feltGjester");
var feltHotell = document.getElementById("feltHotellgjest");
var skjema = document.getElementById("bestillSkjema");

// Tider hver halvtime fra 16:00 til 21:30 (endre om du vil)
for (var t = 16; t <= 21.5; t += 0.5) {
  var o = document.createElement("option");
  var tekst = Math.floor(t) + ":" + (t % 1 ? "30" : "00");
  o.value = tekst;
  o.textContent = tekst;
  feltTid.appendChild(o);
}
feltTid.value = "18:00";

// 1–10 gjester
for (var g = 1; g <= 10; g++) {
  var og = document.createElement("option");
  og.value = g;
  og.textContent = g == 1 ? "1 person" : g + " personer";
  feltGjester.appendChild(og);
}
feltGjester.value = 2;

// Dato: fra i dag
var idag = new Date().toISOString().slice(0, 10);
feltDato.min = idag;
feltDato.value = idag;

function penDato(tekst) {
  var d = new Date(tekst + "T12:00:00");
  return d.toLocaleDateString("nb-NO", { weekday: "long", day: "numeric", month: "long" });
}

// Oppsummeringen til høyre
function oppdater() {
  document.getElementById("sumDato").textContent = feltDato.value ? penDato(feltDato.value) : "–";
  document.getElementById("sumTid").textContent = "kl. " + feltTid.value;
  document.getElementById("sumGjester").textContent = feltGjester.options[feltGjester.selectedIndex].textContent;
  document.getElementById("sumHotell").textContent = feltHotell.checked ? "Ja" : "Nei";
}
[feltDato, feltTid, feltGjester, feltHotell].forEach(function (f) {
  f.addEventListener("change", oppdater);
});
oppdater();

// Send: sjekk feltene og vis bekreftelsen (ingenting sendes noe sted)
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
  document.getElementById("bekNar").textContent =
    penDato(feltDato.value) + " kl. " + feltTid.value + " for " + feltGjester.options[feltGjester.selectedIndex].textContent;
  document.getElementById("bekRef").textContent = "BORD-" + Math.floor(1000 + Math.random() * 9000);
  document.body.classList.add("sendt");
  window.scrollTo({ top: 0, behavior: "smooth" });
});