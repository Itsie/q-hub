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
    description: "Personalüberhänge an anderen Standorten prüfen",
    icon: Users,
    prompt: "Standort Hannover hat akuten Personalbedarf in der Fertigung. Bitte prüfe die Personalüberhänge aus M.o.v.e. an allen anderen Standorten und gleiche die Qualifikationen mit Q-Hub ab.",
    color: "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
  },
  {
    id: "project-matching",
    title: "Team zusammenstellen",
    description: "Beste Kandidaten für ein Projekt finden",
    icon: Briefcase,
    prompt: "Ich brauche Mitarbeiter für folgendes Projekt: ",
    color: "bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400",
  },
  {
    id: "skill-gap",
    title: "Lücken analysieren",
    description: "Fehlende Qualifikationen im Team aufdecken",
    icon: Target,
    prompt: "Zeige mir alle Qualifikationslücken in ",
    color: "bg-orange-500/10 border-orange-500/30 text-orange-600 dark:text-orange-400",
  },
  {
    id: "compliance",
    title: "Compliance prüfen",
    description: "Ablaufende Unterweisungen und Zertifikate",
    icon: AlertTriangle,
    prompt: "Welche Compliance-Probleme gibt es aktuell?",
    color: "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400",
  },
];

const promptExamples = [
  {
    category: "Standort-Unterstützung",
    icon: Users,
    prompts: [
      "Standort Hannover hat Personalbedarf - prüfe Überhänge an allen Standorten",
      "Welche Standorte haben aktuell Überkapazitäten im Bereich Montage?",
      "Zeige alle verfügbaren Schweißer aus Wolfsburg und Braunschweig",
      "Vergleiche Qualifikationsprofile zwischen Standort Süd und Sachsen",
    ],
  },
  {
    category: "Projektbesetzung",
    icon: Briefcase,
    prompts: [
      "Ich brauche 3 Mitarbeiter für Schweißarbeiten an einer neuen Produktionsanlage.",
      "Stelle ein Team für den Umbau im Lager zusammen - benötigt werden Stapler und Kran.",
      "Wer kann kurzfristig bei Qualitätsprüfungen aushelfen?",
    ],
  },
  {
    category: "Unterweisungen",
    icon: ClipboardList,
    prompts: [
      "Welche Unterweisungen laufen in den nächsten 30 Tagen ab?",
      "Wer hat noch ausstehende Pflichtunterweisungen?",
      "Liste alle Mitarbeiter mit abgelaufener Brandschutz-Unterweisung.",
    ],
  },
  {
    category: "Lückenanalyse",
    icon: TrendingUp,
    prompts: [
      "Gibt es Mitarbeiter mit kritischen Qualifikationslücken?",
      "Welche Skills fehlen im Team für das Tätigkeitsprofil Produktionsmitarbeiter?",
      "Erstelle einen Qualifikations-Report für die Fertigung.",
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

  const handlePromptClick = (prompt: string, loadDemo: boolean = false) => {
    setActiveTab("chat");
    
    if (loadDemo && prompt.includes("Standort Hannover")) {
      // Demo-Konversation laden für Standort-Unterstützung
      setMessages(demoConversation);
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
                                  if (action.id === "standort-support") {
                                    // Demo-Konversation laden
                                    setMessages(demoConversation);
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
                          onClick={() => handlePromptClick(prompt, prompt.includes("Standort Hannover") || prompt.includes("prüfe Überhänge"))}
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
                      onClick={() => {
                        const isStandortDemo = prompt.includes("Standort Hannover") || prompt.includes("prüfe Überhänge");
                        handlePromptClick(prompt, isStandortDemo);
                      }}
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
