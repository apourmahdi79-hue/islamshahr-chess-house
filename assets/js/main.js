document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  const menuOverlay = document.querySelector('[data-menu-overlay]');
  const desktopNavigation = window.matchMedia('(min-width: 901px)');
  let menuWasOpen = false;
  let previousBodyOverflow = '';

  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 12);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const syncNavigationMode = () => {
    if (desktopNavigation.matches) {
      nav?.setAttribute('aria-hidden', 'false');
      menuOverlay?.classList.remove('open');
      menuOverlay?.setAttribute('aria-hidden', 'true');
      menuToggle?.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      nav?.classList.remove('open');
      previousBodyOverflow = '';
    } else if (menuToggle?.getAttribute('aria-expanded') !== 'true') {
      nav?.setAttribute('aria-hidden', 'true');
    }
  };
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
    nav.querySelector('a')?.focus({ preventScroll: true });
  };
  syncNavigationMode();
  desktopNavigation.addEventListener?.('change', syncNavigationMode);
  menuToggle?.addEventListener('click', () => {
    if (menuToggle.getAttribute('aria-expanded') === 'true') closeMenu();
    else openMenu();
  });
  menuOverlay?.addEventListener('click', () => closeMenu());
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (!desktopNavigation.matches) closeMenu();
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

  const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll('[data-reveal]').forEach(item => {
    if (revealObserver) revealObserver.observe(item);
    else item.classList.add('revealed');
  });

  const numberToPersian = value => String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit]);
  const countObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count || 0);
      const start = performance.now();
      const duration = 1100;
      const step = now => {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = numberToPersian(Math.round(target * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.6 }) : null;
  document.querySelectorAll('[data-count]').forEach(el => {
    if (countObserver) countObserver.observe(el);
    else el.textContent = numberToPersian(el.dataset.count);
  });

  const testimonials = [...document.querySelectorAll('.testimonial')];
  if (testimonials.length) {
    let active = 0;
    const showTestimonial = index => {
      active = (index + testimonials.length) % testimonials.length;
      testimonials.forEach((item, i) => item.classList.toggle('active', i === active));
    };
    document.querySelector('[data-testimonial-prev]')?.addEventListener('click', () => showTestimonial(active - 1));
    document.querySelector('[data-testimonial-next]')?.addEventListener('click', () => showTestimonial(active + 1));
    window.setInterval(() => showTestimonial(active + 1), 6500);
  }

  const search = document.querySelector('[data-search]');
  search?.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase('fa');
    const items = [...document.querySelectorAll('[data-search-item]')];
    let visibleCount = 0;
    items.forEach(item => {
      const title = item.querySelector('h3')?.textContent || item.textContent;
      item.hidden = !title.toLocaleLowerCase('fa').includes(query);
      if (!item.hidden) visibleCount++;
    });
    const emptyState = document.querySelector('[data-no-results]');
    if (emptyState) emptyState.style.display = visibleCount ? 'none' : 'block';
  });

  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle('active', item === button));
    document.querySelectorAll('[data-category-item]').forEach(item => {
      item.hidden = filter !== 'all' && item.dataset.categoryItem !== filter;
    });
  }));

  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = lightbox?.querySelector('img');
  const lightboxCaption = lightbox?.querySelector('[data-lightbox-caption]');
  const galleryItems = [...document.querySelectorAll('.gallery-item')];
  if (lightbox && lightboxImage && galleryItems.length) {
    let currentIndex = 0;
    const open = index => {
      const visibleItems = galleryItems.filter(item => !item.hidden);
      if (!visibleItems.length) return;
      currentIndex = (index + visibleItems.length) % visibleItems.length;
      const image = visibleItems[currentIndex].querySelector('img');
      lightboxImage.src = image.src;
      lightboxImage.alt = image.alt;
      lightboxCaption.textContent = visibleItems[currentIndex].querySelector('figcaption')?.textContent || image.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      galleryItems.find(item => item.contains(document.activeElement))?.focus();
    };
    galleryItems.forEach(item => item.addEventListener('click', () => {
      const visibleItems = galleryItems.filter(visibleItem => !visibleItem.hidden);
      open(visibleItems.indexOf(item));
    }));
    lightbox.querySelector('.lightbox-close')?.addEventListener('click', close);
    lightbox.querySelector('.lightbox-prev')?.addEventListener('click', () => open(currentIndex - 1));
    lightbox.querySelector('.lightbox-next')?.addEventListener('click', () => open(currentIndex + 1));
    lightbox.addEventListener('click', event => { if (event.target === lightbox) close(); });
    let touchStart = null;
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
        open(currentIndex + (deltaX < 0 ? 1 : -1));
      }
      touchStart = null;
    }, { passive: true });
    document.addEventListener('keydown', event => {
      if (!lightbox.classList.contains('open')) return;
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') open(currentIndex + 1);
      if (event.key === 'ArrowRight') open(currentIndex - 1);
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
    feedback.textContent = 'پیام نمایشی شما با موفقیت ثبت شد. برای ارسال واقعی، سایت به بخش سرور نیاز دارد.';
    feedback.className = 'form-message success';
    contactForm.reset();
  });
});
