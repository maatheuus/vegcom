export const DAY_IN_MS = 24 * 60 * 60 * 1000;

const weekdayFormatter = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  timeZone: "UTC",
});

// Both dates are UTC midnights (see nextOccurrence.ts).
export function getRelativeDay(date: Date, today: Date) {
  const days = Math.round((date.getTime() - today.getTime()) / DAY_IN_MS);

  if (days === 0) return "Hoje";
  if (days === 1) return "Amanhã";
  if (days < 7) {
    const weekday = weekdayFormatter.format(date);
    return weekday.charAt(0).toUpperCase() + weekday.slice(1);
  }
  return `Em ${days} dias`;
}
