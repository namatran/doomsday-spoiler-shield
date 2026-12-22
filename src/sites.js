// Per-site rules.
//   containers: whole cards to remove when anything inside them matches.
//   pageText(): text that decides whether the whole page is about the film
//               (search query, video title, thread title). A hit blocks the page.
(function (root) {
  const q = (name) => new URLSearchParams(location.search).get(name) || "";
  const txt = (sel) => {
    const el = document.querySelector(sel);
    return el ? el.textContent : "";
  };

  const SITES = [
    {
      id: "x",
      hosts: ["x.com", "twitter.com"],
      containers: [
        '[data-testid="cellInnerDiv"]',
        '[data-testid="trend"]',
        '[data-testid="UserCell"]',
        '[data-testid="typeaheadResult"]',
        '[role="option"]',
        'aside [role="link"]',
      ],
      pageText: () =>
        (location.pathname.startsWith("/search") ? q("q") : "") +
        " " + (location.pathname.startsWith("/hashtag/") ? location.pathname : "") +
        " " + (/\/status\//.test(location.pathname) ? document.title : ""),
    },
    {
      id: "youtube",
      hosts: ["youtube.com"],
      containers: [
        "ytd-rich-item-renderer",
        "ytd-video-renderer",
        "ytd-compact-video-renderer",
        "ytd-grid-video-renderer",
        "ytd-playlist-renderer",
        "ytd-radio-renderer",
        "ytd-reel-item-renderer",
        "ytd-reel-shelf-renderer ytm-shorts-lockup-view-model",
        "ytm-shorts-lockup-view-model-v2",
        "yt-lockup-view-model",
        "ytd-comment-thread-renderer",
        "ytd-post-renderer",
        "ytd-backstage-post-thread-renderer",
        "ytd-channel-renderer",
        "ytd-notification-renderer",
        "ytm-video-with-context-renderer",
        "ytm-compact-video-renderer",
        '[role="option"]',
        ".ytSearchboxComponentSuggestionsContainer li",
        "ytd-chip-cloud-chip-renderer",
      ],
      pageText: () =>
        q("search_query") + " " +
        (location.pathname === "/watch" || location.pathname.startsWith("/shorts/")
          ? document.title + " " + txt("ytd-watch-metadata h1") + " " +
            (document.querySelector('meta[name="title"]') || {}).content
          : "") + " " +
        (location.pathname.startsWith("/@") || location.pathname.startsWith("/channel")
          ? document.title : ""),
      // Hide the player until the video's title has been checked.
      pendingPage: () => location.pathname === "/watch" || location.pathname.startsWith("/shorts/"),
      pendingSelector: "#movie_player, ytd-player, ytd-shorts, #player, ytm-player",
    },
    {
      id: "reddit",
      hosts: ["reddit.com"],
      containers: [
        "shreddit-post",
        "shreddit-comment",
        "shreddit-ad-post",
        "article",
        "faceplate-tracker[noun='trending_search']",
        "search-dynamic-id-cache-controller li",
        '[role="option"]',
        "reddit-recent-pages li",
        "li[role='presentation']",
        ".Post",
        ".thing",
      ],
      pageText: () =>
        location.pathname.replace(/_/g, " ").replace(/\//g, " ") + " " +
        q("q") + " " +
        (/\/comments\//.test(location.pathname) ? document.title : ""),
    },
    {
      id: "instagram",
      hosts: ["instagram.com"],
      containers: [
        "article",
        'a[href^="/p/"]',
        'a[href^="/reel/"]',
        'a[href*="/p/"]',
        'a[href*="/reel/"]',
        "ul li ul li",
        '[role="dialog"] ul li',
        '[role="option"]',
      ],
      pageText: () =>
        (location.pathname.startsWith("/explore/tags/") || location.pathname.startsWith("/explore/search")
          ? location.pathname + " " + q("q")
          : "") +
        " " + (/^\/(p|reel)\//.test(location.pathname) ? document.title : ""),
    },
    {
      id: "facebook",
      hosts: ["facebook.com"],
      containers: [
        '[role="article"]',
        "div[aria-posinset]",
        '[data-pagelet^="FeedUnit"]',
        '[role="option"]',
        '[role="listitem"]',
      ],
      pageText: () =>
        (location.pathname.startsWith("/search") || location.pathname.startsWith("/hashtag")
          ? q("q") + " " + location.pathname
          : "") +
        " " + (/\/(posts|videos|reel|watch)\b/.test(location.pathname) ? document.title : ""),
    },
    {
      id: "google",
      hosts: ["google.com"],
      containers: [
        "div.g",
        "#rso [data-hveid]",
        "#botstuff [data-hveid]",
        "g-section-with-header",
        "g-inner-card",
        "g-scrolling-carousel g-inner-card",
        "[jscontroller] .related-question-pair",
        "div[data-q]",
        "#rhs",
        '[role="option"]',
        "ul[role='listbox'] li",
        "article",
        "c-wiz article",
        "[data-attrid]",
      ],
      pageText: () => q("q") + " " + q("oq") +
        (location.hostname.startsWith("news.") ? " " + document.title : ""),
    },
  ];

  // Containers used on any other site, and as a fallback on the sites above.
  const GENERIC_CARD =
    'article, li, [role="article"], [role="listitem"], [role="option"], tr, figure, ' +
    "blockquote, dd, dt";
  const GENERIC_BLOCK = GENERIC_CARD + ", h1, h2, h3, h4, h5, h6, p, a, td, section, aside, div";

  function siteFor(host) {
    host = host.replace(/^www\./, "");
    return SITES.find((s) => s.hosts.some((h) => host === h || host.endsWith("." + h))) || null;
  }

  root.SSSites = { SITES, siteFor, GENERIC_CARD, GENERIC_BLOCK };
})(typeof globalThis !== "undefined" ? globalThis : this);
