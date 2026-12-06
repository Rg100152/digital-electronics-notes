/* Shared site behaviour: navigation, progress, bookmarks, filters and reading tools. */
(function () {
  'use strict';

  var rootEl = document.documentElement;
  var body = document.body;
  var ROOT = rootEl.getAttribute('data-root') || '';
  var PAGE = rootEl.getAttribute('data-page') || '';
  var KEYS = {
    progress: 'de.progress.v1',
    bookmarks: 'de.bookmarks.v1',
    reading: 'de.reading.v1'
  };

  function readStore(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var value = JSON.parse(raw);
      return value && typeof value === 'object' ? value : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  var state = {
    progress: readStore(KEYS.progress, {}),
    bookmarks: readStore(KEYS.bookmarks, {}),
    reading: readStore(KEYS.reading, {})
  };

  function escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function preferReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  var toastTimer = null;
  function toast(message) {
    var region = document.getElementById('toast-region');
    if (!region) return;
    region.textContent = '';
    var note = document.createElement('div');
    note.className = 'toast';
    note.setAttribute('role', 'status');
    note.textContent = message;
    region.appendChild(note);
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      note.classList.add('is-leaving');
      window.setTimeout(function () {
        if (note.parentNode) note.parentNode.removeChild(note);
      }, 240);
    }, 2400);
  }

  function topicMap() {
    var list = Array.isArray(window.SITE_TOPICS) ? window.SITE_TOPICS : [];
    var map = {};
    list.forEach(function (topic) { map[topic.slug] = topic; });
    return map;
  }

  /* ------------------------------- Navigation ------------------------------ */

  function initMobileMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      body.classList.toggle('nav-open', open);
      if (open) {
        var first = drawer.querySelector('a, button');
        if (first) window.setTimeout(function () { first.focus(); }, 40);
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(!drawer.classList.contains('is-open'));
    });

    drawer.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1023 && drawer.classList.contains('is-open')) setOpen(false);
    });
  }

  function initDropdowns() {
    var dropdowns = Array.prototype.slice.call(document.querySelectorAll('.nav-dropdown'));
    if (!dropdowns.length) return;

    function closeAll(except) {
      dropdowns.forEach(function (dropdown) {
        if (dropdown === except) return;
        dropdown.classList.remove('is-open');
        var trigger = dropdown.querySelector('.nav-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      });
    }

    dropdowns.forEach(function (dropdown) {
      var trigger = dropdown.querySelector('.nav-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', function (event) {
        event.preventDefault();
        var open = !dropdown.classList.contains('is-open');
        closeAll(dropdown);
        dropdown.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      dropdown.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          dropdown.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
          trigger.focus();
        }
      });
    });

    document.addEventListener('click', function (event) {
      if (!event.target.closest('.nav-dropdown')) closeAll();
    });
  }

  /* -------------------------- Progress and bookmarks ----------------------- */

  function isDone(slug) {
    return !!state.progress[slug];
  }

  function isSaved(slug) {
    return !!state.bookmarks[slug];
  }

  function refreshUnitProgress() {
    document.querySelectorAll('[data-unit-progress]').forEach(function (el) {
      var slugs = (el.getAttribute('data-slugs') || '').split(',').filter(Boolean);
      var done = slugs.filter(isDone).length;
      var pct = slugs.length ? Math.round((done / slugs.length) * 100) : 0;
      var fill = el.querySelector('[data-progress-fill]');
      var label = el.querySelector('[data-progress-label]');
      if (fill) fill.style.width = pct + '%';
      if (label) label.textContent = done + ' of ' + slugs.length + ' complete';
      var pctEl = el.querySelector('[data-progress-pct]');
      if (pctEl) pctEl.textContent = pct + '%';
      var bar = el.querySelector('[role="progressbar"]');
      if (bar) {
        bar.setAttribute('aria-valuenow', String(pct));
        bar.setAttribute('aria-valuetext', done + ' of ' + slugs.length + ' topics complete');
      }
      el.classList.toggle('is-complete', slugs.length > 0 && done === slugs.length);
    });

    document.querySelectorAll('[data-overall-progress]').forEach(function (el) {
      var total = Number(el.getAttribute('data-total') || 45);
      var done = Object.keys(state.progress).filter(function (slug) { return state.progress[slug]; }).length;
      done = Math.min(done, total);
      var pct = total ? Math.round((done / total) * 100) : 0;
      var fill = el.querySelector('[data-progress-fill]');
      var label = el.querySelector('[data-progress-label]');
      if (fill) fill.style.width = pct + '%';
      if (label) label.textContent = done + ' of ' + total + ' topics complete';
      var pctEl = el.querySelector('[data-progress-pct]');
      if (pctEl) pctEl.textContent = pct + '%';
    });
  }

  function refreshTopicStatus() {
    document.querySelectorAll('[data-topic-slug]').forEach(function (el) {
      el.classList.toggle('is-done', isDone(el.getAttribute('data-topic-slug')));
    });

    document.querySelectorAll('[data-complete-topic]').forEach(function (button) {
      var slug = button.getAttribute('data-complete-topic');
      var done = isDone(slug);
      button.setAttribute('aria-pressed', done ? 'true' : 'false');
      button.classList.toggle('is-done', done);
      var label = button.querySelector('[data-complete-label]');
      if (label) label.textContent = done ? 'Completed' : 'Mark complete';
    });
  }

  function refreshBookmarkUI() {
    var count = Object.keys(state.bookmarks).filter(function (slug) { return state.bookmarks[slug]; }).length;

    document.querySelectorAll('[data-bookmark-count]').forEach(function (el) {
      el.textContent = String(count);
      el.hidden = count === 0;
      var link = el.closest('[data-bookmark-link]') || el.parentElement;
      if (link) link.setAttribute('aria-label', 'Saved topics (' + count + ')');
    });

    document.querySelectorAll('[data-bookmark-topic]').forEach(function (button) {
      var slug = button.getAttribute('data-bookmark-topic');
      var saved = isSaved(slug);
      button.setAttribute('aria-pressed', saved ? 'true' : 'false');
      button.classList.toggle('is-saved', saved);
      var label = button.querySelector('[data-bookmark-label]');
      if (label) label.textContent = saved ? 'Saved' : 'Save';
      var title = button.querySelector('title');
      if (title) title.textContent = saved ? 'Remove bookmark' : 'Save for later';
    });

    renderBookmarks();
    renderContinueCard();
  }

  function initCompletion() {
    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-complete-topic]');
      if (!button) return;
      var slug = button.getAttribute('data-complete-topic');
      state.progress[slug] = !isDone(slug);
      if (!state.progress[slug]) delete state.progress[slug];
      writeStore(KEYS.progress, state.progress);
      refreshTopicStatus();
      refreshUnitProgress();
      toast(state.progress[slug] ? 'Topic marked complete.' : 'Topic marked incomplete.');
    });
  }

  function initBookmarks() {
    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-bookmark-topic]');
      if (!button) return;
      var slug = button.getAttribute('data-bookmark-topic');
      if (isSaved(slug)) delete state.bookmarks[slug];
      else state.bookmarks[slug] = true;
      writeStore(KEYS.bookmarks, state.bookmarks);
      refreshBookmarkUI();
      toast(isSaved(slug) ? 'Saved to your bookmarks.' : 'Bookmark removed.');
    });
  }

  function renderBookmarks() {
    var list = document.getElementById('bookmarks-list');
    if (!list) return;
    var empty = document.querySelector('[data-bookmarks-empty]');
    var summary = document.querySelector('[data-bookmarks-summary]');
    var topics = (Array.isArray(window.SITE_TOPICS) ? window.SITE_TOPICS : []).filter(function (topic) {
      return isSaved(topic.slug);
    });

    list.innerHTML = '';
    if (empty) empty.hidden = topics.length > 0;
    if (summary) {
      summary.textContent = topics.length
        ? topics.length + (topics.length === 1 ? ' saved topic' : ' saved topics') + ', ready when you are.'
        : 'No saved topics yet.';
    }

    topics.forEach(function (topic) {
      var item = document.createElement('a');
      item.className = 'saved-topic';
      item.href = ROOT + 'topics/' + topic.slug + '.html';
      item.innerHTML =
        '<span class="saved-topic__id">' + escapeHTML(topic.id) + '</span>' +
        '<span class="saved-topic__body"><strong>' + escapeHTML(topic.title) + '</strong>' +
        '<span>' + escapeHTML(topic.unitTitle) + '</span></span>' +
        '<span class="saved-topic__arrow" aria-hidden="true">→</span>';
      list.appendChild(item);
    });
  }

  function renderContinueCard() {
    var slot = document.querySelector('[data-continue]');
    if (!slot) return;
    var topics = topicMap();
    var latest = null;
    Object.keys(state.reading).forEach(function (slug) {
      var entry = state.reading[slug];
      if (!entry || !topics[slug] || isDone(slug)) return;
      if (!latest || (entry.at || 0) > (latest.at || 0)) {
        latest = { slug: slug, at: entry.at || 0, pct: entry.pct || 0 };
      }
    });
    if (!latest || latest.pct < 4) {
      slot.hidden = true;
      return;
    }
    var topic = topics[latest.slug];
    var link = slot.querySelector('a');
    var title = slot.querySelector('[data-continue-title]');
    var meta = slot.querySelector('[data-continue-meta]');
    var bar = slot.querySelector('[data-progress-fill]');
    if (link) link.href = ROOT + 'topics/' + topic.slug + '.html';
    slot.querySelectorAll('a').forEach(function (anchor) {
      anchor.href = ROOT + 'topics/' + topic.slug + '.html';
    });
    if (title) title.textContent = topic.title;
    if (meta) meta.textContent = 'Unit ' + topic.unit + ' · ' + Math.round(latest.pct) + '% read';
    if (bar) bar.style.width = clamp(latest.pct, 0, 100) + '%';
    slot.hidden = false;
  }

  var saveReadingTimer = null;
  function saveReading(slug, pct) {
    state.reading[slug] = { pct: Math.round(pct), at: Date.now() };
    if (saveReadingTimer) return;
    saveReadingTimer = window.setTimeout(function () {
      writeStore(KEYS.reading, state.reading);
      saveReadingTimer = null;
    }, 900);
  }

  /* ----------------------------- Reading page ------------------------------ */

  function initReadingProgress() {
    var article = document.querySelector('[data-article]');
    if (!article) return;
    var slug = article.getAttribute('data-topic-slug') || body.getAttribute('data-topic');
    var fill = document.querySelector('[data-read-fill]');
    var pctText = document.querySelector('[data-read-pct]');
    var topFill = document.getElementById('page-progress-fill');
    var ticking = false;

    function update() {
      ticking = false;
      var top = article.getBoundingClientRect().top + window.scrollY;
      var height = article.offsetHeight - window.innerHeight * 0.72;
      var pct = height > 120 ? ((window.scrollY - top + 100) / height) * 100 : 100;
      pct = clamp(pct, 0, 100);
      if (fill) fill.style.width = pct + '%';
      if (pctText) pctText.textContent = Math.round(pct) + '%';
      if (topFill) topFill.style.width = pct + '%';
      if (slug) saveReading(slug, pct);
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  }

  function initToc() {
    var headings = Array.prototype.slice.call(document.querySelectorAll('.topic-section[id]'));
    var links = Array.prototype.slice.call(document.querySelectorAll('.toc-links a[href^="#"]'));
    if (!headings.length || !links.length) return;
    var ticking = false;

    function setActive(id) {
      links.forEach(function (link) {
        var active = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }

    function update() {
      ticking = false;
      var offset = (parseInt(getComputedStyle(rootEl).getPropertyValue('--header-h'), 10) || 68) + 60;
      var active = headings[0].id;
      headings.forEach(function (heading) {
        if (heading.getBoundingClientRect().top <= offset) active = heading.id;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
        active = headings[headings.length - 1].id;
      }
      setActive(active);
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  }

  function initTocDialog() {
    var dialog = document.getElementById('toc-dialog');
    var open = document.querySelector('[data-toc-open]');
    if (!dialog || !open) return;
    if (typeof dialog.showModal !== 'function') {
      open.addEventListener('click', function () {
        var first = document.querySelector('.topic-section[id]');
        if (first) first.scrollIntoView({ behavior: preferReducedMotion() ? 'auto' : 'smooth' });
      });
      return;
    }
    open.addEventListener('click', function () { dialog.showModal(); });
    dialog.querySelectorAll('[data-toc-close]').forEach(function (button) {
      button.addEventListener('click', function () { dialog.close(); });
    });
    dialog.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { dialog.close(); });
    });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  /* -------------------------------- Copies -------------------------------- */

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (error) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function initCopyButtons() {
    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-copy]');
      if (!button) return;
      var text = button.getAttribute('data-copy') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          toast('Copied to the clipboard.');
        }).catch(function () {
          toast(fallbackCopy(text) ? 'Copied to the clipboard.' : 'Copy failed — select the formula manually.');
        });
      } else {
        toast(fallbackCopy(text) ? 'Copied to the clipboard.' : 'Copy failed — select the formula manually.');
      }
    });
  }

  /* ------------------------------- Question bank --------------------------- */

  function initQuestionBank() {
    var bank = document.querySelector('[data-question-bank]');
    if (!bank) return;
    var search = document.querySelector('[data-bank-search]');
    var unit = document.querySelector('[data-bank-unit]');
    var marks = document.querySelector('[data-bank-marks]');
    var type = document.querySelector('[data-bank-type]');
    var reset = document.querySelector('[data-bank-reset]');
    var count = document.querySelector('[data-bank-count]');
    var empty = document.querySelector('[data-bank-empty]');
    var items = Array.prototype.slice.call(bank.querySelectorAll('[data-bank-item]'));

    function apply() {
      var query = search ? search.value.trim().toLowerCase() : '';
      var unitValue = unit ? unit.value : '';
      var marksValue = marks ? marks.value : '';
      var typeValue = type ? type.value : '';
      var visible = 0;

      items.forEach(function (item) {
        var text = (item.getAttribute('data-text') || '').toLowerCase();
        var ok = (!query || text.indexOf(query) >= 0) &&
          (!unitValue || item.getAttribute('data-unit') === unitValue) &&
          (!marksValue || item.getAttribute('data-marks') === marksValue) &&
          (!typeValue || item.getAttribute('data-type') === typeValue);
        item.hidden = !ok;
        if (ok) visible += 1;
      });

      if (count) {
        count.textContent = visible === items.length
          ? items.length + ' questions'
          : visible + ' of ' + items.length + ' questions';
      }
      if (empty) empty.hidden = visible !== 0;
    }

    [search, unit, marks, type].forEach(function (control) {
      if (!control) return;
      var eventName = control.tagName === 'INPUT' ? 'input' : 'change';
      control.addEventListener(eventName, apply);
    });

    if (reset) {
      reset.addEventListener('click', function () {
        if (search) search.value = '';
        if (unit) unit.value = '';
        if (marks) marks.value = '';
        if (type) type.value = '';
        apply();
        if (search) search.focus();
      });
    }

    var params = new URLSearchParams(window.location.search);
    if (unit && params.get('unit')) {
      var candidate = params.get('unit');
      if (Array.prototype.some.call(unit.options, function (option) { return option.value === candidate; })) unit.value = candidate;
    }
    if (search && params.get('q')) search.value = params.get('q');
    apply();
  }

  function initTopicFilter() {
    var input = document.querySelector('[data-topic-filter]');
    if (!input) return;
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-topic-index-item]'));
    var groups = Array.prototype.slice.call(document.querySelectorAll('[data-topic-index-group]'));
    var count = document.querySelector('[data-topic-filter-count]');
    var empty = document.querySelector('[data-topic-filter-empty]');

    function apply() {
      var query = input.value.trim().toLowerCase();
      var visible = 0;
      items.forEach(function (item) {
        var ok = !query || (item.getAttribute('data-text') || '').toLowerCase().indexOf(query) >= 0;
        item.hidden = !ok;
        if (ok) visible += 1;
      });
      groups.forEach(function (group) {
        var hasVisible = Array.prototype.some.call(group.querySelectorAll('[data-topic-index-item]'), function (item) {
          return !item.hidden;
        });
        group.hidden = !hasVisible;
      });
      if (count) count.textContent = visible + ' topic' + (visible === 1 ? '' : 's');
      if (empty) empty.hidden = visible !== 0;
    }

    input.addEventListener('input', apply);
    apply();
  }

  /* --------------------------------- Misc --------------------------------- */

  function initPrint() {
    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-print]');
      if (!button) return;
      event.preventDefault();
      window.print();
    });
  }

  function initKeyboardNavigation() {
    document.addEventListener('keydown', function (event) {
      if (!event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      var selector = event.key === 'ArrowLeft' ? 'a[rel="prev"], link[rel="prev"]' : 'a[rel="next"], link[rel="next"]';
      var link = document.querySelector(selector);
      if (!link || !link.href) return;
      event.preventDefault();
      window.location.href = link.href;
    });
  }

  function initServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(ROOT + 'sw.js').catch(function () { /* offline support is optional */ });
    });
  }

  function init() {
    initMobileMenu();
    initDropdowns();
    initCompletion();
    initBookmarks();
    initReadingProgress();
    initToc();
    initTocDialog();
    initCopyButtons();
    initQuestionBank();
    initTopicFilter();
    initPrint();
    initKeyboardNavigation();
    initServiceWorker();
    refreshTopicStatus();
    refreshUnitProgress();
    refreshBookmarkUI();
  }

  window.DE = {
    root: ROOT,
    page: PAGE,
    keys: KEYS,
    readStore: readStore,
    writeStore: writeStore,
    toast: toast,
    escapeHTML: escapeHTML,
    isDone: isDone,
    isSaved: isSaved,
    progress: function () { return state.progress; },
    bookmarks: function () { return state.bookmarks; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
