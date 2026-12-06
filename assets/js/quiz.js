/* MCQ practice engine: scoped sessions, instant feedback, scoring and best-score memory. */
(function () {
  'use strict';

  var body = document.querySelector('[data-quiz-body]');
  if (!body) return;
  var dataEl = document.getElementById('quiz-data');
  if (!dataEl) return;

  var all = [];
  try { all = JSON.parse(dataEl.textContent); } catch (error) { all = []; }

  var unitSel = document.querySelector('[data-quiz-unit]');
  var topicSel = document.querySelector('[data-quiz-topic]');
  var lengthSel = document.querySelector('[data-quiz-length]');
  var startBtn = document.querySelector('[data-quiz-start]');
  var progress = document.querySelector('[data-quiz-progress]');
  var root = document.documentElement.getAttribute('data-root') || '';

  var BEST_KEY = 'de.quiz.best.v1';
  var state = {
    items: [],
    idx: 0,
    score: 0,
    wrong: [],
    answered: false,
    active: false,
    scope: '',
    answeredCount: 0
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readBest() {
    try {
      var value = JSON.parse(localStorage.getItem(BEST_KEY) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch (error) {
      return {};
    }
  }

  function writeBest(value) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(value)); } catch (error) { /* storage can be unavailable */ }
  }

  function scopeKey() {
    return [unitSel ? unitSel.value || 'all' : 'all', topicSel ? topicSel.value || 'all' : 'all', lengthSel ? lengthSel.value || 'all' : 'all'].join('|');
  }

  function scopeLabel() {
    var unit = unitSel && unitSel.value ? 'Unit ' + unitSel.value : 'All units';
    var topic = 'all topics';
    if (topicSel && topicSel.value) {
      var option = topicSel.options[topicSel.selectedIndex];
      topic = option ? option.textContent.trim() : 'one topic';
    }
    var length = lengthSel && lengthSel.value && lengthSel.value !== '0' ? lengthSel.value + ' questions' : 'all available questions';
    return unit + ' · ' + topic + ' · ' + length;
  }

  function bestForScope() {
    var best = readBest();
    return typeof best[scopeKey()] === 'number' ? best[scopeKey()] : null;
  }

  function saveBest(percent) {
    var best = readBest();
    var key = scopeKey();
    if (typeof best[key] !== 'number' || percent > best[key]) {
      best[key] = percent;
      writeBest(best);
    }
  }

  function filtered() {
    var unit = unitSel ? unitSel.value : '';
    var topic = topicSel ? topicSel.value : '';
    return all.filter(function (item) {
      return (!unit || String(item.unit) === String(unit)) && (!topic || item.slug === topic);
    });
  }

  function requestedLength() {
    var value = lengthSel ? Number(lengthSel.value) : 10;
    return Number.isFinite(value) && value > 0 ? value : 0;
  }

  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var temporary = copy[i];
      copy[i] = copy[j];
      copy[j] = temporary;
    }
    return copy;
  }

  function syncTopics() {
    if (!topicSel) return;
    var unit = unitSel ? unitSel.value : '';
    var current = topicSel.value;
    var stillAvailable = false;
    Array.prototype.forEach.call(topicSel.options, function (option) {
      if (!option.value) return;
      var matches = !unit || option.getAttribute('data-unit') === unit;
      option.hidden = !matches;
      option.disabled = !matches;
      if (matches && option.value === current) stillAvailable = true;
    });
    if (current && !stillAvailable) topicSel.value = '';
  }

  function renderIntro() {
    state.active = false;
    var available = filtered().length;
    var take = requestedLength() ? Math.min(requestedLength(), available) : available;
    var best = bestForScope();

    body.innerHTML =
      '<div class="quiz-intro">' +
        '<div class="quiz-intro__art" aria-hidden="true">' +
          '<span>Quiz</span><strong>' + take + '</strong><small>questions selected</small>' +
        '</div>' +
        '<div class="quiz-intro__body">' +
          '<p class="eyebrow">Ready when you are</p>' +
          '<h2>' + (available ? 'Test your understanding' : 'No questions in this selection') + '</h2>' +
          '<p>' + (available
            ? 'You will get ' + take + ' question' + (take === 1 ? '' : 's') + ' from ' + available + ' available in this selection. Each answer is explained instantly.'
            : 'Try choosing a different unit or topic, or select “All topics”.') + '</p>' +
          '<p class="quiz-intro__note"><strong>Best for this selection:</strong> ' + (best === null ? 'No score yet.' : best + '%') + '</p>' +
          '<p class="quiz-intro__note">' + esc(scopeLabel()) + '</p>' +
        '</div>' +
      '</div>';

    if (progress) progress.textContent = available + ' available';
    if (startBtn) startBtn.disabled = available === 0;
  }

  function begin() {
    var pool = filtered();
    var length = requestedLength();
    state.items = length ? shuffle(pool).slice(0, length) : shuffle(pool);
    state.idx = 0;
    state.score = 0;
    state.wrong = [];
    state.answered = false;
    state.answeredCount = 0;
    state.scope = scopeLabel();

    if (!state.items.length) {
      body.innerHTML = '<div class="quiz-error"><strong>No questions match your filters.</strong><p>Choose a different unit or topic and start again.</p></div>';
      if (progress) progress.textContent = '0 available';
      return;
    }

    state.active = true;
    renderQuestion();
  }

  function renderQuestion() {
    if (state.idx >= state.items.length) { renderComplete(); return; }
    var mcq = state.items[state.idx];
    state.answered = false;
    var percent = Math.round((state.idx / state.items.length) * 100);

    body.innerHTML =
      '<div class="quiz-question">' +
        '<div class="quiz-meter"><span style="width:' + percent + '%"></span></div>' +
        '<div class="quiz-question__meta"><span>Question ' + (state.idx + 1) + ' of ' + state.items.length + '</span><span>Unit ' + esc(mcq.unit) + ' · ' + esc(mcq.topicId || '') + '</span></div>' +
        '<h2>' + esc(mcq.q) + '</h2>' +
        '<div class="quiz-options">' +
          mcq.options.map(function (option, index) {
            var letter = String.fromCharCode(65 + index);
            return '<button class="quiz-option" type="button" data-opt="' + letter + '">' +
              '<span class="letter">' + letter + '</span><span>' + esc(option) + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="quiz-feedback" data-feedback hidden></div>' +
        '<div class="quiz-controls">' +
          '<button class="btn btn--ghost btn--small" type="button" data-skip>Skip</button>' +
          '<span class="quiz-score" data-score>Score: ' + state.score + ' / ' + state.answeredCount + '</span>' +
        '</div>' +
      '</div>';

    if (progress) progress.textContent = (state.idx + 1) + ' / ' + state.items.length;

    body.querySelectorAll('[data-opt]').forEach(function (button) {
      button.addEventListener('click', function () { answer(button.getAttribute('data-opt')); });
    });
    var skip = body.querySelector('[data-skip]');
    if (skip) skip.addEventListener('click', next);
  }

  function answer(letter) {
    if (!state.active || state.answered || state.idx >= state.items.length) return;
    state.answered = true;
    state.answeredCount += 1;
    var mcq = state.items[state.idx];
    var correct = String(mcq.answer || '').toUpperCase();
    var isRight = letter === correct;
    if (isRight) state.score += 1;
    else state.wrong.push({ mcq: mcq, chosen: letter });

    body.querySelectorAll('[data-opt]').forEach(function (button) {
      button.disabled = true;
      var value = button.getAttribute('data-opt');
      if (value === correct) button.classList.add('is-correct');
      if (value === letter && value !== correct) button.classList.add('is-wrong');
    });

    var feedback = body.querySelector('[data-feedback]');
    if (feedback) {
      feedback.hidden = false;
      feedback.innerHTML =
        '<strong>' + (isRight ? 'Correct!' : 'Incorrect — the answer is ' + esc(correct) + '.') + '</strong> ' + esc(mcq.explanation) +
        '<span class="quiz-feedback__topic">From ' + esc(mcq.topicId || '') + ' ' + esc(mcq.topic || '') + '</span>' +
        '<div style="margin-top:10px"><button class="btn btn--small" type="button" data-next>' +
          (state.idx + 1 >= state.items.length ? 'See results' : 'Next question') + ' →</button></div>';
      var nextBtn = feedback.querySelector('[data-next]');
      if (nextBtn) {
        nextBtn.addEventListener('click', next);
        nextBtn.focus();
      }
    }

    var score = body.querySelector('[data-score]');
    if (score) score.textContent = 'Score: ' + state.score + ' / ' + state.answeredCount;
  }

  function next() {
    if (!state.active) return;
    state.idx += 1;
    renderQuestion();
  }

  function renderComplete() {
    state.active = false;
    var total = state.items.length;
    var percent = total ? Math.round((state.score / total) * 100) : 0;
    saveBest(percent);

    var message = percent >= 85 ? 'Excellent — you know this material well.'
      : percent >= 60 ? 'Good work. Review the explanations for the misses and try again.'
      : 'Keep going. Read the topic notes, then retake this quiz.';

    var review = state.wrong.length
      ? '<div class="quiz-review"><h3>Review incorrect answers</h3>' +
        state.wrong.map(function (entry) {
          var mcq = entry.mcq;
          return '<details><summary>' + esc(mcq.q) + '</summary>' +
            '<div class="mcq__answer">' +
              '<p><strong>Your answer:</strong> ' + esc(entry.chosen) + ' · <strong>Correct:</strong> ' + esc(String(mcq.answer || '').toUpperCase()) + '</p>' +
              '<p>' + esc(mcq.explanation) + '</p>' +
              '<p><a href="' + root + 'topics/' + esc(mcq.slug) + '.html">Review ' + esc(mcq.topicId || 'topic') + ' ' + esc(mcq.topic || '') + ' →</a></p>' +
            '</div></details>';
        }).join('') + '</div>'
      : '<p class="quiz-review"><strong>Perfect run — no incorrect answers to review.</strong></p>';

    body.innerHTML =
      '<div class="quiz-complete">' +
        '<p class="eyebrow">Quiz complete</p>' +
        '<h2>' + (percent >= 85 ? 'Outstanding!' : percent >= 60 ? 'Well done.' : 'Keep practising.') + '</h2>' +
        '<div class="quiz-complete__score">' + state.score + '<small> / ' + total + '</small></div>' +
        '<p>' + percent + '% correct. ' + esc(message) + '</p>' +
        '<p class="quiz-complete__scope">' + esc(state.scope) + '</p>' +
        '<div class="quiz-controls quiz-controls--center">' +
          '<button class="btn" type="button" data-restart>Try again</button>' +
          '<button class="btn btn--secondary" type="button" data-change-filters>Change selection</button>' +
        '</div>' +
        review +
      '</div>';

    if (progress) progress.textContent = total + ' / ' + total;

    var restart = body.querySelector('[data-restart]');
    if (restart) restart.addEventListener('click', begin);
    var change = body.querySelector('[data-change-filters]');
    if (change) change.addEventListener('click', function () {
      renderIntro();
      if (unitSel) unitSel.focus();
    });
  }

  function onFilterChange() {
    syncTopics();
    renderIntro();
  }

  if (unitSel) unitSel.addEventListener('change', onFilterChange);
  if (topicSel) topicSel.addEventListener('change', onFilterChange);
  if (lengthSel) lengthSel.addEventListener('change', onFilterChange);
  if (startBtn) startBtn.addEventListener('click', begin);

  document.addEventListener('keydown', function (event) {
    if (!state.active) return;
    if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    var key = event.key;
    if (key === 'Enter') {
      var nextButton = body.querySelector('[data-next]');
      if (nextButton) {
        event.preventDefault();
        nextButton.click();
      }
      return;
    }

    var letter = '';
    if (/^[a-dA-D]$/.test(key)) letter = key.toUpperCase();
    else if (/^[1-4]$/.test(key)) letter = String.fromCharCode(64 + Number(key));
    if (!letter) return;
    if (state.answered) return;
    var option = body.querySelector('[data-opt="' + letter + '"]');
    if (option) {
      event.preventDefault();
      option.click();
    }
  });

  renderIntro();
})();
