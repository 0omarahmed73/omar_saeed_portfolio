import fs from 'node:fs';
import path from 'node:path';
import works from '../content/works.json' with { type: 'json' };
import halls from '../content/halls.json' with { type: 'json' };
import { validateWorks, groupByHall, neighbours } from './works-core.mjs';

const errors = validateWorks(works, halls, (p) => fs.existsSync(path.join(process.cwd(), 'public', p)));
if (errors.length) throw new Error('Invalid content:\n' + errors.join('\n'));

export const getHalls = () => [...halls].sort((a, b) => a.order - b.order);
export const getGroups = () => groupByHall(works, halls);
export const getWork = (slug) => works.find((w) => w.slug === slug);
export const getNeighbours = (slug) => neighbours(works, slug);
export const allSlugs = () => works.map((w) => w.slug);
