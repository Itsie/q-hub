# Q-Hub Qualifikationsmanagement-System
## Anforderungsdokument v1.0

---

## 1. Projektziel und Scope

### 1.1 Vision
Q-Hub ist ein unternehmensweites Qualifikationsmanagement-System zur systematischen Erfassung, Verwaltung und Auswertung von Mitarbeiterqualifikationen in Großkonzernen. Das System ermöglicht Führungskräften und HR-Abteilungen eine effiziente Steuerung der Qualifikationslandschaft mit Fokus auf Compliance, Risikomanagement und strategische Personalentwicklung.

### 1.2 Zielunternehmen
- **Primärzielgruppe:** Großkonzerne mit 5.000+ Mitarbeitern
- **Referenz-Szenario:** Volkswagen Group Services (~9.000 Mitarbeiter)
- **Standortstruktur:** Multi-Standort-Fähigkeit (8+ Standorte)
- **Organisationsform:** Kostenstellen-basierte Hierarchie

### 1.3 Hauptnutzergruppen

| Rolle | Beschreibung | Hauptfunktionen |
|-------|--------------|-----------------|
| **Führungskraft** | Team-/Abteilungsleiter | Dashboard, Team-Übersicht, Genehmigungen, Skill-Zuweisung |
| **HR-Manager** | Personalentwicklung | Skill-Verwaltung, Schulungsplanung, Compliance-Monitoring |
| **Standortleiter** | Standortverantwortlicher | Standort-übergreifende Analysen, Ressourcenplanung |
| **Mitarbeiter** | Endnutzer | Eigenes Profil, Schulungsanmeldung, Skill-Selbstbewertung |
| **Admin** | Systemadministrator | Stammdatenpflege, Benutzer-/Rechteverwaltung |

### 1.4 Kernwertversprechen
1. **Transparenz:** Vollständige Übersicht über Qualifikationen aller Mitarbeiter
2. **Compliance:** Lückenlose Dokumentation für Audits und Arbeitssicherheit
3. **Effizienz:** Automatisierung von Zuweisungen und Erinnerungen
4. **Risikomanagement:** Frühwarnung bei kritischen Qualifikationslücken
5. **KI-Unterstützung:** Intelligente Empfehlungen für Personalplanung

---

## 2. Funktionale Anforderungen

### 2.1 Modul: Organisationsstruktur

#### 2.1.1 Kostenstellen-Verwaltung
**User Stories:**
- Als HR-Manager möchte ich Kostenstellen hierarchisch anlegen können, um die Unternehmensstruktur abzubilden.
- Als Führungskraft möchte ich nur die Mitarbeiter meiner Kostenstelle sehen können.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| ORG-001 | Kostenstellen mit eindeutigem Code und Name | Muss |
| ORG-002 | Hierarchische Struktur (Parent-Child) | Muss |
| ORG-003 | Zuordnung Mitarbeiter zu Kostenstelle | Muss |
| ORG-004 | Standort-Zuordnung je Kostenstelle | Soll |
| ORG-005 | Kostenstellen-Filter in allen Ansichten | Muss |

**Datenmodell:**
```typescript
costCenters {
  id: string (UUID)
  name: string
  code: string (unique)
  parentId: string | null
}
```

#### 2.1.2 Mitarbeiter-Verwaltung
**User Stories:**
- Als HR-Manager möchte ich neue Mitarbeiter anlegen und bestehende bearbeiten können.
- Als Führungskraft möchte ich das Profil meiner Teammitglieder einsehen können.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| EMP-001 | Stammdaten: Name, Personalnummer, E-Mail, Abteilung | Muss |
| EMP-002 | Zuordnung zu Kostenstelle | Muss |
| EMP-003 | Aktivstatus für ausgeschiedene Mitarbeiter | Muss |
| EMP-004 | Profilbild (Avatar mit Initialen-Fallback) | Soll |
| EMP-005 | Detailansicht mit allen Qualifikationen | Muss |
| EMP-006 | Skill-Entwicklungshistorie anzeigen | Muss |

**Datenmodell:**
```typescript
employees {
  id: string (UUID)
  firstName: string
  lastName: string
  personnelNumber: string (unique)
  costCenterId: string | null
  department: string | null
  email: string | null
  isActive: boolean
}
```

---

### 2.2 Modul: Skill-Management

#### 2.2.1 Skill-Katalog
**User Stories:**
- Als HR-Manager möchte ich einen zentralen Skill-Katalog pflegen können.
- Als Führungskraft möchte ich Skills nach Kategorien filtern können.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| SKL-001 | Skills mit Name, Kategorie, Beschreibung | Muss |
| SKL-002 | Flexible Level-Stufen (1-5 Standard) | Muss |
| SKL-003 | Konfigurierbare Level-Bezeichnungen pro Skill | Muss |
| SKL-004 | Skill-Kategorien (z.B. Technik, Soft Skills, Zertifizierungen) | Muss |
| SKL-005 | Aktiv/Inaktiv-Status für veraltete Skills | Soll |
| SKL-006 | Skill-Blockierung durch Einschränkungen | Soll |

**Beispiel Level-Bezeichnungen:**
- Schweißen: Anfänger → Geübter → Facharbeiter → Spezialist → Meister
- Kranführung: Grundkenntnisse → Praxis → Erfahren → Fortgeschritten → Experte

