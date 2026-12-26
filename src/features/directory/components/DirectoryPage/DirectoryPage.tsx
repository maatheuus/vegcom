"use client";

import clsx from "clsx";
import { MotionConfig } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useGeolocation } from "../../hooks/useGeolocation";
import { useUrlParams } from "../../hooks/useUrlParams";
import type { DirectoryEvent, Tab } from "../../types";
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
  const [showEventsRequest, setShowEventsRequest] = useState(0);
  const [addPlaceRequest, setAddPlaceRequest] = useState(0);
  const [addEventRequest, setAddEventRequest] = useState(0);
  const [focusEventRequest, setFocusEventRequest] = useState<{
    event: DirectoryEvent;
    request: number;
  } | null>(null);
  // Fica aqui para a localização sobreviver à troca de abas.
  const geolocation = useGeolocation();
  const isMapView = activeTab === "map";
  // Once opened, the map stays mounted (hidden on the events tab) so its zoom,
  // position and filters are still there when the person comes back.
  // flow-root keeps the map card's margin inside the wrapper.
  const [hasOpenedMap, setHasOpenedMap] = useState(isMapView);
  if (isMapView && !hasOpenedMap) setHasOpenedMap(true);

  useLayoutEffect(() => {
    const hasEventFilters = ["search", "when", "event"].some((key) =>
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

  const handleTabChange = (
    tab: Tab,
    otherParams: Record<string, string | null> = {},
  ) => {
    hasResolvedInitialTab.current = true;
    setActiveTab(tab);
    setParams({ tab: tab === "map" ? "map" : null, ...otherParams });
  };

  // Atalhos "Local" e "Evento" do botão de criar do menu.
  const addParam = searchParams.get("add");
  useEffect(() => {
    if (addParam !== "place" && addParam !== "event") return;
    if (addParam === "place") setAddPlaceRequest((count) => count + 1);
    else setAddEventRequest((count) => count + 1);
    handleTabChange("map", { add: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addParam]);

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
              onOpenAgenda={() => handleTabChange("events")}
              showEventsRequest={showEventsRequest}
              focusEventRequest={focusEventRequest}
              addPlaceRequest={addPlaceRequest}
              addEventRequest={addEventRequest}
            />
          </div>
        )}
        {!isMapView && (
          <EventsList
            geolocation={geolocation}
            onViewOnMap={() => {
              setShowEventsRequest((current) => current + 1);
              // In the same URL update: a separate one would be overwritten.
              handleTabChange("map", { show: "events", event: null });
            }}
            onViewEventOnMap={(event) => {
              setFocusEventRequest((current) => ({
                event,
                request: (current?.request ?? 0) + 1,
              }));
              handleTabChange("map", { show: "events", event: null });
            }}
            onAddPlace={() => {
              setAddPlaceRequest((current) => current + 1);
              handleTabChange("map");
            }}
          />
        )}
      </DirectoryLayout>
    </MotionConfig>
  );
}
