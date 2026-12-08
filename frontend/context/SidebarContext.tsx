"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "jim-pharmacy-sidebar-open";
const DESKTOP_QUERY = "(min-width: 1024px)";

type SidebarContextValue = {
  /** Whether the branch sidebar is open. Defaults to true. */
  open: boolean;
  /** False until the saved preference / screen size has been checked. */
  ready: boolean;
  toggle: () => void;
  setOpen: (open: boolean) => void;
  /** Closes the sidebar after navigating on small screens (drawer mode). */
  closeOnMobile: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

function isDesktop(): boolean {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [open, setOpenState] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isDesktop()) {
      // Desktop: open by default, remember the user's last choice.
      try {
        if (localStorage.getItem(STORAGE_KEY) === "false") setOpenState(false);
      } catch {
        /* ignore blocked storage */
      }
    } else {
      // Phones: the sidebar is a drawer, so start closed to show products first.
      setOpenState(false);
    }
    setReady(true);
  }, []);

  const setOpen = useCallback((next: boolean) => {
    setOpenState(next);
    if (isDesktop()) {
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        /* ignore blocked storage */
      }
    }
  }, []);

  const toggle = useCallback(() => setOpen(!open), [open, setOpen]);

  const closeOnMobile = useCallback(() => {
    if (!isDesktop()) setOpenState(false);
  }, []);

  const value = useMemo(
    () => ({ open, ready, toggle, setOpen, closeOnMobile }),
    [open, ready, toggle, setOpen, closeOnMobile],
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

export function useSidebar(): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used inside SidebarProvider");
  }
  return ctx;
}
