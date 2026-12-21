/* ================================================
   MY SKIN MY HEALTH — Main JS v2
   ================================================ */

// --- Mobile menu ---
const menuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const navEl = document.querySelector('.site-nav');
if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    if (navEl) {
      navEl.classList.toggle('menu-open', open);
    }
    menuBtn.innerHTML = open ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
  });
}

// --- Nav scroll behavior ---
const nav = document.querySelector('.site-nav');
if (nav) {
  const onDark = nav.classList.contains('on-dark');
  const updateNav = () => {
    const scrolled = window.scrollY > 60;
    nav.classList.toggle('scrolled', scrolled);
  };
  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });
}

// --- Scroll reveal ---
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
if (revealEls.length) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));
}

// --- Counter animation ---
const counters = document.querySelectorAll('[data-count]');
if (counters.length) {
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals) : 0;
      const useComma = el.dataset.format === 'comma';
      const duration = 1600;
      const start = performance.now();
      const formatNum = n => {
        if (decimals) return n.toFixed(decimals);
        const rounded = Math.round(n);
        return useComma ? rounded.toLocaleString('en-US') : String(rounded);
      };
      const run = now => {
        const p = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        const val = p >= 1 ? target : ease * target;
        el.textContent = prefix + formatNum(val) + suffix;
        if (p < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
      countIO.unobserve(el);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });
  counters.forEach(el => countIO.observe(el));
}

// --- Accordion (FAQ and others) ---
document.querySelectorAll('[data-accordion-trigger]').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const id = trigger.dataset.accordionTrigger;
    const panel = document.getElementById(id);
    const isOpen = trigger.classList.contains('accordion-open');

    // close all
    document.querySelectorAll('[data-accordion-trigger]').forEach(t => {
      t.classList.remove('accordion-open');
      const p = document.getElementById(t.dataset.accordionTrigger);
      if (p) { p.classList.remove('open'); p.style.maxHeight = '0'; }
      const icon = t.querySelector('span:last-child');
      if (icon) icon.style.transform = '';
    });

    if (!isOpen && panel) {
      trigger.classList.add('accordion-open');
      panel.classList.add('open');
      panel.style.maxHeight = panel.scrollHeight + 'px';
      const icon = trigger.querySelector('span:last-child');
      if (icon) icon.style.transform = 'rotate(45deg)';
    }
  });
});

// --- Gallery / service filter ---
window.filterItems = function(category, groupSelector, btnSelector) {
  const items = document.querySelectorAll(groupSelector || '[data-category]');
  const btns  = document.querySelectorAll(btnSelector  || '[data-filter]');

  btns.forEach(b => b.classList.toggle('active', b.dataset.filter === category));

  items.forEach(item => {
    const match = category === 'all' || (item.dataset.category && item.dataset.category.split(' ').includes(category));
    item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    if (match) {
      item.classList.remove('hidden-item');
      item.style.display = '';
      requestAnimationFrame(() => { item.style.opacity = '1'; item.style.transform = ''; });
    } else {
      item.style.opacity = '0';
      item.style.transform = 'scale(0.96)';
      setTimeout(() => {
        if (!item.classList.contains('hidden-item')) {
          item.classList.add('hidden-item');
        }
      }, 300);
    }
  });
};

// --- Contact form (opens WhatsApp) ---
const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok  = document.getElementById('form-success');
    const err = document.getElementById('form-error');
    if (ok) ok.classList.add('hidden');
    if (err) err.classList.add('hidden');

    const name = (form.querySelector('#name')?.value || '').trim();
    const phone = (form.querySelector('#phone')?.value || '').trim();
    const service = (form.querySelector('#service')?.value || '').trim();
    const message = (form.querySelector('#message')?.value || '').trim();

    const parts = ["Hi My Skin My Health, I'd like to book a consultation with Dr Pallavi Rathi."];
    if (name) parts.push(`Name: ${name}`);
    if (phone) parts.push(`Phone: ${phone}`);
    if (service) parts.push(`Concern: ${service}`);
    if (message) parts.push(`Note: ${message}`);

    const waUrl = `https://wa.me/918422990990?text=${encodeURIComponent(parts.join(' | '))}`;
    window.open(waUrl, '_blank', 'noopener');
    if (ok) ok.classList.remove('hidden');
  });
}

