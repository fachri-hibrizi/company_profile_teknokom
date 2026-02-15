
// ===== GLOBAL VARIABLES =====
const navbar = document.querySelector('header');
const navLinks = document.querySelectorAll('.nav-link');
const indicator = document.getElementById('navIndicator');
const sections = document.querySelectorAll('section');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

let activeLink = null;
let isAutoScrolling = false;

// ===== PAGE LOADER =====
(() => {
  const loader = document.getElementById('pageLoader');
  const percent = document.getElementById('loaderPercent');
  const bar = document.getElementById('loaderBar');

  let p = 0;
  let speed = 18;

  document.body.classList.add('overflow-hidden');

  const tick = setInterval(() => {
    p += Math.random() * 4;
    if (p > 100) p = 100;

    percent.textContent = Math.floor(p);
    bar.style.width = p + '%';

    // Slow near end (realistic)
    if (p > 80) speed = 45;

    if (p >= 100) {
      clearInterval(tick);

      setTimeout(() => {
        loader.classList.add(
          'transition-all',
          'duration-1000',
          'opacity-0',
          'scale-110',
          'blur-xl'
        );

        document.body.classList.remove('overflow-hidden');

        setTimeout(() => loader.remove(), 1100);
      }, 500);
    }
  }, speed);
})();

// ===== MOBILE MENU TOGGLE =====
if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
    mobileMenuBtn.textContent = mobileMenu.classList.contains('active') ? '✕' : '☰';
  });

  // Close mobile menu when clicking a link
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('active');
      mobileMenuBtn.textContent = '☰';
    });
  });
}

// ===== NAVIGATION INDICATOR =====
function moveIndicator(el) {
  if (!el || isAutoScrolling || window.innerWidth < 768) return;

  const rect = el.getBoundingClientRect();
  const parentRect = el.parentElement.getBoundingClientRect();
  const extra = 18;

  indicator.style.width = rect.width + extra + 'px';
  indicator.style.left = rect.left - parentRect.left - extra / 2 + 'px';

  indicator.style.transform = 'scaleX(1.08)';
  setTimeout(() => {
    indicator.style.transform = 'scaleX(1)';
  }, 220);
}

function setActiveLink(link, fromObserver = false) {
  if (!link) return;
  if (fromObserver && isAutoScrolling) return;

  navLinks.forEach(l => l.classList.remove('active'));
  link.classList.add('active');
  activeLink = link;
  moveIndicator(link);
}

// Nav link hover effects
navLinks.forEach(link => {
  link.addEventListener('mouseenter', () => moveIndicator(link));
  link.addEventListener('mouseleave', () => {
    if (activeLink) moveIndicator(activeLink);
  });
  link.addEventListener('click', () => setActiveLink(link));
});

// ===== SECTION OBSERVER (Auto-update active nav link) =====
const sectionObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (link) setActiveLink(link, true);
    });
  },
  { threshold: 0.6 }
);

sections.forEach(sec => sectionObserver.observe(sec));

// Set initial active link
window.addEventListener('load', () => {
  const initial = document.querySelector('.nav-link[href="#dashboard"]') || navLinks[0];
  setActiveLink(initial);
});

// ===== REVEAL ANIMATION =====
const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  },
  { threshold: 0.3 }
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ===== SMOOTH SCROLL WITH ELASTIC EASING =====
function smoothScrollAppleElastic(targetY, duration = 1600) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  let startTime = null;

  function easeAppleElastic(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return t === 1 ? 1 : 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function animate(time) {
    if (!startTime) startTime = time;
    const elapsed = time - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeAppleElastic(progress);

    window.scrollTo(0, startY + distance * eased);

    if (elapsed < duration) requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

// Apply smooth scroll to nav links
navLinks.forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href');
    if (!id.startsWith('#')) return;

    e.preventDefault();
    isAutoScrolling = true;
    setActiveLink(link);

    const target = document.querySelector(id);
    if (!target) return;

    const offset = target.getBoundingClientRect().top + window.scrollY - 8;
    smoothScrollAppleElastic(offset);

    setTimeout(() => {
      isAutoScrolling = false;
      moveIndicator(activeLink);
    }, 1700);
  });
});

