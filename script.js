// ===== CareerSathi waitlist =====
// Step 1: paste your own values from Supabase (Settings > API).
// Use the "Project URL" and the "anon public" (or "publishable") key.
// NEVER paste the service_role / secret key here.
const SUPABASE_URL = 'https://rxrclqkmjpgmsdphjfdu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_wFCkZmR3DpJqdl2mqeTikA_LMvGm98o';

const form = document.getElementById('waitlist-form');
const emailInput = document.getElementById('email');
const button = document.getElementById('waitlist-button');
const message = document.getElementById('form-message');

function showMessage(text, type) {
  message.textContent = text;
  message.className = 'form-message ' + type;
}

form.addEventListener('submit', async function (event) {
  event.preventDefault();

  const email = emailInput.value.trim().toLowerCase();
  if (!email) {
    showMessage('Please enter your email address.', 'error');
    return;
  }

  button.disabled = true;
  showMessage('Saving...', '');

  try {
    const response = await fetch(SUPABASE_URL + '/rest/v1/waitlist', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ email: email })
    });

    if (response.ok) {
      showMessage('Thank you! You are on the list.', 'success');
      form.reset();
    } else if (response.status === 409) {
      // 409 = this email is already saved (unique rule in the database)
      showMessage('You are already on the list.', 'success');
    } else {
      showMessage('Something went wrong. Please try again.', 'error');
    }
  } catch (error) {
    showMessage('Network problem. Please check your internet and try again.', 'error');
  } finally {
    button.disabled = false;
  }
});