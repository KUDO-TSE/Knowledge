// KUDO Knowledge front end: plain JS, no framework (same approach as the KUDO Academy).
const $app = document.getElementById('app');
let me = null; let claude = false;

// ---------- helpers ----------
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === 'html') el.innerHTML = v; // only ever server-rendered, escaped preview HTML
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}
async function api(path, opts = {}) {
  const init = { method: opts.method || 'GET', headers: { 'x-requested-with': 'knowledge' }, credentials: 'same-origin' };
  if (opts.form) init.body = opts.form;
  else if (opts.body !== undefined) { init.body = JSON.stringify(opts.body); init.headers['content-type'] = 'application/json'; }
  const r = await fetch(path, init);
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== '/api/auth/login' && path !== '/api/auth/me') { me = null; route(); throw new Error(data.error || 'Please sign in.'); }
  if (!r.ok) throw new Error(data.error || `Something went wrong (${r.status}).`);
  return data;
}
function toast(msg) {
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.append(t); setTimeout(() => t.remove(), 3200);
}
const when = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const LANGS = ['English', 'French', 'Spanish', 'German', 'Italian', 'Portuguese (Brazil)', 'Arabic', 'Chinese (Simplified)', 'Japanese', 'Korean', 'Dutch', 'Russian'];
const FORMAT_NAMES = { docx: 'Word', pdf: 'PDF', pptx: 'PowerPoint', svg: 'Diagram (SVG)', png: 'Diagram (PNG)' };
const EXAMPLES = [
  ['Build the tender response based on this initial RFP', 'Attach the RFP as PDF or Word'],
  ['Create a 1-pager for my onsite attendees using the Mobile Link', 'Short, for people in the room with their phones'],
  ['Make a technical schematic design of KUDO integrated with a Televic conferencing system', 'Hybrid meeting, interpreters in the room and on KUDO'],
  ['Create a technical guideline for the onsite AV team to display live captions and a QR code on a third-party screen in the room using OBS', 'For the venue technicians'],
  ['Write the answers to this security questionnaire', 'Attach the questionnaire'],
  ['Draft a run of show for a 2-day hybrid conference with 4 languages', 'Times, roles, checks'],
];

// Icons: one stroke family, drawn here (24px grid, 1.75 stroke).
const ICONS = {
  plus: 'M12 5v14M5 12h14',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  team: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.2a3.5 3.5 0 0 1 0 6.6M18 14.8c1.9.7 3.1 2.6 3.5 5.2',
  book: 'M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20M8 7h8',
  close: 'M6 6l12 12M18 6L6 18',
};
const icon = (name) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '1.75'); svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', ICONS[name]); svg.append(path);
  return svg;
};
// An index line: entry, dot leader, locator.
const leader = (entry, loc, attrs = {}) => h('span', { class: 'leader', ...attrs }, h('span', { class: 'entry' }, entry), h('span', { class: 'dots', 'aria-hidden': 'true' }), loc != null ? h('span', { class: 'loc' }, loc) : null);
const brand = () => h('a', { class: 'brand', href: '#/', 'aria-label': 'KUDO Knowledge, new document' }, h('img', { src: '/kudo-logo-white.svg', alt: 'KUDO' }), h('span', {}, 'Knowledge'));

function shell(active, ...content) {
  const nav = [['#/docs', 'My documents', 'docs', 'doc'], ['#/team', 'Team documents', 'team', 'team'], ['#/library', 'Library', 'library', 'book']];
  return h('div', { class: 'app' },
    h('header', { class: 'rail-nav' },
      brand(),
      h('a', { class: 'btn primary new', href: '#/', 'aria-current': active === 'new' ? 'page' : null }, icon('plus'), h('span', { class: 'label' }, 'New document')),
      h('nav', { 'aria-label': 'Main' }, h('ul', { class: 'navlist' }, nav.map(([href, label, key, ic]) => h('li', {}, h('a', { href, 'aria-current': key === active ? 'page' : null }, icon(ic), label))))),
      h('div', { class: 'foot' },
        h('div', { class: 'who' }, h('b', {}, me.name), h('small', {}, me.role === 'admin' ? 'Admin' : (me.team || 'KUDO'))),
        h('button', { type: 'button', on: { click: async () => { await api('/api/auth/logout', { method: 'POST' }); me = null; route(); } } }, 'Sign out'))),
    h('main', { id: 'main', class: 'desk', tabindex: '-1' }, content));
}
const render = (...nodes) => { $app.replaceChildren(...nodes.flat()); window.scrollTo(0, 0); };

