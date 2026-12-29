# Rozwój projektu

## Uruchomienie

```bash
nvm use
npm install
npm run dev
```

Serwer deweloperski startuje na pierwszym wolnym porcie od 3000.

## Skrypty

- `npm run dev` - serwer deweloperski Astro
- `npm run build` - statyczny build do `dist/`
- `npm run preview` - podgląd zbudowanej strony
- `npm run typecheck` - `astro check`
- `npm test` - testy jednostkowe (Vitest)
- `npm run e2e` - testy end-to-end (Playwright, headless). Same budują stronę z datą buildu przypiętą przez `BUILD_NOW` (`npm run build:e2e`), bo strona główna i odliczanie pomijają konkursy zakończone przed buildem
- `npm run lint` - ESLint
- `npm run format` / `npm run format:check` - Prettier
- `npm run standings` - pobiera klasyfikację generalną z FIS do `src/data/standings/`
- `npm run results` - czyta PDF-y wyników FIS rozegranych konkursów i treningów do `src/data/results/`, `src/data/continental/results/` i `src/data/trainings/`
- `npm run nations-cup` - pobiera Puchar Narodów z FIS do `src/data/nations-cup/`; `npm run nations-cup -- --all` sprawdza wszystkie sezony, które mają plik klasyfikacji
- `npm run documents` - pobiera z FIS pliki PDF zawodów (program, listy startowe, wyniki, Media Stats) oraz Polaków z opublikowanych list startowych (`polishAthletes`) dla nadchodzących i trwających zawodów; jedne zawody: `npm run documents -- 2026-2027 lillehammer`
- `npm run careers` - pobiera biografie FIS zawodników do `src/data/careers.json` (uruchamiany ręcznie)
- `npm run import-season -- 2025-2026` - importuje zakończony sezon z FIS (zawody, konkursy mężczyzn i mieszane, podia)
- `npm run ci` - wszystko, co uruchamia CI; ten sam skrypt odpala hook `pre-push`

`documents`, `results`, `standings` i `nations-cup` co godzinę (o :17) uruchamia workflow `.github/workflows/refresh-data.yml`: zmiany w `src/data/` sam commituje do `main` i publikuje stronę. Ręcznie odpala się je tylko wtedy, gdy dane są potrzebne od razu albo przebieg workflow się nie udał.

## Architektura

Strona jest w pełni statyczna (Astro, `output: 'static'`). Build nie zna bieżącego czasu, więc wszystko, co zależy od "teraz", liczy mały skrypt w przeglądarce.

- `src/data/seasons/` - dane, jeden plik JSON na sezon
- `src/lib/schema.ts` - schemat Zod sezonu, walidowany przy buildzie i w testach
- `src/lib/time.ts` - przeliczanie czasu lokalnego skoczni na UTC i formatowanie dat
- `src/lib/schedule.ts` - lista konkursów, najbliższy konkurs, fazy (`upcoming`, `today`, `live`, `finished`)
- `src/lib/ics.ts` - kalendarz ICS
- `src/lib/links.ts` - adresy FIS i nadawców
- `src/i18n/` - teksty interfejsu (tylko polskie)
- `src/scripts/app.ts` - skrypt przeglądarkowy: godziny w strefie widza, fazy, odliczanie, motyw, skróty
- `src/scripts/start-alerts.ts` i `src/lib/start-alerts.ts` - powiadomienia przeglądarki o starcie zawodów, dzwonek i przełącznik
- `src/scripts/alert-log.ts` i `src/lib/alert-log.ts` - dziennik pokazanych powiadomień
- `src/views/` - treść stron wspólnych dla obu pucharów (strona główna, terminarz, zawody, klasyfikacja); puchar dostają jako prop
- `src/lib/cups.ts` - przejście na odpowiednik strony w drugim pucharze
- `src/data/continental/` - sezony, klasyfikacje i pełne wyniki Pucharu Kontynentalnego
- `src/pages/` - widoki: strona główna, terminarz sezonu, strona zawodów, endpoint `kalendarz.ics`
- `e2e/specs/` - testy Playwright z podmienionym zegarem
- `src/data/standings/` - klasyfikacja generalna, jeden plik na sezon
- `src/data/nations-cup/` - Puchar Narodów, jeden plik na sezon
- `src/data/teams/` - kadry reprezentacji ze sztabem
- `src/data/programs/` i `src/assets/programs/` - metadane i skany odręcznych programów
- `src/data/results/` i `src/data/trainings/` - pełne wyniki konkursów i treningów
- `scripts/update-standings.ts` - skrypt aktualizujący klasyfikację
- `scripts/update-nations-cup.ts` - skrypt aktualizujący Puchar Narodów

