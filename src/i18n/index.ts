import type {
  CompetitionKind,
  Cup,
  EventTag,
  OfficialRole,
  SeasonEvent,
  StaffRole,
} from '../lib/schema';
import type { AlertKind, AlertOutcome } from '../lib/alert-log';
import type { StartAlertsState } from '../lib/start-alerts';
import type { Phase } from '../lib/timing';

interface Dictionary {
  siteName: string;
  ogImageAlt: string;
  siteDescription: string;
  cups: Record<Cup, string>;
  cupSwitch: string;
  continentalDescription: string;
  skipToContent: string;
  navSchedule: string;
  navStandings: string;
  navTeam: string;
  navGallery: string;
  mainNav: string;
  shortcutStandings: string;
  shortcutTeam: string;
  shortcutGallery: string;
  galleryTitle: (season: string) => string;
  galleryLead: string;
  galleryAuthor: string;
  seasonProgram: string;
  handwrittenProgram: string;
  openFullSize: string;
  added: string;
  standingsTitle: (season: string) => string;
  standingsLeads: Record<Cup, string>;
  standingsEmpty: string;
  standingsUpdated: string;
  standingsSource: string;
  nationsCupTitle: (season: string) => string;
  nationsCupLead: string;
  nationsCupNotStarted: string;
  filterByNation: string;
  rank: string;
  athlete: string;
  country: string;
  points: string;
  teamTitle: (season: string) => string;
  teamLead: string;
  teamNames: Record<string, string>;
  athletes: string;
  staff: string;
  staffRoles: Record<StaffRole, string>;
  teamSource: string;
  verified: string;
  hillSection: string;
  hillRecord: string;
  hillKPoint: string;
  hillHs: string;
  hillInrun: string;
  hillTakeoff: string;
  hillLanding: string;
  hillOpened: string;
  hillRebuilt: string;
  hillCapacity: string;
  hillSource: string;
  about: string;
  otherSeasons: string;
  navTournaments: string;
  shortcutTournaments: string;
  tournamentsTitle: string;
  tournamentsLead: string;
  tournamentStatuses: Record<'active' | 'paused' | 'ended', string>;
  tournamentSince: string;
  tournamentHosts: string;
  tournamentFormat: string;
  tournamentPrize: string;
  tournamentWinners: string;
  tournamentInSeason: (season: string) => string;
  tournamentSource: string;
  edition: string;
  placeLabels: [string, string, string];
  partOf: string;
  hillTypes: Record<'normal' | 'large' | 'flying', string>;
  podium: string;
  navHills: string;
  shortcutHills: string;
  hillsTitle: string;
  hillsLead: string;
  hillsCompareLink: string;
  hillsCompareTitle: string;
  hillsCompareLead: string;
  compareColumns: {
    hill: string;
    type: string;
    kPoint: string;
    hillSize: string;
    inrun: string;
    takeoff: string;
    landing: string;
    record: string;
    opened: string;
    rebuilt: string;
    capacity: string;
  };
  hillCategories: Record<'normal' | 'large' | 'flying', string>;
  compareTop: string;
  compareMissing: string;
  hillLocation: string;
  tocTitle: string;
  hillsMap: string;
  eventsMap: string;
  groupByCountry: string;
  hillProfile: string;
  hillCompetitions: string;
  hillTournaments: string;
  winner: string;
  photoBy: string;
  creditsTitle: string;
  creditsLead: string;
  photo: string;
  author: string;
  license: string;
  nationsTitle: string;
  squadBySeason: string;
  squadLeads: Record<Cup, string>;
  chooseSeason: string;
  overallRank: string;
  groupByContinent: string;
  continents: Record<'europe' | 'asia' | 'north-america', string>;
  shortcutNations: string;
  nationsLead: (range: string, cup: Cup) => string;
  nationLead: (range: string, cup: Cup) => string;
  overallWins: string;
  crystalGlobes: string;
  seasonsCount: string;
  bestRank: string;
  competitionWins: string;
  bestOverallRank: string;
  worldCupPoints: string;
  bestContinentalRank: string;
  continentalCupPoints: string;
  born: string;
  age: string;
  sort: string;
  /** Explains the age column of a finished season. */
  ageAtSeasonEnd: string;
  ageToday: string;
  club: string;
  competitionWinsNote: () => string;
  trophies: string;
  teamResults: string;
  teamResultsNote: (range: string) => string;
  medal: string;
  /** Names of the medals for places 1, 2 and 3. */
  medalNames: [string, string, string];
  pastWinners: string;
  pastIndividual: string;
  pastTeam: string;
  officials: string;
  polishAthletes: string;
  startNumber: string;
  startNumberShort: string;
  officialRoles: Record<OfficialRole, string>;
  switchTheme: string;
  repository: string;
  shortcutsButton: string;
  nextCompetition: string;
  upcomingEvents: string;
  fullSchedule: string;
  seasonOver: string;
  scheduleTitle: (season: string) => string;
  scheduleLeads: Record<Cup, string>;
  season: string;
  watch: string;
  broadcastUnknown: string;
  broadcastNone: string;
  watchOptions: string;
  watchAntenna: string;
  watchPayTv: string;
  watchFree: string;
  liveResults: string;
  results: string;
  qualificationResults: string;
  eventPage: string;
  fisEventPage: string;
  /** FIS attachment labels; an unknown label is shown as FIS wrote it. */
  documentLabels: Record<string, string>;
  program: string;
  /** Names of the days of the week, starting with Sunday. */
  weekdays: readonly string[];
  timeUnknown: string;
  timeZoneNote: string;
  addToCalendar: string;
  backToSchedule: string;
  hill: string;
  kinds: Record<CompetitionKind, string>;
  tags: Record<EventTag, string>;
  types: Record<SeasonEvent['type'], string>;
  phases: Record<Phase, string>;
  statuses: { cancelled: string; moved: string };
  countdownUnits: {
    /** Polish needs "dzień" for one day and "dni" for more. */
    days: (count: number) => string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  startsIn: string;
  startAlertTitle: string;
  startAlertBody: string;
  notificationsTitle: string;
  notificationsLead: string;
  notificationsToAlerts: string;
  /** Name and state of the notifications page, for the top bar bell. */
  notificationsLabels: Record<StartAlertsState, string>;
  startAlertsName: string;
  startAlertsHints: Record<StartAlertsState, string>;
  switchOn: string;
  switchOff: string;
  alertsTitle: string;
  alertsLead: string;
  alertsToNotifications: string;
  alertsEmpty: string;
  alertsClear: string;
  alertKinds: Record<AlertKind, string>;
  alertOutcomes: Record<AlertOutcome, string>;
  posterTitle: string;
  posterLead: string;
  posterOpen: string;
  posterFormat: string;
  posterFormats: { wide: string; story: string };
  posterUnits: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  posterLive: string;
  posterToday: string;
  posterRecord: string;
  posterStartsAt: string;
  posterExport: {
    image: string;
    imageBusy: string;
    copy: string;
    copyBusy: string;
    copied: string;
    copyFailed: string;
    copyUnsupported: string;
    video: string;
    videoBusy: string;
    done: string;
    failed: string;
    unsupported: string;
  };
  notFoundTitle: string;
  notFoundLead: string;
  goHome: string;
  shortcutsTitle: string;
  shortcutsClose: string;
  shortcuts: {
    help: string;
    theme: string;
    home: string;
    schedule: string;
  };
}

const CUP_GENITIVE: Record<Cup, string> = {
  'world-cup': 'Pucharu Świata',
  'continental-cup': 'Pucharu Kontynentalnego',
};

export const dict: Dictionary = {
  siteName: 'Skoki narciarskie',
  ogImageAlt:
    'Skoki narciarskie: terminarz Pucharu Świata, transmisje i wyniki',
  cups: {
    'world-cup': 'Puchar Świata',
    'continental-cup': 'Puchar Kontynentalny',
  },
  cupSwitch: 'Wybierz puchar',
  continentalDescription:
    'Puchar Kontynentalny w skokach narciarskich: daty i godziny konkursów, Polacy na listach startowych, wyniki i klasyfikacja generalna.',
  siteDescription:
    'Terminarz Pucharu Świata w skokach narciarskich: daty i godziny konkursów, linki do transmisji i wyników na żywo.',
  skipToContent: 'Przejdź do treści',
  navSchedule: 'Terminarz',
  navStandings: 'Klasyfikacja',
  navTeam: 'Kadra',
  navGallery: 'Galeria',
  mainNav: 'Nawigacja główna',
  shortcutStandings: 'Klasyfikacja generalna',
  shortcutTeam: 'Kadra Polski',
  shortcutGallery: 'Galeria programów',
  galleryTitle: (season) => `Odręczne programy sezonu ${season}`,
  galleryLead:
    'Programy zawodów rysowane odręcznie na każdy weekend Pucharu Świata.',
  galleryAuthor: 'Autor programów',
  seasonProgram: 'Program sezonu',
  handwrittenProgram: 'Odręczny program',
  openFullSize: 'Otwórz w pełnym rozmiarze',
  added: 'Dodano',
  standingsTitle: (season) => `Klasyfikacja generalna ${season}`,
  standingsLeads: {
    'world-cup': 'Puchar Świata mężczyzn.',
    'continental-cup':
      'Puchar Kontynentalny mężczyzn, razem z konkursami letnimi.',
  },
  standingsEmpty:
    'Sezon jeszcze się nie zaczął. Klasyfikacja pojawi się po pierwszym konkursie.',
  standingsUpdated: 'Stan na',
  standingsSource: 'Źródło: FIS',
  nationsCupTitle: (season) => `Puchar Narodów ${season}`,
  nationsCupLead:
    'Oficjalna klasyfikacja drużynowa FIS: punkty wszystkich zawodników danego kraju w Pucharze Świata mężczyzn, razem z konkursami drużynowymi.',
  nationsCupNotStarted:
    'Sezon jeszcze się nie zaczął. Puchar Narodów pojawi się po pierwszym konkursie.',
  filterByNation: 'Filtruj według kraju',
  rank: 'Miejsce',
  athlete: 'Zawodnik',
  country: 'Kraj',
  points: 'Punkty',
  teamTitle: (season) => `Kadra ${season}`.trim(),
  teamLead: 'Kadry narodowe mężczyzn i ich sztab szkoleniowy.',
  teamNames: {
    a: 'Kadra narodowa A',
    b: 'Kadra narodowa B',
    national: 'Kadra narodowa',
  },
  athletes: 'Zawodnicy',
  staff: 'Sztab szkoleniowy',
  staffRoles: {
    'head-coach': 'Trener główny',
    'assistant-coach': 'Asystent trenera',
    'service-technician': 'Serwismen',
    physiotherapist: 'Fizjoterapeuta',
    'team-manager': 'Kierownik drużyny',
  },
  teamSource: 'Źródło składu',
  verified: 'Sprawdzono',
  hillSection: 'Skocznia',
  hillRecord: 'Rekord skoczni',
  hillKPoint: 'Punkt konstrukcyjny (K)',
  hillHs: 'Rozmiar skoczni (HS)',
  hillInrun: 'Długość najazdu',
  hillTakeoff: 'Kąt progu',
  hillLanding: 'Kąt zeskoku',
  hillOpened: 'Rok otwarcia',
  hillRebuilt: 'Ostatnia przebudowa',
  hillCapacity: 'Pojemność trybun',
  hillSource: 'Źródło: skisprungschanzen.com',
  about: 'ok.',
  otherSeasons: 'Sezony',
  navTournaments: 'Turnieje',
  shortcutTournaments: 'Turnieje',
  tournamentsTitle: 'Turnieje w Pucharze Świata',
  tournamentsLead:
    'Cykle rozgrywane w ramach Pucharu Świata, z własną klasyfikacją i nagrodami.',
  tournamentStatuses: {
    active: 'Rozgrywany',
    paused: 'Zawieszony',
    ended: 'Nierozgrywany',
  },
  tournamentSince: 'Pierwsza edycja',
  tournamentHosts: 'Skocznie',
  tournamentFormat: 'Zasady',
  tournamentPrize: 'Nagrody',
  tournamentWinners: 'Wszystkie edycje',
  tournamentInSeason: (season) => `W sezonie ${season}`,
  tournamentSource: 'Źródło: Wikipedia',
  edition: 'Edycja',
  placeLabels: ['1. miejsce', '2. miejsce', '3. miejsce'],
  partOf: 'Część turnieju',
  hillTypes: {
    normal: 'skocznia normalna',
    large: 'skocznia duża',
    flying: 'skocznia mamucia',
  },
  podium: 'Podium',
  navHills: 'Skocznie',
  shortcutHills: 'Skocznie',
  hillsTitle: 'Skocznie Pucharu Świata',
  hillLocation: 'Lokalizacja',
  tocTitle: 'Na tej stronie',
  hillsMap: 'Mapa skoczni',
  eventsMap: 'Mapa zawodów',
  groupByCountry: 'Grupuj według kraju',
  hillsLead: 'Obiekty z kalendarza: parametry, rekordy i rozegrane konkursy.',
  hillsCompareLink: 'Porównaj skocznie',
  hillsCompareTitle: 'Porównanie skoczni',
  hillsCompareLead:
    'Parametry techniczne wszystkich skoczni w jednej tabeli. Kliknij nagłówek kolumny, aby posortować; pogrubiona wartość jest największa w kolumnie.',
  compareColumns: {
    hill: 'Skocznia',
    type: 'Typ',
    kPoint: 'Punkt K (m)',
    hillSize: 'HS (m)',
    inrun: 'Najazd (m)',
    takeoff: 'Kąt progu (°)',
    landing: 'Kąt zeskoku (°)',
    record: 'Rekord (m)',
    opened: 'Otwarta',
    rebuilt: 'Przebudowa',
    capacity: 'Trybuny',
  },
  hillCategories: { normal: 'normalna', large: 'duża', flying: 'mamucia' },
  compareTop: 'największa wartość w kolumnie',
  compareMissing: 'brak danych',
  hillProfile: 'Profil skoczni',
  hillCompetitions: 'Konkursy na tej skoczni',
  hillTournaments: 'Turnieje',
  winner: 'Zwycięzca',
  photoBy: 'Zdjęcie',
  creditsTitle: 'Autorzy zdjęć',
  creditsLead:
    'Zdjęcia pochodzą z Wikimedia Commons i są używane na wolnych licencjach. Część portretów jest przycięta do twarzy. Wyjątkiem są portrety zawodników z serwisu FIS, oznaczone © FIS.',
  photo: 'Zdjęcie',
  author: 'Autor',
  license: 'Licencja',
  nationsTitle: 'Reprezentacje',
  squadBySeason: 'Kadra',
  squadLeads: {
    'world-cup':
      'Zawodnicy, którzy w wybranym sezonie zdobyli punkty Pucharu Świata.',
    'continental-cup':
      'Zawodnicy, którzy w wybranym sezonie zdobyli punkty Pucharu Kontynentalnego.',
  },
  chooseSeason: 'Sezon',
  overallRank: 'Miejsce w klasyfikacji',
  groupByContinent: 'Grupuj według kontynentu',
  continents: {
    europe: 'Europa',
    asia: 'Azja',
    'north-america': 'Ameryka Północna',
  },
  shortcutNations: 'Reprezentacje',
  nationsLead: (range, cup) =>
    `Punkty ${CUP_GENITIVE[cup]} zdobyte przez zawodników każdego kraju w sezonach ${range}.`,
  nationLead: (range, cup) =>
    `Punkty z klasyfikacji generalnej ${CUP_GENITIVE[cup]} zsumowane z sezonów ${range}.`,
  overallWins: 'Zwycięstwa w klasyfikacji',
  crystalGlobes: 'Kryształowe Kule',
  seasonsCount: 'Sezony',
  bestRank: 'Najlepsze miejsce',
  competitionWins: 'Zwycięstwa / podia',
  bestOverallRank: 'Najlepsze miejsce w PŚ',
  worldCupPoints: 'Punkty PŚ',
  bestContinentalRank: 'Najlepsze miejsce w PK',
  continentalCupPoints: 'Punkty PK',
  born: 'Data urodzenia',
  age: 'Wiek',
  sort: 'Sortuj',
  ageAtSeasonEnd: 'Wiek na koniec sezonu',
  ageToday: 'Wiek dzisiaj',
  club: 'Klub',
  competitionWinsNote: () =>
    'Zwycięstwa i podia to konkursy indywidualne Pucharu Świata w całej karierze, według FIS.',
  trophies: 'Trofea',
  teamResults: 'Wyniki drużyny',
  teamResultsNote: (range) =>
    `Miejsca na podium konkursów drużynowych w sezonach ${range}.`,
  medal: 'Medal',
  medalNames: ['Złoty medal', 'Srebrny medal', 'Brązowy medal'],
  pastWinners: 'Ostatni zwycięzcy',
  pastIndividual: 'Konkursy indywidualne',
  pastTeam: 'Konkursy drużynowe',
  officials: 'Sędziowie i delegaci',
  polishAthletes: 'Polacy na liście startowej',
  startNumber: 'Numer startowy',
  startNumberShort: 'nr',
  officialRoles: {
    'technical-delegate': 'Delegat techniczny FIS',
    'technical-delegate-assistant': 'Asystent delegata technicznego',
    judge: 'Sędzia',
  },
  switchTheme: 'Przełącz motyw',
  repository: 'Repozytorium na GitHubie',
  shortcutsButton: 'Skróty klawiaturowe',
  nextCompetition: 'Najbliższy konkurs',
  upcomingEvents: 'Kolejne zawody',
  fullSchedule: 'Cały terminarz',
  seasonOver: 'Sezon zakończony. Wszystkie konkursy znajdziesz w terminarzu.',
  scheduleTitle: (season) => `Terminarz sezonu ${season}`,
  scheduleLeads: {
    'world-cup': 'Puchar Świata mężczyzn i Mistrzostwa Świata.',
    'continental-cup':
      'Puchar Kontynentalny mężczyzn, razem z konkursami letnimi.',
  },
  season: 'Sezon',
  watch: 'Transmisja',
  broadcastUnknown: 'Nadawca nie jest jeszcze znany',
  broadcastNone: 'Bez transmisji w telewizji',
  watchOptions: 'Gdzie obejrzeć',
  watchAntenna: 'Telewizja naziemna',
  watchPayTv: 'Telewizja kablowa i satelitarna',
  watchFree: 'bezpłatnie',
  liveResults: 'Wyniki na żywo',
  results: 'Wyniki oficjalne (HTML)',
  qualificationResults: 'Wyniki kwalifikacji (HTML)',
  eventPage: 'Program zawodów',
  fisEventPage: 'Strona zawodów w FIS',
  documentLabels: {
    'Event Program': 'Program zawodów',
    'Media Stats': 'Statystyki dla mediów',
    'Results Training': 'Wyniki treningu',
    'Qualification Results': 'Wyniki kwalifikacji',
    'Official Results': 'Wyniki oficjalne',
    Results: 'Wyniki',
    'Start List': 'Lista startowa',
    'Start List Qualification': 'Lista startowa kwalifikacji',
    'Start List Training': 'Lista startowa treningu',
    'Start List 1st Round': 'Lista startowa 1. serii',
    'Start List 2nd Round': 'Lista startowa 2. serii',
    'Start List Final Round': 'Lista startowa 2. serii',
    'Start List Trial Round': 'Lista startowa serii próbnej',
    'Results 1st Round': 'Wyniki 1. serii',
    'Results 2nd Round': 'Wyniki 2. serii',
    'Results Trial Round': 'Wyniki serii próbnej',
    'Equipment Control Report': 'Raport z kontroli sprzętu',
    'Speed Analysis': 'Analiza prędkości',
    'Prize Money Ranking': 'Ranking premii finansowych',
    'World Cup Standing': 'Klasyfikacja generalna',
    Standings: 'Klasyfikacja generalna',
    'Nations Cup Standing': 'Puchar Narodów',
    'U23 Ranking': 'Klasyfikacja U23',
  },
  program: 'Program',
  weekdays: [
    'niedziela',
    'poniedziałek',
    'wtorek',
    'środa',
    'czwartek',
    'piątek',
    'sobota',
  ],
  timeUnknown: 'godzina nieznana',
  timeZoneNote: 'Godziny w strefie czasowej:',
  addToCalendar: 'Dodaj do kalendarza (ICS)',
  backToSchedule: 'Wróć do terminarza',
  hill: 'Skocznia',
  kinds: {
    training: 'Oficjalny trening',
    qualification: 'Kwalifikacje',
    individual: 'Konkurs indywidualny',
    team: 'Konkurs drużynowy',
    'super-team': 'Konkurs duetów',
    'mixed-team': 'Konkurs drużyn mieszanych',
  },
  tags: { 'four-hills': 'Turniej Czterech Skoczni', 'ski-flying': 'Loty' },
  types: {
    'world-cup': 'Puchar Świata',
    'continental-cup': 'Puchar Kontynentalny',
    'world-championships': 'Mistrzostwa Świata',
  },
  phases: {
    upcoming: 'Przed nami',
    today: 'Dzisiaj',
    live: 'Trwa',
    finished: 'Zakończony',
  },
  statuses: { cancelled: 'Odwołany', moved: 'Przeniesiony' },
  countdownUnits: {
    days: (count) => (count === 1 ? 'dzień' : 'dni'),
    hours: 'godz.',
    minutes: 'min',
    seconds: 's',
  },
  startsIn: 'Start za',
  startAlertTitle: 'Zawody wystartowały',
  startAlertBody: 'Kliknij, aby otworzyć stronę zawodów.',
  notificationsTitle: 'Powiadomienia',
  notificationsLead:
    'Tu włączasz i wyłączasz powiadomienia tej strony. Wybór zapamiętuje ta przeglądarka.',
  notificationsToAlerts: 'To, co zostało pokazane, jest na stronie Alerty',
  notificationsLabels: {
    on: 'Powiadomienia (włączone)',
    off: 'Powiadomienia (wyłączone)',
    blocked: 'Powiadomienia (zablokowane w ustawieniach przeglądarki)',
    unsupported: 'Powiadomienia (niedostępne w tej przeglądarce)',
  },
  startAlertsName: 'Start zawodów',
  startAlertsHints: {
    on: 'Powiadomienie przeglądarki w chwili startu kwalifikacji albo konkursu. Działa tylko wtedy, gdy strona jest otwarta w którejś karcie.',
    off: 'Powiadomienie przeglądarki w chwili startu kwalifikacji albo konkursu. Działa tylko wtedy, gdy strona jest otwarta w którejś karcie.',
    blocked:
      'Powiadomienia są zablokowane w ustawieniach przeglądarki. Odblokuj je tam: strona nie może zapytać ponownie.',
    unsupported: 'Ta przeglądarka nie obsługuje powiadomień.',
  },
  switchOn: 'Włączone',
  switchOff: 'Wyłączone',
  alertsTitle: 'Alerty',
  alertsLead:
    'Dziennik powiadomień, które pokazała ta przeglądarka, od najnowszych. Mieści 200 ostatnich wpisów.',
  alertsToNotifications: 'Przełączniki są na stronie Powiadomienia',
  alertsEmpty:
    'Dziennik jest pusty: żadne powiadomienie się jeszcze nie pokazało.',
  alertsClear: 'Wyczyść dziennik',
  alertKinds: { start: 'Start zawodów' },
  alertOutcomes: { shown: 'Pokazane', error: 'Błąd przeglądarki' },
  posterTitle: 'Odliczanie',
  posterLead: 'Zrób zrzut ekranu i wyślij znajomym, niech też odliczają.',
  posterOpen: 'Odliczanie na plakacie',
  posterFormat: 'Format plakatu',
  posterFormats: { wide: 'Poziomo', story: 'Pionowo' },
  posterUnits: { days: 'dni', hours: 'godz.', minutes: 'min', seconds: 'sek.' },
  posterLive: 'Konkurs trwa!',
  posterToday: 'To już dziś!',
  posterRecord: 'Rekord skoczni',
  posterStartsAt: 'Start o',
  posterExport: {
    image: 'Eksportuj obrazek',
    imageBusy: 'Eksportowanie obrazka…',
    copy: 'Kopiuj obrazek',
    copyBusy: 'Kopiowanie obrazka…',
    copied: 'Obrazek jest w schowku.',
    copyFailed: 'Nie udało się skopiować obrazka.',
    copyUnsupported: 'Ta przeglądarka nie kopiuje obrazków do schowka.',
    video: 'Eksportuj film 15 s',
    videoBusy: 'Eksportowanie filmu…',
    done: 'Plik zapisany w pobranych.',
    failed: 'Nie udało się zapisać pliku.',
    unsupported:
      'Ta przeglądarka nie nagrywa filmów. Spróbuj w Chrome albo Safari.',
  },
  notFoundTitle: 'Nie ma takiej strony',
  notFoundLead: 'Adres jest błędny albo strona została przeniesiona.',
  goHome: 'Strona główna',
  shortcutsTitle: 'Skróty klawiaturowe',
  shortcutsClose: 'Zamknij',
  shortcuts: {
    help: 'Pokaż tę ściągę',
    theme: 'Przełącz motyw',
    home: 'Strona główna',
    schedule: 'Terminarz',
  },
};

/** Polish spelling of a country, from its ISO 3166 code. */
export function getCountryName(countryCode: string): string {
  return (
    new Intl.DisplayNames(['pl'], { type: 'region' }).of(countryCode) ??
    countryCode
  );
}