// ---------- sign-in ----------
function signIn() {
  const err = h('div', { class: 'err', role: 'alert', hidden: true });
  const email = h('input', { type: 'email', autocomplete: 'username', required: true });
  const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const btn = h('button', { class: 'btn primary', type: 'submit' }, 'Sign in');
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => h('span', { class: l === 'K' ? 'on' : null }, l));
  render(h('main', { id: 'main', class: 'signin' },
    h('div', { class: 'plate' },
      brand(),
      h('div', { class: 'alphabet', 'aria-hidden': 'true' }, letters),
      h('p', {}, 'KUDO documents written from KUDO sources: tender responses, guidelines, one-pagers, schematics.')),
    h('div', { class: 'form-side' },
      h('form', { on: { submit: async (e) => {
        e.preventDefault(); err.hidden = true; btn.disabled = true;
        try { const r = await api('/api/auth/login', { method: 'POST', body: { email: email.value, password: pw.value } }); me = r.user; await boot(); } catch (x) { err.textContent = x.message; err.hidden = false; } finally { btn.disabled = false; }
      } } },
      h('h1', {}, 'Sign in'),
      h('p', { class: 'note', style: 'margin:0' }, 'Use your KUDO Academy email and password.'),
      err, h('label', { class: 'field' }, 'Email', email), h('label', { class: 'field' }, 'Password', pw), btn))));
  email.focus();
}

// ---------- new document ----------
const draft = { prompt: '', files: [], language: '', audience: '', formats: [] };
function compose(errorMsg) {
  const err = h('div', { class: 'err', role: 'alert', hidden: !errorMsg }, errorMsg || '');
  const ta = h('textarea', { 'aria-label': 'Describe the document you need', placeholder: 'Describe the document: who it\'s for, the event or client situation, and what it must cover.', on: { input: () => { draft.prompt = ta.value; } } });
  ta.value = draft.prompt;
  const fileInput = h('input', { type: 'file', multiple: true, class: 'sr', accept: '.pdf,.docx,.txt,.md,.csv,.json,.html,.png,.jpg,.jpeg,.webp', on: { change: () => { draft.files.push(...fileInput.files); fileInput.value = ''; drawFiles(); } } });
  const filesBox = h('div', { class: 'files' });
  const drawFiles = () => filesBox.replaceChildren(...draft.files.map((f, i) => h('span', { class: 'file' }, f.name, h('button', { type: 'button', 'aria-label': `Remove ${f.name}`, on: { click: () => { draft.files.splice(i, 1); drawFiles(); } } }, icon('close')))));
  drawFiles();
  const lang = h('input', { type: 'text', list: 'langs', placeholder: 'Same as my request', value: draft.language, on: { input: (e) => { draft.language = e.target.value; } } });
  const aud = h('input', { type: 'text', placeholder: 'e.g. venue AV technicians', value: draft.audience, on: { input: (e) => { draft.audience = e.target.value; } } });
  const fmts = h('div', { class: 'formats', role: 'group', 'aria-label': 'Formats' }, Object.entries(FORMAT_NAMES).filter(([k]) => k !== 'png').map(([k, v]) => h('label', {}, h('input', { type: 'checkbox', checked: draft.formats.includes(k), on: { change: (e) => { draft.formats = e.target.checked ? [...draft.formats, k] : draft.formats.filter((x) => x !== k); } } }), k === 'svg' ? 'Diagram' : v)));
  const go = h('button', { class: 'btn primary', type: 'submit', disabled: !claude }, 'Continue');
  const form = h('form', { on: { submit: async (e) => {
    e.preventDefault(); err.hidden = true;
    if (draft.prompt.trim().length < 8) { err.textContent = 'Describe the document you need in a sentence or two.'; err.hidden = false; ta.focus(); return; }
    const fd = new FormData();
    fd.append('prompt', draft.prompt); fd.append('language', draft.language); fd.append('audience', draft.audience); fd.append('formats', draft.formats.join(','));
    for (const f of draft.files) fd.append('files', f);
    thinking();
    try {
      const { doc } = await api('/api/docs', { method: 'POST', form: fd });
      Object.assign(draft, { prompt: '', files: [], language: '', audience: '', formats: [] });
      if (!doc.plan.questions?.length) return startWriting(doc, []);
      questions(doc);
    } catch (x) { compose(x.message); }
  } } },
  h('div', { class: 'composer' }, ta, filesBox,
    h('div', { class: 'bar' }, h('label', { class: 'btn small' }, fileInput, 'Attach files'), h('span', { class: 'note grow' }, 'RFPs, questionnaires, floor plans, photos'), go)),
  h('div', { class: 'options' },
    h('label', { class: 'field' }, 'Language', lang, h('datalist', { id: 'langs' }, LANGS.map((l) => h('option', { value: l })))),
    h('label', { class: 'field' }, 'Who will read it', aud),
    h('div', { class: 'field full' }, h('span', {}, 'Formats you need'), fmts)));
  render(shell('new', h('div', { class: 'col' },
    h('h1', {}, 'What do you need to write?'),
    h('p', { class: 'lede' }, 'Say what it is, who reads it and what it has to cover. Knowledge writes it from the KUDO Academy courses, the Help Center, KUDO collateral, the team library and your files. You check it, edit it and download it.'),
    claude ? null : h('div', { class: 'err' }, 'Writing is off until an admin adds the Claude API key in Railway.'),
    err, form,
    h('section', { class: 'examples', 'aria-labelledby': 'ex' }, h('h2', { id: 'ex' }, 'Or start from one of these'),
      h('ul', {}, EXAMPLES.map(([p, sub]) => h('li', {}, h('button', { type: 'button', on: { click: () => { draft.prompt = p; ta.value = p; ta.focus(); } } }, leader(p, sub)))))))));
}

