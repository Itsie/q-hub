import { useEffect, useCallback } from "react";
import { startTour, startTourIfFirstVisit, hasSeenTour, resetTour, type TourKey } from "@/lib/tours";

interface UseTourOptions {
  autoStart?: boolean;
  delay?: number;
}

export function useTour(tourKey: TourKey, options: UseTourOptions = {}) {
  const { autoStart = true, delay = 800 } = options;

  useEffect(() => {
    if (autoStart) {
      startTourIfFirstVisit(tourKey, delay);
    }
  }, [tourKey, autoStart, delay]);

  const start = useCallback(() => {
    startTour(tourKey);
  }, [tourKey]);

  const reset = useCallback(() => {
    resetTour(tourKey);
  }, [tourKey]);

  const hasSeen = hasSeenTour(tourKey);

  return {
    start,
    reset,
    hasSeen,
  };
}
