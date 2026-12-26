/* The header's behaviour in the browser and what copy buttons do, on every page: the home
   page has it inline, the other pages at the front of docs.js.

   Star count: the GitHub button shows the stars of neo-stk/neodesk as the build read
   them. This asks /stars.json for the current count and puts it in. That address is the
   site's own: nginx answers it from the public Grafana dashboard "GitHub (public)" on
   grafana.neode.sk (panel 1) and caches it for 2 minutes, so visitors' browsers don't
   talk to GitHub. Without an answer the build's count stays. The words come from the
   button: data-star and data-stars name the count, data-format is the page's Formats
   locale. The rules for the number are starCount() in src/chrome.ts. */
(function () {
  /* The header's menu on narrow screens closes with Escape */
  var menu = document.querySelector('.top-menu');
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });

  var spots = Array.prototype.slice.call(document.querySelectorAll('.top-stars'));
  if (!spots.length || !window.fetch) return;

  /* The count in Grafana's answer: results.A.frames[0].data.values = [[time], [count]] */
  function starsOf(answer) {
    try {
      var value = answer.results.A.frames[0].data.values[1][0];
      return typeof value === 'number' && value >= 0 && Math.floor(value) === value ? value : null;
    } catch (e) {
      return null;
    }
  }

  function starCount(stars, locale) {
    if (stars < 1000) return String(stars);
    if (stars >= 10000) return Math.floor(stars / 1000) + 'k';
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(Math.floor(stars / 100) / 10) + 'k';
  }

  fetch('/stars.json', { credentials: 'omit' })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (answer) {
      var stars = answer && starsOf(answer);
      if (stars === null || stars === undefined) return;
      spots.forEach(function (spot) {
        var count = spot.querySelector('.top-stars-count');
        var words = spot.querySelector('.vh');
        if (!count || !words) return;
        count.textContent = starCount(stars, spot.getAttribute('data-format') || undefined);
        words.textContent = ' ' + spot.getAttribute(stars === 1 ? 'data-star' : 'data-stars');
        spot.hidden = false;
      });
    })
    .catch(function () { /* the build's count stays */ });
})();

/* Copying: text() puts a text on the clipboard, flash() shows a word on the button for a
   moment, and say() says it in a status for screen readers, the page's #copy-said or one
   made here. The scripts of the docs and of the home page call them. */
window.NeoDeskCopy = (function () {
  var status = document.getElementById('copy-said');
  if (!status) {
    status = document.createElement('p');
    status.className = 'vh';
    status.setAttribute('role', 'status');
    document.body.appendChild(status);
  }
  function say(text) {
    // Emptied first, so the same words are said again on the next copy
    status.textContent = '';
    setTimeout(function () { status.textContent = text; }, 50);
  }
  function text(value, done, failed) {
    function fallback() {
      var ta = document.createElement('textarea');
      var ok = false;
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (e) { /* nothing more to try */ }
      document.body.removeChild(ta);
      if (ok) done();
      else failed();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).then(done, fallback);
    else fallback();
  }
  // Shows a word on a copy button for a moment; its aria-label follows, so its name holds what it shows
  function flash(btn, word) {
    var label = btn.getAttribute('data-label') || btn.textContent;
    var aria = btn.hasAttribute('data-aria') ? btn.getAttribute('data-aria') : btn.getAttribute('aria-label');
    btn.setAttribute('data-label', label);
    if (aria !== null) btn.setAttribute('data-aria', aria);
    btn.textContent = word;
    if (aria !== null) btn.setAttribute('aria-label', word);
    say(word);
    clearTimeout(btn._t);
    btn._t = setTimeout(function () {
      btn.textContent = label;
      if (aria !== null) btn.setAttribute('aria-label', aria);
    }, 1600);
  }
  return { text: text, say: say, flash: flash };
})();
