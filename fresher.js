// ===== Fresher offer: marks the request when "I am a fresher" is ticked =====
// Adds a short tag at the start of the notes box, so you can see it in Supabase.
// Loaded before resume.js, so the tag is in place when the form is sent.
(function () {
  var form = document.getElementById('request-form');
  var box = document.getElementById('fresher');
  var details = document.getElementById('details');
  if (!form || !box || !details) return;

  var TAG = '[Fresher offer requested]';

  function sync() {
    var value = details.value;
    var hasTag = value.indexOf(TAG) === 0;
    if (box.checked && !hasTag) {
      details.value = TAG + (value ? ' ' + value : '');
    } else if (!box.checked && hasTag) {
      details.value = value.slice(TAG.length).replace(/^\s+/, '');
    }
  }

  box.addEventListener('change', sync);
  form.addEventListener('submit', sync);
})();