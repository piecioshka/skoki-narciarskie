# skoki-narciarskie

@MEMORY.md

## What this is

A public static site with the Ski Jumping World Cup and Continental Cup schedules: next competition with a countdown, season schedule, event program, links to Polish broadcasters and FIS live results. Polish only, URLs included; old `/pl/` and `/en/` addresses are moved by the 404 page (`src/lib/legacy-paths.ts`).

## Layout

- `src/data/seasons/` holds one JSON file per season, validated by `src/lib/schema.ts`
- `src/lib/` holds all logic, with `*.spec.ts` next to the code it tests
- `src/data/continental/` holds the Continental Cup, written by `npm run continental`, `npm run standings` and `npm run results`; its pages under `src/pages/puchar-kontynentalny/` share `src/views/` with the World Cup
- `src/scripts/app.ts` is the only browser script; anything that depends on "now" lives there
- `src/pages/powiadomienia/` holds only the notification switches, `src/pages/alerty/` only the log of shown notifications
- `src/pages/` holds the views, with Polish path segments; `e2e/specs/` drives the built site
- `src/data/programs/` and `src/assets/programs/` hold the gallery of handwritten programs
- `src/data/standings/` is refreshed by `npm run standings`, `src/data/teams/` is edited by hand
- `src/data/results/` holds full results per competition, written by `npm run results`; `src/lib/event-summary.ts` turns them into the summary page of a finished event, and `src/lib/podium.ts` fills the podium the season file lacks
- `src/data/trainings/` holds official training results, also written by `npm run results`
- `src/lib/result-pages.ts` splits results into the pages linked from the event program
- `src/lib/person-cards.ts` builds the hover card of every person; `/osoby.json` carries it to `src/scripts/person-card.ts`
- `.github/workflows/refresh-data.yml` runs `documents`, `results`, `standings`, `continental` and `nations-cup` every hour and commits the data, so they need no manual run
- `tmp/` takes logs, screenshots and throwaway scripts, and is ignored by git

## Conventions

- Code, comments and commit messages in English; README, CONTRIBUTING, UI texts and URLs in Polish
- Dates in UI only as ISO (`YYYY-MM-DD`, `YYYY-MM-DD HH:mm`)
- CSS targets classes only, no inline styles
- Conventional Commits, no `Co-Authored-By`

## Before calling a task done

```bash
npm run ci
```