Trasy:

- `/` - najbliższy konkurs i trzy kolejne zawody
- `/[sezon]/` - terminarz sezonu
- `/[sezon]/[zawody]/` - program zawodów
- `/[sezon]/[zawody]/wyniki/[strona]/` - wyniki treningu, kwalifikacji, serii i konkursu (np. `indywidualny-2026-11-28-seria-1`)
- `/[sezon]/[zawody]/podsumowanie/` - podsumowanie zakończonych zawodów
- `/[sezon]/kalendarz.ics` - kalendarz
- `/[sezon]/klasyfikacja/` - klasyfikacja generalna
- `/[sezon]/puchar-narodow/` - Puchar Narodów
- `/[sezon]/galeria/` - galeria odręcznych programów
- `/puchar-kontynentalny/` - Puchar Kontynentalny z tymi samymi podstronami: `[sezon]/`, `[sezon]/[zawody]/`, `[sezon]/[zawody]/wyniki/[strona]/`, `[sezon]/[zawody]/podsumowanie/`, `[sezon]/klasyfikacja/`, `[sezon]/kalendarz.ics`, `kraje/` i `kraje/[kod]/`
- `/turnieje/` i `/turnieje/[slug]/` - lista i profile turniejów
- `/skocznie/` i `/skocznie/[slug]/` - lista (z mapą i grupowaniem według kraju) i profile skoczni
- `/skocznie/porownanie/` - tabela porównania parametrów technicznych wszystkich skoczni (sortowanie po kolumnach, największa wartość w kolumnie pogrubiona)
- `/kraje/` i `/kraje/[kod]/` - reprezentacje, kadry A i B Polski ze sztabem na `/kraje/pol/`
- `/odliczanie/` - odliczanie do najbliższego konkursu na cały ekran
- `/osoby.json` - dane dymków osób
- `/zrodla/` - autorzy zdjęć
- `/zasady/` - zasady skoków ze schematami
- `/powiadomienia/` - przełączniki powiadomień
- `/alerty/` - dziennik pokazanych powiadomień

Strona jest tylko po polsku. Dawne adresy z prefiksem `/pl/` albo `/en/` i angielskimi członami (np. `/pl/2026-2027/standings/`) trafiają na stronę 404, której skrypt (`src/scripts/legacy-redirect.ts`, mapa w `src/lib/legacy-paths.ts`) przenosi je pod nowy adres. Kalendarza ICS to nie dotyczy: subskrypcja starego adresu `calendar.ics` przestaje działać.

## Powiadomienia i alerty

Strona jest statyczna, więc powiadomienie o starcie zawodów pokazuje przeglądarka i tylko wtedy, gdy strona jest otwarta w którejś karcie. Dwie strony mają rozdzielone role:

