import type { AddressSuggestion } from "../../hooks/geocode";
import { getInstagramHandle } from "../../utils/instagram";
import { formatPhone } from "../../utils/phone";
import { AddressBlock } from "../FormModal/AddressBlock";
import { FormField, inputClassName } from "../FormModal/FormField";
import { LoginNotice } from "../FormModal/LoginNotice";
import {
  FormSectionTitle,
  OptionalSection,
} from "../FormModal/OptionalSection";
import { CategoryPicker } from "./CategoryPicker";
import { DietPicker } from "./DietPicker";
import type { PlaceFormValues } from "./placeForm";
import { PriceRangePicker } from "./PriceRangePicker";

interface PlaceFormFieldsProps {
  form: PlaceFormValues;
  onFieldChange: <K extends keyof PlaceFormValues>(
    field: K,
    value: PlaceFormValues[K],
  ) => void;
  coords: [number, number] | null;
  onCitySelect: (city: { displayName: string }) => void;
  onAddressSelect: (suggestion: AddressSuggestion) => void;
  onReposition: () => void;
  isDetectingCity: boolean;
  isUpdatingPosition: boolean;
}

export function PlaceFormFields({
  form,
  onFieldChange,
  coords,
  onCitySelect,
  onAddressSelect,
  onReposition,
  isDetectingCity,
  isUpdatingPosition,
}: PlaceFormFieldsProps) {
  const hasDetails = Boolean(
    form.description ||
    form.schedule ||
    form.priceRange ||
    form.phone ||
    form.instagram,
  );

  return (
    <div className="flex flex-col gap-4">
      <LoginNotice subject="o local" />

      <FormSectionTitle>O que é</FormSectionTitle>
      <FormField label="Nome" htmlFor="place-name" required>
        <input
          id="place-name"
          value={form.name}
          onChange={(e) => onFieldChange("name", e.target.value)}
          placeholder="Ex: Restaurante Verde Vida"
          className={inputClassName}
        />
      </FormField>
      <FormField label="Categoria" htmlFor="place-category" required>
        <CategoryPicker
          value={form.category}
          onChange={(category) => onFieldChange("category", category)}
        />
      </FormField>
      <FormField label="Dieta" htmlFor="place-diet" required>
        <DietPicker
          value={form.diet}
          onChange={(diet) => onFieldChange("diet", diet)}
        />
      </FormField>

      <FormSectionTitle>Onde fica</FormSectionTitle>
      <AddressBlock
        idPrefix="place-address"
        street={form.address}
        city={form.city}
        onStreetChange={(address) => onFieldChange("address", address)}
        onCityChange={(city) => onFieldChange("city", city)}
        onCitySelect={(displayName) => onCitySelect({ displayName })}
        onAddressSelect={onAddressSelect}
        mapAction={{
          label: coords ? "Ajustar no mapa" : "Marcar no mapa",
          onClick: onReposition,
        }}
        cityHint={
          isUpdatingPosition
            ? "Atualizando posição..."
            : "Ao escolher uma cidade, o ponto vai para o centro dela."
        }
        isCityDisabled={isUpdatingPosition}
        cityPlaceholder={
          isDetectingCity ? "Detectando cidade..." : "Busque a cidade"
        }
      />

      <OptionalSection id="place-details" defaultOpen={hasDetails}>
        <FormField label="Descrição" htmlFor="place-description">
          <textarea
            id="place-description"
            value={form.description}
            onChange={(e) => onFieldChange("description", e.target.value)}
            placeholder="O que torna esse local útil para a comunidade?"
            rows={3}
            className={`${inputClassName} resize-none`}
          />
        </FormField>
        <FormField label="Horário" htmlFor="place-schedule">
          <input
            id="place-schedule"
            value={form.schedule}
            onChange={(e) => onFieldChange("schedule", e.target.value)}
            placeholder="Seg-Sáb: 11h-22h"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Faixa de preço" htmlFor="place-price-range">
          <PriceRangePicker
            value={form.priceRange}
            onChange={(priceRange) => onFieldChange("priceRange", priceRange)}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Telefone" htmlFor="place-phone">
            <input
              id="place-phone"
              type="tel"
              inputMode="tel"
              maxLength={15}
              value={form.phone}
              onChange={(e) =>
                onFieldChange("phone", formatPhone(e.target.value))
              }
              placeholder="(11) 99999-0000"
              className={inputClassName}
            />
          </FormField>
          <FormField label="Instagram" htmlFor="place-instagram">
            <div className="flex items-center rounded-xl border border-green-200 bg-white text-sm text-green-500 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-500/20">
              <span className="pl-3 text-green-500" aria-hidden>
                @
              </span>
              <input
                id="place-instagram"
                value={form.instagram}
                onChange={(e) =>
                  onFieldChange("instagram", getInstagramHandle(e.target.value))
                }
                placeholder="perfil"
                autoCapitalize="none"
                autoCorrect="off"
                className="min-w-0 flex-1 rounded-xl bg-transparent px-1 py-2.5 pr-3 placeholder:text-green-200/60 focus:border-0! focus:ring-0! focus:outline-none!"
              />
            </div>
          </FormField>
        </div>
      </OptionalSection>
    </div>
  );
}
