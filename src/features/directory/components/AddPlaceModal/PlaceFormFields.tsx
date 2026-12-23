import { SearchCityLocation } from "@/shared/ui/SearchCityLocation";
import { MapPin } from "lucide-react";
import type { AddressSuggestion } from "../../hooks/geocode";
import { getInstagramHandle } from "../../utils/instagram";
import { formatPhone } from "../../utils/phone";
import {
  cityInputClassName,
  FormField,
  FormHint,
  inputClassName,
} from "../FormModal/FormField";
import { AddressSearchField } from "./AddressSearchField";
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
  return (
    <div className="flex flex-col gap-4">
      <FormField
        htmlFor="place-address-search"
        label="Buscar endereço"
        hint="Digite o endereço para posicionar o pin automaticamente, ou marque o ponto direto no mapa."
      >
        <AddressSearchField onSelect={onAddressSelect} />
      </FormField>

      {coords ? (
        <div className="flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2.5 text-xs text-green-500">
          <MapPin className="h-4 w-4 shrink-0 text-green-500" aria-hidden />
          <span>
            Posição escolhida:{" "}
            <strong>
              {coords[0].toFixed(5)}, {coords[1].toFixed(5)}
            </strong>
          </span>
          <button
            type="button"
            onClick={onReposition}
            className="ml-auto shrink-0 rounded-lg px-2 py-1 font-semibold text-green-500 underline underline-offset-2 transition-colors hover:bg-green-100 hover:text-green-500 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none"
          >
            Ajustar no mapa
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-green-200 bg-green-50/50 px-3 py-2.5 text-xs text-green-500">
          <MapPin className="h-4 w-4 shrink-0 text-green-500" aria-hidden />
          <span>Nenhuma posição ainda. Busque o endereço acima</span>
          <button
            type="button"
            onClick={onReposition}
            className="ml-auto shrink-0 rounded-lg px-2 py-1 font-semibold text-green-500 underline underline-offset-2 transition-colors hover:bg-green-100 hover:text-green-500 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none"
          >
            Marcar no mapa
          </button>
        </div>
      )}

      <FormField
        label="Nome"
        htmlFor="place-name"
        required
        hint="Use o nome pelo qual as pessoas encontram o local."
      >
        <input
          id="place-name"
          value={form.name}
          onChange={(e) => onFieldChange("name", e.target.value)}
          placeholder="Ex: Restaurante Verde Vida"
          className={inputClassName}
        />
      </FormField>

      <FormField
        label="Categoria"
        htmlFor="place-category"
        required
        hint="A categoria define o ícone e ajuda visitantes a filtrar o mapa."
      >
        <CategoryPicker
          value={form.category}
          onChange={(category) => onFieldChange("category", category)}
        />
      </FormField>

      <FormField
        label="Dieta"
        htmlFor="place-diet"
        required
        hint="Diga se o local é 100% vegano ou apenas oferece opções veganas."
      >
        <DietPicker
          value={form.diet}
          onChange={(diet) => onFieldChange("diet", diet)}
        />
      </FormField>

      <FormField
        label="Endereço"
        htmlFor="place-address"
        required
        hint="Inclua número ou referência para que o ponto fique claro no mapa."
      >
        <input
          id="place-address"
          value={form.address}
          onChange={(e) => onFieldChange("address", e.target.value)}
          placeholder="Ex: Rua Augusta, 1500, Consolação"
          className={inputClassName}
        />
      </FormField>

      <FormField
        label="Cidade"
        htmlFor="place-city"
        required
        hint={`Ao escolher uma cidade, o ponto vai para o centro dela.${isUpdatingPosition ? " Atualizando posição..." : ""}`}
      >
        <SearchCityLocation
          value={form.city}
          onChange={(city) => onFieldChange("city", city)}
          onSelect={onCitySelect}
          placeholder={
            isDetectingCity ? "Detectando cidade..." : "Busque a cidade"
          }
          disabled={isUpdatingPosition}
          className={cityInputClassName}
        />
      </FormField>

      <FormField
        label="Descrição"
        htmlFor="place-description"
        hint="Conte o que torna esse local útil para a comunidade."
      >
        <textarea
          id="place-description"
          value={form.description}
          onChange={(e) => onFieldChange("description", e.target.value)}
          placeholder="Descreva o local..."
          rows={3}
          className={`${inputClassName} resize-none`}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <FormField label="Horário" htmlFor="place-schedule" required>
          <input
            id="place-schedule"
            value={form.schedule}
            onChange={(e) => onFieldChange("schedule", e.target.value)}
            placeholder="Seg-Sáb: 11h-22h"
            className={`${inputClassName} flex-1`}
          />
        </FormField>
        <FormField label="Faixa de preço" required htmlFor="place-price-range">
          <PriceRangePicker
            value={form.priceRange}
            onChange={(priceRange) => onFieldChange("priceRange", priceRange)}
          />
        </FormField>
      </div>
      <FormHint>Horário e faixa de preço ajudam a planejar a visita.</FormHint>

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
      <FormHint>
        Telefone e Instagram são opcionais, mas facilitam o contato direto.
      </FormHint>
    </div>
  );
}
