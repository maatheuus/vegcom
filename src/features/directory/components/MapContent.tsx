"use client";

import L from "leaflet";
import { useEffect, useRef } from "react";
import {
  AttributionControl,
  MapContainer,
  Marker,
  TileLayer,
  Tooltip,
  useMap,
  ZoomControl,
} from "react-leaflet";
import type { GeolocationState } from "../hooks/useGeolocation";
import type { DirectoryEvent, Place } from "../types";
import { EventMarkers } from "./EventMarkers";
import {
  createPendingMarkerIcon,
  createSelectedMarkerIcon,
} from "./markerIcons";
import { PlaceMarkersCluster } from "./PlaceMarkersCluster";

// Enquadra o Brasil inteiro (sem mostrar o continente todo)
const BRAZIL_BOUNDS = L.latLngBounds([-55.0, -85.0], [25.0, -10.0]);
const BRAZIL_MAX_BOUNDS = BRAZIL_BOUNDS.pad(0.8);

/**
 * Enquadra o Brasil preenchendo a tela (`inside`), em vez de caber inteiro nela:
 * em telas estreitas o "caber inteiro" sobrava muito continente em volta.
 */
function fitBrazil(map: L.Map, moveView = true): boolean {
  const size = map.getSize();
  if (size.x < 2 || size.y < 2) return false;

  const zoom = Math.max(0, map.getBoundsZoom(BRAZIL_BOUNDS, true) - 1);

  if (moveView)
    map.setView(BRAZIL_BOUNDS.getCenter(), zoom, { animate: false });
  map.setMinZoom(zoom);
  return true;
}

// Zoom aproximado de cidade quando o usuário compartilha a localização
const USER_ZOOM = 11;
// Casada com a regra em directory.module.css que desliga o clique nos marcadores.
const PICK_MODE_CLASS = "pick-mode";
const CARTO_BASEMAPS_API_KEY = process.env.NEXT_PUBLIC_CARTO_BASEMAPS_API_KEY;
const CARTO_VOYAGER_TILE_URL = `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png${
  CARTO_BASEMAPS_API_KEY
    ? `?key=${encodeURIComponent(CARTO_BASEMAPS_API_KEY)}`
    : ""
}`;

/** Visible map area, as plain numbers so callers don't need Leaflet. */
export interface MapBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface MapFocusPoint {
  coords: [number, number];
  request: number;
  /** Zooms in to at least this level; the current zoom is kept if closer. */
  minZoom: number;
}

interface MapContentProps {
  places: Place[];
  events: DirectoryEvent[];
  selectedPlaceId: number | null;
  onPlaceSelect: (place: Place) => void;
  onMapClick: () => void;
  pickMode?: boolean;
  pendingCoords?: [number, number] | null;
  onLocationPick?: (lat: number, lng: number) => void;
  userPosition?: [number, number] | null;
  geoState?: GeolocationState;
  focusEventsRequest?: number;
  focusPendingRequest?: number;
  focusUserRequest?: number;
  focusResultsRequest?: number;
  /** Share of the map's height covered at the bottom when results are framed. */
  bottomInset?: number;
  focusPoint?: MapFocusPoint | null;
  /** Phones: a pin tap opens the event in the results sheet, not a popup. */
  onEventSelect?: (event: DirectoryEvent) => void;
  onBoundsChange?: (bounds: MapBounds) => void;
}

const STREET_ZOOM = 16;

export function MapContent({
  places,
  events,
  selectedPlaceId,
  onPlaceSelect,
  onMapClick,
  pickMode = false,
  pendingCoords = null,
  onLocationPick,
  userPosition = null,
  geoState = "idle",
  focusEventsRequest = 0,
  focusPendingRequest = 0,
  focusUserRequest = 0,
  focusResultsRequest = 0,
  bottomInset = 0,
  focusPoint = null,
  onEventSelect,
  onBoundsChange,
}: MapContentProps) {
  // Once a link or "Ver no mapa" has flown to a point, the automatic
  // first view (Brazil, the person's city) must not move the map away.
  const hasFocusedPoint = useRef(false);

  return (
    <MapContainer
      bounds={BRAZIL_BOUNDS}
      maxBounds={BRAZIL_MAX_BOUNDS}
      maxBoundsViscosity={1}
      zoomControl={false}
      attributionControl={false}
      className="h-full w-full"
      scrollWheelZoom
      wheelPxPerZoomLevel={120}
    >
      <ZoomControl position="bottomright" />
      <AttributionControl position="bottomleft" prefix={false} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url={CARTO_VOYAGER_TILE_URL}
        updateWhenZooming={false}
        keepBuffer={4}
      />
      <PlaceMarkersCluster places={places} onPlaceSelect={onPlaceSelect} />
      <SelectedPlaceMarker
        place={places.find((place) => place.id === selectedPlaceId) ?? null}
        onSelect={onPlaceSelect}
      />
      <EventMarkers events={events} onEventSelect={onEventSelect} />
      {userPosition && (
        <Marker
          position={userPosition}
          icon={createUserLocationIcon()}
          interactive={false}
        />
      )}
      {pendingCoords && (
        <Marker position={pendingCoords} icon={createPendingMarkerIcon()} />
      )}
      <MapClickHandler
        pickMode={pickMode}
        onClick={onMapClick}
        onLocationPick={onLocationPick}
      />
      <PickModeInteraction pickMode={pickMode} />
      <InitialViewController
        userPosition={userPosition}
        geoState={geoState}
        focusUserRequest={focusUserRequest}
        hasFocusedPoint={hasFocusedPoint}
      />
      <EventsViewController events={events} request={focusEventsRequest} />
      <ResultsViewController
        places={places}
        events={events}
        request={focusResultsRequest}
        bottomInset={bottomInset}
      />
      <FocusPointController
        point={focusPoint}
        bottomInset={bottomInset}
        hasFocusedPoint={hasFocusedPoint}
      />
      {onBoundsChange && <BoundsReporter onChange={onBoundsChange} />}
      <PendingCoordsController
        coords={pendingCoords}
        request={focusPendingRequest}
      />
    </MapContainer>
  );
}