function thinking() {
  render(shell('new', h('div', { class: 'col writing' }, h('h1', {}, 'Reading your request'), h('div', { class: 'pen', 'aria-hidden': 'true' }, h('i', { style: 'width:40%' })), h('p', { class: 'lede', role: 'status' }, 'Working out what kind of document this is and what to ask you. A few seconds.'))));
}

function questions(doc) {
  const p = doc.plan; const answers = p.questions.map((q) => ({ id: q.id, question: q.question, answer: '' }));
  const err = h('div', { class: 'err', role: 'alert', hidden: true });
  render(shell('new', h('div', { class: 'col' },
    h('h1', {}, 'A few quick questions'),
    h('div', { class: 'planline' }, leader(p.doc_type, `in ${p.language}`), leader('Written for', p.audience)),
    h('p', { class: 'lede' }, 'Your answers make the document fit. Skip what you don\'t know yet: it gets marked to confirm.'),
    p.questions.map((q, i) => {
      const other = h('input', { type: 'text', placeholder: 'Or type your answer', 'aria-label': `Your answer to: ${q.question}`, on: { input: (e) => { answers[i].answer = e.target.value; box.querySelectorAll('.choice').forEach((b) => b.setAttribute('aria-pressed', 'false')); } } });
      const box = h('div', { class: 'question' }, h('p', {}, q.question),
        h('div', { class: 'choices' }, (q.options || []).map((o) => h('button', { type: 'button', class: 'choice', 'aria-pressed': 'false', on: { click: (e) => { answers[i].answer = o; other.value = ''; box.querySelectorAll('.choice').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } } }, o))),
        other);
      return box;
    }),
    err,
    h('div', { class: 'actions' },
      h('button', { class: 'btn primary', on: { click: () => startWriting(doc, answers).catch((x) => { err.textContent = x.message; err.hidden = false; }) } }, 'Write the document'),
      h('button', { class: 'btn quiet', on: { click: () => startWriting(doc, answers.map((a) => ({ ...a, answer: '' }))).catch((x) => { err.textContent = x.message; err.hidden = false; }) } }, 'Skip the questions')))));
}

async function startWriting(doc, answers) {
  await api(`/api/docs/${doc.id}/generate`, { method: 'POST', body: { answers } });
  location.hash = `#/doc/${doc.id}`;
}

