// ===== Interview Prep Studio =====
// Needs config.js (Supabase), interview-data.js (questions).

function $(id) { return document.getElementById(id); }

function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function showMessage(el, text, type) {
  el.textContent = text;
  el.className = 'form-message ' + (type || '');
}

function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

function labelFor(catId) {
  const c = CATEGORIES.find(function (x) { return x.id === catId; });
  return c ? c.label : catId;
}

// Builds the "how to answer" content for one question
function buildAnswerBlock(item) {
  const box = makeEl('div', 'q-body');
  box.appendChild(makeEl('h4', '', 'How to answer'));
  box.appendChild(makeEl('p', '', item.tip));
  if (item.points && item.points.length) {
    box.appendChild(makeEl('h4', '', 'Cover these points'));
    const ul = makeEl('ul', 'result-list');
    item.points.forEach(function (p) { ul.appendChild(makeEl('li', '', p)); });
    box.appendChild(ul);
  }
  if (item.example) {
    box.appendChild(makeEl('h4', '', 'Example'));
    box.appendChild(makeEl('pre', 'q-example', item.example));
  }
  return box;
}

/* ---------- Question bank (closed until a category is chosen) ---------- */
let activeCat = null;

function renderChips() {
  const wrap = $('chips');
  wrap.innerHTML = '';
  CATEGORIES.forEach(function (c) {
    const total = QUESTIONS.filter(function (x) { return x.cat === c.id; }).length;
    const b = makeEl('button', 'chip');
    b.type = 'button';
    b.appendChild(makeEl('span', 'chip-label', c.label));
    b.appendChild(makeEl('span', 'chip-count', total + (total === 1 ? ' question' : ' questions')));
    b.setAttribute('aria-pressed', String(c.id === activeCat));
    b.setAttribute('aria-controls', 'q-panel');
    b.addEventListener('click', function () {
      activeCat = (activeCat === c.id) ? null : c.id;
      renderChips();
      renderList();
      if (activeCat) { $('q-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    });
    wrap.appendChild(b);
  });
}

function renderList() {
  const panel = $('q-panel');
  const list = $('q-list');
  list.innerHTML = '';

  if (!activeCat) { panel.hidden = true; return; }

  const items = QUESTIONS.filter(function (x) { return x.cat === activeCat; });
  $('q-panel-title').textContent = labelFor(activeCat);
  $('q-count').textContent = items.length + ' question' + (items.length === 1 ? '' : 's');

  items.forEach(function (item) {
    const d = makeEl('details', 'q-item');
    const s = makeEl('summary');
    s.appendChild(makeEl('span', 'q-text', item.q));
    d.appendChild(s);
    d.appendChild(buildAnswerBlock(item));
    list.appendChild(d);
  });
  panel.hidden = false;
}

$('q-close').addEventListener('click', function () {
  activeCat = null;
  renderChips();
  renderList();
  $('bank').scrollIntoView({ behavior: 'smooth' });
});

/* ---------- Practice mode ---------- */
let lastIndex = -1;

function fillPracticeSelect() {
  const sel = $('practice-cat');
  [{ id: 'all', label: 'All categories' }].concat(CATEGORIES).forEach(function (c) {
    const o = document.createElement('option');
    o.value = c.id;
    o.textContent = c.label;
    sel.appendChild(o);
  });
}

function nextPractice() {
  const cat = $('practice-cat').value;
  const pool = QUESTIONS.filter(function (x) { return cat === 'all' || x.cat === cat; });
  if (!pool.length) return;

  let pick;
  do { pick = Math.floor(Math.random() * pool.length); }
  while (pool.length > 1 && QUESTIONS.indexOf(pool[pick]) === lastIndex);
  const item = pool[pick];
  lastIndex = QUESTIONS.indexOf(item);

  const card = $('practice-card');
  card.innerHTML = '';
  card.appendChild(makeEl('span', 'q-cat', labelFor(item.cat)));
  card.appendChild(makeEl('p', 'practice-q', item.q));
  card.appendChild(makeEl('p', 'practice-hint', 'Say your answer out loud first, then check how to answer.'));

  const reveal = makeEl('button', 'btn btn-outline', 'Show how to answer');
  reveal.type = 'button';
  const answer = buildAnswerBlock(item);
  answer.hidden = true;
  reveal.addEventListener('click', function () {
    answer.hidden = !answer.hidden;
    reveal.textContent = answer.hidden ? 'Show how to answer' : 'Hide';
  });
  card.appendChild(reveal);
  card.appendChild(answer);
  $('practice-start').textContent = 'Next question';
}

/* ---------- Mock interview request (Version B) ---------- */
$('mock-form').addEventListener('submit', async function (event) {
  event.preventDefault();
  const msg = $('mock-message');
  const button = $('mock-button');

  const name = $('m-name').value.trim();
  const email = $('m-email').value.trim().toLowerCase();
  const phone = $('m-phone').value.trim();
  const type = $('m-type').value;
  const role = $('m-role').value.trim();
  const notes = $('m-notes').value.trim();

  if (!name) { showMessage(msg, 'Please enter your name.', 'error'); return; }
  if (!validEmail(email)) { showMessage(msg, 'Please enter a valid email address.', 'error'); return; }
  if (!type) { showMessage(msg, 'Please choose an interview type.', 'error'); return; }
  if (!$('m-consent').checked) { showMessage(msg, 'Please tick the consent box to continue.', 'error'); return; }

  button.disabled = true;
  showMessage(msg, 'Sending...', '');
  try {
    const response = await fetch(SUPABASE_URL + '/rest/v1/mock_interview_requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_KEY, 'Prefer': 'return=minimal' },
      body: JSON.stringify({
        full_name: name, email: email, phone: phone || null,
        interview_type: type, target_role: role || null, notes: notes || null, consent: true
      })
    });
    if (response.ok) {
      showMessage(msg, 'Thank you! We have your request and will contact you soon.', 'success');
      $('mock-form').reset();
    } else {
      console.error('Supabase error:', response.status, await response.text());
      showMessage(msg, 'Something went wrong. Please try again.', 'error');
    }
  } catch (error) {
    showMessage(msg, 'Network problem. Please check your internet and try again.', 'error');
  } finally {
    button.disabled = false;
  }
});

/* ---------- start ---------- */
fillPracticeSelect();
$('practice-start').addEventListener('click', nextPractice);
renderChips();
renderList();