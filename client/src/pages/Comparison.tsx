import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Check,
  X,
  Minus,
  Zap,
  Link2,
  Clock,
  Users,
  ShieldCheck,
  Brain,
  Building2,
  Globe,
  Wrench,
  Euro,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

type CellValue = "yes" | "no" | "partial" | string;

interface CompareRow {
  category: string;
  qhub: CellValue;
  sap: CellValue;
  highlight?: boolean;
}

const compareData: CompareRow[] = [
  {
    category: "Integration M.o.v.e. (VW Personalplanung)",
    qhub: "yes",
    sap: "no",
    highlight: true,
  },
  {
    category: "Kostenstellen-basierte Org.-Struktur (VGS)",
    qhub: "yes",
    sap: "partial",
    highlight: true,
  },
  {
    category: "Skill-Matrix mit Echtzeit-Ansicht",
    qhub: "yes",
    sap: "partial",
  },
  {
    category: "Individuelle Qualifikationsstufen (1–5, benennbar)",
    qhub: "yes",
    sap: "no",
    highlight: true,
  },
  {
    category: "Einschränkungsverwaltung (Arbeitssicherheit)",
    qhub: "yes",
    sap: "no",
    highlight: true,
  },
  {
    category: "Klumpenrisiko-Analyse",
    qhub: "yes",
    sap: "no",
  },
  {
    category: "KI-gestützte Kandidatenempfehlung",
    qhub: "yes",
    sap: "partial",
  },
  {
    category: "Kalender-Export (.ics) für Schulungen",
    qhub: "yes",
    sap: "partial",
  },
  {
    category: "Schulungsverwaltung mit Ablaufkontrolle",
    qhub: "yes",
    sap: "yes",
  },
  {
    category: "Genehmigungsworkflow (Qualifikationen)",
    qhub: "yes",
    sap: "yes",
  },
  {
    category: "Tätigkeitsprofile / Anforderungsprofile",
    qhub: "yes",
    sap: "yes",
  },
  {
    category: "Schnellzuweisung (Bulk-Assignment)",
    qhub: "yes",
    sap: "partial",
  },
  {
    category: "Dokumenten-Upload (Qualifikationsnachweise)",
    qhub: "yes",
    sap: "yes",
  },
  {
    category: "Geführte Onboarding-Tutorials (In-App)",
    qhub: "yes",
    sap: "no",
  },
  {
    category: "Deutsch als primäre Sprache",
    qhub: "yes",
    sap: "partial",
  },
  {
    category: "On-Premise / VW-Infrastruktur möglich",
    qhub: "yes",
    sap: "partial",
  },
  {
    category: "Einführungszeit",
    qhub: "Wochen",
    sap: "6–18 Monate",
    highlight: true,
  },
  {
    category: "Lizenzkosten",
    qhub: "Intern / niedrig",
    sap: "Sehr hoch (User-basiert)",
    highlight: true,
  },
  {
    category: "Anpassungsaufwand (Customizing)",
    qhub: "Gering",
    sap: "Sehr hoch",
  },
  {
    category: "Spezialisierung auf Produktionsbetriebe",
    qhub: "yes",
    sap: "no",
    highlight: true,
  },
];

