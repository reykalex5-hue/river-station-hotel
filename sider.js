// ===== Undersidene: animasjoner og meny =====

// 1. Vis siden med en gang (vent ikke på bilder og kart)
function visSiden() {
  var deler = document.querySelectorAll(".anim");
  for (var i = 0; i < deler.length; i++) {
    deler[i].style.animationDelay = (0.05 + i * 0.06) + "s";   // hver del litt etter den forrige
  }
  document.body.classList.add("klar");
  telleOpp();
}

if (document.readyState == "loading") {
  document.addEventListener("DOMContentLoaded", visSiden);
} else {
  visSiden();
}

// 2. Tallene teller opp fra 0
function telleOpp() {
  var tall = document.querySelectorAll(".tallKort strong");
  tall.forEach(function (el) {
    var til = parseInt(el.getAttribute("data-til"), 10);
    var startTid = null;
    function steg(tid) {
      if (!startTid) {
        startTid = tid;
      }
      var del = Math.min((tid - startTid) / 1200, 1);
      var myk = 1 - Math.pow(1 - del, 3);
      el.textContent = Math.round(til * myk);
      if (del < 1) {
        requestAnimationFrame(steg);
      }
    }
    setTimeout(function () { requestAnimationFrame(steg); }, 300);
  });
}

// 3. Last neste side i forveien når musen er over en lenke (da åpnes den nesten med en gang)
var forhandslastet = {};
document.querySelectorAll("a[href$='.html'], a[href*='.html#']").forEach(function (lenke) {
  lenke.addEventListener("mouseenter", function () {
    var href = lenke.getAttribute("href").split("#")[0];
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

// 4. Mobil: ☰-knappen åpner og lukker menyen
var meny = document.getElementById("meny");
var menyKnapp = document.getElementById("menyKnapp");
if (menyKnapp) {
  menyKnapp.addEventListener("click", function () {
    meny.classList.toggle("apen");
  });
}


// Bakgrunnsbildet glir med når man scroller (litt saktere enn teksten)
var bakgrunn = document.getElementById("bakgrunn");
var rullVenter = false;

function flyttBakgrunn() {
  rullVenter = false;
  if (!bakgrunn) {
    return;
  }
  var ekstra = window.innerHeight * 0.4;                    // like mye som «bottom: -40vh» i CSS
  var flytt = Math.min(window.scrollY * 0.5, ekstra);       // halvparten så fort som teksten
  bakgrunn.style.setProperty("--rull", (-flytt) + "px");
}

window.addEventListener("scroll", function () {
  if (!rullVenter) {
    rullVenter = true;
    requestAnimationFrame(flyttBakgrunn);
  }
}, { passive: true });
window.addEventListener("resize", flyttBakgrunn);
flyttBakgrunn();