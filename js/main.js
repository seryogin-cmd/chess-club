class Carousel {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    this.options = options;

    // Основные элементы
    this.track = null;
    this.cards = [];
    this.prevBtn = null;
    this.nextBtn = null;
    this.counter = null;
    this.dotsContainer = null;
    this.carouselWrapper = document.getElementById("carouselWrapper");

    // Состояние
    this.currentIndex = 0;
    this.autoScrollInterval = null;
    this.dots = [];
    this.isMobile = window.innerWidth <= 768;
    this.cardsPerView = this.calculateCardsPerView();

    // Привязка контекста
    this.handlePrevClick = this.handlePrevClick.bind(this);
    this.handleNextClick = this.handleNextClick.bind(this);

    this.init();
    this.setupResizeListener();
  }

  calculateCardsPerView() {
    if (this.options.isAdaptive && !this.isMobile) {
      return null;
    }
    return this.isMobile ? 1 : 3;
  }

  init() {
    if (this.options.isAdaptive) {
      this.setupAdaptiveCarousel();
    } else {
      this.setupStaticCarousel();
    }

    if (this.cardsPerView === null) return;

    this.setupCards();
    this.setupEventListeners();

    if (this.options.showDots) {
      this.createDots();
    }

    this.updateCarousel();

    if (this.options.autoScroll) {
      this.startAutoScroll();
    }
  }

  setupStaticCarousel() {
    this.track = this.container.querySelector(".carousel-track");
    this.cards = Array.from(this.track.children);
    this.prevBtn = this.container.querySelector(".carousel-btn.prev");
    this.nextBtn = this.container.querySelector(".carousel-btn.next");
    this.counter = this.container.querySelector(".carousel-counter");
    this.dotsContainer = this.container.querySelector(".carousel-dots");
  }

  setupAdaptiveCarousel() {
    const cardsContainer = document.getElementById("adaptiveCards");
    if (this.isMobile) {
      // Создаем структуру карусели
      this.carouselWrapper.innerHTML = `
                        <div class="carousel-track"></div>
                          <div class="carousel-btn-container">
                            <button class="carousel-btn prev">
                              <span class="visually-hidden">Предыдущий слайд.</span>
                              <svg
                                width="10"
                                height="18"
                                viewBox="0 0 10 18"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M8.07664 15.923L1.15357 8.9999L8.07664 2.07682"
                                  stroke="white"
                                  stroke-width="1.63636"
                                  stroke-linecap="square"
                                />
                              </svg>
                            </button>
                            <div class="carousel-dots"></div>
                            <button class="carousel-btn next">
                              <span class="visually-hidden">Следующий слайд.</span>
                              <svg
                                width="10"
                                height="18"
                                viewBox="0 0 10 18"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M1.92336 2.0769L8.84644 8.99998L1.92336 15.9231"
                                  stroke="white"
                                  stroke-width="1.63636"
                                  stroke-linecap="square"
                                />
                              </svg>
                            </button>
                          </div>
                    `;

      // Переносим карточки
      this.track = this.carouselWrapper.querySelector(".carousel-track");
      while (cardsContainer.firstChild) {
        this.track.appendChild(cardsContainer.firstChild);
      }

      // Инициализируем элементы управления
      this.cards = Array.from(this.track.children);
      this.prevBtn = this.carouselWrapper.querySelector(".carousel-btn.prev");
      this.nextBtn = this.carouselWrapper.querySelector(".carousel-btn.next");
      this.dotsContainer = this.carouselWrapper.querySelector(".carousel-dots");
    } else {
      // Возвращаем карточки в исходный контейнер
      if (this.track) {
        while (this.track.firstChild) {
          cardsContainer.appendChild(this.track.firstChild);
        }
      }
      this.carouselWrapper.innerHTML = "";

      // Сбрасываем ссылки
      this.track = null;
      this.prevBtn = null;
      this.nextBtn = null;
      this.dotsContainer = null;
    }
  }

  setupCards() {
    if (!this.track) return;

    const cardWidth = 100 / this.cardsPerView;
    const margin = this.isMobile ? 0 : 0;
    this.cards.forEach((card) => {
      card.style.flex = `0 0 calc(${cardWidth}% - ${margin * 2}px)`;
      card.style.margin = `0 ${margin}px`;
    });
  }

  setupEventListeners() {
    if (this.prevBtn) {
      this.prevBtn.removeEventListener("click", this.handlePrevClick);
      this.prevBtn.addEventListener("click", this.handlePrevClick);
    }
    if (this.nextBtn) {
      this.nextBtn.removeEventListener("click", this.handleNextClick);
      this.nextBtn.addEventListener("click", this.handleNextClick);
    }
  }

  handlePrevClick() {
    this.prevSlide();
  }

  handleNextClick() {
    this.nextSlide();
  }

  setupResizeListener() {
    let resizeTimeout;
    const resizeHandler = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const newIsMobile = window.innerWidth <= 768;
        if (newIsMobile !== this.isMobile) {
          this.isMobile = newIsMobile;
          this.cardsPerView = this.calculateCardsPerView();

          if (this.options.isAdaptive) {
            this.setupAdaptiveCarousel();
          }

          if (this.cardsPerView !== null) {
            this.setupCards();
            this.setupEventListeners();
            this.currentIndex = 0;
            this.updateCarousel();

            if (this.options.showDots) {
              this.createDots();
            }
          }
        }
      }, 100);
    };

    window.addEventListener("resize", resizeHandler);
  }

  updateNavButtons() {
    if (!this.prevBtn || !this.nextBtn) return;
    const totalSlides = Math.ceil(this.cards.length / this.cardsPerView);

    if (this.options.loop) {
      this.prevBtn.classList.remove("disabled");
      this.nextBtn.classList.remove("disabled");
      return;
    }

    if (this.currentIndex <= 0) {
      this.prevBtn.classList.add("disabled");
    } else {
      this.prevBtn.classList.remove("disabled");
    }

    if (this.currentIndex >= totalSlides - 1) {
      this.nextBtn.classList.add("disabled");
    } else {
      this.nextBtn.classList.remove("disabled");
    }
  }

  updateCarousel() {
    if (!this.track || this.cardsPerView === null) return;

    const offset =
      -this.currentIndex * (100 / this.cardsPerView) * this.cardsPerView;
    this.track.style.transform = `translateX(${offset}%)`;

    if (this.options.showCounter && this.counter) {
      this.updateCounter();
    }

    if (this.options.showDots && this.dotsContainer) {
      this.updateDots();
    }

    this.updateNavButtons();
  }

  updateCounter() {
    const totalSlides = Math.ceil(this.cards.length / this.cardsPerView);
    this.counter.textContent = `${this.currentIndex + 1}/${totalSlides}`;
  }

  createDots() {
    if (!this.dotsContainer) return;

    this.dotsContainer.innerHTML = "";
    this.dots = [];
    const totalSlides = Math.ceil(this.cards.length / this.cardsPerView);

    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement("div");
      dot.classList.add("dot");
      if (i === this.currentIndex) dot.classList.add("active");
      dot.addEventListener("click", () => this.goToSlide(i));
      this.dotsContainer.appendChild(dot);
      this.dots.push(dot);
    }
  }

  updateDots() {
    this.dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === this.currentIndex);
    });
  }

  goToSlide(index) {
    this.currentIndex = index;
    this.updateCarousel();
  }

  prevSlide() {
    if (!this.track) return;
    const totalSlides = Math.ceil(this.cards.length / this.cardsPerView);

    if (this.currentIndex > 0) {
      this.currentIndex -= 1;
    } else if (this.options.loop) {
      this.currentIndex = totalSlides - 1;
    }

    this.updateCarousel();
  }

  nextSlide() {
    if (!this.track) return;
    const totalSlides = Math.ceil(this.cards.length / this.cardsPerView);

    if (this.currentIndex < totalSlides - 1) {
      this.currentIndex += 1;
    } else if (this.options.loop) {
      this.currentIndex = 0;
    }

    this.updateCarousel();
  }

  startAutoScroll() {
    if (this.options.autoScroll) {
      this.stopAutoScroll();
      this.autoScrollInterval = setInterval(
        () => this.nextSlide(),
        this.options.interval
      );
    }
  }

  stopAutoScroll() {
    clearInterval(this.autoScrollInterval);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  // бегущаая строка

  const originalMarquee = document.querySelector(".marquee");
  const cloneMarquee = originalMarquee.cloneNode(true);
  const footer = document.querySelector(".footer");
  footer.parentNode.insertBefore(cloneMarquee, footer);

  const marquee = document.querySelectorAll(".marquee__text");
  marquee.forEach((e) => {
    e.setAttribute("data-text", e.textContent);
  });

  // карусели

  new Carousel("mainCarousel", {
    autoScroll: true,
    loop: true,
    showCounter: true,
    interval: 4000,
  });

  new Carousel("adaptiveCards", {
    showDots: true,
    isAdaptive: true,
  });

  // скролл секций

  const sections = document.querySelectorAll(".scroll-section");

  const observerOptions = {
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
      } else {
        // entry.target.classList.remove("active");
      }
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));

  // переход к якорям

  document.querySelectorAll(".intro__link").forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();

      const targetId = this.getAttribute("href");
      const targetElement = document.querySelector(targetId);

      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });
});
