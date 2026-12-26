(() => {
  const menus = [...document.querySelectorAll('.mobile-menu')];

  function syncMenu(menu) {
    const summary = menu.querySelector(':scope > summary');
    if (!summary) return;
    summary.setAttribute('aria-expanded', String(menu.open));
    summary.setAttribute(
      'aria-label',
      menu.open ? 'Close navigation menu' : 'Open navigation menu'
    );
  }

  function closeMenu(menu) {
    if (!menu.open) return;
    menu.open = false;
    syncMenu(menu);
  }

  menus.forEach((menu) => {
    syncMenu(menu);
    menu.addEventListener('toggle', () => syncMenu(menu));
  });

  // Capture outside taps early so the menu closes even when the tapped
  // background contains text, images, or other non-interactive elements.
  document.addEventListener('pointerdown', (event) => {
    const path = typeof event.composedPath === 'function'
      ? event.composedPath()
      : [];

    menus.forEach((menu) => {
      const tappedInside = path.length
        ? path.includes(menu)
        : menu.contains(event.target);

      if (menu.open && !tappedInside) closeMenu(menu);
    });
  }, true);

  // Keep click handling as a fallback for browsers/devices with incomplete
  // Pointer Events support, and close after a navigation link is selected.
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('.mobile-menu nav a');
    if (link) {
      const menu = link.closest('.mobile-menu');
      if (menu) closeMenu(menu);
      return;
    }

    menus.forEach((menu) => {
      if (menu.open && !menu.contains(event.target)) closeMenu(menu);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;

    menus.forEach((menu) => {
      if (menu.open) {
        closeMenu(menu);
        menu.querySelector(':scope > summary')?.focus();
      }
    });
  });
})();
