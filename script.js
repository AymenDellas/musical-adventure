(() => {
  'use strict';

  const html = document.documentElement;
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const sections = document.querySelectorAll('.section[id]');

  // 1. Sticky header scrolled class
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 100) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = currentScroll;
  }, { passive: true });

  // 2. Smooth scroll to sections on nav click
  document.querySelectorAll('.site-nav a').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        const headerHeight = header.getBoundingClientRect().height;
        const targetPos = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  });

  // 3. Mobile menu toggle
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', !expanded);
      if (!expanded) {
        navMenu.setAttribute('aria-expanded', 'true');
        navMenu.style.display = 'flex';
      } else {
        navMenu.setAttribute('aria-expanded', 'false');
        navMenu.style.display = 'none';
      }
    });
  }

  // 4. Close mobile menu when a link is clicked
  document.querySelectorAll('.site-nav a').forEach(anchor => {
    anchor.addEventListener('click', () => {
      if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
        menuToggle.setAttribute('aria-expanded', 'false');
        navMenu.style.display = 'none';
      }
    });
  });

  // 5. Blue box width animation + lazy recalc on font load + resize
  const block = document.querySelector('.service-block');
  const track = document.querySelector('.service-track');
  const items = Array.from(document.querySelectorAll('.service-item'));
  if (!block || !track || items.length === 0) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentIndex = 0;
  const totalItems = items.length;
  let widthTimer = null;

  function getPaddingSum() {
    const styles = getComputedStyle(block);
    return parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
  }

  function applyWidth(i, animate) {
    if (!animate || reduce.matches) {
      block.style.transition = 'none';
      block.style.width = `${items[i].getBoundingClientRect().width + getPaddingSum()}px`;
      void block.offsetWidth;
      block.style.transition = '';
    } else {
      block.style.width = `${items[i].getBoundingClientRect().width + getPaddingSum()}px`;
    }
  }

  function goTo(i) {
    currentIndex = (i + totalItems) % totalItems;
    track.style.setProperty('--i', currentIndex);
    applyWidth(currentIndex, true);
  }

  function syncWidth() {
    applyWidth(currentIndex, false);
  }

  // Initialize: show first word, set width
  track.style.setProperty('--i', 0);
  applyWidth(0, false);

  // Start auto-rotation every 2 seconds
  let rotateTimer = setInterval(() => goTo(currentIndex + 1), 2000);

  // Re-measure on font load + resize
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncWidth);
  }
  window.addEventListener('resize', syncWidth);

  // Reduced-motion handling
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      clearInterval(rotateTimer);
    } else {
      rotateTimer = setInterval(() => goTo(currentIndex + 1), 2000);
    }
  });
})();
