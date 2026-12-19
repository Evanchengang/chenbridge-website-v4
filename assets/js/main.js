/* ChenBridge Interactive Enhancements */
(() => {
  const root = document.documentElement;
  root.classList.add('js-enabled');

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

  const initInsights = () => {
    const list = document.querySelector('.insight-list[data-initial]');
    if (!list) return;

    const featured = document.querySelector('.insight-feature');
    const gridCards = Array.from(list.querySelectorAll('.insight-card'));
    const allCards = featured ? [featured, ...gridCards] : gridCards;
    const toolbar = document.querySelector('.insights-toolbar');
    const filtersEl = document.getElementById('insights-filters');
    const countTopEl = document.getElementById('insights-count-top');
    const controls = document.querySelector('.insights-controls');
    const countEl = document.getElementById('insights-count');
    const loadBtn = document.getElementById('insights-load-more');
    if (!gridCards.length || !controls || !countEl || !loadBtn) return;

    const initial = parseInt(list.getAttribute('data-initial') || '6', 10);
    const step = parseInt(list.getAttribute('data-step') || '6', 10);

    let activeCategory = 'All';
    let visibleGridLimit = initial;
    let hasMore = true;

    const categories = [];
    allCards.forEach((card) => {
      const cat = (card.getAttribute('data-category') || '').trim();
      if (cat && !categories.includes(cat)) categories.push(cat);
    });

    const getMatching = () => {
      const featMatch =
        featured &&
        (activeCategory === 'All' ||
          (featured.getAttribute('data-category') || '').trim() === activeCategory);
      const matchingGrid = gridCards.filter(
        (c) =>
          activeCategory === 'All' ||
          (c.getAttribute('data-category') || '').trim() === activeCategory
      );
      return { featMatch, matchingGrid };
    };

    const render = (animateFromIndex = null) => {
      const { featMatch, matchingGrid } = getMatching();

      if (featured) {
        featured.classList.toggle('is-hidden', !featMatch);
      }

      gridCards.forEach((c) => {
        c.classList.add('is-hidden');
        c.classList.remove('is-entering');
      });

      const shownGridCount = Math.min(visibleGridLimit, matchingGrid.length);
      for (let i = 0; i < shownGridCount; i += 1) {
        const card = matchingGrid[i];
        card.classList.remove('is-hidden');
        if (animateFromIndex !== null && i >= animateFromIndex) {
          card.classList.add('is-entering');
        }
      }

      const totalMatching = (featMatch ? 1 : 0) + matchingGrid.length;
      const totalShown = (featMatch ? 1 : 0) + shownGridCount;
      const countText = `Showing ${totalShown} of ${totalMatching} insights`;
      countEl.textContent = countText;
      if (countTopEl) countTopEl.textContent = countText;

      hasMore = shownGridCount < matchingGrid.length;
      loadBtn.hidden = !hasMore;
    };

    const loadNextBatch = () => {
      if (!hasMore) return;
      const prev = visibleGridLimit;
      visibleGridLimit += step;
      render(prev);
    };

    if (toolbar && filtersEl && categories.length > 1) {
      const tabs = ['All', ...categories];
      tabs.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'insight-filter-tab' + (cat === 'All' ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(cat === 'All'));
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          activeCategory = cat;
          visibleGridLimit = initial;
          filtersEl.querySelectorAll('.insight-filter-tab').forEach((t) => {
            const isActive = t === btn;
            t.classList.toggle('is-active', isActive);
            t.setAttribute('aria-selected', String(isActive));
          });
          render(0);
        });
        filtersEl.appendChild(btn);
      });
      toolbar.hidden = false;
    }

    controls.hidden = false;
    render();

    loadBtn.addEventListener('click', loadNextBatch);

    // Infinite scroll via IntersectionObserver alongside the More… button
    if ('IntersectionObserver' in window) {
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
      sentinelObserver.observe(controls);
    }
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
    initInsights();
    initWelcome();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();