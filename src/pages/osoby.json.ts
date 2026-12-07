import type { APIRoute } from 'astro';
import { getImage } from 'astro:assets';
import { dict } from '../i18n';
import { getNationFlag, getNationName } from '../lib/links';
import { getAvatar } from '../lib/people';
import { buildPersonCards } from '../lib/person-cards';
import type { PersonCardData } from '../lib/person-card-data';

// Twice the width the card shows the portrait at; the stored portraits are
// about this wide, and smaller ones are not enlarged.
const PHOTO_WIDTH = 240;

async function getPhoto(name: string): Promise<PersonCardData['photo']> {
  const source = getAvatar(name);

  if (!source) {
    return undefined;
  }

  const width = Math.min(PHOTO_WIDTH, source.width);
  const image = await getImage({ src: source, width });

  return {
    src: image.src,
    width,
    height: Math.round((source.height * width) / source.width),
  };
}

export const GET: APIRoute = async () => {
  const entries = await Promise.all(
    [...buildPersonCards()].map(async ([key, card]) => {
      const photo = await getPhoto(card.name);
      const data: PersonCardData = {
        name: card.name,
        ...(card.nation
          ? {
              country:
                `${getNationFlag(card.nation)} ${getNationName(card.nation)}`.trim(),
            }
          : {}),
        ...(photo ? { photo } : {}),
        facts: [
          ...(card.birthDate
            ? [{ label: dict.born, value: card.birthDate }]
            : []),
          ...(card.club ? [{ label: dict.club, value: card.club }] : []),
          ...card.facts,
        ],
      };

      return [key, data] as const;
    }),
  );

  return new Response(JSON.stringify(Object.fromEntries(entries)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
