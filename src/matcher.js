// Pure matching logic, shared by the content script, the popup and the Node tests.
(function (root) {
  const SEP = "[\\s\\-_:.'’·/]*"; // zero or more separators, so "#AvengersDoomsday" matches "avengers doomsday"

  function normalize(s) {
    return String(s || "")
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[‘’`´]/g, "'")
      .replace(/[‐-―−]/g, "-")
      .replace(/[  -​  　]/g, " ");
  }

  function escapeRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function termToPattern(term) {
    const words = normalize(term).split(/[\s\-_:.'’·/]+/).filter(Boolean);
    if (!words.length) return null;
    return words.map(escapeRe).join(SEP);
  }

  function buildRegex(terms) {
    const pats = [...new Set(terms.map(termToPattern).filter(Boolean))]
      .sort((a, b) => b.length - a.length);
    if (!pats.length) return null;
    return new RegExp("(?<![a-z0-9])(?:" + pats.join("|") + ")(?![a-z0-9])", "g");
  }

  // opts: { strong, weak, spoiler } arrays of terms
  function createMatcher(opts) {
    const strongRe = buildRegex(opts.strong || []);
    const weakRe = buildRegex(opts.weak || []);
    const spoilerRe = buildRegex(opts.spoiler || []);
    const namesRe = buildRegex(opts.names || []);
    // Hashtags and subreddit names run words together ("#DoomsdaySpoilers",
    // "r/MarvelStudiosSpoilers"), so check those by plain substring.
    const compactStrong = [...new Set((opts.strong || [])
      .map((t) => normalize(t).replace(/[^a-z0-9]/g, ""))
      .filter((t) => t.length >= 5))];
    const TAG_RE = /(?:#|(?<![a-z0-9])r\/)([a-z0-9_]{3,})/g;

    function tagHit(text) {
      if (!compactStrong.length) return false;
      TAG_RE.lastIndex = 0;
      let m;
      while ((m = TAG_RE.exec(text))) {
        const tag = m[1].replace(/_/g, "");
        if (compactStrong.some((t) => tag.includes(t))) return true;
      }
      return false;
    }

    function test(raw) {
      if (!raw) return false;
      const text = normalize(raw);
      if (strongRe) {
        strongRe.lastIndex = 0;
        if (strongRe.test(text)) return true;
      }
      if (tagHit(text)) return true;
      // Weak hero words and first names only count in combination:
      //   two weak words ("Loki and Thor"), a weak word plus a spoiler word or a
      //   name ("Thor dies", "Reed and Doom"), or a name plus a spoiler word
      //   ("Reed dies"). Two names alone ("Sam and Ben") don't count.
      const collect = (re) => {
        const out = new Set();
        if (!re) return out;
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text))) out.add(m[0].replace(/[^a-z0-9]/g, ""));
        return out;
      };
      const weakHits = collect(weakRe);
      if (weakHits.size >= 2) return true;
      const nameHits = collect(namesRe);
      for (const w of weakHits) nameHits.delete(w);
      if (!weakHits.size && !nameHits.size) return false;
      if (weakHits.size && nameHits.size) return true;
      if (!spoilerRe) return false;
      spoilerRe.lastIndex = 0;
      return spoilerRe.test(text);
    }

    // Cheap pre-check for a single text node: could this node be part of a hit?
    function mayMatter(raw) {
      if (!raw) return false;
      const text = normalize(raw);
      if (tagHit(text)) return true;
      for (const re of [strongRe, weakRe, namesRe]) {
        if (!re) continue;
        re.lastIndex = 0;
        if (re.test(text)) return true;
      }
      return false;
    }

    return { test, mayMatter };
  }

  // Builds the term lists from the baked config plus the user's stored settings.
  function termsFrom(config, settings) {
    settings = settings || {};
    if (Array.isArray(settings.testStrong) && settings.testStrong.length) {
      return { strong: settings.testStrong, weak: [], names: [], spoiler: [] };
    }
    return {
      strong: config.strong.concat(settings.extraKeywords || []),
      weak: config.weak,
      names: config.names || [],
      spoiler: config.spoiler,
    };
  }

  function expiryDate(config) {
    const [y, mo, d, h, mi, s] = config.expiresAt;
    return new Date(y, mo, d, h || 0, mi || 0, s || 0);
  }

  function hostAllowed(host, list) {
    host = String(host || "").toLowerCase().replace(/^www\./, "");
    return (list || []).some((h) => {
      h = String(h).trim().toLowerCase().replace(/^www\./, "");
      return h && (host === h || host.endsWith("." + h));
    });
  }

  const api = { normalize, createMatcher, termsFrom, expiryDate, hostAllowed };
  root.SSMatcher = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