**Datenmodell:**
```typescript
skills {
  id: string (UUID)
  name: string
  category: string
  description: string | null
  maxLevel: integer (default: 5)
  isActive: boolean
  blockedByRestrictionId: string | null
}

skillLevels {
  id: string (UUID)
  skillId: string (FK)
  level: integer (1-5)
  name: string
  description: string | null
}
```

#### 2.2.2 Skill-Zuweisung zu Mitarbeitern
**User Stories:**
- Als Führungskraft möchte ich meinen Mitarbeitern Skills mit Leveln zuweisen können.
- Als Mitarbeiter möchte ich meine Skills selbst einschätzen können (zur Verifizierung).

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| SKZ-001 | Skill-Level-Zuweisung (1-5) | Muss |
| SKZ-002 | Unterscheidung: Verifiziert vs. Selbst gemeldet | Muss |
| SKZ-003 | Verifizierungsdatum und -person | Muss |
| SKZ-004 | Nachweis-Upload (Dokument-URL) | Soll |
| SKZ-005 | Skill-Historie mit allen Änderungen | Muss |
| SKZ-006 | Automatische Zuweisung über Tätigkeitsprofile | Muss |

**Datenmodell:**
```typescript
employeeSkills {
  id: string (UUID)
  employeeId: string (FK)
  skillId: string (FK)
  level: integer
  isVerified: boolean
  verifiedAt: timestamp | null
  documentUrl: string | null
}

skillHistory {
  id: string (UUID)
  employeeId: string (FK)
  skillId: string (FK)
  previousLevel: integer | null
  newLevel: integer
  changedAt: timestamp
  changedBy: string | null
  reason: string | null
  source: "manual" | "job_profile" | "training" | "assessment"
}
```

---

### 2.3 Modul: Tätigkeitsprofile

#### 2.3.1 Profil-Verwaltung
**User Stories:**
- Als HR-Manager möchte ich Tätigkeitsprofile mit Skill- und Unterweisungsanforderungen definieren.
- Als Führungskraft möchte ich sehen, welche Anforderungen ein Tätigkeitsprofil hat.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| JOB-001 | Tätigkeitsprofil mit Name und Beschreibung | Muss |
| JOB-002 | Skill-Anforderungen mit Mindestlevel | Muss |
| JOB-003 | Unterweisungs-Anforderungen | Muss |
| JOB-004 | Pflicht- vs. optionale Anforderungen | Soll |
| JOB-005 | Externe System-ID für Integration | Soll |
| JOB-006 | Versionierung von Profilen | Kann |

**Datenmodell:**
```typescript
jobProfiles {
  id: string (UUID)
  name: string
  description: string | null
  externalSystemId: string | null
  isActive: boolean
}

jobProfileSkillRequirements {
  id: string (UUID)
  jobProfileId: string (FK)
  skillId: string (FK)
  requiredLevel: integer
  isMandatory: boolean
}

jobProfileTrainingRequirements {
  id: string (UUID)
  jobProfileId: string (FK)
  trainingId: string (FK)
  isMandatory: boolean
}
```

#### 2.3.2 Profil-Zuweisung
**User Stories:**
- Als Führungskraft möchte ich einem Mitarbeiter ein Tätigkeitsprofil zuweisen.
- Das System soll automatisch die erforderlichen Skills zuweisen.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| JOB-010 | Zuweisung Mitarbeiter zu Tätigkeitsprofil | Muss |
| JOB-011 | Automatische Skill-Übernahme bei Zuweisung | Muss |
| JOB-012 | Skill-Historie-Eintrag mit Quelle "job_profile" | Muss |
| JOB-013 | Soll-Ist-Vergleich anzeigen | Muss |
| JOB-014 | Lückenanalyse bei Zuweisung | Soll |

**Datenmodell:**
```typescript
employeeJobProfiles {
  id: string (UUID)
  employeeId: string (FK)
  jobProfileId: string (FK)
  assignedAt: timestamp
}
```

---

### 2.4 Modul: Schulungs- und Unterweisungsverwaltung

#### 2.4.1 Schulungs-Katalog
**User Stories:**
- Als HR-Manager möchte ich Schulungen/Unterweisungen mit Gültigkeitsdauer definieren.
- Als Führungskraft möchte ich sehen, welche Schulungen verpflichtend sind.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| TRN-001 | Schulung mit Name, Kategorie, Beschreibung | Muss |
| TRN-002 | Gültigkeitsdauer in Monaten (optional) | Muss |
| TRN-003 | Schulungs-Kategorien | Muss |
| TRN-004 | Aktiv/Inaktiv-Status | Soll |

**Datenmodell:**
```typescript
trainings {
  id: string (UUID)
  name: string
  category: string
  description: string | null
  validityMonths: integer | null
  isActive: boolean
}
```

#### 2.4.2 Schulungstermin-Verwaltung
**User Stories:**
- Als Schulungskoordinator möchte ich Termine für Schulungen anlegen.
- Als Mitarbeiter möchte ich mich für Schulungstermine anmelden können.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| TRM-001 | Termine mit Datum, Uhrzeit, Ort, Trainer | Muss |
| TRM-002 | Maximale Teilnehmerzahl | Muss |
| TRM-003 | Status: geplant, durchgeführt, abgesagt | Muss |
| TRM-004 | Teilnehmer-Registrierung | Muss |
| TRM-005 | Anwesenheits-Status pro Teilnehmer | Muss |
| TRM-006 | Kalender-Export (.ics) für Outlook/Google | Soll |

