import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const { diagramFor, diagramTypes } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'diagrams.mjs')).href);

// ---------- Load content ----------
const units = [];
for (let i = 1; i <= 5; i++) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', `unit${i}.json`), 'utf8'));
  units.push(data);
}

const allTopics = [];
units.forEach(u => {
  u.topics.forEach(t => {
    allTopics.push({ unit: u.unit, unitTitle: u.title, unitSlug: u.slug, ...t });
  });
});

// ---------- Helpers ----------
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function htmlShell({ title, description, root, page, body, extraHead = '', extraScripts = '' }) {
  const r = root; // '' or '../'
  return `<!DOCTYPE html>
<html lang="en" data-root="${r}" data-page="${page}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" href="${r}assets/logo/favicon-32.png" sizes="32x32">
<link rel="icon" href="${r}assets/logo/favicon-16.png" sizes="16x16">
<link rel="apple-touch-icon" href="${r}assets/logo/apple-touch-icon-180.png">
<link rel="manifest" href="${r}manifest.webmanifest">
<link rel="stylesheet" href="${r}assets/css/tokens.css">
<link rel="stylesheet" href="${r}assets/css/base.css">
<link rel="stylesheet" href="${r}assets/css/layout.css">
<link rel="stylesheet" href="${r}assets/css/components.css">
<link rel="stylesheet" href="${r}assets/css/notebook.css">
<link rel="stylesheet" href="${r}assets/css/diagrams.css">
<link rel="stylesheet" href="${r}assets/css/extras.css">
<link rel="stylesheet" href="${r}assets/css/print.css">
<link rel="preload" href="${r}assets/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin>
<meta name="theme-color" content="#1E1B4B">
<meta property="og:type" content="website">
<meta property="og:site_name" content="VBSPU BCA Digital Electronics Notes">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${r}assets/logo/og-image-1200x630.png">
<meta name="twitter:card" content="summary_large_image">
${extraHead}
</head>
<body>
<div class="page-progress" aria-hidden="true"><span id="page-progress-fill"></span></div>
<a class="skip-link" href="#main">Skip to content</a>
${headerHtml(r)}
${mobileDrawerHtml(r)}
${searchModalHtml()}
<main id="main">
${body}
</main>
${footerHtml(r)}
${tocDialogHtml()}
<div id="toast-region" class="visually-hidden" aria-live="polite"></div>
<script>window.SITE_TOPICS = ${JSON.stringify(allTopics.map(t => ({ slug: t.slug, id: t.id, title: t.title, unit: t.unit, unitTitle: t.unitTitle })))};</script>
<script src="${r}assets/js/theme.js"></script>
<script src="${r}assets/js/app.js"></script>
<script src="${r}assets/js/search.js"></script>
<script src="${r}assets/js/quiz.js"></script>
${extraScripts}
</body>
</html>`;
}

function headerHtml(r) {
  const unitMenu = units.map(u => `
    <a href="${r}pages/unit-${u.unit}.html">
      <span class="num">${u.unit}</span>
      <span>Unit ${u.unit} — ${esc(u.title)}<span class="menu-desc">${u.topics.length} topics · ${u.lectures} lectures</span></span>
    </a>`).join('');
  return `
<header class="site-header">
  <div class="header-inner">
    <a class="brand" href="${r}index.html" aria-label="VBSPU BCA Digital Electronics Notes home">
      <img class="brand-full brand-light" src="${r}assets/logo/logo-full.svg" alt="VBSPU BCA Digital Electronics Notes">
      <img class="brand-full brand-dark" src="${r}assets/logo/logo-dark.svg" alt="">
      <img class="brand-icon" src="${r}assets/logo/logo-icon.svg" alt="">
    </a>
    <nav class="main-nav" aria-label="Primary">
      <a href="${r}index.html">Home</a>
      <div class="nav-dropdown">
        <button class="nav-trigger" type="button" aria-haspopup="true" aria-expanded="false">Units</button>
        <div class="nav-menu" role="menu">${unitMenu}</div>
      </div>
      <a href="${r}pages/all-topics.html">All Topics</a>
      <a href="${r}pages/important-questions.html">Questions</a>
      <a href="${r}pages/mcq-practice.html">MCQ</a>
      <a href="${r}pages/quick-revision.html">Revision</a>
      <a href="${r}pages/about.html">About</a>
    </nav>
    <div class="header-actions">
      <button class="icon-btn" type="button" data-search-open>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <span class="visually-hidden">Search</span>
        <span class="kbd-hint">Ctrl K</span>
      </button>
      <a class="icon-btn" data-bookmark-link href="${r}pages/bookmarks.html" aria-label="Saved topics (0)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
        <span class="icon-count" data-bookmark-count hidden>0</span>
      </a>
      <button class="icon-btn" type="button" data-theme-toggle aria-label="Theme">
        <svg class="theme-icon-light" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        <svg class="theme-icon-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
      </button>
      <button class="icon-btn menu-toggle" type="button" data-menu-toggle aria-label="Open menu" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
      </button>
    </div>
  </div>
</header>`;
}

function mobileDrawerHtml(r) {
  const links = units.map(u => `<a href="${r}pages/unit-${u.unit}.html"><span class="num">${u.unit}</span> Unit ${u.unit} — ${esc(u.title)}</a>`).join('');
  return `
<div class="mobile-drawer" id="mobile-drawer" aria-hidden="true">
  <div class="drawer-section">
    <h2>Navigate</h2>
    <div class="drawer-links">
      <a href="${r}index.html">Home</a>
      <a href="${r}pages/all-topics.html">All Topics</a>
      <a href="${r}pages/important-questions.html">Important Questions</a>
      <a href="${r}pages/mcq-practice.html">MCQ Practice</a>
      <a href="${r}pages/quick-revision.html">Quick Revision</a>
      <a href="${r}pages/bookmarks.html">Saved Topics</a>
      <a href="${r}pages/about.html">About</a>
    </div>
  </div>
  <div class="drawer-section">
    <h2>Units</h2>
    <div class="drawer-links">${links}</div>
  </div>
</div>`;
}

function searchModalHtml() {
  return `
<div class="modal search-modal" id="search-modal" aria-hidden="true">
  <div class="search-panel" role="dialog" aria-modal="true" aria-label="Search">
    <div class="search-bar">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="search" id="search-input" placeholder="Search units, topics, notes, formulas…" autocomplete="off">
      <button class="search-close" type="button" data-search-close>Esc</button>
    </div>
    <div class="search-results" id="search-results">
      <div class="search-hint">Type to search across all content.</div>
    </div>
    <div class="search-foot"><span>↑↓ navigate</span><span>Enter open</span><span>Esc close</span></div>
  </div>
</div>`;
}

function footerHtml(r) {
  return `
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <img class="logo-light" src="${r}assets/logo/logo-full.svg" alt="VBSPU BCA Digital Electronics Notes">
        <img class="logo-dark" src="${r}assets/logo/logo-dark.svg" alt="">
        <p>A free, student-friendly Digital Electronics notebook for VBSPU BCA second-semester students. No login, no paywall, no ads — forever.</p>
      </div>
      <div class="footer-col">
        <h2>Explore</h2>
        <a href="${r}index.html">Home</a>
        <a href="${r}pages/all-topics.html">All Topics</a>
        <a href="${r}pages/important-questions.html">Important Questions</a>
        <a href="${r}pages/mcq-practice.html">MCQ Practice</a>
        <a href="${r}pages/quick-revision.html">Quick Revision</a>
        <a href="${r}pages/bookmarks.html">Saved Topics</a>
      </div>
      <div class="footer-col">
        <h2>Units</h2>
        ${units.map(u => `<a href="${r}pages/unit-${u.unit}.html">Unit ${u.unit} — ${esc(u.title)}</a>`).join('')}
      </div>
      <div class="footer-col">
        <h2>Project</h2>
        <a href="${r}pages/about.html">About &amp; Disclaimer</a>
        <a href="https://github.com/Rg100152/digital-electronics-notes" rel="noopener">GitHub Repository</a>
        <a href="${r}pages/about.html#license">License</a>
      </div>
    </div>
    <div class="footer-bottom">
      <p>Independent student-created educational resource. Not officially affiliated with or endorsed by VBSPU. Content licensed CC BY-NC-SA 4.0; code MIT.</p>
      <p>© ${new Date().getFullYear()} VBSPU BCA Digital Electronics Notes — forever free.</p>
    </div>
  </div>
</footer>`;
}

