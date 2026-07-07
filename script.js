// Show the loader briefly before revealing the page.
window.addEventListener("load", () => {
  const loader = document.querySelector(".loader");
  if (loader) {
    loader.classList.add("is-hidden");
    setTimeout(() => loader.remove(), 400);
  }
});

// Scroll progress indicator.
const progressBar = document.querySelector(".scroll-progress");
const updateProgress = () => {
  const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrolled = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
  if (progressBar) {
    progressBar.style.width = `${scrolled}%`;
  }
};

window.addEventListener("scroll", updateProgress);
window.addEventListener("load", updateProgress);

// Reveal elements on scroll.
const revealElements = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealElements.forEach((element) => revealObserver.observe(element));

// Animate counters when visible.
const counters = document.querySelectorAll(".counter");
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const counter = entry.target;
      const target = Number(counter.dataset.target || 0);
      const duration = 1400;
      const startTime = performance.now();

      const step = (time) => {
        const progress = Math.min((time - startTime) / duration, 1);
        const value = Math.floor(progress * target);
        counter.textContent = `${value}${target >= 1000 ? "+" : "+"}`;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          counter.textContent = `${target}+`;
        }
      };

      requestAnimationFrame(step);
      counterObserver.unobserve(counter);
    });
  },
  { threshold: 0.7 }
);

counters.forEach((counter) => counterObserver.observe(counter));

// Theme toggle with saved preference.
const themeToggle = document.querySelector(".theme-toggle");
const currentTheme = localStorage.getItem("theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
document.body.setAttribute("data-theme", currentTheme);

if (themeToggle) {
  const icon = themeToggle.querySelector("i");
  if (icon) {
    icon.className = currentTheme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }

  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.body.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);

    if (icon) {
      icon.className = nextTheme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    }
  });
}

// Mobile navigation toggle.
const menuToggle = document.querySelector(".menu-toggle");
menuToggle?.addEventListener("click", () => {
  document.body.classList.toggle("menu-open");
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    document.body.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

// FAQ accordion.
document.querySelectorAll(".faq-item").forEach((item) => {
  item.querySelector(".faq-question")?.addEventListener("click", () => {
    const isOpen = item.classList.contains("active");
    document.querySelectorAll(".faq-item").forEach((entry) => entry.classList.remove("active"));
    if (!isOpen) item.classList.add("active");
  });
});

// Back to top button.
const backToTop = document.querySelector(".back-to-top");
backToTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("scroll", () => {
  if (backToTop) {
    backToTop.classList.toggle("show", window.scrollY > 600);
  }
});

// Smooth scroll for internal anchors.
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const targetId = anchor.getAttribute("href");
    const target = document.querySelector(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// Add floating "Buy Now" option to featured product cards.
const productCards = document.querySelectorAll('.product-card');
productCards.forEach((card) => {
  const buyBtn = card.querySelector('.product-body .btn-primary');
  if (!buyBtn) return;
  const overlayBtn = buyBtn.cloneNode(true);
  overlayBtn.classList.add('buy-now-overlay');
  overlayBtn.classList.remove('btn-secondary');
  card.appendChild(overlayBtn);
});

/* Simple premium carousel for gallery */
(function initCarousel(){
  const carousel = document.querySelector('.carousel');
  if (!carousel) return;

  const track = carousel.querySelector('.carousel-track');
  let slides = Array.from(track.querySelectorAll('.carousel-slide'));
  const prev = carousel.querySelector('.carousel-btn.prev');
  const next = carousel.querySelector('.carousel-btn.next');
  const dotsContainer = carousel.querySelector('.carousel-dots');

  // create dots
  slides.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.dataset.index = i;
    if (i === 0) btn.classList.add('active');
    dotsContainer.appendChild(btn);
  });
  const dots = Array.from(dotsContainer.children);

  // clone first and last for seamless loop
  const firstClone = slides[0].cloneNode(true);
  const lastClone = slides[slides.length - 1].cloneNode(true);
  track.appendChild(firstClone);
  track.insertBefore(lastClone, slides[0]);

  slides = Array.from(track.querySelectorAll('.carousel-slide'));
  let index = 1;
  let slideWidth = slides[index].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).gap) || 0);

  const setPosition = () => {
    track.style.transform = `translateX(-${index * slideWidth}px)`;
  };

  const goTo = (i) => {
    index = i;
    track.style.transition = 'transform 0.7s cubic-bezier(.22,.9,.27,1)';
    setPosition();
    updateDots();
  };

  const updateDots = () => {
    const realIndex = (index - 1 + dots.length) % dots.length;
    dots.forEach((d, i) => d.classList.toggle('active', i === realIndex));
  };

  // next / prev handlers
  const nextSlide = () => goTo(index + 1);
  const prevSlide = () => goTo(index - 1);

  next?.addEventListener('click', () => { nextSlide(); resetAutoplay(); });
  prev?.addEventListener('click', () => { prevSlide(); resetAutoplay(); });

  // dot clicks
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const i = Number(dot.dataset.index);
      goTo(i + 1);
      resetAutoplay();
    });
  });

  // handle seamless loop on transition end
  track.addEventListener('transitionend', () => {
    if (slides[index].isSameNode(firstClone)) {
      track.style.transition = 'none';
      index = 1;
      setPosition();
    }
    if (slides[index].isSameNode(lastClone)) {
      track.style.transition = 'none';
      index = slides.length - 2;
      setPosition();
    }
  });

  // autoplay
  let autoplayId = null;
  const startAutoplay = () => {
    autoplayId = setInterval(() => nextSlide(), 3600);
  };
  const resetAutoplay = () => {
    clearInterval(autoplayId);
    startAutoplay();
  };
  startAutoplay();

  // resize handler
  window.addEventListener('resize', () => {
    slideWidth = slides[index].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).gap) || 0);
    track.style.transition = 'none';
    setPosition();
    requestAnimationFrame(() => track.style.transition = 'transform 0.7s cubic-bezier(.22,.9,.27,1)');
  });

  // initial position
  setPosition();
})();

(function initProductSwiper() {
  if (typeof Swiper === 'undefined') return;

  new Swiper('.product-swiper', {
    slidesPerView: 1,
    spaceBetween: 24,
    loop: true,
    speed: 800,
    autoplay: {
      delay: 3000,
      disableOnInteraction: false,
    },
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev',
    },
    breakpoints: {
      640: {
        slidesPerView: 1,
      },
      900: {
        slidesPerView: 2,
      },
      1100: {
        slidesPerView: 4,
      },
      1400: {
        slidesPerView: 5,
      },
    },
  });
})();
