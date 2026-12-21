/**
 * RISSET STUDIO — Navegación fija, enlace activo y menú móvil accesible.
 */

function normalizePath(pathname) {
  if (!pathname || pathname === '/') {
    return '/index.html';
  }
  if (pathname.endsWith('/')) {
    return `${pathname}index.html`;
  }
  if (!pathname.includes('.')) {
    return `${pathname}.html`;
  }
  return pathname;
}

function highlightActiveLink() {
  const current = normalizePath(window.location.pathname);
  const links = document.querySelectorAll('[data-nav-link]');

  links.forEach((link) => {
    const href = link.getAttribute('href') || '';
    const linkPath = normalizePath(new URL(href, window.location.origin).pathname);
    const isProjectChild =
      current.startsWith('/proyectos/') && linkPath === '/portafolio.html';

    if (linkPath === current || isProjectChild) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('is-active');
      link.removeAttribute('aria-current');
    }
  });
}

function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const updateScrollState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  updateScrollState();
  window.addEventListener('scroll', updateScrollState, { passive: true });
}

function initMobileMenu() {
  const toggleBtn = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-mobile-nav]');
  if (!toggleBtn || !drawer) return;

  const setOpen = (open) => {
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggleBtn.setAttribute(
      'aria-label',
      open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
    );
    document.body.style.overflow = open ? 'hidden' : '';
  };

  setOpen(false);

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

export function initNavigation() {
  highlightActiveLink();
  initStickyHeader();
  initMobileMenu();
}