/**
 * Marcador selecionado desenhado por cima do cluster (fora dele), com tooltip
 * fixo. Isolá-lo aqui evita remapear os marcadores do cluster a cada seleção.
 */
function SelectedPlaceMarker({
  place,
  onSelect,
}: {
  place: Place | null;
  onSelect: (place: Place) => void;
}) {
  if (!place) return null;

  return (
    <Marker
      position={[place.lat, place.lng]}
      icon={createSelectedMarkerIcon(place)}
      zIndexOffset={1000}
      eventHandlers={{ click: () => onSelect(place) }}
    >
      <Tooltip
        className="place-marker-tooltip"
        direction="top"
        offset={[0, -24]}
        opacity={1}
        permanent
      >
        {place.name}
      </Tooltip>
    </Marker>
  );
}

/**
 * Centraliza o mapa no pin quando o endereço vem da busca (não do clique):
 * o disparo é o contador `request`, para o clique no mapa não forçar zoom.
 */
function PendingCoordsController({
  coords,
  request,
}: {
  coords: [number, number] | null;
  request: number;
}) {
  const map = useMap();
  const coordsRef = useRef(coords);
  coordsRef.current = coords;

  useEffect(() => {
    if (request === 0 || !coordsRef.current) return;
    map.flyTo(coordsRef.current, STREET_ZOOM, { duration: 0.8 });
  }, [request, map]);

  return null;
}

function EventsViewController({
  events,
  request,
}: {
  events: DirectoryEvent[];
  request: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (request === 0) return;

    const positions = events.flatMap((event) =>
      event.lat === undefined || event.lng === undefined
        ? []
        : [[event.lat, event.lng] as [number, number]],
    );

    if (positions.length === 0) return;

    if (positions.length === 1) {
      map.flyTo(positions[0], 8, { duration: 0.8 });
      return;
    }

    map.fitBounds(L.latLngBounds(positions), {
      animate: true,
      duration: 0.8,
      maxZoom: 8,
      padding: [48, 48],
    });
  }, [events, map, request]);

  return null;
}

// Height of the phone search bar and chips over the top of the map.
const TOP_OVERLAY_HEIGHT = 120;

/**
 * Flies to one point (a pin or a list item) so it lands in the middle of the
 * map area left between the search bar and the results sheet.
 */
