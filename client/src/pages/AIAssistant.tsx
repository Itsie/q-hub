import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Bot,
  Send,
  Sparkles,
  Users,
  Lightbulb,
  MessageSquare,
  Loader2,
  ClipboardList,
  Search,
  AlertTriangle,
  CheckCircle,
  CheckCircle2,
  Target,
  Briefcase,
  TrendingUp,
  BarChart3,
  ArrowRight,
  Star,
  Trophy,
  XCircle,
  Calendar,
  MapPin,
  FileText,
  GraduationCap,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const quickActions = [
  {
    id: "standort-support",
    title: "Standort-Unterstützung",
    description: "Hannover: -70 MA → Überhänge prüfen",
    icon: Users,
    prompt: "",
    color: "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
  },
  {
    id: "taetigkeit-anforderungen",
    title: "Tätigkeitsanforderungen",
    description: "Was braucht ein MA für diese Tätigkeit?",
    icon: ClipboardList,
    prompt: "",
    color: "bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400",
  },
  {
    id: "local-transfer",
    title: "Lokaler Personaltausch",
    description: "LOC → Fahrzeugumschlag: Staplerfahrer als Fahrer",
    icon: ArrowRight,
    prompt: "",
    color: "bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400",
  },
  {
    id: "auslastung",
    title: "Auslastung anzeigen",
    description: "Deckungsstatus aller Bereiche nach Schichten",
    icon: BarChart3,
    prompt: "",
    color: "bg-cyan-500/10 border-cyan-500/30 text-cyan-600 dark:text-cyan-400",
  },
  {
    id: "compliance",
    title: "Compliance prüfen",
    description: "Ablaufende Unterweisungen und Zertifikate",
    icon: AlertTriangle,
    prompt: "",
    color: "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400",
  },
];

const promptExamples = [
  {
    category: "Dezentral (Standort-übergreifend)",
    icon: Users,
    prompts: [
      "Standort Hannover hat Personalbedarf - prüfe Überhänge an allen Standorten",
      "Welche Standorte haben aktuell Überkapazitäten im Bereich Montage?",
      "Zeige standortübergreifende Entsendungsmöglichkeiten",
    ],
  },
  {
    category: "Tätigkeitsanforderungen",
    icon: ClipboardList,
    prompts: [
      "Was benötigt ein Mitarbeiter für Staplerfahrer?",
      "Zeige Anforderungen für Schweißer WIG/MAG",
      "Welche Qualifikationen braucht ein Kranführer?",
    ],
  },
  {
    category: "Lokal (Am Standort)",
    icon: MapPin,
    prompts: [
      "Zeige Auslastung aller Bereiche am Standort",
      "LOC hat Überhang - wer kann im Fahrzeugumschlag aushelfen?",
      "Optimierungsvorschläge für meinen Standort",
    ],
  },
  {
    category: "Compliance & Unterweisungen",
    icon: AlertTriangle,
    prompts: [
      "Welche Unterweisungen laufen in den nächsten 30 Tagen ab?",
      "Wer hat noch ausstehende Pflichtunterweisungen?",
      "Compliance-Report für meinen Bereich",
    ],
  },
];

// Standortpläne mit IST/SOLL-Daten (M.o.v.e. Integration) - Group Services ca. 9.000 MA
interface StandortPlan {
  name: string;
  istPersonal: number;
  sollPersonal: number;
  ueberhang: number;
  qualifiziertFuerHannover: number;
  topKandidaten: string[];
}

const standortPlaene: StandortPlan[] = [
  { name: "Wolfsburg", istPersonal: 2850, sollPersonal: 2780, ueberhang: 12, qualifiziertFuerHannover: 8, topKandidaten: ["Thomas Müller", "Anna Becker", "Peter Hoffmann", "Sandra Weber"] },
  { name: "Braunschweig", istPersonal: 1420, sollPersonal: 1380, ueberhang: 8, qualifiziertFuerHannover: 6, topKandidaten: ["Klaus Richter", "Monika Lehmann"] },
  { name: "Kassel", istPersonal: 890, sollPersonal: 870, ueberhang: 5, qualifiziertFuerHannover: 4, topKandidaten: ["Jürgen Krause", "Sabine Neumann"] },
  { name: "Salzgitter", istPersonal: 760, sollPersonal: 730, ueberhang: 6, qualifiziertFuerHannover: 5, topKandidaten: ["Markus Vogel"] },
  { name: "Emden", istPersonal: 680, sollPersonal: 660, ueberhang: 3, qualifiziertFuerHannover: 2, topKandidaten: ["Laura Fischer"] },
  { name: "Osnabrück", istPersonal: 520, sollPersonal: 500, ueberhang: 4, qualifiziertFuerHannover: 3, topKandidaten: [] },
  { name: "Standort Süd", istPersonal: 1180, sollPersonal: 1140, ueberhang: 7, qualifiziertFuerHannover: 5, topKandidaten: ["Michael Schmidt"] },
  { name: "Sachsen", istPersonal: 940, sollPersonal: 900, ueberhang: 9, qualifiziertFuerHannover: 7, topKandidaten: ["Robert Wagner"] },
];

// Berechne Gesamtwerte
const gesamtUeberhang = standortPlaene.reduce((sum, s) => sum + s.ueberhang, 0);
const gesamtQualifiziert = standortPlaene.reduce((sum, s) => sum + s.qualifiziertFuerHannover, 0);

// Demo-Konversation: Standort Hannover hat Personalbedarf - Abfrage an alle Standorte
// Verwendet spezielles Format für strukturierte Ausgabe mit HTML-Tabellen
const demoConversation: ChatMessage[] = [
  {
    role: "user",
    content: "Standort Hannover hat akuten Personalbedarf in der Fertigung (IST: 720 / SOLL: 790 = -70 MA). Bitte prüfe die Personalüberhänge aus M.o.v.e. an allen anderen Standorten und gleiche die Qualifikationen mit Q-Hub ab.",
    timestamp: new Date(Date.now() - 180000),
  },
  {
    role: "assistant",
    content: "STRUCTURED_RESPONSE_1",
    timestamp: new Date(Date.now() - 120000),
  },
  {
    role: "user",
    content: "Zeige mir die Top 5 Kandidaten mit allen Details - Skills, Unterweisungen und Verfügbarkeit.",
    timestamp: new Date(Date.now() - 60000),
  },
  {
    role: "assistant",
    content: "STRUCTURED_RESPONSE_2",
    timestamp: new Date(),
  },
];

