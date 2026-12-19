/* ChenBridge Interactive Enhancements */
(() => {
  const root = document.documentElement;
  root.classList.add('js-enabled');

  const initMenu = () => {
    const btn = document.querySelector('.menu');
    const nav = document.querySelector('.navlinks');
    if (!btn || !nav) return;

    const closeMenu = () => {
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = '\u2630';
    };

    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? '\u00d7' : '\u2630';
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        btn.focus();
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


  const initWelcome = () => {
    const modal = document.getElementById('welcome-modal');
    if (!modal) return;
    const KEY = 'chenbridge-welcome-seen';
    try {
      if (window.localStorage.getItem(KEY)) return;
    } catch (e) { /* storage unavailable: still show once per load */ }
    const video = document.getElementById('welcome-video');
    const playBtn = document.getElementById('welcome-play');
    const close = () => {
      modal.hidden = true;
      if (video) video.pause();
      try { window.localStorage.setItem(KEY, '1'); } catch (e) {}
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') close();
    };
    modal.querySelectorAll('[data-welcome-close]').forEach((el) => {
      el.addEventListener('click', close);
    });
    if (playBtn && video) {
      playBtn.addEventListener('click', () => {
        playBtn.style.display = 'none';
        video.play();
      });
    }
    window.setTimeout(() => {
      modal.hidden = false;
      document.addEventListener('keydown', onKey);
    }, 800);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initMenu();
      initReveal();
      initWelcome();
    });
  } else {
    initMenu();
    initReveal();
    initWelcome();
  }
})();