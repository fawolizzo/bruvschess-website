import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateRating } from '../camp-eligibility.mjs';
import register from '../netlify/edge-functions/camp-registration.js';

const base = { 'form-name': 'elite-camp-2027', registrant_role: 'guardian', registrant_name: 'Test Guardian', email: 'camp-test@example.com', player_age_at_camp: '12', player_country: 'Ghana', policy_acknowledged: 'on', 'bot-field': '' };
const cases = [
  ['unrated without rating or FIDE ID', { rating_type: 'unrated' }, true],
  ['unknown rating type', { rating_type: 'other' }, false],
  ['FIDE 1400', { rating_type: 'fide', rating: '1400', fide_id: '1234567' }, true],
  ['FIDE 1399', { rating_type: 'fide', rating: '1399', fide_id: '1234567' }, false],
  ['local 1000', { rating_type: 'local', rating: '1000', local_rating_system: 'Test Local Chess Federation' }, true],
  ['local 999', { rating_type: 'local', rating: '999', local_rating_system: 'Test Local Chess Federation' }, false],
  ['local 1000 without a FIDE ID', { rating_type: 'local', rating: '1000', local_rating_system: 'Test Regional Rating System' }, true],
  ['FIDE without ID', { rating_type: 'fide', rating: '1400' }, false],
  ['local without issuing system', { rating_type: 'local', rating: '1000' }, false],
  ['local with whitespace-only issuing system', { rating_type: 'local', rating: '1000', local_rating_system: '  ' }, false],
  ['missing rating type', { rating: '1400', fide_id: '1234567' }, false],
  ['fractional rating', { rating_type: 'local', rating: '1000.5', local_rating_system: 'Test System' }, false],
];
for (const [name, rating, passes] of cases) {
  test(`browser-shared rating rule: ${name}`, () => {
    assert.equal(Object.keys(validateRating(rating)).length === 0, passes);
  });
  test(`server gate: ${name}`, async () => {
    const values = { ...base, ...rating };
    const body = new URLSearchParams(values).toString();
    const request = new Request('https://example.com/camp-registration-received', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    let forwarded = false;
    const response = await register(request, { next: async () => {
      forwarded = true;
      assert.equal(await request.text(), body, 'Original body must reach existing Netlify Forms unchanged');
      return new Response('Existing Netlify Forms confirmation', { status: 200 });
    } });
    assert.equal(forwarded, passes);
    assert.equal(response.status, passes ? 200 : 422);
  });
}

test('direct POST to / cannot bypass the camp rating rule', async () => {
  const request = new Request('https://example.com/', { method: 'POST', body: new URLSearchParams({ ...base, rating_type: 'fide', rating: '1399', fide_id: '1234567' }) });
  const response = await register(request, { next: () => { throw new Error('Invalid direct submission reached intake'); } });
  assert.equal(response.status, 422);
});

test('multipart camp submission uses the same rule', async () => {
  const form = new FormData();
  Object.entries({ ...base, rating_type: 'local', rating: '999', local_rating_system: 'Test System' }).forEach(([name, value]) => form.append(name, value));
  const response = await register(new Request('https://example.com/camp-registration-received', { method: 'POST', body: form }), { next: () => { throw new Error('Invalid multipart reached intake'); } });
  assert.equal(response.status, 422);
});

test('unrelated forms and GET requests retain their handling', async () => {
  for (const request of [new Request('https://example.com/junior-chess-training-camp'), new Request('https://example.com/', { method: 'POST', body: new URLSearchParams({ 'form-name': 'contact', name: 'Test' }) })]) {
    const response = await register(request, { next: () => new Response('untouched') });
    assert.equal(await response.text(), 'untouched');
  }
});

test('existing age and guardian requirements are enforced on server', async () => {
  for (const changes of [{ player_age_at_camp: '8' }, { player_age_at_camp: '18' }, { registrant_role: 'player' }]) {
    const body = new URLSearchParams({ ...base, rating_type: 'local', rating: '1000', local_rating_system: 'Test System', ...changes });
    const response = await register(new Request('https://example.com/camp-registration-received', { method: 'POST', body }), { next: () => { throw new Error('Invalid registration reached intake'); } });
    assert.equal(response.status, 422);
  }
});

test('copy, detected form fields and payment configuration stay consistent', () => {
  const html = readFileSync(new URL('../junior-chess-training-camp.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /FIDE standard 1000\+|standard rating (?:of |of at least )1000|rated 1000\+ are eligible/);
  for (const name of ['rating_type', 'rating', 'fide_id', 'local_rating_system']) assert.ok(html.includes(`name="${name}"`));
  assert.match(html, /action="\/camp-registration-received" data-netlify="true"/);
  assert.match(html, /Players qualify with either a FIDE standard rating of 1400 or higher OR a local chess rating of 1000 or higher\. Only one rating is required for rated players\. Unrated players are also welcome; no rating or FIDE ID is required\./);
  assert.match(html, /<option value="unrated">Unrated<\/option>/);
  assert.ok(html.includes('7081362702'));
  assert.match(html, /camp\.js\?v=fizz-pixel-design/);
});
