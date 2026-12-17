(() => {
  const config = window.BRUVCHESS_CAMP;
  const status = document.querySelector('#receipt-status');
  // A receipt must come from a same-origin authenticated server session, never URL data or browser storage.
  if (!config?.paymentsEnabled || !config.receiptEndpoint) return;
  const endpoint = new URL(config.receiptEndpoint, location.origin);
  if (endpoint.origin !== location.origin) return;
  fetch(endpoint, { credentials: 'same-origin', cache: 'no-store' }).then(async response => {
    if (!response.ok) throw Error('Receipt unavailable');
    const receipt = await response.json();
    if (receipt.status === 'full') { status.textContent = 'All 24 places are held or filled. No payment is invited.'; return; }
    if (receipt.eligibility !== 'verified') { status.textContent = 'Eligibility could not be verified. No payment is invited.'; return; }
    if (receipt.status !== 'payment_pending' || receipt.activeHold !== true || !(Date.parse(receipt.holdExpiresAt) > Date.now())) throw Error('No active hold');
    const payment = receipt.payment;
    const policy = receipt.policy;
    if (!policy?.approved || !policy.refundProcessApproved || !policy.withdrawalContact || !policy.items?.length || policy.items.some(item => !item.title || !item.text)) throw Error('Approved refund information missing');
    if (!payment?.accountVerified || payment.bankName !== 'Moniepoint MFB' || payment.accountName !== 'Bruvschess Educational Services' || payment.accountNumber !== '7081362702' || !payment.reference || payment.currency !== 'NGN') throw Error('Verified account details missing');
    const submitted = Date.parse(receipt.acceptedAt);
    const expected = submitted < Date.parse('2027-01-28T00:00:00+01:00') ? 500000 : 600000;
    if (!Number.isFinite(submitted) || submitted >= Date.parse('2027-02-13T00:00:00+01:00') || payment.amount !== expected) throw Error('Fee cannot be verified');
    const policyNode = document.querySelector('#receipt-policy');
    policy.items.forEach(item => { const title = document.createElement('h3'); title.textContent = item.title; const body = document.createElement('p'); body.textContent = item.text; policyNode.append(title, body); });
    document.querySelector('#withdrawal-contact').textContent = 'Written withdrawal requests: ' + policy.withdrawalContact;
    document.querySelector('#payment-policy').hidden = false;
    document.querySelector('#bank-name').textContent = payment.bankName;
    document.querySelector('#account-name').textContent = payment.accountName;
    document.querySelector('#account-number').value = payment.accountNumber;
    document.querySelector('#transfer-reference').value = payment.reference;
    document.querySelector('#amount-due').textContent = 'Exact amount due: ₦' + payment.amount.toLocaleString('en-NG');
    document.querySelector('#hold-expiry').textContent = 'Place held until ' + new Date(receipt.holdExpiresAt).toLocaleString('en-GB', { timeZone: 'Africa/Lagos' }) + ' Lagos time. Contact BruvChess before transferring after this time.';
    document.querySelector('#bank-details').hidden = false;
    status.textContent = 'Payment pending. Use your unique reference for the transfer.';
    setTimeout(() => { document.querySelector('#bank-details').hidden = true; status.textContent = 'Your hold has expired. Contact BruvChess before transferring.'; }, Math.min(Date.parse(receipt.holdExpiresAt) - Date.now(), 2147483647));
  }).catch(() => { status.textContent = 'Payment instructions are unavailable: eligibility, capacity, verified account details or approved refund information could not be confirmed. Contact BruvChess; no payment is invited.'; });
  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const input = document.getElementById(button.dataset.copy);
    try { await navigator.clipboard.writeText(input.value); document.querySelector('#copy-status').textContent = 'Copied.'; }
    catch { input.focus(); input.select(); document.querySelector('#copy-status').textContent = 'Select and copy the highlighted text.'; }
  }));
})();
