/* ============================================================
   TECHSTAR ELECTRONICS — main.js
   Features:
   1. Navbar: scroll style + active link highlight
   2. Hamburger mobile menu
   3. Product search (frontend filter with dropdown)
   4. Scroll reveal (IntersectionObserver)
   5. Countdown timer (3 days from now)
   6. Add to Cart (toast notification)
   7. Quick View modal
   8. Contact form validation
   9. Newsletter subscribe
   10. Back to top button
   11. Footer clock
   12. Wishlist heart toggle
============================================================ */

'use strict';

/* ── Products data for search ── */
const PRODUCTS = [
  { name: 'iPhone 15', brand: 'Apple',  price: '₹79,999',    icon: 'fa-mobile-screen-button' },
  { name: 'MacBook Air M3', brand: 'Apple', price: '₹1,14,900', icon: 'fa-laptop' },
  { name: 'Sony WH-1000XM5', brand: 'Sony', price: '₹19,990',  icon: 'fa-headphones' },
  { name: 'BoAt Wave Pro', brand: 'BoAt',  price: '₹2,499',    icon: 'fa-clock' },
  { name: 'Samsung Galaxy S24', brand: 'Samsung', price: '₹74,999', icon: 'fa-mobile-screen-button' },
  { name: 'iPad Air M2', brand: 'Apple', price: '₹59,900',    icon: 'fa-tablet-screen-button' },
  { name: 'JBL Charge 5', brand: 'JBL',  price: '₹12,999',    icon: 'fa-volume-high' },
  { name: 'OnePlus 12', brand: 'OnePlus', price: '₹64,999',   icon: 'fa-mobile-screen-button' },
];

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHamburger();
  initSearch();
  initScrollReveal();
  initCountdown();
  initContactForm();
  initBackToTop();
  initFooterClock();
  initWishlist();
});

/* ══════════════════════════════════════
   1. NAVBAR
══════════════════════════════════════ */
function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nl');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    // Scroll style
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    // Active link
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 130) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) link.classList.add('active');
    });
  }, { passive: true });

  // Close mobile menu on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      document.getElementById('navLinks').classList.remove('open');
      document.getElementById('hamburger').classList.remove('active');
      document.body.style.overflow = '';
    });
  });
}

/* ══════════════════════════════════════
   2. HAMBURGER
══════════════════════════════════════ */
function initHamburger() {
  const btn   = document.getElementById('hamburger');
  const links = document.getElementById('navLinks');

  btn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    btn.classList.toggle('active');
    document.body.style.overflow = open ? 'hidden' : '';
  });

  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove('open');
      btn.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
}

/* ══════════════════════════════════════
   3. PRODUCT SEARCH
══════════════════════════════════════ */
function initSearch() {
  const input    = document.getElementById('searchInput');
  const dropdown = document.getElementById('searchDropdown');
  if (!input || !dropdown) return;

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { dropdown.classList.remove('show'); dropdown.innerHTML = ''; return; }

    const results = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    );

    if (results.length === 0) {
      dropdown.innerHTML = `<div class="sd-item"><i class="fa-solid fa-triangle-exclamation"></i> No products found</div>`;
    } else {
      dropdown.innerHTML = results.map(p => `
        <div class="sd-item" onclick="selectProduct('${p.name}', '${p.price}')">
          <i class="fa-solid ${p.icon}"></i>
          <span><strong>${p.name}</strong> &nbsp;—&nbsp; ${p.price}</span>
        </div>
      `).join('');
    }
    dropdown.classList.add('show');
  });

  // Close dropdown on outside click
  document.addEventListener('click', e => {
    if (!document.getElementById('navSearch').contains(e.target)) {
      dropdown.classList.remove('show');
    }
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') { dropdown.classList.remove('show'); input.value = ''; }
  });
}

window.selectProduct = function(name, price) {
  document.getElementById('searchInput').value = name;
  document.getElementById('searchDropdown').classList.remove('show');
  quickView(name, price);
};

/* ══════════════════════════════════════
   4. SCROLL REVEAL
══════════════════════════════════════ */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  if (!els.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  els.forEach(el => io.observe(el));
}

/* ══════════════════════════════════════
   5. COUNTDOWN TIMER (3 days from now)
══════════════════════════════════════ */
function initCountdown() {
  const daysEl  = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl  = document.getElementById('cd-mins');
  const secsEl  = document.getElementById('cd-secs');
  if (!daysEl) return;

  // Set target = 3 days from now; persist in sessionStorage
  let target = sessionStorage.getItem('ts_countdown_end');
  if (!target) {
    const t = Date.now() + 3 * 24 * 60 * 60 * 1000;
    sessionStorage.setItem('ts_countdown_end', t);
    target = t;
  }
  target = parseInt(target, 10);

  function pad(n) { return String(n).padStart(2, '0'); }

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      daysEl.textContent = hoursEl.textContent = minsEl.textContent = secsEl.textContent = '00';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    daysEl.textContent  = pad(d);
    hoursEl.textContent = pad(h);
    minsEl.textContent  = pad(m);
    secsEl.textContent  = pad(s);
  }

  tick();
  setInterval(tick, 1000);
}

