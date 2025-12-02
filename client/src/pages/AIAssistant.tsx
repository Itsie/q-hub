import { useState } from "react";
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
    id: "expert-search",
    title: "Experten finden",
    description: "Mitarbeiter mit bestimmten Qualifikationen suchen",
    icon: Search,
    prompt: "Finde alle Mitarbeiter mit ",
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
    category: "Expertensuche",
    icon: Search,
    prompts: [
      "Welche Mitarbeiter haben Gabelstapler-Qualifikation Stufe 4 oder höher?",
      "Finde alle mit Schweißer-Zertifikat WIG und MAG.",
      "Wer hat Kranführer-Schein und ist in der Fertigung?",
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

// Demo-Konversation: Geschäftsführer fragt nach Personalverstärkung
const demoConversation: ChatMessage[] = [
  {
    role: "user",
    content: "Wir brauchen dringend Verstärkung an den Standorten Emden und Wolfsburg. Kannst du mir zeigen, welches Personal aus Hannover dorthin entsendet werden könnte? Prüfe bitte die Überhänge aus M.o.v.e. und gleiche die Qualifikationen ab.",
    timestamp: new Date(Date.now() - 120000),
  },
  {
    role: "assistant",
    content: `Ich habe die M.o.v.e.-Daten mit den Q-Hub-Qualifikationen abgeglichen. Hier ist die Übersicht der verfügbaren Mitarbeiter aus Hannover:

📊 **M.o.v.e. Personalüberhang Standort Hannover:**
Aktuell 8 Mitarbeiter mit Kapazitätsüberhang identifiziert.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏭 **Für Standort EMDEN geeignet (Karosseriebau):**

✅ **Thomas Müller** (MA-30892)
   • Überhang: 100% ab sofort verfügbar
   • Skills: Schweißen WIG/MAG (Stufe 5), Roboterprogrammierung (Stufe 4)
   • Unterweisungen: Alle gültig bis 12/2025
   • Empfehlung: ⭐ Sehr gut geeignet für Karosseriefertigung

✅ **Sandra Weber** (MA-30156) 
   • Überhang: 100% ab 15.12.2024
   • Skills: Qualitätskontrolle (Stufe 5), Schweißnahtkontrolle (Stufe 4)
   • Unterweisungen: Alle gültig
   • Empfehlung: ⭐ Ideal für QS-Verstärkung

⚠️ **Michael Schmidt** (MA-31024)
   • Überhang: 50% (Teilzeit möglich)
   • Skills: Gabelstapler (Stufe 4), Ladungssicherung (Stufe 3)
   • Hinweis: Brandschutz-Unterweisung läuft in 14 Tagen ab

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏭 **Für Standort WOLFSBURG geeignet (Montage):**

✅ **Anna Becker** (MA-29847)
   • Überhang: 100% ab sofort
   • Skills: Fahrzeugmontage (Stufe 5), Elektrik-Grundlagen (Stufe 4)
   • Unterweisungen: Alle gültig bis 06/2025
   • Empfehlung: ⭐ Perfekt für Endmontage

✅ **Peter Hoffmann** (MA-30445)
   • Überhang: 100% ab 10.12.2024
   • Skills: Karosseriemontage (Stufe 4), Schraubtechnik (Stufe 5)
   • Unterweisungen: Alle gültig
   • Empfehlung: ⭐ Erfahrener Monteur

✅ **Laura Fischer** (MA-31188)
   • Überhang: 75% flexibel einsetzbar
   • Skills: Qualitätsprüfung (Stufe 4), Dokumentation (Stufe 5)
   • Unterweisungen: Alle gültig
   • Empfehlung: Gut für Qualitätssicherung

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 **Zusammenfassung:**
• Emden: 3 Mitarbeiter verfügbar (2 sofort, 1 mit Einschränkung)
• Wolfsburg: 3 Mitarbeiter verfügbar (alle qualifiziert)
• 2 weitere MA aus Hannover haben Skill-Gaps für diese Standorte

**Nächste Schritte:**
1. Entsendungsanträge über M.o.v.e. anstoßen
2. Michael Schmidt: Brandschutz-Unterweisung vor Einsatz auffrischen
3. Kapazitätsplanung mit Teamleitern abstimmen

Soll ich die Entsendungsanträge vorbereiten oder weitere Details zu einzelnen Mitarbeitern zeigen?`,
    timestamp: new Date(Date.now() - 60000),
  },
  {
    role: "user",
    content: "Gibt es noch andere Mitarbeiter in Hannover mit Schweißer-Qualifikation, die wir flexibel einsetzen könnten?",
    timestamp: new Date(Date.now() - 30000),
  },
  {
    role: "assistant",
    content: `Ich habe alle Mitarbeiter am Standort Hannover mit Schweißer-Qualifikationen geprüft:

🔧 **Weitere Schweißer in Hannover (ohne aktuellen Überhang):**

**Jürgen Krause** (MA-28934)
• Skills: Schweißen MIG/MAG (Stufe 5), WIG (Stufe 4)
• Aktuell: Projekt "Golf 9 Vorserie" bis 20.12.2024
• Danach: Flexibel einsetzbar
• Bewertung: ⭐⭐⭐ Top-Schweißer, 15 Jahre Erfahrung

**Sabine Neumann** (MA-30567)
• Skills: Roboterschweißen (Stufe 5), Programmierung (Stufe 4)
• Aktuell: Einarbeitung neuer Roboter-Linie
• Flexibilität: Auf Anfrage nach Rücksprache mit TL
• Hinweis: Spezialistin für automatisierte Schweißanlagen

**Markus Vogel** (MA-31456)
• Skills: Schweißen WIG (Stufe 3), MAG (Stufe 4)
• Aktuell: Normale Auslastung
• Flexibilität: Kurzfristige Einsätze möglich (1-2 Wochen)
• Einschränkung: Führerscheinentzug bis 03/2025 → kein Pendelverkehr

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 **Gesamtübersicht Schweißer Hannover:**

| Qualifikationsstufe | Anzahl MA | Verfügbar |
|---------------------|-----------|-----------|
| Stufe 5 (Experte)   | 4         | 2         |
| Stufe 4 (Erfahren)  | 6         | 3         |
| Stufe 3 (Kompetent) | 3         | 1         |

💡 **Empfehlung:** 
Für kurzfristige Verstärkung empfehle ich Thomas Müller und Jürgen Krause (ab 21.12.). Beide haben die höchsten Qualifikationsstufen und alle Unterweisungen sind aktuell.

Soll ich einen Vergleich der Skills mit den Anforderungen in Emden/Wolfsburg erstellen?`,
    timestamp: new Date(),
  },
];

export default function AIAssistant() {
  const [activeTab, setActiveTab] = useState("chat");
  const [chatInput, setChatInput] = useState("");
  const [requirementsInput, setRequirementsInput] = useState("");
  // Demo-Konversation als Beispiel vorladen
  const [messages, setMessages] = useState<ChatMessage[]>(demoConversation);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [includeEmployeeContext, setIncludeEmployeeContext] = useState(true);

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
    setChatInput(prompt);
  };

  return (
    <div className="space-y-6" data-testid="page-ai-assistant">
      <div>
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          <Bot className="h-6 w-6 text-primary" />
          KI-Assistent
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Intelligente Unterstützung für Qualifikationsmanagement
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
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

        <TabsContent value="chat" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="h-[600px] flex flex-col">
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
                <CardContent className="flex-1 flex flex-col overflow-hidden">
                  <ScrollArea className="flex-1 pr-4">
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
                                  setChatInput(action.prompt);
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
                        handlePromptClick(prompt);
                        setActiveTab("chat");
                      }}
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
