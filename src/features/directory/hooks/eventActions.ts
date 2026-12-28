import { toast } from "@/shared/hooks/use-toast";
import type { DirectoryEvent, Place } from "../types";

function formatCalendarDate(date: Date) {
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

/**
 * Adiciona o evento (de dia inteiro) à agenda do usuário.
 *
 * No mobile o app do Google Agenda intercepta o link de template e ignora os
 * parâmetros, abrindo a agenda vazia — por isso servimos um .ics. No desktop o
 * link do Google abre o formulário já preenchido, que é o fluxo mais direto.
 */
export function addToCalendar(event: DirectoryEvent) {
  const start = new Date(`${event.date.slice(0, 10)}T00:00:00Z`);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  const details = [event.description, event.link].filter(Boolean).join("\n\n");
  const isMobile = window.matchMedia("(max-width: 767px)").matches;

  if (isMobile) {
    const icsUrl = new URL("/api/events/ics", window.location.origin);

    icsUrl.searchParams.set("title", event.title);
    icsUrl.searchParams.set("date", event.date.slice(0, 10));
    icsUrl.searchParams.set("location", event.location);
    if (details) icsUrl.searchParams.set("details", details);

    window.location.href = icsUrl.toString();

    toast({
      variant: "success",
      title: "Arquivo do evento gerado",
      description: "Abra o download para salvar o evento na sua agenda.",
    });
    return;
  }

  const url = new URL("https://calendar.google.com/calendar/r/eventedit");

  url.searchParams.set("action", "TEMPLATE");
  url.searchParams.set("text", event.title);
  url.searchParams.set(
    "dates",
    `${formatCalendarDate(start)}/${formatCalendarDate(end)}`,
  );
  url.searchParams.set("details", details);
  url.searchParams.set("location", event.location);

  window.open(url.toString(), "_blank", "noopener,noreferrer");

  toast({
    variant: "success",
    title: "Google Agenda aberto",
    description: "Revise os dados e salve o evento na sua agenda.",
  });
}

/** Compartilha o evento via Web Share API, com fallback para copiar o link. */
export async function shareEvent(event: DirectoryEvent) {
  const details = [
    event.title,
    // Dates come as UTC midnight: read in UTC, or Brazil shows the day before.
    `Data: ${new Date(event.date).toLocaleDateString("pt-BR", { timeZone: "UTC" })}`,
    `Local: ${event.location}`,
    ...(event.description ? [`Sobre o evento: ${event.description}`] : []),
  ];
  const moreInfo = event.link ? `\n\nMais informações: ${event.link}` : "";
  const text = `Confira este evento na VegCom!\n\n${details.join("\n")}${moreInfo}`;

  await shareLink(event.title, text, `/explore/events/${event.id}`);
}

/** Compartilha a página do local. */
export async function sharePlace(place: Place) {
  const { address } = place.details;
  const text = `Confira este lugar na VegCom!\n\n${place.name}${address ? `\nEndereço: ${address}` : ""}`;

  await shareLink(place.name, text, `/explore/places/${place.id}`);
}

async function shareLink(title: string, text: string, path: string) {
  const url = `${window.location.origin}${path}`;

  try {
    if (navigator.share) {
      await navigator.share({ title, text, url });
      return;
    }
    await navigator.clipboard.writeText(`${text}\n\n${url}`);
    toast({
      variant: "success",
      title: "Link copiado",
      description: "Agora é só enviar para quem vai gostar.",
    });
  } catch {
    /* Cancelar o share nativo não exige feedback. */
  }
}
