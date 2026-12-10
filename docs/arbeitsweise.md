# Arbeitsweise

## Team und Verantwortlichkeiten

Alle vier Teammitglieder programmieren mit und übernehmen Aufgaben im ganzen Projekt.
Zusätzlich verantwortet jede Person einen Bereich: Sie entscheidet dort abschliessend
und reviewt die Pull Requests, die diesen Bereich betreffen.

| Person      | GitHub          | Verantwortungsbereich                                |
|-------------|-----------------|------------------------------------------------------|
| John        | `Johnsoryna`    | Product Owner, Architektur, User Stories und Backlog |
| Samuel Soun | `Samusn`        | Backend (Python)                                     |
| Arishamos   | `Arishamos6226` | Frontend (React)                                     |
| Milo        | `miloruf`       | CI/CD mit GitHub Actions                             |

## Aufgabenverteilung

- Alle Aufgaben werden als GitHub-Issues erfasst. Der Product Owner schreibt User
  Stories und Arbeitspakete als Issues und legt ihre Priorität fest.
- Jedes Issue ist genau einer Person zugewiesen, bevor die Arbeit daran beginnt.
- Ein Pull Request verweist mit `Closes #<Nummer>` auf sein Issue. So wird das Issue
  beim Merge automatisch geschlossen.

## Git-Workflow

- Jede Person committet mit ihrer eigenen Git-Identität (echter Name und eigene
  E-Mail-Adresse). Vor dem ersten Commit prüfen: `git config user.name` und
  `git config user.email`.
- Niemand committet direkt auf `main`. Gearbeitet wird auf kurzlebigen Branches:
  - `feature/<thema>` für neue Funktionen
  - `bugfix/<thema>` für Fehlerbehebungen
  - `docs/<thema>` für Dokumentation
  - `renovate/…` nur für automatische Abhängigkeits-Updates durch Renovate
- Das Thema im Branch-Namen ist englisch und besteht nur aus Kleinbuchstaben, Ziffern
  und Bindestrichen, zum Beispiel `feature/risk-table`.
- Änderungen kommen nur über einen Pull Request auf `main`, den mindestens ein anderes
  Teammitglied reviewt und genehmigt hat. Niemand genehmigt den eigenen Pull Request.
- Pull Requests werden mit einem Merge-Commit gemergt. Squash- und Rebase-Merges sind
  abgeschaltet, damit die Commits aller Personen im Verlauf erhalten bleiben.

## KI-Einsatz und Review

- Das Team nutzt Claude (Chat und Claude Code), um Code und Tests zu entwerfen,
  unbekannten Code zu erklären und Gegenfragen zu den eigenen Ideen zu stellen.
- Die Regeln für KI-Agenten stehen in [`AGENTS.md`](../AGENTS.md). Das ist der einzige
  Ort für Agent-Regeln, für alle KI-Werkzeuge. `CLAUDE.md` verweist nur darauf.
  `AGENTS.md` legt fest, dass `docs/` die Quelle der Wahrheit ist und Vorrang vor
  Prompts und Issues hat.
- `AGENTS.md` ist eine Bitte an den Agenten, kein Guardrail: Sie steuert, prüft aber
  nichts.
- Wer einen Pull Request öffnet, ist für jede Zeile darin verantwortlich, egal ob sie
  von Hand oder mit KI entstanden ist.
- Die Beschreibung eines Pull Requests schreibt die Person, die ihn öffnet, in eigenen
  Worten: was geändert wurde, warum und wie es getestet wurde. So erklären kann es nur,
  wer die Änderung versteht.

## Guardrails

Bereits aktiv auf `main`:

- Pull Request erforderlich, keine direkten Pushes.
- Eine Genehmigung erforderlich. Den letzten Push muss jemand anderes genehmigen als
  die Person, die ihn gemacht hat.
- Genehmigungen verfallen, sobald neue Commits gepusht werden.
- Nur Merge-Commits erlaubt, Squash- und Rebase-Merges sind abgeschaltet.
- Force-Pushes und das Löschen des Branches sind gesperrt.

Bereits aktiv für alle Branches:

- Ein Ruleset erlaubt nur neue Branches, die mit `feature/`, `bugfix/`, `docs/` oder
  `renovate/` beginnen. Andere Branch-Namen lehnt GitHub beim Push ab.
- **Branch-Namen-Check** in der CI (`.github/workflows/branch-name.yml`): Bei jedem
  Pull Request auf `main` dürfen nach dem Präfix nur Kleinbuchstaben, Ziffern und
  Bindestriche folgen. `renovate/` ist davon ausgenommen.

Geplant für Aufgabe 12 (verantwortlich: Milo):

- **CI mit GitHub Actions** bei jedem Pull Request: Backend-Tests mit pytest und
  Linting mit Ruff, Frontend-Build und Linting.
- Der CI-Job wird zum **Pflicht-Check** (Required Status Check). Ein Pull Request mit
  fehlgeschlagenem Check kann nicht gemergt werden.
- **Pre-Commit-Hook**, der vor jedem Commit lokal Ruff ausführt. Er lässt sich mit
  `--no-verify` umgehen und ergänzt die CI deshalb nur, ersetzt sie aber nicht.
