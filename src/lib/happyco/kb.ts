import raw from '../../generated/happyco-kb.json';
import type { Kb, KbDocument, KbPassage, SourceRef } from './types';

export const kb = raw as unknown as Kb;
export const documents: KbDocument[] = kb.documents;
export const passages: KbPassage[] = kb.passages;

const bySourceId = new Map(documents.map((doc) => [doc.sourceId, doc]));

export function getDocument(sourceId: string): KbDocument {
  const doc = bySourceId.get(sourceId);
  if (!doc) throw new Error(`Unknown Happy Co disclosure: ${sourceId}`);
  return doc;
}

export function normalizeOrigin(origin: string): string {
  return origin.replace(/\/+$/, '');
}

export function documentUrl(origin: string, doc: KbDocument): string {
  return `${normalizeOrigin(origin)}${doc.urlPath}`;
}

export function sourceRef(origin: string, sourceId: string): SourceRef {
  const doc = getDocument(sourceId);
  return {
    sourceId: doc.sourceId,
    title: doc.title,
    badge: doc.badge,
    form: doc.form,
    filedOn: doc.filedOn,
    url: documentUrl(origin, doc),
  };
}

export function sourceRefs(origin: string, sourceIds: string[]): SourceRef[] {
  return sourceIds.map((sourceId) => sourceRef(origin, sourceId));
}