// ---------- document ----------
let poll = null;
const STEPS = ['Finding the KUDO sources that fit', 'Reading your files', 'Writing the sections', 'Drawing the diagrams', 'Marking what needs confirming'];
function writing(doc) {
  const started = new Date(doc.updatedAt).getTime();
  const sec = Math.max(0, (Date.now() - started) / 1000);
  const step = Math.min(STEPS.length - 1, Math.floor(sec / 25));
  render(shell('docs', h('div', { class: 'col writing' },
    h('h1', {}, doc.title),
    h('div', { class: 'pen', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(((step + 0.5) / STEPS.length) * 100)}%` })),
    h('ol', { class: 'steps', role: 'status' }, STEPS.map((s, i) => h('li', { class: i < step ? 'done' : i === step ? 'now' : '' }, leader(s, i < step ? 'done' : i === step ? 'now' : 'next')))),
    h('p', { class: 'note' }, 'Most documents take 1 to 4 minutes. You can leave this page: writing carries on and the document lands in My documents.'))));
}

async function docPage(id) {
  clearTimeout(poll);
  let doc;
  const at = location.hash;
  try { ({ doc } = await api(`/api/docs/${id}`)); } catch (x) { return render(shell('docs', h('div', { class: 'col' }, h('div', { class: 'err' }, x.message)))); }
  if (location.hash !== at) return; // the person moved on while this loaded
  if (doc.status === 'generating') { writing(doc); poll = setTimeout(() => { if (location.hash === `#/doc/${id}`) docPage(id); }, 4000); return; }
  if (doc.status === 'failed' || !doc.spec) {
    return render(shell('docs', h('div', { class: 'col' }, h('h1', {}, doc.title), h('div', { class: 'err' }, doc.error || 'Knowledge couldn\'t write this document.'),
      h('p', { class: 'request' }, doc.prompt),
      doc.canEdit ? h('div', { class: 'actions' }, h('button', { class: 'btn primary', on: { click: () => startWriting(doc, doc.answers || []).then(() => docPage(id)).catch((x) => toast(x.message)) } }, 'Try again')) : null)));
  }
  drawDoc(doc);
}

function drawDoc(doc) {
  const spec = doc.spec; const edit = doc.canEdit;
  const save = async (patch) => { const r = await api(`/api/docs/${doc.id}`, { method: 'PUT', body: patch }); doc = r.doc; return r.doc; };
  const sectionsBody = () => doc.spec.sections.map((s) => ({ heading: s.heading, markdown: s.markdown }));

  const title = h('textarea', { class: 'doc-title', rows: 1, 'aria-label': 'Title', readOnly: !edit, on: { change: async () => { await save({ title: title.value }); toast('Title saved'); }, input: () => fit(title) } });
  title.value = spec.title;
  const fit = (t) => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; };
  const sub = h('textarea', { class: 'doc-sub', rows: 1, 'aria-label': 'Subtitle', placeholder: edit ? 'Add a subtitle' : '', readOnly: !edit, on: { change: async () => { await save({ subtitle: sub.value }); toast('Subtitle saved'); }, input: () => fit(sub) } });
  sub.value = spec.subtitle || '';

  const sections = spec.sections.map((s, i) => {
    const el = h('section', { class: 'section', 'aria-labelledby': `s${i}` });
    const view = () => {
      el.classList.remove('editing');
      const body = h('div', { class: 'body', html: s.html });
      // A diagram's number is its place in the whole document, read at click time.
      body.querySelectorAll('figure.diagram').forEach((fig) => {
        const n = () => [...document.querySelectorAll('figure.diagram')].indexOf(fig);
        fig.append(h('div', { class: 'diagram-actions' }, h('button', { class: 'btn small', on: { click: () => download(doc, 'svg', n()) } }, 'Download SVG'), h('button', { class: 'btn small', on: { click: () => download(doc, 'png', n()) } }, 'Download PNG')));
      });
      el.replaceChildren(
        h('h2', { id: `s${i}` }, s.heading),
        edit ? h('div', { class: 'tools' },
          h('button', { class: 'btn quiet small', on: { click: editor } }, 'Edit'),
          h('button', { class: 'btn quiet small', on: { click: rewrite } }, 'Rewrite'),
          i > 0 ? h('button', { class: 'btn quiet small', 'aria-label': `Move ${s.heading} up`, on: { click: () => move(i, -1) } }, 'Move up') : null,
          i < spec.sections.length - 1 ? h('button', { class: 'btn quiet small', 'aria-label': `Move ${s.heading} down`, on: { click: () => move(i, 1) } }, 'Move down') : null,
          spec.sections.length > 1 ? h('button', { class: 'btn quiet small danger', on: { click: () => removeSection(i) } }, 'Remove') : null) : null,
        body);
    };
    const editor = () => {
      el.classList.add('editing');
      const head = h('input', { type: 'text', value: s.heading, 'aria-label': 'Section heading' });
      const md = h('textarea', { 'aria-label': 'Section text (Markdown)' }); md.value = s.markdown;
      el.replaceChildren(h('div', { class: 'editor' }, head, md,
        h('p', { class: 'hint' }, 'Markdown: ### sub-heading, - bullet, 1. step, | table |, > **Note:** callout, ![Caption](kudo:picture) on its own line for a picture. [[To confirm: ...]] highlights a point to check; [S3] points to a source.'),
        picturePicker(md),
        h('div', { class: 'actions', style: 'margin-top:0' },
          h('button', { class: 'btn primary small', on: { click: async () => { const all = sectionsBody(); all[i] = { heading: head.value, markdown: md.value }; await save({ sections: all }); drawDoc(doc); toast('Section saved'); } } }, 'Save section'),
          h('button', { class: 'btn quiet small', on: { click: view } }, 'Cancel'))));
      md.style.height = `${Math.min(700, Math.max(260, md.scrollHeight + 10))}px`;
      md.focus();
    };
    const rewrite = () => {
      el.classList.add('editing');
      const ins = h('input', { type: 'text', placeholder: 'What should change? e.g. shorter, add a troubleshooting table, more formal', 'aria-label': 'What should change' });
      const btn = h('button', { class: 'btn primary small' }, 'Rewrite this section');
      const box = h('div', { class: 'editor' }, h('h2', {}, s.heading), ins, h('div', { class: 'actions', style: 'margin-top:0' }, btn, h('button', { class: 'btn quiet small', on: { click: view } }, 'Cancel')));
      btn.addEventListener('click', async () => {
        btn.disabled = true; btn.textContent = 'Rewriting, about a minute';
        try { const r = await api(`/api/docs/${doc.id}/sections/${i}/rewrite`, { method: 'POST', body: { instruction: ins.value } }); doc = r.doc; drawDoc(doc); toast('Section rewritten'); } catch (x) { toast(x.message); btn.disabled = false; btn.textContent = 'Rewrite this section'; }
      });
      ins.addEventListener('keydown', (e) => { if (e.key === 'Enter') btn.click(); });
      el.replaceChildren(box); ins.focus();
    };
    view();
    return el;
  });
  const move = async (i, d) => { const all = sectionsBody(); [all[i], all[i + d]] = [all[i + d], all[i]]; await save({ sections: all }); drawDoc(doc); };
  const removeSection = async (i) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`Remove the section "${spec.sections[i].heading}"? Its text will be gone.`)) return;
    const all = sectionsBody(); all.splice(i, 1); await save({ sections: all }); drawDoc(doc); toast('Section removed');
  };
  const addSection = async () => { const all = sectionsBody(); all.push({ heading: 'New section', markdown: 'Write here.' }); await save({ sections: all }); drawDoc(doc); };

  const confirmItems = (spec.to_confirm || []);
  const side = h('aside', { class: 'side', 'aria-label': 'Contents, points to confirm and sources' },
    h('nav', { 'aria-labelledby': 'toc-h' }, h('h3', { id: 'toc-h' }, 'Contents'),
      h('ol', { class: 'toc' }, spec.sections.map((s, i) => h('li', {}, h('a', { href: `#s${i}`, on: { click: (e) => { e.preventDefault(); document.getElementById(`s${i}`)?.closest('.section')?.scrollIntoView({ behavior: 'smooth' }); } } }, leader(s.heading, String(i + 1))))))),
    doc.toConfirm ? h('div', { class: 'tocheck', role: 'note' }, h('b', {}, `${doc.toConfirm} ${doc.toConfirm === 1 ? 'point' : 'points'} to confirm before you send it`),
      confirmItems.length ? h('ul', {}, confirmItems.slice(0, 12).map((c) => h('li', {}, c))) : null) : null,
    h('div', {}, h('h3', {}, 'Sources'),
      doc.sources.length ? h('ol', { class: 'sources' }, doc.sources.map((s) => h('li', { id: `src-${s.id}` },
        h('span', { class: 'sid' }, s.id.slice(1)), s.url ? h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title) : s.title,
        h('span', { class: 'origin' }, s.origin), h('details', {}, h('summary', {}, 'Excerpt'), s.excerpt)))) : h('p', { class: 'note' }, 'No sources were used.'),
      h('p', { class: 'note' }, 'The small numbers in the text point here. Downloads leave them out.')),
    h('div', {}, h('h3', {}, 'The request'), h('p', { class: 'request' }, doc.prompt),
      (doc.answers || []).filter((a) => a.answer).map((a) => h('p', { class: 'request' }, `${a.question} ${a.answer}`))));

  const bar = h('div', { class: 'download-bar', role: 'group', 'aria-label': 'Download this document' },
    h('span', { class: 'download-label' }, 'Download'),
    h('button', { class: 'btn primary small', on: { click: () => download(doc, 'docx') } }, 'Word'),
    h('button', { class: 'btn primary small', disabled: !doc.pdfOk, title: doc.pdfOk ? null : 'PDF can\'t draw this script yet: use Word, then save as PDF', on: { click: () => download(doc, 'pdf') } }, 'PDF'),
    h('button', { class: 'btn primary small', on: { click: () => download(doc, 'pptx') } }, 'PowerPoint'),
    h('button', { class: 'btn quiet small', on: { click: () => download(doc, 'md') } }, 'Markdown'),
    h('span', { class: 'spacer' }),
    h('button', { class: 'btn small', on: { click: async () => { const r = await api(`/api/docs/${doc.id}/duplicate`, { method: 'POST' }); location.hash = `#/doc/${r.doc.id}`; toast('Copy made'); } } }, 'Make a copy'),
    doc.canEdit ? h('button', { class: 'btn small danger', on: { click: async () => {
      // eslint-disable-next-line no-alert
      if (!window.confirm(`Delete "${spec.title}"? This can't be undone.`)) return;
      await api(`/api/docs/${doc.id}`, { method: 'DELETE' }); location.hash = '#/docs'; toast('Document deleted');
    } } }, 'Delete') : null);

  render(shell(doc.mine ? 'docs' : 'team', h('div', { class: 'docwrap' },
    h('div', {}, bar,
      h('article', { class: 'sheet' },
        title, sub,
        h('div', { class: 'doc-meta' }, `${spec.doc_type}, in ${spec.language}, updated ${when(doc.updatedAt)}`),
        doc.error ? h('div', { class: 'err' }, doc.error) : null,
        sections,
        edit ? h('div', { class: 'actions' }, h('button', { class: 'btn quiet', on: { click: addSection } }, 'Add a section')) : null)),
    side)));
  fit(title); fit(sub);
  // A wide drawing keeps readable text: it scrolls sideways instead of shrinking below 70% of its size.
  document.querySelectorAll('figure.diagram svg').forEach((svg) => { svg.style.minWidth = `${Math.min(1400, Math.round(Number(svg.getAttribute('width')) * 0.55))}px`; });
  document.querySelectorAll('.src').forEach((b) => b.addEventListener('click', () => {
    const li = document.getElementById(`src-${b.dataset.src}`); if (!li) return;
    document.querySelectorAll('.sources li.lit').forEach((x) => x.classList.remove('lit'));
    li.classList.add('lit'); li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }));
}

