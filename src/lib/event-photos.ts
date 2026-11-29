import type { ImageMetadata } from 'astro';
import { z } from 'zod';
import rawPhotos from '../data/event-photos.json';

// One freely licensed photo (Wikimedia Commons) of a competition held at the
// venue, keyed by event slug, so it serves every season of that event. The
// photo usually comes from an earlier edition; the caption says which.
const photoSchema = z.object({
  file: z.string().min(1),
  caption: z.object({ pl: z.string().min(1), en: z.string().min(1) }),
  author: z.string().min(1),
  license: z.string().min(1),
  sourceUrl: z.url(),
});

export type EventPhoto = z.infer<typeof photoSchema>;

const photos = z
  .record(z.string().regex(/^[a-z0-9-]+$/), photoSchema)
  .parse(rawPhotos);
const images = import.meta.glob<ImageMetadata>(
  '../assets/events/*.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default' },
);

/** The photo of an event with its image, when both are in the repository. */
export function getEventPhoto(
  slug: string,
): (EventPhoto & { image: ImageMetadata }) | undefined {
  const photo = photos[slug];
  const image = photo ? images[`../assets/events/${photo.file}`] : undefined;

  return photo && image ? { ...photo, image } : undefined;
}

export function getEventPhotoCredits() {
  return Object.values(photos).map((photo) => ({
    subject: photo.caption.en,
    file: photo.file,
    author: photo.author,
    license: photo.license,
    sourceUrl: photo.sourceUrl,
  }));
}
