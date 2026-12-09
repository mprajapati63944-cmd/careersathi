// ===== Career Guidance Studio =====
// Needs config.js (Supabase settings), quiz-data.js (questions and roles).

const STREAM_BONUS = 6;   // role fits the user's degree stream
const ALL_BONUS = 3;      // role open to every stream

/* ---------- helpers ---------- */
function $(id) { return document.getElementById(id); }

function showMessage(el, text, type) {
  el.textContent = text;
  el.className = 'form-message ' + (type || '');
}

async function saveToSupabase(table, row) {
  return fetch(SUPABASE_URL + '/rest/v1/' + table, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_KEY, 'Prefer': 'return=minimal' },
    body: JSON.stringify(row)
  });
}

function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

/* ---------- quiz state ---------- */
let current = 0;
let picks = [];            // chosen option index for every question
let lastResult = null;     // top roles, saved when the user leaves an email

const quizBox = $('quiz-box');
const resultBox = $('result-box');

function renderQuestion() {
  const q = QUESTIONS[current];
  quizBox.innerHTML = '';

  quizBox.appendChild(makeEl('p', 'quiz-count', 'Question ' + (current + 1) + ' of ' + QUESTIONS.length));

  const bar = makeEl('div', 'progress');
  const fill = makeEl('div', 'progress-fill');
  fill.style.width = ((current) / QUESTIONS.length * 100) + '%';
  bar.appendChild(fill);
  quizBox.appendChild(bar);

  const fieldset = makeEl('fieldset', 'quiz-question');
  fieldset.appendChild(makeEl('legend', '', q.text));

  q.options.forEach(function (opt, index) {
    const label = makeEl('label', 'quiz-option');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'answer';
    input.value = index;
    if (picks[current] === index) input.checked = true;
    input.addEventListener('change', function () {
      picks[current] = index;
      next.disabled = false;
    });
    label.appendChild(input);
    label.appendChild(makeEl('span', '', opt.label));
    fieldset.appendChild(label);
  });
  quizBox.appendChild(fieldset);

  const nav = makeEl('div', 'quiz-nav');
  const back = makeEl('button', 'btn btn-outline', 'Back');
  back.type = 'button';
  back.disabled = current === 0;
  back.addEventListener('click', function () { current--; renderQuestion(); });

  const next = makeEl('button', 'btn', current === QUESTIONS.length - 1 ? 'See my results' : 'Next');
  next.type = 'button';
  next.disabled = picks[current] === undefined;
  next.addEventListener('click', function () {
    if (current === QUESTIONS.length - 1) { showResults(); }
    else { current++; renderQuestion(); }
  });

  nav.appendChild(back);
  nav.appendChild(next);
  quizBox.appendChild(nav);
}

/* ---------- scoring ---------- */
function calculate() {
  const user = { tech: 0, analysis: 0, people: 0, creative: 0, business: 0, detail: 0 };
  let stream = 'other';

  QUESTIONS.forEach(function (q, i) {
    const opt = q.options[picks[i]];
    if (opt.stream) stream = opt.stream;
    if (opt.add) Object.keys(opt.add).forEach(function (d) { user[d] += opt.add[d]; });
  });

  const scored = ROLES.map(function (role) {
    let score = 0;
    const parts = [];
    Object.keys(DIMENSIONS).forEach(function (d) {
      const points = (user[d] || 0) * (role.dims[d] || 0);
      score += points;
      parts.push({ dim: d, points: points });
    });
    if (role.streams.indexOf(stream) !== -1) score += STREAM_BONUS;
    else if (role.streams.indexOf('all') !== -1) score += ALL_BONUS;
    parts.sort(function (a, b) { return b.points - a.points; });
    return { role: role, score: score, topDims: parts.filter(function (p) { return p.points > 0; }).slice(0, 2) };
  });

  scored.sort(function (a, b) { return b.score - a.score; });
  return { stream: stream, top: scored.slice(0, 3) };
}

function list(items) {
  const ul = makeEl('ul', 'result-list');
  items.forEach(function (t) { ul.appendChild(makeEl('li', '', t)); });
  return ul;
}

