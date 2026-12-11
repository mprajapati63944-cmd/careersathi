// ===== Submit Candidates page =====
// Needs config.js (Supabase settings).

const MAX_CANDIDATES = 30;
const MAX_EDU = 4;
const MAX_JOBS = 5;
const MAX_PROJECTS = 5;
const DRAFT_KEY = 'cs_batch_draft_v1';
const DOC_OPTIONS = ['Resume / CV', 'Cover letter', 'Project explanation', 'Support documents'];

/* ---------- state ---------- */
const state = {
  company: { company: '', contact: '', email: '', format: '', ref: '' },
  personal: false,
  candidates: []
};

function uid() { return Math.random().toString(36).slice(2, 10); }
function today() { return new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
function newUuid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

const blankEdu = () => ({ degree: '', school: '', years: '', grade: '' });
const blankJob = () => ({ company: '', title: '', dates: '', location: '', duties: '', results: '' });
const blankProject = () => ({ name: '', role: '', tools: '', about: '', contribution: '', result: '' });

function newCandidate() {
  return {
    id: uid(), open: true, name: '', email: '', phone: '',
    role: '', received: today(), deadline: '', docs: [],
    education: [blankEdu()], jobs: [blankJob()], skills: '',
    projects: [blankProject()], certs: '', notes: ''
  };
}

/* ---------- draft saving (this browser only) ---------- */
let saveTimer = null;
function saveDraft() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(function () {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch (e) { /* storage may be blocked */ }
  }, 400);
}
function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    if (!d || !Array.isArray(d.candidates)) return false;
    state.company = Object.assign(state.company, d.company || {});
    state.personal = !!d.personal;
    state.candidates = d.candidates.slice(0, MAX_CANDIDATES);
    return state.candidates.length > 0;
  } catch (e) { return false; }
}
function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* ignore */ } }

