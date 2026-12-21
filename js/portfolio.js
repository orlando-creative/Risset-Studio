/**
 * RISSET STUDIO — Renderizado del portafolio, filtros, fichas y visor lightbox.
 * Utiliza exclusivamente APIs seguras del DOM (createElement / textContent).
 */

import {
  PORTFOLIO_PROJECTS,
  getPortfolioCategories,
  getProjectById
} from './portfolio-data.js';

function createElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === 'string') el.textContent = text;
  return el;
}

function isSafeImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeExternalUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createArrowIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M5 12h14M13 5l7 7-7 7');
  svg.appendChild(path);
  return svg;
}

function buildCapturePlaceholder(title, note) {
  const box = createElement('div', 'capture-placeholder');
  const mark = createElement('div', 'capture-placeholder-mark', 'RS');
  const heading = createElement('strong', '', title);
  const desc = createElement('span', '', note);
  box.append(mark, heading, desc);
  return box;
}

function buildDesktopMockup(project) {
  const frame = createElement('div', 'device-desktop');
  const bar = createElement('div', 'device-bar');
  bar.setAttribute('aria-hidden', 'true');
  bar.append(
    createElement('span', 'device-dot'),
    createElement('span', 'device-dot'),
    createElement('span', 'device-dot'),
    createElement('span', 'device-url', `risset.studio/${project.mockupHost}`)
  );

  const screen = createElement('div', 'device-screen');
  if (isSafeImageUrl(project.mainImage)) {
    const img = createElement('img');
    img.src = project.mainImage;
    img.alt = project.mainImageAlt || `Captura principal de ${project.name}`;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      img.remove();
      screen.appendChild(
        buildCapturePlaceholder(
          project.name,
          'Captura principal pendiente de carga en assets/images/proyectos/.'
        )
      );
    });
    screen.appendChild(img);
  } else {
    screen.appendChild(
      buildCapturePlaceholder(
        project.name,
        'Espacio preparado para la captura real del sistema.'
      )
    );
  }

  frame.append(bar, screen);
  return frame;
}

function buildProjectCard(project) {
  const article = createElement('article', 'project-card');
  article.setAttribute('data-category', project.categoryKey);

  const preview = createElement('div', 'project-preview');
  preview.appendChild(buildDesktopMockup(project));

  const body = createElement('div', 'project-body');
  const top = createElement('div');

  const meta = createElement('div', 'meta-line');
  meta.append(
    createElement('span', '', project.category),
    createElement('span', 'sep', '·'),
    createElement('span', '', project.status)
  );
  meta.querySelector('.sep')?.setAttribute('aria-hidden', 'true');

  const title = createElement('h3', '', project.name);
  const desc = createElement('p', '', project.shortDescription);
  top.append(meta, title, desc);

  const foot = createElement('div', 'project-card-foot');
  const link = createElement('a', 'text-link');
  link.href = project.detailUrl;
  link.textContent = 'Conocer el proyecto ';
  link.appendChild(createArrowIcon());
  foot.appendChild(link);

  body.append(top, foot);
  article.append(preview, body);
  return article;
}

function renderFeaturedProjects() {
  const container = document.querySelector('[data-featured-projects]');
  if (!container) return;

  container.textContent = '';
  PORTFOLIO_PROJECTS.filter((project) => project.featured).forEach((project) => {
    container.appendChild(buildProjectCard(project));
  });
}