function tocDialogHtml() {
  return `
<button class="toc-fab" type="button" data-toc-open aria-label="Open table of contents">
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h10"/></svg>
  Contents
</button>
<dialog class="modal" id="toc-dialog" aria-label="Table of contents">
  <div class="search-panel">
    <div class="search-bar"><strong>On this page</strong><button class="search-close" type="button" data-toc-close>Close</button></div>
    <div class="search-results"><nav class="toc-links" id="toc-dialog-links"></nav></div>
  </div>
</dialog>`;
}

function unitRailHtml(r, currentUnit) {
  const links = units.map(u => `<a href="${r}pages/unit-${u.unit}.html" ${u.unit === currentUnit ? 'aria-current="true"' : ''}>Unit ${u.unit} — ${esc(u.title)}</a>`).join('');
  return `
<aside class="topic-rail" aria-label="Site navigation">
  <div class="mobile-unit-nav">
    <details>
      <summary>All units</summary>
      <div class="rail-links">${links}</div>
    </details>
  </div>
  <div class="rail-card">
    <h2>Units</h2>
    <nav class="rail-links">${links}</nav>
  </div>
  <div class="rail-card" data-unit-progress data-slugs="${allTopics.filter(t=>t.unit===currentUnit).map(t=>t.slug).join(',')}">
    <h2>This unit</h2>
    <nav class="rail-links">
      ${units.find(u=>u.unit===currentUnit).topics.map(t => `<a href="${r}topics/${t.slug}.html" ${t.slug === '' ? '' : ''}>${esc(t.id)} ${esc(t.title)}</a>`).join('')}
    </nav>
    <div class="rail-progress">
      <div class="rail-progress__label"><span>Progress</span><span data-progress-pct>0%</span></div>
      <div class="read-progress__bar" role="progressbar" aria-label="Unit progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div data-progress-fill style="height:100%;width:0;background:linear-gradient(90deg,var(--color-accent-secondary),var(--color-accent-primary))"></div></div>
    </div>
  </div>
  <div class="rail-card" data-overall-progress data-total="${allTopics.length}">
    <h2>Overall</h2>
    <div class="rail-progress__label"><span>All topics</span><span data-progress-pct>0%</span></div>
    <div class="read-progress__bar"><div data-progress-fill style="height:100%;width:0;background:linear-gradient(90deg,var(--color-accent-secondary),var(--color-accent-primary))"></div></div>
    <p style="margin-top:8px;font-size:.72rem;color:var(--color-ink-muted)" data-progress-label>0 of ${allTopics.length} complete</p>
  </div>
</aside>`;
}

function tocHtml(sections) {
  const links = sections.map(s => `<a href="#${s.id}">${esc(s.label)}</a>`).join('');
  return `
<aside class="topic-toc" aria-label="Table of contents">
  <div class="toc-card">
    <h2>On this page</h2>
    <nav class="toc-links">${links}</nav>
  </div>
</aside>`;
}

