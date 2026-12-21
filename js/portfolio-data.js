/**
 * RISSET STUDIO — Fuente única de datos del portafolio.
 *
 * IMPORTANTE:
 * No se inventan descripciones, clientes, métricas, tecnologías ni resultados.
 * Completa cada campo marcado como provisional cuando dispongas de las
 * capturas reales y la ficha final de cada proyecto.
 */

export const PORTFOLIO_PROJECTS = [
  {
    id: 'sportsys',
    slug: 'sportsys',
    name: 'SPORTSYS',
    category: 'Sistemas deportivos',
    categoryKey: 'sistemas-deportivos',
    status: 'Ficha en preparación',
    featured: true,
    detailUrl: '/proyectos/sportsys.html',
    mainImage: '', // Ej.: '/assets/images/proyectos/sportsys-principal.webp'
    mainImageAlt: 'Vista principal del sistema SPORTSYS',
    mobileImage: '', // Ej.: '/assets/images/proyectos/sportsys-movil.webp'
    mobileImageAlt: 'Vista móvil del sistema SPORTSYS',
    mockupHost: 'sportsys',
    shortDescription:
      'Proyecto registrado en el portafolio de RISSET STUDIO. La descripción detallada y las capturas reales se incorporarán en esta ficha.',
    fullDescription:
      'Espacio reservado para la descripción oficial de SPORTSYS. Aquí se documentará el objetivo del sistema, el flujo resuelto y las pantallas principales una vez confirmada la información.',
    features: [], // Añadir funcionalidades verificadas como lista de cadenas
    technologies: [], // Añadir tecnologías reales utilizadas
    gallery: [], // Ej.: [{ src: '/assets/images/proyectos/sportsys-01.webp', alt: 'Pantalla 1', caption: 'Panel principal' }]
    demoUrl: '', // Enlace de demostración pública si corresponde
    dataPendingNote:
      'Esta ficha está preparada para recibir las capturas reales, funcionalidades, tecnologías y enlace de demostración de SPORTSYS desde js/portfolio-data.js.'
  },
  {
    id: 'sistema-reserva',
    slug: 'sistema-reserva',
    name: 'SISTEMA DE RESERVA',
    category: 'Sistemas de gestión de reservas',
    categoryKey: 'gestion-reservas',
    status: 'Ficha en preparación',
    featured: true,
    detailUrl: '/proyectos/sistema-reserva.html',
    mainImage: '', // Ej.: '/assets/images/proyectos/sistema-reserva-principal.webp'
    mainImageAlt: 'Vista principal del Sistema de Reserva',
    mobileImage: '', // Ej.: '/assets/images/proyectos/sistema-reserva-movil.webp'
    mobileImageAlt: 'Vista móvil del Sistema de Reserva',
    mockupHost: 'sistema-reserva',
    shortDescription:
      'Proyecto registrado en el portafolio de RISSET STUDIO. La descripción detallada y las capturas reales se incorporarán en esta ficha.',
    fullDescription:
      'Espacio reservado para la descripción oficial de SISTEMA DE RESERVA. Aquí se documentará el objetivo del sistema, el flujo de gestión y las capturas reales una vez confirmada la información.',
    features: [], // Añadir funcionalidades verificadas como lista de cadenas
    technologies: [], // Añadir tecnologías reales utilizadas
    gallery: [], // Ej.: [{ src: '/assets/images/proyectos/reserva-01.webp', alt: 'Pantalla 1', caption: 'Calendario de reservas' }]
    demoUrl: '', // Enlace de demostración pública si corresponde
    dataPendingNote:
      'Esta ficha está preparada para recibir las capturas reales, funcionalidades, tecnologías y enlace de demostración de SISTEMA DE RESERVA desde js/portfolio-data.js.'
  }
];

export function getProjectById(id) {
  return PORTFOLIO_PROJECTS.find((project) => project.id === id) || null;
}

export function getPortfolioCategories() {
  const map = new Map();
  PORTFOLIO_PROJECTS.forEach((project) => {
    if (!map.has(project.categoryKey)) {
      map.set(project.categoryKey, project.category);
    }
  });
  return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
}
