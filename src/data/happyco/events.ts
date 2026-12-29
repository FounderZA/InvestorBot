export type IrEvent = {
  date: string;
  title: string;
  type: 'Earnings' | 'Conference' | 'Annual meeting';
  status: 'upcoming' | 'past';
  time?: string;
  detail: string;
};

export const events: IrEvent[] = [
  {
    date: '2027-02-24',
    title: 'Fourth Quarter and Full Year 2026 Results',
    type: 'Earnings',
    status: 'upcoming',
    time: '8:30 a.m. ET',
    detail:
      'Happy Co will release fourth quarter and full year 2026 results before market open and host a webcast at 8:30 a.m. ET. A replay will be available after the call.',
  },
  {
    date: '2027-01-13',
    title: 'Consumer Growth Conference — Fireside Chat',
    type: 'Conference',
    status: 'upcoming',
    time: '2:00 p.m. ET',
    detail:
      'Chief Executive Officer Maya Chen and Chief Financial Officer Daniel Okafor will participate in a fireside chat. The webcast will be available on the Investor Relations site.',
  },
  {
    date: '2027-03-18',
    title: 'Annual Meeting of Stockholders',
    type: 'Annual meeting',
    status: 'upcoming',
    time: '10:00 a.m. ET',
    detail:
      'Virtual meeting for stockholders of record as of January 20, 2027. Meeting materials will be posted under SEC filings.',
  },
  {
    date: '2026-10-28',
    title: 'Third Quarter 2026 Results',
    type: 'Earnings',
    status: 'past',
    time: '8:30 a.m. ET',
    detail: 'Results were released before market open. The webcast replay is available.',
  },
  {
    date: '2026-07-29',
    title: 'Second Quarter 2026 Results',
    type: 'Earnings',
    status: 'past',
    time: '8:30 a.m. ET',
    detail: 'Results were released before market open. The webcast replay is available.',
  },
];

export type NewsItem = {
  date: string;
  title: string;
  sourceId: string;
  tag: string;
};

export const news: NewsItem[] = [
  {
    date: '2026-10-28',
    title: 'Happy Co Reports Third Quarter 2026 Results',
    sourceId: 'q3-2026-earnings-release',
    tag: 'Results',
  },
  {
    date: '2026-09-22',
    title: 'Happy Co Launches Sunny Oat Cold Brew',
    sourceId: 'news-sunny-oat-launch',
    tag: 'Product',
  },
  {
    date: '2026-09-08',
    title: 'Happy Co Announces Chief Financial Officer Transition',
    sourceId: '8-k-cfo-transition',
    tag: 'Leadership',
  },
  {
    date: '2026-07-29',
    title: 'Happy Co Reports Second Quarter 2026 Results',
    sourceId: 'q2-2026-earnings-release',
    tag: 'Results',
  },
];
