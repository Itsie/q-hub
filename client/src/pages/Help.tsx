import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  HelpCircle,
  Search,
  BookOpen,
  MessageCircle,
  Mail,
  Award,
  Users,
  Layers,
  Grid3X3,
  GraduationCap,
  Sparkles,
  ChevronDown,
  Info,
  FileText,
  Zap,
  Building2,
  PlayCircle,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { startTour, resetAllTours, type TourKey } from "@/lib/tours";
import { useToast } from "@/hooks/use-toast";

const faqItems = [
  {
    category: "Grundlagen",
    icon: Info,
    questions: [
      {
        question: "Was ist Q-Hub?",
        answer: "Q-Hub ist eine Webanwendung zur Verwaltung von Mitarbeiterqualifikationen. Sie ermöglicht die Erfassung, Verwaltung und Auswertung von Qualifikationen, Unterweisungen und Tätigkeitsbeschreibungen für alle Mitarbeiter in Ihrer Organisation.",
      },
      {
        question: "Wie melde ich mich bei Q-Hub an?",
        answer: "Die Anmeldung erfolgt über Ihre VW Cloud-IP Zugangsdaten. Öffnen Sie Q-Hub und Sie werden automatisch über das zentrale Authentifizierungssystem angemeldet. Bei Problemen wenden Sie sich an Ihre IT-Abteilung.",
      },
      {
        question: "Welche Benutzerrollen gibt es?",
        answer: "Es gibt verschiedene Rollen: HR-Administrator (Vollzugriff auf alle Funktionen), Abteilungsleiter (Zugriff auf eigene Kostenstelle), und Mitarbeiter (Einsicht in eigene Qualifikationen). Die Rollenzuweisung erfolgt durch die IT-Abteilung.",
      },
    ],
  },
  {
    category: "Qualifikationen",
    icon: Award,
    questions: [
      {
        question: "Wie füge ich einem Mitarbeiter eine neue Qualifikation hinzu?",
        answer: "Navigieren Sie zur Mitarbeiter-Seite, klicken Sie auf eine Mitarbeiterkarte und wechseln Sie zum Tab 'Qualifikationen'. Klicken Sie auf 'Qualifikation hinzufügen', um eine neue Qualifikation mit einer bestimmten Stufe zuzuweisen. Sie können auch die Schnellzuweisung nutzen, um Qualifikationen mehreren Mitarbeitern gleichzeitig zuzuweisen.",
      },
      {
        question: "Was bedeuten die Qualifikationsstufen 1-5?",
        answer: "Die Stufen beschreiben den Kompetenzgrad: Stufe 1 = Grundkenntnisse, Stufe 2 = Erweiterte Kenntnisse, Stufe 3 = Fortgeschritten, Stufe 4 = Experte, Stufe 5 = Spezialist/Ausbilder. Die genaue Definition kann je nach Qualifikation variieren.",
      },
      {
        question: "Was ist der Unterschied zwischen BESTÄTIGT und SELBSTEINSCHÄTZUNG?",
        answer: "SELBSTEINSCHÄTZUNG-Qualifikationen wurden vom Mitarbeiter selbst angegeben. BESTÄTIGT-Qualifikationen wurden von einem Vorgesetzten oder der Personalabteilung verifiziert. Nur bestätigte Qualifikationen werden typischerweise für offizielle Qualifikationsprüfungen und Compliance-Anforderungen gezählt.",
      },
      {
        question: "Wie kann ich eine Qualifikation bearbeiten oder löschen?",
        answer: "Öffnen Sie das Mitarbeiterprofil und wechseln Sie zum Tab 'Qualifikationen'. Klicken Sie auf das Bearbeiten-Symbol neben der Qualifikation, um die Stufe anzupassen oder den Status zu ändern. Zum Löschen klicken Sie auf das Papierkorb-Symbol.",
      },
      {
        question: "Was passiert, wenn eine Qualifikation abläuft?",
        answer: "Qualifikationen mit Ablaufdatum werden 30 Tage vor Ablauf als 'Bald ablaufend' (gelb) markiert. Nach Ablauf erscheinen sie als 'Abgelaufen' (rot). Sie erhalten Benachrichtigungen, wenn diese Option in den Einstellungen aktiviert ist.",
      },
    ],
  },
  {
    category: "Tätigkeitsbeschreibungen",
    icon: Layers,
    questions: [
      {
        question: "Was ist der Unterschied zwischen Qualifikationen und Tätigkeitsbeschreibungen?",
        answer: "Qualifikationen sind einzelne Fähigkeiten (z.B. 'Gabelstapler-Bedienung', 'Erste Hilfe'). Tätigkeitsbeschreibungen sind Sammlungen von Qualifikationen, die eine Rolle oder ein Tätigkeitsprofil definieren (z.B. 'Lagerist', der mehrere Qualifikationen erfordert). Mitarbeiter können einzelne Qualifikationen haben und Tätigkeitsbeschreibungen zugewiesen bekommen.",
      },
      {
        question: "Wie funktioniert der Qualifikations-Fit in Prozent?",
        answer: "Der Fit-Prozentsatz vergleicht die tatsächlichen Qualifikationen eines Mitarbeiters (IST) mit den erforderlichen Qualifikationen in der zugewiesenen Tätigkeitsbeschreibung (SOLL). Eine Qualifikation gilt als 'erfüllt', wenn die Stufe des Mitarbeiters die Mindestanforderung erreicht oder überschreitet. Der Prozentsatz zeigt, wie viele Anforderungen erfüllt sind.",
      },
      {
        question: "Wie erstelle ich eine neue Tätigkeitsbeschreibung?",
        answer: "Gehen Sie zur Verwaltung > Tätigkeitsbeschreibungen und klicken Sie auf 'Neue Tätigkeitsbeschreibung'. Geben Sie einen Namen und eine Beschreibung ein, dann fügen Sie die erforderlichen Qualifikationen mit Mindeststufen hinzu. Aktivieren Sie die Tätigkeitsbeschreibung, um sie Mitarbeitern zuweisen zu können.",
      },
      {
        question: "Kann ein Mitarbeiter mehrere Tätigkeitsbeschreibungen haben?",
        answer: "Ja, ein Mitarbeiter kann mehreren Tätigkeitsbeschreibungen zugeordnet sein. Dies ist nützlich für Mitarbeiter mit vielseitigen Aufgaben oder bei Vertretungsregelungen. Der Fit-Prozentsatz wird für jede Tätigkeitsbeschreibung separat berechnet.",
      },
    ],
  },
  {
    category: "Unterweisungen",
    icon: GraduationCap,
    questions: [
      {
        question: "Was bedeuten die Unterweisungs-Statusfarben?",
        answer: "Grün (Gültig): Unterweisung ist aktuell und läuft nicht bald ab. Gelb (Bald ablaufend): Unterweisung läuft innerhalb von 30 Tagen ab. Rot (Abgelaufen): Unterweisung ist bereits abgelaufen. Blau (Ausstehend): Unterweisung wurde zugewiesen, aber noch nicht abgeschlossen.",
      },
      {
        question: "Wie weise ich Unterweisungen mehreren Mitarbeitern zu?",
        answer: "Gehen Sie zur Schnellzuweisungs-Seite und wählen Sie den Tab 'Unterweisungen'. Wählen Sie eine Unterweisung aus der Liste, markieren Sie die gewünschten Mitarbeiter und klicken Sie auf 'Unterweisung zuweisen'. Alle ausgewählten Mitarbeiter erhalten den Unterweisungseintrag.",
      },
      {
        question: "Wie dokumentiere ich eine abgeschlossene Unterweisung?",
        answer: "Öffnen Sie das Mitarbeiterprofil und wechseln Sie zum Tab 'Unterweisungen'. Finden Sie die ausstehende Unterweisung und klicken Sie auf 'Als abgeschlossen markieren'. Geben Sie das Datum der Durchführung ein. Das Ablaufdatum wird automatisch basierend auf der Gültigkeitsdauer berechnet.",
      },
      {
        question: "Wie erkenne ich, welche Mitarbeiter Unterweisungen benötigen?",
        answer: "Das Dashboard zeigt eine Übersicht der bald ablaufenden und abgelaufenen Unterweisungen. In der Unterweisungs-Matrix sehen Sie alle Mitarbeiter und deren Unterweisungsstatus auf einen Blick. Rote und gelbe Einträge erfordern Ihre Aufmerksamkeit.",
      },
    ],
  },
  {
    category: "Matrix-Ansichten",
    icon: Grid3X3,
    questions: [
      {
        question: "Wie nutze ich die Qualifikations-Matrix?",
        answer: "Die Qualifikations-Matrix zeigt alle Mitarbeiter (Zeilen) und alle Qualifikationen (Spalten) in einer Übersicht. Sie können nach Mitarbeitern suchen und nach Kategorien filtern. Klicken Sie auf eine Zelle, um die Qualifikation zu bearbeiten oder hinzuzufügen.",
      },
      {
        question: "Wie nutze ich die Unterweisungs-Matrix?",
        answer: "Die Unterweisungs-Matrix funktioniert ähnlich wie die Qualifikations-Matrix, zeigt aber den Status von Unterweisungen. Die Farben geben den Status an (grün = gültig, gelb = bald ablaufend, rot = abgelaufen, blau = ausstehend). Sie können direkt in der Matrix Unterweisungen dokumentieren.",
      },
      {
        question: "Kann ich die Matrix-Daten exportieren?",
        answer: "Ja, über Einstellungen > Daten & Export können Sie die Qualifikations-Matrix und Unterweisungsberichte als Datei exportieren. Die Daten werden im Excel-kompatiblen Format heruntergeladen.",
      },
    ],
  },
  {
    category: "Schnellzuweisung",
    icon: Zap,
    questions: [
      {
        question: "Wann sollte ich die Schnellzuweisung nutzen?",
        answer: "Die Schnellzuweisung ist ideal für Massenaktualisierungen: z.B. wenn eine neue Pflichtunterweisung für alle Mitarbeiter einer Abteilung durchgeführt wurde, oder wenn mehrere neue Mitarbeiter dieselben Grundqualifikationen benötigen.",
      },
      {
        question: "Kann ich Zuweisungen rückgängig machen?",
        answer: "Einzelne Zuweisungen können im jeweiligen Mitarbeiterprofil bearbeitet oder gelöscht werden. Eine Massen-Rückgängig-Funktion ist aus Sicherheitsgründen nicht verfügbar. Prüfen Sie Ihre Auswahl daher sorgfältig vor dem Zuweisen.",
      },
    ],
  },
  {
    category: "Kostenstellen",
    icon: Building2,
    questions: [
      {
        question: "Was sind Kostenstellen in Q-Hub?",
        answer: "Kostenstellen repräsentieren Ihre Organisationsstruktur (Abteilungen, Teams, Bereiche). Jeder Mitarbeiter ist einer Kostenstelle zugeordnet. Dies ermöglicht die Filterung und Auswertung von Qualifikationen nach Organisationseinheiten.",
      },
      {
        question: "Wie werden Kostenstellen verwaltet?",
        answer: "Kostenstellen werden unter Verwaltung > Kostenstellen gepflegt. Sie können eine hierarchische Struktur mit übergeordneten und untergeordneten Kostenstellen abbilden. Die Kostenstellennummer dient als eindeutige Kennung.",
      },
      {
        question: "Was bedeutet 'Ungepflegte Mitarbeiter'?",
        answer: "Ungepflegte Mitarbeiter sind Mitarbeiter ohne zugewiesene Qualifikationen oder ohne Tätigkeitsbeschreibung. Das Dashboard zeigt diese pro Kostenstelle an, damit Sie erkennen, wo Qualifikationsdaten noch erfasst werden müssen.",
      },
    ],
  },
];

