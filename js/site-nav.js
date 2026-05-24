(function () {
  'use strict';

  const nav = document.getElementById('siteNavbar');
  if (!nav) return;

  const toggle = nav.querySelector('.nav-toggle');
  const links = nav.querySelector('.nav-links');
  const page = document.body.dataset.page || '';

  nav.querySelectorAll('.nav-links a[data-nav]').forEach((a) => {
    a.classList.remove('active');
  });

  let active = page;
  if (page === 'home' && window.location.hash) {
    const h = window.location.hash.replace('#', '');
    if (h === 'products' || h === 'features') active = h;
  }
  const activeLink = nav.querySelector('.nav-links a[data-nav="' + active + '"]');
  if (activeLink) activeLink.classList.add('active');

  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
    links.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => links.classList.remove('open'));
    });
  }

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });

  window.addEventListener('hashchange', () => {
    if (document.body.dataset.page !== 'home') return;
    nav.querySelectorAll('.nav-links a[data-nav]').forEach((a) => a.classList.remove('active'));
    const h = window.location.hash.replace('#', '');
    const key = h === 'products' || h === 'features' ? h : 'home';
    nav.querySelector('.nav-links a[data-nav="' + key + '"]')?.classList.add('active');
  });
})();
