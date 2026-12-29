export const site = {
  name: 'InvestorBot',
  productLine: 'Verified AI answers for investor relations',
  description:
    'InvestorBot adds a citation-grounded AI assistant to your IR site. It answers from your published filings and releases, on your investors’ own AI accounts.',
  bookingUrl: import.meta.env.PUBLIC_BOOKING_URL || 'mailto:hello@investorbot.example',
  contactEmail: import.meta.env.PUBLIC_CONTACT_EMAIL || 'hello@investorbot.example',
  siteUrl: import.meta.env.PUBLIC_SITE_URL || 'http://localhost:4321',
  tensorpassSiteKey: import.meta.env.PUBLIC_TENSORPASS_SITE_KEY || '',
};

export const demo = {
  companyName: 'Happy Co',
  ticker: 'HAPY',
  exchange: 'NYSE',
  demoPath: '/happyco',
  irEmail: 'ir@happyco.example',
  mcpPath: '/api/mcp',
};
