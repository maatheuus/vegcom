"use client";

import { SearchCityLocation } from "@/shared/ui/SearchCityLocation";
import { MapPin } from "lucide-react";
import { useState } from "react";
import type { AddressSuggestion } from "../../hooks/geocode";
import { AddressSearchField } from "../AddPlaceModal/AddressSearchField";
import { cityInputClassName, FormField, inputClassName } from "./FormField";

const linkClassName =
  "min-h-8 text-xs font-bold text-green-500 underline decoration-green-200 underline-offset-4";

interface AddressBlockProps {
  idPrefix: string;
  street: string;
  city: string;
  onStreetChange: (street: string) => void;
  onCityChange: (city: string) => void;
  onCitySelect: (city: string) => void;
  onAddressSelect: (suggestion: AddressSuggestion) => void;
  /** Places: pick or adjust the pin on the map. */
  mapAction?: { label: string; onClick: () => void };
  cityHint?: React.ReactNode;
  hasCityError?: boolean;
  isCityDisabled?: boolean;
  cityPlaceholder?: string;
}

/**
 * One address field for the add forms: a search that, once an address is
 * chosen (or already known), turns into a confirmed card. Typing street and
 * city by hand stays available for addresses the search does not find.
 */
export function AddressBlock({
  idPrefix,
  street,
  city,
  onStreetChange,
  onCityChange,
  onCitySelect,
  onAddressSelect,
  mapAction,
  cityHint,
  hasCityError,
  isCityDisabled,
  cityPlaceholder = "Busque a cidade",
}: AddressBlockProps) {
  const [mode, setMode] = useState<"auto" | "search" | "manual">("auto");
  const hasAddress = Boolean(street.trim() && city.trim());
  // "auto": the card for a full address; street and city fields when only the
  // city is known (a pin dropped where there is no street); else the search.
  const view =
    mode !== "auto"
      ? mode
      : hasAddress
        ? "card"
        : city.trim()
          ? "manual"
          : "search";

  const mapButton = mapAction && (
    <button type="button" onClick={mapAction.onClick} className={linkClassName}>
      {mapAction.label}
    </button>
  );

  if (view === "manual") {
    return (
      <div className="flex flex-col gap-4">
        <FormField label="Rua e número" htmlFor={`${idPrefix}-street`} required>
          <input
            id={`${idPrefix}-street`}
            value={street}
            onChange={(e) => {
              // Typing keeps these fields, even if the city is cleared.
              setMode("manual");
              onStreetChange(e.target.value);
            }}
            placeholder="Ex: Rua Augusta, 1500, Consolação"
            className={inputClassName}
          />
        </FormField>
        <FormField
          label="Cidade"
          htmlFor={`${idPrefix}-city`}
          required
          hint={cityHint}
        >
          <SearchCityLocation
            value={city}
            onChange={(value) => {
              setMode("manual");
              onCityChange(value);
            }}
            onSelect={(selected) => onCitySelect(selected.displayName)}
            placeholder={cityPlaceholder}
            disabled={isCityDisabled}
            className={cityInputClassName}
            error={hasCityError}
          />
        </FormField>
        <div className="flex flex-wrap gap-x-4">
          <button
            type="button"
            onClick={() => setMode("search")}
            className={linkClassName}
          >
            Buscar endereço
          </button>
          {mapButton}
        </div>
      </div>
    );
  }

  if (view === "card") {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-green-500">Endereço</span>
        <div className="flex items-start gap-3 rounded-2xl bg-green-100/70 px-4 py-3">
          <MapPin
            className="mt-0.5 size-4 shrink-0 text-green-500"
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold break-words text-green-500">
              {street}
            </p>
            <p className="text-xs text-green-200">{city}</p>
            <div className="mt-1 flex flex-wrap gap-x-4">
              <button
                type="button"
                onClick={() => setMode("search")}
                className={linkClassName}
              >
                Alterar
              </button>
              <button
                type="button"
                onClick={() => setMode("manual")}
                className={linkClassName}
              >
                Editar à mão
              </button>
              {mapButton}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <FormField
        label="Endereço"
        htmlFor={`${idPrefix}-search`}
        required
        hint="Busque pela rua e número e escolha na lista."
      >
        <AddressSearchField
          id={`${idPrefix}-search`}
          onSelect={(suggestion) => {
            onAddressSelect(suggestion);
            setMode("auto");
          }}
        />
      </FormField>
      <div className="flex flex-wrap gap-x-4">
        <button
          type="button"
          onClick={() => setMode("manual")}
          className={linkClassName}
        >
          Preencher à mão
        </button>
        {mapButton}
        {hasAddress && (
          <button
            type="button"
            onClick={() => setMode("auto")}
            className={linkClassName}
          >
            Manter o endereço atual
          </button>
        )}
      </div>
    </div>
  );
}
