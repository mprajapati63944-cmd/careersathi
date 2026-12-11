// ===== For Business page: quote form =====
// Needs config.js (Supabase settings).

function $(id) { return document.getElementById(id); }

function showMessage(text, type) {
  const el = $('biz-message');
  el.textContent = text;
  el.className = 'form-message ' + (type || '');
}

function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

$('biz-form').addEventListener('submit', async function (event) {
  event.preventDefault();
  const button = $('biz-button');

  const company = $('b-company').value.trim();
  const contact = $('b-contact').value.trim();
  const email = $('b-email').value.trim().toLowerCase();
  const phone = $('b-phone').value.trim();
  const country = $('b-country').value;
  const volume = $('b-volume').value;
  const workType = $('b-type').value;
  const deadline = $('b-deadline').value.trim();
  const notes = $('b-notes').value.trim();
  const docs = Array.from(document.querySelectorAll('input[name="docs"]:checked')).map(function (c) { return c.value; });

  if (!company) { showMessage('Please enter your company name.', 'error'); return; }
  if (!contact) { showMessage('Please enter the contact person.', 'error'); return; }
  if (!validEmail(email)) { showMessage('Please enter a valid email address.', 'error'); return; }
  if (!country) { showMessage('Please choose the document format.', 'error'); return; }
  if (!docs.length) { showMessage('Please choose at least one document type.', 'error'); return; }
  if (!volume) { showMessage('Please choose how many candidates.', 'error'); return; }
  if (!workType) { showMessage('Please choose one-time or regular work.', 'error'); return; }
  if (!$('b-honest').checked) { showMessage('Please tick the box about real information.', 'error'); return; }
  if (!$('b-consent').checked) { showMessage('Please tick the consent box to continue.', 'error'); return; }

  button.disabled = true;
  showMessage('Sending...', '');
  try {
    const response = await fetch(SUPABASE_URL + '/rest/v1/business_enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_KEY, 'Prefer': 'return=minimal' },
      body: JSON.stringify({
        company_name: company, contact_name: contact, email: email, phone: phone || null,
        doc_format: country, documents: docs.join(', '), volume: volume, work_type: workType,
        deadline: deadline || null, notes: notes || null,
        accepts_real_info_only: true, consent: true
      })
    });
    if (response.ok) {
      showMessage('Thank you! We have your enquiry and will contact you soon.', 'success');
      $('biz-form').reset();
    } else {
      console.error('Supabase error:', response.status, await response.text());
      showMessage('Something went wrong. Please try again.', 'error');
    }
  } catch (error) {
    showMessage('Network problem. Please check your internet and try again.', 'error');
  } finally {
    button.disabled = false;
  }
});