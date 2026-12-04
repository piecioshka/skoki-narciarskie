// Nation tags over standings and results: pressing some leaves only the rows
// of those countries; with none pressed the whole table shows. The choice is
// remembered, so it survives switching between seasons and rounds.
import { STORAGE_KEYS } from '../config';
import { readStored, store } from './page';

const FILTERED_CLASS = 'table-wrap--filtered';

function readSelection(): Set<string> {
  try {
    const parsed: unknown = JSON.parse(
      readStored(STORAGE_KEYS.nationFilter) ?? '[]',
    );

    return new Set(
      Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string')
        : [],
    );
  } catch {
    return new Set();
  }
}

function apply(group: HTMLElement, selection: ReadonlySet<string>): void {
  const tags = [...group.querySelectorAll<HTMLElement>('.js-nation-tag')];
  // The table follows its tags, so the filter stays per table. Nations
  // remembered from another season but absent here do not empty the table.
  const table = group.nextElementSibling;
  const active = new Set(
    tags
      .map((tag) => tag.dataset['nation'] ?? '')
      .filter((nation) => selection.has(nation)),
  );

  for (const tag of tags) {
    tag.setAttribute(
      'aria-pressed',
      String(active.has(tag.dataset['nation'] ?? '')),
    );
  }
  table?.classList.toggle(FILTERED_CLASS, active.size > 0);
  for (const row of table?.querySelectorAll<HTMLElement>('[data-nation]') ??
    []) {
    row.hidden = active.size > 0 && !active.has(row.dataset['nation'] ?? '');
  }
}

export function setupNationFilters(): void {
  const groups = [
    ...document.querySelectorAll<HTMLElement>('.js-nation-filter'),
  ];
  const selection = readSelection();

  for (const group of groups) {
    apply(group, selection);
    group.addEventListener('click', (event) => {
      const tag =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('.js-nation-tag')
          : null;
      const nation = tag?.dataset['nation'];

      if (!nation) {
        return;
      }
      if (!selection.delete(nation)) {
        selection.add(nation);
      }
      store(STORAGE_KEYS.nationFilter, JSON.stringify([...selection]));
      for (const other of groups) {
        apply(other, selection);
      }
    });
  }
}