**Datenmodell:**
```typescript
trainingSessions {
  id: string (UUID)
  trainingId: string (FK)
  title: string
  description: string | null
  scheduledDate: date
  startTime: string
  endTime: string | null
  location: string | null
  instructor: string | null
  maxParticipants: integer | null
  status: "scheduled" | "completed" | "cancelled"
  createdBy: string | null
  createdAt: timestamp
}

sessionParticipants {
  id: string (UUID)
  sessionId: string (FK)
  employeeId: string (FK)
  status: "registered" | "attended" | "no_show" | "cancelled"
  registeredAt: timestamp
  completedAt: timestamp | null
  notes: string | null
}
```

#### 2.4.3 Schulungs-Zuweisung zu Mitarbeitern
**User Stories:**
- Als Führungskraft möchte ich sehen, welche Schulungen meine Mitarbeiter absolviert haben.
- Das System soll mich warnen, wenn Schulungen ablaufen.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| TZW-001 | Schulungsstatus: ausstehend, absolviert, abgelaufen | Muss |
| TZW-002 | Ablaufdatum automatisch berechnen | Muss |
| TZW-003 | Nachweis-Upload | Soll |
| TZW-004 | Automatische Benachrichtigung vor Ablauf | Soll |

**Status-Logik:**
- **Gültig:** Absolviert und nicht abgelaufen
- **Läuft ab:** Absolviert, aber Ablauf innerhalb 30 Tage
- **Abgelaufen:** Ablaufdatum überschritten
- **Ausstehend:** Nicht absolviert, aber erforderlich

**Datenmodell:**
```typescript
employeeTrainings {
  id: string (UUID)
  employeeId: string (FK)
  trainingId: string (FK)
  completedAt: date | null
  expiresAt: date | null
  status: "pending" | "valid" | "expiring" | "expired"
  documentUrl: string | null
}
```

---

### 2.5 Modul: Matrix-Ansichten

#### 2.5.1 Skill-Matrix
**User Stories:**
- Als Führungskraft möchte ich alle Mitarbeiter und ihre Skills in einer Übersicht sehen.
- Als HR-Manager möchte ich Lücken in der Skill-Abdeckung identifizieren.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| MTX-001 | Matrix: Mitarbeiter (Zeilen) × Skills (Spalten) | Muss |
| MTX-002 | Farbcodierung nach Skill-Level | Muss |
| MTX-003 | Filter nach Kostenstelle, Kategorie | Muss |
| MTX-004 | Export als Excel/CSV | Soll |
| MTX-005 | Drill-Down auf Mitarbeiter-Detail | Muss |
| MTX-006 | Aggregation nach Kostenstelle | Soll |

**Farbcodierung:**
- Kein Skill: Leer/Grau
- Level 1-2: Gelb (Grundkenntnisse)
- Level 3: Blau (Kompetent)
- Level 4-5: Grün (Experte)
- Nicht verifiziert: Schraffiert/Umrandet

#### 2.5.2 Unterweisungs-Matrix
**User Stories:**
- Als Arbeitssicherheitsbeauftragter möchte ich sehen, wer welche Unterweisungen hat.
- Als Führungskraft möchte ich ablaufende Unterweisungen auf einen Blick sehen.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| MTX-010 | Matrix: Mitarbeiter × Unterweisungen | Muss |
| MTX-011 | Statusanzeige: gültig, läuft ab, abgelaufen, ausstehend | Muss |
| MTX-012 | Filter nach Kostenstelle, Kategorie | Muss |
| MTX-013 | Sortierung nach Ablaufdatum | Muss |
| MTX-014 | Bulk-Aktionen (z.B. alle einer Schulung zuweisen) | Soll |

---

### 2.6 Modul: Dashboard und Auswertungen

#### 2.6.1 Führungskraft-Dashboard
**User Stories:**
- Als Führungskraft möchte ich auf einen Blick den Qualifikationsstatus meines Teams sehen.
- Ich möchte dringende Handlungsbedarfe sofort erkennen.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| DSH-001 | KPI-Kacheln: Team-Größe, Skill-Abdeckung, Compliance-Rate | Muss |
| DSH-002 | Ablaufende Unterweisungen (nächste 30 Tage) | Muss |
| DSH-003 | Offene Genehmigungsanfragen | Muss |
| DSH-004 | Skill-Verteilung als Radar-Chart | Soll |
| DSH-005 | Trend-Anzeige (Verbesserung/Verschlechterung) | Soll |
| DSH-006 | Quick-Actions (Zuweisung, Termin anlegen) | Soll |

#### 2.6.2 Team-Übersicht
**User Stories:**
- Als Führungskraft möchte ich alle meine Teammitglieder mit ihren Qualifikationen sehen.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| TEM-001 | Mitarbeiter-Karten mit wichtigsten Qualifikationen | Muss |
| TEM-002 | Soll-Ist-Vergleich pro Mitarbeiter | Muss |
| TEM-003 | Skill-Gap-Anzeige | Muss |
| TEM-004 | Schnellzugriff auf Mitarbeiter-Detail | Muss |
| TEM-005 | Filter nach Abteilung, Status | Soll |

