"use client";

import { toast } from "@/shared/hooks/use-toast";
import clsx from "clsx";
import { LocateFixed } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useEvents, usePlaces } from "../../api/queries/getDirectoryApiClient";
import { NEARBY_EVENTS_RADIUS_KM } from "../../constants";
import { checkLocationInBrazil } from "../../hooks/geocode";
import { haversineDistance } from "../../hooks/haversineDistance";
import type { useGeolocation } from "../../hooks/useGeolocation";
import { useIsMobile } from "../../hooks/useIsMobile";
import { replaceUrlParams } from "../../hooks/useUrlParams";
import { useMapContentFilters } from "../../hooks/useMapContentFilters";
import type { DirectoryEvent, Place } from "../../types";
import { AddEventModal } from "../AddEventModal/AddEventModal";
import { AddPlaceModal } from "../AddPlaceModal/AddPlaceModal";
import { LocationPrompt } from "../LocationPrompt";
import type { MapBounds, MapFocusPoint } from "../MapContent";
import { MapFilters } from "../MapFilters";
import { MapGuideCard } from "../MapGuideCard";
import { MapView } from "../MapView";
import { PlaceDetailPanel } from "../PlaceDetailPanel/PlaceDetailPanel";
import { ReportModal } from "../ReportModal";
import { AddToMapFab } from "./AddToMapFab";
import { DistantEventsNotice } from "./DistantEventsNotice";
import { MapExpandToggle } from "./MapExpandToggle";
import { MapFiltersSheet } from "./MapFiltersSheet";
import {
  HALF_RATIO,
  MapResultsSheet,
  type SheetSelection,
  type SheetSnap,
} from "./MapResultsSheet";
import { MapSearchBar } from "./MapSearchBar";
import { PickLocationBanner } from "./PickLocationBanner";

type MappedEvent = DirectoryEvent & { lat: number; lng: number };

const hasCoordinates = (event: DirectoryEvent): event is MappedEvent =>
  event.lat !== undefined && event.lng !== undefined;

interface MapTabProps {
  geolocation: ReturnType<typeof useGeolocation>;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onOpenAgenda: () => void;
  /** Goes up each time the agenda's "Ver no mapa" is used. */
  showEventsRequest: number;
  /** One event's "Ver no mapa" in the agenda: zoom to it. */
  focusEventRequest: { event: DirectoryEvent; request: number } | null;
  /** Goes up when the agenda's add-event form switches to adding a place. */
  addPlaceRequest: number;
  addEventRequest: number;
}