const quickLinks = [
  { title: "Qualifikationskatalog", description: "Qualifikationen durchsuchen und verwalten", icon: Award, href: "/skills" },
  { title: "Mitarbeiterverzeichnis", description: "Mitarbeiter finden und verwalten", icon: Users, href: "/employees" },
  { title: "Tätigkeitsbeschreibungen", description: "Tätigkeitsprofile definieren", icon: Layers, href: "/skillsets" },
  { title: "Qualifikations-Matrix", description: "Übersicht der Qualifikationen", icon: Grid3X3, href: "/matrix/skills" },
  { title: "Unterweisungs-Matrix", description: "Zertifizierungen verfolgen", icon: GraduationCap, href: "/matrix/trainings" },
  { title: "Schnellzuweisung", description: "Massenaktualisierungen", icon: Sparkles, href: "/bulk-assign" },
];

const tourItems = [
  { key: "dashboard" as TourKey, title: "Dashboard", description: "Übersicht und Aktionszentrum", href: "/" },
  { key: "skillMatrix" as TourKey, title: "Qualifikations-Matrix", description: "Matrix-Ansicht und Filter", href: "/matrix/skills" },
  { key: "marketplace" as TourKey, title: "Talent-Marktplatz", description: "Projektbasiertes Matching", href: "/marketplace" },
];

