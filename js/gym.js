(function () {
  'use strict';

  const TEMPLATES = [
    {
      id: 1,
      name: 'Iron Beast Gym',
      desc: 'Gold\'s Gym style — cinematic hero, 24/7 marquee, equipment zones, hardcore plans. For serious lifters.',
      previewClass: 'tp-iron tp-preview-iron',
      icon: '🦾',
      demoPage: 'demo-template-1.html',
      tag: 'Bodybuilding'
    },
    {
      id: 2,
      name: 'FitLife Studio',
      desc: 'Wellness boutique — split hero, class schedule, testimonials. Yoga, Pilates & calm aesthetics.',
      previewClass: 'tp-fitlife tp-preview-fitlife',
      icon: '🧘',
      demoPage: 'demo-template-2.html',
      tag: 'Wellness'
    },
    {
      id: 3,
      name: 'NeonX Fitness',
      desc: 'AI smart gym — live counters, app mockup, neon grid. Tech-first members & automation ready.',
      previewClass: 'tp-neon tp-preview-neon',
      icon: '⚡',
      demoPage: 'demo-template-3.html',
      tag: 'AI Fitness'
    },
    {
      id: 4,
      name: 'Royal Fitness Club',
      desc: 'Equinox-level luxury — serif typography, amenities, concierge. Elite membership positioning.',
      previewClass: 'tp-royal tp-preview-royal',
      icon: '👑',
      demoPage: 'demo-template-4.html',
      tag: 'Luxury'
    },
    {
      id: 5,
      name: 'PowerHouse CrossFit',
      desc: 'CrossFit box — daily WOD board, class timetable, community gallery. High-energy orange brand.',
      previewClass: 'tp-power tp-preview-power',
      icon: '🔥',
      demoPage: 'demo-template-5.html',
      tag: 'CrossFit'
    }
  ];

  function renderTemplates() {
    const grid = document.getElementById('templatesGrid');
    if (!grid) return;

    grid.innerHTML = TEMPLATES.map(
      (t) => `
      <article class="glass-card template-card">
        <div class="template-preview ${t.previewClass}">
          <span class="template-tag">${t.tag}</span>
          ${t.icon}
        </div>
        <h3>${t.name}</h3>
        <p>${t.desc}</p>
        <a href="${t.demoPage}" class="btn btn-primary">View Live Demo</a>
      </article>
    `
    ).join('');
  }

  renderTemplates();
})();
