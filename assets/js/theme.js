/* Theme controller: light, dark and system (auto) modes. */
(function () {
  'use strict';

  var root = document.documentElement;
  var KEY = 'de.theme.v1';
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var order = ['auto', 'light', 'dark'];
  var labels = { auto: 'Auto', light: 'Light', dark: 'Dark' };
  var button = null;

  function read() {
    try {
      var value = localStorage.getItem(KEY);
      return order.indexOf(value) >= 0 ? value : 'auto';
    } catch (error) {
      return 'auto';
    }
  }

  function write(value) {
    try { localStorage.setItem(KEY, value); } catch (error) { /* storage can be unavailable */ }
  }

  function effective(preference) {
    if (preference === 'dark') return 'dark';
    if (preference === 'light') return 'light';
    return media && media.matches ? 'dark' : 'light';
  }

  function apply(preference) {
    var mode = effective(preference);
    root.setAttribute('data-theme', mode);
    root.setAttribute('data-theme-pref', preference);
    root.style.colorScheme = mode;

    if (button) {
      button.setAttribute('data-mode', preference);
      button.setAttribute('aria-label', 'Theme: ' + labels[preference] + '. Activate to change.');
      button.setAttribute('title', 'Theme: ' + labels[preference] + ' — click to change');
    }

    window.dispatchEvent(new CustomEvent('de:themechange', {
      detail: { preference: preference, theme: mode }
    }));
  }

  function next() {
    var current = read();
    var preference = order[(order.indexOf(current) + 1) % order.length];
    write(preference);
    apply(preference);
    if (window.DE && typeof window.DE.toast === 'function') {
      window.DE.toast('Theme set to ' + labels[preference].toLowerCase() + '.');
    }
  }

  function init() {
    button = document.querySelector('[data-theme-toggle]');
    if (button) button.addEventListener('click', next);

    if (media) {
      var onChange = function () {
        if (read() === 'auto') apply('auto');
      };
      if (typeof media.addEventListener === 'function') media.addEventListener('change', onChange);
      else if (typeof media.addListener === 'function') media.addListener(onChange);
    }

    apply(read());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.DETheme = {
    get: read,
    set: function (preference) {
      if (order.indexOf(preference) < 0) return;
      write(preference);
      apply(preference);
    },
    current: function () {
      return { preference: read(), theme: effective(read()) };
    }
  };
})();
