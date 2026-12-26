/* The docs search's matching and ranking. The build puts this file in front of docs.js,
   and test/search.test.ts runs it in Node; it only defines globalThis.NeoDeskSearch.

   The index (src/search.ts) holds pages and entries (headings, commands, settings).
   A query is split into words, and words such as "how" or "my" are left out. Each word
   matches the docs' own words in whole: the same word, the same stem ("updating" and
   "updates"), a word it starts ("instal" while typing "installation"), a word with one
   or two letters wrong ("pasword"), a few synonyms ("upgrade" for "update"), and, from
   five letters, a word it is part of ("gruppen" in "Gerätegruppen"). Rarer words count
   more than common ones. A result has every word of the query, or all but one from
   three words on; when nothing has, the results with the most words come instead.
   Results are one list, the best first: a name with the words counts most, then the
   text under it, then the rest of its page. */
(function (root) {
  var WORD = /[\p{L}\p{N}_]+/gu;
  var words = function (text) { return text.toLowerCase().match(WORD) || []; };
  var uniq = function (list) { return Array.from(new Set(list)); };

  // Words a question has that say nothing about what it looks for, in English and German
  var STOP = new Set((
    'a an and are as at be by can could do does for from how i if in into is it me my of on or our should so the their there this to was we what when where which who why will with would you your ' +
    'am an auf aus bei bin das dass dem den der des die du ein eine einem einen einer es für ich im ist kann man mein meine meinen mit nach oder sich sind so um und von was wenn wie wir wo zu zum zur'
  ).split(' '));

  // Words the docs say in another way. Each group is one meaning.
  var SYNONYMS = [
    ['update', 'upgrade', 'aktualisieren', 'aktualisierung'],
    ['delete', 'remove', 'löschen', 'entfernen'],
    ['login', 'signin', 'logon', 'sign', 'anmelden', 'anmeldung'],
    ['sso', 'oidc', 'saml'],
    ['2fa', 'mfa', 'totp', 'authenticator'],
    ['password', 'passwort', 'kennwort'],
    ['certificate', 'tls', 'ssl', 'https', 'zertifikat'],
    ['email', 'mail', 'smtp'],
    ['kubernetes', 'k8s', 'helm'],
    ['log', 'logging', 'protokoll'],
    ['env', 'environment', 'umgebungsvariable'],
    ['config', 'configuration', 'konfiguration', 'einstellungen'],
    ['setup', 'install', 'installation', 'einrichten', 'installieren'],
    ['user', 'account', 'benutzer', 'konto'],
    ['computer', 'device', 'gerät', 'rechner'],
    ['backup', 'sicherung'],
    ['restore', 'wiederherstellen'],
    // The commands' names are English on the German pages too
    ['reset', 'zurücksetzen'],
    ['list', 'auflisten'],
    ['create', 'anlegen', 'erstellen'],
    ['restart', 'neustart', 'neustarten'],
    ['group', 'gruppe']
  ];
  var synonymsOf = Object.create(null);
  SYNONYMS.forEach(function (group) {
    group.forEach(function (w) { synonymsOf[w] = (synonymsOf[w] || []).concat(group.filter(function (x) { return x !== w; })); });
  });

  // A word's stem, near enough: "updating", "updates" and "update" are "updat";
  // "installieren", "installation" and "install" are "install"
  var SUFFIXES = ['ierungen', 'ierung', 'ations', 'ation', 'ungen', 'ieren', 'ings', 'ing', 'ung', 'ies', 'ers', 'en', 'er', 'es', 'ed', 'e', 's', 'n', 'y'];
  function stem(w) {
    if (w.length < 4 || /[\d_]/.test(w)) return w;
    for (var i = 0; i < SUFFIXES.length; i++) {
      var s = SUFFIXES[i];
      if (w.length - s.length >= 3 && w.slice(-s.length) === s) return w.slice(0, -s.length);
    }
    return w;
  }

  // The number of letters to change, add, remove or swap to turn a into b, up to max
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev2 = null, prev = [], cur;
    for (var j = 0; j <= b.length; j++) prev[j] = j;
    for (var i = 1; i <= a.length; i++) {
      cur = [i];
      var low = i;
      for (j = 1; j <= b.length; j++) {
        var cost = a[i - 1] === b[j - 1] ? 0 : 1;
        var v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
        cur[j] = v;
        if (v < low) low = v;
      }
      if (low > max) return max + 1;
      prev2 = prev;
      prev = cur;
    }
    return prev[b.length];
  }

  // The same id the build gives a heading, for entries whose id the index leaves out
  function slug(text) { return text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-'); }

  function create(data, base) {
    var pages = data.p.map(function (p) {
      return { title: p[0], section: data.s[p[1]] || '', path: p[2], reference: /^neodesk /.test(p[0]), api: /(^|\/)development\/api-reference\/./.test(p[2]), titleWords: uniq(words(p[0])), all: new Set(words(p[0] + ' ' + p[3] + ' ' + p[4])) };
    });
    var settingsOn = {};
    var items = data.p.map(function (p, n) {
      return { kind: 0, page: n, label: p[0], text: p[3], href: base + p[2] };
    });
    data.e.forEach(function (e) {
      var page = pages[e[0]];
      if (e[1] === 3) settingsOn[e[0]] = (settingsOn[e[0]] || 0) + 1;
      words(e[2] + ' ' + e[4]).forEach(function (w) { page.all.add(w); });
      items.push({ kind: e[1], page: e[0], label: e[2], text: e[4], href: base + page.path + '#' + (e[3] || slug(e[2])) });
    });
    items.forEach(function (it) {
      it.lower = it.label.toLowerCase();
      it.bare = it.lower.replace(/^neodesk /, '');
      it.textLower = it.text.toLowerCase();
      it.labelWords = uniq(words(it.label));
      it.textWords = uniq(words(it.text));
    });

    // Every word of the docs, with the number of pages it is on, and its stem
    var df = new Map();
    pages.forEach(function (p) { p.all.forEach(function (w) { df.set(w, (df.get(w) || 0) + 1); }); });
    var vocab = Array.from(df.keys());
    var stems = vocab.map(stem);
    var idf = function (w) { return Math.log(1 + pages.length / (df.get(w) || 1)); };

    // The docs' words a query word stands for, each with how well it matches (1 is the same word)
    function expand(t) {
      var found = new Map();
      var put = function (w, weight) { if (!(found.get(w) >= weight)) found.set(w, weight); };
      var st = stem(t);
      var close = df.has(t);
      if (close) put(t, 1);
      var syn = synonymsOf[t] || [];
      var synStems = syn.map(stem);
      syn.forEach(function (s) { if (df.has(s)) put(s, 0.75); });
      for (var i = 0; i < vocab.length; i++) {
        var w = vocab[i];
        if (w === t) continue;
        if (synStems.indexOf(stems[i]) !== -1) put(w, 0.7);
        if (stems[i] === st && st.length >= 3) { put(w, 0.95); close = true; }
        else if (w.length > t.length && w.lastIndexOf(t, 0) === 0) put(w, 0.55 + 0.35 * t.length / w.length);
        else if (t.length >= 5 && w.indexOf(t) > 0) put(w, 0.5);
      }
      // A word with a typo: only when nothing has the word or its stem
      if (!close && t.length >= 4 && !/\d/.test(t)) {
        var max = t.length >= 8 ? 2 : 1;
        for (i = 0; i < vocab.length; i++) {
          var d = distance(t, vocab[i], max);
          if (d && d <= max) put(vocab[i], d === 1 ? 0.6 : 0.45);
        }
      }
      // How much the word counts: by the word it most likely means
      var best = null;
      found.forEach(function (weight, w) { if (!best || weight > best.weight || (weight === best.weight && df.get(w) > df.get(best.w))) best = { w: w, weight: weight }; });
      return { term: t, words: found, weight: best ? idf(best.w) : 0 };
    }
    function bestIn(list, words) {
      var b = 0;
      for (var i = 0; i < list.length; i++) { var v = words.get(list[i]); if (v > b) b = v; }
      return b;
    }
    function inSet(set, words) {
      var b = 0;
      words.forEach(function (v, w) { if (v > b && set.has(w)) b = v; });
      return b;
    }

    var LIMIT = 20;
    var PER_PAGE = 4;
    // The phrase at the start of a name, ending where a word ends
    function startsWith(name, phrase) {
      return name.lastIndexOf(phrase, 0) === 0 && !/[\p{L}\p{N}_]/u.test(name.charAt(phrase.length));
    }
    function search(query) {
      var phrase = query.trim().toLowerCase().replace(/\s+/g, ' ');
      var all = uniq(words(phrase));
      var terms = all.filter(function (t) { return !STOP.has(t); });
      if (!terms.length) terms = all;
      if (!terms.length) return [];
      var ex = terms.map(expand);
      var n = ex.length;
      var need = n >= 3 ? n - 1 : n;
      var onPage = pages.map(function (p) {
        return ex.filter(function (e) { return inSet(p.all, e.words) > 0; }).length;
      });
      // An identifier such as RELAY_SERVERS or --include-deleted, named in full
      var exact = /^-|_/.test(phrase) && phrase.indexOf(' ') === -1;
      var commandQuery = exact || /^neodesk\b/.test(phrase);
      var apiQuery = /\/|\bapi\b/.test(phrase);
      var scored = [];
      items.forEach(function (it) {
        var page = pages[it.page];
        if (!onPage[it.page]) return;
        var sum = 0, matched = 0, inLabel = 0, own = 0, marks = [];
        ex.forEach(function (e) {
          var l = bestIn(it.labelWords, e.words);
          var x = bestIn(it.textWords, e.words);
          // For a page, the rest of the page; for an entry, its page's title
          var c = it.kind === 0 ? inSet(page.all, e.words) * 0.5 : bestIn(page.titleWords, e.words) * 0.6;
          var m = Math.max(l * 3, x * 1.3, c);
          if (!m) return;
          matched++;
          if (l) inLabel++;
          if (l || x) own++;
          sum += e.weight * m;
          it.textWords.forEach(function (w) { if (e.words.has(w)) marks.push(w); });
        });
        // An entry needs the words itself; a page may have them anywhere on it
        if (!own && it.kind !== 0) return;
        if (!matched) return;
        var s = sum * (matched / n) * (matched / n);
        // The name is what the reader typed: a command may leave out "neodesk", and a
        // heading counts less than a page, a command or a setting of that name
        var name = it.kind === 2 ? it.bare : it.lower;
        if (it.lower === phrase || name === phrase) s *= it.kind === 1 ? 1.15 : 1.8;
        else if (startsWith(name, phrase) || startsWith(it.lower, phrase)) s *= 1.15;
        if (inLabel === n) s *= 1.3;
        if (exact && (it.textLower.indexOf(phrase) !== -1 || it.lower === phrase)) s *= 2;
        if (it.kind === 0) s *= 1.25;
        // A setting on a page that lists many is on its reference page
        if (it.kind === 3) s *= 1 + (settingsOn[it.page] || 0) / 300;
        // The command reference comes after the guides, unless the reader types a command
        if (page.reference && !commandQuery) s *= 0.8;
        // The API reference's pages of routes come after both, unless the reader types a route or "api"
        if (page.api && !apiQuery) s *= 0.6;
        s *= 1 + 0.15 * Math.max(0, 1 - it.labelWords.length / 8);
        scored.push({ it: it, s: s, full: matched >= need && onPage[it.page] >= need, marks: uniq(marks) });
      });
      var full = scored.filter(function (r) { return r.full; });
      var results = full.length ? full : scored;
      results.sort(function (a, b) { return b.s - a.s; });
      // A few results of each page, so one page doesn't fill the list
      var perPage = {};
      return results.filter(function (r) {
        perPage[r.it.page] = (perPage[r.it.page] || 0) + 1;
        return perPage[r.it.page] <= PER_PAGE;
      }).slice(0, LIMIT);
    }

    return { pages: pages, items: items, search: search };
  }

  root.NeoDeskSearch = { create: create, words: words, stem: stem, distance: distance, slug: slug };
})(typeof globalThis !== 'undefined' ? globalThis : this);
