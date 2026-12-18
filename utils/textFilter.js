// Case, accent and punctuation insensitive matching for in-place filters.
export const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Every typed word must appear somewhere in the text; an empty query matches everything.
export const textMatches = (text, query) => {
  const folded = fold(text);
  return fold(query).split(' ').every((word) => folded.includes(word));
};
