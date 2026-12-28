import { describe, expect, it } from 'vitest';
import { parseAthletes, withKnownSpelling } from './fis-start-list';

function row(id: number, name: string, nation: string): string {
  return `
    <a class="table-row" href="athlete-biography.html?competitorid=${id}&amp;type=result">
      <div class="g-lg justify-left bold"> ${name} <div class="yellowcard"></div></div>
      <!-- <div class="justify-left bold">OLD Name</div> -->
      <span class="country__name-short">${nation}</span>
    </a>`;
}

describe('parseAthletes', () => {
  it('reads an individual start list', () => {
    const html = row(1, 'WASEK Pawel', 'POL') + row(2, 'PREVC Domen', 'SLO');

    expect(parseAthletes(html)).toEqual([
      { name: 'Pawel Wasek', nation: 'POL', fisCompetitorId: 1 },
      { name: 'Domen Prevc', nation: 'SLO', fisCompetitorId: 2 },
    ]);
  });

  it('gives team athletes the nation of their team and skips the team', () => {
    const html = [
      row(10, 'POLAND', 'POL'),
      row(1, 'TWARDOSZ Anna', ''),
      row(20, 'CZECH REPUBLIC', 'CZE'),
      row(2, 'KOUDELKA Roman', ''),
    ].join('');

    expect(parseAthletes(html)).toEqual([
      { name: 'Anna Twardosz', nation: 'POL', fisCompetitorId: 1 },
      { name: 'Roman Koudelka', nation: 'CZE', fisCompetitorId: 2 },
    ]);
  });

  it('reads the start number, not the start order', () => {
    const html = row(1, 'WASEK Pawel', 'POL').replace(
      '<div class="g-lg justify-left bold">',
      `<div class="g-lg-1 justify-right pr-1 bold">19</div>
      <div class="g-lg-1 justify-right hidden-xs pr-1 gray">35</div>
      <div class="g-lg-2 justify-right gray pr-1">6987</div>
      <div class="g-lg justify-left bold">`,
    );

    expect(parseAthletes(html)).toEqual([
      { name: 'Pawel Wasek', nation: 'POL', fisCompetitorId: 1, bib: '35' },
    ]);
    expect(parseAthletes(html.replace('>35<', '>7-4<'))).toEqual([
      { name: 'Pawel Wasek', nation: 'POL', fisCompetitorId: 1, bib: '7-4' },
    ]);
  });

  it('finds nobody on a page without a start list', () => {
    expect(parseAthletes('<div>No results</div>')).toEqual([]);
  });
});

describe('withKnownSpelling', () => {
  it('restores Polish letters and keeps unknown names', () => {
    const known = ['Paweł Wąsek'];

    expect(withKnownSpelling('Pawel Wasek', known)).toBe('Paweł Wąsek');
    expect(withKnownSpelling('Adam Nowak', known)).toBe('Adam Nowak');
  });
});
