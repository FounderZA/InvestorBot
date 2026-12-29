export type DisclosureBadge = '10-K' | '10-Q' | '8-K' | 'News' | 'Proxy';

export type KbDocument = {
  sourceId: string;
  title: string;
  badge: DisclosureBadge;
  form: string;
  filedOn: string;
  urlPath: string;
  summary: string;
  sections: { anchor: string; heading: string; level: number }[];
};

export type KbPassage = {
  id: string;
  sourceId: string;
  title: string;
  badge: DisclosureBadge;
  form: string;
  filedOn: string;
  urlPath: string;
  section: string;
  anchor: string;
  text: string;
};

export type Kb = {
  generatedAt: string;
  company: string;
  documents: KbDocument[];
  passages: KbPassage[];
};

export type SourceRef = {
  sourceId: string;
  title: string;
  badge: DisclosureBadge;
  form: string;
  filedOn: string;
  url: string;
};
