// 대본: 원래 대본은 data/deck.json, 고친 대본은 이 브라우저(localStorage)에. 발표자 창과 혼자 보기 창이 같은 저장소를 쓴다.
const KEY = 'aaanimal-notes-v1';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
export function notesOf(DECK, i) { const m = read(); return m[DECK[i].id] ?? DECK[i].notes ?? ''; }
export function saveNote(DECK, i, text) {
  try { const m = read(); if (text === (DECK[i].notes ?? '')) delete m[DECK[i].id]; else m[DECK[i].id] = text; localStorage.setItem(KEY, JSON.stringify(m)); return true; } catch { return false; }
}
export function exportDeck(DECK) { return DECK.map((it, i) => ({ ...it, notes: notesOf(DECK, i) })); }
export const NOTES_KEY = KEY;
