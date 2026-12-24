"use client";

import { MapContainer, Marker, TileLayer } from "react-leaflet";
import type { DirectoryEvent, Place } from "../../types";
import { MAP_ATTRIBUTION, CARTO_VOYAGER_TILE_URL } from "../mapTiles";
import {
  createEventMarkerIcon,
  createSelectedMarkerIcon,
} from "../markerIcons";

const LOCATION_ZOOM = 15;

export interface LocationMapProps {
  lat: number;
  lng: number;
  place?: Place;
  event?: DirectoryEvent;
}

export function LocationMapContent({
  lat,
  lng,
  place,
  event,
}: LocationMapProps) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={LOCATION_ZOOM}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer attribution={MAP_ATTRIBUTION} url={CARTO_VOYAGER_TILE_URL} />
      {place && (
        <Marker
          position={[lat, lng]}
          icon={createSelectedMarkerIcon(place)}
          interactive={false}
        />
      )}
      {event && (
        <Marker
          position={[lat, lng]}
          icon={createEventMarkerIcon(event.status)}
          interactive={false}
        />
      )}
    </MapContainer>
  );
}
