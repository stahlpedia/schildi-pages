# schildi-pages 🐢

Landingpages & Slide-Präsentationen als eigenständiger Docker-Container.

## Features

- **Zwei Seitentypen:** Landingpages (Sections-basiert) und Slides (Reveal.js)
- **REST API** zum Erstellen/Verwalten von Seiten
- **PDF-Export** mit sauberen Seitenumbrüchen
- **SEO-ready:** Meta-Tags, OG-Tags, sprechende URLs
- **SQLite-Persistenz** — kein externer DB-Server nötig
- **Docker-ready** mit non-root User

## Quick Start

### Docker (empfohlen)

```bash
# Image von GHCR pullen
docker pull ghcr.io/stahlpedia/schildi-pages:latest

# .env Datei erstellen
cp .env.example .env
# API_KEY setzen!

docker compose up -d
```

> **Image:** `ghcr.io/stahlpedia/schildi-pages:latest` (Multi-Arch: amd64 + arm64)

### Lokal

```bash
npm install
cp .env.example .env
# .env anpassen
npm start
```

## ENV-Variablen

| Variable | Default | Beschreibung |
|----------|---------|-------------|
| `PORT` | `3000` | Server-Port |
| `API_KEY` | — | **Pflicht.** API-Schlüssel für geschützte Endpunkte |
| `SITE_TITLE` | `schildi-pages` | Seitentitel für Index & Meta |
| `BASE_URL` | — | Öffentliche URL (für OG-Tags) |
| `INDEX_MODE` | `list` | `list` = Übersicht, `redirect` = Weiterleitung |
| `INDEX_REDIRECT` | — | Redirect-Ziel wenn `INDEX_MODE=redirect` |
| `DB_PATH` | `./data/pages.db` | SQLite Datenbankpfad |

## API

Alle `/api/pages`-Endpunkte benötigen den Header `X-Api-Key: <API_KEY>`.

### Seite erstellen

```bash
curl -X POST http://localhost:3000/api/pages \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: your-key" \
  -d '{
    "slug": "hello",
    "type": "landing",
    "title": "Hello World",
    "description": "Eine Beispielseite",
    "content": [
      { "type": "hero", "html": "<h1>Hello World</h1><p>Willkommen!</p>" },
      { "type": "section", "html": "<div class=\"container\"><h2>Features</h2><p>...</p></div>" }
    ]
  }'
```

### Slides erstellen

```bash
curl -X POST http://localhost:3000/api/pages \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: your-key" \
  -d '{
    "slug": "my-talk",
    "type": "slides",
    "title": "Mein Vortrag",
    "config": { "theme": "black" },
    "content": [
      { "html": "<h1>Slide 1</h1>" },
      { "html": "<h2>Slide 2</h2><p>Details...</p>" }
    ]
  }'
```

### Endpunkte

| Methode | Pfad | Beschreibung |
|---------|------|-------------|
| `GET` | `/api/health` | Healthcheck |
| `GET` | `/api/pages` | Alle Seiten |
| `GET` | `/api/pages/:slug` | Einzelne Seite |
| `POST` | `/api/pages` | Seite erstellen |
| `PUT` | `/api/pages/:slug` | Seite aktualisieren |
| `DELETE` | `/api/pages/:slug` | Seite löschen |

## Öffentliche Routen

| Pfad | Beschreibung |
|------|-------------|
| `/` | Index (Liste oder Redirect) |
| `/:slug` | Seite anzeigen |
| `/:slug/pdf` | PDF-Download |

## Datenmodell

### Page

```json
{
  "slug": "hello",
  "type": "landing",
  "title": "Hello World",
  "description": "Beschreibung für SEO",
  "og_image": "https://example.com/image.jpg",
  "config": {
    "lang": "de",
    "css": "",
    "js": "",
    "theme": "white"
  },
  "content": [
    { "type": "hero", "html": "<h1>...</h1>", "background": "#f0f0f0" }
  ],
  "published": true
}
```

## License

MIT