// Picture picker in the section editor: the KUDO image library, inserted where the cursor is.
let pictureList = null;
function picturePicker(md) {
  const sel = h('select', { 'aria-label': 'Insert a picture', class: 'picture-pick' }, h('option', { value: '' }, 'Insert a picture from the KUDO library'));
  (pictureList ? Promise.resolve(pictureList) : api('/api/images').then((r) => { pictureList = r.images; return pictureList; })).then((list) => {
    for (const p of list) sel.append(h('option', { value: p.id }, `${p.title} (${p.kind})`));
  }).catch(() => {});
  sel.addEventListener('change', () => {
    const p = (pictureList || []).find((x) => x.id === sel.value); if (!p) return;
    const at = md.selectionStart ?? md.value.length;
    const snippet = `\n\n![${p.title}](kudo:${p.id})\n\n`;
    md.value = md.value.slice(0, at) + snippet + md.value.slice(at);
    md.focus(); md.selectionStart = md.selectionEnd = at + snippet.length; sel.value = '';
  });
  return sel;
}

async function download(doc, format, diagram) {
  toast(`Preparing the ${{ docx: 'Word', pdf: 'PDF', pptx: 'PowerPoint', md: 'Markdown', svg: 'SVG', png: 'PNG' }[format] || ''} file`);
  try {
    const r = await fetch(`/api/docs/${doc.id}/export/${format}${diagram != null ? `?diagram=${diagram}` : ''}`, { credentials: 'same-origin' });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'The export failed.');
    const name = decodeURIComponent((r.headers.get('content-disposition') || '').match(/filename\*=UTF-8''([^;]+)/)?.[1] || `document.${format}`);
    const url = URL.createObjectURL(await r.blob());
    const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch (x) { toast(x.message); }
}

