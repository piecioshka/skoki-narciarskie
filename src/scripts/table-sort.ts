// Sorting of a table by the columns whose header holds a `.js-sort` button.
// Each row carries the value of a column as `data-sort-<key>`, a number; rows
// without a value stay at the end in both directions.

function valueOf(row: HTMLElement, key: string): number | undefined {
  const text = row.getAttribute(`data-sort-${key}`);

  return text === null || text === '' ? undefined : Number(text);
}

function sortRows(table: HTMLTableElement, key: string, sign: number): void {
  const body = table.tBodies[0];

  if (!body) {
    return;
  }

  const rows = [...body.rows].map((row, index) => ({
    row,
    index,
    value: valueOf(row, key),
  }));

  rows.sort((a, b) => {
    if (a.value === undefined || b.value === undefined) {
      return (
        Number(a.value === undefined) - Number(b.value === undefined) ||
        a.index - b.index
      );
    }
    return sign * (a.value - b.value) || a.index - b.index;
  });
  body.append(...rows.map((item) => item.row));
}

export function setupTableSort(): void {
  for (const button of document.querySelectorAll<HTMLElement>('.js-sort')) {
    button.addEventListener('click', () => {
      const header = button.closest('th');
      const table = button.closest('table');
      const key = button.dataset['sort'];

      if (!header || !table || !key) {
        return;
      }

      // A column of achievements starts with the biggest value.
      const first =
        button.dataset['sortFirst'] === 'descending'
          ? 'descending'
          : 'ascending';
      const second = first === 'ascending' ? 'descending' : 'ascending';
      const next = header.getAttribute('aria-sort') === first ? second : first;

      for (const other of table.querySelectorAll('th[aria-sort]')) {
        other.removeAttribute('aria-sort');
      }
      header.setAttribute('aria-sort', next);
      sortRows(table, key, next === 'ascending' ? 1 : -1);
    });
  }
}
