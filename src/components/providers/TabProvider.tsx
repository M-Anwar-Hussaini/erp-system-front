"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";

type TabState = Record<string, unknown>;

export type Tab = {
  key: string;
  label: string;
  lastPath: string;
  pinned: boolean;
  closable: boolean;
  state: TabState;
};

type TabContextValue = {
  tabs: Tab[];
  activeKey: string | null;
  addTab: (path?: string, initialState?: TabState) => void;
  removeTab: (key: string) => void;
  setActiveKey: (key: string) => void;
  togglePin: (key: string) => void;
  moveTab: (from: number, to: number) => void;
  setTabState: (
    key: string,
    updater: TabState | ((state: TabState) => TabState),
  ) => void;
  onEdit: (key: string, action: "add" | "remove") => void;
};

const TabContext = createContext<TabContextValue | null>(null);

const getLabelFromPath = (path: string) => {
  if (!path || path === "/") return "Home";
  return path
    .split("/")
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" / ");
};

const createTab = ({
  key,
  path,
  pinned = false,
  state = {},
}: {
  key: string;
  path: string;
  pinned?: boolean;
  state?: TabState;
}): Tab => ({
  key,
  label: getLabelFromPath(path),
  lastPath: path,
  pinned,
  closable: !pinned,
  state,
});

export function useTab(): TabContextValue {
  const context = useContext(TabContext);
  if (!context) {
    throw new Error("useTab must be used within a TabProvider");
  }
  return context;
}

export function TabProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [tabs, setTabs] = useState<Tab[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("tabs");
      return stored ? (JSON.parse(stored) as Tab[]) : [];
    } catch {
      return [];
    }
  });

  const [activeKey, setActiveKey] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem("activeTab");
    } catch {
      return null;
    }
  });

  const [pendingRoute, setPendingRoute] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("tabs", JSON.stringify(tabs));
    localStorage.setItem("activeTab", activeKey ?? "");
  }, [tabs, activeKey]);

  useEffect(() => {
    if (!activeKey || !pathname) return;
    setTabs((prev) =>
      prev.map((t) =>
        t.key === activeKey
          ? { ...t, lastPath: pathname, label: getLabelFromPath(pathname) }
          : t,
      ),
    );
  }, [pathname, activeKey]);

  useEffect(() => {
    if (!pendingRoute) return;
    router.push(pendingRoute);
    setPendingRoute(null);
  }, [pendingRoute, router]);

  const addTab = (path = "/", initialState: TabState = {}) => {
    const tabId = crypto.randomUUID();
    const key = `tab-${path}-${tabId}`;

    const existingTab = tabs.find((t) => t.key === key);
    if (existingTab) {
      setActive(existingTab.key);
      return;
    }

    let restoredState: TabState = {};
    try {
      const saved = localStorage.getItem(`tab-state:${key}`);
      if (saved) restoredState = JSON.parse(saved) as TabState;
    } catch {
      /* ignore */
    }

    const newTab = createTab({
      key,
      path,
      state: { ...restoredState, ...initialState },
    });

    setTabs((prev) => {
      const pinned = prev.filter((t) => t.pinned);
      const normal = prev.filter((t) => !t.pinned);
      return [...pinned, ...normal, newTab];
    });

    setActiveKey(newTab.key);
    setPendingRoute(path);
  };

  const setActive = (key: string) => {
    const tab = tabs.find((t) => t.key === key);
    if (!tab) return;
    setActiveKey(key);
    setPendingRoute(tab.lastPath);
  };

  const removeTab = (key: string) => {
    const tab = tabs.find((t) => t.key === key);
    if (!tab?.closable) return;

    try {
      localStorage.removeItem(`tab-state:${key}`);
    } catch {
      /* ignore */
    }

    setTabs((prev) => {
      const idx = prev.findIndex((t) => t.key === key);
      const filtered = prev.filter((t) => t.key !== key);

      if (key === activeKey && filtered.length) {
        const next = filtered[idx] ?? filtered[idx - 1];
        if (next) {
          setActiveKey(next.key);
          setPendingRoute(next.lastPath);
        }
      }

      return filtered;
    });
  };

  const togglePin = (key: string) => {
    setTabs((prev) => {
      const updated = prev.map((t) =>
        t.key === key ? { ...t, pinned: !t.pinned, closable: t.pinned } : t,
      );
      return [
        ...updated.filter((t) => t.pinned),
        ...updated.filter((t) => !t.pinned),
      ];
    });
  };

  const moveTab = (from: number, to: number) => {
    setTabs((prev) => {
      const list = [...prev];
      const item = list.splice(from, 1)[0];
      if (item) list.splice(to, 0, item);
      return list;
    });
  };

  const setTabState = (
    key: string,
    updater: TabState | ((state: TabState) => TabState),
  ) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.key !== key) return t;
        const newState =
          typeof updater === "function" ? updater(t.state) : updater;
        try {
          localStorage.setItem(`tab-state:${key}`, JSON.stringify(newState));
        } catch {
          /* ignore */
        }
        return { ...t, state: newState };
      }),
    );
  };

  const onEdit = (key: string, action: "add" | "remove") => {
    if (action === "add") addTab("/");
    if (action === "remove") removeTab(key);
  };

  const value: TabContextValue = {
    tabs,
    activeKey,
    addTab,
    removeTab,
    setActiveKey: setActive,
    togglePin,
    moveTab,
    setTabState,
    onEdit,
  };

  return <TabContext.Provider value={value}>{children}</TabContext.Provider>;
}
