"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

export type PanemTab =
  | "home" | "dashboard" | "rules" | "district-guide" | "arena-guide" | "sponsors-guide"
  | "foundation" | "districts" | "tributes" | "simulation" | "mentor" | "multiplayer" | "creative"
  | "creative-records" | "creative-arena" | "creative-simulation" | "memorial" | "settings";

interface UsePanemNavigationOptions {
  simulationNavigationLockedRef: { current: boolean };
  stopArenaCountdown: () => void;
  setArenaPreflightOpen: Dispatch<SetStateAction<boolean>>;
}

export default function usePanemNavigation({
  simulationNavigationLockedRef,
  stopArenaCountdown,
  setArenaPreflightOpen
}: UsePanemNavigationOptions) {
  const [activeTab, setActiveTab] = useState<PanemTab>("home");
  const navigationHistoryRef = useRef<PanemTab[]>([]);
  const navigationPathRef = useRef<PanemTab[]>(["home"]);
  const navigationIndexRef = useRef(0);
  const activeTabRef = useRef<PanemTab>("home");

  function navigateTo(nextTab: PanemTab) {
    const currentTab = activeTabRef.current;
    if (simulationNavigationLockedRef.current && currentTab === "simulation" && nextTab !== "simulation") return;
    if (simulationNavigationLockedRef.current && currentTab === "creative-arena" && nextTab !== "creative-simulation") return;
    if (simulationNavigationLockedRef.current && currentTab === "creative-simulation" && nextTab !== "creative-simulation") return;
    if (currentTab === nextTab) return;
    if (currentTab === "simulation" && nextTab !== "simulation") {
      stopArenaCountdown();
      setArenaPreflightOpen(false);
    }
    if (currentTab === "creative-arena" && nextTab !== "creative-arena" && !simulationNavigationLockedRef.current) stopArenaCountdown();
    navigationHistoryRef.current.push(currentTab);
    const nextIndex = navigationIndexRef.current + 1;
    navigationPathRef.current = navigationPathRef.current.slice(0, nextIndex);
    navigationPathRef.current[nextIndex] = nextTab;
    navigationIndexRef.current = nextIndex;
    activeTabRef.current = nextTab;
    setActiveTab(nextTab);
    if (typeof window !== "undefined") {
      window.history.pushState({ ...(window.history.state ?? {}), panemTab: nextTab, panemIndex: nextIndex }, "");
    }
  }

  function navigateBack() {
    if (simulationNavigationLockedRef.current) return;
    // Même si un écran a été ouvert sans historique exploitable, le bouton
    // de retour doit toujours permettre de retrouver le centre de commandement.
    if (navigationHistoryRef.current.length === 0 && activeTabRef.current === "home") return;
    if (typeof window !== "undefined" && navigationIndexRef.current > 0 && window.history.state?.panemIndex === navigationIndexRef.current) {
      window.history.back();
      return;
    }
    const previousTab = navigationHistoryRef.current.pop() ?? "home";
    if (activeTabRef.current === "simulation" && previousTab !== "simulation") {
      stopArenaCountdown();
      setArenaPreflightOpen(false);
    }
    if (activeTabRef.current === "creative-arena" && previousTab !== "creative-arena" && !simulationNavigationLockedRef.current) stopArenaCountdown();
    navigationIndexRef.current = Math.max(0, navigationIndexRef.current - 1);
    activeTabRef.current = previousTab;
    setActiveTab(previousTab);
    navigationPathRef.current[navigationIndexRef.current] = previousTab;
    if (typeof window !== "undefined") {
      window.history.replaceState({ ...(window.history.state ?? {}), panemTab: previousTab, panemIndex: navigationIndexRef.current }, "");
    }
  }

  function resetNavigationToHome() {
    activeTabRef.current = "home";
    setActiveTab("home");
    navigationHistoryRef.current = [];
    navigationPathRef.current = ["home"];
    navigationIndexRef.current = 0;
    simulationNavigationLockedRef.current = false;
    if (typeof window !== "undefined") {
      window.history.replaceState({ ...(window.history.state ?? {}), panemTab: "home", panemIndex: 0 }, "");
    }
  }

  useEffect(() => {
    window.history.replaceState({ ...(window.history.state ?? {}), panemTab: activeTabRef.current, panemIndex: 0 }, "");
    const handleBrowserBack = (event: PopStateEvent) => {
      const nextIndex = typeof event.state?.panemIndex === "number" && Number.isInteger(event.state.panemIndex)
        ? Math.max(0, event.state.panemIndex)
        : 0;
      const validTabs: PanemTab[] = ["home", "dashboard", "rules", "district-guide", "arena-guide", "sponsors-guide", "foundation", "districts", "tributes", "simulation", "mentor", "multiplayer", "creative", "creative-records", "creative-arena", "creative-simulation", "memorial", "settings"];
      const nextTab = validTabs.includes(event.state?.panemTab) ? event.state.panemTab as PanemTab : "home";
      if (simulationNavigationLockedRef.current && (
        (activeTabRef.current === "simulation" && nextTab !== "simulation") ||
        (activeTabRef.current === "creative-arena" && nextTab !== "creative-simulation") ||
        (activeTabRef.current === "creative-simulation" && nextTab !== "creative-simulation")
      )) {
        window.history.pushState({ ...(window.history.state ?? {}), panemTab: activeTabRef.current, panemIndex: navigationIndexRef.current }, "");
        return;
      }
      if (nextIndex < navigationIndexRef.current) {
        while (navigationHistoryRef.current.length > nextIndex) navigationHistoryRef.current.pop();
      } else if (nextIndex > navigationIndexRef.current) {
        for (let index = navigationIndexRef.current; index < nextIndex; index += 1) {
          const previousTab = navigationPathRef.current[index];
          if (previousTab) navigationHistoryRef.current.push(previousTab);
        }
      }
      navigationIndexRef.current = nextIndex;
      navigationPathRef.current[nextIndex] = nextTab;
      if (activeTabRef.current === "simulation" && nextTab !== "simulation") {
        stopArenaCountdown();
        setArenaPreflightOpen(false);
      }
      activeTabRef.current = nextTab;
      setActiveTab(nextTab);
    };
    window.addEventListener("popstate", handleBrowserBack);
    return () => window.removeEventListener("popstate", handleBrowserBack);
  }, []);

  return { activeTab, navigateTo, navigateBack, resetNavigationToHome };
}
