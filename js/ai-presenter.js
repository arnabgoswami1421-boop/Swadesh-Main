(function () {
  'use strict';

  const stage = document.querySelector('.ai-presenter');
  if (!stage) return;

  const robot = stage.querySelector('.coach-robot');
  const track = stage.querySelector('.slides-track');
  const slides = stage.querySelectorAll('.present-slide');
  const dots = stage.querySelectorAll('.present-dot');
  let i = 0;

  const positions = ['14%', '36%', '58%', '80%'];

  function go(n) {
    i = n;
    if (track) track.style.transform = 'translateX(-' + i * 100 + '%)';
    slides.forEach((s, j) => s.classList.toggle('is-active', j === i));
    dots.forEach((d, j) => d.classList.toggle('active', j === i));
    if (robot) robot.style.left = positions[i] || positions[0];
  }

  dots.forEach((d) => {
    d.addEventListener('click', () => go(parseInt(d.dataset.i, 10)));
  });

  go(0);
  setInterval(() => go((i + 1) % slides.length), 4500);
})();
