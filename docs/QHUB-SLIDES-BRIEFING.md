# Q-Hub Präsentation — Slides Briefing

## Design-Vorgaben

**Stil:** Corporate Minimal + Data-Forward
**Zielgruppe:** Management, Entscheider, IT-Leitung
**Ton:** Professionell, zahlengetrieben, überzeugend

**Farben:**
- Primär: `#001E50` (VW Dunkelblau)
- Akzent: `#00B0F0` (Leuchtblau)
- Hintergrund: `#00152E` (Tief Dunkelblau)
- Text Hell: `#F0F4FF`
- Text Sekundär: `#7A9BBF`
- Erfolg/Positiv: `#00C896`
- Warnung: `#F59E0B`
- Kritisch: `#EF4444`

**Fonts:**
- Headlines: Raleway (Bold/Black)
- Body: Inter (Regular/Medium)

**Layout-Stil:**
- Dunkler Hintergrund durchgehend
- Große, mutige Zahlen als Hero-Elemente
- Akzentfarbe für Highlights und Trennlinien
- Subtile Gitterlinien oder Diagonalen im Hintergrund für Tiefe
- Mix aus zentrierten und linksbündigen Layouts

---

## Q-Hub Feature-Übersicht (vollständig)

> Dieser Abschnitt beschreibt alle implementierten Features des Systems — zur Verwendung in Slides, Demos und Gesprächen.

---

### 1. Dashboard

Das Führungskraft-Dashboard gibt auf einen Blick den vollständigen Qualifikationsstatus des Teams:

- **KPI-Kacheln:** Team-Größe, Skill-Abdeckungsquote, Compliance-Rate, offene Genehmigungen
- **Ablauf-Warnungen:** Liste aller Unterweisungen, die in den nächsten 30 Tagen ablaufen
- **Skill-Radar-Chart:** Visualisierung der Stärken und Schwächen des Teams als Netzdiagramm
- **Trend-Anzeige:** Entwicklung der Qualifikationsquote im Zeitverlauf (Verbesserung/Verschlechterung)
- **Quick-Actions:** Direktzugriff auf Zuweisung, Terminanlage, Genehmigungen

---

### 2. Mitarbeiterverwaltung

Vollständige Verwaltung aller Mitarbeiterstammdaten:

- **Stammdaten:** Name, Personalnummer, E-Mail, Abteilung, Kostenstelle
- **Mitarbeiter-Detailseite** mit mehreren Tabs:
  - Übersicht & Profil
  - Skills mit Level, Verifikationsstatus und Nachweis
  - Schulungen & Unterweisungen mit Ablaufdaten
  - Tätigkeitsprofile (zugewiesene Rollen)
  - Skill-Entwicklungshistorie (wann wurde was verändert, von wem, warum)
  - Einschränkungen (nur für HR/Manager sichtbar)
- **Soll-Ist-Vergleich:** Was braucht der Mitarbeiter laut Tätigkeitsprofil — was hat er tatsächlich?
- **Avatar-System:** Farbcodierte Initialen-Avatare als Fallback

---

### 3. Skill-Management

Zentraler Skill-Katalog für die gesamte Organisation:

- **Skills mit Kategorien:** Technik, Logistik, IT, Soft Skills, Zertifizierungen, Arbeitssicherheit etc.
- **Flexible Level-Stufen (1–5):** Jeder Skill kann eigene Level-Bezeichnungen haben
  - Beispiel Schweißen: Anfänger → Geübter → Facharbeiter → Spezialist → Meister
  - Beispiel Kranführung: Grundkenntnisse → Praxis → Erfahren → Fortgeschritten → Experte
- **Verifizierungsstatus:** Unterscheidung zwischen selbst gemeldeten und bestätigten Qualifikationen
- **Nachweis-Upload:** Verlinkung von Zertifikaten und Dokumenten
- **Skill-Blockierung:** Skills können durch Einschränkungen (z.B. Höhenangst) automatisch gesperrt werden
- **Skill-Entwicklungshistorie:** Vollständige Dokumentation aller Änderungen mit Datum, Person und Grund

---

### 4. Tätigkeitsprofile

Definition und Verwaltung von Rollenprofilen:

