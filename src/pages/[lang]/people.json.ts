import type { APIRoute } from 'astro';
import { getImage } from 'astro:assets';
import { isLang, LANGUAGES, t } from '../../i18n';
import { getNationFlag, getNationName } from '../../lib/links';
import { getAvatar } from '../../lib/people';
import { buildPersonCards } from '../../lib/person-cards';
import type { PersonCardData } from '../../lib/person-card-data';

// Twice the width the card shows the portrait at; the stored portraits are
// about this wide, and smaller ones are not enlarged.
const PHOTO_WIDTH = 240;

export function getStaticPaths() {
  return LANGUAGES.map((lang) => ({ params: { lang } }));
}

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

export const GET: APIRoute = async ({ params }) => {
  const { lang } = params;

  if (!isLang(lang)) {
    return new Response(null, { status: 404 });
  }

  const dict = t(lang);
  const entries = await Promise.all(
    [...buildPersonCards(lang)].map(async ([key, card]) => {
      const photo = await getPhoto(card.name);
      const data: PersonCardData = {
        name: card.name,
        ...(card.nation
          ? {
              country:
                `${getNationFlag(card.nation)} ${getNationName(lang, card.nation)}`.trim(),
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
