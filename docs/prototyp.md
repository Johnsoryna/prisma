# Prototyp

## Framework-Wahl

| Bereich  | Entscheid                         | Wichtigster Grund                                                       |
| -------- | --------------------------------- | ----------------------------------------------------------------------- |
| Backend  | FastAPI (Python)                  | Pydantic-Modelle legen das Datenformat fest und prüfen die LLM-Antwort |
| Frontend | Next.js (React)                   | Eigene URLs für Feed und Ereignis, schnelle erste Anzeige durch Server-Rendering |
| Hosting  | Gemieteter V-Server mit Docker    | Zwei Container (Next.js und FastAPI) mit Docker Compose, Deployment per SSH |
| LLM      | Anthropic Claude                  | Strukturierte Ausgabe als JSON nach unserem Schema                      |

**Punkte aus unserer Matrix in Aufgabe 7:** _(noch eintragen)_

### Begründung nach den Kriterien aus Aufgabe 7

- **Ökosystem:** FastAPI baut auf Pydantic auf. Damit beschreiben wir das
  Datenformat einmal und prüfen damit sowohl die API-Antworten als auch die
  Ausgabe des LLM. Tests laufen mit pytest und dem `TestClient` von FastAPI, die
  API-Dokumentation unter `/docs` entsteht automatisch. Für Python gibt es
  Bibliotheken für HTTP-Abrufe und Textextraktion sowie ein offizielles SDK von
  Anthropic. Next.js baut auf React auf, dem Frontend-Framework mit dem grössten
  Ökosystem, und bringt Routing und Server-Rendering mit. ESLint, Prettier und
  Vitest setzen wir wie in jedem React-Projekt für die Guardrails ein.
- **Leistung:** Für den PoC unkritisch. Die Zusammenfassung wird im Voraus
  berechnet (R8), die API liest nur gespeicherte JSON-Dateien. Next.js rendert die
  Seiten auf dem Server, dadurch erscheint der Inhalt auf dem Smartphone schnell,
  auch bevor das ganze JavaScript geladen ist.
- **Kosten:** Alle Frameworks sind Open Source und gratis. Kosten entstehen nur
  für den V-Server und die LLM-Aufrufe (siehe unten).
- **Skalierbarkeit:** Für den PoC reichen zwei Container auf einem Server. Weil die
  API nur liest und die Vorberechnung von den Anfragen getrennt ist, liessen sich
  Frontend und API später ohne Umbau mehrfach starten.

### Verworfene Alternativen

- **Flask:** bekannt und einfach, aber ohne eingebaute Prüfung der Daten. Diese
  müssten wir selbst schreiben.
- **Django:** bringt Admin, Datenbank und Login mit, die der PoC nicht braucht.
- **React mit Vite:** einfacher, ergibt aber nur statische Dateien. Für das
  Routing bräuchten wir eine zusätzliche Bibliothek, und der Inhalt erscheint erst,
  wenn das ganze JavaScript geladen ist.

## Architektur

Der Prototyp besteht aus zwei getrennten Teilen:

1. **Vorberechnung:** Ein Python-Skript im Backend sucht über GDELT die Artikel
   zum Ereignis, lädt deren Text, lässt das LLM die Sätze mit Quellen-ID und Zitat
   schreiben und prüft jedes Zitat. Das Ergebnis wird als JSON-Datei unter
   `data/events/` gespeichert. Nur dieser Teil braucht Internet und den
   API-Schlüssel. Er läuft lokal bei einem Teammitglied, nie in der CI (R9) und
   nie auf dem Server.
2. **App:** FastAPI liest die gespeicherten Ergebnisse und liefert sie über die
   API aus. Next.js zeigt die Seiten an und holt die Daten bei FastAPI. Dieser Teil
   braucht kein Internet und keinen Schlüssel, deshalb läuft er auch im offline
   1:1 Check.