export default function Help() {
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set());
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const toggleCategory = (category: string) => {
    const newOpen = new Set(openCategories);
    if (newOpen.has(category)) {
      newOpen.delete(category);
    } else {
      newOpen.add(category);
    }
    setOpenCategories(newOpen);
  };

  const handleStartTour = (tourKey: TourKey, href: string) => {
    setLocation(href);
    setTimeout(() => {
      startTour(tourKey);
    }, 500);
  };

  const handleResetAllTours = () => {
    resetAllTours();
    toast({ title: "Alle Tutorials zurückgesetzt", description: "Die Tutorials werden beim nächsten Besuch der Seiten erneut angezeigt." });
  };

  return (
    <div className="space-y-6" data-testid="page-help">
      <div>
        <h1 className="text-2xl font-semibold">Hilfe-Center</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Antworten finden und lernen, wie Sie Q-Hub nutzen
        </p>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Nach Hilfethemen suchen..."
          className="pl-9"
          data-testid="input-search-help"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <HelpCircle className="h-4 w-4" />
                Häufig gestellte Fragen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {faqItems.map((category) => (
                <Collapsible
                  key={category.category}
                  open={openCategories.has(category.category)}
                  onOpenChange={() => toggleCategory(category.category)}
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-3 rounded-lg border hover-elevate transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-md bg-primary/10">
                        <category.icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium">{category.category}</p>
                        <p className="text-xs text-muted-foreground">
                          {category.questions.length} Fragen
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-muted-foreground transition-transform ${
                        openCategories.has(category.category) ? "rotate-180" : ""
                      }`}
                    />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-2">
                    <div className="ml-4 border-l-2 border-muted pl-4">
                      <Accordion type="single" collapsible className="w-full">
                        {category.questions.map((item, index) => (
                          <AccordionItem key={index} value={`item-${index}`} className="border-b-0">
                            <AccordionTrigger className="text-sm text-left py-2 hover:no-underline">
                              {item.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-sm text-muted-foreground pb-3">
                              {item.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Schnellzugriff
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {quickLinks.map((link) => (
                  <a
                    key={link.title}
                    href={link.href}
                    className="p-3 rounded-lg border hover-elevate transition-colors block"
                  >
                    <link.icon className="h-5 w-5 text-primary mb-2" />
                    <p className="text-sm font-medium">{link.title}</p>
                    <p className="text-xs text-muted-foreground">{link.description}</p>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <PlayCircle className="h-4 w-4" />
                Interaktive Tutorials
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Starten Sie eine geführte Tour durch die wichtigsten Funktionen.
              </p>
              <div className="space-y-2">
                {tourItems.map((tour) => (
                  <Button
                    key={tour.key}
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleStartTour(tour.key, tour.href)}
                    data-testid={`button-tour-${tour.key}`}
                  >
                    <PlayCircle className="h-4 w-4 mr-2" />
                    <div className="text-left">
                      <div className="text-sm">{tour.title}</div>
                      <div className="text-xs text-muted-foreground">{tour.description}</div>
                    </div>
                  </Button>
                ))}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground"
                onClick={handleResetAllTours}
                data-testid="button-reset-all-tours"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Alle Tutorials zurücksetzen
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Support kontaktieren
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Nicht gefunden, was Sie suchen? Unser Support-Team hilft Ihnen gerne.
              </p>
              <Button className="w-full">
                <Mail className="h-4 w-4 mr-2" />
                Support kontaktieren
              </Button>
              <div className="text-center text-xs text-muted-foreground">
                Durchschnittliche Antwortzeit: 2-4 Stunden
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
