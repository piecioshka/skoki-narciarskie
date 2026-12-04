import type {
  CompetitionKind,
  EventTag,
  OfficialRole,
  SeasonEvent,
  StaffRole,
} from '../lib/schema';
import type { AlertKind, AlertOutcome } from '../lib/alert-log';
import type { StartAlertsState } from '../lib/start-alerts';
import type { Phase } from '../lib/timing';

export const LANGUAGES = ['pl', 'en'] as const;
export type Lang = (typeof LANGUAGES)[number];

export function isLang(value: string | undefined): value is Lang {
  return LANGUAGES.some((lang) => lang === value);
}

export function otherLang(lang: Lang): Lang {
  return lang === 'pl' ? 'en' : 'pl';
}

interface Dictionary {
  siteName: string;
  ogImageAlt: string;
  siteDescription: string;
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
  standingsLead: string;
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
  squadLead: string;
  chooseSeason: string;
  overallRank: string;
  groupByContinent: string;
  continents: Record<'europe' | 'asia' | 'north-america', string>;
  shortcutNations: string;
  nationsLead: (range: string) => string;
  nationLead: (range: string) => string;
  crystalGlobes: string;
  seasonsCount: string;
  bestRank: string;
  competitionWins: string;
  bestOverallRank: string;
  worldCupPoints: string;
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
  officialRoles: Record<OfficialRole, string>;
  switchLanguage: string;
  switchTheme: string;
  repository: string;
  shortcutsButton: string;
  nextCompetition: string;
  upcomingEvents: string;
  fullSchedule: string;
  seasonOver: string;
  scheduleTitle: (season: string) => string;
  scheduleLead: string;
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
    language: string;
    home: string;
    schedule: string;
  };
}

const pl: Dictionary = {
  siteName: 'Skoki narciarskie',
  ogImageAlt:
    'Skoki narciarskie: terminarz Pucharu Świata, transmisje i wyniki',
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
  standingsLead: 'Puchar Świata mężczyzn.',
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
  hillProfile: 'Profil skoczni',
  hillCompetitions: 'Konkursy na tej skoczni',
  hillTournaments: 'Turnieje',
  winner: 'Zwycięzca',
  photoBy: 'Zdjęcie',
  creditsTitle: 'Autorzy zdjęć',
  creditsLead:
    'Zdjęcia pochodzą z Wikimedia Commons i są używane na wolnych licencjach.',
  photo: 'Zdjęcie',
  author: 'Autor',
  license: 'Licencja',
  nationsTitle: 'Reprezentacje',
  squadBySeason: 'Kadra',
  squadLead:
    'Zawodnicy, którzy w wybranym sezonie zdobyli punkty Pucharu Świata.',
  chooseSeason: 'Sezon',
  overallRank: 'Miejsce w klasyfikacji',
  groupByContinent: 'Grupuj według kontynentu',
  continents: {
    europe: 'Europa',
    asia: 'Azja',
    'north-america': 'Ameryka Północna',
  },
  shortcutNations: 'Reprezentacje',
  nationsLead: (range) =>
    `Punkty Pucharu Świata zdobyte przez zawodników każdego kraju w sezonach ${range}.`,
  nationLead: (range) =>
    `Punkty z klasyfikacji generalnej Pucharu Świata zsumowane z sezonów ${range}.`,
  crystalGlobes: 'Kryształowe Kule',
  seasonsCount: 'Sezony',
  bestRank: 'Najlepsze miejsce',
  competitionWins: 'Zwycięstwa / podia',
  bestOverallRank: 'Najlepsze miejsce w PŚ',
  worldCupPoints: 'Punkty PŚ',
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
  officialRoles: {
    'technical-delegate': 'Delegat techniczny FIS',
    'technical-delegate-assistant': 'Asystent delegata technicznego',
    judge: 'Sędzia',
  },
  switchLanguage: 'Switch to English',
  switchTheme: 'Przełącz motyw',
  repository: 'Repozytorium na GitHubie',
  shortcutsButton: 'Skróty klawiaturowe',
  nextCompetition: 'Najbliższy konkurs',
  upcomingEvents: 'Kolejne zawody',
  fullSchedule: 'Cały terminarz',
  seasonOver: 'Sezon zakończony. Wszystkie konkursy znajdziesz w terminarzu.',
  scheduleTitle: (season) => `Terminarz sezonu ${season}`,
  scheduleLead: 'Puchar Świata mężczyzn i Mistrzostwa Świata.',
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
    language: 'Zmień język',
    home: 'Strona główna',
    schedule: 'Terminarz',
  },
};

