export function newId(prefix: string): string {
  // Not cryptographic; good enough for MVP.
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

