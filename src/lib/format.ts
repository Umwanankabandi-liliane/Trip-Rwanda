export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function nightsBetween(checkIn: string, checkOut: string): number | null {
  const inMs = Date.parse(`${checkIn}T00:00:00.000Z`);
  const outMs = Date.parse(`${checkOut}T00:00:00.000Z`);
  if (!Number.isFinite(inMs) || !Number.isFinite(outMs)) return null;
  const nights = Math.round((outMs - inMs) / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : null;
}

