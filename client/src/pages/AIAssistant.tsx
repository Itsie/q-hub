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
  CheckCircle2,
  Target,
  Briefcase,
  TrendingUp,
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
const demoConversation: ChatMessage[] = [
  {
    role: "user",
    content: "Standort Hannover hat akuten Personalbedarf in der Fertigung (IST: 720 / SOLL: 790 = -70 MA). Bitte prüfe die Personalüberhänge aus M.o.v.e. an allen anderen Standorten und gleiche die Qualifikationen mit Q-Hub ab.",
    timestamp: new Date(Date.now() - 180000),
  },
  {
    role: "assistant",
    content: `Ich frage die M.o.v.e.-Daten aller Standorte ab und gleiche mit Q-Hub-Qualifikationen ab...

╔═══════════════════════════════════════════════════════════════════════════════╗
║  📊  STANDORT-ÜBERSICHT  ·  IST/SOLL-ABGLEICH  ·  M.o.v.e. + Q-Hub           ║
╚═══════════════════════════════════════════════════════════════════════════════╝

┏━━━━━━━━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━━━┳━━━━━━━━━━━━┓
┃    STANDORT    ┃   IST   ┃   SOLL  ┃  DIFFERENZ ┃  ÜBERHANG  ┃
┣━━━━━━━━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━━━╋━━━━━━━━━━━━┫
┃ 🔴 HANNOVER    ┃    720  ┃    790  ┃    -70    ┃   BEDARF   ┃
┣━━━━━━━━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━━━╋━━━━━━━━━━━━┫
┃ 🟢 Wolfsburg   ┃  2.850  ┃  2.780  ┃    +70    ┃    12 MA   ┃
┃ 🟢 Braunschweig┃  1.420  ┃  1.380  ┃    +40    ┃     8 MA   ┃
┃ 🟢 Kassel      ┃    890  ┃    870  ┃    +20    ┃     5 MA   ┃
┃ 🟢 Salzgitter  ┃    760  ┃    730  ┃    +30    ┃     6 MA   ┃
┃ 🟡 Emden       ┃    680  ┃    660  ┃    +20    ┃     3 MA   ┃
┃ 🟡 Osnabrück   ┃    520  ┃    500  ┃    +20    ┃     4 MA   ┃
┃ 🟢 Standort Süd┃  1.180  ┃  1.140  ┃    +40    ┃     7 MA   ┃
┃ 🟢 Sachsen     ┃    940  ┃    900  ┃    +40    ┃     9 MA   ┃
┣━━━━━━━━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━━━╋━━━━━━━━━━━━┫
┃ 📊 GESAMT      ┃  9.960  ┃  9.750  ┃   +210    ┃    54 MA   ┃
┗━━━━━━━━━━━━━━━━┻━━━━━━━━━┻━━━━━━━━━┻━━━━━━━━━━━┻━━━━━━━━━━━━┛

╔═══════════════════════════════════════════════════════════════════════════════╗
║  ✅  QUALIFIZIERTE MITARBEITER FÜR HANNOVER  ·  Q-Hub Abgleich               ║
╚═══════════════════════════════════════════════════════════════════════════════╝

Benötigte Skills: Fahrzeugmontage · Schweißen · Qualitätskontrolle

┌─────────────────────────────────────────────────────────────────────────────┐
│ 🏭 WOLFSBURG                                         12 MA → 8 qualifiziert │
├─────────────────────────────────────────────────────────────────────────────┤
│  ⭐ Thomas Müller (MA-30892)    Schweißen L5 · Roboter L4                   │
│  ⭐ Anna Becker (MA-29847)      Montage L5 · Elektrik L4                    │
│  ○ Peter Hoffmann (MA-30445)   Montage L4 · Schraubtechnik L5              │
│  ○ Sandra Weber (MA-30156)     QS L5 · Schweißnahtkontrolle L4             │
│  + 4 weitere mit Stufe 3-4                                                  │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 🏭 BRAUNSCHWEIG                                       8 MA → 6 qualifiziert │
├─────────────────────────────────────────────────────────────────────────────┤
│  ⭐ Klaus Richter (MA-28456)    Schweißen L5 · Karosserie L5                │
│  ○ Monika Lehmann (MA-29123)   Montage L4 · Lackierung L4                  │
│  + 4 weitere mit Stufe 3-4                                                  │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 🏭 KASSEL                                             5 MA → 4 qualifiziert │
├─────────────────────────────────────────────────────────────────────────────┤
│  ⭐ Jürgen Krause (MA-28934)    Schweißen MIG/MAG L5                        │
│  ⭐ Sabine Neumann (MA-30567)   Roboterschweißen L5                         │
│  + 2 weitere mit Stufe 4                                                    │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 🏭 SALZGITTER                                         6 MA → 5 qualifiziert │
├─────────────────────────────────────────────────────────────────────────────┤
│  ○ Markus Vogel (MA-31456)     Schweißen L4                                │
│  ⚠️ 1 MA mit Führerscheinentzug → kein Pendelverkehr                        │
│  + 4 weitere mit Stufe 3-4                                                  │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 🏭 EMDEN · OSNABRÜCK · STANDORT SÜD · SACHSEN                               │
├─────────────────────────────────────────────────────────────────────────────┤
│  Emden:        3 MA → 2 qualifiziert (Laura Fischer QS L4)                 │
│  Osnabrück:    4 MA → 3 qualifiziert (Montage/Logistik)                    │
│  Standort Süd: 7 MA → 5 qualifiziert ⚠️ Brandschutz läuft ab               │
│  Sachsen:      9 MA → 7 qualifiziert (⭐ Robert Wagner L5)                  │
└─────────────────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════════════════╗
║  📋  ZUSAMMENFASSUNG                                                          ║
╠═══════════════════════════════════════════════════════════════════════════════╣
║   Bedarf Hannover:     70 Mitarbeiter                                         ║
║   Überhänge gesamt:    54 Mitarbeiter                                         ║
║   Davon qualifiziert:  40 Mitarbeiter (74%)                                   ║
║   Sofort einsetzbar:   32 Mitarbeiter                                         ║
║   Mit Einschränkungen:  8 Mitarbeiter                                         ║
╚═══════════════════════════════════════════════════════════════════════════════╝

💡 TOP-EMPFEHLUNGEN für Hannover (32 von 70 deckbar):
   1. Thomas Müller & Klaus Richter — Schweißer-Experten (Stufe 5)
   2. Anna Becker & Peter Hoffmann — Montage-Spezialisten  
   3. Robert Wagner aus Sachsen — Allrounder mit Top-Qualifikationen

⚠️ HINWEIS: 38 weitere Stellen müssen durch andere Maßnahmen gedeckt werden.

───────────────────────────────────────────────────────────────────────────────

❓ Mögliche Folgefragen:
   • "Zeige Details zu den Top 5 Kandidaten"
   • "Welche Unterweisungen fehlen den 8 MA mit Einschränkungen?"
   • "Erstelle Entsendungsvorschläge für Wolfsburg → Hannover"
   • "Vergleiche Reisekosten nach Standort"`,
    timestamp: new Date(Date.now() - 120000),
  },
  {
    role: "user",
    content: "Zeige mir die Top 5 Kandidaten mit allen Details - Skills, Unterweisungen und Verfügbarkeit.",
    timestamp: new Date(Date.now() - 60000),
  },
  {
    role: "assistant",
    content: `╔═══════════════════════════════════════════════════════════════════════════════╗
║  🏆  TOP 5 KANDIDATEN FÜR STANDORT HANNOVER                                   ║
╚═══════════════════════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────────────────────┐
│  #1  THOMAS MÜLLER (MA-30892)                    🏭 Wolfsburg   98% Match   │
│      ═══════════════════════════════════════════════════════════════════    │
│                                                                             │
│  SKILLS                                 UNTERWEISUNGEN                      │
│  ├─ Schweißen WIG/MAG ············ L5   ├─ ✓ Arbeitssicherheit  12/25      │
│  ├─ Roboterprogrammierung ········ L4   ├─ ✓ Brandschutz        12/25      │
│  ├─ Qualitätskontrolle ··········· L4   ├─ ✓ Erste Hilfe        08/25      │
│  └─ Fahrzeugmontage ·············· L3   └─ ✓ Gefahrstoffe       11/25      │
│                                                                             │
│  📅 Sofort verfügbar    🚗 62 km    💼 15 Jahre    ⭐ Empfohlen             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  #2  KLAUS RICHTER (MA-28456)                  🏭 Braunschweig   96% Match  │
│      ═══════════════════════════════════════════════════════════════════    │
│                                                                             │
│  SKILLS                                 UNTERWEISUNGEN                      │
│  ├─ Schweißen MIG/MAG ············ L5   ├─ ✓ Arbeitssicherheit  03/25      │
│  ├─ Karosseriebau ················ L5   ├─ ✓ Brandschutz        06/25      │
│  ├─ Roboterbedienung ············· L4   ├─ ✓ Erste Hilfe        09/25      │
│  └─ Lackiervorbereitung ·········· L3   └─ ✓ Kranführung        05/25      │
│                                                                             │
│  📅 Ab 10.12.2024    🚗 48 km    💼 18 Jahre    ⭐ Empfohlen                │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  #3  ROBERT WAGNER (MA-27890)                       🏭 Sachsen   94% Match  │
│      ═══════════════════════════════════════════════════════════════════    │
│                                                                             │
│  SKILLS                                 UNTERWEISUNGEN                      │
│  ├─ Schweißen WIG ················ L5   ├─ ✓ Arbeitssicherheit  04/25      │
│  ├─ Fahrzeugmontage ·············· L5   ├─ ✓ Brandschutz        04/25      │
│  ├─ Qualitätsprüfung ············· L4   ├─ ✓ Erste Hilfe        07/25      │
│  └─ Elektrik-Grundlagen ·········· L4   └─ ✓ ESD-Schutz         08/25      │
│                                                                             │
│  📅 Sofort verfügbar    🚗 285 km    💼 12 Jahre    ℹ️ Wochenaufenthalt OK  │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  #4  ANNA BECKER (MA-29847)                      🏭 Wolfsburg   91% Match   │
│      ═══════════════════════════════════════════════════════════════════    │
│                                                                             │
│  SKILLS                                 UNTERWEISUNGEN                      │
│  ├─ Fahrzeugmontage ·············· L5   ├─ ✓ Arbeitssicherheit  06/25      │
│  ├─ Elektrik-Grundlagen ·········· L4   ├─ ✓ Brandschutz        06/25      │
│  ├─ Schraubtechnik ··············· L4   ├─ ✓ Erste Hilfe        03/25      │
│  └─ Dokumentation ················ L3   └─ ✓ Ergonomie          09/25      │
│                                                                             │
│  📅 Sofort verfügbar    🚗 62 km    💼 8 Jahre                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  #5  JÜRGEN KRAUSE (MA-28934)                      🏭 Kassel   89% Match    │
│      ═══════════════════════════════════════════════════════════════════    │
│                                                                             │
│  SKILLS                                 UNTERWEISUNGEN                      │
│  ├─ Schweißen MIG/MAG ············ L5   ├─ ✓ Arbeitssicherheit  02/25      │
│  ├─ Schweißen WIG ················ L4   ├─ ✓ Brandschutz        05/25      │
│  ├─ Qualitätskontrolle ··········· L4   ├─ ✓ Erste Hilfe        11/25      │
│  └─ Arbeitsvorbereitung ·········· L3   └─ ⚠️ Gefahrstoffe      FÄLLIG     │
│                                                                             │
│  📅 Ab 21.12. (Projekt)    🚗 164 km    💼 15 Jahre                         │
│  ⚠️ AKTION: Gefahrstoff-Unterweisung vor Einsatz erforderlich              │
└─────────────────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════════════════╗
║  📋  SCHNELLAKTIONEN                                                          ║
╠═══════════════════════════════════════════════════════════════════════════════╣
║   → Entsendungsantrag erstellen für ausgewählte Mitarbeiter                   ║
║   → Unterweisungen planen für Jürgen Krause (Gefahrstoffe)                    ║
║   → Teamleiter informieren an betroffenen Standorten                          ║
╚═══════════════════════════════════════════════════════════════════════════════╝

───────────────────────────────────────────────────────────────────────────────

❓ Weitere Fragen:
   • "Erstelle Entsendungsanträge für #1 bis #4"
   • "Welche Kosten entstehen pro Kandidat?"
   • "Gibt es Alternativen ohne Wochenaufenthalt?"
   • "Prüfe Skill-Gaps der übrigen Kandidaten"`,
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
                            className={`max-w-[80%] p-3 rounded-lg ${
                              msg.role === "user"
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                            <p className="text-[10px] opacity-70 mt-1">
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
