"use client";

import clsx from "clsx";
import { MotionConfig } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { useGeolocation } from "../../hooks/useGeolocation";
import { useUrlParams } from "../../hooks/useUrlParams";
import type { Tab } from "../../types";
import { DirectoryLayout } from "../DirectoryLayout/DirectoryLayout";
import { EventsList } from "../EventsList/EventsList";
import { MapTab } from "./MapTab";

export function DirectoryPage() {
  const { searchParams, setParams } = useUrlParams();
  const [activeTab, setActiveTab] = useState<Tab>(
    searchParams.get("tab") === "map" ? "map" : "events",
  );
  const hasResolvedInitialTab = useRef(false);
  const [isMapExpanded, setIsMapExpanded] = useState(false);
  const [isEventModalRequested, setIsEventModalRequested] = useState(false);
  // Fica aqui para a localização sobreviver à troca de abas.
  const geolocation = useGeolocation();
  const isMapView = activeTab === "map";
  // Once opened, the map stays mounted (hidden on the events tab) so its zoom,
  // position and filters are still there when the person comes back.
  // flow-root keeps the map card's margin inside the wrapper.
  const [hasOpenedMap, setHasOpenedMap] = useState(isMapView);
  if (isMapView && !hasOpenedMap) setHasOpenedMap(true);

  useLayoutEffect(() => {
    const hasEventFilters = ["month", "city", "up", "past"].some((key) =>
      searchParams.has(key),
    );

    if (
      hasResolvedInitialTab.current ||
      searchParams.has("tab") ||
      hasEventFilters
    ) {
      return;
    }

    hasResolvedInitialTab.current = true;

    if (window.matchMedia("(max-width: 767px)").matches) {
      setActiveTab("map");
    }
  }, [searchParams]);

  const handleTabChange = (tab: Tab) => {
    hasResolvedInitialTab.current = true;
    setActiveTab(tab);
    setParams({ tab: tab === "map" ? "map" : null });
  };

  const handleViewEvents = () => {
    handleTabChange("events");
    setIsEventModalRequested(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <DirectoryLayout
        activeTab={activeTab}
        onTabChange={handleTabChange}
        isMapView={isMapView && isMapExpanded}
      >
        {hasOpenedMap && (
          <div className={clsx("h-full", isMapView ? "flow-root" : "hidden")}>
            <MapTab
              geolocation={geolocation}
              isExpanded={isMapExpanded}
              onToggleExpanded={() => setIsMapExpanded((current) => !current)}
              onViewEvents={handleViewEvents}
              onOpenAgenda={() => handleTabChange("events")}
            />
          </div>
        )}
        {!isMapView && (
          <EventsList
            openAddModal={isEventModalRequested}
            onAddModalRequestHandled={() => setIsEventModalRequested(false)}
          />
        )}
      </DirectoryLayout>
    </MotionConfig>
  );
}
