# River Station Drammen

Et studentprosjekt (portefølje): en interaktiv nettside for Quality Hotel River Station i Drammen.
Siden er laget med vanlig HTML, CSS og JavaScript, uten rammeverk.

> Live demo: https://reykalex5-hue.github.io/river-station-hotel/

**Viktig:** Dette er ikke hotellets offisielle nettside. Ingen bestillinger blir sendt, og ingenting blir lagret.
Bilder er fra Strawberry / Quality Hotel River Station. Videoene er laget med KI.

## Hva siden kan

- **Forsiden:** Hold musen over hotellet eller konferansebygget. Trykk, og en video flyr deg inn i bygget.
- **Etasjer og rom:** Velg en etasje, se romtype og pris, og gå inn i rommet.
- **Bestill rom** (`bestill.html`): skjema med sjekk av feltene, valg av dato og pris som regnes ut hele tiden.
- **Bestill bord** (`bord.html`): velg dato, tid og antall gjester i The Social Bar & Bistro.
- **Undersider:** Utforsk, Beliggenhet (med kart), Tilbud, Om oss og Kontakt.
- Glassmeny, animasjoner, tall som teller opp og meny for mobil.

## Filer

| Fil | Innhold |
| --- | --- |
| `index.html`, `script.js`, `style.css` | Forsiden med videoer og etasjer |
| `utforsk.html`, `beliggenhet.html`, `tilbud.html`, `om-oss.html`, `kontakt.html` | Undersider |
| `sider.css`, `sider.js` | Felles stil og kode for undersidene |
| `bestill.html`, `bestill.js` | Bestill rom |
| `bord.html`, `bord.js` | Bestill bord |
| `Bilder/` | Bilder og videoer |

## Kjør lokalt

Åpne mappen i VS Code og start **Live Server**, eller skriv i terminalen:

```bash
python -m http.server 5500
```

Åpne så `http://localhost:5500`.

## Teknologi

HTML5, CSS3 (grid, flexbox, `backdrop-filter`, animasjoner), JavaScript (DOM, hendelser, skjema, URL-parametere).
