export function usdMillions(value: number): string {
  return `$${value.toFixed(1)} million`;
}

export function usdCents(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function pct(value: number, digits?: number): string {
  const places = digits ?? (Number.isInteger(value) ? 0 : 1);
  return `${value.toFixed(places)}%`;
}

export function membersMillions(value: number): string {
  return `${value.toFixed(2)} million`;
}

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function longDate(isoDate: string): string {
  return DATE_FORMAT.format(new Date(`${isoDate}T00:00:00Z`));
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