// --- Lightbox ---
const lbItems = document.querySelectorAll('[data-lb]');
if (lbItems.length) {
  const lb = document.createElement('div');
  lb.id = 'lb';
  lb.style.cssText = 'position:fixed;inset:0;z-index:999;background:oklch(10% 0.01 28 / 0.92);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity 0.3s ease;';
  lb.innerHTML = `<button id="lb-close" style="position:absolute;top:1.5rem;right:1.5rem;font-size:1.5rem;color:#fff;background:none;border:none;cursor:pointer;"><i class="fas fa-times"></i></button><div id="lb-inner" style="max-width:800px;width:90%;border-radius:4px;overflow:hidden;"></div>`;
  document.body.appendChild(lb);

  const open = el => {
    document.getElementById('lb-inner').innerHTML = el.cloneNode(true).outerHTML;
    lb.style.opacity = '1'; lb.style.pointerEvents = '';
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    lb.style.opacity = '0'; lb.style.pointerEvents = 'none';
    document.body.style.overflow = '';
  };

  lbItems.forEach(el => { el.style.cursor = 'pointer'; el.addEventListener('click', () => open(el)); });
  document.getElementById('lb-close').addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

// --- Testimonials Stack ---
const track = document.getElementById('testimonials-track');
const slides = document.querySelectorAll('.testimonial-slide');
const prevBtn = document.getElementById('prev-testimonial');
const nextBtn = document.getElementById('next-testimonial');
const dotsContainer = document.getElementById('slider-dots');

if (track && slides.length) {
  let currentIndex = 0;
  const totalSlides = slides.length;

  const updateStack = () => {
    slides.forEach((slide, idx) => {
      // Clean classes
      slide.classList.remove('active-card', 'middle-card', 'bottom-card', 'hidden-card', 'dismissed');

      if (idx < currentIndex) {
        // Angled dismissal transition
        slide.classList.add('dismissed');
      } else if (idx === currentIndex) {
        // Active top card
        slide.classList.add('active-card');
      } else if (idx === currentIndex + 1) {
        // Second card (tilted next card)
        slide.classList.add('middle-card');
      } else {
        // Hidden cards
        slide.classList.add('hidden-card');
      }
    });

    // Handle dots
    const dots = document.querySelectorAll('.slider-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentIndex);
    });

    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex === totalSlides - 1;
  };

  const createDots = () => {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('div');
      dot.className = `slider-dot ${i === currentIndex ? 'active' : ''}`;
      dot.addEventListener('click', () => {
        currentIndex = i;
        updateStack();
      });
      dotsContainer.appendChild(dot);
    }
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex--;
        updateStack();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentIndex < totalSlides - 1) {
        currentIndex++;
        updateStack();
      }
    });
  }

  // Swipe support for cards stack
  let startX = 0;
  let isDragging = false;
  track.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });

  track.addEventListener('touchmove', e => {
    if (!isDragging) return;
    const diffX = e.touches[0].clientX - startX;
    if (Math.abs(diffX) > 60) {
      if (diffX > 0) {
        if (currentIndex > 0) {
          currentIndex--;
          updateStack();
        }
      } else {
        if (currentIndex < totalSlides - 1) {
          currentIndex++;
          updateStack();
        }
      }
      isDragging = false;
    }
  }, { passive: true });

  track.addEventListener('touchend', () => {
    isDragging = false;
  });

  // Slide click behavior: clicking the tilted next card advances the stack
  slides.forEach((slide, idx) => {
    slide.addEventListener('click', () => {
      if (idx === currentIndex + 1) {
        currentIndex = idx;
        updateStack();
      }
    });
  });

  // Init
  createDots();
  updateStack();
}