// ---------- lists, set as a book index ----------
const initial = (t) => { const c = String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
const dayLabel = (d) => {
  const day = new Date(d); const now = new Date();
  const diff = Math.round((new Date(now.toDateString()) - new Date(day.toDateString())) / 86400000);
  return diff === 0 ? 'Today' : diff === 1 ? 'Yesterday' : day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: day.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
};

// items: [{ title, date, ...}], entry(item) -> <li> content. Groups by first letter (A to Z) or by day (newest).
function indexList({ items, entry, order, noun }) {
  const holder = h('div');
  let mode = order; let q = '';
  const draw = () => {
    const shown = items.filter((it) => !q || `${it.title} ${it.sub || ''}`.toLowerCase().includes(q));
    const groups = new Map();
    const sorted = [...shown].sort(mode === 'az' ? (a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }) : (a, b) => new Date(b.date) - new Date(a.date));
    for (const it of sorted) { const k = mode === 'az' ? initial(it.title) : dayLabel(it.date); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); }
    const gid = (k) => `g-${k.replace(/[^A-Za-z0-9#]/g, '-')}`;
    const body = shown.length ? h('div', { class: 'index-wrap' },
      h('div', {}, [...groups].map(([k, list]) => h('section', { class: 'index-group', id: gid(k), 'aria-label': k },
        h('div', { class: `index-letter${mode === 'az' ? '' : ' word'}`, 'aria-hidden': 'true' }, k),
        h('ul', { class: 'entries' }, list.map((it) => h('li', {}, entry(it))))))),
      mode === 'az' ? h('ol', { class: 'thumbs', 'aria-label': 'Jump to a letter' }, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'].map((l) => h('li', {}, groups.has(l)
        ? h('a', { href: `#${gid(l)}`, on: { click: (e) => { e.preventDefault(); document.getElementById(gid(l)).scrollIntoView({ behavior: 'smooth' }); } } }, l)
        : h('span', { 'aria-hidden': 'true' }, l)))) : h('span'))
      : h('p', { class: 'empty' }, q ? `No ${noun} match "${q}".` : null);
    holder.replaceChildren(
      h('div', { class: 'listbar' },
        h('div', { class: 'seg', role: 'group', 'aria-label': 'Order' },
          h('button', { type: 'button', 'aria-pressed': String(mode === 'new'), on: { click: () => { mode = 'new'; draw(); } } }, 'Newest'),
          h('button', { type: 'button', 'aria-pressed': String(mode === 'az'), on: { click: () => { mode = 'az'; draw(); } } }, 'A to Z')),
        search, h('span', { class: 'count' }, `${shown.length} ${shown.length === 1 ? noun.replace(/s$/, '') : noun}`)),
      body);
  };
  const search = h('input', { type: 'text', placeholder: 'Find by title or type', 'aria-label': `Find ${noun}`, on: { input: (e) => { q = e.target.value.trim().toLowerCase(); draw(); search.focus(); } } });
  draw();
  return holder;
}