function FocusPointController({
  point,
  bottomInset,
  hasFocusedPoint,
}: {
  point: MapFocusPoint | null;
  bottomInset: number;
  hasFocusedPoint: React.RefObject<boolean>;
}) {
  const map = useMap();
  const handledRequest = useRef(0);

  useEffect(() => {
    if (!point || point.request === handledRequest.current) return;
    handledRequest.current = point.request;
    hasFocusedPoint.current = true;
    // The map may have just come back from the hidden agenda tab.
    map.invalidateSize({ animate: false });

    const zoom = Math.max(map.getZoom(), point.minZoom);
    const offsetY = (map.getSize().y * bottomInset - TOP_OVERLAY_HEIGHT) / 2;
    const center = map.unproject(
      map.project(point.coords, zoom).add([0, offsetY]),
      zoom,
    );
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [bottomInset, hasFocusedPoint, map, point]);

  return null;
}

/** Reports the visible area once the map is laid out and after every move. */
function BoundsReporter({
  onChange,
}: {
  onChange: (bounds: MapBounds) => void;
}) {
  const map = useMap();

  useEffect(() => {
    const report = () => {
      const size = map.getSize();
      // Hidden map (events tab): no real area to report.
      if (size.x < 2 || size.y < 2) return;
      const bounds = map.getBounds();
      onChange({
        south: bounds.getSouth(),
        west: bounds.getWest(),
        north: bounds.getNorth(),
        east: bounds.getEast(),
      });
    };

    map.whenReady(report);
    map.on("moveend", report);
    return () => {
      map.off("moveend", report);
    };
  }, [map, onChange]);

  return null;
}

/**
 * Frames everything on the map after a search. Only a new request moves the
 * map, so typing or changing filters afterwards leaves the view alone.
 */
function ResultsViewController({
  places,
  events,
  request,
  bottomInset,
}: {
  places: Place[];
  events: DirectoryEvent[];
  request: number;
  bottomInset: number;
}) {
  const map = useMap();
  const handledRequest = useRef(0);

  useEffect(() => {
    if (request === handledRequest.current) return;
    handledRequest.current = request;

    const positions: [number, number][] = [
      ...places.map((place): [number, number] => [place.lat, place.lng]),
      ...events.flatMap((event): [number, number][] =>
        event.lat === undefined || event.lng === undefined
          ? []
          : [[event.lat, event.lng]],
      ),
    ];

    if (positions.length === 0) return;

    // Room for the search bar and chips over the top of the map.
    map.fitBounds(L.latLngBounds(positions), {
      animate: true,
      duration: 0.8,
      maxZoom: 14,
      paddingTopLeft: [32, TOP_OVERLAY_HEIGHT + 8],
      paddingBottomRight: [32, 48 + map.getSize().y * bottomInset],
    });
  }, [bottomInset, events, map, places, request]);

  return null;
}

/**
 * Define a vista inicial uma única vez:
 * - localização concedida → voa para a cidade do usuário
 * - negada/erro → mantém o enquadramento do Brasil
 */
function InitialViewController({
  userPosition,
  geoState,
  focusUserRequest,
  hasFocusedPoint,
}: {
  userPosition: [number, number] | null;
  geoState: GeolocationState;
  focusUserRequest: number;
  hasFocusedPoint: React.RefObject<boolean>;
}) {
  const map = useMap();
  const hasCenteredOnUser = useRef(false);
  const hasFittedBrazil = useRef(false);
  const wasHidden = useRef(false);
  const handledUserRequest = useRef(0);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
      const size = map.getSize();
      if (size.x < 2 || size.y < 2) {
        wasHidden.current = true;
        return;
      }
      // Back from the events tab: keep the view the person left.
      if (wasHidden.current && hasFittedBrazil.current) {
        wasHidden.current = false;
        return;
      }
      wasHidden.current = false;
      if (!hasCenteredOnUser.current) {
        hasFittedBrazil.current =
          fitBrazil(map, !hasFocusedPoint.current) || hasFittedBrazil.current;
      }
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [hasFocusedPoint, map]);

  useEffect(() => {
    if (geoState === "success" && userPosition && !hasCenteredOnUser.current) {
      hasCenteredOnUser.current = true;
      if (!hasFocusedPoint.current) {
        map.flyTo(userPosition, USER_ZOOM, { duration: 1.4 });
      }
      return;
    }

    if (geoState === "skipped") {
      fitBrazil(map);
      return;
    }

    if (geoState !== "loading" && !hasFittedBrazil.current) {
      hasFittedBrazil.current = fitBrazil(map, !hasFocusedPoint.current);
    }
  }, [hasFocusedPoint, map, geoState, userPosition]);

  // Only a new request recenters; a position update alone does not.
  useEffect(() => {
    if (focusUserRequest === handledUserRequest.current || !userPosition) {
      return;
    }
    handledUserRequest.current = focusUserRequest;
    map.flyTo(userPosition, Math.max(map.getZoom(), USER_ZOOM), {
      duration: 0.8,
    });
  }, [map, focusUserRequest, userPosition]);

  return null;
}

function createUserLocationIcon(): L.DivIcon {
  const html = `<div style="position:relative;width:20px;height:20px;">
    <span class="animate-ping" style="position:absolute;inset:0;border-radius:9999px;background:rgba(39,107,55,0.35);"></span>
    <span style="position:absolute;inset:4px;border-radius:9999px;background:#276b37;border:2px solid #fff;box-shadow:0 1px 4px rgba(27,78,48,0.35);"></span>
  </div>`;
  return L.divIcon({
    html,
    className: "",
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

/**
 * Enquanto escolhe a posição, o mapa vira uma superfície de clique:
 * cursor de mira e marcadores/popups sem interação, para não roubar o clique.
 */
function PickModeInteraction({ pickMode }: { pickMode: boolean }) {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    container.style.cursor = pickMode ? "crosshair" : "";
    container.classList.toggle(PICK_MODE_CLASS, pickMode);
    if (pickMode) map.closePopup();

    return () => {
      container.style.cursor = "";
      container.classList.remove(PICK_MODE_CLASS);
    };
  }, [map, pickMode]);

  return null;
}

function MapClickHandler({
  pickMode,
  onClick,
  onLocationPick,
}: {
  pickMode: boolean;
  onClick: () => void;
  onLocationPick?: (lat: number, lng: number) => void;
}) {
  const map = useMap();

  useEffect(() => {
    const handler = (e: L.LeafletMouseEvent) => {
      if (pickMode && onLocationPick) {
        onLocationPick(e.latlng.lat, e.latlng.lng);
      } else {
        onClick();
      }
    };
    map.on("click", handler);
    return () => {
      map.off("click", handler);
    };
  }, [map, pickMode, onClick, onLocationPick]);

  return null;
}
