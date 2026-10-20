// Learning-streak helpers based on completion dates (YYYY-MM-DD).
export const WEEKDAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"] as const;

export function activeDays(dates: string[]): Set<string> {
  return new Set(dates.map((d) => d.slice(0, 10)));
}

/** Dates (YYYY-MM-DD) for Monday..Sunday of the week containing `today`. */
export function currentWeek(today = new Date()): string[] {
  const offset = (today.getDay() + 6) % 7;
  return WEEKDAY_LABELS.map((_, i) => {
    const day = new Date(today);
    day.setDate(today.getDate() - offset + i);
    return day.toISOString().slice(0, 10);
  });
}
