// Picks the language of the on-screen text. English (content.en.js) is the source of truth for
// structure, views and source keys; the Russian file only supplies words.
import * as en from './content.en.js';
import * as ru from './content.ru.js';
import { LANG } from './i18n.js';

const isRu = LANG === 'ru';
if (isRu) for (const [k, label] of Object.entries(ru.SOURCES)) if (en.SOURCES[k]) en.SOURCES[k].label = label;
const quote = (q, text) => ({ ...q, text: text || q.text, translated: Boolean(text) });

export const SOURCES = en.SOURCES;
export const BELT_TO_ENTITY = en.BELT_TO_ENTITY;
export const ENTITIES = !isRu ? en.ENTITIES : Object.fromEntries(Object.entries(en.ENTITIES).map(([k, e]) => {
  const r = ru.ENTITIES[k]; if (!r) return [k, e];
  return [k, { ...e, ...r, plan: e.plan.map((q, i) => quote(q, r.plan[i])) }];
}));
export const LENSES = !isRu ? en.LENSES : en.LENSES.map((l) => { const r = ru.LENSES[l.id]; return r ? { ...l, ...r, quote: l.quote && quote(l.quote, r.quote) } : l; });
export const TOUR = !isRu ? en.TOUR : en.TOUR.map((s) => { const r = ru.TOUR[s.id]; return r ? { ...s, ...r, quote: quote(s.quote, r.quote) } : s; });
export const ABOUT = isRu ? ru.ABOUT : en.ABOUT;
