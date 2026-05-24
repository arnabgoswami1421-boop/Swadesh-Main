(function () {
  'use strict';

  const nav = document.querySelector('.demo-nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('nav-scrolled', window.scrollY > 60);
    });
  }

  document.querySelectorAll('.count-up').forEach((el) => {
    const target = parseInt(el.dataset.target || '0', 10);
    const suffix = el.dataset.suffix || '';
    let n = 0;
    const step = Math.max(1, Math.floor(target / 50));
    const t = setInterval(() => {
      n += step;
      if (n >= target) {
        el.textContent = target.toLocaleString('en-IN') + suffix;
        clearInterval(t);
      } else {
        el.textContent = n.toLocaleString('en-IN') + suffix;
      }
    }, 30);
  });

  const reveal = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('revealed');
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal-on-scroll, .slide-from-left, .slide-from-right').forEach((el) =>
    reveal.observe(el)
  );

  document.querySelectorAll('.demo-contact-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const orig = btn.textContent;
      btn.textContent = '✓ Sent!';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = orig;
        btn.disabled = false;
        form.reset();
      }, 2500);
    });
  });

  document.querySelectorAll('[data-scroll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-scroll');
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    });
  });
})();
