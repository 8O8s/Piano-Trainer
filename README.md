# Projektdokumentation - Piano-Trainer

## Projektübersicht & Zugänge

| Angabe | Inhalt |
|---|---|
| Projekttitel | Piano-Trainer |
| Verfasser/in | Hou Yün Kevin Chiu, VZBISa |
| GitHub-Repository | [github.com/8O8s/Piano-Trainer](https://github.com/8O8s/Piano-Trainer) (öffentlich) |
| Aktuelle App | [kevins-piano-trainer.netlify.app](https://kevins-piano-trainer.netlify.app/) |
| Getestete Version | [v1.0-evaluation](https://github.com/8O8s/Piano-Trainer/tree/v1.0-evaluation) (Commit `62303d3`) |
| Testzugänge | Nicht erforderlich |
| Figma / Referenz-Mockup | [Piano-Trainer-Mockup (Figma)](https://www.figma.com/proto/5hwMjN6AA9EB78zNbcKmln/Piano-Trainer-Mockup?node-id=1-286&page-id=0%3A1&t=EvJIkcNKVjb2Bnyu-1) |
| Weitere Artefakte [Optional] | [Übung 8: Ideenfindung](docs/01-understand/uebung-08-ideenfindung.pdf), [Übung 9: Personas, Skizzen und User Journey Map](docs/02-sketch/uebung-09-personas-sketch-journey.pdf), [Übung 10: UI-Mockup](docs/03-decide/uebung-10-ui-mockup.pdf), [KI-Log](docs/ki-einsatz.md) |

> **Zugriff:** Stellt sicher, dass alle Dozierenden auf das Repository, die App und die verlinkten Artefakte zugreifen können.

> **Testzugänge:** Verwendet eigens eingerichtete Testkonten mit unkritischen Daten. Bei einem öffentlichen Repository gebt ihr hier nur den vereinbarten Bereitstellungsweg an. Persönliche Passwörter, API-Schlüssel und andere Geheimnisse dürfen nicht im Repository stehen.

## Inhaltsverzeichnis

[Projektübersicht & Zugänge](#projektübersicht--zugänge)

1. [Ausgangslage](#1-ausgangslage)
2. [Lösungsidee](#2-lösungsidee)
3. [Vorgehen & Artefakte](#3-vorgehen--artefakte)
    1. [Understand & Define](#31-understand--define)
    2. [Sketch](#32-sketch)
    3. [Decide](#33-decide)
    4. [Prototype](#34-prototype)
    5. [Validate](#35-validate)
4. [Erweiterungen [Optional]](#4-erweiterungen-optional)
5. [Projektorganisation [Optional]](#5-projektorganisation-optional)
6. [KI-Deklaration](#6-ki-deklaration)
7. [Anhang [Optional]](#7-anhang-optional)

> **Hinweis:** Massgeblich sind die im **Unterricht** und auf **Moodle** kommunizierten Anforderungen.

## 1. Ausgangslage
Viele Menschen möchten Klavier spielen lernen, um ihre eigenen Lieblingsstücke spielen zu können. Wer ohne Lehrperson lernt, stösst dabei auf mehrere Hürden. Der Problemraum liegt in den Bereichen Bildung, Freizeit und Digitalisierung.

- **Problem:**
  - Selbstlernende haben niemanden, der ihnen zeigt, wie und was sie üben sollen.
  - Motivation entsteht vor allem durch Stücke, die man selbst spielen möchte, nicht durch vorgegebene Übungsstücke. Diese Wunschstücke sind für Anfänger:innen aber oft zu schwer.
  - YouTube-Tutorials sind zum Mitschauen gemacht, nicht zum Lernen: Es gibt kein Feedback, kein Tempo pro Abschnitt und keine Noten.
  - Gute Lern-Apps (z. B. Flowkey) kosten 10–20 CHF pro Monat und haben den Wunschsong oft nicht im Katalog. Privatunterricht kostet rund 100 CHF pro Stunde.
- **Ziele:**
  - Selbstlernende können ein selbst gewähltes Stück mithilfe einer MIDI-Datei Schritt für Schritt lernen.
  - Der Lernfortschritt wird sichtbar: Was sitzt schon, was muss noch geübt werden?
  - Die Lösung ist kostenlos und unabhängig von einem fixen Song-Katalog.
- **Primäre Zielgruppe:** Selbstlernende Klavier-Anfänger:innen ohne Lehrperson, die ihre Lieblingsstücke spielen möchten, oft Studierende mit wenig Zeit und Budget.
- **Weitere Stakeholder [Optional]:** Fortgeschrittene Selbstlernende, die ein bestimmtes schweres Stück («Traumstück») erarbeiten wollen.


## 2. Lösungsidee
Der Piano-Trainer ist eine Web-App, mit der man Klavier mit den eigenen Lieblingsstücken lernt. Statt auf einen fixen, oft kostenpflichtigen Song-Katalog angewiesen zu sein, importiert man MIDI-Dateien der Stücke, die man spielen möchte. Die App zeigt dazu die Noten und eine virtuelle Klaviatur an, die die zu spielenden Tasten hervorhebt.

- **Hauptworkflow:** Song importieren → Angaben prüfen und speichern → im Katalog auf «Üben» klicken → in Etappen üben → Etappe auf «kann ich» setzen → gelernte Etappen im ganzen Song zusammensetzen. Sind alle Etappen gelernt, ist der Song geschafft.
- **Kernfunktionalität:**
  - **Song importieren:** MIDI-Datei per Drag & Drop oder Dateiauswahl hochladen; der Song wird gespeichert und erscheint im Katalog.
  - **Katalog verwalten:** Alle importierten Songs anzeigen, Angaben (Titel, Komponist/Interpret, …) bearbeiten und Songs löschen.
  - **Song üben:** Übungsseite mit Piano-Roll oder Noten oben und Klaviatur unten. Das Stück ist in Etappen à 4 Takte aufgeteilt und lässt sich auch als ganzer Song üben.
  - **Fortschritt festhalten:** Jede Etappe hat einen Status (offen, am Üben, kann ich). Katalog und Startseite zeigen, wie viele Etappen gelernt sind.
  - **Weiter lernen:** Zuletzt geübte Songs auf der Startseite, Wiedereinstieg mit einem Klick.
- **Annahmen [Optional]:**
  - Selbstlernende bleiben motivierter, wenn sie mit ihrem Wunschstück üben statt mit vorgegebenen Übungsstücken.
  - Ein schweres Stück wird machbarer, wenn es in kleine Lernetappen zerlegt wird.
  - Sichtbarer Fortschritt ersetzt teilweise das fehlende Feedback einer Lehrperson.
- **Abgrenzung [Optional]:** Bewusst nicht enthalten sind:
  - Benutzerkonten: Alle Besucher:innen sehen und bearbeiten denselben Katalog.
  - Bewertung von Spieltechnik und Rhythmus: Der Warte-Modus (Kap. 4.1.1) prüft nur, ob die richtigen Tasten gespielt werden.
  - Erkennung über das Mikrofon
  - Suche oder Download von MIDI-Dateien in der App: Die Dateien bringt man selbst mit.
  - Optimierung für Smartphones: Die App ist für Laptop und Tablet am Klavier gestaltet.

## 3. Vorgehen & Artefakte
Die Durchführung erfolgt phasenbasiert in Anlehnung an einen Design Sprint (Understand & Define, Sketch, Decide, Prototype, Validate).

### 3.1 Understand & Define
- **Zielgruppenverständnis:**
  - **Problemraumanalyse (Übung 8):** Drei Nutzergruppen mit Bedürfnissen und Herausforderungen:

    | Nutzer:innen | Bedürfnisse | Kontext / Herausforderungen |
    |---|---|---|
    | Selbstlernende Klavier-Anfänger:innen ohne Lehrperson | Eigenen Lieblingssong lernen, motivierend, in kleinen Schritten | Wunschsong fehlt in Lern-Apps; YouTube-Tutorials sind zum Mitschauen gemacht (kein Feedback, kein Tempo pro Abschnitt, keine Noten) |
    | Studierende mit wenig Zeit und Budget | Gratis lernen, kurze Übungseinheiten | Abos kosten 10–20 CHF/Monat, Privatunterricht ca. 100 CHF/Std.; Übezeit knapp und unregelmässig |
    | Fortgeschrittene Selbstlernende mit einem Traumstück | Ein schweres Stück schrittweise lernen | Stück zu schwer, kein Feedback, unklar wo die Schwierigkeiten liegen, Motivation sinkt |

  - **How Might We:**
    - Wie könnten wir Klavierspieler:innen, die sich das Spielen selbst beibringen, ihr Lieblingsstück Schritt für Schritt lernen lassen?
    - Wie könnten wir ein zu schweres Stück aus einer MIDI-Datei automatisch in kleine, machbare Lernetappen zerlegen?
    - Wie könnten wir Lernenden ohne Lehrperson sichtbar machen, welche Stellen sie schon können und welche sie noch üben müssen?
  - **Recherche:** Bestehende Lösungen wurden verglichen: Synthesia und PianoBooster (eigener MIDI-Import möglich) sowie kataloggebundene Apps wie Flowkey.

    | Lösung | Eigene MIDI-Datei | Geführter Lernweg mit Fortschritt | Kosten |
    |---|---|---|---|
    | Synthesia | Ja | Nein | Nicht erhoben |
    | PianoBooster | Ja | Nein | Nicht erhoben |
    | Flowkey (Lern-App mit Katalog) | Nein | Ja | 10–20 CHF pro Monat |
    | **Piano-Trainer** | **Ja** | **Ja, in Etappen** | **Kostenlos** |

  - **Proto-Personas (Übung 9):**
    - **Billy Flowers, 21**, Klavier-Anfänger ohne Lehrperson. *Umfeld:* kleines Budget, keine Lehrperson, keine Musikerfahrung. *Ziele:* Lieblingssongs und Klavier spielen können. *Aufgaben:* regelmässig üben, korrekte Technik, Musiktheorie lernen. *Frustpunkte:* Wunschsong fehlt in Lern-Apps, YouTube-Tutorials helfen nicht beim Lernen.
    - **Emilia Galloti, 29**, fortgeschrittene Pianistin. *Umfeld:* beherrscht Musiktheorie, hat bereits eine gute Technik, übt regelmässig. *Ziele:* ein Traumstück spielen, ein Stück schrittweise meistern. *Aufgaben:* regelmässig üben, Klavierstück lernen. *Frustpunkte:* Notenblätter sind nicht interaktiv, kein direktes Feedback, sinkende Motivation.

    ![Steckbriefe der Proto-Personas Billy Flowers und Emilia Galloti](docs/01-understand/personas.png)

- **Wesentliche Erkenntnisse:**
  - Eigene MIDI-Dateien laden können bereits einige Programme (Synthesia, PianoBooster). Die Lücke ist also nicht der Import.
  - Keines dieser Programme macht aus der Datei einen geführten Lernweg mit Etappen und sichtbarem Fortschritt.
  - Kataloggebundene Apps wie Flowkey haben diesen Lernweg, aber nicht den gewünschten Song.
  - → Der Mehrwert des Piano-Trainers liegt in der Kombination: **eigener Song + geführter Lernweg**.

### 3.2 Sketch
- **Variantenüberblick:** Mit der Methode Crazy 8s habe ich den Ablauf vom Import bis zum Üben skizziert. Von den acht Feldern sind fünf ausgefüllt. Sie zeigen keine Alternativen, sondern je eine Seite der App:

  | Seite | Inhalt der Skizze |
  |---|---|
  | Startseite | Zuletzt geübte Songs als Kacheln |
  | Meine Songs | Liste aller Songs |
  | Import | Feld für die MIDI-Datei (Drag & Drop) und Upload-Button |
  | Song üben | Noten oben, Klaviatur unten |
  | Fortschritt | Fortschrittsbalken und schwierige Stellen zum Üben |
- **Skizzen:**
  - *Crazy 8s* mit den Dots (grün) und Kommentaren (mit Ausrufezeichen) aus dem Peer-Feedback:

    ![Crazy 8s mit fünf skizzierten Seiten, drei grünen Dots und Kommentaren](docs/02-sketch/crazy8s.png)
  - *Ausgearbeitete Skizze* nach dem Feedback:

    ![Ausgearbeitete Skizze mit Startseite, Songliste, Import, Übungsseite und Fortschritt](docs/02-sketch/skizze.png)

    Neu sind das Upload-Feld auf der Startseite sowie Handauswahl («Left/Right»), Tempo und «Wait mode» auf der Übungsseite. Handauswahl, Tempo und Warte-Modus habe ich später als Erweiterungen umgesetzt (Kap. 4.1.1 und 4.1.2). Nicht umgesetzt sind das Sortieren der Songs, die Übungszeit und die Seite mit häufigen Fehlern. Den Fortschritt zeigt die App stattdessen im Katalog, auf der Startseite und auf der Übungsseite.
  - **Feedback aus dem Peer-Dot-Voting:**
    - Das Drag-&-Drop-Feld soll auf die Startseite.
    - Auf der Übungsseite soll die Klaviatur ein- und ausgeblendet werden können (Toggle).
    - Die Song-Komponenten auf der Startseite seien überflüssig.

### 3.3 Decide
- **Gewählte Variante & Begründung:**
  - Die Skizzen zeigten einen zusammenhängenden Ablauf und keine Alternativen. Zu entscheiden war darum nicht zwischen Varianten, sondern welches Feedback ich übernehme.
  - Umgang mit dem Feedback: Das Drag-&-Drop-Feld wurde auf die Startseite verschoben, und auf der Übungsseite wurde ein Toggle für die Klaviatur vorgesehen. Die Song-Kacheln auf der Startseite wurden **trotz** Feedback beibehalten, weil das Weiterüben eines angefangenen Songs die häufigste Aufgabe ist und die Kacheln den Wiedereinstieg mit einem Klick ermöglichen.
  - **Entscheidkriterien:** Ausschlaggebend war der Aufwand für die Umsetzung.
  - Drei Varianten im eigentlichen Sinn habe ich später für den Aufbau der Übungsseite verglichen (Kap. 3.4.1).
- **End-to-End-Ablauf:** User Journey Map (SOLL) «Song importieren und spielen»:

  | | 1) MIDI-Datei herunterladen | 2) MIDI-Datei einfügen | 3) Song im Katalog anklicken | 4) Spielen |
  |---|---|---|---|---|
  | **Ziel** | MIDI-Datei des gewünschten Songs herunterladen | Per Drag & Drop oder Dateiauswahl importieren | Den importierten Song in der Liste anklicken | Übersichtliche Lernumgebung für den Song |
  | **Aktionen** | MIDI-Datei herunterladen → Anwendung öffnen | Datei einfügen → warten, bis sie hochgeladen ist | Katalog → Song anklicken | Gewünschte Einstellungen vornehmen |
  | **Touchpoints** | Internet, Browser | Import-Page | Katalog-Page | Übungs-Page |
  | **Emotion** | Glücklich | «Das ist einfach» | Klarheit | Glücklich |
  | **Risiko** | Keine MIDI-Datei gefunden | Datei kann nicht importiert werden | Falscher Song angeklickt | Falsche Einstellungen |
  | **Mitigation** | Hinweis, wo man MIDI-Dateien findet | MIDI-Format verlangen, klare Fehlermeldung | Klare Übersicht der Songs | Nutzerfreundliches UI |

  Original aus Übung 9 (die Tabelle oben ist sprachlich überarbeitet und ergänzt):

  ![Original der User Journey Map «Song importieren und spielen»](docs/03-decide/user-journey-map.png)

- **Mockup:** Link siehe «Figma / Referenz-Mockup» in der [Projektübersicht](#projektübersicht--zugänge). Das Mockup wurde in Figma ohne KI-Funktionen erstellt und ist klickbar (Navbar, Song-Kacheln und «Üben»-Buttons sind verlinkt).

  | Page | Inhalt / Zweck |
  |---|---|
  | Landing Page | Bereich «Weiter lernen» mit den zuletzt geübten Songs als Kacheln, Drag-&-Drop-Feld für den MIDI-Import |
  | Katalog | Liste aller importierten Songs (Titel – Interpret/Komponist) mit grünem «Üben»-Button |
  | Import | Eigene Seite mit grossem Upload-Feld |
  | Songpage | Songtitel, Notenblatt (oben) und virtuelle Klaviatur (unten) |

  | Landing Page | Katalog |
  |---|---|
  | ![Mockup der Landing Page mit drei Song-Kacheln und Upload-Feld](docs/03-decide/mockup-landing.png) | ![Mockup des Katalogs mit drei Songs und grünen Üben-Buttons](docs/03-decide/mockup-katalog.png) |
  | Oben die zuletzt geübten Songs mit Bild und Titel, darunter das Upload-Feld. Ein Klick auf eine Kachel öffnet den Song. | Pro Song eine Zeile mit Titel und Komponist oder Interpret. «Üben» öffnet die Songpage. |

  | Import | Songpage |
  |---|---|
  | ![Mockup der Import-Page mit Upload-Feld](docs/03-decide/mockup-import.png) | ![Mockup der Songpage mit Notenblatt und Klaviatur](docs/03-decide/mockup-songpage.png) |
  | Nur das Upload-Feld. Eine MIDI-Datei lässt sich auswählen oder hineinziehen. | Titel des Songs, darunter das Notenblatt und die Klaviatur. |

  Das Bild der Kachel «Never see me again» wurde nachträglich aus Lizenzgründen ersetzt (Kap. 7). Wie sich die fertige App vom Mockup unterscheidet, steht in Kap. 3.4.1.

  **Designentscheide (Übung 10):**
  - *Desktop statt Mobile:* Die App wird am Klavier auf Laptop oder Tablet genutzt. Ein Smartphone ist zu klein, um Notenblatt und Klaviatur gleichzeitig lesbar anzuzeigen. Zudem ist der Anschluss eines Pianos per USB-MIDI geplant.
  - *Einfache horizontale Navbar:* Wenige Hauptbereiche, flache Hierarchie, auf allen Pages identisch; das Logo führt zur Startseite.
  - *Landing Page für den schnellen Wiedereinstieg:* Die häufigste Aufgabe ist das Weiterüben; die zuletzt geübten Songs stehen darum ganz oben.
  - *Katalog als Liste:* Bei vielen Songs übersichtlicher als Kacheln; der grüne «Üben»-Button ist die einzige farbige Aktion (klarer Call-to-Action).
  - *Import über MIDI:* MIDI enthält die Noten als Daten (Tonhöhe, Dauer, Spur/Hand), daraus lassen sich Notenblatt und Tasten-Hervorhebung erzeugen.
  - *Songpage: Noten oben, Klaviatur unten:* entspricht der realen Situation am Klavier.
  - *Visuelles Design:* schlicht, viel Weissraum, Serifenschrift und cremefarbene Navbar als Anspielung auf Notenpapier.

  **Workflows (Übung 10):**
  1. *Song über den Katalog üben:* Landing Page → «Katalog» → Song suchen → «Üben» → Songpage.
  2. *Zuletzt geübten Song fortsetzen:* Landing Page → Kachel unter «Weiter lernen» → Songpage.
  3. *Neuen Song importieren:* MIDI-Datei auf der Landing Page oder der Import-Page hochladen → Song erscheint im Katalog → «Üben» → Songpage.

  Alle drei Workflows beginnen auf der Landing Page und enden auf der Songpage. Die Nummern an den Pfeilen entsprechen der Liste:

  ```mermaid
  flowchart TD
    L["Landing Page"]
    I["Import-Page"]
    U["MIDI-Datei hochladen"]
    K["Katalog: Song suchen"]
    S(["Songpage: Song üben"])

    L -->|"1: «Katalog»"| K
    L -->|"2: Kachel unter «Weiter lernen»"| S
    L -->|"3: Upload-Feld"| U
    L -->|"3: «Import»"| I
    I -->|"3"| U
    U -->|"3: Song erscheint"| K
    K -->|"1 und 3: «Üben»"| S
  ```

### 3.4 Prototype

#### 3.4.1. Entwurf (Design)
Beschreibt die Gestaltung und Interaktion.
> **Hinweis:** Hier wird der **Prototyp** beschrieben, nicht das **Mockup**.
- **Informationsarchitektur:** Die App hat eine flache Struktur mit der Startseite als Einstieg. Die Navbar (Logo, «Katalog», «Import») ist wie im Mockup auf jeder Seite gleich, der aktuelle Bereich ist hervorgehoben.

  | Seite | Zweck | Erreichbar über |
  |---|---|---|
  | Startseite (`/`) | Zuletzt geübte Songs fortsetzen, neuen Song importieren | Logo |
  | Katalog (`/katalog`) | Alle Songs mit Lernfortschritt | Navbar, nach dem Speichern oder Löschen |
  | Import (`/import`) | MIDI-Datei auswählen oder hineinziehen | Navbar |
  | Song bearbeiten (`/songs/[id]/bearbeiten`) | Angaben anpassen, Song löschen | Katalog, Übungsseite, automatisch nach dem Import |
  | Übungsseite (`/songs/[id]`) | Song in Etappen oder als Ganzes üben, Status setzen | «Üben» im Katalog, Kachel auf der Startseite |

  *Hauptweg:* Song importieren → Angaben prüfen und speichern → im Katalog auf «Üben» → Etappe üben → Etappe auf «kann ich» setzen → nächste Etappe → ganzer Song.

  *Abweichungen vom Mockup:*
  - *Neue Seite «Song bearbeiten»:* Der Titel wird beim Import aus dem Dateinamen übernommen und stimmt oft nicht. Darum öffnet sich nach dem Import direkt das Formular.
  - *Etappen und Status:* Sie waren im Mockup noch nicht enthalten. Sie zerlegen ein schweres Stück in kleine Schritte und machen den Fortschritt sichtbar (Annahmen in Kap. 2).
  - *Gestaltete Deckbilder:* Eine MIDI-Datei enthält kein Bild. Darum gestaltet die App aus Titel und Komponist automatisch ein Deckbild, das sich durch ein eigenes ersetzen lässt ([#35](https://github.com/8O8s/Piano-Trainer/issues/35)).
  - *Piano-Roll als Standardansicht:* siehe Designentscheidungen.
- **User Interface Design:** Links das Mockup aus Übung 10, rechts die fertige App. Übernommen sind Navbar, Serifenschrift für Titel, Cremeton und Grün für die Hauptaktion. Statt grauer Flächen gibt es helle Karten mit feinen Linien, und die Übungsseite ist neu dunkel ([#34](https://github.com/8O8s/Piano-Trainer/issues/34)). Die Screenshots zeigen Beispieldaten.

  *Startseite:*

  | Mockup | Fertige App |
  |---|---|
  | ![Mockup der Landing Page mit drei Bild-Kacheln und Upload-Feld](docs/03-decide/mockup-landing.png) | ![Startseite mit drei zuletzt geübten Songs, Deckbildern, Etappen-Skala und Upload-Feld](docs/04-prototype/screenshots/startseite.png) |

  Die zuletzt geübten Songs stehen zuoberst, damit man mit einem Klick weiterüben kann. Neu zeigt jede Kachel ein Deckbild und darunter den Fortschritt als Etappen-Skala: ein Strich pro Etappe, gelernte sind grün und länger.

  *Katalog:*

  | Mockup | Fertige App |
  |---|---|
  | ![Mockup des Katalogs mit grünen Üben-Buttons](docs/03-decide/mockup-katalog.png) | ![Katalog mit Deckbildern, Etappen-Skala und den Buttons Bearbeiten und Üben](docs/04-prototype/screenshots/katalog.png) |

  Die Liste ist geblieben. Dazu kamen das Deckbild, die Etappen-Skala und der Button «Bearbeiten». Er ist weiss, damit «Üben» die einzige grüne Aktion pro Song bleibt.

  *Import:*

  | Mockup | Fertige App |
  |---|---|
  | ![Mockup der Import-Seite mit Upload-Feld](docs/03-decide/mockup-import.png) | ![Import-Seite mit Hinweis auf erlaubte Dateien](docs/04-prototype/screenshots/import.png) |

  Die Texte sind neu deutsch. Der Hinweis auf erlaubte Dateien und die Erklärung «Was ist eine MIDI-Datei?» stammen aus der Evaluation (Kap. 3.5, I1).

  *Übungsseite:*

  | Mockup | Fertige App |
  |---|---|
  | ![Mockup der Songpage mit Notenblatt und Klaviatur](docs/03-decide/mockup-songpage.png) | ![Dunkle Übungsseite mit Etappen, Steuerleiste, Notenansicht, Klaviatur, Warte-Modus und Status](docs/04-prototype/screenshots/uebungsseite-noten.png) |

  Noten oben und Klaviatur unten entsprechen dem Mockup und der Situation am Klavier. Neu sind die Etappen, die Steuerleiste, der Warte-Modus und der dunkle Grund. Als Standard ist statt der Noten die Piano-Roll eingestellt:

  ![Dunkle Übungsseite mit farbigen Balken der Piano-Roll über der Klaviatur](docs/04-prototype/screenshots/uebungsseite-piano-roll.png)

  *Song bearbeiten (nicht im Mockup):*

  ![Formular mit der Meldung «Song importiert» und den Feldern Titel, Komponist, Quelle und Lizenz](docs/04-prototype/screenshots/bearbeiten.png)

  Nach dem Import bestätigt eine Meldung den Erfolg, und die Angaben lassen sich sofort prüfen. «Song löschen» steht abgesetzt und rot umrandet am Schluss.
- **Designentscheidungen:**
  - **Zwei Welten, ein System:** Startseite, Katalog, Import und Bearbeiten sind hell wie Notenpapier, mit viel Weissraum, feinen Linien und einer kleinen, selbst gezeichneten Notenzeile. Die Übungsseite ist eine dunkle «Bühne», auf der Noten und Klaviatur im Mittelpunkt stehen. Schriften, Abstände und die grüne Akzentfarbe sind überall gleich.
  - **Aufbau der Übungsseite:** Vor der Umsetzung habe ich drei lauffähige Varianten verglichen. Farben und Funktionen waren gleich, nur der Aufbau war verschieden. Kriterien waren der Platz für die Noten, der Weg zur nächsten Etappe und was ohne Scrollen sichtbar ist.

    | | Cockpit (gewählt) | Konzert | Pult |
    |---|---|---|---|
    | Entwurf | ![Variante Cockpit: Etappen links, Steuerleiste über der Piano-Roll](docs/04-prototype/varianten/cockpit.png) | ![Variante Konzert: Etappen und Status oben, Steuerleiste unter der Klaviatur](docs/04-prototype/varianten/konzert.png) | ![Variante Pult: Steuerung als Spalte rechts](docs/04-prototype/varianten/pult.png) |
    | Höhe der Piano-Roll (1280 × 800 px) | 320 px | 248 px | 420 px |
    | Etappen | Links immer sichtbar | Oben, seitlich scrollen | Unter der Klaviatur, nach unten scrollen |
    | Nachteil | Status und Warte-Modus liegen unter dem Bildrand | Niedrigste Piano-Roll | Schmalste Tasten, am meisten Scrollen |

    *Entscheid:* «Cockpit». Die Etappen bleiben beim Üben im Blick, und die Piano-Roll hat mehr Platz als im «Konzert».
  - **«Abspielen» am auffälligsten:** Es ist der einzige gefüllte grüne Knopf der Steuerleiste. Seltene Einstellungen wie Ansicht, Ton und Lautstärke stehen kleiner in einer eigenen Gruppe darunter.
  - **Milchglas nur an der Steuerleiste:** Hinter oder über Noten, Piano-Roll und Klaviatur gibt es keinen Glas-Effekt, damit sie gut lesbar bleiben. Ohne Unterstützung im Browser oder bei «Transparenz reduzieren» ist die Leiste deckend.
  - **Klaviatur wie am echten Klavier:** Weisse und schwarze Tasten liegen auf einer hellen Fläche, damit sich die schwarzen vom dunklen Grund abheben.
  - **Lesbarkeit und Bewegung:** Der Textkontrast beträgt auf allen Seiten mindestens 4.7:1 (gemessen in Chrome, ohne gesperrte Knöpfe), und der Tastaturfokus ist überall sichtbar. Wird eine Etappe oder ein Song geschafft, gibt es eine kurze Animation. Bei «Bewegung reduzieren» entfällt sie.
  - **Inspiration:** Vor der Überarbeitung habe ich vier Beispiele auf Inspora ausgewählt. Übernommen ist nur die Grundidee, keine Designs, Bilder, Logos oder Code.
    - [QED landing page](https://www.inspora.design/posts/qed-landing-page): cremefarbener Grund, viel Weissraum und feine Linien für die hellen Seiten
    - [Dense AI agent dashboard](https://www.inspora.design/posts/dense-ai-agent-dashboard): dunkler Grund, farbige Balken und klare Positionslinie für die Übungsseite
    - [Artistic daily timer](https://www.inspora.design/posts/artistic-daily-timer): Bildfläche mit Skala darunter für die Song-Kacheln
    - [Glassmorphic menus](https://www.inspora.design/posts/glassmorphic-menus): dezentes Milchglas für die Steuerleiste
  - **Üben in Etappen à 4 Takten:** Der Song wird beim Import automatisch aufgeteilt. Setzt man eine Etappe auf «kann ich», wählt die App die nächste offene aus. So ist ohne Lehrperson klar, wie es weitergeht. Über der Liste steht «Ganzer Song», um die gelernten Etappen zusammenzusetzen. Einen eigenen Status hat er nicht, denn der Fortschritt ergibt sich aus den Etappen.
  - **Status nicht nur über die Farbe:** «offen», «am Üben» und «kann ich» haben je eine Farbe, ein Symbol und einen Text. Sie sind damit auch bei einer Farbsehschwäche unterscheidbar. Aus dem gleichen Grund haben die Balken der linken Hand zusätzlich eine dunkle Linie.
  - **Rückmeldung bei jeder Aktion:** Während Import, Speichern und Löschen zeigt der Button den Vorgang an (z. B. «Wird importiert …») und ist gesperrt. Danach folgt eine Erfolgsmeldung oder eine verständliche Fehlermeldung. Eingaben im Formular bleiben bei Fehlern erhalten.
  - **Fehler vermeiden:** Eine falsche Datei wird sofort beim Auswählen gemeldet. Vor dem Löschen fragt die App nach: «Diesen Song wirklich löschen? Der Lernfortschritt geht verloren.»
  - **Hinweise statt leerer Seiten:** Ohne Songs zeigen Startseite und Katalog, wie man beginnt, mit einem Link zum nächsten Schritt.
  - **Klaviatur ein- und ausblendbar:** Der Schalter geht auf das Feedback zu den Crazy 8s zurück (Kap. 3.3).
  - **Für das Tablet am Klavier:** Buttons sind mindestens 44 px hoch. Im Querformat stehen die Etappen links, im Hochformat als scrollbare Reihe oben.
  - **Piano-Roll als Standard, Notenansicht zum Umschalten:** Die Zielgruppe sind Lernende ohne sichere Notenkenntnisse. Eine Piano-Roll zeigt direkt, welche Taste wann und wie lange gespielt wird, und liegt genau über der virtuellen Klaviatur. Ursprünglich ersetzte sie das Notenblatt aus dem Mockup ganz. In der Evaluation wünschte sich P1 aber ein Notenblatt (Kap. 3.5, I4), darum lässt sich neu auf eine mitlaufende Notenansicht umschalten. Sie ist bewusst vereinfacht (keine Notenwerte, Balken und Pausen), da MIDI keine Notation enthält.

#### 3.4.2. Umsetzung (Technik)
Fasst die technische Realisierung zusammen.
- **Technologie-Stack:** SvelteKit 3 (verbindliche Vorgabe) mit Svelte 5 (Runes) und Vite 8, MongoDB Atlas (Persistenz, offizieller `mongodb`-Treiber), Netlify (Deployment über `@sveltejs/adapter-netlify`, Node 22). Zusätzliche Bibliothek: `@tonejs/midi` (MIT) zum Einlesen der MIDI-Dateien. Piano-Roll, Notenansicht und Klaviatur sind selbst gebaut (SVG bzw. HTML/CSS), der Ton läuft ohne weitere Bibliothek über die Web Audio API, mit aufgenommenen Klaviertönen (Quelle in Kap. 7). Ein echtes Klavier wird über die Web MIDI API verbunden.
- **Tooling:** Visual Studio Code, Git & GitHub (Issues, Pull Requests, GitHub CLI `gh`), Vitest (MIT, Unit-Tests mit `npm run test`), Figma, MongoDB Atlas, Netlify (inkl. Deploy-Vorschau pro Pull Request), Claude Code und GitHub Copilot als KI-Assistenten (siehe Kap. 6).
- **Vorgehen bei der Implementierung:** Grundgerüst mit `npx sv create`, danach `AGENTS.md` mit Projektkontext und Arbeitsregeln angelegt. Die Anforderungen wurden in 8 GitHub-Issues mit Akzeptanzkriterien aufgeteilt (Layout → Katalog → Deployment → Import → Bearbeiten/Löschen → Übungsseite → Etappen-Status → Startseite) und der Reihe nach umgesetzt. Jedes Issue: eigener Branch, Plan vorab freigeben, Umsetzung in kleinen Commits, Selbstprüfung (Build, Akzeptanzkriterien), Pull Request mit Testanleitung, Prüfung und Merge durch mich. Dieser Ablauf ist als Agent-Skill `issue-umsetzen` festgehalten (`.agents/skills/issue-umsetzen/SKILL.md`). Das Deployment wurde früh eingerichtet (Issue #3), jeder Merge auf `main` wird automatisch auf Netlify veröffentlicht. Für Details zum KI-Einsatz siehe Kap. 6.
- **Struktur & Komponenten:**
  - Routen: `/` (Startseite «Weiter lernen» + Import), `/katalog` (alle Songs mit Fortschritt), `/import` (MIDI-Import), `/songs/[id]` (Übungsseite), `/songs/[id]/bearbeiten` (Bearbeiten/Löschen), `/songs/[id]/cover` (liefert das Deckbild), eigene deutsche Fehlerseite (`+error.svelte`).
  - Komponenten (`src/lib/components/`): `Navbar`, `MidiImportForm` (Dateiauswahl und Drag & Drop, auf Startseite und Import-Seite verwendet), `SongCard`, `SongCover` (eigenes oder gestaltetes Deckbild), `CoverField` (Bild wählen), `ProgressBar` (Etappen-Skala), `StaffOrnament` (gezeichnete Notenzeile), `StageStatus`, `PracticeControls` (Steuerung der Übungsseite), `SongPosition` (Stelle im ganzen Song), `WaitPanel` (Warte-Modus und Klavier verbinden), `PianoRoll`, `SheetView` (Notenansicht), `Keyboard`.
  - Gestaltung (`src/lib/styles/`): `tokens.css` legt Farben, Schriften, Abstände, Radien, Schatten und Animationszeiten als CSS-Variablen fest, für die hellen Seiten und die dunkle «Bühne». `base.css` enthält gemeinsame Stile wie Knöpfe, Meldungen und Tastaturfokus.
  - Server-Code (`src/lib/server/`): `db.js` (alle Datenbankzugriffe), `midi.js` (MIDI einlesen, Etappen bilden), `validation.js` (Formularprüfung). Gemeinsame Hilfsfunktionen für Browser und Server in `src/lib/music.js`, Ton in `src/lib/audio.js`, Laden der Klaviertöne in `src/lib/piano-samples.js`. Üben des ganzen Songs in `src/lib/playback.js` (reine Hilfsfunktionen mit Tests). Warte-Modus in `src/lib/wait-mode.js` (reine Vergleichslogik mit Tests) und `src/lib/midi-input.js` (Verbindung zum Klavier).
- **Daten & Schnittstellen:**
  - Eine Collection `songs` in der Datenbank `piano-trainer`. Ein Dokument enthält Titel, Komponist/Interpret, Quelle, Lizenz, `createdAt`, `updatedAt`, `lastPracticedAt`, die Noten (`notes`: Tonhöhe, Startzeit, Dauer, Anschlagstärke, Spur, Takt) und die Etappen (`stages`: Nummer, Start- und Endtakt, Status `offen` / `am-ueben` / `kann-ich`). Fortschritt und Lernstand stehen damit direkt im Song.
  - Deckbilder liegen in einer eigenen Collection `covers`. Der Song enthält nur `coverUpdatedAt`, damit der Katalog die Bilder nicht mit den Songdaten lädt.
  - Laden über `+page.server.js` (`load`); Erfassen und Ändern über Form Actions mit `use:enhance`: Import (`/import`), Speichern und Löschen (`?/save`, `?/delete`), Status setzen (`?/status`).
  - Der Connection-String steht nur in `.env` bzw. als Umgebungsvariable `DB_URI` auf Netlify und wird über `$app/env/private` gelesen.
- **Deployment:** Link siehe «Aktuelle App» in der [Projektübersicht](#projektübersicht--zugänge).
- **Besondere Entscheidungen:**
  - MIDI-Dateien werden beim Import auf dem Server in Noten-JSON umgewandelt und nur so gespeichert, nicht als Datei. Gespeichert wird erst, wenn das Einlesen geklappt hat; beschädigte Dateien oder Dateien ohne Noten werden mit einer verständlichen Meldung abgelehnt (max. 2 MB).
  - Etappen à 4 Takte werden beim Import automatisch gebildet; den Takt jeder Note berechnet `@tonejs/midi` auch bei Taktwechseln.
  - Piano-Roll und Klaviatur verwenden dieselbe Tasten-Geometrie, damit die Balken exakt über den Tasten liegen.
  - Nur jeder dritte Halbton ist aufgenommen, die übrigen werden umgerechnet. Geladen werden nur die Töne im Tonumfang des Songs, auf Mono gemischt und auf 10 Sekunden gekürzt, damit Ladezeit und Speicherbedarf auf dem Tablet klein bleiben. Bis sie geladen sind oder falls das scheitert, spielt ein einfacher Synthesizer.
  - Der Ton entsteht im Browser über die Web Audio API; der Audio-Kontext wird erst beim Klick auf «Abspielen» erzeugt, weil Safari auf dem iPad Ton sonst blockiert.
  - Im Warte-Modus bilden Töne, die innerhalb von 50 ms beginnen, einen Akkord. Seine Tasten dürfen nacheinander gespielt werden, damit der Modus auch mit der Maus funktioniert. Safari und das iPad unterstützen Web MIDI nicht; dort lässt sich die Klaviatur auf dem Bildschirm antippen.
  - Links zur Übungsseite laden die Daten erst beim Antippen vor, weil das Öffnen `lastPracticedAt` setzt und sonst schon das Darüberfahren mit der Maus als «geübt» zählen würde.
  - Fehler werden abgefangen und auf Deutsch angezeigt (z. B. Datenbank nicht erreichbar, «Song nicht gefunden»), statt dass die Seite abstürzt.

### 3.5 Validate

> **Hinweis:** Die Evaluation muss nachvollziehbar dokumentiert sein. Belegt die beschriebenen Beobachtungen und Resultate durch geeignete Nachweise und verlinkt diese im Feld «Nachweise». Die Materialien können im Repository abgelegt oder im Anhang aufgeführt werden. Personenbezogene Angaben sind zu anonymisieren.

- **Getestete Version:** Link und Commit/Tag siehe «Getestete Version» in der [Projektübersicht](#projektübersicht--zugänge). Bei den Tests vom 16.12.2026 war Commit `f4cf4b5` online. Er unterscheidet sich vom Tag nur in `README.md` und `docs/ki-einsatz.md`; die App ist identisch.
- **Ziele der Prüfung:**
  - *Import:* Finden Testpersonen ohne Hilfe heraus, wie sie ein eigenes Stück hinzufügen?
  - *Bearbeitungsformular:* Können sie die Angaben zum Song anpassen, und merken sie, dass gespeichert wurde?
  - *Übungsseite:* Finden sie nach dem Speichern den Weg dorthin, und verstehen sie die Etappen und die farbigen Balken?
  - *Lernfortschritt:* Können sie eine Etappe als gelernt markieren, und verstehen sie den Sprung zur nächsten Etappe?
  - *Nutzerfreundlichkeit:* Wo zögern oder suchen sie, wo geben sie auf?
- **Vorgehen:** Moderiert und vor Ort, rund 10 Minuten pro Person. Die Testpersonen bedienten die App selbst an meinem Laptop, mit eingeschaltetem Ton, und dachten dabei laut. Die Aufgaben lagen schriftlich vor. Ich beobachtete, protokollierte und half erst, wenn jemand nicht weiterkam. Am Schluss folgten offene Fragen zum Gesamteindruck.
- **Stichprobe:** Zwei Mitstudierende, die den Prototyp vorher nicht kannten.

  | Code | Profil | Klavier-Erfahrung | Datum |
  |---|---|---|---|
  | P1 | Mitstudierende Person | keine | 16.12.2026 |
  | P2 | Mitstudierende Person | keine | 16.12.2026 |

- **Aufgaben/Szenarien:** *Ausgangslage:* Du spielst seit Kurzem Klavier und bringst es dir selbst bei. Jetzt möchtest du dein Lieblingsstück «Für Elise» lernen. Eine Datei mit dem Stück hast du schon heruntergeladen. Sie liegt auf dem Desktop. Der Piano-Trainer ist im Browser geöffnet.
  1. Du möchtest «Für Elise» mit dem Piano-Trainer lernen. Im Moment gibt es das Stück dort noch nicht. Das möchtest du ändern.
  2. Dir fällt auf, dass die Angaben zu deinem Stück noch nicht stimmen. Du möchtest, dass dort «Für Elise» von Ludwig van Beethoven steht, damit du es später wiederfindest.
  3. Heute hast du nur wenig Zeit und möchtest dich auf den Anfang des Stücks konzentrieren. Du möchtest hören, wie er klingt, und herausfinden, welche Tasten du als Erstes drücken musst.
  4. Ein paar Tage später klappt der Anfang fehlerfrei. Das möchtest du festhalten, damit du beim nächsten Mal siehst, wo du weitermachen kannst.
- **Kennzahlen & Beobachtungen:** Die Tests waren qualitativ ausgelegt. Erfolgsquote und Zeitbedarf pro Aufgabe wurden nicht gemessen.

  *Positiv:* P1 beschrieb die App als intuitiv, die Beschriftungen als klar und die Darstellung als gut. P2 lobte die Übersicht über Stück und Etappen.

  *Issue Map* (Schweregrad nach Nielsen: 0 = kein Problem, 1 = kosmetisch, 2 = klein, 3 = gross, 4 = Katastrophe):

  | Nr. | Arbeitsschritt | Beobachtung / Wunsch | Person | Schweregrad | Entscheid |
  |---|---|---|---|---|---|
  | I1 | Importieren | Es war nicht klar, welches Dateiformat erlaubt ist, obwohl der Hinweis «.mid oder .midi» im Upload-Feld steht. | P2 | 3 | Ändern, hohe Priorität |
  | I2 | Song bearbeiten | Nach dem Speichern bleibt man auf dem Formular. Gewünscht wurde der automatische Wechsel zum Katalog. | P1 | 2 | Ändern, hohe Priorität |
  | I3 | Üben | Das Tempo lässt sich nicht ändern. | P2 | 2 | Ändern, hohe Priorität |
  | I4 | Üben | Ein Notenblatt fehlt. | P1 | 2 | Ändern, hohe Priorität |
  | I5 | Üben | Start und Stopp gehen nicht mit der Leertaste. | P2 | 1 | Ändern, tiefe Priorität (sehr kleiner Aufwand, zusammen mit I3) |

- **Nachweise:** [Testkonzept](docs/05-validate/testkonzept.pdf), [Protokoll P1](docs/05-validate/protokoll-p1.md), [Protokoll P2](docs/05-validate/protokoll-p2.md)
- **Zusammenfassung der Resultate:** Das Grundkonzept kam gut an: P1 fand die App intuitiv und klar beschriftet, P2 die Übersicht über Stück und Etappen gut. Das wichtigste Problem liegt am Anfang des Hauptworkflows, denn P2 war unklar, welche Dateien importiert werden können. Die übrigen Rückmeldungen betreffen vor allem fehlende Hilfen beim Üben (Tempo, Notenblatt, Leertaste). Die Stichprobe ist mit zwei Personen ohne Klavier-Erfahrung klein; Fortgeschrittene wie die Persona Emilia sind nicht vertreten.
- **Abgeleitete Verbesserungen:**
  1. **Erlaubtes Dateiformat verständlich erklären (I1, Issue [#28](https://github.com/8O8s/Piano-Trainer/issues/28)):** Wer hier scheitert, erreicht den Rest der App nicht.
  2. **Nach dem Speichern zum Katalog weiterleiten (I2, Issue [#29](https://github.com/8O8s/Piano-Trainer/issues/29)):** Der gespeicherte Song ist sofort sichtbar, und der Weg zum Üben ist klar.
  3. **Tempo ändern und Leertaste für Start/Stopp (I3 und I5, Issue [#30](https://github.com/8O8s/Piano-Trainer/issues/30)):** Langsames Üben ist zentral für schwierige Stellen und wurde schon in der Ausgangslage als Lücke von YouTube-Tutorials genannt.
  4. **Notenansicht als Alternative zur Piano-Roll (I4, Issue [#31](https://github.com/8O8s/Piano-Trainer/issues/31)):** Die Piano-Roll war mit der Annahme begründet, dass die Zielgruppe keine Noten braucht (Kap. 3.4.1). Ausgerechnet eine Person ohne Klavier-Erfahrung wünschte sich aber ein Notenblatt. Zudem war es im Mockup vorgesehen. Die Ansicht wird darum umschaltbar ergänzt.
- **Umgesetzte Verbesserungen (Vorher/Nachher):** Alle vier Verbesserungen sind seit dem 26.12.2026 umgesetzt und in der aktuellen App verfügbar. «Vorher» ist die getestete Version `v1.0-evaluation`.

  | Nr. | Vorher | Nachher | Umsetzung |
  |---|---|---|---|
  | I1 | Das erlaubte Dateiformat stand nur in Klammern im Upload-Feld. Eine falsche Datei wurde erst nach «Importieren» gemeldet. | Eigene Zeile «Erlaubt: MIDI-Dateien (.mid, .midi), max. 2 MB» unter dem Feld und aufklappbare Erklärung «Was ist eine MIDI-Datei?». Eine falsche Datei wird sofort beim Auswählen gemeldet. | PR [#37](https://github.com/8O8s/Piano-Trainer/pull/37) |
  | I2 | Nach dem Speichern blieb man auf dem Formular. | Nach dem Speichern erscheint der Katalog mit der Meldung «Änderungen gespeichert». Der Song ist hervorgehoben. | PR [#39](https://github.com/8O8s/Piano-Trainer/pull/39) |
  | I3 | Das Tempo war nicht veränderbar. | Tempo 50 %, 75 % oder 100 %, auch während des Abspielens umschaltbar. | PR [#43](https://github.com/8O8s/Piano-Trainer/pull/43) |
  | I4 | Es gab nur die Piano-Roll. | Umschalter «Piano-Roll / Noten» mit einer vereinfachten, mitlaufenden Notenansicht. | PR [#44](https://github.com/8O8s/Piano-Trainer/pull/44) |
  | I5 | Die Leertaste startete und pausierte die Wiedergabe nicht. | Die Leertaste startet und pausiert die Wiedergabe. | PR [#43](https://github.com/8O8s/Piano-Trainer/pull/43) |

  Die Auswahl der Hand und die Schleife aus PR #43 sind eigene Ideen und stammen nicht aus den Tests.

  *Import (I1):*

  | Vorher | Nachher (Erklärung aufgeklappt) |
  |---|---|
  | ![Import vorher: Dateiformat nur in Klammern im Upload-Feld](docs/05-validate/vorher-nachher/import-vorher.png) | ![Import nachher: Hinweis auf erlaubte Dateien und Erklärung zu MIDI-Dateien](docs/05-validate/vorher-nachher/import-nachher.png) |

  *Nach dem Speichern (I2):*

  | Vorher | Nachher |
  |---|---|
  | ![Speichern vorher: Meldung auf dem Formular](docs/05-validate/vorher-nachher/speichern-vorher.png) | ![Speichern nachher: Katalog mit Meldung und hervorgehobenem Song](docs/05-validate/vorher-nachher/speichern-nachher.png) |

  *Übungsseite (I3, I4 und I5):*

  | Vorher | Nachher (Notenansicht, 75 % Tempo) |
  |---|---|
  | ![Übungsseite vorher: nur Piano-Roll, kein Tempo](docs/05-validate/vorher-nachher/ueben-vorher.png) | ![Übungsseite nachher: Tempo, Hand, Schleife und Notenansicht](docs/05-validate/vorher-nachher/ueben-nachher.png) |

  Die «Nachher»-Bilder zeigen die aktuelle App. Das neue Aussehen stammt aus der späteren visuellen Überarbeitung (Issue [#34](https://github.com/8O8s/Piano-Trainer/issues/34)) und nicht aus den Tests.

  Die Verbesserungen habe ich selbst auf dem iPad geprüft. Ein zweiter Test mit P1 und P2 hat nicht stattgefunden. Ob sie die gefundenen Probleme für die Testpersonen lösen, ist darum noch offen.


## 4. Erweiterungen [Optional]
Dokumentiert hier Erweiterungen über den Mindestumfang hinaus. Ordnet jede Erweiterung einem der beiden Unterkapitel zu und beschreibt sie einzeln.

> **Hinweis zur Bewertung:** Nur dokumentierte Erweiterungen werden bewertet. Für nicht dokumentierte Erweiterungen oder Erweiterungen, deren Beschreibung bzw. Nachweise die folgenden Vorgaben nicht erfüllen, werden keine Punkte vergeben.

> **Verbindliche Struktur:** Jede Erweiterung muss vollständig und exakt nach dem Schema des jeweiligen Unterkapitels beschrieben werden. Alle Felder sind mit unveränderten Bezeichnungen und in der vorgegebenen Reihenfolge auszufüllen. Wiederholt das Schema für jede weitere Erweiterung und nummeriert die Einträge fortlaufend (4.1.2, 4.1.3 bzw. 4.2.2, 4.2.3). Zusätzliche Erläuterungen innerhalb der Felder sind möglich.

> **Erforderliche Nachweise:** Fügt zu jeder Erweiterung nach Möglichkeit mindestens einen aussagekräftigen Screenshot mit kurzer Erläuterung ein. Falls ein Screenshot nicht sinnvoll möglich ist, begründet dies kurz im Feld «Nachweise» und gebt einen anderen geeigneten Nachweis an. Bei Erweiterungen mit Code sind zusätzlich die relevanten Codestellen zu referenzieren, beispielsweise durch Links auf Dateien und die betreffenden Funktionen oder Zeilenbereiche.

### 4.1 Software-Erweiterungen
Hierzu gehören zusätzliche Funktionen und technische Verbesserungen am Prototyp.

*Bezugspunkt für die Abgrenzung:* Der Hauptworkflow (importieren → bearbeiten → in Etappen üben → Etappe als gelernt markieren) war mit den Issues #1 bis #8 vollständig, siehe getestete Version `v1.0-evaluation`. Alle folgenden Erweiterungen kamen erst danach dazu. Die Screenshots zeigen Beispieldaten.

#### 4.1.1 Warte-Modus mit Klavieranschluss
- **Beschreibung & Nutzen:** Der Song wartet bei jedem Ton oder Akkord, bis man die richtigen Tasten gespielt hat. Gespielt wird auf einem angeschlossenen Klavier oder auf der Klaviatur am Bildschirm. Richtige Tasten erscheinen grün mit ✓, falsche rot mit ✗. Am Schluss steht, wie viele Töne beim ersten Versuch richtig waren. So erhalten Lernende ohne Lehrperson sofort eine Rückmeldung.
- **Abgrenzung zum Mindestumfang:** Zum Üben genügt es, eine Etappe abzuspielen und mitzulesen. Der Warte-Modus prüft zusätzlich das eigene Spiel und verbindet ein externes Gerät mit dem Browser.
- **Umsetzung:** Die Vergleichslogik besteht aus reinen Funktionen ohne Browser-Abhängigkeit und ist mit Unit-Tests (Vitest) abgesichert. Töne, die innerhalb von 50 ms beginnen, gelten als Akkord. Das Klavier wird über die Web MIDI API verbunden, auch Aus- und Einstecken wird erkannt. Safari und das iPad unterstützen Web MIDI nicht; dort erklärt ein Hinweis, dass man die Klaviatur antippen kann.
- **Nachweise:**
  - *Screenshots:* Links ist vom Akkord A2 + A4 das A2 schon richtig, A4 ist noch verlangt (blau) und G4 war falsch (rot). Rechts die Auswertung am Ende der Etappe.

    | Während des Spielens | Auswertung |
    |---|---|
    | ![Warte-Modus mit einer richtigen Taste in Grün und einer falschen in Rot](docs/04-prototype/erweiterungen/warte-modus.png) | ![Auswertung: 26 von 27 Tönen beim ersten Versuch richtig](docs/04-prototype/erweiterungen/warte-modus-auswertung.png) |
  - *Code:* [`wait-mode.js`](src/lib/wait-mode.js) (`chordsFor`, `pressKey`, `noteCount`), [`midi-input.js`](src/lib/midi-input.js) (`connectPiano`, `readMessage`), [`songs/[id]/+page.svelte`](src/routes/songs/%5Bid%5D/+page.svelte) (`startWaiting`, `evaluateKey`), [`WaitPanel.svelte`](src/lib/components/WaitPanel.svelte)
  - *Tests:* 18 Unit-Tests in [`wait-mode.test.js`](src/lib/wait-mode.test.js), ausführbar mit `npm run test`. Die Verbindung zum Klavier ist bisher nur mit einem simulierten Gerät getestet, nicht mit einem echten.
  - *Umsetzung:* Issue [#32](https://github.com/8O8s/Piano-Trainer/issues/32), [PR #51](https://github.com/8O8s/Piano-Trainer/pull/51)
- **Bezug zur Evaluation:** Nein.

#### 4.1.2 Tempo, Handauswahl und Schleife
- **Beschreibung & Nutzen:** Eine Etappe lässt sich mit 50, 75 oder 100 % Tempo, nur mit der rechten oder linken Hand und in einer Schleife üben. Die andere Hand ist blass und stumm oder spielt leise mit. Die Leertaste startet und pausiert. So lassen sich schwierige Stellen langsam und in Teilen üben.
- **Abgrenzung zum Mindestumfang:** In der getesteten Version liess sich eine Etappe nur im Originaltempo, mit beiden Händen und einmal am Stück abspielen.
- **Umsetzung:** Die Position wird immer in Sekunden des Songs geführt, das Tempo rechnet sie in Echtzeit um. Darum lässt es sich während des Abspielens ändern, und die Tonhöhe bleibt gleich. Hat eine MIDI-Datei genau zwei Spuren mit Noten, ist die im Durchschnitt höhere die rechte Hand. Sonst wird bei C4 geteilt.
- **Nachweise:**
  - *Screenshot:* 50 % Tempo, rechte Hand und Schleife sind gewählt. Die linke Hand ist blass und spielt leise mit.

    ![Übungsseite mit 50 % Tempo, rechter Hand und eingeschalteter Schleife](docs/04-prototype/erweiterungen/tempo-hand-schleife.png)
  - *Code:* [`music.js`](src/lib/music.js) (`assignHands`), [`songs/[id]/+page.svelte`](src/routes/songs/%5Bid%5D/+page.svelte) (`currentPosition`, `planSound`, `changeSettings`, `onKeydown`), [`PracticeControls.svelte`](src/lib/components/PracticeControls.svelte)
  - *Umsetzung:* Issue [#30](https://github.com/8O8s/Piano-Trainer/issues/30), [PR #43](https://github.com/8O8s/Piano-Trainer/pull/43)
- **Bezug zur Evaluation:** Teilweise. Das Tempo (I3) und die Leertaste (I5) wünschte sich P2 (Kap. 3.5, Issue [#30](https://github.com/8O8s/Piano-Trainer/issues/30)). Handauswahl und Schleife sind eigene Ideen.

#### 4.1.3 Mitlaufende Notenansicht
- **Beschreibung & Nutzen:** Statt der Piano-Roll lässt sich ein Notensystem mit Violin- und Bassschlüssel anzeigen, das beim Abspielen mitläuft. Klingende Noten leuchten gleichzeitig auf der Klaviatur auf. So kann man nebenbei Notenlesen üben.
- **Abgrenzung zum Mindestumfang:** Die Piano-Roll deckt das Üben bereits ab. Die Notenansicht ist eine zweite, umschaltbare Darstellung derselben Etappe.
- **Umsetzung:** Notensystem, Schlüssel und Vorzeichen sind ohne Noten-Bibliothek als SVG gezeichnet. Die Taktstriche werden aus den gespeicherten Noten berechnet, darum funktioniert die Ansicht auch mit früher importierten Songs. Sie ist bewusst vereinfacht: ohne Notenwerte, Balken und Pausen, schwarze Tasten immer mit ♯. Bei Tempo- oder Taktwechseln können Taktstriche leicht abweichen.
- **Nachweise:**
  - *Screenshot:* Die grüne Linie zeigt die aktuelle Position, die klingende Note ist im Notensystem und auf der Klaviatur blau.

    ![Notenansicht mit Violin- und Bassschlüssel über der Klaviatur](docs/04-prototype/screenshots/uebungsseite-noten.png)
  - *Code:* [`SheetView.svelte`](src/lib/components/SheetView.svelte), [`music.js`](src/lib/music.js) (`staffPosition`, `ledgerSteps`, `barStarts`)
  - *Umsetzung:* Issue [#31](https://github.com/8O8s/Piano-Trainer/issues/31), [PR #44](https://github.com/8O8s/Piano-Trainer/pull/44)
- **Bezug zur Evaluation:** Ja. P1 wünschte sich ein Notenblatt (Kap. 3.5, I4, Issue [#31](https://github.com/8O8s/Piano-Trainer/issues/31)).

#### 4.1.4 Aufgenommener Klavierklang
- **Beschreibung & Nutzen:** Die App spielt Aufnahmen eines echten Flügels statt eines künstlich erzeugten Tons. Lernende erhalten so eine bessere Vorstellung davon, wie das Stück klingen soll.
- **Abgrenzung zum Mindestumfang:** Die getestete Version spielte die Noten bereits mit einem einfachen Synthesizer ab. Er bleibt als Ersatz, bis die Aufnahmen geladen sind oder falls das Laden scheitert.
- **Umsetzung:** 30 Aufnahmen des Salamander Grand Piano (CC BY 3.0, Quelle in Kap. 7) decken jeden dritten Halbton ab, die übrigen Töne werden umgerechnet. Geladen wird nur, was der Song braucht. Die Aufnahmen werden auf Mono gemischt und auf 10 Sekunden gekürzt, weil alle zusammen sonst rund 150 MB Speicher belegen würden. Ein Limiter verhindert, dass laute Akkorde verzerren.
- **Nachweise:**
  - *Screenshot:* Der Klang selbst lässt sich nicht abbilden. Sichtbar ist die Anzeige während des Ladens unter der Klaviatur. Anhören lässt er sich in der App (Link in der [Projektübersicht](#projektübersicht--zugänge)).

    ![Hinweis «Klavierklang wird geladen …» unter der Klaviatur](docs/04-prototype/erweiterungen/klang-laden.png)
  - *Code:* [`piano-samples.js`](src/lib/piano-samples.js) (`nearestSample`, `loadSamples`, `prepare`), [`audio.js`](src/lib/audio.js) (`playNote`, `playSample`, `playSynth`)
  - *Aufnahmen und Lizenz:* [static/samples/piano/](static/samples/piano/)
  - *Umsetzung:* Issue [#33](https://github.com/8O8s/Piano-Trainer/issues/33), [PR #50](https://github.com/8O8s/Piano-Trainer/pull/50)
- **Bezug zur Evaluation:** Nein.

#### 4.1.5 Deckbilder für Songs
- **Beschreibung & Nutzen:** Jeder Song kann ein eigenes Bild erhalten, das sich ersetzen und entfernen lässt. Ohne eigenes Bild gestaltet die App eines aus Titel und Komponist. So erkennt man Songs in der Liste schneller wieder.
- **Abgrenzung zum Mindestumfang:** Zum Bearbeiten gehören Titel, Komponist, Quelle und Lizenz. Neu sind Bilder als Dateien, mit Vorschau, Verkleinerung, Prüfung und eigener Speicherung.
- **Umsetzung:** Der Browser verkleinert das Bild vor dem Hochladen auf höchstens 600 px. Der Server prüft Grösse (max. 500 KB) und Dateityp anhand des Inhalts, nicht der Dateiendung. Bilder liegen in der eigenen Collection `covers` und werden über eine eigene Route geliefert, damit der Katalog schlank bleibt. Gestaltete Deckbilder werden aus Titel und Komponist berechnet: Gleiche Angaben ergeben immer dasselbe Bild.
- **Nachweise:**
  - *Screenshots:* Links die Vorschau im Formular, rechts der Katalog mit einem eigenen Bild (dritter Song) und gestalteten Deckbildern. Das Beispielbild ist für diese Dokumentation gezeichnet.

    | Bild wählen | Im Katalog |
    |---|---|
    | ![Formular mit Vorschau und den Buttons Bild ersetzen und Bild entfernen](docs/04-prototype/erweiterungen/deckbild-formular.png) | ![Katalog mit einem eigenen Bild und gestalteten Deckbildern](docs/04-prototype/erweiterungen/deckbild-katalog.png) |
  - *Code:* [`image.js`](src/lib/image.js) (`prepareCover`), [`cover.js`](src/lib/cover.js) (`coverDesign`), [`validation.js`](src/lib/server/validation.js) (`readCover`), [`db.js`](src/lib/server/db.js) (`updateSong`, `getCover`), [`cover/+server.js`](src/routes/songs/%5Bid%5D/cover/+server.js)
  - *Umsetzung:* Issue [#35](https://github.com/8O8s/Piano-Trainer/issues/35), [PR #49](https://github.com/8O8s/Piano-Trainer/pull/49)
- **Bezug zur Evaluation:** Nein.

#### 4.1.6 Visuelle Überarbeitung mit Design-Tokens
- **Beschreibung & Nutzen:** Die App hat ein durchgängiges Aussehen: helle «Notenpapier»-Seiten und eine dunkle «Bühne» zum Üben, auf der die Noten im Mittelpunkt stehen. Kontrast, Tastaturfokus und «Bewegung reduzieren» sind berücksichtigt.
- **Abgrenzung zum Mindestumfang:** Die getestete Version setzte das Mockup bereits bedienbar um. Neu sind ein zentrales System für die Gestaltung, der Vergleich von drei lauffähigen Varianten und geprüfte Barrierefreiheit.
- **Umsetzung:** Farben, Schriften, Abstände, Radien, Schatten und Animationszeiten sind CSS-Variablen. Die dunkle Übungsseite überschreibt nur einzelne Werte, die Komponenten bleiben gleich. Für die Übungsseite habe ich aus drei Varianten «Cockpit» gewählt. Kriterien, Entscheid und Referenzen stehen in Kap. 3.4.1.
- **Nachweise:**
  - *Screenshots:* Dieselbe Seite vor und nach der Überarbeitung.

    | Vorher | Nachher |
    |---|---|
    | ![Übungsseite vor der Überarbeitung mit hellem Grund](docs/04-prototype/erweiterungen/design-vorher.png) | ![Übungsseite nach der Überarbeitung mit dunklem Grund](docs/04-prototype/screenshots/uebungsseite-piano-roll.png) |
  - *Code:* [`tokens.css`](src/lib/styles/tokens.css) (`:root`, `.world-stage`), [`base.css`](src/lib/styles/base.css), [`+layout.svelte`](src/routes/+layout.svelte)
  - *Prüfung:* Der kleinste gemessene Textkontrast ist 4.73:1 (Chrome, ohne gesperrte Knöpfe).
  - *Umsetzung:* Issue [#34](https://github.com/8O8s/Piano-Trainer/issues/34), [PR #52](https://github.com/8O8s/Piano-Trainer/pull/52)
- **Bezug zur Evaluation:** Nein.

#### 4.1.7 Ganzen Song üben
- **Beschreibung & Nutzen:** Neben den Etappen lässt sich «Ganzer Song» wählen. Das Stück läuft dann ohne Unterbruch, mit Tempo, Handauswahl, Schleife und Warte-Modus wie bei einer Etappe. Ein Regler und zwei Knöpfe führen an eine andere Stelle, und man sieht immer, bei welcher Etappe man ist. So setzt man die gelernten Etappen zum ganzen Stück zusammen.
- **Abgrenzung zum Mindestumfang:** In der getesteten Version liess sich immer nur eine Etappe von 4 Takten abspielen. Neu sind das Üben über Etappen hinweg und das Springen an jede Stelle.
- **Umsetzung:** Bei einer Etappe stehen die Balken der Piano-Roll still, und die Positionslinie wandert nach oben. Beim ganzen Song ist es umgekehrt: Die Linie steht still, und die Balken bewegen sich auf die Klaviatur zu. Sichtbar sind 4 bis 12 Sekunden, etwa so viel wie bei einer Etappe. Damit auch lange Songs sofort starten und flüssig laufen, plant die App den Ton laufend nur für die nächsten 3 Sekunden. Gezeichnet werden nur die Balken rund um den sichtbaren Ausschnitt, und die App verschiebt sie danach, statt sie für jedes Bild neu zu zeichnen. Die Daten in MongoDB sind unverändert.
- **Nachweise:**
  - *Screenshot:* Der Song läuft gerade in Etappe 5. Der Regler zeigt die Stelle im Song, in der Liste links ist die Etappe mit einem grünen Strich markiert.

    ![Ganzer Song mit Regler, mitlaufender Piano-Roll und markierter Etappe in der Liste](docs/04-prototype/erweiterungen/ganzer-song.png)
  - *Code:* [`playback.js`](src/lib/playback.js) (`stageStarts`, `windowLength`, `splitNotes`, `nextPortion`), [`songs/[id]/+page.svelte`](src/routes/songs/%5Bid%5D/+page.svelte) (`planSound`, `followSound`, `moveTo`), [`SongPosition.svelte`](src/lib/components/SongPosition.svelte), [`PianoRoll.svelte`](src/lib/components/PianoRoll.svelte), [`SheetView.svelte`](src/lib/components/SheetView.svelte)
  - *Tests:* 23 Unit-Tests in [`playback.test.js`](src/lib/playback.test.js), ausführbar mit `npm run test`. Zusätzlich lief ein Test-Song mit 27 Etappen (3 Minuten) in Chrome bis zum Schluss: Jeder der 1080 Töne wurde genau einmal und zur richtigen Zeit geplant, und kein Bild kam verspätet (60 pro Sekunde).
  - *Umsetzung:* Issue [#58](https://github.com/8O8s/Piano-Trainer/issues/58), [PR #59](https://github.com/8O8s/Piano-Trainer/pull/59)
- **Bezug zur Evaluation:** Nein.

### 4.2 Weitere Erweiterungen
Hierzu gehören beispielsweise zusätzliche Methoden, Planungs- und Analyseartefakte, Verbesserungen der Projektorganisation oder Anpassungen eines KI-Agenten-Workflows.

#### 4.2.1 Eigener Agent-Skill `issue-umsetzen`
- **Beschreibung & Nutzen:** Der Skill legt fest, wie der KI-Agent ein GitHub-Issue umsetzt: Issue → Branch → Plan → Umsetzung → Selbstprüfung → Pull Request → Entwurf fürs KI-Log → Stopp. Dadurch läuft jede Umsetzung gleich ab, und Freigabe, Test und Merge bleiben bei mir. Ein kurzer Prompt wie «Setze Issue #30 um» genügt.
- **Abgrenzung zum Mindestumfang:** Die KI-Deklaration (Kap. 6) verlangt, den KI-Einsatz zu beschreiben. Der Skill geht darüber hinaus: Er ist eine wiederverwendbare Anleitung im Repository, die den Ablauf steuert.
- **Umsetzung:** Den Entwurf hat Claude (claude.ai) nach meinen Vorgaben geschrieben, ich habe ihn geprüft und übernommen. Eingesetzt wurde er ab Issue #2 bei 17 Issues. Der ganze Ablauf mit Aufgabenverteilung steht in Kap. 6.2.
- **Nachweise:**
  - *Screenshot:* [PR #43](https://github.com/8O8s/Piano-Trainer/pull/43) mit der vom Skill vorgegebenen Gliederung: Bezug zum Issue, umgesetzte Punkte und geprüfte Akzeptanzkriterien.

    ![Pull Request 43 mit den Abschnitten Was wurde gemacht und Akzeptanzkriterien](docs/04-prototype/erweiterungen/skill-pull-request.png)
  - *Konfiguration:* [`SKILL.md`](.agents/skills/issue-umsetzen/SKILL.md), Verweis in [`AGENTS.md`](AGENTS.md)
  - *Einsatz:* Einträge «Skill issue-umsetzen» im [KI-Log](docs/ki-einsatz.md)
- **Bezug zur Evaluation:** Nein.

## 5. Projektorganisation [Optional]

> **Hinweis:** Verbesserungen der Projektorganisation, für die Erweiterungspunkte beansprucht werden, müssen nach dem Schema in Kap. 4.2 dokumentiert werden. Verweist dort bei Bedarf auf die Beschreibung in diesem Kapitel, um Wiederholungen zu vermeiden.

- **Repository & Struktur:** Repository-Link siehe [Projektübersicht](#projektübersicht--zugänge).
  ```
  src/routes/   Pages (Routen)
  src/lib/      Komponenten und Logik
  docs/         Artefakte je Phase (01-understand … 05-validate), KI-Log
  AGENTS.md     Anweisungen für den Coding-Agent
  ```
- **Issue-Management:** Jede Funktion und jede Verbesserung ist ein [GitHub-Issue](https://github.com/8O8s/Piano-Trainer/issues?q=is%3Aissue) mit User Story und Akzeptanzkriterien, insgesamt 18. Labels ordnen sie ein:

  | Label | Issues | Inhalt |
  |---|---|---|
  | `feature` | #1, #2, #4 bis #8, #32, #33, #35, #58 | Funktionen |
  | `setup` | #3 | Deployment |
  | `evaluation` | #28 bis #31 | Verbesserungen aus den Tests (Kap. 3.5) |
  | `design` | #34 | Visuelle Überarbeitung |
  | `bug` | #40 | Fehler, beim Testen von #29 aufgefallen |

  Ab Issue #2 wurde jedes Issue auf einem eigenen Branch umgesetzt und über einen Pull Request gemergt, nachdem ich es geprüft hatte. Der Pull Request schliesst das Issue automatisch. Der ganze Ablauf steht in Kap. 6.2, der dafür verwendete Skill in Kap. 4.2.1.
- **Commit-Praxis:** Kleine Commits nach Conventional Commits, in der Regel mit Nummer des Issues:
  - `feat` für Funktionen: `feat: Tempo, Hände und Schleife auf der Übungsseite (#30)`
  - `fix` für Fehler: `fix: Übungsseite im Hochformat nicht mehr breiter als der Bildschirm (#30)`
  - `docs` für Dokumentation und `chore` für Einrichtung

  Commits mit KI-Unterstützung sind mit `Co-Authored-By` gekennzeichnet. Jeder Merge auf `main` wird automatisch auf Netlify veröffentlicht.

## 6. KI-Deklaration
Die folgende Deklaration ist verpflichtend und beschreibt den Einsatz von KI im Projekt.

> **Hinweis:** Dokumentiert den KI-Einsatz im gesamten Projekt, einschliesslich der Implementierung und eines allfälligen Einsatzes von KI-Agenten (Agentic Coding). Beschreibt die tatsächlich praktizierte Arbeitsweise. Falls keine KI eingesetzt wurde, gebt dies ausdrücklich an; die Unterkapitel 6.1–6.3 können dann entfallen.

### 6.1 KI-Tools
- **Eingesetzte Tools**:

  | Tool | Einsatz |
  |---|---|
  | Claude Code in VS Code (Opus 5.5, ab 26.12.2026 Opus 5.6) | Coding-Agent für die Umsetzung aller Issues, Fehlerbehebung, Git-Arbeiten und Teile der Dokumentation |
  | Claude (claude.ai) | Analyse der Anforderungen, Entwürfe für Issues, `AGENTS.md`, den Skill und Teile dieses READMEs |
  | GitHub Copilot (Agent-Modus) | Nur zu Beginn: erste Fassung von `AGENTS.md` |

- **Zweck & Umfang**: Der KI-Anteil ist hoch. Die einzelnen Einsätze sind mit Datum, Aufgabe und Ergebnis im [KI-Log](docs/ki-einsatz.md) festgehalten.
  - *Code:* Auf dem Grundgerüst von `npx sv create` hat Claude Code den Anwendungscode geschrieben, von der Navbar (#1) bis zum Üben des ganzen Songs (#58).
  - *Issues:* Die Texte der Issues #1 bis #8, der Verbesserungen aus der Evaluation und von #58 hat Claude entworfen, #40 hat Claude Code erstellt.
  - *Dokumentation:* Claude hat die README-Vorlage mit Inhalten aus meinen Übungen 8 bis 10 vorbefüllt und Kap. 3.5 aus meinen Testunterlagen entworfen. Claude Code hat Kap. 3.4.1, 3.4.2, das Vorher/Nachher in Kap. 3.5 und die Kap. 4, 5, 6.1, 6.2 und 7 geschrieben, Kap. 2 und 3.1 bis 3.3 ergänzt und die Screenshots der App erstellt. Kap. 6.3 beruht auf meinem eigenen Text. Claude Code hat ihn sprachlich überarbeitet und die zwei Beispiele aus dem KI-Log ergänzt.

- **Eigene Leistung (Abgrenzung):**
  - *Konzept:* Problemraumanalyse, Personas, Crazy 8s, Skizzen und User Journey Map stammen aus meinen Übungsabgaben. Das Figma-Mockup habe ich ohne KI-Funktionen erstellt. Nachträglich hat Claude Code in den Bildern davon ein Foto ersetzt und Noten abgedeckt (Kap. 7).
  - *Evaluation:* Ich habe beide Tests selbst geplant und durchgeführt. Die Ideen für Verbesserungen stammen aus den Tests und meiner eigenen Liste.
  - *Betrieb:* Datenbank in MongoDB Atlas, Netlify-Site und Zugangsdaten habe ich selbst eingerichtet und einen Formatfehler in `DB_URI` behoben, auf den der Agent hingewiesen hatte.
  - *Entscheide und Abnahme:* Ich habe die Pläne freigegeben und die Funktionen im Browser und auf dem iPad geprüft.

### 6.2 Vorgehen mit KI
- **Arbeitsablauf & Aufgabenverteilung:** Ab Issue #2 lief jede Funktion nach demselben Ablauf:

  | Schritt | Wer |
  |---|---|
  | 1. Issue mit User Story und Akzeptanzkriterien auswählen | Ich |
  | 2. Eigenen Branch erstellen und Plan mit Annahmen vorlegen | Agent |
  | 3. Plan prüfen und freigeben | Ich |
  | 4. Umsetzen, `npm run build` ausführen, Akzeptanzkriterien prüfen | Agent |
  | 5. Pull Request mit Testschritten und Entwurf fürs KI-Log erstellen | Agent |
  | 6. Von Hand testen und Ergebnis fürs KI-Log festhalten | Ich |
  | 7. Mergen | Ich |

  - *Spielraum des Agenten:* Innerhalb des freigegebenen Plans arbeitete er selbstständig. Mergen, Force-Push und direkte Änderungen an `main` waren ihm untersagt, neue Pakete brauchten meine Zustimmung. Einzige Ausnahme: [PR #36](https://github.com/8O8s/Piano-Trainer/pull/36) (nur Dokumentation) hat er auf meine ausdrückliche Anweisung gemergt.
  - *Eingriffe:* Beim Plan zu Issue #1 habe ich die Optimierung für Tablets ergänzt. Nach dem Test von #28 habe ich einen Anzeigefehler auf dem iPad gemeldet und beheben lassen ([PR #37](https://github.com/8O8s/Piano-Trainer/pull/37)).
- **Prompt-Vorgehen & Kontext:** Der Auftrag stand im Issue, darum genügte meist ein kurzer Prompt wie «Setze Issue #30 um». Den Projektkontext (Architektur, Konventionen, Regeln) las der Agent aus `AGENTS.md`. Für Aufgaben ohne Issue habe ich ausführlichere Prompts mit Schritten, Verboten und Stopps für meine Freigabe verwendet, zum Beispiel für die Evaluationsdokumentation.
- **Konfiguration & Werkzeuge:**
  - [AGENTS.md](AGENTS.md): Projektkontext und Arbeitsregeln
  - [Skill `issue-umsetzen`](.agents/skills/issue-umsetzen/SKILL.md): eigener Skill, der den Ablauf oben festlegt
  - GitHub CLI (`gh`) für Issues und Pull Requests
  - Chrome ohne Fenster (headless), vom Agenten für Tests und Screenshots gesteuert
- **Prüfung & Überarbeitung:**
  - *Durch den Agenten:* Build und Akzeptanzkriterien bei jedem Issue, ab #28 auch automatisierte Abläufe in Chrome mit Testdaten, bei #58 zusätzlich in WebKit, der Technik hinter Safari. Dauerhafte Unit-Tests gibt es im Repository für den Warte-Modus und das Üben des ganzen Songs (`npm run test`), sonst nicht. Schreibzugriffe auf die Live-Datenbank hat er nicht getestet.
  - *Durch mich:* Funktionen im Browser und ab #28 ausdrücklich auch auf dem iPad getestet. Den unsichtbaren Text der Status-Buttons auf dem iPad hatte der Agent nicht bemerkt.
  - *Lizenzen:* Die direkt eingebundenen Pakete stehen unter MIT (SvelteKit, Svelte, Vite, `@tonejs/midi` u. a.) oder Apache 2.0 (`mongodb`). Im Repository liegen keine MIDI-Dateien. Einen urheberrechtlich geschützten Song im Live-Katalog hat der Agent gemeldet, ich habe ihn entfernt.

### 6.3 Reflexion
- **Nutzen:** Ich habe gelernt, wie man mit GitHub arbeitet: Issues erstellen, Pull Requests prüfen und mergen. Ebenso habe ich gelernt, wie man mit KI arbeitet, also mit Prompts, Skills und Kontext.
  - *Gut funktioniert:* Beim Testen von Issue #29 fiel dem Agenten auf, dass der Fortschrittsbalken im Katalog bei kurzen Songtiteln fast verschwindet. Das gehörte nicht zu seinem Auftrag. Er meldete es, und ich liess daraus ein eigenes Issue erstellen ([#40](https://github.com/8O8s/Piano-Trainer/issues/40)).
- **Grenzen:** Mit dem Programmieren selbst musste ich mich nicht beschäftigen. Ohne KI könnte ich eine solche App nicht allein aufbauen. Das Ergebnis passte auch nicht auf Anhieb: Nach den acht ursprünglich geplanten Issues kamen zehn weitere dazu (#28 bis #35, #40 und #58), bis ich mit dem Endprodukt zufrieden war.
  - *Fehlschlag:* Auf dem iPad waren die drei Buttons für den Etappen-Status leer, der Text erschien erst beim Antippen. Der Agent hatte das nicht bemerkt, weil er nicht auf einem iPad testen kann. Ich fand den Fehler beim eigenen Test, meldete ihn und prüfte die Korrektur wieder auf dem iPad ([PR #37](https://github.com/8O8s/Piano-Trainer/pull/37)).
- **Risiken und Qualitätssicherung:** Damit der Agent nicht am Ziel vorbei arbeitet, habe ich drei Kontrollen eingebaut:
  - *Kleine Schritte:* Die Arbeit war in Issues aufgeteilt, die ich einzeln umsetzen liess.
  - *Freigabe vor der Umsetzung:* Im Skill habe ich festgelegt, dass der Agent zuerst seinen Plan erläutert und erst nach meiner Freigabe beginnt.
  - *Eigener Test:* Nach der Umsetzung jedes Issues habe ich die App selbst im Browser und auf dem iPad geprüft.

## 7. Anhang [Optional]

> **Hinweis zu Quellen und Urheberrecht:** Bei Verwendung fremder Inhalte (z. B. Code, Texte, Bilder, Icons, Vorlagen oder Modelle) sind die Quellen und die geltenden Lizenzen bzw. Nutzungsbedingungen anzugeben und einzuhalten. Diese Angaben sind verpflichtend, auch wenn der Anhang weggelassen wird. Sie können alternativ an den betreffenden Stellen der Dokumentation oder in einer verlinkten Quellenübersicht im Repository stehen. Erforderliche Hinweise direkt im Code oder bei verwendeten Inhalten bleiben zusätzlich bestehen.

- **Quellen:**

  | Inhalt | Quelle / Link | Lizenz bzw. Nutzungsbedingungen |
  |---|---|---|
  | MIDI-Dateien | Im Repository liegen keine. In der App lassen sich Quelle und Lizenz pro Song erfassen. | Siehe Angaben beim jeweiligen Song |
  | Klaviertöne: Salamander Grand Piano (Yamaha C5) von Alexander Holm, 30 MP3-Dateien in [static/samples/piano/](static/samples/piano/) | [Original](https://archive.org/details/SalamanderGrandPianoV3), [verwendete Auswahl von Tone.js](https://github.com/Tonejs/audio/tree/master/salamander) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Dateien unverändert; die App mischt sie beim Abspielen auf Mono, kürzt sie, gleicht die Lautstärke an und rechnet sie auf Zwischentöne um. |
  | Gestaltung: vier Beispiele auf Inspora ([QED landing page](https://www.inspora.design/posts/qed-landing-page), [Dense AI agent dashboard](https://www.inspora.design/posts/dense-ai-agent-dashboard), [Artistic daily timer](https://www.inspora.design/posts/artistic-daily-timer), [Glassmorphic menus](https://www.inspora.design/posts/glassmorphic-menus)) | [Inspora](https://www.inspora.design/) | Nur als Inspiration verwendet (Kap. 3.4.1). Keine Designs, Bilder, Logos oder Code übernommen. |
  | Design-Skills für den KI-Agenten (`variant`, `better-*`) von Jakub Krehel | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | MIT. Nur als Anleitung beim Gestalten und Prüfen verwendet, die Dateien sind nicht im Repository. |
  | MIDI-Parser `@tonejs/midi` | [GitHub](https://github.com/Tonejs/Midi) | MIT |
  | Datenbank-Treiber `mongodb` | [GitHub](https://github.com/mongodb/node-mongodb-native) | Apache 2.0 |
  | Framework: `svelte`, `@sveltejs/kit`, `@sveltejs/adapter-netlify`, `@sveltejs/vite-plugin-svelte` | [GitHub](https://github.com/sveltejs) | MIT |
  | Build und Tests: `vite`, `vitest` | [Vite](https://github.com/vitejs/vite), [Vitest](https://github.com/vitest-dev/vitest) | MIT |
  | Logo der App | Als SVG neu gezeichnet, mit KI-Unterstützung (Kap. 6). Vorlage war das Klaviersymbol aus dem Mockup (siehe unten). | Siehe Klaviersymbol im Mockup |
  | Symbole, Notenzeichnung und gestaltete Deckbilder in der App | Für dieses Projekt als SVG oder Text erstellt, mit KI-Unterstützung (Kap. 6) | Keine fremden Vorlagen |
  | Favicon (Svelte-Logo) | Aus dem Grundgerüst von `npx sv create`, [Svelte](https://github.com/sveltejs) | Logo des Svelte-Projekts |
  | Schriften | Systemschriften und Georgia des jeweiligen Geräts | Keine Schriftdateien eingebunden |
  | Mockup, Kachel «Ballade no. 1»: Gemälde «Mount St Michael, Cornwall» von Clarkson Stanfield, 1830 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Clarkson_Stanfield_-_Mount_St_Michael,_Cornwall_-_Google_Art_Project.jpg) | Gemeinfrei (Public Domain) |
  | Mockup, Kachel «Liebestraum no. 3»: Gemälde, signiert «G. Clairin» | Aus dem Internet heruntergeladen, genaue Quelle und Titel nicht mehr bekannt | Vermutlich gemeinfrei: Die Signatur deutet auf [Georges Clairin](https://en.wikipedia.org/wiki/Georges_Clairin) (1843–1919) hin. |
  | Mockup, Klaviersymbol in der Navbar | [pngtree](https://pngtree.com/), Datei «piano-icon-vector» Nr. 5941830 | Nutzungsbedingungen von pngtree |
  | Mockup, Kachel «Never see me again»: [Abendlandschaft mit Schaukel](docs/03-decide/mockup-kachel-abendlandschaft.jpg) | Von Claude Code für dieses Projekt gezeichnet | Keine fremde Vorlage. Ersetzt ein heruntergeladenes Foto mit ungeklärten Rechten. |
  | Mockup, Klaviatur und Notenausschnitte zu «Liebestraum no. 3» und «Ballade no. 1» auf den Songpages | Aus dem Internet heruntergeladen, Quelle nicht mehr bekannt | Lizenz der Grafiken nicht geklärt, die beiden Musikstücke sind gemeinfrei. Nur im Mockup verwendet, nicht in der App. |

  *Nachträgliche Änderung am Mockup:* Im [PDF von Übung 10](docs/03-decide/uebung-10-ui-mockup.pdf) und im Bild der Landing Page (Kap. 3.3) ist das Foto der Kachel «Never see me again» ersetzt. Im PDF sind zudem die Noten dieses urheberrechtlich geschützten Songs abgedeckt. Beides weicht darum von der ursprünglichen Abgabe ab.

- **Testskript & Materialien:** [Testkonzept mit Aufgaben](docs/05-validate/testkonzept.pdf)
- **Rohdaten/Auswertung:** [Protokoll P1](docs/05-validate/protokoll-p1.md), [Protokoll P2](docs/05-validate/protokoll-p2.md), Auswertung in [Kap. 3.5](#35-validate)
