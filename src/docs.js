/* The docs' behaviour in the browser: search, copy buttons and heading links, the "On this page"
   marker, the sidebar's place from page to page and its panel on small screens. The pages read fine without it.
   Its words come from the page, in the page's language: data-copied on a copy
   button and the search dialog's data attributes. */
(function () {
  var doc = document;
  var $ = function (sel, el) { return (el || doc).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); };
  var escapeHtml = function (s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  /* ---- Copy buttons ----
     A copy shows "Copied" on the button and says it in a status for screen readers;
     a copy the browser refuses says so the same way. */
  var copyStatus = doc.createElement('p');
  copyStatus.className = 'vh';
  copyStatus.setAttribute('role', 'status');
  doc.body.appendChild(copyStatus);
  function sayCopy(text) {
    // Emptied first, so the same words are said again on the next copy
    copyStatus.textContent = '';
    setTimeout(function () { copyStatus.textContent = text; }, 50);
  }
  function copyText(text, done, failed) {
    function fallback() {
      var ta = doc.createElement('textarea');
      var ok = false;
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      try { ok = doc.execCommand('copy'); } catch (e) { /* nothing more to try */ }
      doc.body.removeChild(ta);
      if (ok) done();
      else if (failed) failed();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }
  // Shows a word on a copy button for a moment; its aria-label follows, so its name holds what it shows
  function flash(btn, text) {
    var label = btn.getAttribute('data-label') || btn.textContent;
    var aria = btn.hasAttribute('data-aria') ? btn.getAttribute('data-aria') : btn.getAttribute('aria-label');
    btn.setAttribute('data-label', label);
    if (aria !== null) btn.setAttribute('data-aria', aria);
    btn.textContent = text;
    if (aria !== null) btn.setAttribute('aria-label', text);
    sayCopy(text);
    clearTimeout(btn._t);
    btn._t = setTimeout(function () {
      btn.textContent = label;
      if (aria !== null) btn.setAttribute('aria-label', aria);
    }, 1600);
  }
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.copy');
    if (!btn) return;
    copyText($('code', btn.parentNode).textContent, function () {
      flash(btn, btn.getAttribute('data-copied') || 'Copied');
    }, function () {
      flash(btn, btn.getAttribute('data-failed') || "Couldn't copy");
    });
  });

  /* ---- The copy icon next to a heading: a click copies the section's address and stays put.
     It is a link to the section underneath, so a new tab or a page without this script still
     gets there, and a copy the browser refuses goes there instead. ---- */
  doc.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('.prose a.anchor');
    if (!link || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    copyText(link.href, function () {
      link.classList.add('is-copied');
      sayCopy(link.getAttribute('data-copied') || 'Link copied');
      clearTimeout(link._t);
      link._t = setTimeout(function () { link.classList.remove('is-copied'); }, 1600);
    }, function () { location.href = link.href; });
  });

  /* ---- "Copy as Markdown": a plain link to the page's .md; a click copies it instead ---- */
  doc.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a.md-link');
    if (!link || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !window.fetch) return;
    e.preventDefault();
    var label = link.getAttribute('data-label') || link.textContent;
    link.setAttribute('data-label', label);
    fetch(link.href).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (text) {
      copyText(text, function () {
        link.textContent = link.getAttribute('data-copied') || label;
        sayCopy(link.textContent);
        clearTimeout(link._t);
        link._t = setTimeout(function () { link.textContent = label; }, 1600);
      }, function () { location.href = link.href; });
    }).catch(function () { location.href = link.href; });
  });

  /* ---- Code blocks and tables that scroll sideways ----
     The build makes each a named region a keyboard can reach (src/layout.ts). Only the
     ones that scroll at the current width stay one, so the others are no tab stops;
     a block that starts to scroll, after a resize or when its <details> opens, becomes
     one again. */
  var scrollers = $$('[data-scroll]');
  function markScrollers() { scrollers.forEach(markScroller); }
  var NAMES = ['aria-label', 'aria-labelledby'];
  function markScroller(el) {
    // One pixel is enough: the browser lets it scroll, so a keyboard must reach it
    var scrolls = el.scrollWidth > el.clientWidth;
    if (scrolls === el.hasAttribute('role')) return;
    if (scrolls) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'region');
      NAMES.forEach(function (n) { if (el.hasAttribute('data-' + n)) el.setAttribute(n, el.getAttribute('data-' + n)); });
    } else {
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
      NAMES.forEach(function (n) {
        if (!el.hasAttribute(n)) return;
        el.setAttribute('data-' + n, el.getAttribute(n));
        el.removeAttribute(n);
      });
    }
  }
  if (scrollers.length && window.ResizeObserver) {
    var watch = new ResizeObserver(function (entries) { entries.forEach(function (en) { markScroller(en.target); }); });
    scrollers.forEach(function (el) { markScroller(el); watch.observe(el); });
    // The web fonts change how wide a line is without changing the block's size
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(markScrollers);
    window.addEventListener('load', markScrollers);
  }

  /* ---- A screenshot opens in the theme it is shown in ---- */
  var dark = window.matchMedia('(prefers-color-scheme: dark)');
  doc.addEventListener('click', function (e) {
    var shot = e.target.closest && e.target.closest('a.shot');
    if (shot && dark.matches && shot.dataset.dark) shot.href = shot.dataset.dark;
  });

  /* ---- Menu on small screens ---- */
  /* The sidebar opens as a panel under the header, which does not stay at the top,
     so the panel starts where the header ends at that moment. The site menu (a
     <details> in the header) and the panel close each other. While the panel is open
     it is modal: the page behind it is inert and Tab goes round the panel and its
     button. */
  var menu = $('.menu-button');
  var siteMenu = $('.top-menu');
  var header = $('header.top');
  var panel = $('#sidebar');
  var BEHIND = ['.skip', 'header.top .logo', '.top-tools .search-button', '.top-nav', '.top-menu', '#content', '.layout > .toc', 'footer.foot'];
  function setMenu(open) {
    if (open && header) doc.documentElement.style.setProperty('--panel-top', Math.max(0, header.getBoundingClientRect().bottom) + 'px');
    doc.documentElement.classList.toggle('menu-open', open);
    if (menu) menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && siteMenu) siteMenu.open = false;
    if (!menu || !panel) return;
    BEHIND.forEach(function (sel) { $$(sel).forEach(function (el) { el.inert = open; }); });
    // The panel opens where the reader left the list, like the sidebar on a wide screen
    if (open && window.NeoDeskSidebar) window.NeoDeskSidebar();
  }
  if (menu) menu.addEventListener('click', function () { setMenu(menu.getAttribute('aria-expanded') !== 'true'); });
  if (siteMenu) siteMenu.addEventListener('toggle', function () { if (siteMenu.open) setMenu(false); });
  // The panel is the sidebar again on a wider screen, so it closes
  var narrow = window.matchMedia('(max-width: 860px)');
  if (narrow.addEventListener) narrow.addEventListener('change', function () { if (!narrow.matches) setMenu(false); });
  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !menu || !panel || menu.getAttribute('aria-expanded') !== 'true') return;
    var stops = [menu].concat($$('a', panel));
    var at = stops.indexOf(doc.activeElement);
    var to = e.shiftKey ? (at <= 0 ? stops.length - 1 : -1) : (at === stops.length - 1 || at === -1 ? 0 : -1);
    if (to < 0) return;
    e.preventDefault();
    stops[to].focus();
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (siteMenu && siteMenu.open) { siteMenu.open = false; $('summary', siteMenu).focus(); }
    if (menu && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); }
  });

  /* ---- The sidebar stays where it is from page to page ----
     Leaving a page stores how far the list is scrolled and one of its entries: the clicked
     one with where on the screen it was, else the first in view with where in the list.
     The script right after the list (SIDEBAR_SCRIPT in src/layout.ts) puts the next page's
     list there before it is shown. */
  var clicked = null;
  if (panel) {
    panel.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (a) clicked = { href: a.href, y: a.getBoundingClientRect().top };
    });
    window.addEventListener('pagehide', function () {
      var state = { top: panel.scrollTop };
      if (clicked) { state.href = clicked.href; state.y = clicked.y; state.clicked = true; }
      else {
        var from = panel.getBoundingClientRect();
        var first = from.height && [].filter.call(panel.querySelectorAll('a'), function (a) { return a.getBoundingClientRect().top >= from.top; })[0];
        if (first) { state.href = first.href; state.y = first.getBoundingClientRect().top - from.top; }
      }
      try { sessionStorage.setItem('sidebar', JSON.stringify(state)); } catch (e) { /* the next page starts at the current entry */ }
    });
  }

  /* ---- "On this page": mark the section being read ---- */
  var tocLinks = $$('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[decodeURIComponent(a.hash.slice(1))] = a; });
    var headings = Object.keys(byId).map(function (id) { return doc.getElementById(id); }).filter(Boolean);
    var mark = function () {
      var line = 100;
      var current = headings[0];
      headings.forEach(function (h) { if (h.getBoundingClientRect().top <= line) current = h; });
      // At the end of the page the last heading may never reach the line
      if (window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4) current = headings[headings.length - 1];
      tocLinks.forEach(function (a) { a.classList.toggle('active', current && a === byId[current.id]); });
    };
    var queued = false;
    window.addEventListener('scroll', function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; mark(); });
    }, { passive: true });
    requestAnimationFrame(mark);
  }

  /* ---- Search ----
     The index (src/search.ts) is loaded the first time search opens, gzipped where the
     browser can unpack it. src/search-rank.js, in front of this file, matches and ranks;
     the results are one list, the best first. Without scripts the search button is a
     link to the list of all pages.
     The field is a combobox and the results a listbox, as in the ARIA pattern: the
     arrow keys move the selection, Enter opens it, and focus stays in the field. The
     line under the results shows the hint or that nothing was found; a hidden status
     says the number of results once the reader stops typing. */
  var dialog = $('dialog.search');
  if (!dialog || !dialog.showModal) return;
  var input = $('#search-input');
  var list = $('#search-results');
  var status = $('.search-status');
  var spoken = $('.search-said');
  var hint = status.textContent;
  var speakTimer = null;
  var said = function (name, fallback) { return dialog.getAttribute('data-' + name) || fallback; };
  var base = said('base', '/');
  var index = null;
  var loading = null;
  var selected = -1;
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  if (isMac) $$('.search-button kbd').forEach(function (k) { k.textContent = '⌘K'; });

  function prepare(data) { index = window.NeoDeskSearch.create(data, base); }

  function fetchIndex() {
    var src = said('index', 'search.json');
    var plainJson = function () { return fetch(src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
    if (!window.DecompressionStream || !window.Response) return plainJson();
    return fetch(src + '.gz').then(function (r) {
      if (!r.ok || !r.body) throw new Error(r.status);
      return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
    }).catch(plainJson);
  }
  function load() {
    if (!loading) loading = fetchIndex().then(prepare).catch(function (err) { loading = null; throw err; });
    return loading;
  }

  // The text around the first word that matched, with every matched word marked
  function wordRe(marks) {
    var alt = marks.slice().sort(function (a, b) { return b.length - a.length; }).map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|');
    return new RegExp('(?<![\\p{L}\\p{N}_])(' + alt + ')(?![\\p{L}\\p{N}_])', 'giu');
  }
  function excerpt(text, marks) {
    var max = 150;
    var pos = -1;
    if (marks.length) { var first = wordRe(marks).exec(text); if (first) pos = first.index; }
    var start = pos === -1 ? 0 : Math.max(0, pos - 60);
    var end = Math.min(text.length, start + max);
    if (start > 0) { var s = text.indexOf(' ', start); if (s !== -1 && s < start + 15) start = s + 1; }
    if (end < text.length) { var l = text.lastIndexOf(' ', end); if (l > end - 15) end = l; }
    var part = (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
    if (!marks.length) return escapeHtml(part);
    // Marked in the plain text and escaped piece by piece, so a mark never splits an entity
    var out = '', last = 0, re = wordRe(marks), hit;
    while ((hit = re.exec(part))) {
      out += escapeHtml(part.slice(last, hit.index)) + '<mark>' + escapeHtml(hit[0]) + '</mark>';
      last = hit.index + hit[0].length;
    }
    return out + escapeHtml(part.slice(last));
  }

  function options() { return $$('[role="option"]', list); }
  function select(i) {
    var all = options();
    selected = all.length ? (i + all.length) % all.length : -1;
    all.forEach(function (li, n) { li.setAttribute('aria-selected', n === selected ? 'true' : 'false'); });
    if (selected >= 0) {
      all[selected].scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', all[selected].id);
    } else input.removeAttribute('aria-activedescendant');
  }

  // The status is said once the reader has stopped typing, not on every key
  function speak(text) {
    clearTimeout(speakTimer);
    speakTimer = setTimeout(function () { if (spoken.textContent !== text) spoken.textContent = text; }, 400);
  }

  function render() {
    var q = input.value;
    if (!q.trim()) {
      list.innerHTML = '';
      status.textContent = hint;
      status.hidden = false;
      input.setAttribute('aria-expanded', 'false');
      clearTimeout(speakTimer);
      select(-1);
      return;
    }
    var results = index.search(q);
    var n = results.length;
    list.innerHTML = results.map(function (r, i) {
      var it = r.it;
      var page = index.pages[it.page];
      var code = it.kind === 2 || it.kind === 3;
      var name = '<span class="result-name' + (code ? ' result-code' : '') + '">' + escapeHtml(it.label) + '</span>';
      var where = it.kind === 0 ? page.section : page.title;
      var text = excerpt(it.text, r.marks);
      return '<div role="option" id="result-' + i + '" aria-selected="false" data-href="' + escapeHtml(it.href) + '">' +
        '<span class="result-title">' + name + '<small>' + escapeHtml(where) + '</small></span>' +
        (text ? '<span class="result-text">' + text + '</span>' : '') + '</div>';
    }).join('');
    var nothing = said('nothing', 'Nothing found for "{query}". Try fewer or other words.').replace('{query}', q.trim());
    status.hidden = n > 0;
    status.textContent = n ? '' : nothing;
    input.setAttribute('aria-expanded', n ? 'true' : 'false');
    speak(n ? said('results', '{count} results').replace('{count}', n) : nothing);
    select(n ? 0 : -1);
  }

  // Opens a result: in this tab, or in a new one with Ctrl or Cmd or the middle button
  function go(option, newTab) {
    var href = option && option.getAttribute('data-href');
    if (!href) return;
    if (newTab) { window.open(href, '_blank', 'noopener'); return; }
    // A result on this page only moves to its heading, so close the dialog too
    dialog.close();
    location.href = href;
  }

  function open() {
    setMenu(false);
    if (siteMenu) siteMenu.open = false;
    if (!dialog.open) dialog.showModal();
    input.select();
    load().then(render, function () {
      status.hidden = false;
      status.textContent = said('failed', 'The search index could not be loaded.');
      speak(status.textContent);
    });
  }

  $$('.search-button').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open();
    });
    // Start loading the index when the reader is about to search
    ['pointerenter', 'focus'].forEach(function (ev) { b.addEventListener(ev, function () { load().catch(function () {}); }, { once: true }); });
  });
  $('.search-close').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  input.addEventListener('input', function () { if (index) render(); });
  input.addEventListener('keydown', function (e) {
    // Escape closes at once; a search field would first clear itself
    if (e.key === 'Escape') { e.preventDefault(); dialog.close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); select(selected + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(selected - 1); }
    else if (e.key === 'Home' && e.ctrlKey) { e.preventDefault(); select(0); }
    else if (e.key === 'End' && e.ctrlKey) { e.preventDefault(); select(-1); }
    else if (e.key === 'Enter') {
      var option = $('[aria-selected="true"]', list);
      if (option) { e.preventDefault(); go(option, e.ctrlKey || e.metaKey); }
    }
  });
  list.addEventListener('click', function (e) {
    var option = e.target.closest('[role="option"]');
    if (option) go(option, e.ctrlKey || e.metaKey || e.shiftKey);
  });
  list.addEventListener('auxclick', function (e) {
    var option = e.target.closest('[role="option"]');
    if (option && e.button === 1) go(option, true);
  });
  list.addEventListener('mousemove', function (e) {
    var option = e.target.closest('[role="option"]');
    var i = options().indexOf(option);
    if (option && i !== selected) select(i);
  });
  // Only Ctrl+K or Cmd+K: a shortcut of one character would fire on dictated text too
  doc.addEventListener('keydown', function (e) {
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && !e.altKey) { e.preventDefault(); open(); }
  });
})();
