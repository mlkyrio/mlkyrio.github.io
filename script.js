(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-button');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');

  function setTheme(theme, save = true) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = normalized;
    themeButton.setAttribute('aria-label', 'Switch to ' + (normalized === 'dark' ? 'light' : 'dark') + ' theme');
    themeColor.content = normalized === 'dark' ? '#0a0a0b' : '#f3f3f4';
    if (save) { try { localStorage.setItem('ml-theme', normalized) } catch (e) { } }
  }
  let stored;
  try { stored = localStorage.getItem('ml-theme') } catch (e) { }
  setTheme(stored || 'dark', false);
  themeButton.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus() } });
  document.addEventListener('pointerdown', e => { if (!nav.contains(e.target) && !menu.contains(e.target)) setMenu(false) });

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target) } });
    }, { threshold: 0.12, rootMargin: '0px 0px -14px 0px' });
    reveals.forEach(el => observer.observe(el));
  } else reveals.forEach(el => el.classList.add('visible'));

  const progress = document.querySelector('.reading-progress');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const links = Array.from(document.querySelectorAll('.nav-links a'));
  let tick = false;
  function updateScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0) + ')';
    let current = 'home';
    for (const section of sections) if (section.getBoundingClientRect().top <= Math.min(260, innerHeight * 0.34)) current = section.id;
    if (max > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 5) current = 'contact';
    links.forEach(link => {
      const active = link.getAttribute('href') === '#' + current;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
    tick = false;
  }
  function queueScroll() { if (!tick) { tick = true; requestAnimationFrame(updateScroll) } }
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', queueScroll);
  updateScroll();

  if (fine.matches && !reduce.matches) {
    document.querySelectorAll('.spotlight').forEach(card => {
      card.addEventListener('pointermove', event => {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty('--mx', (event.clientX - bounds.left) + 'px');
        card.style.setProperty('--my', (event.clientY - bounds.top) + 'px');
      });
    });
    const visual = document.querySelector('[data-tilt]');
    const frame = visual.querySelector('.visual-frame');
    visual.addEventListener('pointermove', event => {
      const r = visual.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - .5;
      const y = (event.clientY - r.top) / r.height - .5;
      frame.style.transform = 'rotateX(' + (-y * 7) + 'deg) rotateY(' + (x * 7) + 'deg)';
    });
    visual.addEventListener('pointerleave', () => frame.style.transform = '');
  }
  const hero = document.querySelector('.hero-art');
  const loaded = () => { if (hero.naturalWidth) hero.classList.add('is-loaded') };
  hero.addEventListener('load', loaded);
  if (hero.complete) loaded();
  hero.addEventListener('error', () => { hero.hidden = true });

  const toast = document.querySelector('.toast');
  let toastTimer;
  function notify(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2500);
  }
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const value = button.dataset.copy;
      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try { await navigator.clipboard.writeText(value); copied = true } catch (e) { }
      }
      if (!copied) {
        const field = document.createElement('textarea');
        field.value = value;
        field.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.append(field);
        field.select();
        try { copied = document.execCommand('copy') } catch (e) { }
        field.remove(); button.focus();
      }
      if (copied) {
        button.textContent = 'Copied';
        notify('Email address copied.');
        setTimeout(() => button.textContent = 'Copy', 1800);
      } else notify('Could not copy. Select the email address to copy manually.');
    });
  });
  document.querySelector('#year').textContent = new Date().getFullYear();
})();
