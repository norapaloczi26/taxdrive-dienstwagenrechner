const GERMAN_NUMBER = /^(\d+|\d{1,3}(\.\d{3})+)(,\d+)?$/;

/** Parses a non-negative number in German notation, e.g. "50.000,50". Returns null if invalid. */
export function parseGermanNumber(text: string): number | null {
  const trimmed = text.trim();
  if (!GERMAN_NUMBER.test(trimmed)) return null;
  return Number(trimmed.replaceAll(".", "").replace(",", "."));
}
