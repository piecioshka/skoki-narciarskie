// The card shown when the pointer rests on a person (or the keyboard focus
// lands there): a larger portrait, country, birth date and achievements. The
// data of every person is one file per language, fetched on first use.
import { parsePeople, type PersonCardData } from '../lib/person-card-data';

const SHOW_DELAY_MS = 150;
const HOLDER_SELECTOR = '.person, .podium__place';
const ANCHOR_CLASS = 'person-card-anchor';
const CARD_ID = 'person-card';

type People = Map<string, PersonCardData>;

function isSupported(): boolean {
  return (
    'showPopover' in HTMLElement.prototype &&
    CSS.supports('anchor-name', '--person-card')
  );
}

async function loadPeople(url: string): Promise<People> {
  try {
    const response = await fetch(url);
    const body: unknown = response.ok ? await response.json() : {};

    return parsePeople(body);
  } catch {
    return new Map();
  }
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);

  node.className = className;
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function fill(card: HTMLElement, person: PersonCardData): void {
  const body = element('div', 'person-card__body');

  card.replaceChildren();
  if (person.photo) {
    const photo = element('img', 'person-card__photo');

    photo.src = person.photo.src;
    photo.width = person.photo.width;
    photo.height = person.photo.height;
    photo.alt = '';
    card.append(photo);
  }
  body.append(element('p', 'person-card__name', person.name));
  if (person.country) {
    body.append(element('p', 'person-card__country', person.country));
  }
  if (person.facts.length > 0) {
    const facts = element('dl', 'person-card__facts');

    for (const fact of person.facts) {
      const row = element('div', 'person-card__fact');

      row.append(
        element('dt', 'person-card__label', fact.label),
        element('dd', 'person-card__value', fact.value),
      );
      facts.append(row);
    }
    body.append(facts);
  }
  card.append(body);
}

/** The element the card hangs on: the whole name with its portrait. */
function findHolder(target: EventTarget | null): HTMLElement | undefined {
  if (!(target instanceof Element)) {
    return undefined;
  }

  const holder =
    target.closest<HTMLElement>(HOLDER_SELECTOR) ??
    target.closest<HTMLElement>('[data-person]');

  return holder?.matches('[data-person]') ||
    holder?.querySelector('[data-person]')
    ? holder
    : undefined;
}

function keyOf(holder: HTMLElement): string | undefined {
  const source = holder.matches('[data-person]')
    ? holder
    : holder.querySelector<HTMLElement>('[data-person]');

  return source?.dataset['person'];
}

export function setupPersonCard(): void {
  const url = document.body.dataset['peopleUrl'];

  if (!url || !isSupported()) {
    return;
  }

  const card = element('div', 'person-card');
  let people: Promise<People> | undefined;
  let current: HTMLElement | undefined;
  let timer: number | undefined;

  card.id = CARD_ID;
  card.popover = 'manual';
  card.setAttribute('role', 'tooltip');
  document.body.append(card);

  function hide(): void {
    window.clearTimeout(timer);
    if (current) {
      current.classList.remove(ANCHOR_CLASS);
      current.removeAttribute('aria-describedby');
      current = undefined;
    }
    if (card.matches(':popover-open')) {
      card.hidePopover();
    }
  }

  async function show(holder: HTMLElement): Promise<void> {
    const key = keyOf(holder);

    people ??= loadPeople(url ?? '');

    const person = key ? (await people).get(key) : undefined;

    // The pointer may have left while the data was loading.
    if (!person || current !== holder) {
      return;
    }
    fill(card, person);
    holder.classList.add(ANCHOR_CLASS);
    holder.setAttribute('aria-describedby', CARD_ID);
    card.showPopover();
  }

  function enter(target: EventTarget | null, delay: number): void {
    const holder = findHolder(target);

    if (!holder || holder === current) {
      return;
    }
    hide();
    current = holder;
    timer = window.setTimeout(() => void show(holder), delay);
  }

  function leave(related: EventTarget | null): void {
    if (current && !(related instanceof Node && current.contains(related))) {
      hide();
    }
  }

  document.addEventListener('pointerover', (event) => {
    // A finger has no hover; a tap goes to the link under it.
    if (event.pointerType !== 'touch') {
      enter(event.target, SHOW_DELAY_MS);
    }
  });
  document.addEventListener('pointerout', (event) => {
    leave(event.relatedTarget);
  });
  document.addEventListener('focusin', (event) => {
    enter(event.target, 0);
  });
  document.addEventListener('focusout', (event) => {
    leave(event.relatedTarget);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      hide();
    }
  });
}
