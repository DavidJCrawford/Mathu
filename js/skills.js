// Skill catalogue: five stages (0 to 4) that map to "ready for the start of" Year 7, 8, 9 and high school.
import y5 from './gen/y5.js';
import y6 from './gen/y6.js';
import y7 from './gen/y7.js';
import y8 from './gen/y8.js';
import y9 from './gen/y9.js';

export const UNITS = [
  { id: 'y5', stage: 'Stage 0', title: 'Year 5', blurb: 'Year 5 maths: the building blocks Year 6 relies on. Fill any gaps here.' },
  { id: 'y7r', stage: 'Stage 1', title: 'Year 7 Ready', blurb: 'End-of-Year-6 maths: the base Year 7 builds on.' },
  { id: 'y7', stage: 'Stage 2', title: 'Year 7', blurb: 'Integers, primes, fractions, equations: the Year 7 programme.' },
  { id: 'y8', stage: 'Stage 3', title: 'Year 8', blurb: 'Ratio, roots, algebra, polygons: everything high school expects.' },
  { id: 'y9', stage: 'Stage 4', title: 'High School Ready', blurb: 'A head start on Year 9, plus entry-test mental maths.' },
];

export const SKILLS = [...y5, ...y6, ...y7, ...y8, ...y9];
const byId = new Map(SKILLS.map((s) => [s.id, s]));
export const skillById = (id) => byId.get(id);
