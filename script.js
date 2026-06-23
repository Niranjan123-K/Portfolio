/* ─────────────────────────────────────────
   NIRANJAN PORTFOLIO — script.js
───────────────────────────────────────── */

// ─── LOADER ───────────────────────────────
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    loader.classList.add('hidden');
    document.body.style.overflow = 'auto';
    initReveal();
  }, 2000);
});

document.body.style.overflow = 'hidden';


// ─── CUSTOM CURSOR + TRAIL ────────────────
const cursorDot = document.getElementById('cursorDot');
const canvas    = document.getElementById('cursorTrail');
const ctx       = canvas.getContext('2d');

let mouseX = -100, mouseY = -100;
const trail = [];
const MAX_TRAIL = 28;

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';

  trail.push({ x: mouseX, y: mouseY, life: 1.0 });
  if (trail.length > MAX_TRAIL) trail.shift();
});

function drawTrail() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < trail.length; i++) {
    const p = trail[i];
    p.life -= 0.04;

    const size   = (i / trail.length) * 5 * p.life;
    const alpha  = p.life * 0.5;

    if (size <= 0 || alpha <= 0) continue;

    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0.1, size), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(201, 168, 76, ${alpha})`;
    ctx.fill();
  }

  // Clean dead particles
  for (let i = trail.length - 1; i >= 0; i--) {
    if (trail[i].life <= 0) trail.splice(i, 1);
  }

  requestAnimationFrame(drawTrail);
}
drawTrail();


// ─── NAV SCROLL STATE ─────────────────────
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});


// ─── SCROLL REVEAL ───────────────────────
function initReveal() {
  const revealEls = document.querySelectorAll(
    '.manifesto-inner, .work-header, .craft-inner, ' +
    '.contact-label, .contact-headline, .contact-body'
  );
  revealEls.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));
}


// ─── HORIZONTAL DRAG SCROLL ──────────────
const track = document.getElementById('workTrack');
let isDragging = false;
let startX, scrollLeft;

track.addEventListener('mousedown', (e) => {
  isDragging = true;
  startX     = e.pageX - track.offsetLeft;
  scrollLeft = track.scrollLeft;
  track.style.cursor = 'grabbing';
});

track.addEventListener('mouseleave', () => {
  isDragging = false;
  track.style.cursor = 'grab';
});

track.addEventListener('mouseup', () => {
  isDragging = false;
  track.style.cursor = 'grab';
});

track.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  e.preventDefault();
  const x    = e.pageX - track.offsetLeft;
  const walk = (x - startX) * 1.4;
  track.scrollLeft = scrollLeft - walk;
});

// Touch support
track.addEventListener('touchstart', (e) => {
  startX     = e.touches[0].pageX - track.offsetLeft;
  scrollLeft = track.scrollLeft;
}, { passive: true });

track.addEventListener('touchmove', (e) => {
  const x    = e.touches[0].pageX - track.offsetLeft;
  const walk = (x - startX) * 1.4;
  track.scrollLeft = scrollLeft - walk;
}, { passive: true });


// ─── MANIFESTO WORD ANIMATION ────────────
function animateManifesto() {
  const quote = document.querySelector('.manifesto-quote p');
  if (!quote) return;

  const text  = quote.innerHTML;
  const words = text.split(/(\s+|<br\/>)/);

  quote.innerHTML = words
    .map(word => {
      if (word.match(/\s+/) || word === '<br/>') return word;
      return `<span class="mw" style="display:inline-block;overflow:hidden;">
                <span class="mw-inner" style="display:inline-block;transform:translateY(100%);transition:transform 0.7s cubic-bezier(0.19,1,0.22,1);">${word}</span>
              </span>`;
    })
    .join('');
}

const manifestoObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const words = entry.target.querySelectorAll('.mw-inner');
      words.forEach((word, i) => {
        word.style.transitionDelay = `${i * 0.04}s`;
        word.style.transform = 'translateY(0)';
      });
      manifestoObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

window.addEventListener('load', () => {
  setTimeout(() => {
    animateManifesto();
    const quote = document.querySelector('.manifesto-quote p');
    if (quote) manifestoObserver.observe(document.querySelector('.manifesto'));
  }, 2100);
});


// ─── PROJECT CARD HOVER TILT ──────────────
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect   = card.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / rect.width;
    const dy     = (e.clientY - cy) / rect.height;
    card.style.transform = `perspective(1000px) rotateY(${dx * 5}deg) rotateX(${-dy * 5}deg) translateZ(6px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.6s cubic-bezier(0.19,1,0.22,1)';
  });

  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.15s ease, border-color 0.4s';
  });
});


// ─── NAV LINK SMOOTH SCROLL ───────────────
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = link.getAttribute('href');
    if (target && target.startsWith('#')) {
      e.preventDefault();
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});


// ─── FORM SUBMIT ─────────────────────────
function handleFormSubmit(e) {
  e.preventDefault();
  const btn  = e.target.querySelector('.cf-submit');
  const text = btn.querySelector('.cfs-text');
  const orig = text.textContent;

  text.textContent = 'Sent ✓';
  btn.style.background = 'rgba(74, 222, 128, 0.1)';
  btn.style.borderColor = 'rgba(74, 222, 128, 0.5)';
  btn.style.color = '#4ade80';

  setTimeout(() => {
    text.textContent = orig;
    btn.style.background = '';
    btn.style.borderColor = '';
    btn.style.color = '';
    e.target.reset();
  }, 3000);
}


// ─── AMBIENT PARALLAX ON HERO TEXT ───────
const heroDeco = document.querySelector('.hero-deco-text');
window.addEventListener('scroll', () => {
  if (!heroDeco) return;
  const y = window.scrollY;
  heroDeco.style.transform = `translateY(${y * 0.18}px)`;
});


// ─── SKILL ITEMS STAGGER REVEAL ──────────
const craftObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const items = entry.target.querySelectorAll('.ci-item');
      items.forEach((item, i) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(10px)';
        item.style.transition = `opacity 0.5s ease ${i * 0.05}s, transform 0.5s ease ${i * 0.05}s`;
        requestAnimationFrame(() => {
          item.style.opacity = '1';
          item.style.transform = 'translateY(0)';
        });
      });
      craftObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

window.addEventListener('load', () => {
  setTimeout(() => {
    const craftSection = document.querySelector('.craft-inventory');
    if (craftSection) craftObserver.observe(craftSection);
  }, 2100);
});