/* ══════════════════════════════════════
   6. ADD TO CART
══════════════════════════════════════ */
window.addToCart = function(name, price) {
  const toast   = document.getElementById('cartToast');
  const toastMsg = document.getElementById('cartToastMsg');
  if (!toast) return;

  toastMsg.textContent = `${name} added to cart!`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
};

/* ══════════════════════════════════════
   7. QUICK VIEW MODAL
══════════════════════════════════════ */
window.quickView = function(name, price) {
  document.getElementById('modalTitle').textContent = name;
  document.getElementById('modalPrice').textContent = price;
  document.getElementById('modalOverlay').classList.add('show');
  document.body.style.overflow = 'hidden';
};

window.closeModal = function() {
  document.getElementById('modalOverlay').classList.remove('show');
  document.body.style.overflow = '';
};

document.getElementById('modalOverlay').addEventListener('click', e => {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

/* ══════════════════════════════════════
   8. CONTACT FORM VALIDATION
══════════════════════════════════════ */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = [
    { id: 'cfName',    errId: 'cfNameErr',  test: v => v.trim().length >= 3,   msg: 'Name must be at least 3 characters.' },
    { id: 'cfEmail',   errId: 'cfEmailErr', test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), msg: 'Enter a valid email address.' },
    { id: 'cfPhone',   errId: 'cfPhoneErr', test: v => /^[+\d\s\-()]{7,15}$/.test(v.trim()), msg: 'Enter a valid phone number.' },
    { id: 'cfMessage', errId: 'cfMsgErr',   test: v => v.trim().length >= 10,  msg: 'Message must be at least 10 characters.' },
  ];

  // Live validation
  fields.forEach(({ id, errId, test, msg }) => {
    const el  = document.getElementById(id);
    const err = document.getElementById(errId);
    if (!el) return;
    el.addEventListener('blur', () => {
      if (!test(el.value)) { el.classList.add('error'); err.textContent = msg; }
      else { el.classList.remove('error'); err.textContent = ''; }
    });
    el.addEventListener('input', () => {
      if (test(el.value)) { el.classList.remove('error'); err.textContent = ''; }
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    fields.forEach(({ id, errId, test, msg }) => {
      const el  = document.getElementById(id);
      const err = document.getElementById(errId);
      if (!el) return;
      if (!test(el.value)) {
        el.classList.add('error'); err.textContent = msg; valid = false;
      } else {
        el.classList.remove('error'); err.textContent = '';
      }
    });

    if (!valid) {
      const firstErr = form.querySelector('.error');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const btn = document.getElementById('cfSubmit');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending…';

    setTimeout(() => {
      form.style.display = 'none';
      const succ = document.getElementById('cfSuccess');
      succ.classList.add('show');
      succ.style.display = 'block';
    }, 1400);
  });
}

/* ══════════════════════════════════════
   9. NEWSLETTER
══════════════════════════════════════ */
window.subscribeNewsletter = function() {
  const input = document.getElementById('nlEmail');
  if (!input) return;
  const email = input.value.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    input.style.borderColor = '#ef4444';
    input.placeholder = 'Enter a valid email!';
    setTimeout(() => {
      input.style.borderColor = '';
      input.placeholder = 'Enter your email';
    }, 2500);
    return;
  }

  input.value = '';
  input.placeholder = '✓ Subscribed! Thank you.';
  input.style.borderColor = '#22c55e';
  setTimeout(() => {
    input.style.borderColor = '';
    input.placeholder = 'Enter your email';
  }, 3500);
};

/* ══════════════════════════════════════
   10. BACK TO TOP
══════════════════════════════════════ */
function initBackToTop() {
  const btn = document.getElementById('backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 350);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ══════════════════════════════════════
   11. FOOTER CLOCK
══════════════════════════════════════ */
function initFooterClock() {
  const yr   = document.getElementById('fyear');
  const time = document.getElementById('fbTime');
  if (yr) yr.textContent = new Date().getFullYear();

  function tick() {
    if (!time) return;
    const now = new Date();
    time.textContent = now.toLocaleString('en-IN', {
      weekday: 'short', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: true, timeZone: 'Asia/Kolkata'
    }) + ' IST';
  }
  tick();
  setInterval(tick, 1000);
}

/* ══════════════════════════════════════
   12. WISHLIST HEART TOGGLE
══════════════════════════════════════ */
function initWishlist() {
  document.querySelectorAll('.prod-action-btn[title="Wishlist"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const icon = btn.querySelector('i');
      const isWished = icon.classList.contains('fa-solid');
      icon.classList.toggle('fa-regular', isWished);
      icon.classList.toggle('fa-solid',   !isWished);
      icon.style.color = isWished ? '' : '#ef4444';

      // Mini toast
      const toast   = document.getElementById('cartToast');
      const toastMsg = document.getElementById('cartToastMsg');
      if (toast) {
        toast.style.background = isWished ? '' : '#ef4444';
        toastMsg.textContent   = isWished ? 'Removed from wishlist' : '❤ Added to wishlist!';
        toast.classList.add('show');
        setTimeout(() => {
          toast.classList.remove('show');
          toast.style.background = '';
        }, 2500);
      }
    });
  });
}