---

### 2.7 Modul: Risiko- und Nachfolgeanalyse

#### 2.7.1 Klumpenrisiko-Analyse
**User Stories:**
- Als Standortleiter möchte ich wissen, welche Skills nur von wenigen Mitarbeitern beherrscht werden.
- Bei kritischen Qualifikationen möchte ich potenzielle Nachfolger identifizieren.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| RSK-001 | Identifikation von Skills mit ≤2 Trägern | Muss |
| RSK-002 | Risiko-Level: kritisch (1 Träger), Warnung (2-3), sicher (4+) | Muss |
| RSK-003 | Nachfolger-Kandidaten identifizieren | Muss |
| RSK-004 | Gap-Analyse für Nachfolger | Soll |
| RSK-005 | Handlungsempfehlungen generieren | Soll |

**Datenstruktur (Laufzeit-Berechnung):**
```typescript
interface SkillRisk {
  skillId: string
  skillName: string
  skillCategory: string
  costCenterId: string
  costCenterName: string
  currentHolders: SkillRiskEmployee[]
  holderCount: number
  riskLevel: "critical" | "warning" | "safe"
  successorCandidates: SuccessorCandidate[]
  recommendation: string
}
```

#### 2.7.2 Altersstruktur-Analyse
**User Stories:**
- Als HR-Manager möchte ich wissen, welche Skills durch Renteneintritt gefährdet sind.
- Ich möchte rechtzeitig Wissenstransfer-Maßnahmen planen.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| ALT-001 | Altersverteilung pro Skill anzeigen | Soll |
| ALT-002 | Renteneintritts-Prognose (5-10 Jahre) | Soll |
| ALT-003 | Cross-Training-Empfehlungen | Soll |

---

### 2.8 Modul: Einschränkungen (Restrictions)

#### 2.8.1 Einschränkungsverwaltung
**User Stories:**
- Als Arbeitssicherheitsbeauftragter möchte ich Einschränkungen dokumentieren (z.B. Höhenangst).
- Das System soll automatisch zeigen, welche Skills dadurch blockiert sind.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| RES-001 | Einschränkungen mit Name, Beschreibung, Kritikalität | Muss |
| RES-002 | Zuweisung Einschränkung zu Mitarbeiter | Muss |
| RES-003 | Gültigkeitszeitraum (von/bis) | Muss |
| RES-004 | Skill-Blockierung durch Einschränkung | Muss |
| RES-005 | Geschützte Ansicht nur für HR/Manager | Muss |
| RES-006 | Audit-Logging aller Änderungen | Muss |

**Beispiele:**
- Höhenangst → blockiert: Kranführung, Dacharbeiten
- Führerscheinentzug → blockiert: Staplerfahrer, Fahrzeugumschlag
- Rückenleiden → blockiert: Schwerlastarbeiten

**Datenmodell:**
```typescript
restrictions {
  id: string (UUID)
  name: string
  description: string | null
  isCritical: boolean
  isActive: boolean
}

employeeRestrictions {
  id: string (UUID)
  employeeId: string (FK)
  restrictionId: string (FK)
  validFrom: date
  validUntil: date | null
  comment: string | null
  addedBy: string | null
  addedAt: timestamp
}
```

---

### 2.9 Modul: Massenzuweisung (Bulk Assignment)

#### 2.9.1 Bulk-Operationen
**User Stories:**
- Als Führungskraft möchte ich mehreren Mitarbeitern gleichzeitig einen Skill zuweisen.
- Als Schulungskoordinator möchte ich alle Mitarbeiter einer Kostenstelle zu einer Schulung anmelden.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| BLK-001 | Mitarbeiter-Auswahl über Liste oder Filter | Muss |
| BLK-002 | Skill-Massenzuweisung mit Level | Muss |
| BLK-003 | Schulungs-Massenzuweisung | Muss |
| BLK-004 | Tätigkeitsprofil-Massenzuweisung | Muss |
| BLK-005 | Vorschau vor Ausführung | Muss |
| BLK-006 | Fortschrittsanzeige bei Ausführung | Soll |
| BLK-007 | Fehlerbehandlung und Reporting | Muss |

---

### 2.10 Modul: Genehmigungen

#### 2.10.1 Genehmigungsworkflow
**User Stories:**
- Als Mitarbeiter möchte ich eine Skill-Selbstbewertung zur Genehmigung einreichen.
- Als Führungskraft möchte ich Qualifikationsänderungen genehmigen oder ablehnen.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| APR-001 | Genehmigungsanfragen erstellen | Soll |
| APR-002 | Status: Ausstehend, Genehmigt, Abgelehnt | Soll |
| APR-003 | Benachrichtigung bei neuer Anfrage | Soll |
| APR-004 | Übersicht offener Anfragen | Soll |
| APR-005 | Kommentar bei Ablehnung | Soll |

---

### 2.11 Modul: Benachrichtigungen

