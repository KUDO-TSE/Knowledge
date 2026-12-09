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

function shell(active, ...content) {
  const nav = [['#/', 'New document', 'new'], ['#/docs', 'My documents', 'docs'], ['#/team', 'Team documents', 'team'], ['#/library', 'Library', 'library']];
  return [
    h('header', { class: 'top' },
      h('a', { class: 'brand', href: '#/', 'aria-label': 'KUDO Knowledge, new document' }, h('img', { src: '/kudo-logo-navy.png', alt: 'KUDO' }), h('span', {}, 'Knowledge')),
      h('nav', { class: 'nav', 'aria-label': 'Main' }, nav.map(([href, label, key]) => h('a', { href, 'aria-current': key === active ? 'page' : null }, label))),
      h('div', { class: 'who' }, h('span', {}, me.name), h('button', { class: 'btn quiet small', on: { click: async () => { await api('/api/auth/logout', { method: 'POST' }); me = null; route(); } } }, 'Sign out'))),
    h('main', { id: 'main', class: 'desk', tabindex: '-1' }, content),
  ];
}
const render = (...nodes) => { $app.replaceChildren(...nodes.flat()); window.scrollTo(0, 0); };

// ---------- sign-in ----------
function signIn() {
  const err = h('div', { class: 'err', role: 'alert', hidden: true });
  const email = h('input', { type: 'email', autocomplete: 'username', required: true });
  const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const btn = h('button', { class: 'btn primary', type: 'submit' }, 'Sign in');
  render(h('main', { id: 'main', class: 'desk' }, h('div', { class: 'signin' },
    h('div', { class: 'brand' }, h('img', { src: '/kudo-logo-navy.png', alt: 'KUDO' }), h('span', {}, 'Knowledge')),
    h('form', { on: { submit: async (e) => {
      e.preventDefault(); err.hidden = true; btn.disabled = true;
      try { const r = await api('/api/auth/login', { method: 'POST', body: { email: email.value, password: pw.value } }); me = r.user; await boot(); } catch (x) { err.textContent = x.message; err.hidden = false; } finally { btn.disabled = false; }
    } } },
    h('h1', { style: 'font-size:28px' }, 'Sign in'),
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
  const drawFiles = () => filesBox.replaceChildren(...draft.files.map((f, i) => h('span', { class: 'file' }, f.name, h('button', { type: 'button', 'aria-label': `Remove ${f.name}`, on: { click: () => { draft.files.splice(i, 1); drawFiles(); } } }, '×'))));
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
    h('div', { class: 'bar' }, h('label', { class: 'btn small' }, fileInput, 'Attach files'), h('span', { class: 'note grow' }, 'RFPs, questionnaires, floor plans, equipment lists'), go)),
  h('div', { class: 'options' },
    h('label', { class: 'field' }, 'Language', lang, h('datalist', { id: 'langs' }, LANGS.map((l) => h('option', { value: l })))),
    h('label', { class: 'field' }, 'Who will read it', aud),
    h('div', { class: 'field full' }, h('span', {}, 'Formats you need'), fmts)));
  render(shell('new', h('div', { class: 'col' },
    h('h1', {}, 'What do you need to write?'),
    h('p', { class: 'lede' }, 'Describe it in your own words. KUDO Knowledge writes it from the KUDO Academy courses, the Help Center, the team library and your files, then you edit it and export it.'),
    claude ? null : h('div', { class: 'err' }, 'Writing is switched off until an admin adds the Claude API key in Railway.'),
    err, form,
    h('section', { class: 'examples', 'aria-labelledby': 'ex' }, h('h2', { id: 'ex' }, 'Start from an example'),
      h('ul', {}, EXAMPLES.map(([p, sub]) => h('li', {}, h('button', { type: 'button', on: { click: () => { draft.prompt = p; ta.value = p; ta.focus(); } } }, p, h('small', {}, sub)))))))));
}

function thinking() {
  render(shell('new', h('div', { class: 'col writing' }, h('h1', {}, 'Reading your request'), h('div', { class: 'pen', 'aria-hidden': 'true' }, h('i')), h('p', { class: 'lede', role: 'status' }, 'Working out the document type and what to ask you. This takes a few seconds.'))));
}

function questions(doc) {
  const p = doc.plan; const answers = p.questions.map((q) => ({ id: q.id, question: q.question, answer: '' }));
  const err = h('div', { class: 'err', role: 'alert', hidden: true });
  render(shell('new', h('div', { class: 'col' },
    h('h1', {}, 'A few quick questions'),
    h('div', { class: 'planline' }, h('span', {}, h('b', {}, p.doc_type)), h('span', {}, `In ${p.language}`), h('span', {}, `For ${p.audience}`)),
    h('p', { class: 'lede' }, 'Your answers make the document fit. Skip any you can\'t answer: it will be marked to confirm.'),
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
    h('div', { class: 'pen', 'aria-hidden': 'true' }, h('i')),
    h('ol', { role: 'status' }, STEPS.map((s, i) => h('li', { class: i < step ? 'done' : i === step ? 'now' : '' }, s))),
    h('p', { class: 'note' }, 'A full document usually takes 1 to 4 minutes. You can leave this page: it keeps writing, and it will be in My documents.'))));
}

async function docPage(id) {
  clearTimeout(poll);
  let doc;
  const at = location.hash;
  try { ({ doc } = await api(`/api/docs/${id}`)); } catch (x) { return render(shell('docs', h('div', { class: 'col' }, h('div', { class: 'err' }, x.message)))); }
  if (location.hash !== at) return; // the person moved on while this loaded
  if (doc.status === 'generating') { writing(doc); poll = setTimeout(() => { if (location.hash === `#/doc/${id}`) docPage(id); }, 4000); return; }
  if (doc.status === 'failed' || !doc.spec) {
    return render(shell('docs', h('div', { class: 'col' }, h('h1', {}, doc.title), h('div', { class: 'err' }, doc.error || 'This document could not be written.'),
      h('p', { class: 'request' }, doc.prompt),
      doc.canEdit ? h('div', { class: 'actions' }, h('button', { class: 'btn primary', on: { click: () => startWriting(doc, doc.answers || []).then(() => docPage(id)).catch((x) => toast(x.message)) } }, 'Write it again')) : null)));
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
  const sub = h('input', { class: 'doc-sub', 'aria-label': 'Subtitle', placeholder: edit ? 'Add a subtitle' : '', value: spec.subtitle || '', readOnly: !edit, on: { change: async () => { await save({ subtitle: sub.value }); toast('Subtitle saved'); } } });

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
  const rail = h('aside', { class: 'rail', 'aria-label': 'Export and sources' },
    h('div', {}, h('h3', {}, 'Export'),
      h('div', { class: 'exports' },
        h('button', { class: 'btn', on: { click: () => download(doc, 'docx') } }, 'Word'),
        h('button', { class: 'btn', disabled: !doc.pdfOk, title: doc.pdfOk ? null : 'Use Word for this script, then save as PDF', on: { click: () => download(doc, 'pdf') } }, 'PDF'),
        h('button', { class: 'btn', on: { click: () => download(doc, 'pptx') } }, 'PowerPoint'),
        h('button', { class: 'btn', on: { click: () => download(doc, 'md') } }, 'Markdown')),
      doc.pdfOk ? null : h('p', { class: 'note' }, 'PDF doesn\'t support this script yet: export to Word, then save as PDF.')),
    doc.toConfirm ? h('div', { class: 'tocheck', role: 'note' }, h('b', {}, `${doc.toConfirm} ${doc.toConfirm === 1 ? 'point' : 'points'} to confirm before sending`),
      confirmItems.length ? h('ul', {}, confirmItems.slice(0, 12).map((c) => h('li', {}, c))) : null) : null,
    h('div', {}, h('h3', {}, 'Sources used'),
      doc.sources.length ? h('ul', { class: 'sources' }, doc.sources.map((s) => h('li', { id: `src-${s.id}` },
        h('span', { class: 'sid' }, s.id.slice(1)), s.url ? h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title) : s.title,
        h('span', { class: 'origin' }, s.origin), h('details', {}, h('summary', {}, 'Excerpt'), s.excerpt)))) : h('p', { class: 'note' }, 'No sources were used.'),
      h('p', { class: 'note' }, 'Numbers in the text point to these sources. They stay out of the exported files.')),
    h('div', {}, h('h3', {}, 'The request'), h('p', { class: 'request' }, doc.prompt),
      (doc.answers || []).filter((a) => a.answer).map((a) => h('p', { class: 'request' }, `${a.question} ${a.answer}`))),
    h('div', { class: 'actions', style: 'margin-top:0' },
      h('button', { class: 'btn small', on: { click: async () => { const r = await api(`/api/docs/${doc.id}/duplicate`, { method: 'POST' }); location.hash = `#/doc/${r.doc.id}`; toast('Copy made'); } } }, 'Make a copy'),
      doc.canEdit ? h('button', { class: 'btn small danger', on: { click: async () => {
        // eslint-disable-next-line no-alert
        if (!window.confirm(`Delete "${spec.title}"? This can't be undone.`)) return;
        await api(`/api/docs/${doc.id}`, { method: 'DELETE' }); location.hash = '#/docs'; toast('Document deleted');
      } } }, 'Delete') : null));

  render(shell(doc.mine ? 'docs' : 'team', h('div', { class: 'docwrap' },
    h('article', { class: 'sheet' },
      doc.status === 'ready' || doc.spec ? h('div', { class: 'download-bar', role: 'group', 'aria-label': 'Download this document' },
        h('span', { class: 'download-label' }, 'Download'),
        h('button', { class: 'btn primary small', on: { click: () => download(doc, 'docx') } }, 'Word'),
        h('button', { class: 'btn primary small', disabled: !doc.pdfOk, title: doc.pdfOk ? null : 'Use Word for this script, then save as PDF', on: { click: () => download(doc, 'pdf') } }, 'PDF'),
        h('button', { class: 'btn primary small', on: { click: () => download(doc, 'pptx') } }, 'PowerPoint'),
        h('button', { class: 'btn quiet small', on: { click: () => download(doc, 'md') } }, 'Markdown')) : null,
      title, sub,
      h('div', { class: 'doc-meta' }, `${spec.doc_type}  |  ${spec.language}  |  updated ${when(doc.updatedAt)}`),
      doc.error ? h('div', { class: 'err' }, doc.error) : null,
      sections,
      edit ? h('div', { class: 'actions' }, h('button', { class: 'btn quiet', on: { click: addSection } }, 'Add a section')) : null),
    rail)));
  fit(title);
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
  const sel = h('select', { 'aria-label': 'Insert a picture', class: 'picture-pick' }, h('option', { value: '' }, 'Insert a picture from the KUDO library…'));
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
  toast(`Preparing the ${{ docx: 'Word', pdf: 'PDF', pptx: 'PowerPoint', md: 'Markdown', svg: 'SVG', png: 'PNG' }[format] || ''} file…`);
  try {
    const r = await fetch(`/api/docs/${doc.id}/export/${format}${diagram != null ? `?diagram=${diagram}` : ''}`, { credentials: 'same-origin' });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'The export failed.');
    const name = decodeURIComponent((r.headers.get('content-disposition') || '').match(/filename\*=UTF-8''([^;]+)/)?.[1] || `document.${format}`);
    const url = URL.createObjectURL(await r.blob());
    const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch (x) { toast(x.message); }
}

// ---------- lists ----------
async function docList(scope) {
  const { docs } = await api(`/api/docs${scope === 'team' ? '?scope=all' : ''}`);
  const status = { generating: 'Writing', failed: 'Failed', ready: 'Ready', draft: 'Waiting for answers' };
  render(shell(scope, h('div', { class: 'col' },
    h('h1', {}, scope === 'team' ? 'Team documents' : 'My documents'),
    h('p', { class: 'lede' }, scope === 'team' ? 'Every finished document written with KUDO Knowledge. Open one to reuse it: Make a copy gives you your own version.' : 'Everything you\'ve written, newest first.'),
    docs.length ? h('ul', { class: 'list' }, docs.map((d) => h('li', {},
      h('a', { class: 't', href: `#/doc/${d.id}` }, h('strong', {}, d.title), h('small', {}, [d.docType, d.language, scope === 'team' ? d.author : null, when(d.updatedAt)].filter(Boolean).join('  |  '))),
      d.status !== 'ready' ? h('span', { class: `status ${d.status}` }, status[d.status]) : null)))
      : h('p', { class: 'empty' }, scope === 'team' ? 'No documents yet. ' : 'You haven\'t written anything yet. ', h('a', { href: '#/' }, 'Write your first document'), '.'))));
}

async function library() {
  const { items } = await api('/api/library');
  const admin = me.role === 'admin';
  const err = h('div', { class: 'err', role: 'alert', hidden: true });
  const form = admin ? h('form', { class: 'libform', on: { submit: async (e) => {
    e.preventDefault(); err.hidden = true;
    try { await api('/api/library', { method: 'POST', form: new FormData(e.target) }); toast('Added to the library'); library(); } catch (x) { err.textContent = x.message; err.hidden = false; }
  } } },
  h('h2', { style: 'font-size:20px' }, 'Add a validated document'),
  h('div', { class: 'two' }, h('label', { class: 'field' }, 'Title', h('input', { type: 'text', name: 'title', required: true, placeholder: 'e.g. Tender response, UN agency, 2026' })),
    h('label', { class: 'field' }, 'Type', h('select', { name: 'kind' }, ['RFP response', 'Technical guideline', 'Schematic', 'Attendee one-pager', 'Security answers', 'Proposal', 'Other'].map((k) => h('option', {}, k))))),
  h('label', { class: 'field' }, 'File (PDF, Word or text)', h('input', { type: 'file', name: 'file', accept: '.pdf,.docx,.txt,.md' })),
  h('label', { class: 'field' }, 'Or paste the text', h('textarea', { name: 'text', rows: 4 })),
  err, h('div', {}, h('button', { class: 'btn primary', type: 'submit' }, 'Add to the library'))) : null;
  render(shell('library', h('div', { class: 'col' },
    h('h1', {}, 'Library'),
    h('p', { class: 'lede' }, 'Documents the team has validated: past tender responses, guidelines, schematics. KUDO Knowledge reuses their wording and facts when they fit a new request.', admin ? '' : ' Admins add and archive them.'),
    form,
    items.length ? h('ul', { class: 'list' }, items.map((it) => h('li', {},
      h('div', { class: 't' }, h('strong', {}, it.title), h('small', {}, [it.kind, it.filename, `${Math.round(it.chars / 1000)}k characters`, it.added_by, when(it.created_at)].filter(Boolean).join('  |  '))),
      it.archived ? h('span', { class: 'status' }, 'Archived') : null,
      admin ? h('button', { class: 'btn small', on: { click: async () => { await api(`/api/library/${it.id}`, { method: 'PUT', body: { archived: !it.archived } }); library(); } } }, it.archived ? 'Use again' : 'Archive') : null)))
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
