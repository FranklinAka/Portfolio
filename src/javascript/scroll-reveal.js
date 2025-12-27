document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tracked = new Set();
  let observer = null;

  if (!reduceMotion) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.22,
        rootMargin: '0px 0px -10% 0px',
      }
    );
  }

  const registerElement = (el, delay = 0) => {
    if (!el || tracked.has(el)) return;

    el.classList.add('reveal-on-scroll');
    if (delay > 0) {
      el.style.setProperty('--reveal-delay', `${delay}s`);
    }

    tracked.add(el);

    if (reduceMotion || !observer) {
      el.classList.add('is-visible');
      return;
    }

    observer.observe(el);
  };

  const registerGroup = (selector, step = 0) => {
    const nodes = document.querySelectorAll(selector);
    nodes.forEach((node, index) => {
      const delay = step ? Number((index * step).toFixed(2)) : 0;
      registerElement(node, delay);
    });
  };

  const watchChildren = (selector, step = 0) => {
    const container = document.querySelector(selector);
    if (!container) return;

    const syncChildren = () => {
      const kids = Array.from(container.children);
      kids.forEach((child, index) => {
        const delay = step ? Number((index * step).toFixed(2)) : 0;
        registerElement(child, delay);
      });
    };

    syncChildren();

    const mo = new MutationObserver(syncChildren);
    mo.observe(container, { childList: true });
  };

  registerGroup('section', 0.05);
  registerGroup('.section-title');
  registerGroup('.about-card', 0.08);
  registerGroup('.skills-stat', 0.05);
  registerGroup('.skills-chip', 0.04);
  registerGroup('.card-swap__card', 0.08);
  registerGroup('.logo-chip', 0.03);
  registerGroup('.social-links a', 0.04);

  watchChildren('#services-react-root', 0.08);
  watchChildren('#projects-react-root', 0.08);
});