- `/powiadomienia/` to wyłącznie ustawienia: każdy rodzaj powiadomienia ma wiersz z nazwą, podpowiedzią i przełącznikiem `<button aria-pressed>`. Włączenie prosi o zgodę przeglądarki (`Notification.requestPermission()`); gdy przeglądarka blokuje powiadomienia albo ich nie obsługuje, przełącznik jest wyłączony, a podpowiedź mówi dlaczego. Strona nie pokazuje historii.
- `/alerty/` to wyłącznie dziennik: pokazane powiadomienia od najnowszych, z czasem, rodzajem, treścią i wynikiem (`shown` albo `error`), plus przycisk czyszczenia. Strona nie ma przełączników.
- Obie strony linkują do siebie w pierwszych liniach.
- Dzwonek w górnym pasku jest linkiem do `/powiadomienia/` (dzwonek, gdy powiadomienia są włączone, przekreślony, gdy są wyłączone albo zablokowane; stan także w `aria-label` i `title`). Do dziennika prowadzi zwykły link tekstowy w stopce.

Wybór przełącznika i dziennik trzyma `localStorage` (klucze w `STORAGE_KEYS` w `src/config.ts`); dziennik ma wersjonowany klucz i mieści 200 ostatnich wpisów. Zmiana z innej karty dochodzi przez zdarzenie `storage`.

Powiadomienie wychodzi jedną ścieżką: funkcja `show()` w `src/scripts/start-alerts.ts` pokazuje je i dopisuje wpis do dziennika. Jego ikona to `public/notification-icon.png` (192 px), po zmianie `public/favicon.svg` odtwarzana przez `rsvg-convert -w 192 -h 192 -o public/notification-icon.png public/favicon.svg`. Nowy rodzaj powiadomienia dostaje wartość w `ALERT_KINDS` (`src/lib/alert-log.ts`), etykietę w `alertKinds` w słownikach, własny przełącznik na stronie powiadomień i wychodzi tą samą ścieżką, więc sam trafia do dziennika.

W testach e2e `Notification` podmienia atrapa z `e2e/support/notifications.ts`, bo headless Chromium zawsze zgłasza `denied`.

## Dane sezonu

Plik `src/data/seasons/<sezon>.json`:

- `id` - np. `2026-2027`
- `channels` - słownik kanałów TV (`name`, `options`: serwisy online z linkiem, telewizja naziemna `antenna`, kablowa i satelitarna `pay-tv`)
- `events[]` - zawody:
  - `slug`, `type` (`world-cup` albo `world-championships`), `tags` (`four-hills`, `ski-flying`)
  - `fisEventId` - identyfikator wydarzenia w FIS
  - `city`, `countryCode`, `hillName`, `timeZone` (strefa IANA skoczni)
  - `channels` - klucze z `channels` sezonu: kanały pokazujące zawody
  - `documents` - PDF-y całych zawodów (np. "Event Program"), `officials` - sędziowie i delegaci
  - `competitions[]` - `fisRaceId` (`null` dla treningu), `kind` (`training`, `qualification`, `individual`, `team`, `super-team`, `mixed-team`), `hillSize`, `date`, `time`, `status`, opcjonalnie:
    - `channels` - własna lista kanałów konkursu; bez pola obowiązuje lista zawodów, pusta lista znaczy "bez transmisji"
    - `fisCodex` - kodeks konkursu do wyników na żywo; trening go nie ma, bo FIS prowadzi go pod kodeksem kwalifikacji z tego samego dnia
    - `documents` - PDF-y konkursu (listy startowe, wyniki, Media Stats), wpisywane przez `npm run documents`
    - `polishAthletes` - Polacy z listy startowej FIS; `bib` to numer startowy, w drużynówkach drużyna i zawodnik (np. `7-4`)
    - `results` - podium; w sezonach importowanych z FIS jest w pliku, w bieżącym bierze się z pełnych wyników (`podiumFromResults` w `src/lib/podium.ts`)

`date` i `time` są w czasie lokalnym skoczni. `time: null` oznacza, że godzina nie jest jeszcze znana; strona pokazuje wtedy samą datę. `status` przyjmuje `scheduled`, `cancelled` albo `moved`.