```mermaid
flowchart TB
    subgraph vorberechnung["Vorberechnung: lokal, mit Internet"]
        direction LR
        gdelt["GDELT DOC API"] --> suche["Artikel suchen"]
        suche --> laden["Text von den Artikel-URLs laden"]
        laden --> llm["Claude: Sätze mit Quellen-ID und Zitat"]
        llm --> pruefung["Zitatprüfung"]
    end
    vorberechnung -->|"speichert"| daten[("data/events/*.json")]
    subgraph server["V-Server: Docker Compose"]
        direction LR
        api["FastAPI"] -->|"JSON über /api/..."| web["Next.js"]
    end
    daten -->|"im Image enthalten"| server
    server -->|"Seiten"| browser["Browser auf dem Smartphone"]
```

Die gespeicherten Ergebnisse enthalten nur kurze Originalzitate mit Link, nie
ganze Artikel (R7).

## Ordnerstruktur

```text
backend/
  app/          FastAPI: API-Endpunkte, liefert die gespeicherten Ergebnisse aus
  pipeline/     Vorberechnung: GDELT, Text laden, LLM, Zitatprüfung
  tests/        pytest
  pyproject.toml
frontend/       Next.js
data/
  events/       gespeicherte Ergebnisse, eine JSON-Datei pro Ereignis
  example-event.json
docs/
  assets/       Bilder und Belege
```

Der Python-Code liegt bewusst in `app/` und nicht in einem Paket namens
`prisma`, weil es auf PyPI bereits ein Paket mit diesem Namen gibt.

## Datenformat eines Ereignisses

Alle Teile bauen gegen dieses Format: die Vorberechnung schreibt es, die API
liefert es aus, das Frontend zeigt es an. Feldnamen sind Englisch in
`snake_case`. Ein vollständiges Beispiel liegt in
[`data/example-event.json`](../data/example-event.json). Die Datei liegt bewusst
nicht in `data/events/`, damit die App sie nie als echtes Ereignis anzeigt.

**Ereignis**

| Feld           | Typ    | Bedeutung                                       |
| -------------- | ------ | ----------------------------------------------- |
| `id`           | Text   | Kurzname für die URL, z. B. `bahnausbau-lausanne-genf` |
| `title`        | Text   | Titel des Ereignisses auf Deutsch               |
| `generated_at` | Zeit   | Zeitpunkt der Vorberechnung (ISO 8601, UTC)     |
| `sources`      | Liste  | Alle verwendeten Quellen                        |
| `perspectives` | Liste  | Gruppen nach Kernaussage (R5)                   |
| `sentences`    | Liste  | Die Sätze des zusammengefassten Artikels, in Lesereihenfolge |

**Quelle** (`sources`)

| Feld           | Typ   | Bedeutung                                             |
| -------------- | ----- | ----------------------------------------------------- |
| `id`           | Text  | Eindeutig innerhalb des Ereignisses, z. B. `s1`        |
| `outlet`       | Text  | Name des Mediums                                      |
| `title`        | Text  | Titel des Artikels in der Originalsprache             |
| `url`          | Text  | Link zum Originalartikel                              |
| `language`     | Text  | `de`, `fr` oder `it`. Daraus ergibt sich die Sprachregion: Deutschschweiz, Romandie, italienische Schweiz |
| `published_at` | Datum | Erscheinungsdatum                                     |

**Perspektive** (`perspectives`)

| Feld    | Typ  | Bedeutung                                    |
| ------- | ---- | -------------------------------------------- |
| `id`    | Text | Eindeutig innerhalb des Ereignisses, z. B. `p1` |
| `label` | Text | Kernaussage auf Deutsch                      |

**Satz** (`sentences`)

