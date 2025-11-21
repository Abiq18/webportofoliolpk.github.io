const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const skillBars = document.querySelectorAll(".skill span");
const counters = document.querySelectorAll("[data-count]");
const revealEls = document.querySelectorAll(".reveal");
const parallaxItems = document.querySelectorAll("[data-parallax]");
const sliderTrack = document.querySelector("[data-slider]");
const sliderPrev = document.querySelector("[data-slider-prev]");
const sliderNext = document.querySelector("[data-slider-next]");
const sliderCards = sliderTrack ? Array.from(sliderTrack.children) : [];
let sliderIndex = 0;
let sliderInterval;

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  document.addEventListener("click", (event) => {
    if (!navToggle.contains(event.target) && !navLinks.contains(event.target)) {
      navLinks.classList.remove("open");
    }
  });
}

const animateSkillBars = () => {
  const trigger = window.innerHeight * 0.8;

  skillBars.forEach((bar) => {
    const top = bar.getBoundingClientRect().top;
    const existingFill = bar.querySelector(".skill-fill");

    if (top < trigger && !existingFill) {
      const value = bar.dataset.skill || 60;
      const fill = document.createElement("span");

      fill.className = "skill-fill";
      fill.style.width = `${value}%`;

      bar.appendChild(fill);
    }
  });
};

const animateCounters = () => {
  counters.forEach((counter) => {
    const target = parseInt(counter.dataset.count, 10) || 0;
    let current = 0;
    const increment = Math.ceil(target / 60);

    const update = () => {
      current += increment;
      if (current >= target) {
        counter.textContent = target;
        return;
      }
      counter.textContent = current;
      requestAnimationFrame(update);
    };

    if (!counter.dataset.played) {
      counter.dataset.played = "true";
      requestAnimationFrame(update);
    }
  });
};

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        if (
          entry.target.matches(
            ".timeline-item, .card, .highlight-card, .metric-card, .process-step, .gallery-card, .journal-card"
          )
        ) {
          entry.target.style.transitionDelay = `${Math.random() * 0.2}s`;
        }
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

revealEls.forEach((el) => observer.observe(el));

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounters();
        counterObserver.disconnect();
      }
    });
  },
  { threshold: 0.5 }
);

if (counters.length) {
  counters.forEach((counter) => counterObserver.observe(counter));
}

const updateSliderPosition = () => {
  if (!sliderTrack || !sliderCards.length) return;
  const cardWidth = sliderCards[0].getBoundingClientRect().width;
  const gap = parseFloat(getComputedStyle(sliderTrack).gap || 0);
  const offset = sliderIndex * (cardWidth + gap);
  sliderTrack.style.transform = `translateX(-${offset}px)`;
};

const moveSlider = (direction = 1) => {
  if (!sliderCards.length) return;
  sliderIndex += direction;
  if (sliderIndex < 0) sliderIndex = sliderCards.length - 1;
  if (sliderIndex >= sliderCards.length) sliderIndex = 0;
  updateSliderPosition();
};

const startSliderAuto = () => {
  if (!sliderCards.length) return;
  sliderInterval = setInterval(() => moveSlider(1), 6000);
};

const resetSliderAuto = () => {
  if (!sliderCards.length) return;
  clearInterval(sliderInterval);
  startSliderAuto();
};

if (sliderPrev && sliderNext) {
  sliderPrev.addEventListener("click", () => {
    moveSlider(-1);
    resetSliderAuto();
  });
  sliderNext.addEventListener("click", () => {
    moveSlider(1);
    resetSliderAuto();
  });
}

const handleParallax = (event) => {
  const x = (event.clientX / window.innerWidth - 0.5) * 2;
  const y = (event.clientY / window.innerHeight - 0.5) * 2;

  parallaxItems.forEach((item) => {
    const intensity = parseFloat(item.dataset.parallax || 10);
    item.style.setProperty("--parallax-x", `${x * intensity}px`);
    item.style.setProperty("--parallax-y", `${y * intensity}px`);
  });
};

window.addEventListener("pointermove", handleParallax);
window.addEventListener("resize", () => {
  updateSliderPosition();
});

const nav = document.querySelector(".nav");
const sections = document.querySelectorAll("main section");
const navLinksObserver = document.querySelectorAll(".nav-links a");

const handleScroll = () => {
  if (window.scrollY > 50) {
    nav.classList.add("scrolled");
  } else {
    nav.classList.remove("scrolled");
  }

  let current = "";
  sections.forEach((section) => {
    const sectionTop = section.offsetTop;
    if (window.scrollY >= sectionTop - 150) {
      current = section.getAttribute("id");
    }
  });

  navLinksObserver.forEach((a) => {
    a.classList.remove("active");
    if (a.getAttribute("href") === `#${current}`) {
      a.classList.add("active");
    }
  });
};

window.addEventListener("scroll", () => {
  handleScroll();
  animateSkillBars();
});
window.addEventListener("load", () => {
  document.getElementById("year").textContent = new Date().getFullYear();
  handleScroll();
  animateSkillBars();
  updateSliderPosition();
  startSliderAuto();

  const scrollToTopBtn = document.getElementById("scrollToTopBtn");

  if (scrollToTopBtn) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 300) {
        scrollToTopBtn.classList.add("visible");
      } else {
        scrollToTopBtn.classList.remove("visible");
      }
    });

    scrollToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  }
});