Linki do wyników powstają z `fisRaceId`, więc nie wpisuje się ich ręcznie. Trening ma własny wiersz z `fisRaceId: null`; PDF "Results Training" `npm run documents` przypina do treningu z tego samego dnia, więc bez tego wiersza ląduje przy kwalifikacjach, a wyniki treningu nie dostają strony.

## Aktualizacja danych

Źródłem prawdy jest kalendarz FIS:

- lista zawodów: `https://www.fis-ski.com/DB/ski-jumping/calendar-results.html` (sezon, kategoria `WC` albo `WSC`, mężczyźni)
- strona zawodów: `event-details.html?sectorcode=JP&eventid=<fisEventId>&seasoncode=<rok>` z listą konkursów i ich `raceid`
- godziny startu: PDF "Event Program" na stronie zawodów, sekcja "Event schedule (LOC times)"

Po zmianie pliku sezonu uruchom `npm test` (walidacja schematu) i `npm run build`.

## Sezony archiwalne

`npm run import-season -- <sezon>` pobiera z FIS kalendarz Pucharu Świata mężczyzn, strony zawodów i wyniki, a potem zapisuje plik sezonu z podium każdego konkursu (`results`). Kwalifikacje są pomijane. FIS po około 50 szybkich zapytaniach odpowiada kodem 429, więc skrypt robi jedno zapytanie na 3 sekundy, a odpowiedzi zapisuje w `tmp/fis-cache/` (ponowne uruchomienie nie kosztuje zapytań).

Importowane sezony nie mają rozmiaru skoczni ani jej nazwy (FIS podaje tylko typ: normalna, duża, mamucia), stąd `hillSize: null`, `hillType` i `hillName: null`. Nazwa skoczni na stronie pochodzi wtedy z `src/data/hills.json`. Drugie zawody w tej samej miejscowości w jednym sezonie dostają slug z numerem, np. `planica-2`.

## Puchar Kontynentalny

`npm run continental` odświeża bieżący sezon w `src/data/continental/seasons/<sezon>.json`: kalendarz, godziny, dokumenty, podia i Polaków z numerami startowymi. Format pliku jest ten sam co w Pucharze Świata, z polem `cup: "continental-cup"`. Zawody zakończone ponad trzy dni temu, które mają komplet podiów, zostają bez zmian i nie kosztują zapytań. Co godzinę robi to workflow `refresh-data.yml`.

`npm run continental -- <sezon>` pobiera cały starszy sezon (jedno zapytanie na 3 sekundy, strony w `tmp/fis-cache/`). Plików nie edytuje się ręcznie: cały sezon pochodzi z FIS, a pisownię miast i strefy czasowe poprawia `src/lib/fis-continental.ts`.

Górny pasek pokazuje tylko działy wybranego pucharu (`navOf` w `src/lib/routes.ts`, pole `cups`): Skocznie, Turnieje, Galeria i Zasady są tylko w Pucharze Świata. Reprezentacje mają oba puchary; w Kontynentalnym są bez kadr, trenerów, trofeów i podiów, bo te dane dotyczą Pucharu Świata.

Pełne wyniki konkursów skok po skoku zapisuje `npm run results` do `src/data/continental/results/<sezon>/`. Mają je tylko sezony, których plik zawiera adresy dokumentów FIS, czyli od 2026-2027; sezony importowane wstecz mają same podia.

Podsumowanie zawodów ma ten sam widok co w Pucharze Świata (`src/views/SummaryView.astro`). Klasyfikację generalną i Puchar Narodów po konkursie liczy `src/lib/cup-points.ts` z pełnych wyników, bo układ PDF-ów FIS z klasyfikacją zmienia się w trakcie sezonu. Lato (maj-październik) i zima mają osobne klasyfikacje, tak jak w FIS. Konkurs bez pełnych wyników przerywa liczenie, więc późniejsze zawody tego okresu nie pokażą tabel, dopóki brakujące wyniki się nie pojawią.

