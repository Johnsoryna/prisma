# Risiken und Planung

## Projektbeschreibung

- **Problem:**
  Bei jedem grösseren Ereignis in der Schweiz (z. B. Infrastruktur- oder
  Politikthemen) berichten Medien aus den verschiedenen Sprachregionen
  unterschiedlich – mit anderer Gewichtung, anderen Zahlen oder widersprüchlichen
  Aussagen. Wer sich ein vollständiges Bild machen will, müsste ein Dutzend
  Artikel in mehreren Sprachen lesen und selbst vergleichen. Das macht praktisch
  niemand – nicht aus Desinteresse, sondern weil die Zeit fehlt.
  Die Folge: Leser:innen bekommen meist nur einen einzigen, unvollständigen
  Blickwinkel auf ein Ereignis und wissen oft nicht einmal, dass andere Quellen
  etwas anderes berichten.

- **Zielgruppe:**
  Personen in der Schweiz, die News auf dem Smartphone konsumieren und sich kurz
  im Alltag informieren (z. B. im Zug, beim Frühstück, in der Pause) – also
  wenig Zeit haben, aber trotzdem wissen möchten, ob eine Meldung über mehrere
  Quellen und Sprachregionen hinweg übereinstimmt oder nicht.

- **Lösung:**
  Prisma ist eine News-App, die zu einem Ereignis automatisch mehrere Quellen aus
  verschiedenen Sprachregionen (DE/FR/IT) zusammenträgt und daraus einen einzigen
  Artikel erstellt, in dem jeder Satz einer konkreten Quelle zugeordnet ist. So
  sieht man auf einen Blick, wo sich Quellen decken und wo sie widersprechen –
  ohne selbst ein Dutzend Artikel vergleichen zu müssen.

- **Rollen im Team:**

  | Person    | GitHub            | Verantwortungsbereich                                |
  | --------- | ----------------- | ---------------------------------------------------- |
  | John      | `Johnsoryna`      | Product Owner, Architektur, User Stories und Backlog |
  | Samuel    | `Samusn`          | Backend (Python)                                     |
  | Arishamos | `Arishamos6226`   | Frontend (React)                                     |
  | Milo      | `miloruf`         | CI/CD mit GitHub Actions                             |

- **Was der Prototyp beweisen soll:**
  Der PoC muss zeigen, dass sich zu einem realen Beispielereignis mehrere
  Quellenartikel automatisiert beschaffen und zu einem einzigen Artikel mit
  Satz-für-Satz-Quellenzuordnung zusammenführen lassen – nicht nur als
  UI-Mockup, sondern mit echter Datenverarbeitung im Hintergrund.
  Zusätzlich soll der Prototyp zeigen, dass Nutzer:innen im Flow
  *Feed → Ereignis → Quellen-Popup → Perspektiven-Vergleich* den Unterschied
  zwischen einer neutral zusammengefassten Meldung und einer quellentransparenten
  Mehrperspektiven-Ansicht tatsächlich verstehen.

- **Beispielereignis:**
  Als Testfall für den ganzen PoC dient das Ereignis aus unserem Pitch:
  *Bahnausbau Lausanne–Genf: Wer bezahlt die Mehrkosten?* Die Quellen sind sich
  dort uneinig: Ein Teil sagt, der Bund müsse die Mehrkosten übernehmen, ein
  anderer Teil, die Kantone Waadt und Genf sollen sich beteiligen. Wenn in diesem
  Dokument vom «Beispielereignis» die Rede ist, ist dieses Ereignis gemeint.

## Risikotabelle

Skala für Wahrscheinlichkeit und Auswirkung: niedrig, mittel, hoch.