const differentiators = [
  {
    icon: Link2,
    title: "Native M.o.v.e.-Anbindung",
    description:
      "Q-Hub wurde speziell für die Integration mit M.o.v.e. (VW Personalplanung) entwickelt. Schichtpläne, Mitarbeiterverfügbarkeiten und Einsatzplanung fließen direkt in die Qualifikationsverwaltung ein — ohne manuelle Datenpflege oder Middleware.",
    badge: "Einzigartiger Vorteil",
    badgeVariant: "default" as const,
    color: "text-primary",
  },
  {
    icon: Building2,
    title: "Passgenau für VGS-Struktur",
    description:
      "Die Kostenstellen-Hierarchie, Personalgruppen und Org.-Einheiten von Volkswagen Group Services sind ab Tag 1 abgebildet. SAP SuccessFactors erfordert hier umfangreiches Customizing über Monate.",
    badge: "VGS-spezifisch",
    badgeVariant: "secondary" as const,
    color: "text-green-500",
  },
  {
    icon: ShieldCheck,
    title: "Arbeitssicherheit & Einschränkungen",
    description:
      "Betriebliche Einschränkungen wie Höhenangst, Herzschrittmacher oder Führerscheinentzug werden direkt an Qualifikationen geknüpft. Gesperrte Skills erscheinen automatisch als inaktiv. SAP SF bietet diese Spezialfunktion nicht.",
    badge: "Arbeitsschutz",
    badgeVariant: "secondary" as const,
    color: "text-yellow-500",
  },
  {
    icon: Clock,
    title: "Einführung in Wochen, nicht Monaten",
    description:
      "Während SAP SuccessFactors-Projekte typischerweise 6–18 Monate dauern und siebenstellige Beratungsbudgets erfordern, ist Q-Hub in wenigen Wochen produktiv — maßgeschneidert auf VGS-Prozesse.",
    badge: "Zeit & Kosten",
    badgeVariant: "secondary" as const,
    color: "text-orange-500",
  },
  {
    icon: Brain,
    title: "KI-Assistent mit Kontext",
    description:
      "Der integrierte KI-Assistent kennt die VGS-Mitarbeiter, Kostenstellen und Qualifikationsdaten. Er empfiehlt Kandidaten für Projekte, erkennt Skill-Gaps und beantwortet Fragen auf Basis echter Betriebsdaten.",
    badge: "KI-gestützt",
    badgeVariant: "secondary" as const,
    color: "text-purple-500",
  },
  {
    icon: Wrench,
    title: "Spezialisiert auf Produktion & Logistik",
    description:
      "SAP SuccessFactors ist für globale Konzerne mit Büropersonal ausgelegt. Q-Hub wurde für Produktionsbetriebe mit gewerblichen Mitarbeitern, Schichtbetrieb, Maschinenqualifikationen und Meisterbereichen konzipiert.",
    badge: "Shop Floor",
    badgeVariant: "secondary" as const,
    color: "text-blue-500",
  },
];

function CellIcon({ value }: { value: CellValue }) {
  if (value === "yes") return <Check className="h-4 w-4 text-green-500 mx-auto" />;
  if (value === "no") return <X className="h-4 w-4 text-red-500 mx-auto" />;
  if (value === "partial") return <Minus className="h-4 w-4 text-yellow-500 mx-auto" />;
  return <span className="text-xs text-muted-foreground">{value}</span>;
}

