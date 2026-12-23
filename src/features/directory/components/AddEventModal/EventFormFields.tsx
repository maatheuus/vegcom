import { Switch } from "@/shared/ui/Switch";
import type { AddressSuggestion } from "../../hooks/geocode";
import { AddressBlock } from "../FormModal/AddressBlock";
import { FormField, inputClassName } from "../FormModal/FormField";
import { LoginNotice } from "../FormModal/LoginNotice";
import {
  FormSectionTitle,
  OptionalSection,
} from "../FormModal/OptionalSection";
import { EventDatePicker } from "./EventDatePicker";
import type { EventFormValues } from "./eventForm";

interface EventFormFieldsProps {
  form: EventFormValues;
  onFieldChange: (
    field: Exclude<keyof EventFormValues, "monthly">,
    value: string,
  ) => void;
  onMonthlyChange: (monthly: boolean) => void;
  onCitySelect: (city: string) => void;
  onAddressSelect: (suggestion: AddressSuggestion) => void;
  /** Cidade digitada mas não escolhida na lista de sugestões. */
  hasCityError: boolean;
  /** Editing someone's own event: no login notice. */
  isEditing: boolean;
}

export function EventFormFields({
  form,
  onFieldChange,
  onMonthlyChange,
  onCitySelect,
  onAddressSelect,
  hasCityError,
  isEditing,
}: EventFormFieldsProps) {
  return (
    <div className="flex flex-col gap-4">
      {!isEditing && <LoginNotice subject="o evento" />}

      <FormSectionTitle>O que e quando</FormSectionTitle>
      <FormField label="Título" htmlFor="event-title" required>
        <input
          id="event-title"
          maxLength={150}
          value={form.title}
          onChange={(e) => onFieldChange("title", e.target.value)}
          placeholder="Ex: Feira Vegana de São Paulo"
          className={inputClassName}
        />
      </FormField>
      <FormField
        label="Data"
        htmlFor="event-date"
        required
        hint="A partir de amanhã."
      >
        <EventDatePicker
          id="event-date"
          value={form.date}
          onChange={(date) => onFieldChange("date", date)}
        />
      </FormField>
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-green-100/70 px-4 py-3">
        <div>
          <label
            htmlFor="event-monthly"
            className="text-sm font-semibold text-green-500"
          >
            Repete todo mês
          </label>
          <p className="mt-0.5 text-xs leading-relaxed text-green-200">
            No mesmo dia de cada mês.
          </p>
        </div>
        <Switch
          id="event-monthly"
          checked={form.monthly}
          onCheckedChange={onMonthlyChange}
          aria-label="Repete todo mês"
        />
      </div>

      <FormSectionTitle>Onde</FormSectionTitle>
      <AddressBlock
        idPrefix="event-address"
        street={form.street}
        city={form.city}
        onStreetChange={(street) => onFieldChange("street", street)}
        onCityChange={(city) => onFieldChange("city", city)}
        onCitySelect={onCitySelect}
        onAddressSelect={onAddressSelect}
        hasCityError={hasCityError}
        cityHint={
          hasCityError ? (
            <span className="text-red-600">
              Selecione a cidade na lista de sugestões.
            </span>
          ) : (
            "Se a rua não estiver no mapa, o evento fica no centro da cidade."
          )
        }
      />

      <OptionalSection
        id="event-details"
        defaultOpen={Boolean(form.description || form.link)}
      >
        <FormField label="Descrição" htmlFor="event-description">
          <textarea
            id="event-description"
            maxLength={1000}
            value={form.description}
            onChange={(e) => onFieldChange("description", e.target.value)}
            placeholder="Proposta, público e o que esperar"
            rows={3}
            className={`${inputClassName} resize-none`}
          />
        </FormField>
        <FormField
          label="Link"
          htmlFor="event-link"
          hint="Inscrições, programação ou mais detalhes."
        >
          <input
            id="event-link"
            type="url"
            value={form.link}
            onChange={(e) => onFieldChange("link", e.target.value)}
            placeholder="https://..."
            className={inputClassName}
          />
        </FormField>
      </OptionalSection>
    </div>
  );
}
