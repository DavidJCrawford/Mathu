// Skill catalogue: one section per school year, Year 5 to a Year 9 head start that map to "ready for the start of" Year 7, 8, 9 and high school.
import y5 from './gen/y5.js';
import y6 from './gen/y6.js';
import y7 from './gen/y7.js';
import y8 from './gen/y8.js';
import y9 from './gen/y9.js';

export const UNITS = [
  // Ids are kept from earlier versions (y7r is the Year 6 content) so saved progress and links still match.
  { id: 'y5', title: 'Year 5' },
  { id: 'y7r', title: 'Year 6' },
  { id: 'y7', title: 'Year 7' },
  { id: 'y8', title: 'Year 8' },
  { id: 'y9', title: 'Year 9 Head Start' },
];

export const SKILLS = [...y5, ...y6, ...y7, ...y8, ...y9];
const byId = new Map(SKILLS.map((s) => [s.id, s]));
export const skillById = (id) => byId.get(id);