async function docList(scope) {
  const { docs } = await api(`/api/docs${scope === 'team' ? '?scope=all' : ''}`);
  const status = { generating: 'Writing', failed: 'Failed', draft: 'Waiting for answers' };
  const team = scope === 'team';
  const items = docs.map((d) => ({ ...d, date: d.updatedAt, sub: [d.docType, team ? d.author : null].filter(Boolean).join(', ') }));
  render(shell(scope, h('div', { class: 'col wide' },
    h('h1', {}, team ? 'Team documents' : 'My documents'),
    h('p', { class: 'lede' }, team ? 'Every finished document the team wrote with Knowledge. Open one and make a copy to start from it.' : 'Everything you wrote, with the newest first.'),
    docs.length ? indexList({ items, noun: 'documents', order: team ? 'az' : 'new',
      entry: (d) => [h('a', { class: 'row', href: `#/doc/${d.id}` }, leader(h('span', { class: 'title' }, d.title), `${d.language}, ${when(d.updatedAt)}`), h('span', { class: 'sub' }, d.sub)),
        d.status !== 'ready' ? h('span', { class: `status ${d.status}` }, status[d.status]) : null] })
      : h('p', { class: 'empty' }, team ? 'No finished documents yet. ' : 'Nothing here yet. ', h('a', { href: '#/' }, 'Write your first document'), '.'))));
}

