/* Client-side full-text search across the generated topic index. */
(function () {
  'use strict';

  var modal = document.getElementById('search-modal');
  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');
  var openBtns = document.querySelectorAll('[data-search-open]');
  var closeBtns = document.querySelectorAll('[data-search-close]');
  if (!modal || !input || !results) return;

  var root = document.documentElement.getAttribute('data-root') || '';
  var index = null;
  var indexLoading = null;
  var selected = 0;
  var hits = [];

  var SUGGESTIONS = ['K-map', 'Flip-flop', 'Boolean algebra', 'Binary codes', 'Multiplexer', 'Counter'];

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showSuggestions() {
    results.innerHTML =
      '<div class="search-suggest">' +
        '<p>Search all definitions, explanations, formulas, solved examples, exam points and MCQs.</p>' +
        '<div class="search-chips">' +
          SUGGESTIONS.map(function (term) {
            return '<button class="search-chip" type="button" data-suggest="' + esc(term) + '">' + esc(term) + '</button>';
          }).join('') +
        '</div>' +
        '<p class="search-hint search-hint--small">Open with <kbd>Ctrl</kbd> + <kbd>K</kbd> anytime.</p>' +
      '</div>';
    results.querySelectorAll('[data-suggest]').forEach(function (button) {
      button.addEventListener('click', function () {
        input.value = button.getAttribute('data-suggest');
        search(input.value);
        input.focus();
      });
    });
    hits = [];
  }

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (indexLoading) return indexLoading;
    indexLoading = fetch(root + 'search-index.json')
      .then(function (response) {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json();
      })
      .then(function (docs) {
        index = docs.map(function (doc) {
          return {
            title: doc.title || '',
            id: doc.id || '',
            unit: doc.unit || '',
            unitTitle: doc.unitTitle || '',
            slug: doc.slug || '',
            url: root + (doc.url || ('topics/' + doc.slug + '.html')),
            excerpt: doc.excerpt || '',
            body: doc.body || doc.excerpt || '',
            keywords: Array.isArray(doc.keywords) ? doc.keywords.join(' ') : ''
          };
        });
        return index;
      })
      .catch(function () {
        index = (Array.isArray(window.SITE_TOPICS) ? window.SITE_TOPICS : []).map(function (topic) {
          return {
            title: topic.title,
            id: topic.id,
            unit: topic.unit,
            unitTitle: topic.unitTitle,
            slug: topic.slug,
            url: root + 'topics/' + topic.slug + '.html',
            excerpt: topic.title,
            body: topic.title + ' ' + topic.id,
            keywords: ''
          };
        });
        return index;
      });
    return indexLoading;
  }

  function snippet(text, tokens) {
    var lower = text.toLowerCase();
    var at = -1;
    tokens.forEach(function (token) {
      var found = lower.indexOf(token);
      if (found >= 0 && (at < 0 || found < at)) at = found;
    });
    if (at < 0) return esc(text.slice(0, 160)) + (text.length > 160 ? '…' : '');
    var start = Math.max(0, at - 55);
    var end = Math.min(text.length, at + 170);
    var out = (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
    return highlight(out, tokens);
  }

  function highlight(text, tokens) {
    var output = esc(text);
    tokens
      .filter(function (token) { return token.length > 1; })
      .sort(function (a, b) { return b.length - a.length; })
      .forEach(function (token) {
        var escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        output = output.replace(new RegExp('(' + escaped + ')', 'ig'), '<mark>$1</mark>');
      });
    return output;
  }

  function search(query) {
    if (!index) {
      results.innerHTML = '<div class="search-hint">Loading search index…</div>';
      return;
    }
    query = String(query || '').trim();
    if (!query) { showSuggestions(); return; }

    var tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    var phrase = tokens.join(' ');

    var scored = index.map(function (doc) {
      var title = doc.title.toLowerCase();
      var id = doc.id.toLowerCase();
      var keywords = doc.keywords.toLowerCase();
      var body = doc.body.toLowerCase();
      var haystack = title + ' ' + id + ' ' + keywords + ' ' + body;

      var allPresent = tokens.every(function (token) { return haystack.indexOf(token) >= 0; });
      if (!allPresent) return null;

      var score = 0;
      if (title.indexOf(phrase) >= 0) score += 240;
      if (id === phrase) score += 160;
      else if (id.indexOf(phrase) >= 0) score += 90;
      if (keywords.indexOf(phrase) >= 0) score += 60;
      if (body.indexOf(phrase) >= 0) score += 30;

      tokens.forEach(function (token) {
        if (title.indexOf(token) >= 0) score += 40;
        if (keywords.indexOf(token) >= 0) score += 12;
        score += Math.min(20, body.split(token).length - 1);
      });

      return { doc: doc, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 30);

    hits = scored.map(function (item) { return item.doc; });
    selected = 0;

    if (!hits.length) {
      results.innerHTML =
        '<div class="search-empty"><strong>No results for “' + esc(query) + '”.</strong>' +
        '<span>Try a shorter term, a unit name, or a formula like “K-map”.</span></div>';
      return;
    }

    results.innerHTML = hits.map(function (hit, i) {
      var text = hit.body || hit.excerpt;
      return '<a class="search-hit' + (i === 0 ? ' is-selected' : '') + '" href="' + esc(hit.url) + '" data-idx="' + i + '">' +
        '<span class="search-hit__meta">Unit ' + esc(hit.unit) + ' · ' + esc(hit.id) + '</span>' +
        '<span class="search-hit__title">' + highlight(hit.title, tokens) + '</span>' +
        '<span class="search-hit__excerpt">' + snippet(text, tokens) + '</span></a>';
    }).join('') +
      '<p class="search-hint search-hint--small">' + hits.length + ' topic' + (hits.length === 1 ? '' : 's') + ' found. Use ↑ ↓ and Enter.</p>';

    results.querySelectorAll('.search-hit').forEach(function (link) {
      link.addEventListener('mouseenter', function () {
        selected = Number(link.getAttribute('data-idx'));
        updateSel();
      });
    });
  }

  function openModal() {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    input.focus();
    loadIndex().then(function () {
      if (input.value.trim()) search(input.value);
      else showSuggestions();
    });
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  openBtns.forEach(function (button) { button.addEventListener('click', openModal); });
  closeBtns.forEach(function (button) { button.addEventListener('click', closeModal); });
  modal.addEventListener('click', function (event) { if (event.target === modal) closeModal(); });

  input.addEventListener('input', function () { search(input.value); });

  input.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeModal(); return; }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      selected = Math.min(hits.length - 1, selected + 1);
      updateSel();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      selected = Math.max(0, selected - 1);
      updateSel();
    } else if (event.key === 'Enter') {
      var element = results.querySelector('.search-hit.is-selected') || results.querySelector('.search-hit');
      if (element) {
        event.preventDefault();
        window.location.href = element.getAttribute('href');
      }
    }
  });

  function updateSel() {
    var elements = results.querySelectorAll('.search-hit');
    elements.forEach(function (element, i) {
      element.classList.toggle('is-selected', i === selected);
    });
    if (elements[selected]) elements[selected].scrollIntoView({ block: 'nearest' });
  }

  document.addEventListener('keydown', function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (modal.classList.contains('is-open')) closeModal();
      else openModal();
    }
  });

  // On "/" focus search when the user is not already typing.
  document.addEventListener('keydown', function (event) {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    event.preventDefault();
    openModal();
  });

  // Mirror the page ToC into the mobile dialog.
  var dialog = document.getElementById('toc-dialog');
  if (dialog) {
    var links = document.querySelectorAll('.topic-toc .toc-links a');
    var target = document.getElementById('toc-dialog-links');
    if (target && links.length) {
      target.innerHTML = '';
      links.forEach(function (link) { target.appendChild(link.cloneNode(true)); });
    }
  }
})();
