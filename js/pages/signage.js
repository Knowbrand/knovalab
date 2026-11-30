/* signage.js — Pricing calculator and video hero */

(() => {
  'use strict';

  const byId = id => document.getElementById(id);

  const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  });

  const ids = [
    'cloudScreens',
    'localScreens',
    'localDesktops'
  ];

  const fields = ids.map(byId);

  /* Pricing calculator */

  function quantity(input) {
    const min = Number(input.min) || 1;
    const max = Number(input.max) || 10000;

    return Math.min(
      max,
      Math.max(min, Math.trunc(input.valueAsNumber || min))
    );
  }

  function update() {
    const [cloud, screens, desktops] = fields.map(quantity);

    const totals = {
      cloudTotal: cloud * 800,
      setupTotal: desktops * 5000,
      licenceTotal: screens * 999,
      localTotal: desktops * 5000 + screens * 999
    };

    Object.entries(totals).forEach(([id, value]) => {
      const el = byId(id);

      if (el) {
        el.textContent = currency.format(value);
      }
    });

    document.querySelectorAll('[data-step][data-target]')
      .forEach(button => {
        const field = byId(button.dataset.target);

        if (field) {
          button.disabled =
            Number(button.dataset.step) < 0
              ? quantity(field) <= Number(field.min)
              : quantity(field) >= Number(field.max);
        }
      });
  }

  if (fields.every(Boolean)) {
    fields.forEach(field => {
      field.addEventListener('input', update);

      field.addEventListener('change', () => {
        field.value = quantity(field);
        update();
      });
    });

    document.querySelectorAll('[data-step][data-target]')
      .forEach(button => {
        button.addEventListener('click', () => {
          const field = byId(button.dataset.target);

          if (!fields.includes(field)) return;

          field.value =
            quantity(field) + Number(button.dataset.step);

          field.value = quantity(field);

          update();
        });
      });

    update();
  }

  /* Cinematic video hero */

  const video = byId('heroVideo');
  const toggle = byId('heroVideoToggle');

  if (!video || !toggle) return;

  const hero = video.closest('section');

  const motion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  function sync() {
    toggle.textContent = video.paused ? 'Play' : 'Pause';

    toggle.setAttribute(
      'aria-label',
      video.paused
        ? 'Play background video'
        : 'Pause background video'
    );
  }

  function play() {
    video.play().catch(() => {
      sync();
    });
  }

  video.muted = true;

  video.addEventListener('playing', () => {
    hero?.classList.add('video-ready');
    toggle.hidden = false;
    sync();
  });

  video.addEventListener('pause', sync);

  video.addEventListener('error', () => {
    hero?.classList.remove('video-ready');
    toggle.hidden = true;
  });

  video.addEventListener('loadeddata', () => {
    toggle.hidden = false;
    sync();
  });

  toggle.addEventListener('click', () => {
    if (video.paused) {
      play();
    } else {
      video.pause();
    }
  });

  function preference() {
    if (motion.matches) {
      video.autoplay = false;
      video.pause();
    } else {
      video.autoplay = true;
      play();
    }
  }

  motion.addEventListener?.('change', preference);

  if (video.readyState >= 2) {
    toggle.hidden = false;
    sync();
  }

  preference();

})();