const en: Dictionary = {
  siteName: 'Ski Jumping',
  ogImageAlt: 'Ski Jumping: World Cup schedule, broadcasts and results',
  siteDescription:
    'Ski Jumping World Cup schedule: competition dates and times, links to broadcasts and live results.',
  skipToContent: 'Skip to content',
  navSchedule: 'Schedule',
  navStandings: 'Standings',
  navTeam: 'Team',
  navGallery: 'Gallery',
  mainNav: 'Main navigation',
  shortcutStandings: 'Overall standings',
  shortcutTeam: 'Polish team',
  shortcutGallery: 'Program gallery',
  galleryTitle: (season) => `Handwritten programs of the ${season} season`,
  galleryLead: 'Event programs drawn by hand for every World Cup weekend.',
  galleryAuthor: 'Author of the programs',
  seasonProgram: 'Season program',
  handwrittenProgram: 'Handwritten program',
  openFullSize: 'Open in full size',
  added: 'Added',
  standingsTitle: (season) => `Overall standings ${season}`,
  standingsLead: "Men's World Cup.",
  standingsEmpty:
    'The season has not started yet. Standings will appear after the first competition.',
  standingsUpdated: 'As of',
  standingsSource: 'Source: FIS',
  nationsCupTitle: (season) => `Nations Cup ${season}`,
  nationsCupLead:
    "The official FIS team classification: points of all athletes of a country in the men's World Cup, team competitions included.",
  nationsCupNotStarted:
    'The season has not started yet. The Nations Cup will appear after the first competition.',
  filterByNation: 'Filter by country',
  rank: 'Rank',
  athlete: 'Athlete',
  country: 'Country',
  points: 'Points',
  teamTitle: (season) => `Squad ${season}`.trim(),
  teamLead: "Men's national teams and their coaching staff.",
  teamNames: {
    a: 'National team A',
    b: 'National team B',
    national: 'National team',
  },
  athletes: 'Athletes',
  staff: 'Coaching staff',
  staffRoles: {
    'head-coach': 'Head coach',
    'assistant-coach': 'Assistant coach',
    'service-technician': 'Service technician',
    physiotherapist: 'Physiotherapist',
    'team-manager': 'Team manager',
  },
  teamSource: 'Squad source',
  verified: 'Verified',
  hillSection: 'Hill',
  hillRecord: 'Hill record',
  hillKPoint: 'Construction point (K)',
  hillHs: 'Hill size (HS)',
  hillInrun: 'Inrun length',
  hillTakeoff: 'Takeoff angle',
  hillLanding: 'Landing angle',
  hillOpened: 'Opened',
  hillRebuilt: 'Last rebuilt',
  hillCapacity: 'Spectator capacity',
  hillSource: 'Source: skisprungschanzen.com',
  about: 'approx.',
  otherSeasons: 'Seasons',
  navTournaments: 'Tournaments',
  shortcutTournaments: 'Tournaments',
  tournamentsTitle: 'World Cup tournaments',
  tournamentsLead:
    'Series held within the World Cup, with their own standings and prizes.',
  tournamentStatuses: {
    active: 'Active',
    paused: 'On hold',
    ended: 'Not held',
  },
  tournamentSince: 'First edition',
  tournamentHosts: 'Hills',
  tournamentFormat: 'Rules',
  tournamentPrize: 'Prizes',
  tournamentWinners: 'All editions',
  tournamentInSeason: (season) => `In the ${season} season`,
  tournamentSource: 'Source: Wikipedia',
  edition: 'Edition',
  placeLabels: ['1st place', '2nd place', '3rd place'],
  partOf: 'Part of the tournament',
  hillTypes: {
    normal: 'normal hill',
    large: 'large hill',
    flying: 'flying hill',
  },
  podium: 'Podium',
  navHills: 'Hills',
  shortcutHills: 'Hills',
  hillsTitle: 'World Cup hills',
  hillLocation: 'Location',
  tocTitle: 'On this page',
  hillsMap: 'Map of hills',
  eventsMap: 'Map of events',
  groupByCountry: 'Group by country',
  hillsLead:
    'Venues of the calendar: profile data, records and past competitions.',
  hillProfile: 'Hill profile',
  hillCompetitions: 'Competitions on this hill',
  hillTournaments: 'Tournaments',
  winner: 'Winner',
  photoBy: 'Photo',
  creditsTitle: 'Photo credits',
  creditsLead:
    'Photos come from Wikimedia Commons and are used under free licenses.',
  photo: 'Photo',
  author: 'Author',
  license: 'License',
  nationsTitle: 'Nations',
  squadBySeason: 'Squad',
  squadLead: 'Athletes who scored World Cup points in the selected season.',
  chooseSeason: 'Season',
  overallRank: 'Overall rank',
  groupByContinent: 'Group by continent',
  continents: {
    europe: 'Europe',
    asia: 'Asia',
    'north-america': 'North America',
  },
  shortcutNations: 'National teams',
  nationsLead: (range) =>
    `World Cup points scored by the athletes of each country in the ${range} seasons.`,
  nationLead: (range) =>
    `Points from the overall World Cup standings summed over the ${range} seasons.`,
  crystalGlobes: 'Crystal Globes',
  seasonsCount: 'Seasons',
  bestRank: 'Best rank',
  competitionWins: 'Wins / podiums',
  bestOverallRank: 'Best overall rank',
  worldCupPoints: 'World Cup points',
  born: 'Born',
  age: 'Age',
  sort: 'Sort',
  ageAtSeasonEnd: 'Age at the end of the season',
  ageToday: 'Age today',
  club: 'Club',
  competitionWinsNote: () =>
    'Wins and podiums are individual World Cup competitions over the whole career, as counted by FIS.',
  trophies: 'Trophies',
  teamResults: 'Team results',
  teamResultsNote: (range) =>
    `Podium places in team competitions in the ${range} seasons.`,
  medal: 'Medal',
  medalNames: ['Gold medal', 'Silver medal', 'Bronze medal'],
  pastWinners: 'Recent winners',
  pastIndividual: 'Individual competitions',
  pastTeam: 'Team competitions',
  officials: 'Judges and delegates',
  polishAthletes: 'Poles on the start list',
  officialRoles: {
    'technical-delegate': 'FIS Technical Delegate',
    'technical-delegate-assistant': 'Technical Delegate Assistant',
    judge: 'Judge',
  },
  switchLanguage: 'Przełącz na polski',
  switchTheme: 'Toggle theme',
  repository: 'GitHub repository',
  shortcutsButton: 'Keyboard shortcuts',
  nextCompetition: 'Next competition',
  upcomingEvents: 'Upcoming events',
  fullSchedule: 'Full schedule',
  seasonOver:
    'The season is over. Every competition is listed in the schedule.',
  scheduleTitle: (season) => `Schedule of the ${season} season`,
  scheduleLead: "Men's World Cup and World Championships.",
  season: 'Season',
  watch: 'Broadcast',
  broadcastUnknown: 'Broadcaster not announced yet',
  broadcastNone: 'Not shown on TV',
  watchOptions: 'Where to watch',
  watchAntenna: 'Terrestrial TV',
  watchPayTv: 'Cable and satellite TV',
  watchFree: 'free',
  liveResults: 'Live results',
  results: 'Official results (HTML)',
  qualificationResults: 'Qualification results (HTML)',
  eventPage: 'Event program',
  fisEventPage: 'Event page at FIS',
  documentLabels: {},
  program: 'Program',
  weekdays: [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ],
  timeUnknown: 'time not announced',
  timeZoneNote: 'Times shown in time zone:',
  addToCalendar: 'Add to calendar (ICS)',
  backToSchedule: 'Back to schedule',
  hill: 'Hill',
  kinds: {
    training: 'Official training',
    qualification: 'Qualification',
    individual: 'Individual competition',
    team: 'Team competition',
    'super-team': 'Super team competition',
    'mixed-team': 'Mixed team competition',
  },
  tags: { 'four-hills': 'Four Hills Tournament', 'ski-flying': 'Ski flying' },
  types: {
    'world-cup': 'World Cup',
    'world-championships': 'World Championships',
  },
  phases: {
    upcoming: 'Upcoming',
    today: 'Today',
    live: 'Live',
    finished: 'Finished',
  },
  statuses: { cancelled: 'Cancelled', moved: 'Rescheduled' },
  countdownUnits: {
    days: () => 'd',
    hours: 'h',
    minutes: 'min',
    seconds: 's',
  },
  startsIn: 'Starts in',
  startAlertTitle: 'Competition started',
  startAlertBody: 'Click to open the event page.',
  notificationsTitle: 'Notifications',
  notificationsLead:
    'Turn the notifications of this site on and off here. This browser remembers the choice.',
  notificationsToAlerts: 'What was shown is on the Alerts page',
  notificationsLabels: {
    on: 'Notifications (on)',
    off: 'Notifications (off)',
    blocked: 'Notifications (blocked in the browser settings)',
    unsupported: 'Notifications (not available in this browser)',
  },
  startAlertsName: 'Competition start',
  startAlertsHints: {
    on: 'A browser notification at the moment a qualification or a competition starts. It works only while the site is open in some tab.',
    off: 'A browser notification at the moment a qualification or a competition starts. It works only while the site is open in some tab.',
    blocked:
      'Notifications are blocked in the browser settings. Unblock them there: the page cannot ask again.',
    unsupported: 'This browser does not support notifications.',
  },
  switchOn: 'On',
  switchOff: 'Off',
  alertsTitle: 'Alerts',
  alertsLead:
    'The log of notifications this browser has shown, newest first. It keeps the last 200 entries.',
  alertsToNotifications: 'The switches are on the Notifications page',
  alertsEmpty: 'The log is empty: no notification has been shown yet.',
  alertsClear: 'Clear the log',
  alertKinds: { start: 'Competition start' },
  alertOutcomes: { shown: 'Shown', error: 'Browser error' },
  posterTitle: 'Countdown',
  posterLead:
    'Take a screenshot and send it to your friends so they count down too.',
  posterOpen: 'Countdown poster',
  posterFormat: 'Poster format',
  posterFormats: { wide: 'Landscape', story: 'Portrait' },
  posterUnits: { days: 'days', hours: 'hrs', minutes: 'min', seconds: 'sec' },
  posterLive: 'Live now!',
  posterToday: 'It is today!',
  posterRecord: 'Hill record',
  posterStartsAt: 'Starts at',
  posterExport: {
    image: 'Export image',
    imageBusy: 'Exporting image…',
    copy: 'Copy image',
    copyBusy: 'Copying image…',
    copied: 'The image is on your clipboard.',
    copyFailed: 'The image could not be copied.',
    copyUnsupported: 'This browser cannot copy images to the clipboard.',
    video: 'Export 15 s video',
    videoBusy: 'Exporting video…',
    done: 'The file is in your downloads.',
    failed: 'The file could not be saved.',
    unsupported: 'This browser cannot record video. Try Chrome or Safari.',
  },
  notFoundTitle: 'Page not found',
  notFoundLead: 'The address is wrong or the page has moved.',
  goHome: 'Home page',
  shortcutsTitle: 'Keyboard shortcuts',
  shortcutsClose: 'Close',
  shortcuts: {
    help: 'Show this cheat sheet',
    theme: 'Toggle theme',
    language: 'Change language',
    home: 'Home page',
    schedule: 'Schedule',
  },
};

const dictionaries: Record<Lang, Dictionary> = { pl, en };

export function t(lang: Lang): Dictionary {
  return dictionaries[lang];
}

export function getCountryName(lang: Lang, countryCode: string): string {
  return (
    new Intl.DisplayNames([lang], { type: 'region' }).of(countryCode) ??
    countryCode
  );
}
