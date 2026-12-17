(() => {
  const updateFee = () => {
    const now = Date.now();
    const late = Date.parse('2027-01-28T00:00:00+01:00');
    const close = Date.parse('2027-02-13T00:00:00+01:00');
    document.querySelectorAll('[data-amount-due]').forEach(el => {
      el.textContent = now >= close ? 'The advertised registration period has ended. Contact BruvChess before transferring.' : now >= late ? 'Current camp fee: ₦600,000, if places remain.' : 'Current camp fee: ₦500,000 through January 27, 2027.';
    });
  };
  updateFee();
  setInterval(updateFee, 60000);
  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const input = document.getElementById(button.dataset.copy);
    try { await navigator.clipboard.writeText(input.value); document.querySelector('#copy-status').textContent = 'Account number copied.'; }
    catch { input.focus(); input.select(); document.querySelector('#copy-status').textContent = 'Select and copy the highlighted account number.'; }
  }));
})();