/* ---------- small helpers ---------- */
function $(id) { return document.getElementById(id); }
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
let fieldCounter = 0;
function field(label, value, onInput, opts) {
  opts = opts || {};
  const wrap = el('div', 'field');
  const id = 'f' + (++fieldCounter);
  const lab = el('label', '', label);
  lab.htmlFor = id;
  let input;
  if (opts.textarea) { input = document.createElement('textarea'); input.rows = opts.rows || 3; }
  else { input = document.createElement('input'); input.type = opts.type || 'text'; }
  input.id = id;
  input.value = value || '';
  input.maxLength = opts.max || (opts.textarea ? 1500 : 150);
  if (opts.placeholder) input.placeholder = opts.placeholder;
  if (opts.min) input.min = opts.min;
  input.addEventListener('input', function () { onInput(input.value); saveDraft(); });
  wrap.appendChild(lab);
  wrap.appendChild(input);
  wrap.input = input;
  return wrap;
}
function button(text, cls, onClick) {
  const b = el('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}
function showMessage(text, type) {
  const m = $('batch-message');
  m.textContent = text;
  m.className = 'form-message ' + (type || '');
}

/* ---------- repeating blocks (education, jobs, projects) ---------- */
function blockList(title, items, max, blank, addLabel, buildFields) {
  const wrap = el('div', 'block-list');
  wrap.appendChild(el('h4', 'sub-title', title));
  items.forEach(function (item, i) {
    const box = el('div', 'block');
    const top = el('div', 'block-top');
    top.appendChild(el('span', '', title + ' ' + (i + 1)));
    top.appendChild(button('Remove', 'mini-btn danger', function () { items.splice(i, 1); saveDraft(); renderAll(); }));
    box.appendChild(top);
    const grid = el('div', 'row');
    buildFields(item).forEach(function (f) { grid.appendChild(f); });
    box.appendChild(grid);
    wrap.appendChild(box);
  });
  const add = button(addLabel, 'mini-btn', function () { items.push(blank()); saveDraft(); renderAll(); });
  add.disabled = items.length >= max;
  wrap.appendChild(add);
  return wrap;
}

/* ---------- one candidate card ---------- */
function renderCard(c, index) {
  const d = el('details', 'cand');
  d.open = c.open;
  d.dataset.id = c.id;
  d.addEventListener('toggle', function () { c.open = d.open; });

  const s = el('summary');
  const title = el('span');
  s.appendChild(title);
  d.appendChild(s);
  function updateTitle() {
    let t = 'Candidate ' + (index + 1);
    const extra = (state.personal && c.name) ? c.name : c.role;
    if (extra) t += ' – ' + extra;
    title.textContent = t;
  }
  updateTitle();

  const body = el('div', 'cand-body');

  if (state.personal) {
    const p = el('div', 'row personal-row');
    p.appendChild(field('Candidate name (optional)', c.name, function (v) { c.name = v; updateTitle(); }, { max: 100 }));
    p.appendChild(field('Candidate email (optional)', c.email, function (v) { c.email = v; }, { type: 'email', max: 254 }));
    p.appendChild(field('Candidate phone (optional)', c.phone, function (v) { c.phone = v; }, { type: 'tel', max: 20 }));
    body.appendChild(p);
  }

  // job title and dates
  const top = el('div', 'row');
  top.appendChild(field('Target job title', c.role, function (v) { c.role = v; updateTitle(); }, { max: 100 }));
  const received = field('Date the request came in', c.received, function (v) { c.received = v; deadline.input.min = v; }, { type: 'date' });
  const deadline = field('Deadline (date needed by)', c.deadline, function (v) { c.deadline = v; }, { type: 'date', min: c.received });
  top.appendChild(received);
  top.appendChild(deadline);
  body.appendChild(top);

  // documents
  const docs = el('fieldset', 'checks-inline');
  docs.appendChild(el('legend', '', 'Documents needed for this candidate'));
  DOC_OPTIONS.forEach(function (name) {
    const lab = el('label', 'check-chip');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = c.docs.indexOf(name) !== -1;
    cb.addEventListener('change', function () {
      c.docs = c.docs.filter(function (x) { return x !== name; });
      if (cb.checked) c.docs.push(name);
      saveDraft();
    });
    lab.appendChild(cb);
    lab.appendChild(el('span', '', name));
    docs.appendChild(lab);
  });
  body.appendChild(docs);

  body.appendChild(blockList('Education', c.education, MAX_EDU, blankEdu, '+ Add education', function (e) {
    return [
      field('Degree and field', e.degree, function (v) { e.degree = v; }, { max: 150 }),
      field('University / college', e.school, function (v) { e.school = v; }, { max: 150 }),
      field('Years', e.years, function (v) { e.years = v; }, { max: 40, placeholder: '2019 - 2023' }),
      field('Grade / GPA (optional)', e.grade, function (v) { e.grade = v; }, { max: 40 })
    ];
  }));

  body.appendChild(blockList('Job', c.jobs, MAX_JOBS, blankJob, '+ Add another job', function (j) {
    return [
      field('Company', j.company, function (v) { j.company = v; }, { max: 150 }),
      field('Job title', j.title, function (v) { j.title = v; }, { max: 100 }),
      field('Dates', j.dates, function (v) { j.dates = v; }, { max: 60, placeholder: 'Jun 2022 - Aug 2024' }),
      field('City, country', j.location, function (v) { j.location = v; }, { max: 100 }),
      field('What the candidate did', j.duties, function (v) { j.duties = v; }, { textarea: true, rows: 3 }),
      field('Results (numbers if available)', j.results, function (v) { j.results = v; }, { textarea: true, rows: 3 })
    ];
  }));

  body.appendChild(field('Skills and tools', c.skills, function (v) { c.skills = v; }, { textarea: true, rows: 3 }));

  body.appendChild(blockList('Project', c.projects, MAX_PROJECTS, blankProject, '+ Add another project', function (p) {
    return [
      field('Project name', p.name, function (v) { p.name = v; }, { max: 150 }),
      field('Candidate’s role', p.role, function (v) { p.role = v; }, { max: 100 }),
      field('Tools and technologies', p.tools, function (v) { p.tools = v; }, { max: 200 }),
      field('What it does and the problem it solves', p.about, function (v) { p.about = v; }, { textarea: true, rows: 3 }),
      field('Candidate’s own contribution', p.contribution, function (v) { p.contribution = v; }, { textarea: true, rows: 3 }),
      field('Result or link', p.result, function (v) { p.result = v; }, { max: 300 })
    ];
  }));

  body.appendChild(field('Certifications and achievements', c.certs, function (v) { c.certs = v; }, { textarea: true, rows: 2 }));
  body.appendChild(field('Notes for us (optional)', c.notes, function (v) { c.notes = v; }, { textarea: true, rows: 2 }));

  const actions = el('div', 'cand-actions');
  actions.appendChild(button('Duplicate this candidate', 'mini-btn', function () {
    if (state.candidates.length >= MAX_CANDIDATES) return;
    const copy = JSON.parse(JSON.stringify(c));
    copy.id = uid(); copy.name = ''; copy.email = ''; copy.phone = ''; copy.open = true;
    state.candidates.splice(index + 1, 0, copy);
    saveDraft(); renderAll();
  }));
  actions.appendChild(button('Remove this candidate', 'mini-btn danger', function () {
    state.candidates.splice(index, 1);
    if (!state.candidates.length) state.candidates.push(newCandidate());
    saveDraft(); renderAll();
  }));
  body.appendChild(actions);

  d.appendChild(body);
  return d;
}

function renderAll() {
  const box = $('cands');
  box.innerHTML = '';
  state.candidates.forEach(function (c, i) { box.appendChild(renderCard(c, i)); });
  $('cand-count').textContent = state.candidates.length + ' of ' + MAX_CANDIDATES + ' candidates';
  $('add-cand').disabled = state.candidates.length >= MAX_CANDIDATES;
}

/* ---------- submit ---------- */
function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
function nonEmpty(obj) { return Object.keys(obj).some(function (k) { return String(obj[k]).trim() !== ''; }); }
function problem(text, cardIndex) {
  showMessage(text, 'error');
  if (cardIndex !== undefined) {
    const card = document.querySelectorAll('.cand')[cardIndex];
    if (card) { card.open = true; card.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
}

async function submitBatch() {
  const co = state.company;
  if (!co.company.trim()) return problem('Please enter your company name.');
  if (!co.contact.trim()) return problem('Please enter the contact person.');
  if (!validEmail(co.email.trim())) return problem('Please enter a valid contact email.');
  if (!co.format) return problem('Please choose the document format.');

  const rows = [];
  const batchId = newUuid();

  for (let i = 0; i < state.candidates.length; i++) {
    const c = state.candidates[i];
    const n = 'Candidate ' + (i + 1) + ': ';
    if (!c.role.trim()) return problem(n + 'please add the target job title.', i);
    if (!c.received) return problem(n + 'please add the date the request came in.', i);
    if (!c.deadline) return problem(n + 'please add the deadline date.', i);
    if (c.deadline < c.received) return problem(n + 'the deadline cannot be before the date the request came in.', i);
    if (!c.docs.length) return problem(n + 'please choose at least one document.', i);
    if (state.personal && c.email.trim() && !validEmail(c.email.trim())) return problem(n + 'the candidate email is not valid.', i);

    const education = c.education.filter(nonEmpty);
    const jobs = c.jobs.filter(nonEmpty);
    const projects = c.projects.filter(nonEmpty);
    for (const e of education) if (!e.degree.trim()) return problem(n + 'please add the degree for each education entry.', i);
    for (const j of jobs) if (!j.company.trim() || !j.title.trim()) return problem(n + 'each job needs a company and a job title.', i);
    for (const p of projects) if (!p.name.trim()) return problem(n + 'each project needs a name.', i);

    rows.push({
      batch_id: batchId,
      company_name: co.company.trim(),
      contact_name: co.contact.trim(),
      contact_email: co.email.trim().toLowerCase(),
      doc_format: co.format,
      reference_code: co.ref.trim() || null,
      candidate_no: i + 1,
      candidate_name: state.personal && c.name.trim() ? c.name.trim() : null,
      candidate_email: state.personal && c.email.trim() ? c.email.trim().toLowerCase() : null,
      candidate_phone: state.personal && c.phone.trim() ? c.phone.trim() : null,
      target_role: c.role.trim(),
      received_date: c.received,
      deadline_date: c.deadline,
      documents: c.docs.join(', '),
      education: education,
      experience: jobs,
      skills: c.skills.trim() || null,
      projects: projects,
      certifications: c.certs.trim() || null,
      notes: c.notes.trim() || null,
      declaration: true,
      consent: true
    });
  }

  if (!$('b-declare').checked) return problem('Please tick the box confirming the details are true.');
  if (!$('b-consent').checked) return problem('Please tick the consent box to continue.');

  const btn = $('submit-btn');
  btn.disabled = true;
  showMessage('Sending ' + rows.length + ' candidate' + (rows.length === 1 ? '' : 's') + '...', '');
  try {
    const response = await fetch(SUPABASE_URL + '/rest/v1/batch_candidates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_KEY, 'Prefer': 'return=minimal' },
      body: JSON.stringify(rows)
    });
    if (response.ok) {
      clearDraft();
      $('form-area').hidden = true;
      $('done-ref').textContent = batchId.slice(0, 8).toUpperCase();
      $('done').hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      console.error('Supabase error:', response.status, await response.text());
      showMessage('Something went wrong. Your draft is safe, please try again.', 'error');
    }
  } catch (error) {
    showMessage('Network problem. Your draft is safe, please check your internet and try again.', 'error');
  } finally {
    btn.disabled = false;
  }
}

/* ---------- wire up ---------- */
const companyFields = { company: 'bc-company', contact: 'bc-contact', email: 'bc-email', format: 'bc-format', ref: 'bc-ref' };

function init() {
  const restored = loadDraft();
  if (!restored) state.candidates = [newCandidate()];

  Object.keys(companyFields).forEach(function (key) {
    const input = $(companyFields[key]);
    input.value = state.company[key] || '';
    const evt = input.tagName === 'SELECT' ? 'change' : 'input';
    input.addEventListener(evt, function () { state.company[key] = input.value; saveDraft(); });
  });

  $('personal-switch').checked = state.personal;
  $('personal-switch').addEventListener('change', function () {
    state.personal = $('personal-switch').checked;
    if (!state.personal) state.candidates.forEach(function (c) { c.name = ''; c.email = ''; c.phone = ''; });
    saveDraft(); renderAll();
  });

  $('add-cand').addEventListener('click', function () {
    if (state.candidates.length >= MAX_CANDIDATES) return;
    state.candidates.forEach(function (c) { c.open = false; });
    state.candidates.push(newCandidate());
    saveDraft(); renderAll();
    const cards = document.querySelectorAll('.cand');
    cards[cards.length - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('submit-btn').addEventListener('click', submitBatch);

  $('clear-draft').addEventListener('click', function () {
    if (!window.confirm('Clear everything you have entered on this page?')) return;
    clearDraft();
    state.company = { company: '', contact: '', email: '', format: '', ref: '' };
    state.personal = false;
    state.candidates = [newCandidate()];
    Object.keys(companyFields).forEach(function (k) { $(companyFields[k]).value = ''; });
    $('personal-switch').checked = false;
    $('b-declare').checked = false;
    $('b-consent').checked = false;
    renderAll();
    showMessage('Draft cleared.', 'success');
  });

  renderAll();
  if (restored) showMessage('We restored your saved draft.', 'success');
}

init();