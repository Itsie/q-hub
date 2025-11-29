import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  ExternalLink,
  Award,
  Users,
  Layers,
  Grid3X3,
  GraduationCap,
  Sparkles,
} from "lucide-react";

const faqItems = [
  {
    question: "Wie füge ich einem Mitarbeiter eine neue Qualifikation hinzu?",
    answer: "Navigieren Sie zur Mitarbeiter-Seite, klicken Sie auf eine Mitarbeiterkarte und wechseln Sie zum Tab 'Qualifikationen'. Klicken Sie auf 'Qualifikation hinzufügen', um eine neue Qualifikation mit einer bestimmten Stufe zuzuweisen. Sie können auch die Schnellzuweisung nutzen, um Qualifikationen mehreren Mitarbeitern gleichzeitig zuzuweisen.",
  },
  {
    question: "Was ist der Unterschied zwischen Qualifikationen und Tätigkeitsbeschreibungen?",
    answer: "Qualifikationen sind einzelne Fähigkeiten (z.B. 'Gabelstapler-Bedienung', 'Erste Hilfe'). Tätigkeitsbeschreibungen sind Sammlungen von Qualifikationen, die eine Rolle oder ein Tätigkeitsprofil definieren (z.B. 'Lagerist', der mehrere Qualifikationen erfordert). Mitarbeiter können einzelne Qualifikationen haben und Tätigkeitsbeschreibungen zugewiesen bekommen.",
  },
  {
    question: "Wie funktioniert der Qualifikations-Fit in Prozent?",
    answer: "Der Fit-Prozentsatz vergleicht die tatsächlichen Qualifikationen eines Mitarbeiters (IST) mit den erforderlichen Qualifikationen in der zugewiesenen Tätigkeitsbeschreibung (SOLL). Eine Qualifikation gilt als 'erfüllt', wenn die Stufe des Mitarbeiters die Mindestanforderung erreicht oder überschreitet. Der Prozentsatz zeigt, wie viele Anforderungen erfüllt sind.",
  },
  {
    question: "Was bedeuten die Unterweisungs-Statusfarben?",
    answer: "Grün (Gültig): Unterweisung ist aktuell und läuft nicht bald ab. Gelb (Bald ablaufend): Unterweisung läuft innerhalb von 30 Tagen ab. Rot (Abgelaufen): Unterweisung ist bereits abgelaufen. Blau (Ausstehend): Unterweisung wurde zugewiesen, aber noch nicht abgeschlossen.",
  },
  {
    question: "Wie weise ich Unterweisungen mehreren Mitarbeitern zu?",
    answer: "Gehen Sie zur Schnellzuweisungs-Seite und wählen Sie den Tab 'Unterweisungen'. Wählen Sie eine Unterweisung aus der Liste, markieren Sie die gewünschten Mitarbeiter und klicken Sie auf 'Unterweisung zuweisen'. Alle ausgewählten Mitarbeiter erhalten den Unterweisungseintrag.",
  },
  {
    question: "Was ist der Unterschied zwischen BESTÄTIGT und SELBSTEINSCHÄTZUNG?",
    answer: "SELBSTEINSCHÄTZUNG-Qualifikationen wurden vom Mitarbeiter selbst angegeben. BESTÄTIGT-Qualifikationen wurden von einem Vorgesetzten oder der Personalabteilung verifiziert. Nur bestätigte Qualifikationen werden typischerweise für offizielle Qualifikationsprüfungen und Compliance-Anforderungen gezählt.",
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

export default function Help() {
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
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqItems.map((item, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-sm text-left">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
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

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ressourcen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <BookOpen className="h-4 w-4 mr-2" />
                Benutzerhandbuch
                <ExternalLink className="h-3 w-3 ml-auto" />
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <BookOpen className="h-4 w-4 mr-2" />
                Video-Tutorials
                <ExternalLink className="h-3 w-3 ml-auto" />
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <BookOpen className="h-4 w-4 mr-2" />
                API-Dokumentation
                <ExternalLink className="h-3 w-3 ml-auto" />
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Systemstatus</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                <span className="text-sm">Alle Systeme funktionsfähig</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Zuletzt geprüft: Gerade eben
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
