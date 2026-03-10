// Footer and global UI behaviors that do not depend on WooCommerce.
(function () {
  function setCurrentYear() {
    const yearElement = document.getElementById('year');
    if (yearElement) {
      yearElement.textContent = String(new Date().getFullYear());
    }
  }

  function initThemeToggle() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    const htmlElement = document.documentElement;
    const sunIcon = themeToggleBtn.querySelector('.ph-sun-fill');
    const moonIcon = themeToggleBtn.querySelector('.ph-moon-fill');

    const applyTheme = (theme) => {
      const isDark = theme === 'dark';
      htmlElement.classList.toggle('dark', isDark);
      if (sunIcon) sunIcon.style.display = isDark ? 'inline-block' : 'none';
      if (moonIcon) moonIcon.style.display = isDark ? 'none' : 'inline-block';
      try {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
      } catch (e) {
        // Ignore storage errors (e.g., private mode).
      }
    };

    const savedTheme = (function () {
      try {
        return localStorage.getItem('theme');
      } catch (e) {
        return null;
      }
    })();

    if (savedTheme) {
      applyTheme(savedTheme);
    } else {
      const prefersDark =
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }

    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = htmlElement.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  function initCarousel() {
    const slides = Array.from(document.querySelectorAll('.carousel-slide'));
    const indicators = Array.from(
      document.querySelectorAll('.carousel-indicators button')
    );
    if (!slides.length || !indicators.length) return;

    let currentIndex = 0;
    const intervalTime = 5000;
    let slideInterval = null;

    const goToSlide = (index) => {
      slides.forEach((slide, i) => {
        const isActive = i === index;
        slide.classList.toggle('active', isActive);
        slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      });

      indicators.forEach((indicator, i) => {
        const isActive = i === index;
        indicator.classList.toggle('active', isActive);
        indicator.setAttribute('aria-selected', isActive ? 'true' : 'false');
        indicator.setAttribute('tabindex', isActive ? '0' : '-1');
      });

      currentIndex = index;
    };

    const nextSlide = () => {
      const nextIndex = (currentIndex + 1) % slides.length;
      goToSlide(nextIndex);
    };

    const resetInterval = () => {
      if (slideInterval) window.clearInterval(slideInterval);
      slideInterval = window.setInterval(nextSlide, intervalTime);
    };

    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => {
        goToSlide(index);
        resetInterval();
      });

      indicator.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        goToSlide(index);
        resetInterval();
      });
    });

    resetInterval();

    const carouselEl = document.querySelector('.carousel');
    if (!carouselEl) return;
    carouselEl.addEventListener('mouseenter', () => window.clearInterval(slideInterval));
    carouselEl.addEventListener('mouseleave', resetInterval);
    carouselEl.addEventListener('focusin', () => window.clearInterval(slideInterval));
    carouselEl.addEventListener('focusout', resetInterval);
  }

  function initMagneticMenu() {
    if (window.innerWidth < 1024) return;
    const magneticList = document.querySelector('.main-nav__list[data-magnetic]');
    if (!magneticList) return;

    const links = Array.from(magneticList.querySelectorAll('a'));
    const maxDistance = 140;

    magneticList.addEventListener('mousemove', (event) => {
      const rect = magneticList.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      links.forEach((link) => {
        const linkRect = link.getBoundingClientRect();
        const centerX = linkRect.left + linkRect.width / 2 - rect.left;
        const centerY = linkRect.top + linkRect.height / 2 - rect.top;
        const dx = x - centerX;
        const dy = y - centerY;
        const distance = Math.hypot(dx, dy);

        if (distance >= maxDistance) {
          link.style.transform = '';
          return;
        }

        const scale = Math.max(1, 1.12 - distance / maxDistance);
        link.style.transform = `translateY(-1px) scale(${scale.toFixed(3)})`;
      });
    });

    magneticList.addEventListener('mouseleave', () => {
      links.forEach((link) => {
        link.style.transform = '';
      });
    });
  }

  function initBrandVideos() {
    const videos = document.querySelectorAll('.brand-video');
    if (!videos.length) return;

    videos.forEach((video) => {
      video.addEventListener(
        'loadeddata',
        () => {
          const mark = video.closest('.site-brand__mark');
          if (mark) mark.classList.add('has-video');
        },
        { once: true }
      );

      try {
        const playPromise = video.play && video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } catch (e) {
        // Ignore autoplay failures.
      }
    });
  }

  function initHeroVideoCrossfade() {
    const hero = document.querySelector('.hero--video');
    if (!hero) return;
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const media = hero.querySelector('.hero__media');
    if (!media) return;

    const videos = Array.from(media.querySelectorAll('.hero__video'));
    if (videos.length < 2) return;

    const fadeDuration = 1.2;
    let activeIndex = 0;
    let isCrossfading = false;

    const tryPlay = (video) => {
      try {
        const playPromise = video.play && video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } catch (e) {
        // Ignore autoplay failures.
      }
    };

    const ensureMetadata = (video) =>
      new Promise((resolve) => {
        if (Number.isFinite(video.duration) && video.duration > 0) {
          resolve();
          return;
        }
        video.addEventListener('loadedmetadata', resolve, { once: true });
      });

    const activate = (nextIndex) => {
      const current = videos[activeIndex];
      const next = videos[nextIndex];
      if (!current || !next) return;

      isCrossfading = true;
      next.currentTime = 0;
      next.classList.add('is-active');
      tryPlay(next);
      current.classList.remove('is-active');

      window.setTimeout(() => {
        current.pause();
        current.currentTime = 0;
        activeIndex = nextIndex;
        isCrossfading = false;
      }, fadeDuration * 1000);
    };

    Promise.all(videos.map(ensureMetadata)).then(() => {
      videos.forEach((video, index) => {
        if (index === activeIndex) return;
        video.pause();
        video.currentTime = 0;
        video.classList.remove('is-active');
      });

      tryPlay(videos[activeIndex]);

      window.setInterval(() => {
        const current = videos[activeIndex];
        if (!current || isCrossfading) return;
        if (!Number.isFinite(current.duration) || current.duration === 0) return;
        if (current.duration - current.currentTime > fadeDuration) return;
        activate(activeIndex === 0 ? 1 : 0);
      }, 200);
    });
  }

  function init() {
    setCurrentYear();
    initThemeToggle();
    initCarousel();
    initMagneticMenu();
    initBrandVideos();
    initHeroVideoCrossfade();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