Puchar Kontynentalny nie ma wyników treningów, plakatu z odliczaniem, powiadomień ani nadawców. Nazwę skoczni pokazuje tylko wtedy, gdy `hills.json` ma w tym mieście skocznię tego samego typu (normalna albo duża).

## Dodanie sezonu

1. Utwórz `src/data/seasons/<sezon>.json` według opisu wyżej.
2. Najnowszy sezon (największe `id`) staje się domyślny na stronie głównej.
3. Gdy sezonów jest więcej niż jeden, terminarz sam pokazuje przełącznik sezonu.

## Klasyfikacja generalna

`npm run standings` pobiera z FIS tabele Pucharu Świata i Pucharu Kontynentalnego mężczyzn i zapisuje je do `src/data/standings/<sezon>.json` i `src/data/continental/standings/<sezon>.json` (domyślnie najnowszy sezon, inny podaje się argumentem: `npm run standings -- 2025-2026`). Co godzinę robi to workflow `refresh-data.yml`. Zanim sezon się zacznie, strona pokazuje końcową tabelę poprzedniego sezonu.

Nad tabelą stoją tagi krajów (`src/scripts/nation-filter.ts`): wciśnięte zostawiają w tabeli tylko zawodników tych krajów, a wybór jest pamiętany w `localStorage` między sezonami. Kolumna "Wiek" liczy lata z daty urodzenia (`getBirthDate` w `src/lib/people.ts`): w trwającym sezonie na dziś (skrypt strony przelicza je w przeglądarce), w zakończonym na 31 marca, czyli koniec sezonu. Gdy znany jest tylko rok urodzenia, wiek ma znak `~`. Data urodzenia jest w podpowiedzi komórki i w dymku, a kolumna znika na wąskim ekranie. Tabelę sortuje się kliknięciem w nagłówek "Miejsce" albo "Wiek" (`src/scripts/table-sort.ts`, komponent `SortButton`): wiersz niesie wartość kolumny w `data-sort-<klucz>`, a wiersze bez wartości zostają na końcu.

## Puchar Narodów

`npm run nations-cup` pobiera z FIS Puchar Narodów Pucharu Świata mężczyzn (`cupcode=NC-WC`) i zapisuje go do `src/data/nations-cup/<sezon>.json` (domyślnie najnowszy sezon, inny podaje się argumentem). Co godzinę robi to workflow `refresh-data.yml`. `npm run nations-cup -- --all` sprawdza wszystkie sezony z `src/data/standings/` przez cache w `tmp/fis-cache/`. FIS publikuje Puchar Narodów od sezonu 2018/2019. Gdy strona FIS pokazuje inny puchar, skrypt nie zapisuje pliku, więc starsze sezony nie mają stron; wyjątkiem jest najnowszy sezon, który przed pierwszym konkursem dostaje plik z pustym `rows` i `updatedAt: null`. Oba skrypty (`standings` i `nations-cup`) nigdy nie zastępują zapisanych wierszy pustą tabelą i nie zmieniają pliku, gdy tabela się nie zmieniła, więc `updatedAt` to dzień ostatniej zmiany.

## Kadry

`src/data/teams/<sezon>.json` zawiera kadry A i B ze sztabem według strony PZN. Pole `url` dostają tylko osoby, których stronę (Wikipedia) udało się potwierdzić.

## Sędziowie

Pole `officials` wydarzenia w pliku sezonu: `role` (`technical-delegate`, `technical-delegate-assistant`, `judge`), `name`, `nation` (trzyliterowy kod FIS). Dane są w PDF-ach "Event Program" FIS, zwykle na kilka tygodni przed zawodami.

## Skocznie

`src/data/hills.json` zawiera parametry, oficjalny rekord mężczyzn i ciekawostki każdej skoczni. Skocznia jest przypisana do zawodów polem `eventSlug`, więc te same dane obsługują kolejne sezony. Wartości niepotwierdzone w źródle mają `null` i nie są pokazywane.

