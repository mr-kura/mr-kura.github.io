(() => {
  const menus = Array.from(document.querySelectorAll('.site-header .mobile-menu'));

  function updateMenu(menu) {
    const trigger = menu.querySelector(':scope > summary');
    if (!trigger) return;
    trigger.setAttribute('aria-expanded', menu.open ? 'true' : 'false');
    trigger.setAttribute('aria-label', menu.open ? 'Close navigation menu' : 'Open navigation menu');
  }

  function closeMenu(menu) {
    if (menu.open) menu.open = false;
    updateMenu(menu);
  }

  function closeWhenOutside(event) {
    menus.forEach((menu) => {
      if (menu.open && !menu.contains(event.target)) closeMenu(menu);
    });
  }

  menus.forEach((menu) => {
    updateMenu(menu);
    menu.addEventListener('toggle', () => updateMenu(menu));
  });

  // Capture phase prevents other page handlers from swallowing the dismissal.
  // touchstart covers older iOS event paths; pointerdown covers modern devices.
  document.addEventListener('touchstart', closeWhenOutside, { capture: true, passive: true });
  document.addEventListener('pointerdown', closeWhenOutside, true);
  document.addEventListener('click', (event) => {
    const link = event.target.closest && event.target.closest('.site-header .mobile-menu nav a');
    if (link) {
      const menu = link.closest('.mobile-menu');
      if (menu) closeMenu(menu);
      return;
    }
    closeWhenOutside(event);
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    menus.forEach((menu) => {
      if (!menu.open) return;
      closeMenu(menu);
      menu.querySelector(':scope > summary')?.focus();
    });
  });
})();
