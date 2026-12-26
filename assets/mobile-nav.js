(() => {
  const menus = Array.from(document.querySelectorAll('.site-header .mobile-menu'));

  function sync(menu) {
    const trigger = menu.querySelector(':scope > summary');
    if (!trigger) return;
    trigger.setAttribute('aria-expanded', String(menu.open));
    trigger.setAttribute('aria-label', menu.open ? 'Close navigation menu' : 'Open navigation menu');
  }

  function close(menu, restoreFocus = false) {
    if (!menu.open) return;
    menu.open = false;
    sync(menu);
    if (restoreFocus) menu.querySelector(':scope > summary')?.focus();
  }

  menus.forEach((menu) => {
    sync(menu);
    menu.addEventListener('toggle', () => sync(menu));

    menu.querySelectorAll('nav a').forEach((link) => {
      link.addEventListener('click', () => close(menu));
    });
  });

  // Close only when the tap starts outside the menu; taps inside remain untouched.
  document.addEventListener('pointerdown', (event) => {
    menus.forEach((menu) => {
      if (menu.open && !menu.contains(event.target)) close(menu);
    });
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    menus.forEach((menu) => {
      if (menu.open) close(menu, true);
    });
  });
})();
