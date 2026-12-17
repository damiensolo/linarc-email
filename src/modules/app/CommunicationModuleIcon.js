import { createLucideIcon } from '@development/linarc-icons';

// Module tile for Communication (D-92), until Design draws one and it moves into @development/linarc-icons. Same
// construction as the library's PreconstructionModuleIcon (P-014): two rotated tiles in the module accent and a white
// lucide glyph (messages-square) at half size.
const TILE_BACK =
  'M0.774 7.287C0.514 4.816 2.307 2.601 4.779 2.341L16.713 1.087C19.184 0.827 21.399 2.62 21.659 5.092L22.913 17.026C23.173 19.498 21.38 21.712 18.908 21.972L6.974 23.226C4.502 23.486 2.288 21.693 2.028 19.221L0.774 7.287Z';
const TILE_FRONT =
  'M2.341 4.779C2.601 2.307 4.815 0.514 7.287 0.774L19.221 2.028C21.693 2.288 23.486 4.502 23.226 6.974L21.972 18.908C21.712 21.38 19.498 23.173 17.026 22.913L5.092 21.659C2.62 21.399 0.827 19.184 1.087 16.713L2.341 4.779Z';
const FILL = 'var(--icon-accent-violet)';
const GLYPH = { stroke: 'white', strokeWidth: 2.25, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none', transform: 'translate(6 6) scale(0.5)' };

export default createLucideIcon('CommunicationModuleIcon', [
  ['path', { key: 'CommunicationModuleIcon_0', d: TILE_BACK, fill: FILL, fillOpacity: 0.8, stroke: 'none' }],
  ['path', { key: 'CommunicationModuleIcon_1', d: TILE_FRONT, fill: FILL, fillOpacity: 0.9, stroke: 'none' }],
  ['path', { key: 'CommunicationModuleIcon_2', d: 'M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z', ...GLYPH }],
  ['path', { key: 'CommunicationModuleIcon_3', d: 'M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1', ...GLYPH }],
]);