- **Tätigkeitsprofil** = Kombination aus erforderlichen Skills (mit Mindestlevel) + Pflichtunterweisungen
- **Pflicht vs. optional:** Einzelne Anforderungen können als Pflicht oder optional markiert werden
- **Automatische Skill-Zuweisung:** Beim Zuweisen eines Tätigkeitsprofils zu einem Mitarbeiter werden alle geforderten Skills automatisch angelegt
- **Skill-Historie-Eintrag** mit Quelle "Tätigkeitsprofil" für lückenlose Nachvollziehbarkeit
- **Lückenanalyse:** Das System zeigt sofort, welche Anforderungen noch nicht erfüllt sind
- **Externer System-ID:** Anbindung an SAP / SuccessFactors vorbereitet

---

### 5. Schulungs- und Unterweisungsverwaltung

Vollständiges Lifecycle-Management von Schulungen:

- **Schulungs-Katalog:** Name, Kategorie, Beschreibung, Gültigkeitsdauer in Monaten
- **Automatische Ablaufberechnung:** Das System errechnet das Ablaufdatum aus Abschlussdatum + Gültigkeitsdauer
- **Status-System:**
  - Gültig (grün)
  - Läuft ab — innerhalb 30 Tage (orange)
  - Abgelaufen (rot)
  - Ausstehend / Pflicht nicht erfüllt (grau)
- **Schulungskalender:** Terminplanung mit Datum, Uhrzeit, Ort, Trainer, Teilnehmerlimit
- **Teilnehmer-Buchung:** Mitarbeiter können für Termine angemeldet werden
- **Anwesenheits-Tracking:** Status je Teilnehmer (angemeldet, erschienen, nicht erschienen, storniert)
- **Kalender-Export (.ics):** Termine direkt in Outlook, Google Calendar oder Apple Calendar importieren

---

### 6. Skill-Matrix & Unterweisungs-Matrix

Zwei leistungsfähige Kreuzmatrix-Ansichten:

**Skill-Matrix:**
- Alle Mitarbeiter (Zeilen) × alle Skills (Spalten)
- Farbcodierung: Grün (Experte), Blau (Kompetent), Gelb (Grundkenntnisse), Grau (kein Skill), Rot (Pflicht fehlt)
- Schraffierung für nicht verifizierte Skills
- Filter nach Kostenstelle, Skill-Kategorie, Standort
- Drill-Down auf Mitarbeiter-Detail per Klick
- Export als Excel/CSV

**Unterweisungs-Matrix:**
- Alle Mitarbeiter × alle Unterweisungen
- Status-Anzeige mit Ablaufdatum
- Sortierung nach dringendstem Handlungsbedarf
- Bulk-Zuweisung direkt aus der Matrix

---

### 7. Massenzuweisung (Bulk Assignment)

Effiziente Massenoperationen für Führungskräfte:

- **Mitarbeiter-Auswahl:** per Mehrfachauswahl oder Filter (Kostenstelle, Abteilung)
- **Skill-Massenzuweisung:** Einen Skill mit Level an viele Mitarbeiter gleichzeitig
- **Schulungs-Massenzuweisung:** Alle Mitarbeiter einer Gruppe für eine Schulung anmelden
- **Tätigkeitsprofil-Massenzuweisung:** Rolle an mehrere Mitarbeiter auf einmal vergeben
- **Vorschau vor Ausführung:** Übersicht was genau geändert wird
- **Fehlerbehandlung:** Klare Rückmeldung bei Konflikten oder Duplikaten

---

### 8. Risiko- & Nachfolgeanalyse (Klumpenrisiko)

Proaktives Wissensrisiko-Management:

- **Automatische Erkennung:** Das System identifiziert Skills, die nur von 1–3 Mitarbeitern beherrscht werden
- **Risiko-Level:**
  - Kritisch (rot): nur 1 Träger
  - Warnung (orange): 2–3 Träger
  - Sicher (grün): 4+ Träger
- **Nachfolger-Kandidaten:** Das System schlägt automatisch Mitarbeiter vor, die für das Upskilling geeignet sind
- **Gap-Analyse:** Wie weit ist ein Kandidat vom benötigten Level entfernt?
- **Handlungsempfehlungen:** Konkrete Maßnahmen pro Risiko
- **Altersstruktur-Analyse:** Welche Skills sind durch bevorstehenden Renteneintritt gefährdet?