#### 2.11.1 In-App-Benachrichtigungen
**User Stories:**
- Als Führungskraft möchte ich über wichtige Ereignisse informiert werden.
- Ich möchte Benachrichtigungen als gelesen markieren können.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| NTF-001 | Benachrichtigungstypen: Warnung, Info, Erfolg, Zuweisung | Muss |
| NTF-002 | Gelesen/Ungelesen-Status | Muss |
| NTF-003 | Link zur betroffenen Ressource | Soll |
| NTF-004 | Benachrichtigungsglocke mit Badge | Muss |
| NTF-005 | Automatische Benachrichtigung bei Ablauf | Soll |

**Datenmodell:**
```typescript
notifications {
  id: string (UUID)
  userId: string (FK)
  type: "warning" | "info" | "success" | "assignment"
  message: string
  link: string | null
  isRead: boolean
  createdAt: timestamp
}
```

---

### 2.12 Modul: Audit-Logging

#### 2.12.1 Compliance-Logging
**User Stories:**
- Als Compliance-Beauftragter möchte ich alle Änderungen an Qualifikationen nachvollziehen können.
- Bei Audits muss ich belegen können, wer wann was geändert hat.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| AUD-001 | Protokollierung aller CRUD-Operationen | Muss |
| AUD-002 | Erfassung: Benutzer, Zeitpunkt, Aktion, Änderungen | Muss |
| AUD-003 | Unveränderliche Logs | Muss |
| AUD-004 | Filter und Suche in Logs | Soll |
| AUD-005 | Export für Audit-Berichte | Soll |

**Datenmodell:**
```typescript
auditLogs {
  id: string (UUID)
  userId: string | null
  targetId: string
  targetType: string
  action: "create" | "update" | "delete"
  changes: string (JSON)
  timestamp: timestamp
}
```

---

### 2.13 Modul: KI-Assistent

#### 2.13.1 Chat-Interface
**User Stories:**
- Als Führungskraft möchte ich Fragen in natürlicher Sprache stellen können.
- Das System soll mir strukturierte Antworten mit konkreten Daten liefern.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| AI-001 | Chat-Interface mit Eingabefeld | Muss |
| AI-002 | Strukturierte HTML-Antworten mit Tabellen, Badges, Icons | Muss |
| AI-003 | 24 vordefinierte Prompt-Kategorien | Muss |
| AI-004 | Schnellzugriff-Sidebar mit allen Prompts | Muss |
| AI-005 | Kontext-bewusste Antworten (Standort, Kostenstelle) | Muss |
| AI-006 | Quick-Action-Buttons für häufige Anfragen | Soll |

#### 2.13.2 Prompt-Kategorien
Die folgenden 24 Prompt-Kategorien sind implementiert:

**Kategorie: Lokal (Standort-bezogen)**
1. Tätigkeitsanforderungen abfragen
2. Qualifikationsstatus prüfen
3. Lokale Versetzungen prüfen (LOC)
4. Bereichsauslastung analysieren
5. Optimierungsvorschläge generieren
6. Compliance-Status prüfen

**Kategorie: Dezentral (Standort-übergreifend)**
7. Überkapazitäten identifizieren
8. Entsendungsmöglichkeiten finden
9. Standort-übergreifende Versetzungen

**Kategorie: Forecast & Backcast (M.o.v.e.-Integration)**
10. Personalbedarf-Forecast erstellen
11. Backcast-Analyse durchführen
12. Saisonale Schwankungen analysieren

**Kategorie: Risiko & Nachfolge**
13. Klumpenrisiko analysieren
14. Nachfolger identifizieren
15. Altersstruktur analysieren

**Kategorie: Projektbesetzung & Teams**
16. Projekt-Team zusammenstellen
17. Kapazitäten für Zusatzschichten prüfen
18. Urlaubsvertretungen finden

**Kategorie: Weiterbildung & Karriere**
19. Höherqualifizierungs-Kandidaten finden
20. Cross-Training-Möglichkeiten identifizieren
21. Skill-Entwicklung analysieren

**Kategorie: Compliance**
22. Pflichtunterweisungen prüfen
23. Ablaufende Zertifikate identifizieren
24. Compliance-Bericht erstellen

#### 2.13.3 Strukturierte Antwort-Komponenten
Für jede Prompt-Kategorie existiert eine eigene Response-Komponente mit:
- Farbcodierten Kacheln (Grün=OK, Gelb=Warnung, Rot=Kritisch)
- HTML-Tabellen mit Badges für Status
- Lucide-Icons für visuelle Unterstützung
- Handlungsempfehlungen und nächste Schritte
- Drill-Down-Links zu relevanten Bereichen

---

### 2.14 Modul: Talent Marketplace / Projekte

#### 2.14.1 Projektausschreibungen
**User Stories:**
- Als Projektleiter möchte ich ein Projekt mit benötigten Skills ausschreiben.
- Das System soll mir passende Kandidaten vorschlagen.

**Anforderungen:**
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| PRJ-001 | Projekt mit Titel, Beschreibung, Skill-Anforderungen | Soll |
| PRJ-002 | Status: Offen, Besetzt, Geschlossen | Soll |
| PRJ-003 | KI-gestützte Kandidaten-Suche | Soll |
| PRJ-004 | Matching-Score berechnen | Soll |

**Datenmodell:**
```typescript
projects {
  id: string (UUID)
  title: string
  description: string
  ownerId: string (FK)
  status: "open" | "staffed" | "closed"
  requiredSkills: string | null
  createdAt: timestamp
}
```

---

## 3. Nicht-funktionale Anforderungen

