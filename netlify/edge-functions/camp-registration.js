import { validateRating } from '../../camp-eligibility.mjs';

const FORM_NAME = 'elite-camp-2027';
const REGISTRATION_PATHS = new Set(['/camp-registration-received', '/camp-registration-received.html']);

function invalid(messages, status = 422) {
  // Messages come from fixed validation text, never from submitted values.
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Check registration details | BruvChess</title><link rel="stylesheet" href="/styles.css"></head><body><main class="section"><h1>Please check your registration details</h1><ul>${messages.map(message => `<li>${message}</li>`).join('')}</ul><p>Your registration has not been submitted. Return to the form to correct these details.</p><a class="button primary" href="/junior-chess-training-camp#registration">Back to registration</a></main></body></html>`, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export default async function register(request, context) {
  if (request.method !== 'POST') return context.next();
  const isRegistrationPath = REGISTRATION_PATHS.has(new URL(request.url).pathname);
  const contentType = request.headers.get('content-type') || '';
  if (!/^(application\/x-www-form-urlencoded|multipart\/form-data)(;|$)/i.test(contentType)) {
    return isRegistrationPath ? invalid(['Submit the registration using the camp form.'], 415) : context.next();
  }
  let form;
  try { form = await request.clone().formData(); }
  catch { return isRegistrationPath ? invalid(['The form could not be read. Please try again.'], 400) : context.next(); }
  if (form.get('form-name') !== FORM_NAME) {
    return isRegistrationPath ? invalid(['Submit the registration using the camp form.']) : context.next();
  }
  const errors = Object.values(validateRating(Object.fromEntries(form)));
  const ageText = String(form.get('player_age_at_camp') || '');
  const age = Number(ageText);
  if (!/^\d+$/.test(ageText) || !Number.isInteger(age) || age < 9 || age > 17) errors.push('Players must be aged 9–17 on February 22, 2027.');
  if (form.get('registrant_role') !== 'guardian') errors.push('A parent or guardian must register the player.');
  if (!String(form.get('registrant_name') || '').trim()) errors.push('Enter the registrant’s name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(form.get('email') || ''))) errors.push('Enter a valid registrant email address.');
  if (!String(form.get('player_country') || '').trim()) errors.push('Enter the player’s country.');
  if (form.get('policy_acknowledged') !== 'on') errors.push('Confirm that you have read the cancellation and refund policy and venue details.');
  if (errors.length) return invalid(errors);
  // Read a clone above, preserving the original body for the existing Netlify Forms intake.
  return context.next();
}

// All POST entry points are covered so a direct camp-form POST to / cannot skip validation.
// GET requests and non-camp forms retain the existing behaviour.
export const config = { path: '/*', method: 'POST' };