---

### 9. Einschränkungsverwaltung (Restrictions)

Sicherheitsrelevante Einschränkungen für Mitarbeiter:

- **Einschränkungs-Katalog:** Höhenangst, Rückenleiden, Führerscheinentzug, Herzschrittmacher etc.
- **Kritikalitäts-Flag:** Kritische Einschränkungen lösen sofortige Warnungen aus
- **Zeitlich befristete Einschränkungen:** Gültig von/bis mit automatischem Ablauf
- **Skill-Blockierung:** Einschränkungen sperren automatisch verknüpfte Skills (z.B. Höhenangst → Kranführung gesperrt)
- **Gesperrte Skills** werden im Mitarbeiterprofil durchgestrichen angezeigt
- **Geschützter Tab:** Nur für HR-Manager und Führungskräfte sichtbar
- **Vollständiges Audit-Log:** Jede Änderung an Einschränkungen wird protokolliert

---

### 10. Genehmigungsworkflow

Strukturierter Freigabeprozess für Qualifikationsänderungen:

- Mitarbeiter können Skill-Selbstbewertungen zur Genehmigung einreichen
- Führungskraft genehmigt oder lehnt ab (mit Kommentar)
- Status-Tracking: Ausstehend → Genehmigt / Abgelehnt
- Benachrichtigung bei neuer Anfrage
- Übersicht aller offenen Anträge im Dashboard

---

### 11. Benachrichtigungssystem

In-App-Benachrichtigungen für alle relevanten Ereignisse:

- **Typen:** Warnung, Info, Erfolg, Zuweisung
- **Automatische Trigger:**
  - Unterweisung läuft in 30 Tagen ab
  - Neue Genehmigungsanfrage
  - Skill-Zuweisung erhalten
  - Tätigkeitsprofil geändert
- **Benachrichtigungsglocke** in der Kopfzeile mit ungelesenen Badge
- **Gelesen/Ungelesen-Status** mit Direktlink zur betroffenen Ressource

---

### 12. KI-Assistent

Intelligente Personalplanung in natürlicher Sprache:

- **24 vordefinierte Prompt-Kategorien** in 7 Bereichen:

  **Lokal (Standort-bezogen):**
  - Tätigkeitsanforderungen abfragen
  - Qualifikationsstatus prüfen
  - Lokale Versetzungen prüfen
  - Bereichsauslastung analysieren
  - Optimierungsvorschläge generieren
  - Compliance-Status prüfen

  **Dezentral (Standort-übergreifend):**
  - Überkapazitäten identifizieren
  - Entsendungsmöglichkeiten finden
  - Standortübergreifende Versetzungen planen

  **Forecast & Backcast (M.o.v.e.-Integration):**
  - Personalbedarf-Forecast erstellen
  - Backcast-Analyse durchführen
  - Saisonale Schwankungen analysieren

  **Risiko & Nachfolge:**
  - Klumpenrisiko analysieren
  - Nachfolger identifizieren
  - Altersstruktur analysieren

  **Projektbesetzung & Teams:**
  - Projekt-Team zusammenstellen
  - Kapazitäten für Zusatzschichten prüfen
  - Urlaubsvertretungen finden

  **Weiterbildung & Karriere:**
  - Höherqualifizierungs-Kandidaten finden
  - Cross-Training-Möglichkeiten identifizieren
  - Skill-Entwicklung analysieren

  **Compliance:**
  - Pflichtunterweisungen prüfen
  - Ablaufende Zertifikate identifizieren
  - Compliance-Bericht erstellen

- **Strukturierte HTML-Antworten:** Tabellen, farbcodierte Kacheln, Badges, Icons
- **Schnellzugriff-Sidebar:** Alle 24 Prompts auf Vollbildhöhe stets erreichbar
- **Quick-Action-Buttons:** Häufigste Analysen mit einem Klick starten
- **Echter OpenAI-Chat:** Eigene Fragen in natürlicher Sprache stellen möglich

---

### 13. Talent Marketplace / Projekte

