/**
 * RISSET STUDIO — Inicialización general del sitio multipágina.
 */

import { initTheme } from './theme.js';
import { initNavigation } from './navigation.js';
import { initPortfolio } from './portfolio.js';
import { initContactForm } from './contact.js';

function initRevealAnimations() {
  const nodes = document.querySelectorAll('.reveal');
  if (nodes.length === 0) return;

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    nodes.forEach((node) => node.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
  );

  nodes.forEach((node) => observer.observe(node));
}

function initHeroScrollMotion() {
  const hero = document.querySelector('[data-hero-scroll]');
  const visual = hero && hero.querySelector('[data-hero-visual]');
  if (!hero || !visual) return;

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  if (prefersReduced) return;

  let frameRequested = false;

  function updateMotion() {
    const heroRect = hero.getBoundingClientRect();
    const progress = Math.min(
      1,
      Math.max(0, -heroRect.top / Math.max(heroRect.height, 1))
    );

    visual.style.setProperty('--hero-image-y', `${-progress * 28}px`);
    visual.style.setProperty('--hero-glow-y', `${progress * 18}px`);
    visual.style.setProperty('--hero-float-top-y', `${progress * 14}px`);
    visual.style.setProperty('--hero-float-bottom-y', `${-progress * 18}px`);
    frameRequested = false;
  }

  function requestMotionUpdate() {
    if (frameRequested) return;
    frameRequested = true;
    window.requestAnimationFrame(updateMotion);
  }

  window.addEventListener('scroll', requestMotionUpdate, { passive: true });
  window.addEventListener('resize', requestMotionUpdate);
  updateMotion();
}

function initCopyrightYear() {
  const yearNodes = document.querySelectorAll('[data-current-year]');
  const year = String(new Date().getFullYear());
  yearNodes.forEach((node) => {
    node.textContent = year;
  });
}

function bootstrap() {
  initTheme();
  initNavigation();
  initPortfolio();
  initContactForm();
  initRevealAnimations();
  initHeroScrollMotion();
  initCopyrightYear();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
