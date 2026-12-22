// Doomsday Shield content script. Runs at document_start on every page.
(() => {
  if (window.__ssLoaded) return;
  window.__ssLoaded = true;

  const C = globalThis.SS_CONFIG;
  const M = globalThis.SSMatcher;
  const S = globalThis.SSSites;
  const hasChrome = typeof chrome !== "undefined" && chrome.storage;

  const host = location.hostname;
  const site = globalThis.__SS_TEST_SITE !== undefined // only set by test/fixtures.html
    ? S.SITES.find((s) => s.id === globalThis.__SS_TEST_SITE) || null
    : S.siteFor(host);
  const EXPIRY = M.expiryDate(C).getTime();

  // Decide synchronously, before anything paints, whether to do anything at all.
  if (Date.now() >= EXPIRY || M.hostAllowed(host, C.allowHosts)) return;

  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT", "SELECT", "OPTION", "TEMPLATE", "SVG", "TITLE", "HEAD"]);
  const ATTRS_SEL = "[alt],[title],[aria-label],[post-title],[subreddit-prefixed-name],[data-title]";
  const ATTR_NAMES = ["alt", "title", "aria-label", "post-title", "subreddit-prefixed-name", "data-title"];
  const MAX_CARD_TEXT = 2500;
  const MAX_GROW_TEXT = 400;

  let settings = {};
  let matcher = M.createMatcher(M.termsFrom(C, settings));
  let active = true;
  let pageBlocked = false;
  let lastHref = "";
  let pendingRoots = [];
  let fullScan = true;
  let timer = null;
  let lastRun = 0;
  let removedSinceFlush = 0;
  let overlay = null;

  // ---------- styles (inserted immediately so nothing flashes) ----------
  const style = document.createElement("style");
  style.id = "ss-style";
  function buildCss() {
    let css =
      '[data-ss="hit"]{display:none !important}' +
      "html[data-ss-block] body{visibility:hidden !important;overflow:hidden !important}" +
      "#ss-overlay{all:initial;position:fixed;inset:0;z-index:2147483647;display:flex;" +
      "align-items:center;justify-content:center;background:#0b0b10;color:#f2f2f2;" +
      "font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;text-align:center}" +
      "#ss-overlay .ss-box{max-width:440px;padding:32px}" +
      "#ss-overlay h1{all:unset;display:block;font-size:26px;font-weight:700;margin-bottom:12px}" +
      "#ss-overlay p{all:unset;display:block;color:#b8b8c4;margin-bottom:24px}" +
      "#ss-overlay button{all:unset;cursor:pointer;background:#c62828;color:#fff;padding:10px 20px;" +
      "border-radius:8px;font-weight:600}";
    if (active && site) {
      // Feed items stay invisible until they've been checked.
      css += site.containers.map((s) => s + ":not([data-ss])").join(",") +
        "{visibility:hidden !important}";
      if (site.pendingSelector) {
        css += site.pendingSelector.split(",").map((s) => "html:not([data-ss-page]) " + s.trim()).join(",") +
          "{visibility:hidden !important}";
      }
    }
    return css;
  }
  style.textContent = buildCss();
  (document.head || document.documentElement).appendChild(style);

  // ---------- helpers ----------
  const now = () => settings.debugNow || Date.now();

  function textLen(el) {
    return (el.textContent || "").length;
  }

  // Text plus alt/title/aria-label, leaving out anything already removed,
  // so a section isn't hidden just because one card inside it matched.
  function gatherText(el) {
    const hasHits = el.querySelector && el.querySelector('[data-ss="hit"]');
    let out;
    if (!hasHits) {
      out = el.textContent || "";
    } else {
      out = "";
      const w = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => n.nodeType === 1 && n.getAttribute("data-ss") === "hit"
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
      });
      let n;
      while ((n = w.nextNode())) if (n.nodeType === 3) out += n.data;
    }
    for (const a of ATTR_NAMES) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) out += " " + v;
    }
    const withAttrs = el.querySelectorAll ? el.querySelectorAll(ATTRS_SEL) : [];
    const n = Math.min(withAttrs.length, 300);
    for (let i = 0; i < n; i++) {
      if (hasHits && withAttrs[i].closest('[data-ss="hit"]')) continue;
      for (const a of ATTR_NAMES) {
        const v = withAttrs[i].getAttribute(a);
        if (v) out += " " + v;
      }
    }
    return out;
  }

  function isUnsafeTarget(el) {
    return !el || el === document.body || el === document.documentElement ||
      el.tagName === "MAIN" || el.id === "ss-overlay" ||
      (el.matches && el.matches("[contenteditable=''],[contenteditable='true']"));
  }

  function hide(el) {
    if (isUnsafeTarget(el) || el.getAttribute("data-ss") === "hit") return;
    el.setAttribute("data-ss", "hit");
    removedSinceFlush++;
  }

  function hasTwin(el) {
    const p = el.parentElement;
    if (!p) return false;
    for (const sib of p.children) {
      if (sib !== el && sib.tagName === el.tagName && sib.className === el.className &&
          (sib.textContent || "").trim().length > 0) return true;
    }
    return false;
  }

  // Smallest sensible card around a matching node on a page with no site rules.
  function genericContainer(el) {
    const card = el.closest(S.GENERIC_CARD);
    if (card && !isUnsafeTarget(card) && textLen(card) <= MAX_CARD_TEXT) return card;
    // Grow outward to a card-sized block, but stop once we're one item in a
    // list of look-alike siblings, so neighbouring items stay visible.
    let best = el;
    let cur = el.parentElement;
    while (cur && !isUnsafeTarget(cur) && textLen(cur) <= MAX_GROW_TEXT && !hasTwin(best)) {
      best = cur;
      cur = cur.parentElement;
    }
    return best;
  }

  function inEditable(el) {
    return el.closest && el.closest("input,textarea,[contenteditable=''],[contenteditable='true'],#ss-overlay");
  }

  // ---------- page-level block ----------
  function pageText() {
    if (site && site.pageText) {
      try { return site.pageText(); } catch (e) { return ""; }
    }
    const h1 = document.querySelector("h1");
    return document.title + " " + (h1 ? h1.textContent : "") + " " + location.pathname;
  }

  function showOverlay() {
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "ss-overlay";
      const box = document.createElement("div");
      box.className = "ss-box";
      const h = document.createElement("h1");
      h.textContent = "🛡️ Spoiler shield is on";
      const p = document.createElement("p");
      p.textContent = "This page looks like it’s about Avengers: Doomsday or Marvel, so it’s hidden. " +
        "The shield turns itself off on December 22. Enjoy the movie!";
      const b = document.createElement("button");
      b.textContent = "Go back";
      b.addEventListener("click", () => {
        if (history.length > 1) history.back();
        else location.href = "about:blank";
      });
      box.append(h, p, b);
      overlay.appendChild(box);
    }
    if (!overlay.isConnected) document.documentElement.appendChild(overlay);
  }

  function setPageBlocked(on) {
    pageBlocked = on;
    if (on) {
      document.documentElement.setAttribute("data-ss-block", "");
      showOverlay();
      document.querySelectorAll("video,audio").forEach((m) => {
        try { m.pause(); m.muted = true; } catch (e) {}
      });
    } else {
      document.documentElement.removeAttribute("data-ss-block");
      if (overlay) overlay.remove();
    }
  }

  function checkPage() {
    if (location.href !== lastHref) {
      lastHref = location.href;
      document.documentElement.removeAttribute("data-ss-page");
      fullScan = true;
    }
    const hit = matcher.test(pageText());
    if (hit !== pageBlocked) setPageBlocked(hit);
    else if (hit) setPageBlocked(true); // keep media paused, overlay attached
    // Only reveal a pending player once its title is actually on the page.
    if (!hit && site && site.pendingPage && site.pendingPage()) {
      const ready = site.id !== "youtube" ||
        (document.querySelector("ytd-watch-metadata h1") || {}).textContent ||
        location.pathname.startsWith("/shorts/") || document.querySelector("ytm-app");
      if (ready) document.documentElement.setAttribute("data-ss-page", "ok");
    } else if (!hit) {
      document.documentElement.setAttribute("data-ss-page", "ok");
    }
  }

  // ---------- item-level scanning ----------
  function scanContainers() {
    if (!site) return;
    const sel = site.containers.join(",");
    const els = document.querySelectorAll(sel);
    // Innermost first (document order puts ancestors before descendants), so a
    // matching card is removed on its own and its section is judged without it.
    for (let i = els.length - 1; i >= 0; i--) {
      const el = els[i];
      try {
        const state = el.getAttribute("data-ss");
        if (state === "hit") continue;
        const len = String(textLen(el));
        if (state === "ok" && el.getAttribute("data-ss-len") === len) continue;
        el.setAttribute("data-ss-len", len);
        if (matcher.test(gatherText(el))) hide(el);
        else el.setAttribute("data-ss", "ok");
      } catch (e) {
        el.setAttribute("data-ss", "ok");
      }
    }
  }

  function scanTextUnder(root) {
    if (!root) return;
    if (root.nodeType === 3) root = root.parentElement;
    if (!root || root.nodeType !== 1 || SKIP_TAGS.has(root.tagName)) return;
    if (root.closest && root.closest('[data-ss="hit"]')) return;

    const checked = new Set();
    const consider = (el) => {
      if (!el || checked.has(el) || inEditable(el)) return;
      checked.add(el);
      const box = genericContainer(el);
      if (box.getAttribute && box.getAttribute("data-ss") === "hit") return;
      if (matcher.test(gatherText(box))) hide(box);
    };

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || SKIP_TAGS.has(p.tagName)) return NodeFilter.FILTER_REJECT;
        return n.data.length > 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    let n;
    let count = 0;
    while ((n = walker.nextNode()) && count++ < 20000) {
      if (matcher.mayMatter(n.data)) consider(n.parentElement);
    }
    const attrEls = root.querySelectorAll ? root.querySelectorAll(ATTRS_SEL) : [];
    for (const el of attrEls) {
      for (const a of ATTR_NAMES) {
        const v = el.getAttribute(a);
        if (v && matcher.mayMatter(v)) { consider(el); break; }
      }
    }
  }

  function run() {
    timer = null;
    lastRun = Date.now();
    if (!active) return;
    if (now() >= EXPIRY) { deactivate(); return; }
    try { checkPage(); } catch (e) {}
    try { scanContainers(); } catch (e) {}
    try {
      if (fullScan) {
        fullScan = false;
        pendingRoots = [];
        scanTextUnder(document.body || document.documentElement);
      } else {
        const roots = pendingRoots;
        pendingRoots = [];
        for (const r of roots) if (r.isConnected) scanTextUnder(r);
      }
    } catch (e) {}
    flushStats();
  }

  function schedule() {
    if (timer || !active) return;
    const wait = Math.max(0, 60 - (Date.now() - lastRun));
    timer = setTimeout(run, wait);
  }

  const observer = new MutationObserver((muts) => {
    if (!active) return;
    for (const m of muts) {
      if (m.type === "childList") {
        for (const node of m.addedNodes) {
          if (node.id === "ss-overlay" || node.id === "ss-style") continue;
          if (pendingRoots.length < 400) pendingRoots.push(node);
          else fullScan = true;
        }
      } else if (m.type === "characterData") {
        if (pendingRoots.length < 400) pendingRoots.push(m.target);
        else fullScan = true;
      }
    }
    schedule();
  });

  // ---------- on / off ----------
  function unhideAll() {
    document.querySelectorAll("[data-ss]").forEach((el) => {
      el.removeAttribute("data-ss");
      el.removeAttribute("data-ss-len");
    });
    setPageBlocked(false);
    document.documentElement.removeAttribute("data-ss-page");
  }

  function deactivate() {
    active = false;
    observer.disconnect();
    unhideAll();
    style.textContent = buildCss();
  }

  function activate() {
    active = true;
    style.textContent = buildCss();
    fullScan = true;
    lastHref = "";
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    clearTimeout(timer);
    run(); // re-hide immediately so nothing flashes after a settings change
  }

  let resumeTimer = null;
  function applySettings(next) {
    settings = next || {};
    matcher = M.createMatcher(M.termsFrom(C, settings));
    const paused = settings.pausedUntil && settings.pausedUntil > now();
    const allowed = M.hostAllowed(host, settings.allowHosts);
    const shouldBeActive = now() < EXPIRY && !paused && !allowed;
    clearTimeout(resumeTimer);
    if (paused) resumeTimer = setTimeout(() => loadSettings(), settings.pausedUntil - now() + 50);
    // Re-evaluate everything with the new lists.
    unhideAll();
    if (shouldBeActive) activate();
    else deactivate();
  }

  function loadSettings() {
    if (!hasChrome) { applySettings(globalThis.__SS_TEST_SETTINGS || {}); return; }
    chrome.storage.sync.get(["extraKeywords", "allowHosts"], (sync) => {
      chrome.storage.local.get(["pausedUntil", "testStrong", "debugNow"], (local) => {
        applySettings(Object.assign({}, sync || {}, local || {}));
      });
    });
  }

  // ---------- stats ----------
  let flushTimer = null;
  function flushStats() {
    if (!hasChrome || !removedSinceFlush || flushTimer) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      const add = removedSinceFlush;
      removedSinceFlush = 0;
      const today = new Date().toDateString();
      try {
        chrome.storage.local.get(["stats"], ({ stats }) => {
          stats = stats && stats.day === today ? stats : { day: today, count: 0 };
          stats.count += add;
          chrome.storage.local.set({ stats });
        });
      } catch (e) {}
    }, 2000);
  }

  // ---------- start ----------
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  schedule();
  if (hasChrome) {
    chrome.storage.onChanged.addListener((changes) => {
      const keys = Object.keys(changes);
      if (keys.length === 1 && keys[0] === "stats") return;
      loadSettings();
    });
  }
  loadSettings();
  // Catch SPA navigations that change only the URL or title.
  setInterval(() => { if (active && location.href !== lastHref) schedule(); }, 400);
  window.__ssDebug = { get active() { return active; }, get pageBlocked() { return pageBlocked; }, run };
})();