| Feld                | Typ          | Bedeutung                                                     |
| ------------------- | ------------ | ------------------------------------------------------------- |
| `text`              | Text         | Der Satz auf Deutsch                                          |
| `source_id`         | Text         | Verweis auf eine Quelle                                       |
| `quote`             | Text         | Wörtliches Zitat in der Originalsprache der Quelle (R4, R6)   |
| `quote_translation` | Text oder `null` | Deutsche Übersetzung des Zitats, nur bei `fr` und `it`. Wird mit «automatisch übersetzt» angezeigt |
| `perspective_id`    | Text oder `null` | Verweis auf eine Perspektive, `null` bei neutralen Fakten |

Regeln:

- Gespeichert werden nur Sätze, deren Zitat die Zitatprüfung bestanden hat.
- Jede `source_id` und jede `perspective_id` muss im selben Ereignis existieren.

**API-Endpunkte**

| Methode und Pfad         | Antwort                                                                  |
| ------------------------ | ------------------------------------------------------------------------ |
| `GET /api/health`        | `{"status": "ok"}`                                                       |
| `GET /api/events`        | Liste mit `id`, `title`, `generated_at`, `source_count` und `languages` pro Ereignis |
| `GET /api/events/{id}`   | Das ganze Ereignis im Format oben                                        |

## Hosting und Deployment

- Der Prototyp läuft auf einem gemieteten V-Server (IaaS) mit Docker Compose und
  zwei Containern:
  - `frontend`: der Next.js-Server
  - `backend`: FastAPI mit den gespeicherten Ergebnissen
- Von aussen erreichbar ist nur Next.js. Anfragen an `/api/...` leitet Next.js an
  FastAPI weiter. So hat der Prototyp eine einzige Adresse und braucht keine
  CORS-Einstellung.
- Jeder Push auf `main` startet in GitHub Actions zuerst Lint und Tests. Nur wenn
  alles grün ist, werden die Images gebaut und per SSH auf dem Server gestartet.
  Wie die Images auf den Server kommen, legt Milo in #9 fest.
- Zugangsdaten für den Server liegen nur in den GitHub Secrets. Der Server
  braucht keinen API-Schlüssel für das LLM.

```mermaid
flowchart LR
    push["Push auf main"] --> tests["Lint und Unit-Tests"]
    tests -->|"alle grün"| build["Docker-Images bauen"]
    tests -->|"ein Test rot"| stopp["Kein Release"]
    build --> deploy["Per SSH auf dem V-Server starten"]
```

## LLM-Anbieter und Kosten

- **Anbieter und Modell:** Anthropic, Claude Opus 5.5 (`claude-opus-5-5`).
- **Strukturierte Ausgabe:** Das LLM antwortet als JSON nach unserem Schema.
  Das garantiert das Format, aber nicht, dass ein Zitat stimmt. Deshalb prüft
  unser eigener Code jedes Zitat (R4).
- **Kosten:** Ein Durchlauf mit rund 12 Artikeln kostet nach Listenpreis
  (4 USD pro Million Eingabe-Tokens, 20 USD pro Million Ausgabe-Tokens) etwa
  0.10 bis 0.30 USD. Weil jedes Ereignis nur einmal berechnet wird (R8), bleiben
  die Kosten im PoC bei wenigen Franken.
- **Kostenlimit:** Das Konto wird mit Guthaben im Voraus aufgeladen, ohne
  automatisches Nachladen. Mehr als das geladene Guthaben kann nicht ausgegeben
  werden.
- **Schlüssel:** nur in der lokalen `.env` der Person, die die Vorberechnung
  startet. Nie im Code, nie in der CI, nie auf dem Server.

## Offene Punkte

- **Adresse des Servers:** Domain und HTTPS sind noch offen. Für die Nutzertests
  in Aufgabe 13 muss die App auf dem Smartphone ohne Warnung erreichbar sein (R11).
  Wird mit #8 geklärt.
- **Konto beim LLM-Anbieter:** Wer das Konto führt und das Guthaben lädt, ist noch
  offen. Muss vor #15 geklärt sein.

## Gestaltungsentscheide

Folgt mit #19.

## Stand

Folgt mit #20.
