import type { DirectoryEvent } from "@/features/directory/types";

// Event dates are stored as UTC midnight, so "today" in Brazil is expressed the same way.
export function getTodayInBrazil() {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());

  return new Date(`${today}T00:00:00.000Z`);
}

// Monthly events keep their original date, so the next one has to be derived.
export function getNextOccurrence(
  event: Pick<DirectoryEvent, "date" | "monthly">,
  today: Date,
) {
  const date = new Date(event.date);
  if (!event.monthly || date >= today) return date;

  const day = date.getUTCDate();
  let month = today.getUTCMonth();
  let next = new Date(Date.UTC(today.getUTCFullYear(), month, day));

  // Months without that day (e.g. the 31st) overflow and are skipped.
  while (next < today || next.getUTCDate() !== day) {
    month += 1;
    next = new Date(Date.UTC(today.getUTCFullYear(), month, day));
  }

  return next;
}
