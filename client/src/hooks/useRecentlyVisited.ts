import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "qhub_recently_visited_employees";
const MAX_ITEMS = 5;

export interface RecentlyVisitedEmployee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenterName?: string;
  visitedAt: number;
}

export function useRecentlyVisited() {
  const [recentlyVisited, setRecentlyVisited] = useState<RecentlyVisitedEmployee[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as RecentlyVisitedEmployee[];
        setRecentlyVisited(parsed);
      } catch (e) {
        console.error("Failed to parse recently visited:", e);
        setRecentlyVisited([]);
      }
    }
  }, []);

  const addVisit = useCallback((employee: Omit<RecentlyVisitedEmployee, "visitedAt">) => {
    setRecentlyVisited((prev) => {
      const filtered = prev.filter((item) => item.id !== employee.id);
      const newItem: RecentlyVisitedEmployee = {
        ...employee,
        visitedAt: Date.now(),
      };
      const updated = [newItem, ...filtered].slice(0, MAX_ITEMS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setRecentlyVisited([]);
  }, []);

  return {
    recentlyVisited,
    addVisit,
    clearHistory,
  };
}

export function getRecentlyVisited(): RecentlyVisitedEmployee[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored) as RecentlyVisitedEmployee[];
    } catch (e) {
      return [];
    }
  }
  return [];
}