export default function Comparison() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto" data-testid="page-comparison">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="secondary" className="text-[10px] tracking-widest uppercase">
            Analyse
          </Badge>
          <Badge className="text-[10px] tracking-widest uppercase bg-primary/10 text-primary border-primary/20">
            M.o.v.e. Anbindung
          </Badge>
        </div>
        <h1 className="text-2xl font-semibold mt-2">Q-Hub vs. SAP SuccessFactors</h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
          Warum Q-Hub — integriert in das M.o.v.e.-Ökosystem der Volkswagen Group Services —
          die überlegene Wahl für operative Qualifikationsverwaltung in Produktionsbetrieben ist.
        </p>
      </div>

      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-lg bg-primary/15 shrink-0">
              <Link2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">
                Q-Hub ist nativ an M.o.v.e. angebunden — SAP SuccessFactors ist es nicht.
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                M.o.v.e. (Employee Scheduling System, VW) verwaltet Schichten, Anwesenheiten und
                Einsatzplanung. Q-Hub ergänzt diese Ebene um die vollständige
                Qualifikationsperspektive: Wer darf was? Wer hat welche Zertifikate? Wer fällt
                als Risiko aus? Diese Kombination ist einzigartig und kann mit SAP SF nicht
                ohne monatelangen Integrationsaufwand erreicht werden.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <Clock className="h-4 w-4 text-orange-500 mb-3" />
            <p className="text-3xl font-bold tabular-nums">Wochen</p>
            <p className="text-sm text-muted-foreground mt-1">Einführungszeit Q-Hub</p>
            <p className="text-xs text-muted-foreground/70 mt-0.5">vs. 6–18 Monate bei SAP SF</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <Euro className="h-4 w-4 text-green-500 mb-3" />
            <p className="text-3xl font-bold tabular-nums">&gt;80%</p>
            <p className="text-sm text-muted-foreground mt-1">Kosteneinsparung</p>
            <p className="text-xs text-muted-foreground/70 mt-0.5">gegenüber SAP-Lizenz & Beratung</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <TrendingUp className="h-4 w-4 text-primary mb-3" />
            <p className="text-3xl font-bold tabular-nums">100%</p>
            <p className="text-sm text-muted-foreground mt-1">VGS-Prozesspassung</p>
            <p className="text-xs text-muted-foreground/70 mt-0.5">kein Customizing-Aufwand</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base font-semibold">Feature-Vergleich</CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            Stand: 2026 · Basierend auf öffentlich verfügbaren SAP SuccessFactors Informationen
          </p>
        </CardHeader>
        <CardContent className="p-0 mt-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase tracking-wide w-1/2">
                    Merkmal
                  </th>
                  <th className="text-center px-4 py-2.5 font-semibold text-xs uppercase tracking-wide w-1/4">
                    Q-Hub
                  </th>
                  <th className="text-center px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase tracking-wide w-1/4">
                    SAP SuccessFactors
                  </th>
                </tr>
              </thead>
              <tbody>
                {compareData.map((row, i) => (
                  <tr
                    key={i}
                    className={`border-b border-border last:border-0 ${
                      row.highlight ? "bg-primary/5" : i % 2 === 0 ? "" : "bg-muted/20"
                    }`}
                  >
                    <td className="px-4 py-2.5 text-sm">
                      <div className="flex items-center gap-2">
                        {row.highlight && (
                          <Zap className="h-3 w-3 text-primary shrink-0" />
                        )}
                        <span className={row.highlight ? "font-medium" : ""}>
                          {row.category}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <CellIcon value={row.qhub} />
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <CellIcon value={row.sap} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-6 px-4 py-3 border-t border-border bg-muted/20">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Check className="h-3.5 w-3.5 text-green-500" /> Vollständig
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Minus className="h-3.5 w-3.5 text-yellow-500" /> Eingeschränkt / Aufpreis
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <X className="h-3.5 w-3.5 text-red-500" /> Nicht verfügbar
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Zap className="h-3.5 w-3.5 text-primary" /> Schlüsseldifferenziator
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-base font-semibold mb-4">Warum Q-Hub gewinnt</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {differentiators.map((d, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <d.icon className={`h-4 w-4 mt-0.5 shrink-0 ${d.color}`} />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-sm">{d.title}</p>
                      <Badge variant={d.badgeVariant} className="text-[10px]">
                        {d.badge}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {d.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Card className="border-yellow-500/30 bg-yellow-500/5">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <AlertTriangle className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Einschränkung SAP SuccessFactors</p>
              <p className="text-sm text-muted-foreground mt-1">
                SAP SuccessFactors ist eine leistungsstarke HCM-Plattform für global operierende
                Konzerne — jedoch primär für strategisches HR, Recruiting und Performance Management
                in Büroumgebungen konzipiert. Für operative Qualifikationsverwaltung in
                Produktionsbetrieben mit gewerblichen Mitarbeitern, Schichtbetrieb und
                maschinengebundenen Zertifikaten ist das System überdimensioniert, teuer
                anzupassen und benötigt externe Integration zu M.o.v.e. — die Q-Hub von Haus aus
                mitbringt.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2 text-xs text-muted-foreground/60 pb-2">
        <Globe className="h-3 w-3" />
        <span>
          Vergleichsdaten basieren auf öffentlich verfügbaren Produktinformationen (SAP.com,
          Gartner, Forrester Wave 2024). Angaben ohne Gewähr.
        </span>
      </div>
    </div>
  );
}
