document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Sticky header state ---- */
  const header = document.getElementById('site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  /* ---- Hero pinned scroll zoom (photo only — text stays static and clickable) ---- 
  const heroWrapper = document.querySelector('.hero-pin-wrapper');
  const heroMedia = document.querySelector('.hero-media');
  if (heroWrapper && heroMedia && !prefersReducedMotion) {
    let ticking = false;
    const updateHeroZoom = () => {
      const rect = heroWrapper.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      const progress = Math.min(Math.max(-rect.top / scrollableDistance, 0), 1);
      const zoomProgress = Math.min(progress / 0.6, 1);
      const scale = 1 + zoomProgress * 0.35;
      const tilt = zoomProgress * -5;
      heroMedia.style.transform = `scale(${scale}) rotateX(${tilt}deg)`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateHeroZoom);
        ticking = true;
      }
    }, { passive: true });
    updateHeroZoom();
  } */
    /* ---- Subtle parallax on section background photos ---- */
  const parallaxEls = document.querySelectorAll('.has-bg-image, .has-photo, .testimonial-section');
  if (parallaxEls.length && !prefersReducedMotion) {
    let parallaxTicking = false;
    const updateParallax = () => {
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const centerOffset = (rect.top + rect.height / 2) - window.innerHeight / 2;
          const shift = centerOffset * -0.3;
          el.style.backgroundPosition = `center calc(50% + ${shift}px)`;
        }
      });
      parallaxTicking = false;
    };
    window.addEventListener('scroll', () => {
      if (!parallaxTicking) {
        requestAnimationFrame(updateParallax);
        parallaxTicking = true;
      }
    }, { passive: true });
    updateParallax();
  }
  /* ---- Mobile full-screen nav panel ---- */
  const navToggle = document.getElementById('nav-toggle');
  const mobilePanel = document.getElementById('mobile-panel');
  if (navToggle && mobilePanel) {
    const closePanel = () => {
      mobilePanel.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    const openPanel = () => {
      mobilePanel.classList.add('open');
      navToggle.classList.add('open');
      navToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };
    navToggle.addEventListener('click', () => {
      mobilePanel.classList.contains('open') ? closePanel() : openPanel();
    });
    mobilePanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closePanel);
    });
  }

  /* ---- Reveal-on-scroll ----
     Disabled by default: content is always visible without JS (see the CSS
     comment on html.reveal-armed .reveal). Flip ENABLE_SCROLL_REVEAL on only
     after confirming it can't strand below-the-fold content as permanently
     invisible for any visitor. */
  const ENABLE_SCROLL_REVEAL = true;
  if (ENABLE_SCROLL_REVEAL && !prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('reveal-armed');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

    /* ---- Animated stat counters (count up once when scrolled into view) ---- */
  const statNumbers = document.querySelectorAll('.stat-number');
  
  if (statNumbers.length && 'IntersectionObserver' in window) {
    const countUp = (el) => {
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      const duration = 1600;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const statObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    statNumbers.forEach((el) => statObserver.observe(el));
  } else {
    statNumbers.forEach((el) => { el.textContent = el.dataset.target + (el.dataset.suffix || ''); });
  }

  /* ---- Before / After slider ---- */
  const baSlider = document.getElementById('ba-slider');
  if (baSlider) {
    const baBefore = document.getElementById('ba-before');
    const baHandle = document.getElementById('ba-handle');
    const baRange = document.getElementById('ba-range');

    const setSplit = (pct) => {
      const clamped = Math.min(100, Math.max(0, pct));
      baBefore.style.width = clamped + '%';
      baHandle.style.left = clamped + '%';
      baRange.value = clamped;
    };

    baRange.addEventListener('input', (e) => setSplit(Number(e.target.value)));

    let dragging = false;
    const pctFromEvent = (clientX) => {
      const rect = baSlider.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * 100;
    };
    baSlider.addEventListener('pointerdown', (e) => {
      dragging = true;
      setSplit(pctFromEvent(e.clientX));
    });
    window.addEventListener('pointermove', (e) => {
      if (dragging) setSplit(pctFromEvent(e.clientX));
    });
    window.addEventListener('pointerup', () => { dragging = false; });

    const presets = [50, 25, 75, 50];
    let presetIndex = 0;
    const nextBtn = document.getElementById('ba-next');
    const prevBtn = document.getElementById('ba-prev');
    if (nextBtn) nextBtn.addEventListener('click', () => {
      presetIndex = (presetIndex + 1) % presets.length;
      setSplit(presets[presetIndex]);
    });
    if (prevBtn) prevBtn.addEventListener('click', () => {
      presetIndex = (presetIndex - 1 + presets.length) % presets.length;
      setSplit(presets[presetIndex]);
    });
  }

  /* ---- Services showcase (click to switch featured service) ---- */
  const servicesList = document.getElementById('services-list');
  if (servicesList) {
    const services = [
      { title: 'Architecture', desc: 'Concept development, architectural plans, elevations, visualization, space planning, and permit-ready documentation designed around your goals and the realities of construction.', img: '/assets/img/Architecture-home.jpg', href: '/services/architecture.html' },
      { title: 'Civil Engineering', desc: 'Site civil engineering coordinated from the beginning to improve constructability, reduce conflicts, and support municipal approval.', img: '/assets/img/Civil Engineering-option2-home.jpg', href: '/services/civil-engineering.html' },
      { title: 'Structural Engineering', desc: 'Structural design and analysis for new construction, additions, and renovations, coordinated with architecture from the earliest stage of a project.', img: '/assets/img/structural-engineering-home.jpg', href: '/services/structural-engineering.html' },
      { title: 'MEP Engineering', desc: 'Mechanical, electrical, and plumbing systems designed for performance, code compliance, energy efficiency, and coordination with the architectural vision.', img: '/assets/img/mep-piping.jpg', href: '/services/mep-systems.html' },
      { title: 'Surveying', desc: 'Boundary, topographic, and construction surveying to establish accurate site data before design and confirm placement throughout construction.', img: '/assets/img/professional-surveying-home.jpg', href: '/services/professional-surveying.html' },
      { title: 'Construction', desc: 'Hands-on project management, subcontractor coordination, scheduling, quality control, inspections, and closeout from foundation through final completion.', img: '/assets/img/construction-home.jpg', href: '/services/construction.html' },
      { title: 'Consulting', desc: 'Independent guidance on feasibility, budget, scope, and project strategy for owners who need expert input before committing to a full design-build engagement.', img: '/assets/img/consultation-home.jpg', href: '/services/consultation.html' },
    ];
    const imgEl = document.getElementById('services-showcase-image');
    const titleEl = document.getElementById('services-showcase-title');
    const descEl = document.getElementById('services-showcase-desc');
    const linkEl = document.getElementById('services-showcase-link');
    servicesList.querySelectorAll('.services-list-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = services[Number(btn.dataset.service)];
        if (!s) return;
        servicesList.querySelectorAll('.services-list-item').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        imgEl.style.opacity = '0';
        setTimeout(() => {
          imgEl.style.backgroundImage = `url('${s.img}')`;
          imgEl.style.opacity = '1';
        }, 150);
        titleEl.textContent = s.title;
        descEl.textContent = s.desc;
        linkEl.href = s.href;
        linkEl.innerHTML = `Explore ${s.title} <span aria-hidden="true">&rarr;</span>`;
      });
    });
  }

  /* ---- Testimonial dots (visual only) ---- */
  document.querySelectorAll('.testimonial-dots .dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      dot.parentElement.querySelectorAll('.dot').forEach((d) => d.classList.remove('active'));
      dot.classList.add('active');
    });
  });

  /* ---- Generic filter bar (Projects / Insights) ---- */
  const setupFilter = (barId, gridSelector) => {
    const bar = document.getElementById(barId);
    if (!bar) return;
    const items = document.querySelectorAll(gridSelector);
    bar.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        bar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        items.forEach((item) => {
          const cats = item.dataset.category || '';
          const show = filter === 'all' || cats.split(' ').includes(filter);
          item.style.display = show ? '' : 'none';
        });
      });
    });
  };
  setupFilter('project-filters', '#project-grid > *');
  setupFilter('insight-filters', '#insight-grid > *');

   /* ---- Project intake form (multi-step, submits to Netlify Forms) ---- */
  const form = document.getElementById('contact-form');
  if (form) {
    const steps = Array.from(form.querySelectorAll('.form-step'));
    const note = document.getElementById('form-note');
    const btnBack = document.getElementById('intake-back');
    const btnNext = document.getElementById('intake-next');
    const btnSubmit = document.getElementById('intake-submit');
    const bar = form.querySelector('.intake-progress-bar');
    const stepLabel = form.querySelector('.intake-step-label');
    const dateField = document.getElementById('f-signature-date');
    const MAX_UPLOAD = 8 * 1024 * 1024;
    let current = 0;

    const setDate = () => {
      if (dateField) {
        dateField.value = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      }
    };
    setDate();

    const hostOf = (el) => (el.matches('fieldset') ? el : (el.closest('.field') || el.parentElement));
    const clearError = (el) => {
      el.classList.remove('field-error');
      const msg = hostOf(el).querySelector(':scope > .field-msg');
      if (msg) msg.remove();
    };
    const showError = (el, text) => {
      clearError(el);
      el.classList.add('field-error');
      const msg = document.createElement('span');
      msg.className = 'field-msg';
      msg.textContent = text;
      hostOf(el).appendChild(msg);
    };

    const validateStep = (index) => {
      const step = steps[index];
      let firstBad = null;
      const flag = (el, text) => { showError(el, text); if (!firstBad) firstBad = el; };

      step.querySelectorAll('[required]').forEach((field) => {
        clearError(field);
        const label = field.dataset.label || 'this field';
        if (field.type === 'checkbox') {
          if (!field.checked) flag(field, 'Please confirm ' + label + '.');
          return;
        }
        const value = field.value.trim();
        if (!value) {
          flag(field, (field.tagName === 'SELECT' ? 'Please select ' : 'Please enter ') + label + '.');
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          flag(field, 'Please enter a valid email address.');
        } else if (field.type === 'tel' && value.replace(/\D/g, '').length < 7) {
          flag(field, 'Please enter a valid phone number.');
        } else if (field.hasAttribute('data-zip') && !/^\d{5}(-\d{4})?$/.test(value)) {
          flag(field, 'Please enter a 5-digit zip code.');
        } else if (field.minLength > 0 && value.length < field.minLength) {
          flag(field, 'Please add a little more detail (at least ' + field.minLength + ' characters).');
        }
      });

      step.querySelectorAll('fieldset[data-required-group]').forEach((group) => {
        clearError(group);
        if (!group.querySelector('input:checked')) {
          flag(group, 'Please choose at least one option.');
        }
      });

      const upload = step.querySelector('input[type="file"]');
      if (upload) {
        clearError(upload);
        const size = Array.from(upload.files || []).reduce((sum, f) => sum + f.size, 0);
        if (size > MAX_UPLOAD) flag(upload, 'That file is over 8 MB. Please choose a smaller file or send it to us separately.');
      }
      return firstBad;
    };

    const showStep = (index, scroll) => {
      current = Math.max(0, Math.min(steps.length - 1, index));
      steps.forEach((s, i) => s.classList.toggle('is-active', i === current));
      const last = current === steps.length - 1;
      btnBack.hidden = current === 0;
      btnNext.hidden = last;
      btnSubmit.hidden = !last;
      bar.style.width = (((current + 1) / steps.length) * 100) + '%';
      stepLabel.textContent = 'Step ' + (current + 1) + ' of ' + steps.length + ' \u2014 ' + (steps[current].dataset.stepTitle || '');
      note.textContent = '';
      if (scroll) {
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    };

    const focusEl = (el) => {
      const target = el.matches('fieldset') ? (el.querySelector('input') || el) : el;
      if (target && target.focus) target.focus({ preventScroll: false });
    };

    form.classList.add('is-wizard');
    showStep(0, false);

    form.addEventListener('input', (e) => { if (e.target.closest('.field-error')) clearError(e.target.closest('fieldset') || e.target); });
    form.addEventListener('change', (e) => {
      const grp = e.target.closest('fieldset.field-error');
      if (grp) clearError(grp);
      if (e.target.classList && e.target.classList.contains('field-error')) clearError(e.target);
    });

    btnBack.addEventListener('click', () => showStep(current - 1, true));
    btnNext.addEventListener('click', () => {
      const bad = validateStep(current);
      if (bad) {
        note.textContent = 'Please fix the highlighted fields and try again.';
        focusEl(bad);
        return;
      }
      showStep(current + 1, true);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      note.textContent = '';
      for (let i = 0; i < steps.length; i++) {
        const bad = validateStep(i);
        if (bad) {
          showStep(i, false);
          note.textContent = 'Please fix the highlighted fields and try again.';
          focusEl(bad);
          return;
        }
      }
      btnSubmit.disabled = true;
      const label = btnSubmit.textContent;
      btnSubmit.textContent = 'Sending\u2026';
      // multipart body so the optional attachment is delivered with the answers
      fetch('/', { method: 'POST', body: new FormData(form) })
        .then((res) => {
          if (!res.ok) throw new Error('Request failed: ' + res.status);
          form.reset();
          setDate();
          form.classList.add('is-sent');
          form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        })
        .catch(() => {
          note.textContent = 'Something went wrong sending your inquiry. Please email info@legacybuildsgroup.com or call +1 (313) 888-0875.';
        })
        .finally(() => {
          btnSubmit.disabled = false;
          btnSubmit.textContent = label;
        });
    });
  }

  /* ---- Shared footer (loaded once, injected on every page) ---- */
  const footerMount = document.getElementById('footer-mount');
  if (footerMount) {
    fetch('/footer.html')
      .then((res) => res.text())
      .then((html) => {
        footerMount.innerHTML = html;
        footerMount.querySelectorAll('.js-year').forEach((el) => {
          el.textContent = new Date().getFullYear();
        });
      })
      .catch(() => {
        footerMount.innerHTML = '<div id="footer-mount"></div>';
      });
  }
});
