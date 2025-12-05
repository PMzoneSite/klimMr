// Плавный скролл по атрибуту data-scroll-target (герой → запись и т.п.)
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-scroll-target]");
  if (!target) return;

  const selector = target.getAttribute("data-scroll-target");
  if (!selector) return;

  const section = document.querySelector(selector);
  if (!section) return;

  event.preventDefault();
  section.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

// Плавное появление секций при прокрутке
const sections = document.querySelectorAll(".section");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("section-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15
  }
);

sections.forEach((section) => observer.observe(section));

// Универсальная инициализация всех каруселей (работы + студенты)
(function initCarousels() {
  const roots = document.querySelectorAll(".carousel-root");
  if (!roots.length) return;

  roots.forEach((root) => {
    const track = root.querySelector(".carousel-track");
    const slides = Array.from(root.querySelectorAll(".work-slide"));
    const prevBtn = root.querySelector(".carousel-control.prev");
    const nextBtn = root.querySelector(".carousel-control.next");
    const dots = Array.from(root.querySelectorAll(".dot"));
    const wrapper = root.querySelector(".carousel-track-wrapper");

    if (!track || !slides.length) return;

    let currentIndex = 0;

    function updateCarousel(index) {
      const clampedIndex = (index + slides.length) % slides.length;
      currentIndex = clampedIndex;

      const offset = -clampedIndex * 100;
      track.style.transform = `translateX(${offset}%)`;

      slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === clampedIndex);
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === clampedIndex);
      });
    }

    // Клики по стрелкам
    prevBtn?.addEventListener("click", () => {
      updateCarousel(currentIndex - 1);
    });

    nextBtn?.addEventListener("click", () => {
      updateCarousel(currentIndex + 1);
    });

    // Клики по точкам
    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        updateCarousel(i);
      });
    });

    // ---- СВАЙП ПАЛЬЦЕМ ДЛЯ ЭТОЙ КОНКРЕТНОЙ КАРУСЕЛИ ----
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    const SWIPE_THRESHOLD = 50;

    function onTouchStart(e) {
      if (!e.touches || e.touches.length === 0) return;
      startX = e.touches[0].clientX;
      currentX = startX;
      isDragging = true;
    }

    function onTouchMove(e) {
      if (!isDragging || !e.touches || e.touches.length === 0) return;
      currentX = e.touches[0].clientX;
    }

    function onTouchEnd() {
      if (!isDragging) return;
      const deltaX = currentX - startX;

      if (Math.abs(deltaX) > SWIPE_THRESHOLD) {
        if (deltaX < 0) {
          // свайп влево → следующий слайд
          updateCarousel(currentIndex + 1);
        } else {
          // свайп вправо → предыдущий
          updateCarousel(currentIndex - 1);
        }
      }

      isDragging = false;
      startX = 0;
      currentX = 0;
    }

    if (wrapper) {
      wrapper.addEventListener("touchstart", onTouchStart, { passive: true });
      wrapper.addEventListener("touchmove", onTouchMove, { passive: true });
      wrapper.addEventListener("touchend", onTouchEnd);
      wrapper.addEventListener("touchcancel", onTouchEnd);
    }

    // Авто-пролистывание для каждой карусели отдельно
    let autoSlide = setInterval(() => {
      updateCarousel(currentIndex + 1);
    }, 6000);

    root.addEventListener("mouseenter", () => clearInterval(autoSlide));
    root.addEventListener("mouseleave", () => {
      autoSlide = setInterval(() => {
        updateCarousel(currentIndex + 1);
      }, 6000);
    });

    // стартовое состояние
    updateCarousel(0);
  });
})();