## Turnieje

`src/data/tournaments.json` opisuje turnieje rozgrywane w ramach Pucharu Świata: `status` (`active`, `paused`, `ended`), gospodarzy, zasady, nagrody, podium ostatnich edycji i pole `events` z listą zawodów turnieju w danym sezonie (`{ "2026-2027": ["oberstdorf", ...] }`). Po sezonie dopisz nową edycję do `winners`, a przy nowym sezonie uzupełnij `events`. Miejsce na podium bez `name` oznacza reprezentację kraju.

## Zdjęcia i portrety

Zdjęcia pochodzą z Wikimedia Commons i są na wolnych licencjach; wyjątkiem są portrety zawodników z FIS (opis niżej). Autor, licencja i adres źródła są zapisane przy każdym pliku, a strona `/zrodla/` wypisuje je wszystkie.

- skocznie: `src/assets/hills/`, opis w polu `photo` w `src/data/hills.json`
- turnieje: `src/assets/tournaments/`, pole `photo` w `src/data/tournaments.json`; bez zdjęcia pokazywany jest rysowany baner
- zawody: `src/assets/events/`, opis w `src/data/event-photos.json` pod slugiem zawodów (`file`, podpis `caption`, autor, licencja, adres źródła). To zdjęcie z konkursu rozegranego w tym miejscu, zwykle z wcześniejszej edycji, dlatego podpis mówi, z którego roku; pokazuje je strona zawodów każdego sezonu i podsumowanie. Zawody bez wpisu nie mają zdjęcia
- osoby: `src/assets/people/`, indeks w `src/data/avatars.json` pod kluczem z nazwiska bez znaków diakrytycznych (`piotr zyla`); osoba bez zdjęcia dostaje kółko z inicjałami

Portret z Commons trafia do indeksu tylko wtedy, gdy krótki opis hasła w Wikipedii potwierdza, że chodzi o skoczka albo trenera, żeby nie pokazać imiennika. Pewne jest też dopasowanie po numerze FIS: Wikidata trzyma go we właściwości P2775 (to samo `competitorId`), razem ze zdjęciem (P18) i datą urodzenia (P569). Ujęcia z daleka i zdjęcia grupowe się pomija, a resztę kadruje do twarzy.

Zawodnik bez zdjęcia na Commons dostaje portret z FIS: `https://www.fis-ski.com/DB/general/load-competitor-picture/<competitorId>.html`, w indeksie z autorem "FIS", licencją "© FIS" i biografią FIS jako źródłem. FIS dla osoby bez zdjęcia zwraca zaślepkę (sylwetkę) o rozmiarze dokładnie 6250 B, PNG albo JPEG; takich plików się nie dodaje.

Klucz osoby nie rozróżnia transliteracji: `Hoerl` i `Hörl` albo `Haare` i `Håre` trafiają na ten sam portret (`toLooseKey` w `src/lib/people.ts`).

## Dymek osoby

Najechanie kursorem na osobę z portretem (albo fokus klawiaturą na jej linku) pokazuje dymek: większe zdjęcie, kraj, datę urodzenia, klub i osiągnięcia. `Esc` go chowa.

- dane składa `src/lib/person-cards.ts` z klasyfikacji obu pucharów, `careers.json`, turniejów, kadr i trenerów, raz na język
- trafiają do jednego pliku, `/osoby.json` (`src/pages/osoby.json.ts`), który skrypt strony pobiera dopiero przy pierwszym najechaniu
- `src/scripts/person-card.ts` wiąże dymek z każdym elementem `data-person` (dodaje go komponent `Avatar`); nowe miejsce z portretem dostaje dymek bez dodatkowej pracy
- dymek to popover pozycjonowany przez CSS anchor positioning (`.person-card` w `global.css`), bez liczenia pozycji w JS; przeglądarka bez tej funkcji po prostu go nie pokazuje