| Nr. | Risiko | Wahrscheinlichkeit | Auswirkung | Massnahme |
| --- | ------ | ------------------ | ---------- | --------- |
| R1 | **GDELT liefert nur Metadaten, keinen Volltext.** Die DOC-API gibt Titel, URL, Sprache und Datum zurück. Für eine Satz-für-Satz-Zuordnung brauchen wir aber den Artikeltext. | hoch | hoch | GDELT nur zum Finden der Artikel verwenden. Den Text holt das Backend selbst von der Artikel-URL. Spike in der ersten Prototyp-Lektion mit dem Beispielereignis. Rückfallebene: ein fester Datensatz mit rund 12 von Hand gesammelten Artikeln als Testdaten im Repository, damit die Pipeline trotzdem gebaut werden kann. |
| R2 | **Volltext lässt sich nicht zuverlässig laden.** Viele Schweizer Medien haben eine Paywall oder blockieren automatische Abrufe, und jede Website hat eine andere HTML-Struktur. | hoch | mittel | Für den PoC frei zugängliche Quellen bevorzugen (z. B. SRF, RTS, RSI, swissinfo). Pro Quelle festhalten, ob der Abruf klappt. Artikel ohne lesbaren Text werden übersprungen statt abgebrochen. Ob dafür eine Bibliothek zur Textextraktion nötig ist, entscheidet das Team (neue Abhängigkeit). |
| R3 | **Zu wenige Schweizer Quellen in allen drei Sprachen.** Findet GDELT zum Ereignis kaum italienischsprachige oder Westschweizer Artikel, kann der PoC den Vergleich DE/FR/IT nicht zeigen. Zudem durchsucht die DOC-API nach unserem Stand nur die letzten rund drei Monate. | mittel | hoch | Im Spike zählen, wie viele Artikel pro Sprache GDELT zum Beispielereignis liefert. Mindestziel: 6 Artikel aus mindestens 2 Sprachregionen. Ist das Ereignis zu alt oder zu dünn, wählen wir ein aktuelles Ereignis mit guter Abdeckung. |
| R4 | **Das LLM erfindet Aussagen oder ordnet sie der falschen Quelle zu.** Das widerspricht direkt unserem Kernversprechen «Jeder Satz ist belegt». Ein einfacher Faithfulness-Check kann solche Fehler übersehen (Risiko aus dem Design Sprint). | hoch | hoch | Das LLM muss zu jedem Satz die Quellen-ID **und ein wörtliches Zitat** aus dem Originaltext liefern (strukturierte Ausgabe als JSON). Das Backend prüft automatisch, ob das Zitat wirklich im Quelltext steht. Sätze ohne gültigen Beleg werden verworfen. Diese Prüfung bekommt pytest-Tests mit echten und absichtlich falschen Zitaten. Zusätzlich prüfen wir 20 Sätze von Hand. |
| R5 | **Widersprüche werden falsch erkannt.** Ob zwei Quellen sich widersprechen oder nur anders formulieren, ist für ein LLM schwer zu unterscheiden. Ein falscher Widerspruch zerstört das Vertrauen. | hoch | mittel | Im PoC keine eigene Widerspruchslogik: Das LLM gruppiert die Aussagen nur nach Kernaussage und zeigt sie mit Quellen und Sprachregion nebeneinander. Am Beispielereignis prüfen wir von Hand, ob die beiden Lager (Bund zahlt / Kantone beteiligen sich) richtig getrennt werden. |
| R6 | **Übersetzung bricht den Beleg.** Die Quellen sind auf Deutsch, Französisch und Italienisch. Wird vor der Prüfung übersetzt, steht das Zitat nicht mehr wörtlich im Original. | mittel | mittel | Zitate werden immer in der Originalsprache geprüft und gespeichert. Die Übersetzung ist nur eine Anzeige mit Hinweis «automatisch übersetzt» und Link zum Original, wie im Figma-Prototyp. |
| R7 | **Urheberrecht: In der Schweiz und der EU gibt es kein «Fair Use».** Volltexte zu speichern oder anzuzeigen ist ohne Lizenz heikel (Risiko aus dem Design Sprint). | mittel | hoch | Der PoC zeigt nur kurze Originalzitate mit Quellenangabe und Link, nie den ganzen Artikel. Volltexte werden nicht im Repository gespeichert und nicht öffentlich ausgeliefert. Für ein echtes Produkt wären Lizenzen nötig (Geschäftsmodell «Revenue Sharing»), das ist nicht Teil des PoC. |
| R8 | **Kosten, Rate-Limit und Antwortzeit der LLM-API.** Rund 12 Artikel ergeben lange Eingaben. Ein Durchlauf kann Kosten verursachen und deutlich länger dauern, als jemand in der App wartet. Welchen Anbieter wir nutzen, ist noch offen. | mittel | mittel | Die Zusammenfassung wird pro Ereignis einmal im Voraus berechnet und gespeichert. Die App liest nur das gespeicherte Ergebnis. Kostenlimit beim Anbieter setzen. Der API-Schlüssel liegt nur in einer lokalen `.env` bzw. in den GitHub Secrets, nie im Code. Anbieter in der ersten Prototyp-Lektion festlegen. |
| R9 | **Tests mit einem LLM sind nicht stabil.** Das LLM antwortet nicht immer gleich, kostet bei jedem Aufruf und braucht einen Schlüssel. Tests in der CI würden zufällig fehlschlagen. | hoch | mittel | In pytest wird der LLM-Aufruf durch gespeicherte Beispielantworten ersetzt (Mock). Die CI ruft nie die echte API auf. Getestet wird unsere eigene Logik: Zitatprüfung, Zuordnung, Datenformat. |
| R10 | **Wenig Erfahrung mit GDELT und LLM-APIs im Team.** *(Annahme, im Team zu bestätigen.)* Niemand hat bisher eine Pipeline gebaut, die externe Daten abruft und mit einem LLM verarbeitet. | hoch | mittel | Die riskanten Teile (R1, R4) zuerst als kleine Spikes bauen, jeweils zu zweit. Jede Person muss den gemergten Code im 1:1 Check erklären können, deshalb Review durch eine zweite Person (siehe `arbeitsweise.md`). |
| R11 | **Deployment für Nutzertests scheitert.** Für die Nutzertests in Aufgabe 13 muss die App auf einem Smartphone erreichbar sein. Wo Backend und Frontend laufen, ist noch nicht entschieden. | mittel | mittel | In der ersten Prototyp-Lektion eine leere Version veröffentlichen. Weil die Ergebnisse im Voraus berechnet werden (R8), kann das Frontend notfalls mit gespeicherten JSON-Daten statisch ausgeliefert werden. |
| R12 | **Nutzer:innen sehen keinen Mehrwert zu einer normalen News-App.** Quellentransparenz wird nicht verstanden (Target Risk aus dem Design Sprint). | mittel | hoch | Im Design Sprint haben 3 von 3 Testpersonen den Testauftrag gelöst. Der PoC übernimmt deshalb den getesteten Flow unverändert. Neu ist nur, dass echte Daten statt Beispieltext angezeigt werden. Ob die echten Ergebnisse genauso verständlich sind, prüfen wir in den Nutzertests in Aufgabe 13. |

