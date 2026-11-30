/* menus.js — Cinematic Digital Menus hero */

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

    /* Playback button */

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

    /* Safe playback */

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

    /* Video playing successfully */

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

    video.addEventListener('pause', syncButton);
    video.addEventListener('play', syncButton);

    /* Error fallback */

    function handleVideoError() {
      hero.classList.remove('video-ready');
      toggle.hidden = true;

      console.warn(
        'Digital Menus hero video could not be loaded.'
      );
    }

    video.addEventListener('error', handleVideoError);

    video.querySelectorAll('source').forEach(source => {
      source.addEventListener('error', handleVideoError);
    });

    /* Manual play and pause */

    toggle.addEventListener('click', () => {
      if (video.paused) {
        playVideo();
      } else {
        video.pause();
      }
    });

    /* Reduced motion accessibility */

    function applyMotionPreference() {
      if (motion.matches) {
        video.autoplay = false;
        video.pause();
        hero.classList.remove('video-ready');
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

    /* Already loaded video */

    if (video.readyState >= 2) {
      toggle.hidden = false;

      if (!video.paused) {
        hero.classList.add('video-ready');
      }

      syncButton();
    }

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