async function library() {
  const { items } = await api('/api/library');
  const admin = me.role === 'admin';
  const err = h('div', { class: 'err', role: 'alert', hidden: true });
  const form = admin ? h('form', { class: 'libform', on: { submit: async (e) => {
    e.preventDefault(); err.hidden = true;
    try { await api('/api/library', { method: 'POST', form: new FormData(e.target) }); toast('Added to the library'); library(); } catch (x) { err.textContent = x.message; err.hidden = false; }
  } } },
  h('h2', {}, 'Add a validated document'),
  h('div', { class: 'two' }, h('label', { class: 'field' }, 'Title', h('input', { type: 'text', name: 'title', required: true, placeholder: 'e.g. Tender response, UN agency, 2026' })),
    h('label', { class: 'field' }, 'Type', h('select', { name: 'kind' }, ['RFP response', 'Technical guideline', 'Schematic', 'Attendee one-pager', 'Security answers', 'Proposal', 'Other'].map((k) => h('option', {}, k))))),
  h('label', { class: 'field' }, 'File (PDF, Word or text)', h('input', { type: 'file', name: 'file', accept: '.pdf,.docx,.txt,.md' })),
  h('label', { class: 'field' }, 'Or paste the text', h('textarea', { name: 'text', rows: 4 })),
  err, h('div', {}, h('button', { class: 'btn primary', type: 'submit' }, 'Add to the library'))) : null;
  const list = items.map((it) => ({ ...it, date: it.created_at, sub: [it.kind, it.filename, `${Math.round(it.chars / 1000)}k characters`, it.added_by].filter(Boolean).join(', ') }));
  render(shell('library', h('div', { class: 'col wide' },
    h('h1', {}, 'Library'),
    h('p', { class: 'lede' }, 'Documents the team has checked: past tender responses, guidelines, schematics. Knowledge borrows their structure and wording when a new request is close.', admin ? '' : ' Admins add and archive them.'),
    form,
    items.length ? indexList({ items: list, noun: 'documents', order: 'az',
      entry: (it) => [h('div', { class: 'row' }, leader(h('span', { class: 'title' }, it.title), when(it.created_at)), h('span', { class: 'sub' }, it.sub)),
        it.archived ? h('span', { class: 'status archived' }, 'Archived') : null,
        admin ? h('button', { class: 'btn small', on: { click: async () => { await api(`/api/library/${it.id}`, { method: 'PUT', body: { archived: !it.archived } }); library(); } } }, it.archived ? 'Use again' : 'Archive') : null] })
      : h('p', { class: 'empty' }, 'The library is empty. ', admin ? 'Add a first validated document above.' : 'An admin adds validated documents here.'))));
}

// ---------- routing ----------
async function route() {
  clearTimeout(poll);
  if (!me) return signIn();
  const hash = location.hash || '#/';
  try {
    const m = hash.match(/^#\/doc\/(\d+)/);
    if (m) return await docPage(Number(m[1]));
    if (hash === '#/docs') return await docList('docs');
    if (hash === '#/team') return await docList('team');
    if (hash === '#/library') return await library();
    return compose();
  } catch (x) { render(shell('', h('div', { class: 'col' }, h('div', { class: 'err' }, x.message)))); }
}
async function boot() {
  try { const r = await api('/api/auth/me'); me = r.user; claude = r.claude; } catch { me = null; }
  route();
}
window.addEventListener('hashchange', route);
boot();