### 3.1 Performance
| ID | Anforderung | Zielwert |
|----|-------------|----------|
| NFR-001 | Seitenladezeit | < 2 Sekunden |
| NFR-002 | API-Antwortzeit | < 500ms (95. Perzentil) |
| NFR-003 | Matrix-Rendering (1000 Zeilen) | < 3 Sekunden |
| NFR-004 | Gleichzeitige Benutzer | 500+ |

### 3.2 Skalierbarkeit
| ID | Anforderung | Zielwert |
|----|-------------|----------|
| NFR-010 | Mitarbeiter-Kapazität | 50.000+ |
| NFR-011 | Skills-Kapazität | 5.000+ |
| NFR-012 | Standorte | 100+ |
| NFR-013 | Historien-Einträge | Unbegrenzt |

### 3.3 Verfügbarkeit
| ID | Anforderung | Zielwert |
|----|-------------|----------|
| NFR-020 | Verfügbarkeit (SLA) | 99.5% |
| NFR-021 | Geplante Wartungsfenster | < 4h/Monat |
| NFR-022 | Recovery Point Objective (RPO) | 1 Stunde |
| NFR-023 | Recovery Time Objective (RTO) | 4 Stunden |

### 3.4 Sicherheit
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| NFR-030 | HTTPS/TLS 1.3 für alle Verbindungen | Muss |
| NFR-031 | Authentifizierung (SSO/SAML-fähig) | Muss |
| NFR-032 | Rollenbasierte Zugriffskontrolle (RBAC) | Muss |
| NFR-033 | Session-Management mit Timeout | Muss |
| NFR-034 | Verschlüsselung sensibler Daten (at rest) | Muss |
| NFR-035 | API-Rate-Limiting | Soll |
| NFR-036 | Audit-Logging aller kritischen Aktionen | Muss |

### 3.5 Lokalisierung
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| NFR-040 | Vollständige deutsche Benutzeroberfläche | Muss |
| NFR-041 | Deutsches Datumsformat (DD.MM.YYYY) | Muss |
| NFR-042 | Deutsche Zeitzone (Europe/Berlin) | Muss |
| NFR-043 | Umlaute und Sonderzeichen | Muss |
| NFR-044 | Internationalisierung-Framework für Erweiterung | Soll |

### 3.6 Barrierefreiheit
| ID | Anforderung | Priorität |
|----|-------------|-----------|
| NFR-050 | Tastaturnavigation | Soll |
| NFR-051 | Screenreader-Kompatibilität | Soll |
| NFR-052 | Kontrastverhältnis WCAG AA | Soll |
| NFR-053 | Responsive Design (Mobile) | Muss |

### 3.7 Browser-Unterstützung
| Browser | Version |
|---------|---------|
| Chrome | Letzte 2 Versionen |
| Firefox | Letzte 2 Versionen |
| Edge | Letzte 2 Versionen |
| Safari | Letzte 2 Versionen |

---

## 4. Datenmodell (Übersicht)

### 4.1 Entity-Relationship-Diagramm (vereinfacht)

```
┌─────────────────┐       ┌─────────────────┐
│   CostCenters   │       │    Employees    │
├─────────────────┤       ├─────────────────┤
│ id              │◄──────│ costCenterId    │
│ name            │       │ id              │
│ code            │       │ firstName       │
│ parentId (self) │       │ lastName        │
└─────────────────┘       │ personnelNumber │
                          └────────┬────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         │                         │                         │
         ▼                         ▼                         ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ EmployeeSkills  │       │EmployeeTrainings│       │EmployeeJobProf. │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ employeeId (FK) │       │ employeeId (FK) │       │ employeeId (FK) │
│ skillId (FK)    │       │ trainingId (FK) │       │ jobProfileId(FK)│
│ level           │       │ completedAt     │       │ assignedAt      │
│ isVerified      │       │ expiresAt       │       └────────┬────────┘
└────────┬────────┘       │ status          │                │
         │                └────────┬────────┘                │
         │                         │                         │
         ▼                         ▼                         ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│     Skills      │       │    Trainings    │       │   JobProfiles   │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id              │       │ id              │       │ id              │
│ name            │       │ name            │       │ name            │
│ category        │       │ category        │       │ description     │
│ maxLevel        │       │ validityMonths  │       │ isActive        │
└─────────────────┘       └─────────────────┘       └─────────────────┘
         │                                                   │
         ▼                                                   │
┌─────────────────┐                               ┌─────────┴─────────┐
│   SkillLevels   │                               │ JobProfileSkillReq│
├─────────────────┤                               ├───────────────────┤
│ skillId (FK)    │                               │ jobProfileId (FK) │
│ level           │                               │ skillId (FK)      │
│ name            │                               │ requiredLevel     │
└─────────────────┘                               │ isMandatory       │
                                                  └───────────────────┘
```

### 4.2 Tabellen-Übersicht

