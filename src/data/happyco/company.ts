export const company = {
  name: 'Happy Co',
  legalName: 'Happy Co, Inc.',
  ticker: 'HAPY',
  exchange: 'NYSE',
  founded: 2012,
  ipoYear: 2021,
  headquarters: 'Austin, Texas',
  country: 'United States',
  fiscalYearEnd: 'December 31',
  employees: 1450,
  website: 'www.happyco.example',
  description:
    'Happy Co makes feel-good everyday drinks and snacks. Its products are sold in about 42,000 retail doors across the United States and in selected international markets, and directly to consumers through its website and subscription program.',
  brands: ['Happy Soda', 'Sunny Snacks', 'Happy Daily'],
  segments: [
    {
      id: 'beverages',
      name: 'Beverages',
      description: 'Sparkling sodas, cold brew and functional drinks sold under Happy Soda, Happy Daily and partner flavors.',
    },
    {
      id: 'snacks',
      name: 'Snacks',
      description: 'Popcorn, oat bites and fruit chews sold under Sunny Snacks.',
    },
    {
      id: 'international',
      name: 'International',
      description: 'Sales in Canada, the United Kingdom, Germany and the Netherlands.',
    },
  ],
  manufacturing: ['Austin, Texas', 'Reno, Nevada', 'Rotterdam, the Netherlands'],
  retailDoors: 42000,
  dividendPolicy:
    'Happy Co does not pay a cash dividend and does not expect to pay one in the foreseeable future. The company intends to retain earnings to fund growth and may repurchase shares under a board-authorized program from time to time.',
  buyback: {
    authorization: 100,
    remaining: 38.4,
    asOf: '2026-09-30',
    note: 'On February 18, 2026 the board authorized a $100 million share repurchase program with no expiration date. 0.6 million shares were repurchased for $13.7 million during the nine months ended September 30, 2026.',
  },
  sharesOutstanding: {
    value: 116.0,
    unit: 'millions of shares',
    asOf: '2026-10-31',
  },
  irContact: {
    name: 'Happy Co Investor Relations',
    email: 'ir@happyco.example',
    phone: '+1 (512) 555-0142',
    address: '901 Smile Street, Austin, TX 78701',
  },
  leadership: [
    { name: 'Maya Chen', role: 'Chief Executive Officer and Co-Founder', since: 2012 },
    { name: 'Daniel Okafor', role: 'Chief Financial Officer', since: '2026-10-01' },
    { name: 'Elena Ruiz', role: 'Former Chief Financial Officer (retired September 30, 2026)', since: 2016 },
    { name: 'Samira Patel', role: 'Chief Operating Officer', since: 2021 },
    { name: 'Jonas Lindqvist', role: 'Chief Commercial Officer', since: 2022 },
  ],
  board: {
    directors: 9,
    independentDirectors: 8,
    chair: 'Patricia Nakamura',
  },
} as const;

export type Company = typeof company;
