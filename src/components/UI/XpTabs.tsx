"use client";

import { useId, useMemo, useState } from "react";
import type { ReactNode } from "react";

export interface XpTabItem {
  id: string;
  label: string;
  disabled?: boolean;
  content?: ReactNode;
}

interface XpTabsProps {
  tabs: XpTabItem[];
  activeTab?: string;
  defaultTab?: string;
  onChange?: (tabId: string) => void;
  ariaLabel?: string;
}

export default function XpTabs({
  tabs,
  activeTab,
  defaultTab,
  onChange,
  ariaLabel = "Tabs",
}: XpTabsProps) {
  const fallbackTabId = useMemo(
    () => defaultTab ?? tabs.find((tab) => !tab.disabled)?.id ?? tabs[0]?.id,
    [defaultTab, tabs],
  );
  const [internalActiveTab, setInternalActiveTab] = useState(fallbackTabId);
  const activeTabId = activeTab ?? internalActiveTab ?? fallbackTabId;
  const active = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  const baseId = useId();

  if (!active) {
    return null;
  }

  const selectTab = (tabId: string) => {
    if (activeTab === undefined) {
      setInternalActiveTab(tabId);
    }

    onChange?.(tabId);
  };

  return (
    <section className="tabs">
      <menu role="tablist" aria-label={ariaLabel} data-xp-native="tabs-list">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-xp-native="tab-button"
            role="tab"
            aria-selected={active.id === tab.id}
            aria-controls={`${baseId}-tabpanel-${tab.id}`}
            id={`${baseId}-tab-${tab.id}`}
            disabled={tab.disabled}
            onClick={() => selectTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </menu>
      {tabs.map((tab) => {
        const isActive = tab.id === active.id;

        return (
          <article
            key={tab.id}
            role="tabpanel"
            id={`${baseId}-tabpanel-${tab.id}`}
            aria-labelledby={`${baseId}-tab-${tab.id}`}
            data-xp-native="tabs-panel"
            hidden={!isActive}
          >
            {isActive ? tab.content : null}
          </article>
        );
      })}
    </section>
  );
}