## Reprezentacje

Strony `/kraje/` i `/kraje/[kod]/` nie mają własnych danych: `src/lib/nations.ts` sumuje punkty z plików klasyfikacji (od 2000/2001), liczy Kryształowe Kule, zwycięstwa w turniejach oraz zwycięstwa, podia i wyniki drużynowe z zaimportowanych sezonów. Lista krajów jest ponumerowana według punktów i sortuje się po miejscu, Kryształowych Kulach i punktach (pierwsze kliknięcie w kule albo punkty daje największe wartości na górze).

## Mapy

Mapy rysuje Leaflet na kafelkach OpenStreetMap (`src/scripts/map.ts`). Współrzędne skoczni są w `src/data/hills.json` (`lat`, `lon`); zawody bez danych skoczni nie trafiają na mapę terminarza, a ich strona nie ma mapy. Strona zawodów pokazuje jeden punkt: główną skocznię zawodów (`hillOfEvent`).

## Wyniki i podsumowanie zawodów

`npm run results` pobiera PDF-y FIS każdego rozegranego konkursu sezonu ("Official Results", "Qualification Results" oraz klasyfikację generalną i Puchar Narodów po konkursie), czyta je przez `pdftotext -layout` (pakiet poppler: `brew install poppler`) i zapisuje pełne wyniki do `src/data/results/<sezon>/<fisRaceId>.json`: odległości, noty pięciu sędziów, wiatr, belkę, dyskwalifikacje. Konkurs jest czytany ponownie tylko wtedy, gdy FIS podmieni PDF. Skrypt chodzi co godzinę w GitHub Actions, po `npm run documents` i `npm run continental`, które dostarczają adresy PDF-ów. Dla Pucharu Kontynentalnego zapisuje same wyniki, bez klasyfikacji po konkursie.

- parsery są w `src/lib/fis-results.ts`; `pdftotext` przesuwa miejsce, nazwisko i skoki zawodnika między liniami, dlatego parser szuka tokenów w bloku zawodnika, a nie stałych kolumn. W PDF-ach Pucharu Kontynentalnego numer startowy stoi linię pod nazwiskiem, więc `withBibsAtNames` najpierw go przenosi; gwiazdka przed odległością oznacza upadek. Testy czytają wycinki prawdziwych PDF-ów z `src/lib/fixtures/`
- wyniki oficjalnego treningu (PDF "Results Training") ten sam skrypt zapisuje do `src/data/trainings/<sezon>/<zawody>-<data>.json`. Parser `src/lib/fis-training.ts` czyta `pdftotext -tsv`, czyli słowa z położeniem na stronie. W części PDF-ów FIS podaje tylko pierwszą serię
- strony `/[sezon]/[zawody]/wyniki/[strona]/` mają wyniki każdego treningu, kwalifikacji, każdej serii i całego konkursu; powstają z tych plików (`src/lib/result-pages.ts`), a program zawodów do nich linkuje
- strona `/[sezon]/[zawody]/podsumowanie/` powstaje dla zawodów, których każdy rozegrany konkurs ma plik wyników (`hasEventSummary`), i wtedy strona zawodów dostaje przycisk "Podsumowanie zawodów"
- treść liczy `src/lib/event-summary.ts`: podia, miejsca Polaków (także w kwalifikacjach), drużyny z II serii konkursów drużynowych, zmiany w klasyfikacji generalnej i Pucharze Narodów względem stanu sprzed zawodów, wpadki, najwyższe noty sędziów, najdłuższe skoki, największe awanse i spadki w serii finałowej, najmłodszy i najstarszy zawodnik z punktami
- wpadka to zawodnik z czołowej dziesiątki klasyfikacji generalnej sprzed zawodów (przed pierwszymi zawodami sezonu: z końcowej tabeli poprzedniego), który odpadł w kwalifikacjach albo nie wszedł do serii finałowej, oraz każdy, kto po pierwszej serii był w czołowej szóstce i spadł o co najmniej 8 miejsc
- teksty strony są w `src/i18n/summary.ts`; powody dyskwalifikacji FIS podaje po angielsku, tłumaczenia dopisuje się w `REASONS`
- strona pokazuje zdjęcie z zawodów (`src/data/event-photos.json`), a gdy go nie ma, zdjęcie skoczni
- podium konkursów bieżącego sezonu na stronie zawodów, w tabeli zwycięzców z poprzednich lat, na stronach reprezentacji i w dymkach osób bierze się z tych samych plików wyników (`src/lib/podium.ts`)

