(() => {
  const menus = Array.from(document.querySelectorAll('.site-header .mobile-menu'));

  function sync(menu) {
    const trigger = menu.querySelector(':scope > summary');
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(menu.open));
      trigger.setAttribute('aria-label', menu.open ? 'Close navigation menu' : 'Open navigation menu');
    }
  }

  function close(menu, restoreFocus = false) {
    menu.open = false;
    sync(menu);
    if (restoreFocus) menu.querySelector(':scope > summary')?.focus();
  }

  menus.forEach((menu) => {
    sync(menu);
    menu.addEventListener('toggle', () => sync(menu));
    menu.querySelector('.mobile-menu-backdrop')?.addEventListener('click', () => close(menu));
    menu.querySelector('.mobile-menu-close')?.addEventListener('click', () => close(menu, true));
    menu.querySelectorAll('nav a').forEach((link) => {
      link.addEventListener('click', () => close(menu));
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    menus.forEach((menu) => {
      if (menu.open) close(menu, true);
    });
  });
})();