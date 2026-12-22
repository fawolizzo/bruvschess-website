// Shared by the browser form and the registration edge validator.
export const RATING_MINIMUMS = Object.freeze({ fide: 1400, local: 1000 });

export function validateRating(values) {
  const errors = {};
  const type = String(values.rating_type ?? '').trim();
  if (type === 'unrated') return errors;
  const text = String(values.rating ?? '').trim();
  if (!Object.hasOwn(RATING_MINIMUMS, type)) {
    errors.rating_type = 'Choose FIDE standard, local chess rating, or Unrated.';
    return errors;
  }
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(Number(text)) || Number(text) < RATING_MINIMUMS[type]) {
    errors.rating = type === 'fide'
      ? 'FIDE standard rating must be a whole number of 1400 or higher.'
      : 'Local chess rating must be a whole number of 1000 or higher.';
  }
  if (type === 'fide' && !/^\d{5,12}$/.test(String(values.fide_id ?? '').trim())) {
    errors.fide_id = 'Enter the player’s FIDE ID (5–12 digits).';
  }
  if (type === 'local') {
    const system = String(values.local_rating_system ?? '').trim();
    if (!system || system.length > 120) {
      errors.local_rating_system = 'Enter the federation or rating system that issued the local rating (up to 120 characters).';
    }
  }
  return errors;
}
