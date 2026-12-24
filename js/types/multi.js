import { creerChoix, juste, ordreInitial } from './qcm.js';
export const creer = (q, o) => creerChoix(q, { ...o, multiple: true });
export { juste, ordreInitial };
