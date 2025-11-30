import { driver, type DriveStep } from "driver.js";

export type TourKey = "dashboard" | "skillMatrix" | "marketplace";

export const tourConfigs: Record<TourKey, DriveStep[]> = {
  dashboard: [
    {
      element: '[data-testid="button-sidebar-toggle"]',
      popover: {
        title: "Navigation",
        description: "Klicken Sie hier, um die Seitenleiste ein- oder auszublenden.",
        side: "right",
        align: "start",
      },
    },
    {
      element: '[data-testid="button-global-search"]',
      popover: {
        title: "Globale Suche",
        description: "Suchen Sie nach Mitarbeitern, Qualifikationen oder Unterweisungen - alles von einer Stelle aus.",
        side: "bottom",
        align: "center",
      },
    },
    {
      element: '[data-testid="button-notifications"]',
      popover: {
        title: "Benachrichtigungen",
        description: "Hier sehen Sie wichtige Mitteilungen zu ablaufenden Unterweisungen und Genehmigungsanfragen.",
        side: "bottom",
        align: "end",
      },
    },
    {
      element: '[data-testid="action-center"]',
      popover: {
        title: "Aktionszentrum",
        description: "Ihr persönliches Aktionszentrum zeigt dringende Aufgaben, ausstehende Genehmigungen und anstehende Termine.",
        side: "bottom",
        align: "center",
      },
    },
    {
      element: '[data-testid="tab-urgent"]',
      popover: {
        title: "Dringende Aktionen",
        description: "Abgelaufene oder bald ablaufende Unterweisungen, die sofort bearbeitet werden müssen.",
        side: "bottom",
        align: "start",
      },
    },
    {
      element: '[data-testid="tab-review"]',
      popover: {
        title: "Genehmigungen",
        description: "Qualifikationsanfragen von Mitarbeitern, die auf Ihre Bestätigung warten.",
        side: "bottom",
        align: "center",
      },
    },
    {
      element: '[data-testid="nav-team-übersicht"]',
      popover: {
        title: "Team-Übersicht",
        description: "Sehen Sie alle Ihre Teammitglieder mit ihren Qualifikationen und Unterweisungsstatus.",
        side: "right",
        align: "center",
      },
    },
  ],
  skillMatrix: [
    {
      element: '[data-testid="page-skill-matrix"]',
      popover: {
        title: "Willkommen zur Qualifikations-Matrix",
        description: "Hier sehen Sie eine Übersicht aller Mitarbeiter und ihrer Qualifikationen in einer kompakten Matrixdarstellung.",
        side: "bottom",
        align: "center",
      },
    },
    {
      element: '[data-testid="select-cost-center"]',
      popover: {
        title: "Kostenstellen-Filter",
        description: "Filtern Sie die Matrix nach bestimmten Kostenstellen, um nur relevante Mitarbeiter anzuzeigen.",
        side: "bottom",
        align: "start",
      },
    },
    {
      element: '[data-testid="select-category"]',
      popover: {
        title: "Kategorie-Filter",
        description: "Wählen Sie eine Qualifikationskategorie, um die Matrix auf bestimmte Fachbereiche einzugrenzen.",
        side: "bottom",
        align: "start",
      },
    },
    {
      element: '[data-testid="skill-matrix"]',
      popover: {
        title: "Matrix-Ansicht",
        description: "Jede Zelle zeigt das Qualifikationslevel eines Mitarbeiters. Klicken Sie auf eine Zelle, um Details zu sehen oder das Level zu bearbeiten.",
        side: "top",
        align: "center",
      },
    },
  ],
  marketplace: [
    {
      element: '[data-testid="page-marketplace"]',
      popover: {
        title: "Willkommen zum Talent-Marktplatz",
        description: "Hier können Sie Projekte erstellen und die KI findet automatisch die besten Mitarbeiter für Ihr Team.",
        side: "bottom",
        align: "center",
      },
    },
    {
      element: '[data-testid="marketplace-tabs"]',
      popover: {
        title: "Marktplatz-Bereiche",
        description: "Wechseln Sie zwischen offenen Projekten und der Erstellung neuer Projekte.",
        side: "bottom",
        align: "start",
      },
    },
    {
      element: '[data-testid="project-list"]',
      popover: {
        title: "Offene Projekte",
        description: "Hier sehen Sie alle offenen Projekte, die noch Mitarbeiter suchen.",
        side: "right",
        align: "start",
      },
    },
  ],
};

const TOUR_STORAGE_KEY = "qhub_seen_tours";

export function getSeenTours(): Set<TourKey> {
  try {
    const stored = localStorage.getItem(TOUR_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as TourKey[];
      return new Set(parsed);
    }
  } catch {
    // Ignore parse errors
  }
  return new Set();
}

export function markTourAsSeen(tourKey: TourKey): void {
  const seen = getSeenTours();
  seen.add(tourKey);
  localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(Array.from(seen)));
}

export function resetTour(tourKey: TourKey): void {
  const seen = getSeenTours();
  seen.delete(tourKey);
  localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(Array.from(seen)));
}

export function resetAllTours(): void {
  localStorage.removeItem(TOUR_STORAGE_KEY);
}

export function hasSeenTour(tourKey: TourKey): boolean {
  return getSeenTours().has(tourKey);
}

export function startTour(tourKey: TourKey, onComplete?: () => void): void {
  const steps = tourConfigs[tourKey];
  if (!steps || steps.length === 0) return;

  const driverObj = driver({
    showProgress: true,
    showButtons: ["next", "previous", "close"],
    nextBtnText: "Weiter",
    prevBtnText: "Zurück",
    doneBtnText: "Fertig",
    progressText: "{{current}} von {{total}}",
    popoverClass: "qhub-tour-popover",
    overlayColor: "rgba(0, 0, 0, 0.7)",
    animate: true,
    allowClose: true,
    steps: steps.filter((step) => {
      if (step.element) {
        const el = document.querySelector(step.element as string);
        return el !== null;
      }
      return true;
    }),
    onDestroyed: () => {
      markTourAsSeen(tourKey);
      onComplete?.();
    },
  });

  driverObj.drive();
}

export function startTourIfFirstVisit(tourKey: TourKey, delay = 500): void {
  if (hasSeenTour(tourKey)) return;

  setTimeout(() => {
    startTour(tourKey);
  }, delay);
}
