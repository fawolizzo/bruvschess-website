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
  matchMedia('(min-width: 721px)').addEventListener('change', close);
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
    document.querySelector('[data-policy-contact]').textContent = config.approvedWithdrawalContact
      ? `Written withdrawal requests: ${config.approvedWithdrawalContact}`
      : 'Withdrawal contact: to be confirmed before paid registration opens.';
  }
  const form = document.querySelector('.camp-registration-form');
  const ageInput = form.elements.player_age_at_camp;
  const roleInput = form.elements.registrant_role;
  const validateRole = () => {
    const age = Number(ageInput.value);
    roleInput.setCustomValidity(roleInput.value === 'adult' && age !== 18
      ? 'Only players aged 18 at the start of camp can register themselves.'
      : roleInput.value === 'guardian' && age === 18
        ? 'Players aged 18 should choose the self-registration option.' : '');
  };
  ageInput.addEventListener('input', validateRole);
  roleInput.addEventListener('change', validateRole);
  form.addEventListener('submit', e => {
    validateRole();
    if (!form.reportValidity()) { e.preventDefault(); return; }
    if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      form.action = 'https://bruvschess.org/camp-registration-received';
    }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Submitting request…';
    // Native URL-encoded POST reaches Netlify Forms from both localhost and the live page.
    // Only the server's success navigation acknowledges receipt; no local success is simulated.
  });
  window.addEventListener('pageshow', () => {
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