Projektbasierte Ressourcenplanung:

- Projekte mit Titel, Beschreibung und benötigten Skills ausschreiben
- Status: Offen, Besetzt, Geschlossen
- **KI-gestützte Kandidaten-Suche:** Das System schlägt die besten Mitarbeiter vor
- **Matching-Score (0–100):** Mit Begründung, passenden Skills und Entwicklungsmöglichkeiten
- Umgekehrt: Welche Projekte passen zu einem bestimmten Mitarbeiter?

---

### 14. Globale Suche & Navigation

Schnelles Navigieren in großen Datenbeständen:

- **Command Palette** (Tastenkürzel): Mitarbeiter, Skills, Schulungen direkt suchen
- **Seitenleiste** mit vollständiger Navigation aller Module
- **Kollabierbare Sidebar** für mehr Platz auf kleinen Bildschirmen
- **Breadcrumbs** und Drill-Down-Navigation

---

### 15. Audit-Logging & Compliance

Lückenlose Dokumentation für Prüfungen:

- Jede Änderung an Qualifikationen, Zuweisungen und Einschränkungen wird protokolliert
- Erfasst: Benutzer, Zeitpunkt, Aktion, Vorher/Nachher-Werte
- Unveränderlich gespeichert
- Export für externe Prüfer
- Skill-Entwicklungshistorie pro Mitarbeiter mit Quelle (manuell / Tätigkeitsprofil / Schulung / Assessment)

---

### 16. Interaktive Tutorials

Geführtes Onboarding für neue Nutzer:

- **Driver.js Integration:** Schritt-für-Schritt-Erklärungen direkt im Interface
- Tutorials für alle wichtigen Workflows
- Jederzeit aufrufbar über das Hilfe-Menü

---

### 17. Darstellungseinstellungen & Dark Mode

Anpassbare Benutzeroberfläche:

- **Dark Mode / Light Mode** umschaltbar
- **Anzeigedichte** konfigurierbar (kompakt / normal / komfortabel)
- **Schriftgröße** anpassbar
- Einstellungen werden pro Browser gespeichert

---

## Slide 1 — Titel

**Layout:** Hero, zentriert, Vollbild mit Hintergrundbild (technisches Gitter/Netz)

**Headline (sehr groß):** Q-Hub

**Subline:** Intelligentes Qualifikationsmanagement für Volkswagen Group Services

**Kacheln unten (3 Stück):**
- 9.000 Mitarbeiter
- 8 Standorte
- 1 Plattform

---

## Slide 2 — Das Problem heute

**Layout:** Titel oben, 5 Bullet-Punkte mit Icons links

**Headline:** Qualifikationsmanagement heute: ineffizient und riskant

**Punkte:**
- Excel-Listen und dezentrale Ordner — kein zentraler Überblick
- Qualifikationslücken werden erst beim Audit sichtbar
- Ablaufende Unterweisungen werden zu spät erkannt
- Führungskräfte verlieren täglich Zeit mit manueller Recherche
- Fehlbesetzungen gefährden Sicherheit und Produktivität

**Eyecatcher unten (groß, Akzentfarbe):** "Was nicht sichtbar ist, kann nicht gesteuert werden."

---

## Slide 3 — Business Case: Einsparpotenziale (KERNFOLIE)

**Layout:** Titel oben, Tabelle in der Mitte, große Zahl unten als Hero

**Headline:** Warum Q-Hub sich rechnet

**Tabelle:**

| Bereich | Einsparung | Grundlage |
|---|---|---|
| Manuelle Verwaltungszeit | 12 Std. pro MA/Jahr | 15 Min/Woche Recherche entfällt |
| Compliance-Bußgelder | bis 500.000 €/Jahr | DGUV-Verstöße, Arbeitsschutz |
| Fehlbesetzungen & Stillstand | 3–8% Produktivitätsverlust | Falsche Qualifikation am Arbeitsplatz |
| Schulungsplanung | 20–30% Effizienzgewinn | Bedarfsgerecht statt Gießkanne |
| Haftungsrisiko durch fehlende Unterweisungen | Direkte Kostenvermeidung | Unfälle, Regressansprüche |