## Kariery, trenerzy i składy

- `npm run careers` pobiera biografię FIS każdego zawodnika obu pucharów (klasyfikacje, wyniki konkursów, polskie listy startowe) i zapisuje do `src/data/careers.json` zwycięstwa i podia w konkursach indywidualnych PŚ, datę urodzenia i klub. To ponad 1100 zapytań w odstępach 3 s, więc pierwszy przebieg trwa ok. godziny; kolejne korzystają z `tmp/fis-cache/`. `npm run careers -- --missing` pobiera tylko zawodników, których w pliku jeszcze nie ma.
- `src/data/people.json` trzyma daty urodzenia z Wikidata, pod tym samym kluczem co portrety: osób bez biografii FIS w danych (trenerzy, sztab, dawni zwycięzcy turniejów) oraz zawodników, którym FIS podaje tylko rok urodzenia. Pełna data z FIS ma pierwszeństwo, a data z Wikidata trafia do pliku tylko wtedy, gdy zgadza się z rokiem z FIS. Sam rok 1970 albo 1900 w biografii FIS oznacza brak daty, więc `parseProfile` go pomija.
- `src/data/coaches.json` to trenerzy główni reprezentacji jako kadencje pełnych sezonów (`from`, `to`); sezon należy do trenera, który go zaczynał. Sezony bez pewnego źródła zostają bez wpisu.
- `src/data/teams/<sezon>.json` trzyma kadry wszystkich krajów pod kluczem `nations` (kod FIS). Grupa może mieć własną nazwę (`name`), inaczej dostaje ogólną etykietę według `id` (`a`, `b`, `national`).

## Zasady

Treść strony z zasadami jest w `src/i18n/rules.ts`, a schematy (przekrój skoczni, wzór noty, noty sędziów, wiatr) są rysowane w `src/pages/zasady/index.astro` jako SVG i HTML stylowane klasami.

## Galeria odręcznych programów

Skan trafia do `src/assets/programs/<sezon>/<RRRR-MM-DD>-<slug>.png`, a wpis do `src/data/programs/<sezon>.json`: `file`, `receivedAt`, `eventSlug` (slug zawodów albo `null` dla programu całego sezonu), `sourceUrl`, `description`. Astro sam robi miniaturę i wersję do podglądu. Program przypisany do zawodów pokazuje się też na ich stronie.

## Baner

Źródłem banera jest `docs/banner.svg`. Po zmianie wygeneruj z niego oba pliki:

```bash
rsvg-convert -w 1200 -h 630 -o public/og-image.png docs/banner.svg
rsvg-convert -w 2560 -h 1280 -o docs/banner.png docs/banner.svg
```

## Wdrożenie

Workflow `.github/workflows/pages.yml` buduje stronę i publikuje `dist/` na GitHub Pages po każdym pushu do `main`. Ścieżkę bazową i adres strony przekazują zmienne `BASE_PATH` i `SITE_URL`.

## Konwencje

- kod, komentarze i commity po angielsku, commity w stylu Conventional Commits
- daty w interfejsie wyłącznie w formacie ISO (`YYYY-MM-DD`, `YYYY-MM-DD HH:mm`)
- CSS celuje w klasy, bez stylów inline
- pliki tymczasowe tylko w `tmp/`