// ---------- Topic page ----------
function topicPage(t, idx) {
  const r = '../';
  const prev = idx > 0 ? allTopics[idx - 1] : null;
  const next = idx < allTopics.length - 1 ? allTopics[idx + 1] : null;
  const unit = units.find(u => u.unit === t.unit);

  const sections = [];
  if (t.objectives && t.objectives.length) sections.push({ id: 'objectives', label: 'Learning objectives' });
  sections.push({ id: 'definition', label: 'Definition' });
  sections.push({ id: 'explanation', label: 'Detailed explanation' });
  if (t.concepts && t.concepts.length) sections.push({ id: 'concepts', label: 'Important concepts' });
  if (t.formulas && t.formulas.length) sections.push({ id: 'formulas', label: 'Formulas' });
  if (t.diagram) sections.push({ id: 'diagram', label: 'Diagram' });
  if (t.truthTable) sections.push({ id: 'truth-table', label: 'Truth table' });
  if (t.solvedExamples && t.solvedExamples.length) sections.push({ id: 'solved-examples', label: 'Solved examples' });
  if (t.applications && t.applications.length) sections.push({ id: 'applications', label: 'Applications' });
  if ((t.advantages && t.advantages.length) || (t.limitations && t.limitations.length)) sections.push({ id: 'advantages-limitations', label: 'Advantages & limitations' });
  if (t.examPoints && t.examPoints.length) sections.push({ id: 'exam-points', label: 'Exam points' });
  sections.push({ id: 'summary', label: 'Revision summary' });
  if (t.practiceQuestions && t.practiceQuestions.length) sections.push({ id: 'practice', label: 'Practice questions' });
  if (t.mcqs && t.mcqs.length) sections.push({ id: 'mcqs', label: 'MCQs' });

  let body = '';
  // breadcrumbs
  body += `<div class="wrap--reading" style="padding-top:var(--space-6)">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="${r}index.html">Home</a><span aria-hidden>›</span>
      <a href="${r}pages/unit-${t.unit}.html">Unit ${t.unit}</a><span aria-hidden>›</span>
      <span>${esc(t.id)} ${esc(t.title)}</span>
    </nav>
  </div>`;

  body += `<div class="reading-shell">
    ${unitRailHtml(r, t.unit)}
    <article class="topic-main topic-article notebook-page" data-article data-topic-slug="${esc(t.slug)}">
      <header class="topic-header">
        <div class="topic-header__meta">
          <span class="unit-tab">Unit ${t.unit}</span>
          <span class="badge">${esc(t.id)}</span>
          <span class="badge badge--outline">${unit.lectures} lectures</span>
        </div>
        <h1>${esc(t.title)}</h1>
        <p class="topic-header__lead">${esc(t.objectives && t.objectives[0] ? t.objectives[0] : '')}</p>
        <div class="topic-actions">
          <button class="btn btn--small btn--secondary" type="button" data-bookmark-topic="${esc(t.slug)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            <span data-bookmark-label>Save</span>
          </button>
          <button class="btn btn--small btn--secondary" type="button" data-complete-topic="${esc(t.slug)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
            <span data-complete-label>Mark complete</span>
          </button>
          <button class="btn btn--small btn--ghost" type="button" data-print>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/></svg>
            Print
          </button>
        </div>
        <div class="read-progress">
          <div class="read-progress__bar"><div data-read-fill style="height:100%;width:0;background:linear-gradient(90deg,var(--color-accent-secondary),var(--color-accent-primary))"></div></div>
          <div class="read-progress__label"><span>Reading progress</span><span data-read-pct>0%</span></div>
        </div>
      </header>

      <section class="topic-section" id="objectives">
        <h2><span class="sec-num">01</span> Learning objectives</h2>
        <div class="objectives"><ul>${(t.objectives||[]).map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div>
      </section>

      <section class="topic-section" id="definition">
        <h2><span class="sec-num">02</span> Definition</h2>
        <div class="definition-box"><strong>Definition — </strong>${esc(t.definition)}</div>
      </section>

      <section class="topic-section" id="explanation">
        <h2><span class="sec-num">03</span> Detailed explanation</h2>
        <ol class="explanation-list">${(t.explanation||[]).map(e=>`<li>${esc(e)}</li>`).join('')}</ol>
      </section>`;

  if (t.concepts && t.concepts.length) {
    body += `
      <section class="topic-section" id="concepts">
        <h2><span class="sec-num">04</span> Important concepts</h2>
        <div class="concept-chips">${t.concepts.map(c=>`<span>${esc(c)}</span>`).join('')}</div>
      </section>`;
  }

  if (t.formulas && t.formulas.length) {
    body += `
      <section class="topic-section" id="formulas">
        <h2><span class="sec-num">05</span> Formulas &amp; expressions</h2>
        <dl class="formula-list">${t.formulas.map(f=>`
          <div class="formula-line">
            <dt>${esc(f.label)}</dt>
            <dd>${f.html}</dd>
          </div>`).join('')}
        </dl>
      </section>`;
  }

  if (t.diagram) {
    const d = t.diagram;
    body += `
      <section class="topic-section" id="diagram">
        <h2><span class="sec-num">06</span> Diagram</h2>
        <figure class="diagram-card">
          <div class="diagram-card__header">
            <span class="diagram-card__label">Figure</span>
            <h4 class="diagram-card__title">${esc(d.title)}</h4>
          </div>
          <div class="diagram-card__canvas" role="img" aria-label="${esc(d.alt)}">
            ${diagramFor(d.type)}
          </div>
          <figcaption class="diagram-card__caption"><strong>Explanation:</strong> ${esc(d.caption)}</figcaption>
        </figure>
      </section>`;
  }

  if (t.truthTable) {
    const tt = t.truthTable;
    body += `
      <section class="topic-section" id="truth-table">
        <h2><span class="sec-num">07</span> Truth table</h2>
        <div class="table-wrap">
          <table>
            <caption>${esc(tt.caption)}</caption>
            <thead><tr>${tt.head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead>
            <tbody>${tt.rows.map(row=>`<tr>${row.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>
      </section>`;
  }

  if (t.solvedExamples && t.solvedExamples.length) {
    body += `
      <section class="topic-section" id="solved-examples">
        <h2><span class="sec-num">08</span> Step-by-step solved examples</h2>
        ${t.solvedExamples.map((ex, i) => `
        <div class="example-box">
          <div class="example-box__head">Example ${i + 1}</div>
          <div class="example-box__body">
            <p class="example-box__problem">${esc(ex.problem)}</p>
            <ol class="example-steps">${(ex.steps||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
            <div class="example-answer"><strong>Answer:</strong> ${esc(ex.answer)}</div>
          </div>
        </div>`).join('')}
      </section>`;
  }

  if (t.applications && t.applications.length) {
    body += `
      <section class="topic-section" id="applications">
        <h2><span class="sec-num">09</span> Applications</h2>
        <ul class="application-list">${t.applications.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>
      </section>`;
  }

  if ((t.advantages && t.advantages.length) || (t.limitations && t.limitations.length)) {
    body += `
      <section class="topic-section" id="advantages-limitations">
        <h2><span class="sec-num">10</span> Advantages &amp; limitations</h2>
        <div class="pros-cons">
          <div class="pros"><h3>Advantages</h3><ul>${(t.advantages||[]).map(a=>`<li>${esc(a)}</li>`).join('')}</ul></div>
          <div class="cons"><h3>Limitations</h3><ul>${(t.limitations||[]).map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>
        </div>
      </section>`;
  }

  if (t.examPoints && t.examPoints.length) {
    body += `
      <section class="topic-section" id="exam-points">
        <h2><span class="sec-num">11</span> Important examination points</h2>
        <div class="exam-points">
          <ul>${t.examPoints.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>
        </div>
      </section>`;
  }

  body += `
      <section class="topic-section" id="summary">
        <h2><span class="sec-num">12</span> Short revision summary</h2>
        <div class="revision-summary"><p>${esc(t.summary)}</p></div>
      </section>`;

  if (t.practiceQuestions && t.practiceQuestions.length) {
    body += `
      <section class="topic-section" id="practice">
        <h2><span class="sec-num">13</span> Practice questions</h2>
        <ol class="practice-list">${t.practiceQuestions.map(q=>`<li>${esc(q)}</li>`).join('')}</ol>
      </section>`;
  }

  if (t.mcqs && t.mcqs.length) {
    body += `
      <section class="topic-section" id="mcqs">
        <h2><span class="sec-num">14</span> MCQs with explanations</h2>
        <div class="mcq-list">
          ${t.mcqs.map((m, i) => {
            const correct = m.answer;
            return `<div class="mcq">
              <p class="mcq__q">${i + 1}. ${esc(m.q)}</p>
              <div class="mcq__options">
                ${m.options.map((opt, j) => {
                  const letter = String.fromCharCode(65 + j);
                  return `<div class="mcq__option"><span class="letter">${letter}</span><span>${esc(opt)}</span></div>`;
                }).join('')}
              </div>
              <details>
                <summary>Show answer &amp; explanation</summary>
                <div class="mcq__answer"><strong>Answer: ${esc(correct)}</strong> — ${esc(m.explanation)}</div>
              </details>
            </div>`;
          }).join('')}
        </div>
      </section>`;
  }

  // topic nav
  body += `<nav class="topic-nav" aria-label="Topic navigation">`;
  if (prev) body += `<a href="${r}topics/${prev.slug}.html" rel="prev"><span>Previous</span>${esc(prev.id)} ${esc(prev.title)}</a>`;
  else body += `<span></span>`;
  if (next) body += `<a href="${r}topics/${next.slug}.html" rel="next"><span>Next</span>${esc(next.id)} ${esc(next.title)}</a>`;
  body += `</nav>`;

  body += `<span class="page-number">Unit ${t.unit} · Topic ${t.id} · ${esc(t.title)}</span>`;

  body += `</article>
    ${tocHtml(sections)}
  </div>`;

  const title = `${t.title} — Unit ${t.unit} | VBSPU BCA Digital Electronics`;
  const desc = t.summary || t.definition;
  return htmlShell({ title, description: desc, root: r, page: 'topic', body, extraHead: '' });
}

// ---------- Write topic pages ----------
fs.mkdirSync(path.join(ROOT, 'topics'), { recursive: true });
allTopics.forEach((t, idx) => {
  const html = topicPage(t, idx);
  fs.writeFileSync(path.join(ROOT, 'topics', `${t.slug}.html`), html);
});
console.log('Generated', allTopics.length, 'topic pages');

// ---------- Index page ----------
function indexPage() {
  const r = '';
  const meta = [
    ['Subject Code', 'NBC 201'], ['Semester', 'II'], ['Course', 'BCA'],
    ['Units', '5'], ['Lectures', '40'], ['Language', 'English'], ['Access', 'Free']
  ];
  const unitCards = units.map(u => {
    const slugs = u.topics.map(t => t.slug).join(',');
    return `
    <article class="unit-card" data-unit-progress data-slugs="${slugs}">
      <div class="unit-card__top">
        <span class="unit-card__num">${u.unit}</span>
        <span class="unit-tab">Unit ${u.unit}</span>
      </div>
      <h3><a href="${r}pages/unit-${u.unit}.html">${esc(u.title)}</a></h3>
      <p>${esc(u.description)}</p>
      <div class="unit-card__foot">
        <div class="unit-card__stats">
          <span>${u.topics.length} topics</span>
          <span>${u.lectures} lectures</span>
          <span data-progress-pct>0%</span>
        </div>
        <div class="read-progress__bar" role="progressbar" aria-label="Unit ${u.unit} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div data-progress-fill style="height:100%;width:0;background:linear-gradient(90deg,var(--color-accent-secondary),var(--color-accent-primary))"></div></div>
        <p style="margin-top:6px;font-size:.72rem;color:var(--color-ink-muted)" data-progress-label>0 of ${u.topics.length} complete</p>
        <a class="unit-card__link" href="${r}pages/unit-${u.unit}.html">Open unit →</a>
      </div>
    </article>`;
  }).join('');

  const body = `
<section class="hero">
  <div class="wrap">
    <div class="hero-grid">
      <div>
        <div class="hero-logo"><img src="${r}assets/logo/logo-full.svg" alt="VBSPU BCA Digital Electronics Notes"></div>
        <p class="eyebrow">NBC 201 · Second Semester · NEP 2020</p>
        <h1>DIGITAL ELECTRONICS<span>Complete BCA Second Semester Study Notes</span></h1>
        <p class="hero-lead">A free, student-friendly learning resource for VBSPU BCA students — structured like a beautifully organized digital notebook. No login, no paywall, no ads. Forever free.</p>
        <div class="hero-actions">
          <a class="btn" href="${r}pages/unit-1.html">Start learning</a>
          <a class="btn btn--secondary" href="${r}pages/course-overview.html">Explore syllabus</a>
        </div>
        <p class="hero-note">Independent student resource · Not officially affiliated with VBSPU.</p>
      </div>
      <div class="hero-art">
        <div class="hero-art__card">
          <div class="hero-art__label">A fellow learner's notebook</div>
          <div class="hero-art__title">Digital Electronics</div>
          <div class="hero-art__lines"><span></span><span></span><span></span><span></span></div>
        </div>
        <img class="hero-art__chip" src="${r}assets/logo/logo-icon.svg" alt="">
      </div>
    </div>
    <dl class="hero-meta">
      ${meta.map(([k,v]) => `<div class="hero-meta__item"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
    </dl>
  </div>
</section>

<div class="continue-slot" data-continue hidden>
  <div class="continue-card">
    <div class="continue-card__icon" aria-hidden="true">↻</div>
    <div class="continue-card__body">
      <p class="eyebrow">Continue reading</p>
      <a class="continue-card__title" data-continue-title href="${r}pages/all-topics.html">Pick up where you left off</a>
      <p class="continue-card__meta" data-continue-meta></p>
      <div class="progress-bar"><span data-progress-fill></span></div>
    </div>
    <a class="btn btn--small" data-continue-link href="${r}pages/all-topics.html">Resume →</a>
  </div>
</div>

<section class="section"><p>Each unit contains every official topic, with diagrams, truth tables, solved examples, practice questions and MCQs.</p></div>
      <a class="text-link" href="${r}pages/all-topics.html">Browse all topics →</a>
    </div>
    <div class="unit-grid">${unitCards}</div>
  </div>
</section>

<section class="section section--tint">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow">Why these notes?</p><h2>Built for students, by a student</h2></div></div>
    <div class="benefit-grid">
      <div class="benefit"><div class="benefit__icon">0₹</div><h3>Forever free</h3><p>No paywall, no subscription, no ads, no login — now or ever.</p></div>
      <div class="benefit"><div class="benefit__icon">📚</div><h3>Syllabus-aligned</h3><p>Covers all five official units and every topic of NBC 201 under NEP 2020.</p></div>
      <div class="benefit"><div class="benefit__icon">📊</div><h3>Diagrams &amp; tables</h3><p>Original SVG diagrams, truth tables and step-by-step solved examples.</p></div>
      <div class="benefit"><div class="benefit__icon">⚡</div><h3>Interactive</h3><p>Theme toggle, reading progress, bookmarks and MCQ practice with explanations.</p></div>
      <div class="benefit"><div class="benefit__icon">📱</div><h3>Mobile-first</h3><p>Readable on a 320 px phone; works offline after the first visit.</p></div>
      <div class="benefit"><div class="benefit__icon">♿</div><h3>Accessible</h3><p>WCAG 2.1 AA, keyboard navigation, reduced-motion support.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="student-message">
      <div class="student-message__art">
        <span class="hand">A Note to the Student</span>
        <p>Digital Electronics is just input → processing → output. Take one topic at a time.</p>
      </div>
      <div class="student-message__body">
        <h2>📖 A Note to the Student</h2>
        <p>Dear BCA Student, you've opened this notebook — that's already a great first step.</p>
        <p>Digital Electronics might feel like a maze of gates, codes and flip-flops at first. But every concept here is built on one simple pattern: <strong>input → processing → output</strong>.</p>
        <p>Take one topic at a time. Read the notes. Study the diagrams. Work through the solved examples. And <strong>don't skip the practice questions</strong> — that's where the real learning happens.</p>
        <p>You don't need expensive courses, paid apps or private tutors. You need consistency, curiosity and a good notebook. Consider this one yours.</p>
        <p>This resource is free, and it will stay free. No login. No subscription. No ads. No catch.</p>
        <p class="signature">— A fellow learner</p>
      </div>
    </div>
  </div>
</section>

<section class="section section--tint">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow">Syllabus overview</p><h2>Five units, forty lectures</h2></div></div>
    <div class="accordion">
      ${units.map(u => `
      <details ${u.unit === 1 ? 'open' : ''}>
        <summary><span class="unit-tab">${u.unit}</span> Unit ${u.unit} — ${esc(u.title)} <span class="chevron">▾</span></summary>
        <div class="accordion__body">
          <p>${esc(u.description)}</p>
          <ul>${u.topics.map(t => `<li><a href="${r}topics/${t.slug}.html">${esc(t.id)} ${esc(t.title)}</a></li>`).join('')}</ul>
        </div>
      </details>`).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow">Important formulas</p><h2>Quick reference</h2></div><a class="text-link" href="${r}pages/quick-revision.html">Revision notes →</a></div>
    <div class="formula-grid">
      ${[
        ['Distinct n-bit words', 'N = 2^n'],
        ['Positional value', '(b_n…b_0)_2 = Σ b_i·2^i'],
        ['2’s complement', '2^n − N'],
        ['1’s complement', '2^n − 1 − N'],
        ['Binary → Gray', 'G_i = B_i ⊕ B_{i+1}'],
        ['Excess-3', 'E3(d) = binary(d+3)']
      ].map(([l,e]) => `
      <div class="formula-card">
        <div class="formula-card__label">${esc(l)}<button class="copy-btn" type="button" data-copy="${esc(e)}" aria-label="Copy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button></div>
        <div class="formula-card__expr">${esc(e)}</div>
      </div>`).join('')}
    </div>
  </div>
</section>`;

  const title = 'Digital Electronics Notes – VBSPU BCA Sem II';
  const desc = 'Free Digital Electronics study notes for VBSPU BCA second semester (NBC 201, NEP 2020).';
  return htmlShell({ title, description: desc, root: r, page: 'home', body });
}

fs.writeFileSync(path.join(ROOT, 'index.html'), indexPage());
console.log('Generated index.html');

// ---------- Unit page ----------
function unitPage(u) {
  const r = '../';
  const slugs = u.topics.map(t => t.slug).join(',');
  const topicsList = u.topics.map(t => `
    <a class="topic-index__item" href="${r}topics/${t.slug}.html" data-topic-index-item data-text="${esc(t.id)} ${esc(t.title)} ${esc(t.concepts?.join(' '))}">
      <span class="id">${esc(t.id)}</span>
      <span>${esc(t.title)}<br><small style="color:var(--color-ink-muted)">${esc((t.objectives||[])[0]||'')}</small></span>
      <span class="done" data-topic-slug="${esc(t.slug)}"></span>
    </a>`).join('');

  const body = `
<div class="wrap" style="padding-top:var(--space-8)">
  <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${r}index.html">Home</a><span aria-hidden>›</span><span>Unit ${u.unit}</span></nav>
  <header class="page-hero" style="padding-top:0">
    <p class="eyebrow">Unit ${u.unit} of 5 · ${u.lectures} lectures</p>
    <h1>${esc(u.title)}</h1>
    <p class="hero-lead">${esc(u.description)}</p>
  </header>
  <div class="reading-shell" style="grid-template-columns:1fr">
    <div>
      <div class="rail-card" data-unit-progress data-slugs="${slugs}" style="margin-bottom:var(--space-6)">
        <h2>Unit progress</h2>
        <div class="rail-progress__label"><span>Topics complete</span><span data-progress-pct>0%</span></div>
        <div class="read-progress__bar" role="progressbar" aria-label="Unit progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div data-progress-fill style="height:100%;width:0;background:linear-gradient(90deg,var(--color-accent-secondary),var(--color-accent-primary))"></div></div>
        <p style="margin-top:6px;font-size:.72rem;color:var(--color-ink-muted)" data-progress-label>0 of ${u.topics.length} complete</p>
      </div>
      <div class="topic-index__unit"><h2>Topics in this unit</h2></div>
      <div class="topic-index__list">${topicsList}</div>
      <div style="margin-top:var(--space-6)">
        <input type="search" class="field" data-topic-filter placeholder="Filter topics in this unit…" style="width:100%;min-height:42px;padding:8px 12px;border:1px solid var(--color-border);border-radius:8px;background:var(--color-bg-elevated)">
        <p style="margin-top:6px;font-size:.72rem;color:var(--color-ink-muted)"><span data-topic-filter-count>${u.topics.length} topics</span></p>
        <p class="search-hint" data-topic-filter-empty hidden>No topics in this unit match that filter.</p>
      </div>
    </div>
  </div>
</div>`;

  const title = `Unit ${u.unit} — ${u.title} | VBSPU BCA Digital Electronics`;
  return htmlShell({ title, description: u.description, root: r, page: 'unit', body });
}

fs.mkdirSync(path.join(ROOT, 'pages'), { recursive: true });
units.forEach(u => {
  fs.writeFileSync(path.join(ROOT, 'pages', `unit-${u.unit}.html`), unitPage(u));
});
console.log('Generated unit pages');

// ---------- All topics page ----------
function allTopicsPage() {
  const r = '../';
  const groups = units.map(u => `
    <div class="topic-index__unit" data-topic-index-group>
      <h2>Unit ${u.unit} — ${esc(u.title)}</h2>
      <div class="topic-index__list">
        ${u.topics.map(t => `
        <a class="topic-index__item" href="${r}topics/${t.slug}.html" data-topic-index-item data-text="${esc(t.id)} ${esc(t.title)} ${esc((t.concepts||[]).join(' '))} ${esc((t.examPoints||[]).join(' '))}">
          <span class="id">${esc(t.id)}</span>
          <span>${esc(t.title)}</span>
          <span class="done" data-topic-slug="${esc(t.slug)}"></span>
        </a>`).join('')}
      </div>
    </div>`).join('');

  const body = `
<div class="wrap" style="padding-top:var(--space-8)">
  <header class="page-hero" style="padding-top:0">
    <p class="eyebrow">All topics</p>
    <h1>Complete topic index</h1>
    <p class="hero-lead">All ${allTopics.length} topics across five units. Use the filter to find a topic quickly.</p>
  </header>
  <div style="margin-bottom:var(--space-5)">
    <input type="search" data-topic-filter placeholder="Filter topics…" style="width:100%;min-height:42px;padding:8px 12px;border:1px solid var(--color-border);border-radius:8px;background:var(--color-bg-elevated)">
    <p style="margin-top:6px;font-size:.72rem;color:var(--color-ink-muted)"><span data-topic-filter-count>${allTopics.length} topics</span></p>
    <p class="search-hint" data-topic-filter-empty hidden>No topics match that filter.</p>
  </div>
  <div class="topic-index">${groups}</div>
</div>`;
  return htmlShell({ title: 'All Topics | VBSPU BCA Digital Electronics', description: 'Complete index of all Digital Electronics topics.', root: r, page: 'all-topics', body });
}
fs.writeFileSync(path.join(ROOT, 'pages', 'all-topics.html'), allTopicsPage());

// ---------- Important questions page ----------
function importantQuestionsPage() {
  const r = '../';
  const items = allTopics.flatMap(t => (t.practiceQuestions||[]).map((q, i) => ({ unit: t.unit, topic: t.title, slug: t.slug, q, i })));
  // also exam points as questions? keep practice questions only
  const groups = units.map(u => {
    const qs = allTopics.filter(t=>t.unit===u.unit).flatMap(t => (t.practiceQuestions||[]).map(q => ({ t, q })));
    return `
    <div class="topic-index__unit">
      <h2>Unit ${u.unit} — ${esc(u.title)}</h2>
      <div class="question-list" data-question-bank>
        ${qs.map(({t,q}, idx) => `
        <article class="question-item" data-bank-item data-unit="${u.unit}" data-marks="5" data-type="short" data-text="${esc(q)} ${esc(t.title)}">
          <div class="question-item__marks">PQ</div>
          <div>
            <h3>${esc(q)}</h3>
            <p>From topic: <a href="${r}topics/${t.slug}.html">${esc(t.id)} ${esc(t.title)}</a></p>
            <div class="question-item__meta"><span class="badge badge--outline">Unit ${u.unit}</span><span class="badge badge--outline">Practice</span></div>
          </div>
        </article>`).join('')}
      </div>
    </div>`;
  }).join('');

  const body = `
<div class="wrap" style="padding-top:var(--space-8)">
  <header class="page-hero" style="padding-top:0">
    <p class="eyebrow">Practice questions</p>
    <h1>Important questions</h1>
    <p class="hero-lead">Practice questions collected from every topic. Filter by unit, marks or type.</p>
  </header>
  <div class="filter-bar">
    <div class="field"><label for="bank-search">Search</label><input id="bank-search" data-bank-search type="search" placeholder="Search questions…"></div>
    <div class="field"><label for="bank-unit">Unit</label><select id="bank-unit" data-bank-unit><option value="">All units</option>${units.map(u=>`<option value="${u.unit}">Unit ${u.unit}</option>`).join('')}</select></div>
    <div class="field"><label for="bank-marks">Marks</label><select id="bank-marks" data-bank-marks><option value="">Any</option><option value="2">2</option><option value="5">5</option><option value="10">10</option></select></div>
    <div class="field"><label for="bank-type">Type</label><select id="bank-type" data-bank-type><option value="">Any</option><option value="short">Short</option><option value="long">Long</option></select></div>
    <button class="btn btn--ghost btn--small" type="button" data-bank-reset>Reset</button>
    <div class="quiz-progress" data-bank-count>${items.length} questions</div>
  </div>
  <div data-question-bank>${groups}</div>
  <p class="search-hint" data-bank-empty hidden>No questions match your filters.</p>
</div>`;
  return htmlShell({ title: 'Important Questions | VBSPU BCA Digital Electronics', description: 'Practice questions for Digital Electronics.', root: r, page: 'questions', body });
}
fs.writeFileSync(path.join(ROOT, 'pages', 'important-questions.html'), importantQuestionsPage());

// ---------- MCQ practice page ----------
function mcqPage() {
  const r = '../';
  const allMcqs = allTopics.flatMap(t => (t.mcqs||[]).map(m => ({ unit: t.unit, topic: t.title, topicId: t.id, slug: t.slug, ...m })));
  const body = `
<div class="wrap" style="padding-top:var(--space-8)">
  <header class="page-hero" style="padding-top:0">
    <p class="eyebrow">MCQ practice</p>
    <h1>Test yourself</h1>
    <p class="hero-lead">${allMcqs.length} multiple-choice questions with instant feedback and explanations. Choose a unit, a topic and a quiz length, then start.</p>
  </header>
  <div class="quiz-shell">
    <div class="quiz-toolbar">
      <div class="field"><label for="quiz-unit">Unit</label>
        <select id="quiz-unit" data-quiz-unit><option value="">All units</option>${units.map(u=>`<option value="${u.unit}">Unit ${u.unit}</option>`).join('')}</select></div>
      <div class="field"><label for="quiz-topic">Topic</label>
        <select id="quiz-topic" data-quiz-topic><option value="">All topics</option>${allTopics.map(t=>`<option value="${t.slug}" data-unit="${t.unit}">${esc(t.id)} ${esc(t.title)}</option>`).join('')}</select></div>
      <div class="field"><label for="quiz-length">Questions</label>
        <select id="quiz-length" data-quiz-length><option value="10" selected>10</option><option value="20">20</option><option value="30">30</option><option value="0">All available</option></select></div>
      <button class="btn btn--small" type="button" data-quiz-start>Start quiz</button>
      <div class="quiz-progress" data-quiz-progress>Ready</div>
    </div>
    <div class="quiz-body" data-quiz-body></div>
  </div>
  <p class="search-hint search-hint--small">Tip: while answering, press <kbd>A</kbd>–<kbd>D</kbd> to choose and <kbd>Enter</kbd> for the next question.</p>
  <script type="application/json" id="quiz-data">${JSON.stringify(allMcqs)}</script>
</div>`;
  return htmlShell({ title: 'MCQ Practice | VBSPU BCA Digital Electronics', description: 'Test your Digital Electronics knowledge with explained MCQs.', root: r, page: 'mcq', body });
}
fs.writeFileSync(path.join(ROOT, 'pages', 'mcq-practice.html'), mcqPage());

// ---------- Quick revision page ----------
function revisionPage() {
  const r = '../';
  const cards = units.map(u => `
    <div class="revision-card">
      <h2>Unit ${u.unit} — ${esc(u.title)}</h2>
      <p style="color:var(--color-ink-secondary);font-size:.86rem">${esc(u.description)}</p>
      <ul>${u.topics.map(t => `<li><a href="${r}topics/${t.slug}.html">${esc(t.id)} ${esc(t.title)}</a> — ${esc(t.summary)}</li>`).join('')}</ul>
    </div>`).join('');
  const body = `
<div class="wrap" style="padding-top:var(--space-8)">
  <header class="page-hero" style="padding-top:0">
    <p class="eyebrow">Quick revision</p>
    <h1>Revision notes</h1>
    <p class="hero-lead">One-line summaries for every topic, unit by unit.</p>
  </header>
  <div class="revision-grid">${cards}</div>
</div>`;
  return htmlShell({ title: 'Quick Revision | VBSPU BCA Digital Electronics', description: 'Quick revision notes.', root: r, page: 'revision', body });
}
fs.writeFileSync(path.join(ROOT, 'pages', 'quick-revision.html'), revisionPage());

// ---------- Course overview page ----------
function courseOverviewPage() {
  const r = '../';
  const body = `
<div class="wrap" style="padding-top:var(--space-8)">
  <header class="page-hero" style="padding-top:0">
    <p class="eyebrow">Course overview</p>
    <h1>Digital Electronics (NBC 201)</h1>
    <p class="hero-lead">Second-semester BCA subject under NEP 2020 at VBSPU, Jaunpur. Five units, forty proposed lectures.</p>
  </header>
  <div class="prose">
    <h2>Syllabus structure</h2>
    <p>The course is organised into five units, each carrying eight lectures. Follow the units in order; each topic builds on the previous ones.</p>
    ${units.map(u => `
    <h3>Unit ${u.unit} — ${esc(u.title)} (${u.lectures} lectures)</h3>
    <p>${esc(u.description)}</p>
    <ul>${u.topics.map(t => `<li><a href="${r}topics/${t.slug}.html">${esc(t.id)} ${esc(t.title)}</a></li>`).join('')}</ul>`).join('')}
    <h2>How to use these notes</h2>
    <ol>
      <li>Read the definition and detailed explanation.</li>
      <li>Study the diagram and truth table.</li>
      <li>Work through the solved examples with a pen and paper.</li>
      <li>Attempt the practice questions and MCQs.</li>
      <li>Use Quick Revision before exams.</li>
    </ol>
    <h2>Disclaimer</h2>
    <p>Independent student-created resource. Not officially affiliated with or endorsed by VBSPU. Always cross-verify with official university materials. Practice questions are generated, not official past-paper questions.</p>
  </div>
</div>`;
  return htmlShell({ title: 'Course Overview | VBSPU BCA Digital Electronics', description: 'Course overview.', root: r, page: 'course', body });
}
fs.writeFileSync(path.join(ROOT, 'pages', 'course-overview.html'), courseOverviewPage());

// ---------- About page ----------
function aboutPage() {
  const r = '../';
  const body = `
<div class="wrap" style="padding-top:var(--space-8)">
  <header class="page-hero" style="padding-top:0">
    <p class="eyebrow">About</p>
    <h1>About this project</h1>
    <p class="hero-lead">An independent, forever-free educational resource for VBSPU BCA students.</p>
  </header>
  <div class="prose">
    <h2>What is this?</h2>
    <p>VBSPU BCA Digital Electronics Notes is a free, interactive study notebook for the second-semester subject Digital Electronics (NBC 201) under the NEP 2020 curriculum at Veer Bahadur Singh Purvanchal University, Jaunpur.</p>
    <h2>Developer &amp; maintainer</h2>
    <div style="display:flex;align-items:center;gap:16px;margin:var(--space-4) 0">
      <img src="https://avatars.githubusercontent.com/u/210677898?v=4" alt="RAJ GAUTAM" width="72" height="72" style="border-radius:50%;border:2px solid var(--color-border)">
      <div>
        <p style="margin:0;font-weight:600;color:var(--color-ink-primary)">RAJ GAUTAM</p>
        <p style="margin:0;font-size:.84rem;color:var(--color-ink-secondary)">Student, Veer Bahadur Singh Purvanchal University, Jaunpur (U.P.)</p>
        <p style="margin:4px 0 0;font-size:.84rem;color:var(--color-ink-secondary)">GitHub: <a href="https://github.com/Rg100152" rel="noopener">@Rg100152</a> · 333 public repositories · Open to hire</p>
        <p style="margin:4px 0 0;font-size:.84rem;color:var(--color-ink-secondary)">Interests: penetration testing, Linux distributions, developer tools.</p>
      </div>
    </div>
    <h2>Forever-free pledge</h2>
    <p>This project is, and will always remain, 100% free for every student. No paywalls, no subscriptions, no login walls, no ads, no data selling, no API keys, no hidden costs.</p>
    <h2>Independent disclaimer</h2>
    <p>This website is an independent, student-created educational resource. It is <strong>not</strong> officially affiliated with, endorsed by, or sponsored by VBSPU or any of its departments. Always cross-verify with official university materials.</p>
    <p>No official previous-year question papers have been reproduced. All practice questions and MCQs are generated and clearly labelled as "Practice Questions."</p>
    <h2 id="license">License</h2>
    <ul>
      <li><strong>Code</strong> (HTML/CSS/JS): MIT License.</li>
      <li><strong>Content</strong> (notes, diagrams, questions): CC BY-NC-SA 4.0 — free to share and adapt for non-commercial use with attribution and the same license.</li>
      <li><strong>Logo</strong>: CC BY-NC-SA 4.0 — cannot be used commercially or to imply endorsement.</li>
    </ul>
    <h2>Accessibility &amp; performance</h2>
    <p>Built to WCAG 2.1 AA. Lighthouse targets: Performance ≥ 90, Accessibility ≥ 95. All fonts bundled locally; no external requests, no tracking.</p>
  </div>
</div>`;
  return htmlShell({ title: 'About | VBSPU BCA Digital Electronics', description: 'About the project.', root: r, page: 'about', body });
}
fs.writeFileSync(path.join(ROOT, 'pages', 'about.html'), aboutPage());

// ---------- Bookmarks page ----------
function bookmarksPage() {
  const r = '../';
  const body = `
<div class="wrap" style="padding-top:var(--space-8)">
  <header class="page-hero" style="padding-top:0">
    <p class="eyebrow">Your notebook</p>
    <h1>Saved topics</h1>
    <p class="hero-lead" data-bookmarks-summary>No saved topics yet.</p>
  </header>
  <div class="saved-list" id="bookmarks-list"></div>
  <div class="saved-empty" data-bookmarks-empty hidden>
    <h2>Nothing saved yet</h2>
    <p>Tap the <strong>Save</strong> button on any topic to keep it here. Bookmarks stay in your browser — no account needed.</p>
    <a class="btn" href="${r}pages/all-topics.html">Browse all topics</a>
  </div>
</div>`;
  return htmlShell({ title: 'Saved Topics | VBSPU BCA Digital Electronics', description: 'Your saved Digital Electronics topics.', root: r, page: 'bookmarks', body });
}
fs.writeFileSync(path.join(ROOT, 'pages', 'bookmarks.html'), bookmarksPage());

// ---------- Error pages ----------
function errorPage({ title, description, code, heading, message }) {
  const body = `
<div class="error-page">
  <div>
    <div class="error-page__code" aria-hidden="true">${esc(code)}</div>
    <h1>${esc(heading)}</h1>
    <p>${esc(message)}</p>
    <div class="error-actions">
      <a class="btn" href="index.html">Go home</a>
      <a class="btn btn--secondary" href="pages/all-topics.html">All topics</a>
      <button class="btn btn--ghost" type="button" data-search-open>Search notes</button>
    </div>
  </div>
</div>`;
  return htmlShell({ title, description, root: '', page: 'error', body });
}
fs.writeFileSync(path.join(ROOT, '404.html'), errorPage({
  title: 'Page not found | VBSPU BCA Digital Electronics',
  description: 'The page you requested could not be found.',
  code: '404',
  heading: 'This page is not in the notebook.',
  message: 'The link may be old, or the page may have moved. Try the topic index or search from the header.'
}));
fs.writeFileSync(path.join(ROOT, 'offline.html'), errorPage({
  title: 'You are offline | VBSPU BCA Digital Electronics',
  description: 'This page is not available offline yet.',
  code: '···',
  heading: 'No connection right now.',
  message: 'This page was not saved in the offline cache. Reconnect and open it once, or return to a page you have already visited.'
}));

// ---------- 404 ----------
function notFoundPage() {
  const r = '';
  const body = `
<div class="error-page">
  <div class="error-page__code">404</div>
  <h1>Page not found</h1>
  <p>The page you are looking for does not exist or has moved.</p>
  <a class="btn" href="${r}index.html">Go home</a>
</div>`;
  return htmlShell({ title: '404 Not Found | VBSPU BCA Digital Electronics', description: 'Page not found.', root: r, page: '404', body });
}
fs.writeFileSync(path.join(ROOT, '404.html'), notFoundPage());

// ---------- Manifest ----------
const manifest = {
  name: 'VBSPU BCA Digital Electronics Notes',
  short_name: 'DE Notes',
  description: 'Free Digital Electronics study notes for VBSPU BCA.',
  start_url: './index.html',
  display: 'standalone',
  background_color: '#FBF7F0',
  theme_color: '#1E1B4B',
  icons: [
    { src: 'assets/logo/android-chrome-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'assets/logo/android-chrome-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'assets/logo/apple-touch-icon-180.png', sizes: '180x180', type: 'image/png' }
  ]
};
fs.writeFileSync(path.join(ROOT, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

// ---------- robots.txt ----------
fs.writeFileSync(path.join(ROOT, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: sitemap.xml\n');

// ---------- sitemap.xml ----------
const urls = ['index.html', '404.html', ...units.map(u=>`pages/unit-${u.unit}.html`), 'pages/all-topics.html', 'pages/important-questions.html', 'pages/mcq-practice.html', 'pages/quick-revision.html', 'pages/course-overview.html', 'pages/about.html', ...allTopics.map(t=>`topics/${t.slug}.html`)];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);

// ---------- sw.js (replaced by the generated offline cache below) ----------

/* ============================ Data & metadata ============================ */

import crypto from 'node:crypto';

const SITE_URL = (process.env.SITE_URL || 'https://rg100152.github.io/digital-electronics-notes').replace(/\/+$/, '');
const SITE_FULL = 'VBSPU BCA Digital Electronics Notes';
const BUILD_DATE = new Date().toISOString().slice(0, 10);

const TOTAL_MCQS = allTopics.reduce((total, topic) => total + (topic.mcqs || []).length, 0);
const TOTAL_PRACTICE = allTopics.reduce((total, topic) => total + (topic.practiceQuestions || []).length, 0);

function urlForTopic(topic) { return `topics/${topic.slug}.html`; }
function urlForUnit(unit) { return `pages/unit-${unit.unit}.html`; }
function absoluteUrl(relative) { return `${SITE_URL}/${relative}`.replace(/\/+$/, '/'); }

function truncate(value, limit) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length <= limit ? text : `${text.slice(0, limit - 1).trimEnd()}…`;
}

function htmlToText(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function topicPlainText(topic) {
  const parts = [
    topic.title,
    topic.id,
    topic.definition,
    ...(topic.objectives || []),
    ...(topic.explanation || []),
    ...(topic.concepts || []),
    ...(topic.formulas || []).flatMap((formula) => [formula.label, htmlToText(formula.html)]),
    topic.diagram ? [topic.diagram.title, topic.diagram.alt, topic.diagram.caption] : [],
    topic.truthTable ? [topic.truthTable.caption, ...(topic.truthTable.head || []), ...((topic.truthTable.rows || []).flat())] : [],
    ...(topic.solvedExamples || []).flatMap((example) => [example.problem, ...(example.steps || []), example.answer]),
    ...(topic.applications || []),
    ...(topic.advantages || []),
    ...(topic.limitations || []),
    ...(topic.examPoints || []),
    topic.summary,
    ...(topic.practiceQuestions || []),
    ...(topic.mcqs || []).flatMap((mcq) => [mcq.q, ...(mcq.options || []), mcq.explanation])
  ];
  return parts.flat(Infinity).filter(Boolean).join(' ');
}

function unitForTopic(topic) {
  return units.find((unit) => unit.unit === topic.unit);
}

function searchIndex() {
  return allTopics.map((topic) => ({
    title: topic.title,
    id: topic.id,
    unit: topic.unit,
    unitTitle: topic.unitTitle,
    slug: topic.slug,
    url: urlForTopic(topic),
    excerpt: truncate(`${topic.definition || ''} ${(topic.explanation || []).slice(0, 2).join(' ')}`, 520),
    body: topicPlainText(topic),
    keywords: [
      ...(topic.concepts || []),
      ...(topic.applications || []).slice(0, 3),
      unitForTopic(topic) ? unitForTopic(topic).title : ''
    ].filter(Boolean)
  }));
}

function quizData() {
  const questions = allTopics.flatMap((topic) => (topic.mcqs || []).map((mcq, index) => ({
    id: `${topic.id}-${index + 1}`,
    unit: topic.unit,
    unitTitle: topic.unitTitle,
    topicId: topic.id,
    topicTitle: topic.title,
    topic: topic.title,
    slug: topic.slug,
    q: mcq.q,
    options: mcq.options,
    answer: String(mcq.answer || '').toUpperCase(),
    explanation: mcq.explanation
  })));

  const unitSummary = units.map((unit) => ({
    unit: unit.unit,
    title: unit.title,
    slug: unit.slug,
    count: questions.filter((question) => question.unit === unit.unit).length,
    topics: unit.topics.map((topic) => ({ id: topic.id, title: topic.title, slug: topic.slug }))
  }));

  return { generated: BUILD_DATE, count: questions.length, units: unitSummary, questions };
}

function questionBank() {
  return allTopics.flatMap((topic) => (topic.practiceQuestions || []).map((question, index) => ({
    id: `${topic.id}-pq${index + 1}`,
    unit: topic.unit,
    unitTitle: topic.unitTitle,
    topicId: topic.id,
    topicTitle: topic.title,
    slug: topic.slug,
    url: urlForTopic(topic),
    marks: question.length > 140 ? 10 : question.length > 70 ? 5 : 2,
    type: question.length > 110 ? 'long' : 'short',
    question
  })));
}


function validateContent() {
  const problems = [];
  const slugs = new Set();
  const ids = new Set();

  if (units.length !== 5) problems.push(`Expected 5 units, found ${units.length}`);

  allTopics.forEach((topic) => {
    if (!topic.slug || !topic.title || !topic.id) problems.push(`${topic.id || '?'}: missing id, slug or title`);
    if (slugs.has(topic.slug)) problems.push(`${topic.id}: duplicate slug ${topic.slug}`);
    if (ids.has(topic.id)) problems.push(`${topic.id}: duplicate topic id`);
    slugs.add(topic.slug);
    ids.add(topic.id);
    if (!diagramTypes.includes(topic.diagram?.type)) problems.push(`${topic.id}: unknown diagram type ${topic.diagram?.type}`);
    if (!topic.definition) problems.push(`${topic.id}: missing definition`);
    if (!(topic.explanation || []).length) problems.push(`${topic.id}: missing explanation`);
    if (!(topic.objectives || []).length) problems.push(`${topic.id}: missing objectives`);
    if (!topic.summary) problems.push(`${topic.id}: missing summary`);
    if (!(topic.practiceQuestions || []).length) problems.push(`${topic.id}: missing practice questions`);
    if (!(topic.mcqs || []).length) problems.push(`${topic.id}: missing MCQs`);

    (topic.mcqs || []).forEach((mcq, index) => {
      const letter = String(mcq.answer || '').toUpperCase();
      if (!/^[A-D]$/.test(letter)) problems.push(`${topic.id} MCQ ${index + 1}: invalid answer ${mcq.answer}`);
      if (!mcq.options || mcq.options.length !== 4) problems.push(`${topic.id} MCQ ${index + 1}: needs four options`);
      if (!mcq.explanation) problems.push(`${topic.id} MCQ ${index + 1}: missing explanation`);
      if (!mcq.q) problems.push(`${topic.id} MCQ ${index + 1}: missing question`);
    });

    (topic.solvedExamples || []).forEach((example, index) => {
      if (!example.problem || !example.answer || !(example.steps || []).length) problems.push(`${topic.id} example ${index + 1}: incomplete`);
    });
  });

  if (problems.length) {
    throw new Error(`Content validation failed (${problems.length}):\n${problems.join('\n')}`);
  }
}

function manifestJSON() {
  return {
    name: SITE_FULL,
    short_name: 'DE Notes',
    description: 'Free VBSPU BCA Semester II Digital Electronics notes, diagrams, solved examples and MCQ practice.',
    lang: 'en',
    dir: 'ltr',
    start_url: './index.html',
    scope: './',
    display: 'standalone',
    orientation: 'any',
    background_color: '#FBF7F0',
    theme_color: '#1E1B4B',
    categories: ['education', 'books'],
    icons: [
      { src: 'assets/logo/android-chrome-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'assets/logo/android-chrome-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'assets/logo/logo-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
    ],
    shortcuts: [
      { name: 'All topics', short_name: 'Topics', url: './pages/all-topics.html' },
      { name: 'MCQ practice', short_name: 'MCQs', url: './pages/mcq-practice.html' },
      { name: 'Quick revision', short_name: 'Revision', url: './pages/quick-revision.html' }
    ]
  };
}

function sitemapXML() {
  const paths = [
    { path: '', priority: '1.0', changefreq: 'weekly' },
    { path: 'pages/all-topics.html', priority: '0.9', changefreq: 'monthly' },
    { path: 'pages/course-overview.html', priority: '0.8', changefreq: 'monthly' },
    { path: 'pages/important-questions.html', priority: '0.8', changefreq: 'monthly' },
    { path: 'pages/mcq-practice.html', priority: '0.8', changefreq: 'monthly' },
    { path: 'pages/quick-revision.html', priority: '0.8', changefreq: 'monthly' },
    { path: 'pages/bookmarks.html', priority: '0.3', changefreq: 'yearly' },
    { path: 'pages/about.html', priority: '0.5', changefreq: 'yearly' }
  ];
  units.forEach((unit) => paths.push({ path: urlForUnit(unit), priority: '0.9', changefreq: 'monthly' }));
  allTopics.forEach((topic) => paths.push({ path: urlForTopic(topic), priority: '0.85', changefreq: 'monthly' }));

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((item) => `  <url>
    <loc>${absoluteUrl(item.path).replace(/&/g, '&amp;')}</loc>
    <lastmod>${BUILD_DATE}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
}

function contentHash() {
  const hash = crypto.createHash('sha256');
  const walk = (directory) => {
    fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).forEach((entry) => {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      else {
        hash.update(path.relative(ROOT, full));
        hash.update(fs.readFileSync(full));
      }
    });
  };
  walk(path.join(ROOT, 'content'));
  ['assets/css', 'assets/js', 'scripts'].forEach((directory) => walk(path.join(ROOT, directory)));
  return hash.digest('hex').slice(0, 10);
}

function serviceWorkerJS() {
  const version = contentHash();
  const assets = [
    'assets/css/tokens.css', 'assets/css/base.css', 'assets/css/layout.css', 'assets/css/components.css',
    'assets/css/notebook.css', 'assets/css/diagrams.css', 'assets/css/extras.css', 'assets/css/print.css',
    'assets/js/theme.js', 'assets/js/app.js', 'assets/js/search.js', 'assets/js/quiz.js',
    'assets/fonts/inter-400.woff2', 'assets/fonts/inter-600.woff2', 'assets/fonts/lora-600.woff2',
    'assets/fonts/lora-700.woff2', 'assets/fonts/jetbrains-mono-400.woff2', 'assets/fonts/caveat-500.woff2',
    'assets/logo/favicon.ico', 'assets/logo/favicon-16.png', 'assets/logo/favicon-32.png',
    'assets/logo/apple-touch-icon-180.png', 'assets/logo/android-chrome-192.png', 'assets/logo/android-chrome-512.png',
    'assets/logo/logo-icon.svg', 'assets/logo/logo-full.svg', 'assets/logo/logo-dark.svg',
    'assets/logo/logo-horizontal.svg', 'assets/logo/logo-mono.svg',
    'manifest.webmanifest', 'search-index.json', 'quiz-data.json', 'questions-bank.json', 'offline.html'
  ];
  const pages = [
    './', 'index.html', '404.html', 'offline.html',
    'pages/all-topics.html', 'pages/important-questions.html', 'pages/mcq-practice.html',
    'pages/quick-revision.html', 'pages/course-overview.html', 'pages/bookmarks.html', 'pages/about.html',
    ...units.map((unit) => urlForUnit(unit)),
    ...allTopics.map((topic) => urlForTopic(topic))
  ];
  const precache = Array.from(new Set([...pages, ...assets]));
  return `/* Offline cache generated by scripts/build.mjs. */
const CACHE_NAME = 'de-notes-${version}';
const OFFLINE_URL = 'offline.html';
const PRECACHE = ${JSON.stringify(precache, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('de-notes-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match(OFFLINE_URL)))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
`;
}

function ogSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="rules" width="32" height="32" patternUnits="userSpaceOnUse">
      <line x1="0" y1="31.5" x2="1200" y2="31.5" stroke="#1F2937" stroke-opacity=".07"/>
    </pattern>
    <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#312E81"/><stop offset="1" stop-color="#1E1B4B"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#FBF7F0"/>
  <rect width="1200" height="630" fill="url(#rules)"/>
  <rect x="54" y="54" width="1092" height="522" rx="34" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
  <rect x="72" y="72" width="1056" height="486" rx="24" fill="none" stroke="#EF4444" stroke-opacity=".28" stroke-width="2"/>
  <g transform="translate(112 118)">
    <rect width="104" height="104" rx="24" fill="url(#panel)"/>
    <path d="M24 20h58a8 8 0 0 1 8 8v48a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8z" fill="#FBF7F0"/>
    <g fill="#F59E0B"><circle cx="25" cy="32" r="3"/><circle cx="25" cy="47" r="3"/><circle cx="25" cy="62" r="3"/><circle cx="25" cy="77" r="3"/></g>
    <path d="M41 36h13a16 16 0 0 1 0 32H41z" fill="none" stroke="#1E1B4B" stroke-width="5"/>
    <path d="M47 44h7a8 8 0 0 1 0 16h-7z" fill="#1E1B4B"/>
  </g>
  <text x="248" y="168" font-family="Georgia, serif" font-size="30" font-weight="700" fill="#1E1B4B">VBSPU BCA NOTES</text>
  <text x="250" y="205" font-family="Arial, sans-serif" font-size="17" font-weight="600" letter-spacing="3" fill="#6B21A8">SEMESTER II · NBC 201</text>
  <text x="112" y="304" font-family="Georgia, serif" font-size="68" font-weight="700" fill="#111827">Digital Electronics</text>
  <text x="112" y="370" font-family="Georgia, serif" font-size="68" font-weight="700" fill="#6B21A8">made clear.</text>
  <text x="112" y="430" font-family="Arial, sans-serif" font-size="24" fill="#4B5563">All 5 units · 45 topics · original diagrams · solved examples</text>
  <text x="112" y="469" font-family="Arial, sans-serif" font-size="24" fill="#4B5563">${TOTAL_MCQS} explained MCQs · printable revision · free and offline-ready</text>
  <g transform="translate(112 512)">
    <rect width="204" height="46" rx="23" fill="#FEF3C7"/>
    <text x="30" y="30" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#4C1D95">100% FREE · NO LOGIN</text>
  </g>
  <g transform="translate(900 100) rotate(-4)">
    <rect width="230" height="250" rx="8" fill="#FEF3C7" stroke="#E8C96A"/>
    <text x="24" y="46" font-family="cursive, Georgia, serif" font-size="30" fill="#6B21A8">K-map</text>
    <path d="M24 70h182M24 104h182M24 138h182M24 172h182M24 206h182" stroke="#1F2937" stroke-opacity=".09"/>
    <text x="24" y="100" font-family="monospace" font-size="19" fill="#1F2937">A′B′  1  1</text>
    <text x="24" y="134" font-family="monospace" font-size="19" fill="#1F2937">A′B   1  0</text>
    <text x="24" y="168" font-family="monospace" font-size="19" fill="#1F2937">AB    0  1</text>
    <text x="24" y="202" font-family="monospace" font-size="19" fill="#1F2937">AB′   1  0</text>
  </g>
</svg>`;
}

function writeFile(file, contents) {
  const full = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, contents);
  return file;
}

validateContent();

writeFile('search-index.json', JSON.stringify(searchIndex(), null, 2));
writeFile('quiz-data.json', JSON.stringify(quizData(), null, 2));
writeFile('questions-bank.json', JSON.stringify({ generated: BUILD_DATE, count: questionBank().length, questions: questionBank() }, null, 2));
writeFile('manifest.webmanifest', JSON.stringify(manifestJSON(), null, 2));
writeFile('sitemap.xml', sitemapXML());
writeFile('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
writeFile('sw.js', serviceWorkerJS());
writeFile('.nojekyll', '');
writeFile('assets/logo/og-image.svg', ogSVG());

console.log('Build complete.');
console.log(`  ${units.length} units · ${allTopics.length} topics · ${TOTAL_MCQS} MCQs · ${TOTAL_PRACTICE} practice questions`);
console.log(`  Site URL: ${SITE_URL}`);
console.log(`  Search index: ${(fs.statSync(path.join(ROOT, 'search-index.json')).size / 1024).toFixed(0)} KB`);
console.log(`  Quiz data: ${(fs.statSync(path.join(ROOT, 'quiz-data.json')).size / 1024).toFixed(0)} KB`);