**Hero-Zahl unten links (riesig, Akzentfarbe):** 3,78 Mio. €

**Text dazu:** Einsparpotenzial pro Jahr bei 9.000 Mitarbeitern (12 Std. × 9.000 MA × 35 €/Std.)

**Hero-Zahl unten rechts (riesig, Grün):** < 6 Monate

**Text dazu:** Break-Even-Zeitraum

---

## Slide 4 — Strategischer Mehrwert

**Layout:** Titel oben, 3 Spalten mit Icon, Überschrift und 3 Bullet-Punkten je Spalte

**Headline:** Mehr als nur Kosteneinsparung

**Spalte 1 — Risikominimierung:**
- Klumpenrisiken frühzeitig erkennen
- Nachfolgeplanung automatisiert
- Ausfälle durch Wissenskonzentration verhindern

**Spalte 2 — Compliance & Audit:**
- Lückenloses, unveränderliches Protokoll
- Arbeitssicherheit, ISO, DGUV auf Knopfdruck
- Automatische Warnungen vor Ablauf

**Spalte 3 — Operative Agilität:**
- Standortübergreifende Personalplanung
- Schnelle Reaktion auf Engpässe
- KI-gestützte Ressourcenverteilung

---

## Slide 5 — Q-Hub auf einen Blick

**Layout:** Titel oben, 6 Kacheln (2x3 Raster) mit Icon, Name und einem Satz

**Headline:** Ein System. Alle Qualifikationen.

**Kacheln:**
1. Skills & Tätigkeitsprofile — Anforderungen definieren und zuweisen
2. Schulungsverwaltung & Kalender — Termine planen, Teilnehmer buchen
3. Skill- & Unterweisungsmatrix — Wer kann was auf einen Blick
4. Risiko- & Nachfolgeanalyse — Klumpenrisiken und Nachfolger identifizieren
5. KI-Assistent — 24 sofort einsatzbereite Analysen in natürlicher Sprache
6. Audit-Logging — Lückenlose Dokumentation für Prüfungen

---

## Slide 6 — Feature: KI-Assistent

**Layout:** Titel oben, linke Hälfte Screenshot/Mockup, rechte Hälfte Liste

**Headline:** KI-gestützte Personalplanung in Sekunden

**Links:** Screenshot des Chat-Interfaces mit einer Beispielantwort (Tabelle mit Mitarbeiterdaten)

**Rechts — Beispiel-Analysen:**
- Personalbedarf-Forecast (M.o.v.e.-Integration)
- Klumpenrisiko-Erkennung pro Kostenstelle
- Nachfolger-Identifikation mit Qualifikationslücke
- Projektteam-Besetzung nach Skills
- Cross-Training-Empfehlungen
- Compliance-Status in Echtzeit

**Zitat unten:** "Antwort in Sekunden statt Stunden manueller Recherche."

---

## Slide 7 — Feature: Matrix-Ansichten

**Layout:** Titel oben, großes Bild nimmt 70% der Fläche ein, Text rechts daneben

**Headline:** Vollständige Transparenz auf einen Blick

**Bild:** Skill-Matrix (Mitarbeiter × Skills, farbcodiert)

**Farbcodierung:**
- Grün = Experte (Level 4–5)
- Blau = Kompetent (Level 3)
- Gelb = Grundkenntnisse (Level 1–2)
- Grau = Kein Skill
- Rot = Pflicht nicht erfüllt

**Rechts:**
- Filterfähig nach Standort, Kostenstelle, Kategorie
- Drill-Down auf Mitarbeiter-Detail
- Export als Excel/CSV

---

## Slide 8 — Risiko- & Nachfolgeanalyse

**Layout:** Titel oben, 3 Risiko-Karten nebeneinander, Text unten

**Headline:** Wissenskonzentration erkennen — bevor es zu spät ist

**Karte 1 (Rot) — Kritisch:**
Skill: Kranführer Klasse A
Träger: 1 Mitarbeiter
Empfehlung: Sofort 2 Nachfolger qualifizieren

**Karte 2 (Orange) — Warnung:**
Skill: SPS-Programmierung
Träger: 2 Mitarbeiter (davon 1 in Rente in 18 Monaten)
Empfehlung: Cross-Training starten

