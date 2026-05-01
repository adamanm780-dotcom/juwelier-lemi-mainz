# Juwelier Lemi — Mainz Römerpassage

Editorial Luxus-Website für **Juwelier Lemi** in der Römerpassage Mainz.
Vater Kamer Dündar (Goldschmiedemeister, 30+ Jahre) und Sohn Mirzal.

## Stack

- Vanilla HTML / CSS / JS — **kein Build-Step**
- Cormorant Garamond (Display) + Manrope (Body) via Google Fonts
- Booking-Modal mit `mailto:`-Fallback (info@lemi-juwelier.de)

## Lokal starten

```bash
# Beliebigen Static-Server im Ordner laufen lassen, z. B.:
npx http-server -p 8771 -c-1
# Oder:
python -m http.server 8771
```

Dann `http://127.0.0.1:8771/` öffnen.

## Sektionen

```
Hero (full nanobanana artwork mit Hotzones)
  └─ Top-Bar · Nav · Headline · CTAs · Trust-Badges (im Bild)
Trust-Bar (kompensiert Bild-Crop)
Marquee (USPs scrollend)
Marken (Manufakturen-Carousel)
Kollektion (alternierende editorial pieces)
Trauringe (Split + 1.500+ Stat)
Atelier (Vater + Sohn Story)
Heritage (Tradition · 4 Stats · Kamer-Zitat)
Process (Sonderanfertigung · 4 Steps)
Service (4 Leistungen)
Stimmen (Testimonials)
Kontakt (Adresse · Map · CTA)
Footer
```

## Bilder fehlen noch

Im `img/`-Ordner fehlen aktuell:

| Datei | Sektion |
|---|---|
| `feature-1.jpg` | Kollektion #01 (Uhren) |
| `feature-2.jpg` | Kollektion #02 (Schmuck) |
| `rings.jpg` | Trauringe |
| `atelier.jpg` | Vater + Sohn |

`hero.jpg` ist drin (nanobanana-Artwork).

## Design-Tokens

| Token | Wert | Wofür |
|---|---|---|
| `--bg` | `#1a1612` | Warmes Olivbraun (Hauptbühne) |
| `--bg-deep` | `#0e0a08` | Tiefere Sektionen |
| `--gold` | `#c9a96c` | LEMI-Logo-Gold |
| `--gold-deep` | `#b89855` | CTA-Solid |
| `--cream` | `#e8dcc4` | Headlines |
| `--muted` | `#a89882` | Body-Text |

## Status

Erste vollständige Build-Iteration · 2026-05-01.
Booking-Modal sendet derzeit via `mailto:` — Backend-Endpoint kann später ergänzt werden.