// Apply smooth scroll to mobile nav links
mobileNavLinks.forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href');
    if (!id.startsWith('#')) return;

    e.preventDefault();
    const target = document.querySelector(id);
    if (!target) return;

    const offset = target.getBoundingClientRect().top + window.scrollY - 8;
    smoothScrollAppleElastic(offset);
  });
});

// ===== NAVBAR THEME SWITCH =====
const NAV_HEIGHT = 96;

const themeObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      if (entry.target.classList.contains('section-light')) {
        navbar.classList.add('nav-dark');
        navbar.classList.remove('nav-light');
      } else {
        navbar.classList.add('nav-light');
        navbar.classList.remove('nav-dark');
      }
    });
  },
  {
    threshold: 0,
    rootMargin: `-${NAV_HEIGHT}px 0px -${window.innerHeight - NAV_HEIGHT}px 0px`
  }
);

sections.forEach(sec => themeObserver.observe(sec));

// ===== MAGNETIC EFFECT =====
document.querySelectorAll('.magnetic').forEach(el => {
  el.addEventListener('mousemove', e => {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    el.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
  });

  el.addEventListener('mouseleave', () => {
    el.style.transform = 'translate(0,0)';
  });
});

// ===== CUSTOM CURSOR ENGINE =====
(() => {
  if (window.innerWidth < 768) return; // Skip on mobile

  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  const text = document.querySelector('.cursor-text');

  if (!dot || !ring || !text) return;

  let mx = innerWidth / 2,
    my = innerHeight / 2;
  let rx = mx,
    ry = my;
  let px = mx,
    py = my;
  let vx = 0,
    vy = 0;
  let isCTA = false;

  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    vx = mx - px;
    vy = my - py;
    px = mx;
    py = my;

    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  });

  (function loop() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;

    let scale = 1;
    if (!isCTA) {
      scale += Math.min(Math.hypot(vx, vy) * 0.015, 0.35);
    }

    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    ring.style.transform = `translate(-50%,-50%) scale(${scale})`;

    text.style.left = rx + 'px';
    text.style.top = ry + 'px';

    requestAnimationFrame(loop);
  })();

  // Hover effects
  document.querySelectorAll('a:not(.cursor-cta),button,.magnetic').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  // Text cursor
  document.querySelectorAll('[data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => {
      text.textContent = el.dataset.cursor;
      document.body.classList.add('cursor-show-text');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-show-text');
    });
  });

  // CTA cursor
  document.querySelectorAll('.cursor-cta').forEach(el => {
    el.addEventListener('mouseenter', () => {
      isCTA = true;
      vx = vy = 0;
      ring.style.width = '96px';
      ring.style.height = '42px';
      ring.style.border = '1px solid #fff';
      ring.style.background = 'rgba(255,255,255,.9)';
      ring.style.boxShadow = '0 10px 40px rgba(255,255,255,.45)';
      text.textContent = 'CLICK';
      text.style.color = '#0B1F3B';
      document.body.classList.add('cursor-show-text');
    });

    el.addEventListener('mouseleave', () => {
      isCTA = false;
      ring.style.width = '44px';
      ring.style.height = '44px';
      ring.style.border = '1px solid rgba(46,95,148,.45)';
      ring.style.background = 'transparent';
      ring.style.boxShadow = 'none';
      document.body.classList.remove('cursor-show-text');
    });
  });
})();

// ===== CURSOR AUTO COLOR (Context Based) =====
(() => {
  if (window.innerWidth < 768) return; // Skip on mobile

  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');

  if (!dot || !ring) return;

  function resolveCursorBg(el) {
    let depth = 0;

    while (el && el !== document.body && depth < 10) {
      if (el.dataset && el.dataset.cursorBg) {
        return el.dataset.cursorBg;
      }
      el = el.parentElement;
      depth++;
    }
    return null;
  }

  window.addEventListener('mousemove', e => {
    let el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el) return;

    const mode = resolveCursorBg(el);

    if (mode === 'dark') {
      dot.style.background = '#F8FAFC';
      ring.style.borderColor = '#F8FAFC';
    } else if (mode === 'light') {
      dot.style.background = '#0B1F3B';
      ring.style.borderColor = '#0B1F3B';
    }
  });
})();