**Karte 3 (Grün) — Sicher:**
Skill: Staplerschein
Träger: 14 Mitarbeiter
Empfehlung: Kein Handlungsbedarf

**Text unten:** Das System analysiert automatisch alle Skills und schlägt Maßnahmen vor.

---

## Slide 9 — Sicherheit & Compliance

**Layout:** Dunkle Vollbild-Folie, Titel groß, 4 Punkte mit Checkmarks

**Headline:** Für Audits gemacht. Von Anfang an.

**Punkte:**
- Vollständiges Audit-Log aller Änderungen — unveränderbar gespeichert
- Rollenbasierter Zugriff (RBAC) — jeder sieht nur, was er darf
- DSGVO-konforme Datenhaltung nach deutschem Recht
- Automatische Frühwarnung 30 Tage vor Ablauf von Unterweisungen

**Hero-Text unten (groß):** 100% Prüfungssicherheit — auf Knopfdruck.

---

## Slide 10 — Technologie & Integration

**Layout:** Titel oben, Stack-Diagramm links, Integrations-Liste rechts

**Headline:** Moderner Stack. Nahtlose Integration.

**Stack (links, als Diagramm-Ebenen):**
- Frontend: React + TypeScript (Vite)
- Backend: Node.js + Express
- Datenbank: PostgreSQL (Neon Serverless)
- KI: OpenAI GPT-4

**Integrationen (rechts, geplant):**
- SAP HCM / SuccessFactors (Stammdaten)
- M.o.v.e. (Personalplanung Forecast/Backcast)
- SSO / SAML 2.0 (Unternehmens-Login)
- Outlook / Google Calendar (.ics Export)

**Hinweis:** On-Premise oder Cloud — beide Betriebsmodelle möglich

---

## Slide 11 — Rollout-Plan

**Layout:** Titel oben, horizontale Timeline mit 4 Phasen

**Headline:** Von Pilot zu Vollbetrieb in 12 Monaten

**Phase 1 — Q1 (Pilot):**
- 1 Standort, 500 Mitarbeiter
- MVP: Stammdaten, Skills, Schulungen
- Führungskräfte-Schulung (2h)

**Phase 2 — Q2 (Rollout):**
- 3 Standorte
- Schulungsverwaltung, Matrix-Ansichten
- Massenzuweisung, Genehmigungsworkflow

**Phase 3 — Q3 (Skalierung):**
- Alle 8 Standorte
- KI-Assistent, Risiko-Analyse
- M.o.v.e.-Integration

**Phase 4 — Q4 (Enterprise):**
- SSO/SAML, SAP-Integration
- Erweiterte Berichte & Exports
- Mobile-Optimierung

---

## Slide 12 — ROI-Zusammenfassung & Nächste Schritte

**Layout:** Linke Hälfte 4 große Zahlen, rechte Hälfte Nächste Schritte + Abschluss-Statement

**Headline:** Die Entscheidung ist einfach.

**Zahlen (links, je riesig mit Beschriftung):**
- 3,78 Mio. € — Einsparpotenzial p.a.
- < 6 Monate — Break-Even
- 9.000 — Mitarbeiter profitieren
- 100% — Audit-Sicherheit

**Nächste Schritte (rechts):**
1. Kick-off mit Pilotstandort vereinbaren
2. Stammdaten-Import aus SAP HCM
3. Go-Live in 8 Wochen

**Abschluss-Statement (ganz unten, groß, Akzentfarbe):**
"Q-Hub ist kein IT-Projekt — es ist eine Investition in operative Exzellenz."

---

## Prompt für Replit Slides

Erstelle eine professionelle 12-Slide-Präsentation auf Basis des obigen Briefings. Verwende durchgehend dunklen Hintergrund (#00152E), VW Blau (#001E50) als Primärfarbe und Akzentblau (#00B0F0) für Highlights. Fonts: Raleway für Headlines, Inter für Body. Jede Slide soll visuell eigenständig sein mit klarer Hierarchie. Slide 3 ist die Kernfolie — die Zahlen (3,78 Mio. € und < 6 Monate) müssen dominant und sofort lesbar sein. Keine Emojis, keine Animationen.
