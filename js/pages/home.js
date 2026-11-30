
/* home.js — cinematic hero video and scroll-reveal animations */

/* =========================================
   HERO BACKGROUND VIDEO
========================================= */

(function () {
  const hero = document.querySelector('.hero-cinematic');
  const video = document.getElementById('heroVideo');
  const toggle = document.getElementById('heroVideoToggle');

  if (!hero || !video) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;

  function showVideo() {
    if (reducedMotion.matches) return;

    hero.classList.add('video-ready');

    if (toggle) {
      toggle.hidden = false;
      toggle.textContent = video.paused ? 'Play' : 'Pause';
    }
  }

  function showFallback() {
    hero.classList.remove('video-ready');

    if (toggle) {
      toggle.hidden = true;
    }
  }

  function playVideo() {
    if (reducedMotion.matches) {
      video.autoplay = false;
      video.pause();
      showFallback();
      return;
    }

    video.play()
      .then(showVideo)
      .catch(showFallback);
  }

  video.addEventListener('playing', showVideo);

  video.addEventListener('pause', function () {
    if (toggle) {
      toggle.textContent = 'Play';
    }
  });

  video.addEventListener('error', showFallback);

  video.querySelectorAll('source').forEach(source => {
    source.addEventListener('error', showFallback);
  });

  if (toggle) {
    toggle.addEventListener('click', function () {
      if (video.paused) {
        playVideo();
      } else {
        video.pause();
      }
    });
  }

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', playVideo);
  } else if (reducedMotion.addListener) {
    reducedMotion.addListener(playVideo);
  }

  playVideo();
})();


/* =========================================
   HOMEPAGE SCROLL REVEAL
========================================= */

(function () {

  const groups = [
    ['#solutions .solution',               ''],
    ['.why-grid > div:first-child',        'from-left'],
    ['.why-grid > .benefit-list',          'from-right'],
    ['#signage .workflow',                 ''],
    ['#menus .menu-grid > div:first-child','from-left'],
    ['#menus .menu-scene',                 'from-right'],
    ['#portfolio .project',                ''],
    ['.principles > div:first-child',      'from-left'],
    ['.principles > div:last-child',       'from-right'],
    ['#faq .faq',                          '']
  ];

  const items = [];

  groups.forEach(([selector, direction]) => {
    document.querySelectorAll(selector).forEach((el, i) => {

      el.classList.add('scroll-reveal');

      if (direction) {
        el.classList.add(direction);
      }

      if (i % 4) {
        el.classList.add(`delay-${i % 4}`);
      }

      items.push(el);
    });
  });

  const reduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if ('IntersectionObserver' in window && !reduced) {

    const observer = new IntersectionObserver(
      entries => entries.forEach(e =>
        e.target.classList.toggle('in-view', e.isIntersecting)
      ),
      {
        threshold: .12,
        rootMargin: '0px 0px -8% 0px'
      }
    );

    items.forEach(el => observer.observe(el));

  } else {

    items.forEach(el => el.classList.add('in-view'));

  }

})();