function renderPortfolioPage() {
  const grid = document.querySelector('[data-portfolio-grid]');
  const filtersContainer = document.querySelector('[data-portfolio-filters]');
  if (!grid) return;

  const categories = getPortfolioCategories();
  let activeFilter = 'all';

  const renderCards = () => {
    grid.textContent = '';
    const items =
      activeFilter === 'all'
        ? PORTFOLIO_PROJECTS
        : PORTFOLIO_PROJECTS.filter((item) => item.categoryKey === activeFilter);

    if (items.length === 0) {
      grid.appendChild(
        createElement(
          'p',
          'lead',
          'Aún no hay proyectos registrados en esta categoría.'
        )
      );
      return;
    }

    items.forEach((project) => grid.appendChild(buildProjectCard(project)));
  };

  if (filtersContainer) {
    filtersContainer.textContent = '';
    const allOptions = [{ key: 'all', label: 'Todos los proyectos' }, ...categories];

    allOptions.forEach((cat) => {
      const btn = createElement('button', 'filter-btn', cat.label);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', cat.key === activeFilter ? 'true' : 'false');
      if (cat.key === activeFilter) btn.classList.add('is-active');

      btn.addEventListener('click', () => {
        activeFilter = cat.key;
        filtersContainer.querySelectorAll('.filter-btn').forEach((node) => {
          node.classList.remove('is-active');
          node.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        renderCards();
      });

      filtersContainer.appendChild(btn);
    });
  }

  renderCards();
}

function createLightbox() {
  let overlay = document.querySelector('[data-lightbox]');
  if (overlay) return overlay;

  overlay = createElement('div', 'lightbox');
  overlay.setAttribute('data-lightbox', '');
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Vista ampliada de captura');

  const inner = createElement('div', 'lightbox-inner');
  const img = createElement('img', 'lightbox-image');
  img.alt = '';
  img.referrerPolicy = 'no-referrer';

  const bar = createElement('div', 'lightbox-bar');
  const caption = createElement('span', '', '');
  const closeBtn = createElement('button', 'lightbox-close', 'Cerrar');
  closeBtn.type = 'button';

  bar.append(caption, closeBtn);
  inner.append(img, bar);
  overlay.appendChild(inner);
  document.body.appendChild(overlay);

  const close = () => {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('is-open')) {
      close();
    }
  });

  overlay.openWith = (src, alt, text) => {
    img.src = src;
    img.alt = alt || text || 'Captura del proyecto';
    caption.textContent = text || alt || '';
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  return overlay;
}

function renderProjectDetail() {
  const root = document.querySelector('[data-project-detail]');
  if (!root) return;

  const projectId = root.getAttribute('data-project-id');
  const project = getProjectById(projectId);
  if (!project) return;

  const lightbox = createLightbox();

  const setText = (selector, value) => {
    const node = root.querySelector(selector);
    if (node) node.textContent = value;
  };

  setText('[data-field="name"]', project.name);
  setText('[data-field="category"]', project.category);
  setText('[data-field="status"]', project.status);
  setText('[data-field="fullDescription"]', project.fullDescription);
  setText('[data-field="pendingNote"]', project.dataPendingNote);

  const mockupsContainer = root.querySelector('[data-field="mockups"]');
  if (mockupsContainer) {
    mockupsContainer.textContent = '';
    const desktop = buildDesktopMockup(project);
    if (isSafeImageUrl(project.mainImage)) {
      desktop.style.cursor = 'zoom-in';
      desktop.addEventListener('click', () =>
        lightbox.openWith(project.mainImage, project.mainImageAlt, project.name)
      );
    }

    const mobile = createElement('div', 'device-mobile');
    const mobileScreen = createElement('div', 'device-mobile-screen');
    if (isSafeImageUrl(project.mobileImage)) {
      const mImg = createElement('img');
      mImg.src = project.mobileImage;
      mImg.alt = project.mobileImageAlt || `Vista móvil de ${project.name}`;
      mImg.loading = 'lazy';
      mImg.referrerPolicy = 'no-referrer';
      mImg.style.cursor = 'zoom-in';
      mImg.addEventListener('click', () =>
        lightbox.openWith(
          project.mobileImage,
          project.mobileImageAlt,
          `${project.name} — Vista móvil`
        )
      );
      mobileScreen.appendChild(mImg);
    } else {
      mobileScreen.appendChild(
        buildCapturePlaceholder('Móvil', 'Captura adaptable pendiente.')
      );
    }
    mobile.appendChild(mobileScreen);

    mockupsContainer.append(desktop, mobile);
  }

  const featuresList = root.querySelector('[data-field="features"]');
  if (featuresList) {
    featuresList.textContent = '';
    if (project.features.length > 0) {
      project.features.forEach((feat) => {
        featuresList.appendChild(createElement('li', '', feat));
      });
    } else {
      featuresList.appendChild(
        createElement(
          'li',
          '',
          'Pendiente de documentar. Añade las funcionalidades verificadas en js/portfolio-data.js.'
        )
      );
    }
  }

  const techList = root.querySelector('[data-field="technologies"]');
  if (techList) {
    techList.textContent = '';
    if (project.technologies.length > 0) {
      techList.appendChild(
        createElement('p', '', project.technologies.join(' · '))
      );
    } else {
      techList.appendChild(
        createElement(
          'p',
          '',
          'Pendiente de documentar en js/portfolio-data.js.'
        )
      );
    }
  }

  const demoContainer = root.querySelector('[data-field="demo"]');
  if (demoContainer) {
    demoContainer.textContent = '';
    if (isSafeExternalUrl(project.demoUrl)) {
      const demoLink = createElement('a', 'btn btn-primary', 'Ver demostración');
      demoLink.href = project.demoUrl;
      demoLink.target = '_blank';
      demoLink.rel = 'noopener noreferrer';
      demoContainer.appendChild(demoLink);
    } else {
      demoContainer.appendChild(
        createElement(
          'span',
          'meta-line',
          'Sin enlace de demostración pública asignado por el momento.'
        )
      );
    }
  }

  const galleryContainer = root.querySelector('[data-field="gallery"]');
  if (galleryContainer) {
    galleryContainer.textContent = '';
    if (project.gallery.length > 0) {
      project.gallery.forEach((item) => {
        if (!isSafeImageUrl(item.src)) return;
        const slot = createElement('figure', 'gallery-slot');
        slot.style.margin = '0';
        slot.style.padding = '0';
        const img = createElement('img');
        img.src = item.src;
        img.alt = item.alt || project.name;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.addEventListener('click', () =>
          lightbox.openWith(item.src, item.alt, item.caption || item.alt)
        );
        slot.appendChild(img);
        galleryContainer.appendChild(slot);
      });
    } else {
      for (let i = 1; i <= 3; i += 1) {
        const empty = createElement('div', 'gallery-slot gallery-slot-empty');
        empty.append(
          createElement('strong', '', `Captura 0${i}`),
          createElement('span', '', 'Espacio reservado para imagen real.')
        );
        galleryContainer.appendChild(empty);
      }
    }
  }
}

export function initPortfolio() {
  renderFeaturedProjects();
  renderPortfolioPage();
  renderProjectDetail();
}