function showResults() {
  const result = calculate();
  lastResult = result;

  $('quiz-section').hidden = true;
  resultBox.innerHTML = '';
  resultBox.appendChild(makeEl('h2', '', 'Your top 3 roles'));
  resultBox.appendChild(makeEl('p', 'request-intro', 'Based on your answers, these roles may suit you. This is guidance, not a guarantee. Use it as a starting point and explore each role.'));

  const labels = ['Strongest match', 'Good match', 'Worth exploring'];
  result.top.forEach(function (item, i) {
    const card = makeEl('article', 'role-card');
    card.appendChild(makeEl('span', 'badge', labels[i]));
    card.appendChild(makeEl('h3', '', item.role.name));
    card.appendChild(makeEl('p', 'pkg-intro', item.role.summary));

    if (item.topDims.length) {
      const why = item.topDims.map(function (p) { return DIMENSIONS[p.dim]; }).join(' and ');
      card.appendChild(makeEl('p', 'role-why', 'Why it fits: your answers show interest in ' + why + '.'));
    }
    card.appendChild(makeEl('h4', '', 'Skills to build'));
    card.appendChild(list(item.role.skills));
    card.appendChild(makeEl('h4', '', 'How to start'));
    card.appendChild(list(item.role.steps));
    resultBox.appendChild(card);
  });

  // optional email save
  const save = makeEl('form', 'request-form save-form');
  save.noValidate = true;
  save.innerHTML =
    '<h3>Want us to follow up with next steps?</h3>' +
    '<div class="field"><label for="save-email">Email address</label>' +
    '<input id="save-email" type="email" maxlength="254" autocomplete="email"></div>' +
    '<label class="consent"><input id="save-consent" type="checkbox"><span>I agree that CareerSathi may use my email only to contact me about my career guidance.</span></label>' +
    '<button type="submit" class="btn">Save and follow up</button>' +
    '<p id="save-message" class="form-message" role="status" aria-live="polite"></p>';
  save.addEventListener('submit', saveResult);
  resultBox.appendChild(save);

  const actions = makeEl('div', 'hero-actions');
  const again = makeEl('button', 'btn btn-outline', 'Take the quiz again');
  again.type = 'button';
  again.addEventListener('click', restart);
  const resume = makeEl('a', 'btn', 'Get your resume made');
  resume.href = 'resume.html';
  actions.appendChild(resume);
  actions.appendChild(again);
  resultBox.appendChild(actions);

  resultBox.hidden = false;
  resultBox.scrollIntoView({ behavior: 'smooth' });
}

async function saveResult(event) {
  event.preventDefault();
  const msg = $('save-message');
  const email = $('save-email').value.trim().toLowerCase();
  if (!validEmail(email)) { showMessage(msg, 'Please enter a valid email address.', 'error'); return; }
  if (!$('save-consent').checked) { showMessage(msg, 'Please tick the consent box to continue.', 'error'); return; }

  showMessage(msg, 'Saving...', '');
  try {
    const response = await saveToSupabase('quiz_results', {
      email: email,
      stream: lastResult.stream,
      top_roles: lastResult.top.map(function (t) { return t.role.name; }).join(', '),
      answers: picks,
      consent: true
    });
    if (response.ok) { showMessage(msg, 'Thank you! We will contact you soon.', 'success'); }
    else { console.error('Supabase error:', response.status, await response.text()); showMessage(msg, 'Something went wrong. Please try again.', 'error'); }
  } catch (error) {
    showMessage(msg, 'Network problem. Please check your internet and try again.', 'error');
  }
}

function restart() {
  current = 0;
  picks = [];
  lastResult = null;
  resultBox.hidden = true;
  $('quiz-section').hidden = false;
  renderQuestion();
  $('quiz-section').scrollIntoView({ behavior: 'smooth' });
}

/* ---------- counselling request form (Version B) ---------- */
$('counselling-form').addEventListener('submit', async function (event) {
  event.preventDefault();
  const msg = $('counselling-message');
  const button = $('counselling-button');

  const name = $('c-name').value.trim();
  const email = $('c-email').value.trim().toLowerCase();
  const phone = $('c-phone').value.trim();
  const situation = $('c-situation').value;
  const need = $('c-need').value.trim();

  if (!name) { showMessage(msg, 'Please enter your name.', 'error'); return; }
  if (!validEmail(email)) { showMessage(msg, 'Please enter a valid email address.', 'error'); return; }
  if (!situation) { showMessage(msg, 'Please choose your current situation.', 'error'); return; }
  if (!$('c-consent').checked) { showMessage(msg, 'Please tick the consent box to continue.', 'error'); return; }

  button.disabled = true;
  showMessage(msg, 'Sending...', '');
  try {
    const response = await saveToSupabase('counselling_requests', {
      full_name: name, email: email, phone: phone || null,
      situation: situation, need: need || null, consent: true
    });
    if (response.ok) {
      showMessage(msg, 'Thank you! We have your request and will contact you soon.', 'success');
      $('counselling-form').reset();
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
renderQuestion();