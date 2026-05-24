(function () {
  'use strict';

  const stage = document.querySelector('.swadesh-nexus');
  if (!stage) return;

  const panels = stage.querySelectorAll('.nexus-panel');
  const tabs = stage.querySelectorAll('.nexus-tab');
  const robot = stage.querySelector('.nexus-robot');
  let index = 0;

  const systems = [
    { name: 'Gym OS', pos: '18%' },
    { name: 'Resto OS', pos: '38%' },
    { name: 'School OS', pos: '58%' },
    { name: 'Salon OS', pos: '78%' }
  ];

  function activate(i) {
    panels.forEach((p, j) => p.classList.toggle('is-open', j === i));
    tabs.forEach((t, j) => t.classList.toggle('active', j === i));
    if (robot && systems[i]) {
      robot.style.left = systems[i].pos;
      robot.setAttribute('data-system', systems[i].name);
    }
    index = i;
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(parseInt(tab.dataset.i, 10) || i));
  });

  activate(0);
  setInterval(() => {
    activate((index + 1) % panels.length);
  }, 4200);
})();
