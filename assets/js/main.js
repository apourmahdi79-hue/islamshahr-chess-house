document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  const menuOverlay = document.querySelector('[data-menu-overlay]');
  const drawerClose = document.querySelector('.drawer-close');
  const desktopNavigation = window.matchMedia('(min-width: 901px)');
  const navLinks = [...document.querySelectorAll('.drawer-menu > a[href^="#"]')];
  const navAnchors = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  let menuWasOpen = false;
  let previousBodyOverflow = '';

  root.classList.add('js-ready');

  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 12);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const setCurrentSection = id => {
    navLinks.forEach(link => {
      if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  const updateCurrentSection = () => {
    const activationLine = (header?.getBoundingClientRect().bottom || 0) + 16;
    let current = sections[0];
    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= activationLine) current = section;
    });
    if (current) setCurrentSection(current.id);
  };
  let sectionUpdatePending = false;
  const scheduleSectionUpdate = () => {
    if (sectionUpdatePending) return;
    sectionUpdatePending = true;
    requestAnimationFrame(() => {
      sectionUpdatePending = false;
      updateCurrentSection();
    });
  };
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(scheduleSectionUpdate, {
      rootMargin: '-76px 0px -65% 0px',
      threshold: 0
    });
    sections.forEach(section => sectionObserver.observe(section));
  }
  window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
  scheduleSectionUpdate();

  const closeMenu = (returnFocus = true) => {
    if (!nav || !menuToggle) return;
    nav.classList.remove('open');
    nav.setAttribute('aria-hidden', 'true');
    menuOverlay?.classList.remove('open');
    menuOverlay?.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'باز کردن منو');
    document.body.classList.remove('menu-open');
    document.body.style.overflow = previousBodyOverflow;
    previousBodyOverflow = '';
    if (returnFocus && menuWasOpen) menuToggle.focus();
    menuWasOpen = false;
  };
  const openMenu = () => {
    if (!nav || !menuToggle || desktopNavigation.matches) return;
    menuWasOpen = true;
    previousBodyOverflow = document.body.style.overflow;
    nav.classList.add('open');
    nav.setAttribute('aria-hidden', 'false');
    menuOverlay?.classList.add('open');
    menuOverlay?.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'بستن منو');
    document.body.classList.add('menu-open');
    document.body.style.overflow = 'hidden';
    drawerClose?.focus({ preventScroll: true });
  };
  const syncNavigationMode = () => {
    if (desktopNavigation.matches) {
      if (menuToggle?.getAttribute('aria-expanded') === 'true') closeMenu(false);
      nav?.setAttribute('aria-hidden', 'false');
      menuToggle?.setAttribute('aria-expanded', 'false');
    } else if (menuToggle?.getAttribute('aria-expanded') !== 'true') {
      nav?.setAttribute('aria-hidden', 'true');
    }
  };
  syncNavigationMode();
  desktopNavigation.addEventListener?.('change', syncNavigationMode);
  menuToggle?.addEventListener('click', () => {
    if (menuToggle.getAttribute('aria-expanded') === 'true') closeMenu();
    else openMenu();
  });
  drawerClose?.addEventListener('click', () => closeMenu());
  menuOverlay?.addEventListener('click', () => closeMenu());
  navAnchors.forEach(link => link.addEventListener('click', event => {
    if (desktopNavigation.matches) return;
    const target = document.querySelector(link.hash);
    if (!target) {
      closeMenu();
      return;
    }
    event.preventDefault();
    closeMenu();
    window.history.pushState(null, '', link.hash);
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (target.id === 'home') window.scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ behavior, block: 'start' });
    setCurrentSection(target.id);
  }));
  document.addEventListener('keydown', event => {
    if (menuToggle?.getAttribute('aria-expanded') !== 'true' || desktopNavigation.matches || !nav) return;
    if (event.key === 'Escape') {
      closeMenu();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...nav.querySelectorAll('a[href],button:not([disabled])')]
      .filter(element => element.getClientRects().length);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const revealItems = [...document.querySelectorAll('[data-reveal]')];
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('revealed'));
  }

  const toPersianDigits = value => String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit]);
  const counters = [...document.querySelectorAll('[data-count]')];
  if ('IntersectionObserver' in window && counters.length) {
    const countObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        const target = Number(element.dataset.count);
        const start = performance.now();
        const duration = 1000;
        const animate = now => {
          const progress = Math.min((now - start) / duration, 1);
          const value = Math.round(target * (1 - Math.pow(1 - progress, 3)));
          element.textContent = toPersianDigits(value);
          if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
        countObserver.unobserve(element);
      });
    }, { threshold: 0.55 });
    counters.forEach(counter => countObserver.observe(counter));
  }

  const blogFilters = [...document.querySelectorAll('[data-blog-filter]')];
  const blogCards = [...document.querySelectorAll('[data-blog-category]')];
  const blogEmptyState = document.querySelector('[data-blog-empty]');
  blogFilters.forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.blogFilter;
    let visibleCount = 0;
    blogFilters.forEach(filter => {
      const active = filter === button;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    blogCards.forEach(card => {
      const visible = category === 'all' || card.dataset.blogCategory === category;
      card.hidden = !visible;
      if (visible) visibleCount++;
    });
    if (blogEmptyState) blogEmptyState.hidden = visibleCount > 0;
  }));

  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = lightbox?.querySelector('img');
  const lightboxCaption = lightbox?.querySelector('[data-lightbox-caption]');
  const galleryItems = [...document.querySelectorAll('.gallery-item')];
  if (lightbox && lightboxImage && galleryItems.length) {
    let currentIndex = 0;
    let returnFocusElement = null;
    let previousLightboxOverflow = '';
    let touchStart = null;
    const openLightbox = index => {
      currentIndex = (index + galleryItems.length) % galleryItems.length;
      const item = galleryItems[currentIndex];
      const image = item.querySelector('img');
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightboxCaption.textContent = item.querySelector('figcaption')?.textContent || image.alt;
      const wasOpen = lightbox.classList.contains('open');
      if (!wasOpen) {
        previousLightboxOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      }
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      if (!wasOpen) lightbox.querySelector('.lightbox-close')?.focus({ preventScroll: true });
    };
    const closeLightbox = () => {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = previousLightboxOverflow;
      previousLightboxOverflow = '';
      returnFocusElement?.focus({ preventScroll: true });
    };
    const moveLightbox = step => openLightbox(currentIndex + step);
    galleryItems.forEach((item, index) => {
      const caption = item.querySelector('figcaption')?.textContent || item.querySelector('img')?.alt || 'عکس گالری';
      item.tabIndex = 0;
      item.setAttribute('role', 'button');
      item.setAttribute('aria-label', `نمایش بزرگ‌تر: ${caption}`);
      const activate = () => {
        returnFocusElement = item;
        openLightbox(index);
      };
      item.addEventListener('click', activate);
      item.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        activate();
      });
    });
    lightbox.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
    lightbox.querySelector('.lightbox-prev')?.addEventListener('click', () => moveLightbox(-1));
    lightbox.querySelector('.lightbox-next')?.addEventListener('click', () => moveLightbox(1));
    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('touchstart', event => {
      touchStart = event.touches.length === 1
        ? { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY }
        : null;
    }, { passive: true });
    lightbox.addEventListener('touchend', event => {
      if (!touchStart || event.changedTouches.length !== 1) return;
      const deltaX = event.changedTouches[0].clientX - touchStart.x;
      const deltaY = event.changedTouches[0].clientY - touchStart.y;
      if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
        moveLightbox(deltaX < 0 ? 1 : -1);
      }
      touchStart = null;
    }, { passive: true });
    document.addEventListener('keydown', event => {
      if (!lightbox.classList.contains('open')) return;
      if (event.key === 'Escape') {
        closeLightbox();
        return;
      }
      if (event.key === 'ArrowLeft') moveLightbox(1);
      if (event.key === 'ArrowRight') moveLightbox(-1);
      if (event.key !== 'Tab') return;
      const controls = [...lightbox.querySelectorAll('button')];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  const contactForm = document.querySelector('[data-contact-form]');
  contactForm?.addEventListener('submit', event => {
    event.preventDefault();
    const name = contactForm.elements.name.value.trim();
    const phone = contactForm.elements.phone.value.trim()
      .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
      .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
    const message = contactForm.elements.message.value.trim();
    const feedback = contactForm.querySelector('.form-message');
    if (!name || !/^09\d{9}$/.test(phone) || message.length < 8) {
      feedback.textContent = 'لطفاً نام، شماره موبایل معتبر و پیام حداقل ۸ حرفی را وارد کنید.';
      feedback.className = 'form-message error';
      return;
    }
    feedback.textContent = 'ممنون از پیام شما! این فرم نمایشی است و اطلاعات جایی ارسال یا ذخیره نمی‌شود.';
    feedback.className = 'form-message success';
    contactForm.reset();
  });
});
