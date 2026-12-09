// ===== Resume Services page =====
// Paste the SAME two values you used in script.js (Supabase Settings > API Keys).
// Use the publishable key only. NEVER use the secret / service_role key here.
const SUPABASE_URL = 'https://rxrclqkmjpgmsdphjfdu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_wFCkZmR3DpJqdl2mqeTikA_LMvGm98o';

const form = document.getElementById('request-form');
const button = document.getElementById('request-button');
const message = document.getElementById('request-message');
const packageSelect = document.getElementById('package');

function showMessage(text, type) {
  message.textContent = text;
  message.className = 'form-message ' + type;
}

// "Choose this" buttons select the package and jump to the form
document.querySelectorAll('.pkg-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    packageSelect.value = btn.dataset.package;
    document.getElementById('request').scrollIntoView({ behavior: 'smooth' });
    document.getElementById('full-name').focus({ preventScroll: true });
  });
});

form.addEventListener('submit', async function (event) {
  event.preventDefault();

  const fullName = document.getElementById('full-name').value.trim();
  const email = document.getElementById('req-email').value.trim().toLowerCase();
  const phone = document.getElementById('phone').value.trim();
  const details = document.getElementById('details').value.trim();
  const consent = document.getElementById('consent').checked;

  if (!fullName) { showMessage('Please enter your name.', 'error'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showMessage('Please enter a valid email address.', 'error'); return; }
  if (!packageSelect.value) { showMessage('Please choose a package.', 'error'); return; }
  if (!consent) { showMessage('Please tick the consent box to continue.', 'error'); return; }

  button.disabled = true;
  showMessage('Sending...', '');

  try {
    const response = await fetch(SUPABASE_URL + '/rest/v1/service_requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        full_name: fullName,
        email: email,
        phone: phone || null,
        package: packageSelect.value,
        details: details || null,
        consent: true
      })
    });

    if (response.ok) {
      showMessage('Thank you! We have your request and will contact you soon.', 'success');
      form.reset();
    } else {
      showMessage('Something went wrong. Please try again.', 'error');
    }
  } catch (error) {
    showMessage('Network problem. Please check your internet and try again.', 'error');
  } finally {
    button.disabled = false;
  }
});