export function MapTab({
  geolocation,
  isExpanded,
  onToggleExpanded,
  onOpenAgenda,
  showEventsRequest,
  focusEventRequest,
  addPlaceRequest,
  addEventRequest,
}: MapTabProps) {
  const searchParams = useSearchParams();
  const { position: userPosition, state: geoState } = geolocation;
  const isMobile = useIsMobile();
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  // Phones only: an event opens in the results sheet instead of a popup.
  const [selectedEvent, setSelectedEvent] = useState<{
    event: DirectoryEvent;
    isPast: boolean;
  } | null>(null);
  const [reportingPlace, setReportingPlace] = useState<Place | null>(null);
  const [isPickingLocation, setIsPickingLocation] = useState(false);
  const [isCheckingPickedLocation, setIsCheckingPickedLocation] =
    useState(false);
  const [pendingCoords, setPendingCoords] = useState<[number, number] | null>(
    null,
  );
  const locationCheckRequestId = useRef(0);
  const [isAddPlaceOpen, setIsAddPlaceOpen] = useState(false);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [isRepositioning, setIsRepositioning] = useState(false);
  const [isMapGuideOpen, setIsMapGuideOpen] = useState(false);
  const [focusEventsRequest, setFocusEventsRequest] = useState(0);
  // Disparo separado do clique: só a busca de endereço centraliza/dá zoom no pin.
  const [focusCoordsRequest, setFocusCoordsRequest] = useState(0);
  const [focusUserRequest, setFocusUserRequest] = useState(0);
  const [focusResultsRequest, setFocusResultsRequest] = useState(0);
  const [isFiltersSheetOpen, setIsFiltersSheetOpen] = useState(false);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);
  const [resultsSnap, setResultsSnap] = useState<SheetSnap>("peek");
  const [focusPoint, setFocusPoint] = useState<MapFocusPoint | null>(null);
  const [isDistantNoticeDismissed, setIsDistantNoticeDismissed] =
    useState(false);
  // A place link (?place=id) opens that place once the places have loaded.
  const [linkedPlaceId, setLinkedPlaceId] = useState(() =>
    searchParams.get("place"),
  );
  // Starts at 0, not at the prop: a request made before the map first
  // mounted still has to be handled.
  const [handledFocusEvent, setHandledFocusEvent] = useState(0);
  // Starts at 0 so a request made before the map mounted is still handled.
  const [handledAddPlace, setHandledAddPlace] = useState(0);
  const [handledAddEvent, setHandledAddEvent] = useState(0);
  const { data: places = [] } = usePlaces();
  const { data: upcomingEventsPage } = useEvents({
    page: 1,
    limit: 50,
    period: "upcoming",
  });
  const upcomingEvents = upcomingEventsPage?.data ?? [];
  const {
    filterProps,
    visibleEvents,
    visiblePlaces,
    showAllEvents,
    showContent,
    clearFilters,
    activeFilterCount,
    query,
    setQuery,
  } = useMapContentFilters(
    places,
    upcomingEvents,
    userPosition,
    geolocation.request,
  );
  const resultCount = visiblePlaces.length + visibleEvents.length;
  const [handledEventsRequest, setHandledEventsRequest] =
    useState(showEventsRequest);
  if (showEventsRequest !== handledEventsRequest) {
    setHandledEventsRequest(showEventsRequest);
    showContent("events");
  }

  const clearAll = () => {
    setQuery("");
    clearFilters();
    showContent("all");
  };

  // Sem nada no mapa (carregando ou vazio) os filtros não têm o que filtrar.
  const hasMapContent = places.length > 0 || upcomingEvents.length > 0;

  const mappedEvents = upcomingEvents.filter(hasCoordinates);
  const hasOnlyDistantEvents =
    geoState === "success" &&
    userPosition !== null &&
    mappedEvents.length > 0 &&
    mappedEvents.every(
      (event) =>
        haversineDistance(
          userPosition[0],
          userPosition[1],
          event.lat,
          event.lng,
        ) > NEARBY_EVENTS_RADIUS_KM,
    );
  // While the location prompt is up it already offers this.
  const canLocate = ["success", "skipped", "denied", "error"].includes(
    geoState,
  );
  const handleLocate = () => {
    if (geoState === "success") {
      setFocusUserRequest((current) => current + 1);
      return;
    }
    geolocation.request();
  };
  // Same states in which LocationPrompt shows; on phones its banner takes the
  // row of the add and locate buttons, so those move up.
  const isLocationPromptVisible = [
    "idle",
    "loading",
    "denied",
    "error",
  ].includes(geoState);
  const isGuideVisible =
    isMapGuideOpen && geoState !== "idle" && geoState !== "loading";

  // Callbacks estáveis: o MapView os usa em handlers de eventos do Leaflet.
  const clearSelection = useCallback(() => {
    setSelectedPlace(null);
    setSelectedEvent(null);
  }, []);

  // Pin taps keep the zoom; list taps zoom in to street level.
  const focusOn = useCallback((coords: [number, number], minZoom: number) => {
    setFocusPoint((current) => ({
      coords,
      minZoom,
      request: (current?.request ?? 0) + 1,
    }));
  }, []);

  const handlePlaceSelect = useCallback(
    (place: Place, minZoom = 0) => {
      setSelectedPlace(place);
      setSelectedEvent(null);
      if (!isMobile) return;
      // On phones the place opens in the results sheet, so the pin moves
      // into the map area that stays visible above it.
      setResultsSnap("half");
      focusOn([place.lat, place.lng], minZoom);
    },
    [focusOn, isMobile],
  );

  const handleEventSelect = useCallback(
    (event: DirectoryEvent, isPast = false, minZoom = 0) => {
      setSelectedEvent({ event, isPast });
      setSelectedPlace(null);
      setResultsSnap("half");
      if (event.lat !== undefined && event.lng !== undefined) {
        focusOn([event.lat, event.lng], minZoom);
      }
    },
    [focusOn],
  );

  if (focusEventRequest && focusEventRequest.request !== handledFocusEvent) {
    setHandledFocusEvent(focusEventRequest.request);
    showContent("events");
    const { event } = focusEventRequest;
    // Read now: useIsMobile is still true on the map's first render.
    if (window.matchMedia("(max-width: 767px)").matches) {
      handleEventSelect(event, false, 15);
    } else if (hasCoordinates(event)) {
      focusOn([event.lat, event.lng], 15);
    }
  }

  if (linkedPlaceId && places.length > 0) {
    setLinkedPlaceId(null);
    const place = places.find((item) => String(item.id) === linkedPlaceId);
    if (place) {
      handlePlaceSelect(place, 15);
      focusOn([place.lat, place.lng], 15);
    }
  }

  useEffect(() => {
    if (linkedPlaceId) return;
    replaceUrlParams({
      place: selectedPlace ? String(selectedPlace.id) : null,
    });
  }, [linkedPlaceId, selectedPlace]);

  const sheetSelection: SheetSelection | null = selectedPlace
    ? { kind: "place", place: selectedPlace }
    : selectedEvent
      ? { kind: "event", ...selectedEvent }
      : null;

  const handleLocationPick = useCallback(async (lat: number, lng: number) => {
    const requestId = ++locationCheckRequestId.current;
    setIsCheckingPickedLocation(true);

    const locationCheck = await checkLocationInBrazil(lat, lng);
    if (locationCheckRequestId.current !== requestId) return;

    setIsCheckingPickedLocation(false);

    if (locationCheck !== "inside") {
      toast({
        variant: "destructive",
        title:
          locationCheck === "outside"
            ? "Escolha uma posição no Brasil"
            : "Não foi possível confirmar a localização",
        description:
          locationCheck === "outside"
            ? "Por enquanto, locais e eventos só podem ser adicionados no Brasil."
            : "Tente selecionar outra posição em instantes.",
      });
      return;
    }

    setPendingCoords([lat, lng]);
    setIsPickingLocation(false);
    setIsRepositioning(false);
    setIsAddPlaceOpen(true);
  }, []);

  // Abre o formulário direto: o usuário busca o endereço ou marca no mapa por lá.
  const startAddingPlace = () => {
    locationCheckRequestId.current += 1;
    setSelectedPlace(null);
    setIsMapGuideOpen(false);
    setPendingCoords(null);
    setIsCheckingPickedLocation(false);
    setIsRepositioning(false);
    setIsPickingLocation(false);
    setIsAddPlaceOpen(true);
  };

  if (addPlaceRequest !== handledAddPlace) {
    setHandledAddPlace(addPlaceRequest);
    startAddingPlace();
  }

  if (addEventRequest !== handledAddEvent) {
    setHandledAddEvent(addEventRequest);
    setIsMapGuideOpen(false);
    setIsAddEventOpen(true);
  }

  // Volta ao mapa mantendo o que já foi preenchido no formulário.
  const startRepositioning = () => {
    locationCheckRequestId.current += 1;
    setIsCheckingPickedLocation(false);
    setIsAddPlaceOpen(false);
    setIsRepositioning(true);
    setIsPickingLocation(true);
  };

  const cancelPicking = () => {
    locationCheckRequestId.current += 1;
    setIsPickingLocation(false);
    setIsCheckingPickedLocation(false);

    if (isRepositioning) {
      setIsRepositioning(false);
      setIsAddPlaceOpen(true);
      return;
    }

    setPendingCoords(null);
  };

  // Endereço buscado no modal: reposiciona o pin e centraliza o mapa nele.
  const handleModalCoordsChange = (coords: [number, number]) => {
    setPendingCoords(coords);
    setFocusCoordsRequest((current) => current + 1);
  };

  const closeAddPlace = () => {
    setIsAddPlaceOpen(false);
    setIsRepositioning(false);
    setPendingCoords(null);
  };

  const showDistantEvents = () => {
    showAllEvents();
    setFocusEventsRequest((current) => current + 1);
    setIsDistantNoticeDismissed(true);
  };

  const openReport = () => {
    if (!selectedPlace) return;

    setReportingPlace(selectedPlace);
    setSelectedPlace(null);
  };

  return (
    <div
      className={clsx(
        "relative w-full overflow-hidden bg-green-100",
        // Phones get the map edge to edge; the card is desktop only.
        isExpanded
          ? "h-full"
          : "h-full md:mx-auto md:my-5 md:h-[min(680px,calc(100%-2.5rem))] md:max-w-[calc(100%-3rem)] md:rounded-[2rem] md:border md:border-green-200 md:shadow-[0_16px_38px_rgba(27,78,48,0.18)]",
      )}
    >
      <MapExpandToggle isExpanded={isExpanded} onToggle={onToggleExpanded} />
      <MapView
        places={visiblePlaces}
        events={visibleEvents}
        selectedPlaceId={selectedPlace?.id ?? null}
        onPlaceSelect={handlePlaceSelect}
        onMapClick={() => {
          clearSelection();
          // A tap on the map tucks the phone results sheet away.
          setResultsSnap("peek");
        }}
        userPosition={userPosition}
        geoState={geoState}
        pickMode={isPickingLocation}
        pendingCoords={pendingCoords}
        onLocationPick={handleLocationPick}
        focusEventsRequest={focusEventsRequest}
        focusPendingRequest={focusCoordsRequest}
        focusUserRequest={focusUserRequest}
        focusResultsRequest={focusResultsRequest}
        // Only the phone search frames results, and it opens the sheet to half.
        bottomInset={HALF_RATIO}
        focusPoint={focusPoint}
        onEventSelect={isMobile ? handleEventSelect : undefined}
        onBoundsChange={setMapBounds}
      />
      {canLocate && (
        // Desktop: right above the zoom buttons. Phones: above the results
        // sheet, with no zoom buttons (pinch instead, see directory.module.css).
        <button
          type="button"
          onClick={handleLocate}
          aria-label={
            geoState === "success"
              ? "Centralizar na minha localização"
              : "Usar minha localização"
          }
          className={clsx(
            "absolute right-3 bottom-20 z-[1001] flex size-11 items-center justify-center rounded-full border border-green-200 bg-white text-green-500 shadow-[0_8px_24px_rgba(27,78,48,0.14)] transition-[background-color,scale] duration-150 hover:bg-green-100 active:scale-[0.96] md:right-2.5 md:bottom-[5.25rem]",
            isLocationPromptVisible && "max-md:bottom-36",
          )}
        >
          <LocateFixed className="size-5" aria-hidden />
        </button>
      )}
      <LocationPrompt
        state={geoState}
        onAllow={geolocation.request}
        onSkip={geolocation.skip}
      />
      {hasMapContent && <MapFilters {...filterProps} />}
      {hasMapContent && !isPickingLocation && (
        <MapSearchBar
          query={query}
          onQueryChange={setQuery}
          onSubmit={() => {
            setFocusResultsRequest((current) => current + 1);
            setResultsSnap("half");
          }}
          content={filterProps.content}
          selectedCategory={filterProps.selectedCategory}
          categories={filterProps.categories}
          onShowContent={showContent}
          activeFilterCount={activeFilterCount}
          onOpenFilters={() => setIsFiltersSheetOpen(true)}
          resultCount={resultCount}
          onClearAll={clearAll}
        />
      )}
      {hasMapContent && !isPickingLocation && (
        <MapResultsSheet
          snap={resultsSnap}
          onSnapChange={setResultsSnap}
          bounds={mapBounds}
          places={visiblePlaces}
          events={visibleEvents}
          userPosition={userPosition}
          content={filterProps.content}
          query={query}
          selection={sheetSelection}
          onCloseDetail={clearSelection}
          onReport={(place) => {
            setReportingPlace(place);
            setSelectedPlace(null);
          }}
          onPlaceSelect={(place) => handlePlaceSelect(place, 14)}
          onEventSelect={(event, isPast) =>
            handleEventSelect(event, isPast, 14)
          }
          onOpenAgenda={onOpenAgenda}
          onShowAll={() => {
            // Framing assumes the sheet at half height (see bottomInset).
            setResultsSnap("half");
            setFocusResultsRequest((current) => current + 1);
          }}
        />
      )}
      <MapFiltersSheet
        isOpen={isFiltersSheetOpen}
        onOpenChange={setIsFiltersSheetOpen}
        selectedDiet={filterProps.selectedDiet}
        onDietChange={filterProps.onDietChange}
        selectedDistance={filterProps.selectedDistance}
        onDistanceChange={filterProps.onDistanceChange}
        months={filterProps.months}
        selectedMonth={filterProps.selectedMonth}
        onMonthChange={filterProps.onMonthChange}
        activeFilterCount={activeFilterCount}
        onClear={clearFilters}
        resultCount={resultCount}
      />
      {isGuideVisible && (
        <MapGuideCard
          onAddPlace={startAddingPlace}
          onAddEvent={() => {
            setIsMapGuideOpen(false);
            setIsAddEventOpen(true);
          }}
          onClose={() => setIsMapGuideOpen(false)}
        />
      )}
      {hasOnlyDistantEvents && !isDistantNoticeDismissed && (
        <DistantEventsNotice
          count={mappedEvents.length}
          onShow={showDistantEvents}
        />
      )}
      <AddToMapFab
        isVisible={!isPickingLocation && !isMapGuideOpen}
        isRaised={isLocationPromptVisible}
        onClick={() => setIsMapGuideOpen(true)}
      />
      <PickLocationBanner
        isVisible={isPickingLocation}
        isChecking={isCheckingPickedLocation}
        isRepositioning={isRepositioning}
        onCancel={cancelPicking}
      />

      {/* Phones show the place in the results sheet instead. */}
      <PlaceDetailPanel
        place={isMobile ? null : selectedPlace}
        onClose={clearSelection}
        onReport={openReport}
        userPosition={userPosition}
      />
      {reportingPlace && (
        <ReportModal
          isOpen
          placeId={reportingPlace.id}
          placeName={reportingPlace.name}
          userPosition={userPosition}
          onClose={() => setReportingPlace(null)}
        />
      )}
      <AddPlaceModal
        isOpen={isAddPlaceOpen}
        coords={pendingCoords}
        onCoordsChange={handleModalCoordsChange}
        onReposition={startRepositioning}
        onClose={closeAddPlace}
        onSwitchToEvent={() => setIsAddEventOpen(true)}
      />
      <AddEventModal
        isOpen={isAddEventOpen}
        onClose={() => setIsAddEventOpen(false)}
        onSwitchToPlace={startAddingPlace}
      />
    </div>
  );
}