// Strukturierte Antwort-Komponente für formatierte Ausgaben
function StructuredResponse1() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Ich frage die M.o.v.e.-Daten aller Standorte ab und gleiche mit Q-Hub-Qualifikationen ab...</p>
      
      {/* Haupttabelle */}
      <div className="rounded-lg border overflow-hidden">
        <div className="bg-primary/10 px-3 py-2 border-b">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Standort-Übersicht · IST/SOLL-Abgleich
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Standort</th>
                <th className="text-right px-3 py-2 font-medium">IST</th>
                <th className="text-right px-3 py-2 font-medium">SOLL</th>
                <th className="text-right px-3 py-2 font-medium">Diff.</th>
                <th className="text-right px-3 py-2 font-medium">Überhang</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr className="bg-red-50 dark:bg-red-950/30">
                <td className="px-3 py-2 font-medium text-red-700 dark:text-red-400">Hannover</td>
                <td className="text-right px-3 py-2">720</td>
                <td className="text-right px-3 py-2">790</td>
                <td className="text-right px-3 py-2 text-red-600 font-medium">-70</td>
                <td className="text-right px-3 py-2"><Badge variant="destructive" className="text-xs">BEDARF</Badge></td>
              </tr>
              <tr>
                <td className="px-3 py-2">Wolfsburg</td>
                <td className="text-right px-3 py-2">2.850</td>
                <td className="text-right px-3 py-2">2.780</td>
                <td className="text-right px-3 py-2 text-green-600">+70</td>
                <td className="text-right px-3 py-2"><Badge variant="secondary" className="text-xs">12 MA</Badge></td>
              </tr>
              <tr>
                <td className="px-3 py-2">Braunschweig</td>
                <td className="text-right px-3 py-2">1.420</td>
                <td className="text-right px-3 py-2">1.380</td>
                <td className="text-right px-3 py-2 text-green-600">+40</td>
                <td className="text-right px-3 py-2"><Badge variant="secondary" className="text-xs">8 MA</Badge></td>
              </tr>
              <tr>
                <td className="px-3 py-2">Kassel</td>
                <td className="text-right px-3 py-2">890</td>
                <td className="text-right px-3 py-2">870</td>
                <td className="text-right px-3 py-2 text-green-600">+20</td>
                <td className="text-right px-3 py-2"><Badge variant="secondary" className="text-xs">5 MA</Badge></td>
              </tr>
              <tr>
                <td className="px-3 py-2">Salzgitter</td>
                <td className="text-right px-3 py-2">760</td>
                <td className="text-right px-3 py-2">730</td>
                <td className="text-right px-3 py-2 text-green-600">+30</td>
                <td className="text-right px-3 py-2"><Badge variant="secondary" className="text-xs">6 MA</Badge></td>
              </tr>
              <tr>
                <td className="px-3 py-2">Emden</td>
                <td className="text-right px-3 py-2">680</td>
                <td className="text-right px-3 py-2">660</td>
                <td className="text-right px-3 py-2 text-green-600">+20</td>
                <td className="text-right px-3 py-2"><Badge variant="secondary" className="text-xs">3 MA</Badge></td>
              </tr>
              <tr>
                <td className="px-3 py-2">Osnabrück</td>
                <td className="text-right px-3 py-2">520</td>
                <td className="text-right px-3 py-2">500</td>
                <td className="text-right px-3 py-2 text-green-600">+20</td>
                <td className="text-right px-3 py-2"><Badge variant="secondary" className="text-xs">4 MA</Badge></td>
              </tr>
              <tr>
                <td className="px-3 py-2">Standort Süd</td>
                <td className="text-right px-3 py-2">1.180</td>
                <td className="text-right px-3 py-2">1.140</td>
                <td className="text-right px-3 py-2 text-green-600">+40</td>
                <td className="text-right px-3 py-2"><Badge variant="secondary" className="text-xs">7 MA</Badge></td>
              </tr>
              <tr>
                <td className="px-3 py-2">Sachsen</td>
                <td className="text-right px-3 py-2">940</td>
                <td className="text-right px-3 py-2">900</td>
                <td className="text-right px-3 py-2 text-green-600">+40</td>
                <td className="text-right px-3 py-2"><Badge variant="secondary" className="text-xs">9 MA</Badge></td>
              </tr>
            </tbody>
            <tfoot className="bg-muted/50 font-medium">
              <tr>
                <td className="px-3 py-2">Gesamt</td>
                <td className="text-right px-3 py-2">9.960</td>
                <td className="text-right px-3 py-2">9.750</td>
                <td className="text-right px-3 py-2 text-green-600">+210</td>
                <td className="text-right px-3 py-2"><Badge className="text-xs">54 MA</Badge></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Qualifizierte Mitarbeiter */}
      <div className="rounded-lg border overflow-hidden">
        <div className="bg-green-500/10 px-3 py-2 border-b">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Qualifizierte Mitarbeiter für Hannover
          </h4>
          <p className="text-xs text-muted-foreground mt-1">Benötigte Skills: Fahrzeugmontage · Schweißen · Qualitätskontrolle</p>
        </div>
        <div className="divide-y">
          {[
            { standort: "Wolfsburg", ueberhang: 12, qualifiziert: 8, top: ["Thomas Müller (Schweißen L5)", "Anna Becker (Montage L5)"] },
            { standort: "Braunschweig", ueberhang: 8, qualifiziert: 6, top: ["Klaus Richter (Schweißen L5)"] },
            { standort: "Kassel", ueberhang: 5, qualifiziert: 4, top: ["Jürgen Krause (MIG/MAG L5)"] },
            { standort: "Salzgitter", ueberhang: 6, qualifiziert: 5, top: ["Markus Vogel (Schweißen L4)"], warnung: "1 MA mit Führerscheinentzug" },
          ].map((s) => (
            <div key={s.standort} className="px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">{s.standort}</span>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{s.ueberhang} MA</Badge>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <Badge variant="secondary" className="text-xs">{s.qualifiziert} qualif.</Badge>
                </div>
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {s.top.map((t, i) => (
                  <span key={i} className="inline-flex items-center gap-1 mr-2">
                    <Star className="h-3 w-3 text-yellow-500" />{t}
                  </span>
                ))}
              </div>
              {s.warnung && (
                <div className="mt-1 text-xs text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />{s.warnung}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Zusammenfassung */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border p-3 bg-muted/30">
          <div className="text-2xl font-bold">70</div>
          <div className="text-xs text-muted-foreground">Bedarf Hannover</div>
        </div>
        <div className="rounded-lg border p-3 bg-muted/30">
          <div className="text-2xl font-bold text-green-600">40</div>
          <div className="text-xs text-muted-foreground">Qualifiziert (74%)</div>
        </div>
        <div className="rounded-lg border p-3 bg-green-50 dark:bg-green-950/30">
          <div className="text-2xl font-bold text-green-600">32</div>
          <div className="text-xs text-muted-foreground">Sofort einsetzbar</div>
        </div>
        <div className="rounded-lg border p-3 bg-amber-50 dark:bg-amber-950/30">
          <div className="text-2xl font-bold text-amber-600">8</div>
          <div className="text-xs text-muted-foreground">Mit Einschränkungen</div>
        </div>
      </div>

      {/* Empfehlungen */}
      <div className="rounded-lg border p-3 bg-blue-50 dark:bg-blue-950/30">
        <h5 className="font-medium text-sm flex items-center gap-2 mb-2">
          <Lightbulb className="h-4 w-4 text-blue-600" />
          Top-Empfehlungen (32 von 70 deckbar)
        </h5>
        <ul className="text-xs space-y-1">
          <li>1. Thomas Müller & Klaus Richter — Schweißer-Experten (Stufe 5)</li>
          <li>2. Anna Becker & Peter Hoffmann — Montage-Spezialisten</li>
          <li>3. Robert Wagner aus Sachsen — Allrounder mit Top-Qualifikationen</li>
        </ul>
      </div>

      <div className="text-xs text-muted-foreground p-2 border rounded bg-amber-50 dark:bg-amber-950/30 flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-600" />
        38 weitere Stellen müssen durch andere Maßnahmen gedeckt werden.
      </div>
    </div>
  );
}

// Strukturierte Antwort für Top 5 Kandidaten
function StructuredResponse2() {
  const kandidaten = [
    { rank: 1, name: "Thomas Müller", id: "MA-30892", standort: "Wolfsburg", match: 98, skills: [["Schweißen WIG/MAG", 5], ["Roboterprogrammierung", 4], ["Qualitätskontrolle", 4]], unterweisungen: [["Arbeitssicherheit", "12/25", true], ["Brandschutz", "12/25", true], ["Erste Hilfe", "08/25", true]], verfuegbar: "Sofort", km: 62, jahre: 15, empfohlen: true },
    { rank: 2, name: "Klaus Richter", id: "MA-28456", standort: "Braunschweig", match: 96, skills: [["Schweißen MIG/MAG", 5], ["Karosseriebau", 5], ["Roboterbedienung", 4]], unterweisungen: [["Arbeitssicherheit", "03/25", true], ["Brandschutz", "06/25", true], ["Kranführung", "05/25", true]], verfuegbar: "Ab 10.12.", km: 48, jahre: 18, empfohlen: true },
    { rank: 3, name: "Robert Wagner", id: "MA-27890", standort: "Sachsen", match: 94, skills: [["Schweißen WIG", 5], ["Fahrzeugmontage", 5], ["Qualitätsprüfung", 4]], unterweisungen: [["Arbeitssicherheit", "04/25", true], ["Brandschutz", "04/25", true], ["ESD-Schutz", "08/25", true]], verfuegbar: "Sofort", km: 285, jahre: 12, hinweis: "Wochenaufenthalt OK" },
    { rank: 4, name: "Anna Becker", id: "MA-29847", standort: "Wolfsburg", match: 91, skills: [["Fahrzeugmontage", 5], ["Elektrik-Grundlagen", 4], ["Schraubtechnik", 4]], unterweisungen: [["Arbeitssicherheit", "06/25", true], ["Brandschutz", "06/25", true], ["Ergonomie", "09/25", true]], verfuegbar: "Sofort", km: 62, jahre: 8 },
    { rank: 5, name: "Jürgen Krause", id: "MA-28934", standort: "Kassel", match: 89, skills: [["Schweißen MIG/MAG", 5], ["Schweißen WIG", 4], ["Qualitätskontrolle", 4]], unterweisungen: [["Arbeitssicherheit", "02/25", true], ["Brandschutz", "05/25", true], ["Gefahrstoffe", "FÄLLIG", false]], verfuegbar: "Ab 21.12.", km: 164, jahre: 15, warnung: "Gefahrstoff-Unterweisung erforderlich" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <Trophy className="h-5 w-5 text-yellow-500" />
        <h4 className="font-semibold">Top 5 Kandidaten für Hannover</h4>
      </div>

      {kandidaten.map((k) => (
        <div key={k.id} className="rounded-lg border overflow-hidden">
          <div className={`px-3 py-2 flex items-center justify-between ${k.rank <= 2 ? 'bg-yellow-50 dark:bg-yellow-950/30' : 'bg-muted/30'}`}>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg">#{k.rank}</span>
              <div>
                <div className="font-medium">{k.name}</div>
                <div className="text-xs text-muted-foreground">{k.id} · {k.standort}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={k.match >= 95 ? 'bg-green-600' : k.match >= 90 ? 'bg-blue-600' : 'bg-gray-600'}>
                {k.match}% Match
              </Badge>
              {k.empfohlen && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
            </div>
          </div>
          <div className="p-3 grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="font-medium mb-1 text-muted-foreground">Skills</div>
              {k.skills.map(([skill, level]) => (
                <div key={skill as string} className="flex justify-between py-0.5">
                  <span>{skill}</span>
                  <Badge variant="outline" className="text-[10px] h-4">L{level}</Badge>
                </div>
              ))}
            </div>
            <div>
              <div className="font-medium mb-1 text-muted-foreground">Unterweisungen</div>
              {k.unterweisungen.map(([name, datum, ok]) => (
                <div key={name as string} className="flex justify-between py-0.5">
                  <span className="flex items-center gap-1">
                    {ok ? <CheckCircle className="h-3 w-3 text-green-500" /> : <XCircle className="h-3 w-3 text-red-500" />}
                    {name}
                  </span>
                  <span className={ok ? '' : 'text-red-500 font-medium'}>{datum}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="px-3 py-2 bg-muted/30 border-t flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{k.verfuegbar}</span>
            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{k.km} km</span>
            <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />{k.jahre} Jahre</span>
            {k.hinweis && <span className="text-blue-600">{k.hinweis}</span>}
          </div>
          {k.warnung && (
            <div className="px-3 py-2 bg-amber-50 dark:bg-amber-950/30 border-t text-xs text-amber-700 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />{k.warnung}
            </div>
          )}
        </div>
      ))}

      {/* Schnellaktionen */}
      <div className="rounded-lg border p-3 bg-muted/30">
        <h5 className="font-medium text-sm mb-2">Schnellaktionen</h5>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" className="text-xs h-7">
            <FileText className="h-3 w-3 mr-1" />Entsendungsanträge
          </Button>
          <Button size="sm" variant="outline" className="text-xs h-7">
            <GraduationCap className="h-3 w-3 mr-1" />Unterweisungen planen
          </Button>
          <Button size="sm" variant="outline" className="text-xs h-7">
            <Users className="h-3 w-3 mr-1" />Teamleiter informieren
          </Button>
        </div>
      </div>
    </div>
  );
}

// Strukturierte Antwort 3: Lokaler Personaltausch LOC → Fahrzeugumschlag
function StructuredResponse3() {
  const locMitarbeiter = [
    { name: "Stefan Braun", id: "MA-45123", skills: ["Staplerführung L5", "Führerschein B", "Ladungssicherung L4"], unterweisungen: [["Staplerfahrer", true], ["Arbeitssicherheit", true], ["Gefahrgut", true]], verfuegbar: true },
    { name: "Marco Weber", id: "MA-45289", skills: ["Staplerführung L4", "Führerschein B+BE", "Kommissionierung L5"], unterweisungen: [["Staplerfahrer", true], ["Arbeitssicherheit", true], ["Erste Hilfe", true]], verfuegbar: true },
    { name: "Dennis Koch", id: "MA-45412", skills: ["Staplerführung L5", "Führerschein B", "Warenannahme L4"], unterweisungen: [["Staplerfahrer", true], ["Arbeitssicherheit", false]], verfuegbar: false },
    { name: "Tim Hartmann", id: "MA-45567", skills: ["Staplerführung L4", "Führerschein B", "Verpackung L3"], unterweisungen: [["Staplerfahrer", true], ["Arbeitssicherheit", true], ["Ladungssicherung", true]], verfuegbar: true },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Analyse der LOC-Überkapazität und Matching mit Fahrzeugumschlag-Bedarf...</p>
      
      {/* Übersicht */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg border p-3 bg-green-50 dark:bg-green-950/30">
          <div className="text-xl font-bold text-green-600">+4</div>
          <div className="text-xs text-muted-foreground">LOC Überhang</div>
        </div>
        <div className="rounded-lg border p-3 bg-red-50 dark:bg-red-950/30">
          <div className="text-xl font-bold text-red-600">-3</div>
          <div className="text-xs text-muted-foreground">FZU Bedarf</div>
        </div>
        <div className="rounded-lg border p-3 bg-blue-50 dark:bg-blue-950/30">
          <div className="text-xl font-bold text-blue-600">3</div>
          <div className="text-xs text-muted-foreground">Matchbar</div>
        </div>
      </div>

      {/* Anforderungsprüfung */}
      <div className="rounded-lg border overflow-hidden">
        <div className="bg-primary/10 px-3 py-2 border-b">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <Target className="h-4 w-4" />
            Anforderungen Fahrzeugumschlag
          </h4>
        </div>
        <div className="p-3 text-sm space-y-2">
          <div className="flex items-center gap-2">
            <Badge className="bg-blue-600 text-xs">Pflicht</Badge>
            <span>Führerschein Klasse B</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-blue-600 text-xs">Pflicht</Badge>
            <span>Unterweisung Arbeitssicherheit</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">Optional</Badge>
            <span>Ladungssicherung</span>
          </div>
        </div>
      </div>

      {/* Kandidaten aus LOC */}
      <div className="rounded-lg border overflow-hidden">
        <div className="bg-green-500/10 px-3 py-2 border-b">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Verfügbare Staplerfahrer aus LOC
          </h4>
        </div>
        <div className="divide-y">
          {locMitarbeiter.map((m) => (
            <div key={m.id} className={`px-3 py-2 ${!m.verfuegbar ? 'opacity-50' : ''}`}>
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-sm">{m.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">{m.id}</span>
                </div>
                {m.verfuegbar ? (
                  <Badge className="bg-green-600 text-xs">Einsetzbar</Badge>
                ) : (
                  <Badge variant="destructive" className="text-xs">Unterweisung fehlt</Badge>
                )}
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {m.skills.map((s) => (
                  <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>
                ))}
              </div>
              <div className="mt-1 text-xs text-muted-foreground flex gap-2">
                {m.unterweisungen.map(([name, ok]) => (
                  <span key={name as string} className="flex items-center gap-0.5">
                    {ok ? <CheckCircle className="h-3 w-3 text-green-500" /> : <XCircle className="h-3 w-3 text-red-500" />}
                    {name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empfehlung */}
      <div className="rounded-lg border p-3 bg-blue-50 dark:bg-blue-950/30">
        <h5 className="font-medium text-sm flex items-center gap-2 mb-2">
          <Lightbulb className="h-4 w-4 text-blue-600" />
          Empfehlung
        </h5>
        <p className="text-xs">
          <strong>3 von 4 Mitarbeitern</strong> können sofort im Fahrzeugumschlag eingesetzt werden. 
          Dennis Koch benötigt noch eine aktuelle Arbeitssicherheits-Unterweisung (nächster Termin: 05.12.2024).
        </p>
      </div>

      {/* Schnellaktionen */}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" className="text-xs h-7">
          <ArrowRight className="h-3 w-3 mr-1" />Versetzung beantragen
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-7">
          <GraduationCap className="h-3 w-3 mr-1" />Unterweisung buchen
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-7">
          <Users className="h-3 w-3 mr-1" />Meister informieren
        </Button>
      </div>
    </div>
  );
}

// Strukturierte Antwort 4: Auslastung/Deckungsstatus nach Bereichen
function StructuredResponse4() {
  const bereiche = [
    { name: "Fahrzeugumschlag", fs: { verf: 12, bed: 14, deck: -2 }, ss: { verf: 10, bed: 12, deck: -2 }, ns: { verf: 5, bed: 6, deck: -1 }, gesamt: -5 },
    { name: "Logistik", parent: true, fs: { verf: 32, bed: 33, deck: -1 }, ss: { verf: 28, bed: 33, deck: -5 }, ns: { verf: 13, bed: 13, deck: 0 }, gesamt: -6 },
    { name: "  Logistik Eingang", fs: { verf: 8, bed: 8, deck: 0 }, ss: { verf: 7, bed: 8, deck: -1 }, ns: { verf: 4, bed: 4, deck: 0 }, gesamt: -1 },
    { name: "  Logistik Ausgang", fs: { verf: 9, bed: 9, deck: 0 }, ss: { verf: 8, bed: 9, deck: -1 }, ns: { verf: 3, bed: 3, deck: 0 }, gesamt: -1 },
    { name: "  Materialbereitstellung", fs: { verf: 9, bed: 10, deck: -1 }, ss: { verf: 8, bed: 10, deck: -2 }, ns: { verf: 4, bed: 4, deck: 0 }, gesamt: -3 },
    { name: "  LOC (Logistiklager)", fs: { verf: 6, bed: 6, deck: 0 }, ss: { verf: 5, bed: 6, deck: -1 }, ns: { verf: 2, bed: 2, deck: 0 }, gesamt: -1, highlight: "green" },
    { name: "Montage", parent: true, fs: { verf: 29, bed: 32, deck: -3 }, ss: { verf: 29, bed: 32, deck: -3 }, ns: { verf: 16, bed: 16, deck: 0 }, gesamt: -6 },
    { name: "  Montage Linie 1", fs: { verf: 15, bed: 16, deck: -1 }, ss: { verf: 14, bed: 16, deck: -2 }, ns: { verf: 8, bed: 8, deck: 0 }, gesamt: -3 },
    { name: "  Montage Linie 2", fs: { verf: 14, bed: 16, deck: -2 }, ss: { verf: 15, bed: 16, deck: -1 }, ns: { verf: 8, bed: 8, deck: 0 }, gesamt: -3 },
    { name: "Produktion", parent: true, fs: { verf: 40, bed: 40, deck: 0 }, ss: { verf: 37, bed: 40, deck: -3 }, ns: { verf: 21, bed: 21, deck: 0 }, gesamt: -3 },
    { name: "Qualität & Kontrolle", parent: true, fs: { verf: 12, bed: 12, deck: 0 }, ss: { verf: 11, bed: 12, deck: -1 }, ns: { verf: 6, bed: 5, deck: +1 }, gesamt: 0 },
    { name: "Services", parent: true, fs: { verf: 11, bed: 11, deck: 0 }, ss: { verf: 11, bed: 11, deck: 0 }, ns: { verf: 7, bed: 6, deck: +1 }, gesamt: +1 },
  ];

  const getDeckColor = (deck: number) => {
    if (deck >= 1) return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400";
    if (deck === 0) return "bg-gray-100 dark:bg-gray-800 text-gray-600";
    if (deck >= -1) return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400";
    return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400";
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Deckungsstatus aller Bereiche am Standort Wolfsburg (heute)...</p>
      
      {/* Haupttabelle */}
      <div className="rounded-lg border overflow-hidden">
        <div className="bg-primary/10 px-3 py-2 border-b">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Detailwerte nach Bereichen (täglich)
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-2 py-1.5 font-medium" rowSpan={2}>Projekt / Bereich</th>
                <th className="text-center px-1 py-1 font-medium bg-blue-50 dark:bg-blue-950/30" colSpan={3}>Frühschicht (06-14)</th>
                <th className="text-center px-1 py-1 font-medium bg-orange-50 dark:bg-orange-950/30" colSpan={3}>Spätschicht (14-22)</th>
                <th className="text-center px-1 py-1 font-medium bg-purple-50 dark:bg-purple-950/30" colSpan={3}>Nachtschicht (22-06)</th>
                <th className="text-center px-1 py-1 font-medium" rowSpan={2}>Ges.</th>
              </tr>
              <tr>
                <th className="text-center px-1 py-1 font-normal text-muted-foreground bg-blue-50 dark:bg-blue-950/30">Verf.</th>
                <th className="text-center px-1 py-1 font-normal text-muted-foreground bg-blue-50 dark:bg-blue-950/30">Bed.</th>
                <th className="text-center px-1 py-1 font-normal text-muted-foreground bg-blue-50 dark:bg-blue-950/30">Deck.</th>
                <th className="text-center px-1 py-1 font-normal text-muted-foreground bg-orange-50 dark:bg-orange-950/30">Verf.</th>
                <th className="text-center px-1 py-1 font-normal text-muted-foreground bg-orange-50 dark:bg-orange-950/30">Bed.</th>
                <th className="text-center px-1 py-1 font-normal text-muted-foreground bg-orange-50 dark:bg-orange-950/30">Deck.</th>
                <th className="text-center px-1 py-1 font-normal text-muted-foreground bg-purple-50 dark:bg-purple-950/30">Verf.</th>
                <th className="text-center px-1 py-1 font-normal text-muted-foreground bg-purple-50 dark:bg-purple-950/30">Bed.</th>
                <th className="text-center px-1 py-1 font-normal text-muted-foreground bg-purple-50 dark:bg-purple-950/30">Deck.</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {bereiche.map((b, idx) => (
                <tr key={idx} className={b.parent ? 'bg-muted/30 font-medium' : ''}>
                  <td className={`px-2 py-1.5 ${b.name.startsWith('  ') ? 'pl-4 text-muted-foreground font-normal' : ''}`}>
                    {b.name.trim()}
                  </td>
                  <td className="text-center px-1">{b.fs.verf}</td>
                  <td className="text-center px-1">{b.fs.bed}</td>
                  <td className={`text-center px-1 font-medium ${getDeckColor(b.fs.deck)}`}>
                    {b.fs.deck > 0 ? `+${b.fs.deck}` : b.fs.deck}
                  </td>
                  <td className="text-center px-1">{b.ss.verf}</td>
                  <td className="text-center px-1">{b.ss.bed}</td>
                  <td className={`text-center px-1 font-medium ${getDeckColor(b.ss.deck)}`}>
                    {b.ss.deck > 0 ? `+${b.ss.deck}` : b.ss.deck}
                  </td>
                  <td className="text-center px-1">{b.ns.verf}</td>
                  <td className="text-center px-1">{b.ns.bed}</td>
                  <td className={`text-center px-1 font-medium ${getDeckColor(b.ns.deck)}`}>
                    {b.ns.deck > 0 ? `+${b.ns.deck}` : b.ns.deck}
                  </td>
                  <td className={`text-center px-1 font-bold ${getDeckColor(b.gesamt)}`}>
                    {b.gesamt > 0 ? `+${b.gesamt}` : b.gesamt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legende */}
      <div className="flex flex-wrap gap-3 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded bg-green-100 dark:bg-green-900/30 border"></div>
          <span>Überdeckung (+)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded bg-yellow-100 dark:bg-yellow-900/30 border"></div>
          <span>Leichte Unterdeckung (-1)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded bg-red-100 dark:bg-red-900/30 border"></div>
          <span>Kritische Unterdeckung (&lt;-1)</span>
        </div>
      </div>

      {/* Kritische Bereiche */}
      <div className="rounded-lg border p-3 bg-red-50 dark:bg-red-950/30">
        <h5 className="font-medium text-sm flex items-center gap-2 mb-2 text-red-700 dark:text-red-400">
          <AlertTriangle className="h-4 w-4" />
          Kritische Unterdeckung
        </h5>
        <ul className="text-xs space-y-1">
          <li>Fahrzeugumschlag: -5 Gesamt (Frühschicht -2, Spätschicht -2)</li>
          <li>Logistik Spätschicht: -5 (bes. Materialbereitstellung)</li>
          <li>Montage: -6 Gesamt verteilt auf beide Linien</li>
        </ul>
      </div>

      {/* Empfehlungen */}
      <div className="rounded-lg border p-3 bg-blue-50 dark:bg-blue-950/30">
        <h5 className="font-medium text-sm flex items-center gap-2 mb-2">
          <Lightbulb className="h-4 w-4 text-blue-600" />
          Optimierungsvorschläge
        </h5>
        <ul className="text-xs space-y-1">
          <li>1. Services Nachtschicht (+1) → Montage Nachtschicht ausgleichen</li>
          <li>2. Q&K Nachtschicht (+1) → Produktion unterstützen</li>
          <li>3. LOC-Überhang für Fahrzeugumschlag-Unterdeckung nutzen</li>
        </ul>
      </div>
    </div>
  );
}

// Strukturierte Antwort 5: Compliance-Prüfung
function StructuredResponse5() {
  const probleme = [
    { typ: "Abgelaufen", anzahl: 12, mitarbeiter: [
      { name: "Peter Schmidt", unterweisung: "Brandschutz", ablauf: "15.11.2024", tage: -17 },
      { name: "Sabine Müller", unterweisung: "Erste Hilfe", ablauf: "20.11.2024", tage: -12 },
      { name: "Thomas Weber", unterweisung: "Gefahrstoffe", ablauf: "25.11.2024", tage: -7 },
    ]},
    { typ: "Läuft ab (<14 Tage)", anzahl: 23, mitarbeiter: [
      { name: "Klaus Richter", unterweisung: "Staplerfahrer", ablauf: "10.12.2024", tage: 8 },
      { name: "Anna Becker", unterweisung: "ESD-Schutz", ablauf: "12.12.2024", tage: 10 },
      { name: "Jürgen Krause", unterweisung: "Kranführung", ablauf: "15.12.2024", tage: 13 },
    ]},
    { typ: "Ausstehend (nie absolviert)", anzahl: 8, mitarbeiter: [
      { name: "Neueintritt Marco Koch", unterweisung: "Arbeitssicherheit", ablauf: "-", tage: 0 },
      { name: "Neueintritt Lisa Braun", unterweisung: "Brandschutz", ablauf: "-", tage: 0 },
    ]},
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Compliance-Prüfung für Standort Wolfsburg durchgeführt...</p>
      
      {/* Übersicht */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg border p-3 bg-red-50 dark:bg-red-950/30">
          <div className="text-2xl font-bold text-red-600">12</div>
          <div className="text-xs text-muted-foreground">Abgelaufen</div>
        </div>
        <div className="rounded-lg border p-3 bg-amber-50 dark:bg-amber-950/30">
          <div className="text-2xl font-bold text-amber-600">23</div>
          <div className="text-xs text-muted-foreground">Läuft bald ab</div>
        </div>
        <div className="rounded-lg border p-3 bg-blue-50 dark:bg-blue-950/30">
          <div className="text-2xl font-bold text-blue-600">8</div>
          <div className="text-xs text-muted-foreground">Ausstehend</div>
        </div>
      </div>

      {/* Detailliste */}
      {probleme.map((p) => (
        <div key={p.typ} className="rounded-lg border overflow-hidden">
          <div className={`px-3 py-2 border-b flex items-center justify-between ${
            p.typ === "Abgelaufen" ? 'bg-red-500/10' : 
            p.typ.includes("Läuft ab") ? 'bg-amber-500/10' : 'bg-blue-500/10'
          }`}>
            <h4 className="font-semibold text-sm flex items-center gap-2">
              {p.typ === "Abgelaufen" ? <XCircle className="h-4 w-4 text-red-600" /> :
               p.typ.includes("Läuft ab") ? <AlertTriangle className="h-4 w-4 text-amber-600" /> :
               <ClipboardList className="h-4 w-4 text-blue-600" />}
              {p.typ}
            </h4>
            <Badge variant={p.typ === "Abgelaufen" ? "destructive" : "secondary"} className="text-xs">
              {p.anzahl} MA
            </Badge>
          </div>
          <div className="divide-y">
            {p.mitarbeiter.map((m, idx) => (
              <div key={idx} className="px-3 py-2 flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium">{m.name}</span>
                  <span className="text-muted-foreground ml-2">— {m.unterweisung}</span>
                </div>
                <div className="text-right">
                  {m.ablauf !== "-" && (
                    <span className={m.tage < 0 ? 'text-red-600 font-medium' : 'text-amber-600'}>
                      {m.tage < 0 ? `${Math.abs(m.tage)} Tage überfällig` : `in ${m.tage} Tagen`}
                    </span>
                  )}
                  {m.ablauf === "-" && <span className="text-blue-600">Pflichtunterweisung</span>}
                </div>
              </div>
            ))}
            {p.anzahl > p.mitarbeiter.length && (
              <div className="px-3 py-2 text-xs text-muted-foreground">
                + {p.anzahl - p.mitarbeiter.length} weitere Mitarbeiter
              </div>
            )}
          </div>
        </div>
      ))}

      {/* Schnellaktionen */}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" className="text-xs h-7">
          <GraduationCap className="h-3 w-3 mr-1" />Sammeltermin anlegen
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-7">
          <FileText className="h-3 w-3 mr-1" />Report exportieren
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-7">
          <Send className="h-3 w-3 mr-1" />Erinnerungen senden
        </Button>
      </div>
    </div>
  );
}

// Strukturierte Antwort 6: Tätigkeitsanforderungen (was braucht ein MA für diese Tätigkeit?)
function StructuredResponse6() {
  const taetigkeiten = [
    {
      name: "Staplerfahrer",
      bereich: "Logistik / LOC",
      skills: [
        { name: "Staplerführung", level: 4, pflicht: true },
        { name: "Ladungssicherung", level: 3, pflicht: true },
        { name: "Kommissionierung", level: 2, pflicht: false },
        { name: "Warenannahme", level: 2, pflicht: false },
      ],
      unterweisungen: [
        { name: "Staplerfahrer-Unterweisung", intervall: "jährlich", pflicht: true },
        { name: "Arbeitssicherheit", intervall: "jährlich", pflicht: true },
        { name: "Ladungssicherung", intervall: "2 Jahre", pflicht: true },
        { name: "Erste Hilfe", intervall: "2 Jahre", pflicht: false },
        { name: "Brandschutz", intervall: "jährlich", pflicht: true },
      ],
      zusatz: [
        { name: "Führerschein Klasse L oder T", typ: "Dokument" },
        { name: "G25 Untersuchung (Fahr-/Steuertätigkeit)", typ: "Gesundheit" },
      ],
    },
  ];

  const t = taetigkeiten[0];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Anforderungen für Tätigkeitsprofil abgerufen...</p>
      
      {/* Header */}
      <div className="rounded-lg border overflow-hidden">
        <div className="bg-purple-500/10 px-3 py-3 border-b">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-lg">{t.name}</h4>
              <p className="text-xs text-muted-foreground">{t.bereich}</p>
            </div>
            <Badge className="bg-purple-600">Tätigkeitsprofil</Badge>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="rounded-lg border overflow-hidden">
        <div className="bg-blue-500/10 px-3 py-2 border-b">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <Star className="h-4 w-4 text-blue-600" />
            Erforderliche Skills
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Skill</th>
                <th className="text-center px-3 py-2 font-medium">Mind. Level</th>
                <th className="text-center px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {t.skills.map((s) => (
                <tr key={s.name}>
                  <td className="px-3 py-2">{s.name}</td>
                  <td className="text-center px-3 py-2">
                    <Badge variant="outline" className="text-xs">Level {s.level}</Badge>
                  </td>
                  <td className="text-center px-3 py-2">
                    {s.pflicht ? (
                      <Badge variant="destructive" className="text-xs">Pflicht</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">Optional</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Unterweisungen */}
      <div className="rounded-lg border overflow-hidden">
        <div className="bg-green-500/10 px-3 py-2 border-b">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-green-600" />
            Erforderliche Unterweisungen
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Unterweisung</th>
                <th className="text-center px-3 py-2 font-medium">Intervall</th>
                <th className="text-center px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {t.unterweisungen.map((u) => (
                <tr key={u.name}>
                  <td className="px-3 py-2">{u.name}</td>
                  <td className="text-center px-3 py-2">
                    <span className="text-muted-foreground text-xs">{u.intervall}</span>
                  </td>
                  <td className="text-center px-3 py-2">
                    {u.pflicht ? (
                      <Badge variant="destructive" className="text-xs">Pflicht</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">Empfohlen</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Zusätzliche Anforderungen */}
      <div className="rounded-lg border overflow-hidden">
        <div className="bg-amber-500/10 px-3 py-2 border-b">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <FileText className="h-4 w-4 text-amber-600" />
            Zusätzliche Anforderungen
          </h4>
        </div>
        <div className="p-3 space-y-2">
          {t.zusatz.map((z) => (
            <div key={z.name} className="flex items-center justify-between text-sm">
              <span>{z.name}</span>
              <Badge variant="outline" className="text-xs">{z.typ}</Badge>
            </div>
          ))}
        </div>
      </div>

      {/* Zusammenfassung */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg border p-3 bg-blue-50 dark:bg-blue-950/30 text-center">
          <div className="text-xl font-bold text-blue-600">{t.skills.filter(s => s.pflicht).length}</div>
          <div className="text-xs text-muted-foreground">Pflicht-Skills</div>
        </div>
        <div className="rounded-lg border p-3 bg-green-50 dark:bg-green-950/30 text-center">
          <div className="text-xl font-bold text-green-600">{t.unterweisungen.filter(u => u.pflicht).length}</div>
          <div className="text-xs text-muted-foreground">Pflicht-UW</div>
        </div>
        <div className="rounded-lg border p-3 bg-amber-50 dark:bg-amber-950/30 text-center">
          <div className="text-xl font-bold text-amber-600">{t.zusatz.length}</div>
          <div className="text-xs text-muted-foreground">Dokumente</div>
        </div>
      </div>

      {/* Schnellaktionen */}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" className="text-xs h-7">
          <Users className="h-3 w-3 mr-1" />Wer erfüllt diese Anforderungen?
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-7">
          <Target className="h-3 w-3 mr-1" />Lückenanalyse starten
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-7">
          <FileText className="h-3 w-3 mr-1" />Profil exportieren
        </Button>
      </div>
    </div>
  );
}

// Demo-Konversationen für verschiedene Szenarien
const demoTaetigkeitsanforderungen: ChatMessage[] = [
  {
    role: "user",
    content: "Was benötigt ein Mitarbeiter für die Tätigkeit als Staplerfahrer? Welche Skills und Unterweisungen sind erforderlich?",
    timestamp: new Date(Date.now() - 60000),
  },
  {
    role: "assistant",
    content: "STRUCTURED_RESPONSE_6",
    timestamp: new Date(),
  },
];

const demoLocalTransfer: ChatMessage[] = [
  {
    role: "user",
    content: "Im Fahrzeugumschlag fehlen Fahrer. Im LOC (Logistiklager) haben wir Staplerfahrer mit Führerschein B als Überhang. Wer kann aushelfen?",
    timestamp: new Date(Date.now() - 60000),
  },
  {
    role: "assistant",
    content: "STRUCTURED_RESPONSE_3",
    timestamp: new Date(),
  },
];

const demoAuslastung: ChatMessage[] = [
  {
    role: "user",
    content: "Zeige mir die aktuelle Auslastung und den Deckungsstatus aller Bereiche am Standort.",
    timestamp: new Date(Date.now() - 60000),
  },
  {
    role: "assistant",
    content: "STRUCTURED_RESPONSE_4",
    timestamp: new Date(),
  },
];

const demoCompliance: ChatMessage[] = [
  {
    role: "user",
    content: "Welche Compliance-Probleme gibt es aktuell? Zeige mir alle abgelaufenen und bald ablaufenden Unterweisungen.",
    timestamp: new Date(Date.now() - 60000),
  },
  {
    role: "assistant",
    content: "STRUCTURED_RESPONSE_5",
    timestamp: new Date(),
  },
];

export default function AIAssistant() {
  const [activeTab, setActiveTab] = useState("chat");
  const [chatInput, setChatInput] = useState("");
  const [requirementsInput, setRequirementsInput] = useState("");
  // Chat startet leer - Demo wird bei Klick auf Beispiel-Prompt geladen
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [includeEmployeeContext, setIncludeEmployeeContext] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/ai/chat", {
        message,
        includeEmployeeContext,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response, timestamp: new Date() },
      ]);
    },
    onError: (error: Error) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Fehler: ${error.message}`, timestamp: new Date() },
      ]);
    },
  });

  const analysisMutation = useMutation({
    mutationFn: async (requirements: string) => {
      const response = await apiRequest("POST", "/api/ai/analyze-requirements", {
        requirements,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setAnalysisResult(data.analysis);
    },
    onError: (error: Error) => {
      setAnalysisResult(`Fehler bei der Analyse: ${error.message}`);
    },
  });

  const handleSendMessage = () => {
    if (!chatInput.trim() || chatMutation.isPending) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: chatInput,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    chatMutation.mutate(chatInput);
    setChatInput("");
  };

  const handleAnalyze = () => {
    if (!requirementsInput.trim() || analysisMutation.isPending) return;
    analysisMutation.mutate(requirementsInput);
  };

  const handlePromptClick = (prompt: string) => {
    setActiveTab("chat");
    const p = prompt.toLowerCase();
    
    // Demo-Konversationen für passende Prompts laden
    if (p.includes("benötigt") || p.includes("anforderung") || p.includes("qualifikation") && (p.includes("braucht") || p.includes("für"))) {
      setMessages(demoTaetigkeitsanforderungen);
      setChatInput("");
    } else if (p.includes("standort hannover") || p.includes("prüfe überhänge") || p.includes("standort-übergreifend") || p.includes("entsendung")) {
      setMessages(demoConversation);
      setChatInput("");
    } else if (p.includes("loc") || p.includes("fahrzeugumschlag")) {
      setMessages(demoLocalTransfer);
      setChatInput("");
    } else if (p.includes("auslastung") || p.includes("deckungsstatus") || p.includes("bereiche am standort")) {
      setMessages(demoAuslastung);
      setChatInput("");
    } else if (p.includes("compliance") || (p.includes("unterweisung") && p.includes("ablauf")) || p.includes("ausstehend")) {
      setMessages(demoCompliance);
      setChatInput("");
    } else if (p.includes("optimierung") || p.includes("verbesser")) {
      setMessages(demoAuslastung);
      setChatInput("");
    } else {
      // Normaler Prompt - ins Eingabefeld setzen
      setChatInput(prompt);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]" data-testid="page-ai-assistant">
      <div className="flex-shrink-0 pb-4">
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          <Bot className="h-6 w-6 text-primary" />
          KI-Assistent
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Intelligente Unterstützung für Qualifikationsmanagement
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
        <TabsList>
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Chat
          </TabsTrigger>
          <TabsTrigger value="requirements" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Anforderungsanalyse
          </TabsTrigger>
          <TabsTrigger value="examples" className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            Prompt-Beispiele
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="flex-1 flex flex-col min-h-0 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
            <div className="lg:col-span-2 flex flex-col min-h-0">
              <Card className="flex-1 flex flex-col min-h-0">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Chat mit KI-Assistent
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Switch
                        id="context-switch"
                        checked={includeEmployeeContext}
                        onCheckedChange={setIncludeEmployeeContext}
                      />
                      <Label htmlFor="context-switch" className="text-xs">
                        Mitarbeiterdaten einbeziehen
                      </Label>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col overflow-hidden min-h-0">
                  <ScrollArea className="flex-1 pr-4 min-h-0">
                    <div className="space-y-4">
                      {messages.length === 0 && (
                        <div className="py-4">
                          <div className="text-center mb-6">
                            <Bot className="h-10 w-10 mx-auto mb-3 text-primary opacity-70" />
                            <p className="text-sm text-muted-foreground">
                              Ihr intelligenter Assistent für Qualifikationsmanagement
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {quickActions.map((action) => (
                              <button
                                key={action.id}
                                className={`p-3 rounded-lg border text-left hover-elevate transition-colors ${action.color}`}
                                onClick={() => {
                                  if (action.id === "taetigkeit-anforderungen") {
                                    setMessages(demoTaetigkeitsanforderungen);
                                  } else if (action.id === "standort-support") {
                                    setMessages(demoConversation);
                                  } else if (action.id === "local-transfer") {
                                    setMessages(demoLocalTransfer);
                                  } else if (action.id === "auslastung") {
                                    setMessages(demoAuslastung);
                                  } else if (action.id === "compliance") {
                                    setMessages(demoCompliance);
                                  } else {
                                    setChatInput(action.prompt);
                                    inputRef.current?.focus();
                                  }
                                }}
                                data-testid={`quick-action-${action.id}`}
                              >
                                <action.icon className="h-4 w-4 mb-1.5" />
                                <p className="text-xs font-medium">{action.title}</p>
                                <p className="text-[10px] opacity-70 leading-tight mt-0.5">
                                  {action.description}
                                </p>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {messages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`${msg.content.startsWith("STRUCTURED_") ? "max-w-full w-full" : "max-w-[80%]"} p-3 rounded-lg ${
                              msg.role === "user"
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            }`}
                          >
                            {msg.content === "STRUCTURED_RESPONSE_1" ? (
                              <StructuredResponse1 />
                            ) : msg.content === "STRUCTURED_RESPONSE_2" ? (
                              <StructuredResponse2 />
                            ) : msg.content === "STRUCTURED_RESPONSE_3" ? (
                              <StructuredResponse3 />
                            ) : msg.content === "STRUCTURED_RESPONSE_4" ? (
                              <StructuredResponse4 />
                            ) : msg.content === "STRUCTURED_RESPONSE_5" ? (
                              <StructuredResponse5 />
                            ) : msg.content === "STRUCTURED_RESPONSE_6" ? (
                              <StructuredResponse6 />
                            ) : (
                              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                            )}
                            <p className="text-[10px] opacity-70 mt-2">
                              {msg.timestamp.toLocaleTimeString("de-DE", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                      {chatMutation.isPending && (
                        <div className="flex justify-start">
                          <div className="bg-muted p-3 rounded-lg">
                            <Loader2 className="h-4 w-4 animate-spin" />
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                  <div className="flex gap-2 mt-4 pt-4 border-t">
                    <Input
                      ref={inputRef}
                      placeholder="Ihre Frage eingeben..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      disabled={chatMutation.isPending}
                      data-testid="input-chat"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!chatInput.trim() || chatMutation.isPending}
                      data-testid="button-send-chat"
                    >
                      {chatMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Lightbulb className="h-4 w-4" />
                    Schnellzugriff
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {promptExamples.slice(0, 2).map((category) => (
                    <div key={category.category} className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <category.icon className="h-3 w-3" />
                        {category.category}
                      </p>
                      {category.prompts.slice(0, 2).map((prompt, idx) => (
                        <Button
                          key={idx}
                          variant="outline"
                          size="sm"
                          className="w-full justify-start text-left text-xs h-auto py-2"
                          onClick={() => handlePromptClick(prompt)}
                          data-testid={`sidebar-prompt-${idx}`}
                        >
                          {prompt}
                        </Button>
                      ))}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Alle Funktionen
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <Search className="h-4 w-4 text-blue-500 mt-0.5" />
                    <span>Expertensuche nach Skills</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Briefcase className="h-4 w-4 text-purple-500 mt-0.5" />
                    <span>Projektbesetzung & Teambuilding</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Target className="h-4 w-4 text-orange-500 mt-0.5" />
                    <span>Qualifikationslücken analysieren</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                    <span>Compliance-Prüfung</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <ClipboardList className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Unterweisungsstatus prüfen</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="requirements" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ClipboardList className="h-4 w-4" />
                  Anforderungen eingeben
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Beschreiben Sie die Aufgabe oder Anforderung, und die KI analysiert,
                  welche Mitarbeiter dafür geeignet sind.
                </p>
                <Textarea
                  placeholder="z.B. Ich benötige 2 Mitarbeiter für Gabelstapler-Arbeiten im Lager. Sie müssen mindestens Stufe 3 haben und eine gültige Sicherheitsunterweisung."
                  className="min-h-[150px]"
                  value={requirementsInput}
                  onChange={(e) => setRequirementsInput(e.target.value)}
                  data-testid="textarea-requirements"
                />
                <Button
                  className="w-full"
                  onClick={handleAnalyze}
                  disabled={!requirementsInput.trim() || analysisMutation.isPending}
                  data-testid="button-analyze"
                >
                  {analysisMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Analysiere...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Mitarbeiter analysieren
                    </>
                  )}
                </Button>

                <div className="pt-4 border-t space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Beispielanfragen:</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover-elevate"
                      onClick={() => setRequirementsInput("Ich brauche Mitarbeiter für Schweißarbeiten an einer Produktionsanlage. Zertifizierung erforderlich.")}
                    >
                      Schweißarbeiten
                    </Badge>
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover-elevate"
                      onClick={() => setRequirementsInput("Wer kann im Versand bei der Ladungssicherung und dem Gefahrgut-Transport aushelfen?")}
                    >
                      Transport & Versand
                    </Badge>
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover-elevate"
                      onClick={() => setRequirementsInput("Für eine neue Fertigungslinie brauche ich Mitarbeiter mit Qualitätskontrolle und Maschinenbedienung.")}
                    >
                      Fertigung
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Analyseergebnis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  {analysisResult ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <div className="whitespace-pre-wrap text-sm">{analysisResult}</div>
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground py-12">
                      <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-sm">
                        Geben Sie Anforderungen ein, um passende Mitarbeiter zu finden.
                      </p>
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="examples" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {promptExamples.map((category) => (
              <Card key={category.category}>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <category.icon className="h-4 w-4" />
                    {category.category}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {category.prompts.map((prompt, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      className="w-full justify-start text-left h-auto py-3"
                      onClick={() => handlePromptClick(prompt)}
                      data-testid={`example-prompt-${category.category}-${idx}`}
                    >
                      <span className="text-sm">{prompt}</span>
                    </Button>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