// --- Smooth Scroll-Linked Organic Blob Morphing & Parallax for Hero ---
const heroEl = document.querySelector('.hero-animated-bg');
if (heroEl) {
  const blob = heroEl.querySelector('.hero-blob');
  const heroContent = heroEl.querySelector('.hero-content-parallax');

  let targetScrollPct = 0;
  let currentScrollPct = 0;
  let targetScrollY = 0;
  let currentScrollY = 0;

  window.addEventListener('scroll', () => {
    const threshold = window.innerHeight || 800;
    targetScrollPct = Math.min(window.scrollY / threshold, 1);
    targetScrollY = window.scrollY;
  }, { passive: true });

  const smoothGradientUpdate = () => {
    // Linear interpolation (lerp) for buttery smooth transition
    const diffPct = targetScrollPct - currentScrollPct;
    currentScrollPct += diffPct * 0.035; // slow catch-up feel

    const diffY = targetScrollY - currentScrollY;
    currentScrollY += diffY * 0.035;

    const time = performance.now() * 0.001; // time in seconds

    // Apply scroll percent custom property for any CSS fallback
    heroEl.style.setProperty('--scroll-pct', currentScrollPct.toFixed(4));

    if (blob) {
      // Dynamic morphing border-radius using time-based jiggle + scroll-based offsets
      const offsetA = Math.sin(time * 0.5 + currentScrollPct * 3) * 12;
      const offsetB = Math.cos(time * 0.6 - currentScrollPct * 2.5) * 14;
      const offsetC = Math.sin(time * 0.7 + currentScrollPct * 3.5) * 10;
      const offsetD = Math.cos(time * 0.4 + currentScrollPct * 2) * 13;
      
      const offsetE = Math.sin(time * 0.3 - currentScrollPct * 3) * 11;
      const offsetF = Math.cos(time * 0.8 + currentScrollPct * 4) * 12;
      const offsetG = Math.sin(time * 0.5 + currentScrollPct * 2) * 15;
      const offsetH = Math.cos(time * 0.6 - currentScrollPct * 3.5) * 13;

      const a = 50 + offsetA;
      const b = 50 + offsetB;
      const c = 50 + offsetC;
      const d = 50 + offsetD;
      
      const e = 50 + offsetE;
      const f = 50 + offsetF;
      const g = 50 + offsetG;
      const h = 50 + offsetH;

      blob.style.borderRadius = `${a.toFixed(2)}% ${(100 - a).toFixed(2)}% ${b.toFixed(2)}% ${(100 - b).toFixed(2)}% / ${e.toFixed(2)}% ${f.toFixed(2)}% ${g.toFixed(2)}% ${h.toFixed(2)}%`;
      
      // Parallax translation (translateY is slower than scroll) + rotate + time-based floating
      const yVal = currentScrollY * 0.45 + Math.sin(time * 0.4) * 15;
      const xVal = currentScrollPct * 40 + Math.cos(time * 0.3) * 15;
      const rotVal = currentScrollPct * 45 + time * 3.5; // continuous slow rotation
      blob.style.transform = `translate3d(calc(-50% + ${xVal.toFixed(2)}px), calc(-50% + ${yVal.toFixed(2)}px), 0) rotate(${rotVal.toFixed(2)}deg)`;
    }

    if (heroContent) {
      // Parallax translation for the text content to make it scroll out slower (reduced scroll speed)
      const contentY = currentScrollY * 0.28;
      // Keep opacity fading out slightly as it scrolls down
      const opacityVal = Math.max(1 - currentScrollPct * 1.5, 0);
      heroContent.style.transform = `translate3d(0, ${contentY.toFixed(2)}px, 0)`;
      heroContent.style.opacity = opacityVal.toFixed(3);
    }

    requestAnimationFrame(smoothGradientUpdate);
  };

  // Start loop
  smoothGradientUpdate();
}