| Tabelle | Zweck | Wichtige Beziehungen |
|---------|-------|---------------------|
| `users` | Systembenutzer | - |
| `cost_centers` | Organisationsstruktur | Self-Reference (Hierarchie) |
| `employees` | Mitarbeiterstammdaten | → cost_centers |
| `skills` | Skill-Katalog | → restrictions (Blockierung) |
| `skill_levels` | Konfigurierbare Level-Namen | → skills |
| `trainings` | Schulungs-Katalog | - |
| `training_sessions` | Schulungstermine | → trainings |
| `session_participants` | Teilnehmer an Terminen | → training_sessions, employees |
| `employee_skills` | Skill-Zuweisungen | → employees, skills |
| `employee_trainings` | Schulungs-Zuweisungen | → employees, trainings |
| `skill_history` | Entwicklungshistorie | → employees, skills |
| `job_profiles` | Tätigkeitsprofile | - |
| `job_profile_skill_requirements` | Skill-Anforderungen | → job_profiles, skills |
| `job_profile_training_requirements` | Schulungsanforderungen | → job_profiles, trainings |
| `employee_job_profiles` | Profil-Zuweisungen | → employees, job_profiles |
| `restrictions` | Einschränkungs-Katalog | - |
| `employee_restrictions` | Einschränkungs-Zuweisungen | → employees, restrictions |
| `notifications` | Benachrichtigungen | → users |
| `audit_logs` | Audit-Trail | → users |
| `projects` | Talent Marketplace | → users (Owner) |

---

## 5. Schnittstellen

### 5.1 Interne API (REST)

Alle Endpunkte sind unter `/api/` erreichbar.

**Basis-Operationen (CRUD):**
```
GET    /api/{resource}         - Liste aller Einträge
GET    /api/{resource}/:id     - Einzelner Eintrag
POST   /api/{resource}         - Neuer Eintrag
PATCH  /api/{resource}/:id     - Aktualisierung
DELETE /api/{resource}/:id     - Löschung
```

**Ressourcen:**
- `/api/employees`
- `/api/skills`
- `/api/trainings`
- `/api/training-sessions`
- `/api/job-profiles`
- `/api/cost-centers`
- `/api/restrictions`
- `/api/notifications`
- `/api/projects`

**Spezial-Endpunkte:**
```
GET  /api/employees/:id/skills          - Skills eines Mitarbeiters
POST /api/employees/:id/skills          - Skill zuweisen
GET  /api/employees/:id/trainings       - Schulungen eines Mitarbeiters
GET  /api/employees/:id/skill-history   - Entwicklungshistorie
GET  /api/skills/:id/levels             - Level-Definitionen
POST /api/bulk/assign-skill             - Massenzuweisung Skills
POST /api/bulk/assign-training          - Massenzuweisung Schulungen
GET  /api/risk-analysis                 - Klumpenrisiko-Analyse
```

**KI-Endpunkte:**
```
POST /api/ai/chat                       - Chat-Anfrage
POST /api/ai/match-candidates           - Kandidaten für Projekt
POST /api/ai/match-projects-for-employee - Projekte für Mitarbeiter
POST /api/ai/analyze-requirements       - Anforderungs-Analyse
```

### 5.2 Externe Integrationen (Geplant)

#### 5.2.1 M.o.v.e. Personalplanungssystem
**Zweck:** Forecast/Backcast-Daten für Personalplanung
**Datentypen:**
- Personalbedarf-Prognosen (Forecast)
- Historische Auslastung (Backcast)
- Saisonale Schwankungsmuster

#### 5.2.2 HR-Systeme (SAP HCM, SuccessFactors)
**Zweck:** Mitarbeiterstammdaten-Synchronisation
**Richtung:** Bidirektional oder Import

#### 5.2.3 Kalender (Outlook, Google Calendar)
**Zweck:** Schulungstermine exportieren
**Format:** iCalendar (.ics)

#### 5.2.4 Single Sign-On (SAML 2.0, OAuth 2.0)
**Zweck:** Unternehmens-Authentifizierung
**Protokolle:** SAML 2.0, OAuth 2.0, OpenID Connect

---

## 6. UI/UX-Anforderungen

### 6.1 Design-System

**Framework:** shadcn/ui mit Tailwind CSS
**Variante:** "new-york" Style
**Basisfarbe:** Neutral

**Typografie:**
- UI-Text: Inter (Variable Font)
- Monospace: JetBrains Mono (IDs, Codes, Personalnummern)

**Farbschema:**
```css
--primary: Unternehmensfarbe (konfigurierbar)
--destructive: Rot (Fehler, Kritisch)
--warning: Orange/Gelb (Ablaufend, Warnung)
--success: Grün (Gültig, Abgeschlossen)
--muted: Grau (Inaktiv, Sekundär)
```

**Dark Mode:** Vollständig unterstützt

### 6.2 Layout

**Hauptstruktur:**
- Collapsible Sidebar (links)
- Header mit Suche, Benachrichtigungen, Theme-Toggle
- Haupt-Content-Bereich
- Responsive (Mobile-First)

**Navigation (Sidebar):**
```
├── Dashboard
├── Team-Übersicht
├── Mitarbeiter
├── Qualifikationen
│   ├── Skills
│   ├── Tätigkeitsprofile
│   ├── Schulungen
│   └── Schulungskalender
├── Auswertungen
│   ├── Skill-Matrix
│   └── Unterweisungs-Matrix
├── Aktionen
│   ├── Massenzuweisung
│   ├── Genehmigungen
│   └── KI-Assistent
├── Organisation
│   ├── Kostenstellen
│   └── Einstellungen
└── Hilfe
```

### 6.3 Komponenten-Bibliothek

