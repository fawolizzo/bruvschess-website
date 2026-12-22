import { RATING_MINIMUMS, validateRating } from './camp-eligibility.mjs';

(() => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  const close = () => { document.body.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); toggle.focus(); } });
  matchMedia('(min-width: 981px)').addEventListener('change', close);
  const config = window.BRUVCHESS_CAMP;
  if (!config) return; // Static HTML remains readable with registration disabled.
  document.querySelectorAll('[data-registration-status]').forEach(el => { el.textContent = config.registrationStatus; el.disabled = true; });
  document.querySelectorAll('[data-venue]').forEach(el => { el.textContent = config.preview ? config.venuePreview : config.venuePublic; });
  const schedule = document.querySelector('[data-schedule]');
  schedule.replaceChildren(...config.schedule.rows.map(([time, activity]) => {
    const row = document.createElement('tr');
    const heading = document.createElement('th'); heading.scope = 'row'; heading.textContent = time;
    const cell = document.createElement('td'); cell.textContent = activity;
    row.append(heading, cell); return row;
  }));
  const policy = document.querySelector('#draft-policy');
  policy.hidden = false;
  if (config.draftPolicy) {
    document.querySelector('#policy-title').textContent = config.draftPolicy.title;
    document.querySelector('[data-policy-notice]').textContent = config.draftPolicy.notice;
    document.querySelector('[data-policy-items]').replaceChildren(...config.draftPolicy.items.map(item => {
      const article = document.createElement('article'); article.className = 'policy-item';
      const title = document.createElement('h3'); title.textContent = item.title;
      const body = document.createElement('p'); body.textContent = item.text;
      article.append(title, body); return article;
    }));

  }
  const form = document.querySelector('.camp-registration-form');
  const ageInput = form.elements.player_age_at_camp;
  const roleInput = form.elements.registrant_role;
  const ratingType = form.elements.rating_type;
  const rating = form.elements.rating;
  const fideId = form.elements.fide_id;
  const localSystem = form.elements.local_rating_system;
  const updateRatingFields = () => {
    const isFide = ratingType.value === 'fide';
    const isLocal = ratingType.value === 'local';
    const isUnrated = !isFide && !isLocal;
    if (isUnrated) rating.value = '';
    if (!isFide) fideId.value = '';
    if (!isLocal) localSystem.value = '';
    document.querySelector('#player-rating-field').hidden = isUnrated;
    rating.disabled = isUnrated;
    rating.required = !isUnrated;
    document.querySelector('#fide-rating-fields').hidden = !isFide;
    document.querySelector('#local-rating-fields').hidden = !isLocal;
    fideId.disabled = !isFide;
    fideId.required = isFide;
    localSystem.disabled = !isLocal;
    localSystem.required = isLocal;
    rating.min = String(RATING_MINIMUMS[ratingType.value] || 1000);
    document.querySelector('#rating-label').textContent = isFide ? 'Player FIDE standard rating' : isLocal ? 'Player local chess rating' : 'Player rating';
    [ratingType, rating, fideId, localSystem].forEach(input => input.setCustomValidity(''));
  };
  const validateRatingFields = () => {
    [ratingType, rating, fideId, localSystem].forEach(input => input.setCustomValidity(''));
    const errors = validateRating(Object.fromEntries(new FormData(form)));
    Object.entries(errors).forEach(([name, message]) => form.elements[name].setCustomValidity(message));
  };
  ratingType.addEventListener('change', () => { rating.value = ''; updateRatingFields(); });
  form.addEventListener('reset', () => queueMicrotask(updateRatingFields));
  [rating, fideId, localSystem].forEach(input => input.addEventListener('input', () => input.setCustomValidity('')));
  updateRatingFields();
  const validateRole = () => {
    const age = Number(ageInput.value);
    ageInput.setCustomValidity(ageInput.value && (!Number.isInteger(age) || age < 9 || age > 17)
      ? 'Players must be aged 9–17 on February 22, 2027.' : '');
    roleInput.setCustomValidity(roleInput.value !== 'guardian'
      ? 'A parent or guardian must register the player.' : '');
  };
  ageInput.addEventListener('input', validateRole);
  roleInput.addEventListener('change', validateRole);
  form.addEventListener('submit', async e => {
    validateRole();
    validateRatingFields();
    if (!form.reportValidity()) { e.preventDefault(); return; }
    if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      form.action = 'https://bruvschess.org/camp-registration-received';
    }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Submitting request…';
    // Native POST passes server eligibility validation before the existing Netlify Forms intake.
    // Only the server's success navigation acknowledges receipt; no local success is simulated.
  });
  window.addEventListener('pageshow', () => {
    updateRatingFields();
    const button = form.querySelector('button[type="submit"]');
    button.disabled = false;
    button.textContent = 'Submit registration request';
  });
  const pricing = document.querySelector('[data-pricing]');
  document.querySelector('#pricing').hidden = !config.showPricing;
  const money = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });
  pricing.replaceChildren(...config.prices.map(price => {
    const card = document.createElement('article'); card.className = 'price-card';
    const label = document.createElement('p'); label.className = 'eyebrow'; label.textContent = price.label;
    const amount = document.createElement('h3'); amount.textContent = money.format(price.amount);
    const dates = document.createElement('p'); dates.textContent = price.description;
    card.append(label, amount, dates); return card;
  }));
})();
