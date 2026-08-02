/* =========================================================================
   WEDDING INVITATION — script.js
   Логика: открытие конверта, летающая пыль, счётчик, плавное появление
   блоков при прокрутке, лёгкий параллакс, форма RSVP.
   ========================================================================= */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* =======================================================================
     1. ОТКРЫТИЕ КОНВЕРТА
     ======================================================================= */

  const overlay = document.getElementById("envelope-overlay");
  const envelope = document.getElementById("envelope");
  const scene = document.querySelector(".envelope-scene");

  // Пока письмо не открыто — блокируем скролл основного сайта.
  document.body.classList.add("envelope-locked");

  function openEnvelope() {
    if (envelope.classList.contains("is-open")) return;

    envelope.classList.add("is-open");
    scene.classList.add("is-open");

    // Даём анимации конверта время доиграть, затем открываем сайт.
    const revealDelay = prefersReducedMotion ? 200 : 1500;

    window.setTimeout(() => {
      overlay.classList.add("is-open");
      document.body.classList.remove("envelope-locked");
      // Как только сайт открыт — запускаем наблюдатель за появлением блоков
      // и сразу проверяем, что уже видно в области экрана (сам hero).
      initScrollReveal();
    }, revealDelay);
  }

  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openEnvelope();
    }
  });

  /* =======================================================================
     2. ЛЕТАЮЩАЯ ПЫЛЬ / ЧАСТИЦЫ СВЕТА (Canvas)
     Используется для двух холстов: внутри конверта (тёмный фон) и
     поверх всего сайта (мягкий, едва заметный).
     ======================================================================= */

  function createParticleField(canvasEl, options) {
    if (!canvasEl || prefersReducedMotion) return;

    const ctx = canvasEl.getContext("2d");
    let width, height, particles;
    const settings = Object.assign(
      {
        count: 40,
        color: "255,240,210",
        minRadius: 0.6,
        maxRadius: 2.2,
        speed: 0.15,
      },
      options
    );

    function resize() {
      width = canvasEl.width = canvasEl.offsetWidth * devicePixelRatio;
      height = canvasEl.height = canvasEl.offsetHeight * devicePixelRatio;
    }

    function makeParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: (Math.random() * (settings.maxRadius - settings.minRadius) + settings.minRadius) * devicePixelRatio,
        speedY: (Math.random() * settings.speed + settings.speed * 0.3) * devicePixelRatio,
        speedX: (Math.random() - 0.5) * settings.speed * devicePixelRatio,
        alpha: Math.random() * 0.5 + 0.15,
        flicker: Math.random() * Math.PI * 2,
      };
    }

    function init() {
      resize();
      particles = Array.from({ length: settings.count }, makeParticle);
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.y -= p.speedY;
        p.x += p.speedX;
        p.flicker += 0.02;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = (Math.sin(p.flicker) + 1) / 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${settings.color}, ${p.alpha * (0.5 + twinkle * 0.5)})`;
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize);
    init();
    requestAnimationFrame(tick);
  }

  createParticleField(document.getElementById("dust-canvas"), {
    count: 55,
    color: "232,201,146",
    minRadius: 0.5,
    maxRadius: 2,
    speed: 0.12,
  });

  createParticleField(document.getElementById("ambient-canvas"), {
    count: 26,
    color: "179,137,79",
    minRadius: 0.6,
    maxRadius: 1.8,
    speed: 0.08,
  });

  /* =======================================================================
     3. СЧЁТЧИК ДО СВАДЬБЫ
     Дата: 30 августа 2026, начало сбора гостей — 15:00 по Москве (UTC+3).
     ======================================================================= */

  const WEDDING_DATE = new Date("2026-08-30T15:00:00+03:00").getTime();

  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");

  function pad(num) {
    return String(num).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, WEDDING_DATE - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = pad(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMinutes) cdMinutes.textContent = pad(minutes);
    if (cdSeconds) cdSeconds.textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =======================================================================
     4. ПЛАВНОЕ ПОЯВЛЕНИЕ БЛОКОВ ПРИ ПРОКРУТКЕ
     ======================================================================= */

  let revealObserver = null;

  function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal");

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (revealObserver) return; // уже запущен

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -60px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* =======================================================================
     5. ЛЁГКИЙ ПАРАЛЛАКС В HERO-БЛОКЕ
     Свечи и мягкое свечение смещаются медленнее фона при прокрутке —
     создаёт ощущение глубины.
     ======================================================================= */

  const heroSection = document.getElementById("hero");
  const heroGlow = document.querySelector(".hero__glow");
  const heroCandles = document.querySelector(".hero__candles");

  function handleParallax() {
    if (prefersReducedMotion || !heroSection) return;

    const rect = heroSection.getBoundingClientRect();
    // прогресс прокрутки внутри hero, от 0 (вверху) до 1 (ушли вниз)
    const progress = Math.min(Math.max(-rect.top / rect.height, 0), 1);

    if (heroGlow) {
      heroGlow.style.transform = `translate(-50%, ${progress * 40}px)`;
    }
    if (heroCandles) {
      heroCandles.style.transform = `translateY(${progress * 70}px)`;
      heroCandles.style.opacity = String(0.85 - progress * 0.6);
    }
  }

  window.addEventListener("scroll", handleParallax, { passive: true });

  /* =======================================================================
     6. ФОРМА ПОДТВЕРЖДЕНИЯ ПРИСУТСТВИЯ (демо)
     ======================================================================= */

  const rsvpForm = document.getElementById("rsvp-form");

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameField = document.getElementById("guest-name");
      if (nameField && !nameField.value.trim()) {
        nameField.focus();
        return;
      }

      // Демонстрационная форма: просто показываем благодарность гостю.
      rsvpForm.classList.add("is-submitted");

      const successMsg = document.getElementById("rsvp-success");
      if (successMsg) {
        successMsg.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }
})();