// ===== SOLUTION SECTION ANIMATION =====
(() => {
  const items = document.querySelectorAll('.solution-item');
  const section = document.querySelector('.solution-section');

  if (!section || items.length === 0) return;

  let played = false;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !played) {
          played = true;

          items.forEach((item, i) => {
            setTimeout(() => {
              item.classList.add('active');
            }, i * 260);
          });

          observer.disconnect();
        }
      });
    },
    { threshold: 0.4 }
  );

  observer.observe(section);
})();

// ===== CLIENT LOGO ANIMATION =====
(() => {
  const logos = document.querySelectorAll('.client-logo');
  if (logos.length === 0) return;

  let current = 0;

  function highlightLogo(index) {
    logos.forEach(logo => logo.classList.remove('active'));
    if (logos[index]) {
      logos[index].classList.add('active');
    }
  }

  highlightLogo(current);

  setInterval(() => {
    current = (current + 1) % logos.length;
    highlightLogo(current);
  }, 800);
})();

// ===== REVEAL ANIMATIONS FOR CONTACT SECTION =====
const revealLeftObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateX(0)';
      }
    });
  },
  { threshold: 0.3 }
);

const revealRightObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateX(0)';
      }
    });
  },
  { threshold: 0.3 }
);

document.querySelectorAll('.reveal-left').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateX(-50px)';
  el.style.transition = 'all 1s cubic-bezier(0.22, 1, 0.36, 1)';
  revealLeftObserver.observe(el);
});

document.querySelectorAll('.reveal-right').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateX(50px)';
  el.style.transition = 'all 1s cubic-bezier(0.22, 1, 0.36, 1)';
  revealRightObserver.observe(el);
});

// ===== CONSOLE SIGNATURE =====
console.log(
  '%c🔐 TEKNOKOM MSSP',
  'font-size: 24px; font-weight: bold; color: #2E5F94;'
);
console.log(
  '%cSecure. Professional. Reliable.',
  'font-size: 14px; color: #0B1F3B;'
);
console.log('%c© 2025 PT. Mahaka Teknokom Solusindo', 'font-size: 12px; color: #64748b;');


/* ===== MOBILE MENU LOGIC ===== */
(() => {
  const btn = document.getElementById('mobileMenuBtn');
  const overlay = document.getElementById('mobileMenuOverlay');
  const bar1 = document.getElementById('bar1');
  const bar2 = document.getElementById('bar2');
  const bar3 = document.getElementById('bar3');
  const links = document.querySelectorAll('.mobile-link');
  let isOpen = false;

  function toggleMenu() {
    isOpen = !isOpen;
    
    if (isOpen) {
      // Buka Menu
      overlay.classList.remove('opacity-0', 'pointer-events-none');
      overlay.classList.add('opacity-100', 'pointer-events-auto');
      
      // Animasi Hamburger jadi X
      bar1.classList.add('rotate-45', 'translate-y-2');
      bar2.classList.add('opacity-0');
      bar3.classList.add('-rotate-45', '-translate-y-2');
      
      // Animasi Link Muncul
      links.forEach(link => {
        link.classList.remove('translate-y-10', 'opacity-0');
      });

      // Ubah warna text tombol jadi putih agar kontras dengan bg menu
      btn.style.color = 'white';

    } else {
      // Tutup Menu
      overlay.classList.remove('opacity-100', 'pointer-events-auto');
      overlay.classList.add('opacity-0', 'pointer-events-none');
      
      // Animasi X jadi Hamburger
      bar1.classList.remove('rotate-45', 'translate-y-2');
      bar2.classList.remove('opacity-0');
      bar3.classList.remove('-rotate-45', '-translate-y-2');
      
      // Reset Link
      links.forEach(link => {
        link.classList.add('translate-y-10', 'opacity-0');
      });

      // Kembalikan warna tombol (kosongkan agar ikut parent CSS)
      btn.style.color = ''; 
    }
  }

  btn.addEventListener('click', toggleMenu);

  // Tutup menu saat link diklik
  links.forEach(link => {
    link.addEventListener('click', toggleMenu);
  });
})();
