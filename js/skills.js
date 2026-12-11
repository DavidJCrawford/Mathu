// Skill catalogue: one section per school year, from Year 5 to High School Ready (a Year 9 preview). that map to "ready for the start of" Year 7, 8, 9 and high school.
import y5 from './gen/y5.js';
import y6 from './gen/y6.js';
import y7 from './gen/y7.js';
import y8 from './gen/y8.js';
import y9 from './gen/y9.js';

export const UNITS = [
  { id: 'y5', title: 'Year 5' },
  { id: 'y6', title: 'Year 6' },
  { id: 'y7', title: 'Year 7' },
  { id: 'y8', title: 'Year 8' },
  { id: 'y9', title: 'High School Ready' },
];

export const SKILLS = [...y5, ...y6, ...y7, ...y8, ...y9];
const byId = new Map(SKILLS.map((s) => [s.id, s]));
export const skillById = (id) => byId.get(id);
