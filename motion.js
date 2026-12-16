(() => {
  const loader = document.querySelector('.safar-loader');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const dismissLoader = () => {
    if (!loader || loader.dataset.dismissed === 'true') return;
    loader.dataset.dismissed = 'true';
    window.setTimeout(() => {
      loader.classList.add('is-leaving');
      window.setTimeout(() => loader.setAttribute('hidden', ''), reducedMotion ? 0 : 280);
    }, reducedMotion ? 0 : 260);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', dismissLoader, { once: true });
  } else {
    dismissLoader();
  }

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    let destination;
    try { destination = new URL(link.href, window.location.href); } catch { return; }
    if (destination.origin !== window.location.origin) return;
    const sameDocument = destination.pathname === window.location.pathname && destination.search === window.location.search;
    if (sameDocument && destination.hash) return;
    if (destination.href === window.location.href || reducedMotion || !loader) return;

    event.preventDefault();
    loader.removeAttribute('hidden');
    loader.classList.remove('is-leaving');
    loader.classList.add('is-transitioning');
    window.setTimeout(() => window.location.assign(destination.href), 300);
  });

  const fleetCount = document.querySelector('[data-fleet-count]');
  if (fleetCount) {
    const listedCars = document.querySelectorAll('#car-grid .car-card').length;
    const target = listedCars || Number(fleetCount.dataset.countTo) || 0;
    fleetCount.dataset.countTo = String(target);
    fleetCount.setAttribute('aria-label', `${target} sample vehicles`);
    const revealCount = () => {
      if (fleetCount.dataset.counted === 'true') return;
      fleetCount.dataset.counted = 'true';
      if (reducedMotion || !target) {
        fleetCount.textContent = String(target);
        return;
      }
      const started = performance.now();
      const duration = 850;
      const tick = (now) => {
        const progress = Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - progress, 4);
        fleetCount.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if ('IntersectionObserver' in window) {
      const countObserver = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          revealCount();
          countObserver.disconnect();
        }
      }, { threshold: 0.6 });
      countObserver.observe(fleetCount);
    } else revealCount();
  }

  const pointerEffects = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
  const spotlightSelector = '.cinematic-viewport, .car-image-wrap, .story-panel, .road-cta, .final-cta';
  const registerSpotlight = (target) => {
    if (target.dataset.spotlightReady === 'true') return;
    target.dataset.spotlightReady = 'true';
    target.classList.add('has-mouse-spotlight');
    const glow = document.createElement('span');
    glow.className = 'mouse-spotlight';
    glow.setAttribute('aria-hidden', 'true');
    target.appendChild(glow);
    let frame = 0;
    let localX = 0;
    let localY = 0;
    target.addEventListener('pointermove', (event) => {
      const bounds = target.getBoundingClientRect();
      localX = event.clientX - bounds.left;
      localY = event.clientY - bounds.top;
      glow.classList.add('is-visible');
      if (!frame) frame = requestAnimationFrame(() => {
        glow.style.setProperty('--spot-x', `${localX}px`);
        glow.style.setProperty('--spot-y', `${localY}px`);
        frame = 0;
      });
    }, { passive: true });
    target.addEventListener('pointerleave', () => glow.classList.remove('is-visible'), { passive: true });
  };
  if (pointerEffects) document.querySelectorAll(spotlightSelector).forEach(registerSpotlight);

  const canMagnetize = pointerEffects && window.gsap;
  const gsap = window.gsap;
  const registerMagnetic = (button) => {
    if (!canMagnetize || button.classList.contains('magnetic-target')) return;
    button.classList.add('magnetic-target');
    button.addEventListener('pointermove', (event) => {
      const bounds = button.getBoundingClientRect();
      const strength = 0.12;
      const x = Math.max(-8, Math.min(8, (event.clientX - bounds.left - bounds.width / 2) * strength));
      const y = Math.max(-6, Math.min(6, (event.clientY - bounds.top - bounds.height / 2) * strength));
      gsap.to(button, { x, y, scale: 1.035, duration: 0.42, ease: 'elastic.out(1, 0.55)', overwrite: 'auto' });
    });
    button.addEventListener('pointerleave', () => {
      gsap.to(button, { x: 0, y: 0, scale: 1, duration: 0.72, ease: 'elastic.out(1, 0.48)', overwrite: 'auto' });
    });
  };
  document.querySelectorAll('.button, .nav-book').forEach(registerMagnetic);
  if (pointerEffects && 'MutationObserver' in window) {
    const dynamicObserver = new MutationObserver((mutations) => mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
      if (!(node instanceof Element)) return;
      if (node.matches('.button, .nav-book')) registerMagnetic(node);
      node.querySelectorAll?.('.button, .nav-book').forEach(registerMagnetic);
      if (node.matches(spotlightSelector)) registerSpotlight(node);
      node.querySelectorAll?.(spotlightSelector).forEach(registerSpotlight);
    })));
    dynamicObserver.observe(document.body, { childList: true, subtree: true });
  }

  window.addEventListener('pageshow', () => {
    if (!loader) return;
    loader.classList.remove('is-transitioning', 'is-leaving');
    loader.setAttribute('hidden', '');
  });
})();
