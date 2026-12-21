/**
 * RISSET STUDIO — Gestión del tema (oscuro predeterminado / claro).
 */

const STORAGE_KEY = 'risset-theme';

function getStoredTheme() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', normalized);

  try {
    window.localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // Almacenamiento local no disponible; mantenemos el tema en memoria.
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', normalized === 'light' ? '#F6F7F9' : '#07080A');
  }

  const toggleButtons = document.querySelectorAll('[data-theme-toggle]');
  toggleButtons.forEach((btn) => {
    const nextLabel =
      normalized === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
    btn.setAttribute('aria-label', nextLabel);
    btn.setAttribute('title', nextLabel);
    btn.setAttribute('aria-pressed', normalized === 'light' ? 'true' : 'false');
  });
}

export function initTheme() {
  const current =
    document.documentElement.getAttribute('data-theme') || getStoredTheme();
  applyTheme(current);

  const toggleButtons = document.querySelectorAll('[data-theme-toggle]');
  toggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const active = document.documentElement.getAttribute('data-theme');
      applyTheme(active === 'dark' ? 'light' : 'dark');
    });
  });
}
