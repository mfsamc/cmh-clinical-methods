/* ============================================================
   MAIN.JS — CMH Clinical Methods
   DO NOT EDIT unless you know JavaScript.
   All behaviour: dark mode, nav, accordion, search, filters.
   ============================================================ */

/* ── DARK MODE ─────────────────────────────────────────────── */
(function () {
  const html = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  let theme = prefersDark ? 'dark' : 'light';
  html.setAttribute('data-theme', theme);

  function updateToggle(btn) {
    if (!btn) return;
    btn.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
    btn.innerHTML = theme === 'dark'
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    var toggle = document.querySelector('[data-theme-toggle]');
    updateToggle(toggle);
    if (toggle) {
      toggle.addEventListener('click', function () {
        theme = theme === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', theme);
        updateToggle(toggle);
      });
    }
  });
})();

/* ── ON DOM READY ──────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {

  /* ── STICKY HEADER SHADOW ── */
  var header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }, { passive: true });
  }

  /* ── MOBILE NAV ── */
  var hamburger = document.querySelector('.hamburger');
  var mobileNav = document.querySelector('.mobile-nav');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileNav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ── ACTIVE NAV LINK ── */
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(function (link) {
    var href = link.getAttribute('href');
    if (href && href.split('/').pop() === currentPage) {
      link.classList.add('active');
    }
  });

  /* ── FILTER PILLS ── */
  document.querySelectorAll('.pill').forEach(function (pill) {
    pill.addEventListener('click', function () {
      var gridId = pill.dataset.group;
      var cat    = pill.dataset.cat;
      // update active pill within this group
      document.querySelectorAll('.pill[data-group="' + gridId + '"]').forEach(function (p) {
        p.classList.remove('active');
      });
      pill.classList.add('active');
      // filter cards
      var grid = document.getElementById(gridId);
      if (!grid) return;
      var query = '';
      var searchInput = document.querySelector('[oninput*="' + gridId + '"]');
      if (searchInput) query = searchInput.value.toLowerCase();
      applyFilter(grid, cat, query);
    });
  });

  /* ── FADE IN OBSERVER ── */
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('.fade-in').forEach(function (el) {
    observer.observe(el);
  });

});

/* ── ACCORDION — called by onclick="toggleTopic(this)" ──────── */
function toggleTopic(btn) {
  var card = btn.closest('.topic-card');
  if (!card) return;
  card.classList.toggle('open');
  btn.setAttribute('aria-expanded', card.classList.contains('open'));
}

/* ── SEARCH — called by oninput="filterTopics('inputId','gridId')" ── */
function filterTopics(inputId, gridId) {
  var query  = document.getElementById(inputId).value.toLowerCase().trim();
  var grid   = document.getElementById(gridId);
  if (!grid) return;
  var activePill = document.querySelector('.pill.active[data-group="' + gridId + '"]');
  var cat = activePill ? activePill.dataset.cat : 'all';
  applyFilter(grid, cat, query);
}

/* ── APPLY FILTER (shared by search and pills) ──────────────── */
function applyFilter(grid, cat, query) {
  var cards   = grid.querySelectorAll('.topic-card');
  var visible = 0;
  cards.forEach(function (card) {
    var matchCat   = cat === 'all' || card.dataset.cat === cat;
    var titleText  = (card.dataset.title || '') + ' ' + (card.querySelector('.topic-title') ? card.querySelector('.topic-title').textContent : '');
    var matchQuery = !query || titleText.toLowerCase().includes(query);
    var show = matchCat && matchQuery;
    card.style.display = show ? '' : 'none';
    if (show) visible++;
  });
  // show/hide no-results message
  var noResults = document.getElementById(grid.id.replace('Grid', 'NoResults'));
  if (noResults) noResults.style.display = visible === 0 ? 'block' : 'none';
}
