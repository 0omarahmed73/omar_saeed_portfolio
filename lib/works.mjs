import fs from 'node:fs';
import path from 'node:path';
import works from '../content/works.json' with { type: 'json' };
import halls from '../content/halls.json' with { type: 'json' };
import { validateWorks, groupByHall, neighbours, catalogueNumber, toCard, featuredOf } from './works-core.mjs';

const errors = validateWorks(works, halls, (p) => fs.existsSync(path.join(process.cwd(), 'public', p)));
if (errors.length) throw new Error('Invalid content:\n' + errors.join('\n'));

export const getHalls = () => [...halls].sort((a, b) => a.order - b.order);
export const getGroups = () => groupByHall(works, halls);
export const getWork = (slug) => works.find((w) => w.slug === slug);
export const getNeighbours = (slug) => neighbours(works, slug);
export const allSlugs = () => works.map((w) => w.slug);
export const getCatalogueNumber = (slug) => catalogueNumber(works, slug);
export const workCount = () => works.length;
export const getCard = (slug) => toCard(getWork(slug), getCatalogueNumber(slug));
export const getCardGroups = () => getGroups().map(({ hall, works: ws }) => ({ hall, works: ws.map((w) => getCard(w.slug)) }));
export const getCards = () => works.map((w) => getCard(w.slug));
export const getFeaturedCards = () => featuredOf(works).map((w) => getCard(w.slug));
