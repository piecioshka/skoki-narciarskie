// Shape of one entry of `/[lang]/people.json`, shared by the endpoint that
// writes it and the page script that reads it. Every text is already in the
// language of the page.

export interface PersonCardFact {
  label: string;
  value: string;
}

export interface PersonCardData {
  name: string;
  /** Flag and country name. */
  country?: string;
  photo?: { src: string; width: number; height: number } | undefined;
  facts: PersonCardFact[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFact(value: unknown): value is PersonCardFact {
  return (
    isRecord(value) &&
    typeof value['label'] === 'string' &&
    typeof value['value'] === 'string'
  );
}

function isPhoto(value: unknown): value is PersonCardData['photo'] {
  return (
    value === undefined ||
    (isRecord(value) &&
      typeof value['src'] === 'string' &&
      typeof value['width'] === 'number' &&
      typeof value['height'] === 'number')
  );
}

export function isPersonCardData(value: unknown): value is PersonCardData {
  return (
    isRecord(value) &&
    typeof value['name'] === 'string' &&
    (value['country'] === undefined || typeof value['country'] === 'string') &&
    isPhoto(value['photo']) &&
    Array.isArray(value['facts']) &&
    value['facts'].every(isFact)
  );
}

/** Reads the fetched file, keeping only the entries of the expected shape. */
export function parsePeople(value: unknown): Map<string, PersonCardData> {
  return new Map(
    Object.entries(isRecord(value) ? value : {}).filter(
      (entry): entry is [string, PersonCardData] => isPersonCardData(entry[1]),
    ),
  );
}