**Basis (shadcn/ui):**
- Button, Card, Badge, Avatar
- Dialog, Sheet, Dropdown
- Table, Tabs, Accordion
- Form, Input, Select, Checkbox
- Toast, Tooltip, Popover
- Sidebar, ScrollArea

**Domänen-spezifisch (Custom):**
- EmployeeCard
- SkillCard
- SkillMatrix
- TrainingMatrix
- RiskAnalysisCard
- NotificationBell
- GlobalSearch (Command Palette)

### 6.4 Interaktionspatterns

**Datenerfassung:**
- Formular in Dialog/Sheet
- Validierung mit Echtzeit-Feedback
- Bestätigung vor destruktiven Aktionen

**Datendarstellung:**
- Card-basierte Listen
- Sortierbare/filterbare Tabellen
- Matrix-Ansichten mit Hover-Details
- Drill-Down von Übersicht zu Detail

**Feedback:**
- Toast-Benachrichtigungen
- Loading-States mit Skeletons
- Fortschrittsanzeigen bei Bulk-Operationen

---

## 7. Sicherheit und Compliance

### 7.1 Authentifizierung
- Session-basierte Authentifizierung
- SSO/SAML-Integration vorbereitet
- Passwort-Hashing (bcrypt)
- Session-Timeout (konfigurierbar)

### 7.2 Autorisierung (RBAC)
**Rollen:**
| Rolle | Berechtigungen |
|-------|---------------|
| Admin | Vollzugriff |
| HR-Manager | Stammdatenpflege, Berichte |
| Führungskraft | Eigene Kostenstelle, Zuweisungen |
| Mitarbeiter | Eigenes Profil (Lesen), Selbstbewertung |

### 7.3 Datenschutz (DSGVO)
- Zweckbindung der Datenverarbeitung
- Löschkonzept für personenbezogene Daten
- Protokollierung von Zugriffen
- Export-Funktion für Betroffenenrechte

### 7.4 Audit-Anforderungen
- Lückenlose Protokollierung aller Änderungen
- Unveränderbare Audit-Logs
- Aufbewahrung gemäß gesetzlichen Vorgaben
- Export für Prüfungen

---

## 8. Technologie-Stack

### 8.1 Frontend
| Komponente | Technologie |
|------------|-------------|
| Framework | React 18+ |
| Build Tool | Vite |
| Routing | wouter |
| State Management | TanStack Query |
| UI Components | shadcn/ui (Radix UI) |
| Styling | Tailwind CSS |
| Formulare | react-hook-form + zod |
| Icons | Lucide React |
| Charts | Recharts (optional) |

### 8.2 Backend
| Komponente | Technologie |
|------------|-------------|
| Runtime | Node.js 20+ |
| Framework | Express.js |
| ORM | Drizzle ORM |
| Validierung | Zod |
| Session | express-session |

### 8.3 Datenbank
| Komponente | Technologie |
|------------|-------------|
| DBMS | PostgreSQL 15+ |
| Hosting | Neon Serverless |
| Migrations | drizzle-kit |

### 8.4 KI-Integration
| Komponente | Technologie |
|------------|-------------|
| API | OpenAI API |
| Modell | GPT-4 (konfigurierbar) |

### 8.5 DevOps
| Komponente | Technologie |
|------------|-------------|
| Hosting | Replit (Entwicklung) |
| CI/CD | GitHub Actions (optional) |
| Monitoring | Application Logs |

---

## 9. Implementierungs-Roadmap

### Phase 1: Grundlagen (MVP)
- [ ] Datenbankschema und Migrationen
- [ ] Mitarbeiter-CRUD
- [ ] Skill-Katalog
- [ ] Basis-Zuweisungen
- [ ] Dashboard (Basic)

### Phase 2: Kernfunktionen
- [ ] Tätigkeitsprofile
- [ ] Schulungsverwaltung
- [ ] Matrix-Ansichten
- [ ] Massenzuweisung

### Phase 3: Erweiterte Features
- [ ] KI-Assistent
- [ ] Risiko-Analyse
- [ ] Benachrichtigungen
- [ ] Audit-Logging

### Phase 4: Enterprise-Features
- [ ] SSO/SAML-Integration
- [ ] Externe System-Anbindung
- [ ] Erweiterte Berichte
- [ ] Mobile-Optimierung

---

## 10. Anhang

### 10.1 Glossar

| Begriff | Erklärung |
|---------|-----------|
| Skill | Eine erworbene Fähigkeit/Qualifikation |
| Unterweisung | Pflichtschulung (oft wiederkehrend) |
| Tätigkeitsprofil | Stellenprofil mit Anforderungen |
| Kostenstelle | Organisatorische Einheit |
| Klumpenrisiko | Kritische Abhängigkeit von wenigen Mitarbeitern |
| Verifiziert | Von Führungskraft bestätigte Qualifikation |
| M.o.v.e. | Personalplanungssystem bei VW |

### 10.2 Referenzen
- VW Group Services interne Richtlinien
- ISO 9001 Qualitätsmanagement
- Arbeitssicherheitsvorschriften (DGUV)
- DSGVO / BDSG

---

**Dokumentversion:** 1.0  
**Erstellungsdatum:** Dezember 2024  
**Status:** Entwurf  
**Autor:** Q-Hub Entwicklungsteam