## Priorisierung und Massnahmen

Zuerst kommen die Risiken mit hoher Wahrscheinlichkeit **und** hoher Auswirkung,
danach die mit einer hohen und einer mittleren Bewertung. Eine Ausnahme ist R12:
Es ist mittel/hoch bewertet, steht aber auf Platz 4, weil der Design Sprint es
schon teilweise geprüft hat (3 von 3 Testpersonen haben den Testauftrag gelöst).

| Priorität | Risiken | Begründung |
| --------- | ------- | ---------- |
| 1 | R1, R4 | Beide hoch/hoch. Scheitert eines davon, ist die Kernidee technisch nicht machbar: ohne Text keine Zuordnung, ohne geprüfte Zuordnung kein «Jeder Satz ist belegt». Massnahme: genau diese Teile im Prototyp echt umsetzen. |
| 2 | R3, R7 | Hohe Auswirkung. R3 entscheidet, ob der Sprachvergleich überhaupt gezeigt werden kann. R7 bestimmt, was der PoC anzeigen darf. |
| 3 | R2, R5, R9, R10 | Hohe Wahrscheinlichkeit, aber mit einer Rückfallebene beherrschbar (Testdaten, einfache Gruppierung, Mock, Spikes). |
| 4 | R6, R8, R11, R12 | Mittel/mittel oder durch den Design Sprint bereits teilweise geprüft. Werden mitbehandelt, aber nicht zuerst. |

Für die zwei wichtigsten Risiken gilt konkret:

- **R1 vermeiden:** Wir verlassen uns nicht darauf, dass GDELT Text liefert. GDELT
  sucht, unser Backend lädt. Klappt das Laden nicht, arbeiten wir mit dem festen
  Testdatensatz weiter. So hängt der Rest des Projekts nicht an diesem Risiko.
- **R4 verkleinern:** Wir vertrauen dem LLM nicht, sondern prüfen jeden Beleg mit
  eigenem, getestetem Code. Lieber ein kürzerer Artikel mit nur belegten Sätzen als
  ein vollständiger Artikel mit einem erfundenen Satz.

## Kritische Umsetzungspunkte

Diese drei Punkte muss der Prototyp in Aufgabe 12 echt zeigen, nicht als Mockup:

1. **Quellen beschaffen (R1, R2, R3).** Zum Beispielereignis findet das Backend
   über GDELT passende Artikel und lädt deren Text. Ziel: mindestens 6 Artikel aus
   mindestens 2 Sprachregionen.
2. **Zusammenfassung mit geprüftem Beleg pro Satz (R4, R6, R9).** Das Backend
   erzeugt mit dem LLM einen Artikel, in dem jeder Satz eine Quellen-ID und ein
   wörtliches Zitat hat. Die automatische Zitatprüfung verwirft unbelegte Sätze und
   ist mit pytest getestet.
3. **Durchgehender Datenfluss bis in die App (R5, R11).** Das React-Frontend holt
   das Ergebnis über die Backend-API und zeigt den getesteten Flow mit echten Daten:
   Feed → Ereignis → Quellen-Popup mit Originalzitat → Perspektiven-Vergleich
   nach Sprachregion. Mindestens 2 Sprachregionen wie in Punkt 1 und R3, Ziel
   sind alle drei (DE/FR/IT).

Bewusst **nicht** Teil des PoC, weil sie kein Kernrisiko sind: Login und Konto,
Push-Benachrichtigungen, Premium-Abo, Personalisierung, automatisches Erkennen
neuer Ereignisse, Abdeckungs-Score und optischer Feinschliff.
