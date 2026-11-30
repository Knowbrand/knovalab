/* websites.js — Cinematic Web Services hero */

(() => {
  'use strict';

  function initHero() {
    const video = document.getElementById('heroVideo');
    const toggle = document.getElementById('heroVideoToggle');

    if (!video || !toggle) return;

    const hero = video.closest('.hero-cinematic');

    if (!hero) return;

    const motion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    /* Video configuration */

    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;

    /* Update playback button */

    function syncButton() {
      const paused = video.paused;

      toggle.textContent = paused ? 'Play' : 'Pause';

      toggle.setAttribute(
        'aria-label',
        paused
          ? 'Play background video'
          : 'Pause background video'
      );
    }

    /* Start video safely */

    async function playVideo() {
      try {
        await video.play();
      } catch (error) {
        syncButton();

        if (video.readyState >= 2) {
          toggle.hidden = false;
        }
      }
    }

    /* Video successfully playing */

    video.addEventListener('playing', () => {
      hero.classList.add('video-ready');
      toggle.hidden = false;
      syncButton();
    });

    /* Video loaded */

    video.addEventListener('loadeddata', () => {
      toggle.hidden = false;
      syncButton();
    });

    /* Playback state */

    video.addEventListener('pause', syncButton);
    video.addEventListener('play', syncButton);

    /* Fallback if video fails */

    function handleVideoError() {
      hero.classList.remove('video-ready');
      toggle.hidden = true;

      console.warn(
        'Web Services hero video could not be loaded.'
      );
    }

    video.addEventListener('error', handleVideoError);

    video.querySelectorAll('source').forEach(source => {
      source.addEventListener('error', handleVideoError);
    });

    /* Manual play / pause */

    toggle.addEventListener('click', () => {
      if (video.paused) {
        playVideo();
      } else {
        video.pause();
      }
    });

    /* Respect reduced-motion preferences */

    function applyMotionPreference() {
      if (motion.matches) {
        video.autoplay = false;
        video.pause();
      } else {
        video.autoplay = true;
        playVideo();
      }

      syncButton();
    }

    if (motion.addEventListener) {
      motion.addEventListener(
        'change',
        applyMotionPreference
      );
    } else if (motion.addListener) {
      motion.addListener(applyMotionPreference);
    }

    /* Handle videos loaded before script execution */

    if (video.readyState >= 2) {
      toggle.hidden = false;

      if (!video.paused) {
        hero.classList.add('video-ready');
      }

      syncButton();
    }

    /* Initialize */

    applyMotionPreference();
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      initHero,
      { once: true }
    );
  } else {
    initHero();
  }

})();
