/* ChenBridge Interactive Enhancements */
(() => {
  const root = document.documentElement;
  root.classList.add('js-enabled');

  const escapeHtml = (value) =>
    String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const getCanonicalUrl = (relativeOrAbs) => {
    try {
      return new URL(relativeOrAbs || window.location.href, window.location.href).href;
    } catch (e) {
      return window.location.href;
    }
  };

  const LINKEDIN_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M8 10.5v6"/><path d="M8 7.5v.01"/><path d="M12 16.5v-6"/><path d="M12 12.5a2.5 2.5 0 0 1 4.5 1.5v2.5"/></svg>';

  const FALLBACK_SVG =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="10" width="32" height="28" rx="1"/><path d="M8 20h32"/><path d="M18 10v28"/><circle cx="30" cy="29" r="4"/></svg>';

  const initMenu = () => {
    const btn = document.querySelector('.menu');
    const nav = document.querySelector('.navlinks');
    const header = document.querySelector('.header');
    if (!btn || !nav) return;

    const closeMenu = () => {
      if (!nav.classList.contains('open')) return;
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = '\u2630';
      document.body.style.overflow = '';
    };

    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? '\u00d7' : '\u2630';
      document.body.style.overflow = open ? 'hidden' : '';
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('open') && header && !header.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        btn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && nav.classList.contains('open')) {
        closeMenu();
      }
    });
  };

  const initReveal = () => {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    targets.forEach((el) => observer.observe(el));
  };

  const buildCardMarkup = (item, pathPrefix = '') => {
    const href = item.url ? `${pathPrefix}${item.url}` : '#';
    const fullShareUrl = getCanonicalUrl(href);
    const hasImage = Boolean(item.image && String(item.image).trim());
    const mediaHtml = hasImage
      ? `<img src="${escapeHtml(pathPrefix + item.image)}" alt="${escapeHtml(item.imageAlt || item.title)}" loading="lazy" decoding="async"/>`
      : `<div class="journal-card-fallback" aria-hidden="true">${FALLBACK_SVG}</div>`;

    return `
      <article class="journal-card" data-category="${escapeHtml(item.category)}">
        <a class="journal-card-media" href="${escapeHtml(href)}">
          ${mediaHtml}
        </a>
        <div class="journal-card-body">
          <div class="journal-tag-row">
            <span class="journal-tag">${escapeHtml(item.category)}</span>
          </div>
          <p class="journal-card-meta">
            <span>${escapeHtml(item.date)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(item.readTime)}</span>
          </p>
          <h3 class="journal-card-title">
            <a href="${escapeHtml(href)}">${escapeHtml(item.title)}</a>
          </h3>
          <p class="journal-card-excerpt">${escapeHtml(item.excerpt)}</p>
          <div class="journal-card-footer">
            <a class="journal-read-link" href="${escapeHtml(href)}">Read Article <span aria-hidden="true">→</span></a>
            <button class="journal-share-icon-btn" type="button" data-share-linkedin data-share-url="${escapeHtml(fullShareUrl)}" aria-label="Share on LinkedIn" title="Share on LinkedIn">${LINKEDIN_SVG}</button>
          </div>
        </div>
      </article>
    `;
  };

  const buildFeaturedMarkup = (item, pathPrefix = '') => {
    const href = item.url ? `${pathPrefix}${item.url}` : '#';
    const fullShareUrl = getCanonicalUrl(href);
    const hasImage = Boolean(item.image && String(item.image).trim());
    const mediaHtml = hasImage
      ? `<img src="${escapeHtml(pathPrefix + item.image)}" alt="${escapeHtml(item.imageAlt || item.title)}" decoding="async"/>`
      : `<div class="journal-card-fallback" aria-hidden="true">${FALLBACK_SVG}</div>`;
    const issueHtml = item.issue
      ? `<span class="journal-issue">${escapeHtml(item.issue)}</span>`
      : '';

    return `
      <article class="journal-feature" data-category="${escapeHtml(item.category)}">
        <a class="journal-feature-media" href="${escapeHtml(href)}">
          ${mediaHtml}
        </a>
        <div class="journal-feature-body">
          <div class="journal-tag-row">
            <span class="journal-tag">${escapeHtml(item.category)}</span>
            ${issueHtml}
          </div>
          <p class="journal-feature-meta">
            <span>${escapeHtml(item.date)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(item.readTime)}</span>
          </p>
          <h2 class="journal-feature-title">
            <a href="${escapeHtml(href)}">${escapeHtml(item.title)}</a>
          </h2>
          <p class="journal-feature-excerpt">${escapeHtml(item.excerpt)}</p>
          <div class="journal-feature-actions">
            <a class="journal-read-link" href="${escapeHtml(href)}">Read Article <span aria-hidden="true">→</span></a>
            <button class="journal-share-icon-btn" type="button" data-share-linkedin data-share-url="${escapeHtml(fullShareUrl)}" aria-label="Share on LinkedIn" title="Share on LinkedIn">
              ${LINKEDIN_SVG}
              <span>Share</span>
            </button>
          </div>
        </div>
      </article>
    `;
  };

  const buildRowMarkup = (item, index, pathPrefix = '') => {
    const href = item.url ? `${pathPrefix}${item.url}` : '#';
    const fullShareUrl = getCanonicalUrl(href);
    const num = String(index + 1).padStart(2, '0');
    const featuredClass = item.featured ? ' is-featured' : '';
    const featuredBadge = item.featured
      ? '<span class="journal-row-badge">Featured</span>'
      : '';
    const hasImage = Boolean(item.image && String(item.image).trim());
    const thumbHtml = hasImage
      ? `<a class="journal-row-thumb" href="${escapeHtml(href)}"><img src="${escapeHtml(pathPrefix + item.image)}" alt="${escapeHtml(item.imageAlt || item.title)}" width="1200" height="630" loading="lazy" decoding="async"/></a>`
      : '';

    return `
      <article class="journal-row${featuredClass}" data-category="${escapeHtml(item.category)}">
        <div class="journal-row-meta">
          <div class="journal-row-index-line">
            <span class="journal-row-num">${num}</span>
            ${featuredBadge}
          </div>
          <span class="journal-row-cat">${escapeHtml(item.category)}</span>
          <span class="journal-row-date">${escapeHtml(item.date)} · ${escapeHtml(item.readTime)}</span>
        </div>
        <div class="journal-row-main">
          <h2 class="journal-row-title">
            <a href="${escapeHtml(href)}">${escapeHtml(item.title)}</a>
          </h2>
          <p class="journal-row-excerpt">${escapeHtml(item.excerpt)}</p>
        </div>
        <div class="journal-row-side">
          ${thumbHtml}
          <div class="journal-row-actions">
            <a class="journal-read-link" href="${escapeHtml(href)}">Read <span aria-hidden="true">→</span></a>
            <button class="journal-share-icon-btn" type="button" data-share-linkedin data-share-url="${escapeHtml(fullShareUrl)}" aria-label="Share on LinkedIn" title="Share on LinkedIn">${LINKEDIN_SVG}</button>
          </div>
        </div>
      </article>
    `;
  };

  const initJournalHub = () => {
    const listEl = document.getElementById('insights-list');
    if (!listEl) return;

    const items = Array.isArray(window.CB_INSIGHTS) ? window.CB_INSIGHTS : [];
    const filtersEl = document.getElementById('insights-filters');
    const countTopEl = document.getElementById('insights-count-top');
    const countEl = document.getElementById('insights-count');
    const controlsEl = document.getElementById('insights-controls');
    const loadBtn = document.getElementById('insights-load-more');

    if (!items.length) {
      if (countTopEl) countTopEl.textContent = '0 articles';
      if (countEl) countEl.textContent = 'No articles published yet.';
      if (loadBtn) loadBtn.hidden = true;
      return;
    }

    const initial = parseInt(listEl.getAttribute('data-initial') || '10', 10);
    const step = parseInt(listEl.getAttribute('data-step') || '10', 10);

    let activeCategory = 'All';
    let visibleLimit = initial;
    let hasMore = true;

    listEl.innerHTML = items.map((item, idx) => buildRowMarkup(item, idx, '')).join('');
    const rows = Array.from(listEl.querySelectorAll('.journal-row'));

    const categories = [];
    items.forEach((item) => {
      const cat = String(item.category || '').trim();
      if (cat && !categories.includes(cat)) categories.push(cat);
    });

    const render = (animateFromIndex = null) => {
      const matching = rows.filter(
        (row) =>
          activeCategory === 'All' ||
          (row.getAttribute('data-category') || '').trim() === activeCategory
      );

      rows.forEach((row) => {
        row.classList.add('is-hidden');
        row.classList.remove('is-entering');
      });

      const limit = activeCategory === 'All' ? visibleLimit : matching.length;
      const shownCount = Math.min(limit, matching.length);
      for (let i = 0; i < shownCount; i += 1) {
        const row = matching[i];
        row.classList.remove('is-hidden');
        if (animateFromIndex !== null && i >= animateFromIndex) {
          row.classList.add('is-entering');
        }
      }

      const label = matching.length === 1 ? 'article' : 'articles';
      if (countTopEl) {
        countTopEl.textContent = `${matching.length} ${label}`;
      }
      if (countEl) {
        countEl.textContent = `Showing ${shownCount} of ${matching.length} ${label}`;
      }

      hasMore = activeCategory === 'All' && shownCount < matching.length;
      if (loadBtn) {
        loadBtn.hidden = !hasMore;
      }
    };

    const loadNextBatch = () => {
      if (!hasMore) return;
      const prev = visibleLimit;
      visibleLimit += step;
      render(prev);
    };

    if (filtersEl && categories.length > 0) {
      const tabs = ['All', ...categories];
      filtersEl.innerHTML = '';
      tabs.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'journal-pill' + (cat === 'All' ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(cat === 'All'));
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          activeCategory = cat;
          visibleLimit = initial;
          filtersEl.querySelectorAll('.journal-pill').forEach((pill) => {
            const isActive = pill === btn;
            pill.classList.toggle('is-active', isActive);
            pill.setAttribute('aria-selected', String(isActive));
          });
          render(0);
        });
        filtersEl.appendChild(btn);
      });
    }

    if (controlsEl) {
      controlsEl.hidden = false;
    }

    render();

    if (loadBtn) {
      loadBtn.addEventListener('click', loadNextBatch);
    }

    if (controlsEl && 'IntersectionObserver' in window) {
      const sentinelObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && hasMore) {
              loadNextBatch();
            }
          });
        },
        { rootMargin: '200px 0px' }
      );
      sentinelObserver.observe(controlsEl);
    }
  };

  const initRelatedInsights = () => {
    const grid = document.getElementById('related-insights-grid');
    if (!grid) return;

    const items = Array.isArray(window.CB_INSIGHTS) ? window.CB_INSIGHTS : [];
    if (!items.length) return;

    const limit = parseInt(grid.getAttribute('data-related-limit') || '3', 10);
    const currentPath = window.location.pathname;
    const isInSubdir = currentPath.includes('/insights/');
    const pathPrefix = isInSubdir ? '../' : '';

    const filtered = items.filter((item) => {
      if (!item.url) return false;
      const normalized = item.url.replace(/^\/+/, '');
      return !currentPath.endsWith(normalized);
    });

    const pool = filtered.length >= limit ? filtered : items;
    const selected = pool.slice(0, limit);
    grid.innerHTML = selected.map((item) => buildCardMarkup(item, pathPrefix)).join('');
  };

  const copyTextToClipboard = (text) => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  };

  const fallbackCopy = (text) =>
    new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error('Copy command failed'));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });

  const initShareControls = () => {
    document.addEventListener('click', (e) => {
      const liBtn = e.target.closest('[data-share-linkedin]');
      if (liBtn) {
        const url = liBtn.getAttribute('data-share-url') || window.location.href;
        const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        window.open(shareUrl, '_blank', 'noopener,noreferrer');
        return;
      }

      const copyBtn = e.target.closest('[data-copy-link]');
      if (copyBtn) {
        const url = copyBtn.getAttribute('data-copy-url') || window.location.href;
        const labelSpan = copyBtn.querySelector('span');
        const originalText = labelSpan ? labelSpan.textContent : '';
        const originalTitle = copyBtn.getAttribute('title') || '';

        copyTextToClipboard(url).then(() => {
          copyBtn.classList.add('is-copied');
          if (labelSpan) labelSpan.textContent = 'Copied!';
          if (originalTitle) copyBtn.setAttribute('title', 'Copied!');

          window.setTimeout(() => {
            copyBtn.classList.remove('is-copied');
            if (labelSpan) labelSpan.textContent = originalText;
            if (originalTitle) copyBtn.setAttribute('title', originalTitle);
          }, 2000);
        });
      }
    });
  };

  const initWelcome = () => {
    const modal = document.getElementById('welcome-modal');
    if (!modal) return;
    const KEY = 'chenbridge-welcome-seen';
    try {
      if (window.localStorage.getItem(KEY)) return;
    } catch (e) { /* storage unavailable: still show once per load */ }

    const card = document.getElementById('welcome-card') || modal.querySelector('.welcome-card');
    const video = document.getElementById('welcome-video');
    const playBtn = document.getElementById('welcome-play');
    const scrim = document.getElementById('welcome-scrim');
    const closeBtn = modal.querySelector('.welcome-close');
    let previousFocus = null;
    let hideTimer = null;

    const clearHideTimer = () => {
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
    };

    const revealCloseTemporarily = () => {
      if (!card) return;
      card.classList.add('show-close');
      clearHideTimer();
      if (video && !video.paused && !video.ended) {
        hideTimer = window.setTimeout(() => {
          if (video && !video.paused && !video.ended) {
            card.classList.remove('show-close');
          }
        }, 2200);
      }
    };

    const close = () => {
      clearHideTimer();
      modal.classList.remove('is-open');
      if (card) card.classList.remove('is-playing', 'show-close');
      modal.hidden = true;
      document.body.style.overflow = '';
      if (video) video.pause();
      try { window.localStorage.setItem(KEY, '1'); } catch (e) {}
      document.removeEventListener('keydown', onKey);
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };

    const onKey = (e) => {
      if (e.key === 'Escape') close();
    };

    modal.querySelectorAll('[data-welcome-close]').forEach((el) => {
      el.addEventListener('click', close);
    });

    if (card) {
      ['mousemove', 'pointermove', 'touchstart'].forEach((evt) => {
        card.addEventListener(evt, revealCloseTemporarily, { passive: true });
      });
    }

    const enterTheater = () => {
      if (playBtn) playBtn.style.display = 'none';
      if (scrim) scrim.classList.add('is-hidden');
      if (card) card.classList.add('is-playing');
      revealCloseTemporarily();
    };

    if (video) {
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          enterTheater();
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              if (playBtn) playBtn.style.display = '';
              if (scrim) scrim.classList.remove('is-hidden');
              if (card) card.classList.remove('is-playing');
              clearHideTimer();
            });
          }
        });
      }
      video.addEventListener('play', enterTheater);
      video.addEventListener('pause', () => {
        clearHideTimer();
        if (card) card.classList.add('show-close');
      });
      video.addEventListener('ended', () => {
        clearHideTimer();
        if (card) {
          card.classList.remove('is-playing');
          card.classList.add('show-close');
        }
      });
    }

    window.setTimeout(() => {
      previousFocus = document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', onKey);
      window.requestAnimationFrame(() => {
        modal.classList.add('is-open');
      });
      if (closeBtn) closeBtn.focus();
    }, 800);
  };

  const initAll = () => {
    initMenu();
    initReveal();
    initJournalHub();
    initRelatedInsights();
    initShareControls();
    initWelcome();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();