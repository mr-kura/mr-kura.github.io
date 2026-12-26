(() => {
  const menus = Array.from(document.querySelectorAll('.site-header .mobile-menu'));
  const motionMs = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220;
  let lockedScrollY = 0;

  function sync(menu) {
    const trigger = menu.querySelector(':scope > summary');
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(menu.open));
      trigger.setAttribute('aria-label', menu.open ? 'Close navigation menu' : 'Open navigation menu');
    }
  }

  function lockPage() {
    if (document.body.classList.contains('mobile-nav-open')) return;
    lockedScrollY = window.scrollY;
    document.body.classList.add('mobile-nav-open');
    document.body.style.top = `-${lockedScrollY}px`;
  }

  function unlockPage() {
    if (!document.body.classList.contains('mobile-nav-open')) return;
    document.body.classList.remove('mobile-nav-open');
    document.body.style.top = '';
    window.scrollTo(0, lockedScrollY);
  }

  function finishClose(menu, restoreFocus = false) {
    menu.open = false;
    menu.classList.remove('is-closing');
    sync(menu);
    unlockPage();
    if (restoreFocus) menu.querySelector(':scope > summary')?.focus();
  }

  function close(menu, restoreFocus = false) {
    if (!menu.open || menu.classList.contains('is-closing')) return;
    menu.classList.add('is-closing');
    if (motionMs) window.setTimeout(() => finishClose(menu, restoreFocus), motionMs);
    else finishClose(menu, restoreFocus);
  }

  menus.forEach((menu) => {
    const trigger = menu.querySelector(':scope > summary');
    const drawer = menu.querySelector(':scope > nav');
    const backdrop = menu.querySelector('.mobile-menu-backdrop');
    const closeButton = menu.querySelector('.mobile-menu-close');
    let startX = 0;
    let startY = 0;
    let trackingSwipe = false;

    sync(menu);
    menu.addEventListener('toggle', () => {
      sync(menu);
      if (menu.open) {
        menu.classList.remove('is-closing');
        lockPage();
        requestAnimationFrame(() => drawer?.querySelector('a')?.focus({ preventScroll: true }));
      } else {
        unlockPage();
      }
    });

    backdrop?.addEventListener('click', () => close(menu));
    closeButton?.addEventListener('click', () => close(menu, true));
    menu.querySelectorAll('nav a').forEach((link) => {
      link.addEventListener('click', () => close(menu));
    });

    drawer?.addEventListener('touchstart', (event) => {
      const touch = event.changedTouches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      trackingSwipe = true;
    }, { passive: true });

    drawer?.addEventListener('touchend', (event) => {
      if (!trackingSwipe) return;
      trackingSwipe = false;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (dx < -65 && Math.abs(dx) > Math.abs(dy) * 1.25) close(menu);
    }, { passive: true });

    trigger?.addEventListener('click', () => {
      if (!menu.open) lockPage();
    });
  });

  document.addEventListener('keydown', (event) => {
    const menu = menus.find((item) => item.open && !item.classList.contains('is-closing'));
    if (!menu) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close(menu, true);
      return;
    }
    if (event.key === 'Tab') {
      const focusable = Array.from(menu.querySelectorAll('nav a, .mobile-menu-close'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // A deliberate right-swipe from the screen edge opens the drawer.
  let edgeStartX = null;
  let edgeStartY = null;
  document.addEventListener('touchstart', (event) => {
    if (menus.some((menu) => menu.open)) return;
    const touch = event.changedTouches[0];
    edgeStartX = touch.clientX <= 18 ? touch.clientX : null;
    edgeStartY = touch.clientY;
  }, { passive: true });
  document.addEventListener('touchend', (event) => {
    if (edgeStartX === null) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - edgeStartX;
    const dy = touch.clientY - edgeStartY;
    if (dx > 75 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      const menu = menus[0];
      if (menu && !menu.open) {
        menu.open = true;
        sync(menu);
      }
    }
    edgeStartX = null;
    edgeStartY = null;
  }, { passive: true });
})();