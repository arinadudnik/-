/* ==========================================================
   MARIA & DAVID — WEDDING INVITATION
   Scroll reveal · smooth "open invitation" · live countdown · RSVP
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. Open invitation button: smooth scroll ---------- */
  const openBtn = document.getElementById('openInvitation');
  const invitationSection = document.getElementById('invitation');
  if (openBtn && invitationSection) {
    openBtn.addEventListener('click', () => {
      invitationSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- 2. Scroll-reveal for [data-reveal] elements ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => io.observe(el));
  } else {
    // Fallback: reveal everything immediately
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 3. Live countdown timer ---------- */
  // Ceremony start: 30 August 2026, 16:00 Moscow time (UTC+3)
  const WEDDING_DATE = new Date('2026-08-30T16:00:00+03:00').getTime();

  const elDays = document.getElementById('t-days');
  const elHours = document.getElementById('t-hours');
  const elMinutes = document.getElementById('t-minutes');
  const elSeconds = document.getElementById('t-seconds');

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    let diff = WEDDING_DATE - now;

    if (diff <= 0) {
      diff = 0;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (elDays) elDays.textContent = pad(days);
    if (elHours) elHours.textContent = pad(hours);
    if (elMinutes) elMinutes.textContent = pad(minutes);
    if (elSeconds) elSeconds.textContent = pad(seconds);
  }

  if (elDays && elHours && elMinutes && elSeconds) {
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  /* ---------- 4. RSVP form submission ---------- */
  const form = document.getElementById('rsvpForm');
  const successBlock = document.getElementById('rsvpSuccess');

  if (form && successBlock) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправляем…';
      }

      const actionUrl = form.getAttribute('action') || '';
      const formData = new FormData(form);

      // If a real Formspree endpoint has been configured, submit to it.
      // Otherwise (placeholder still in place) just show the thank-you message.
      const isConfigured = actionUrl && !actionUrl.includes('YOUR_FORM_ID');

      try {
        if (isConfigured) {
          await fetch(actionUrl, {
            method: 'POST',
            body: formData,
            headers: { Accept: 'application/json' },
          });
        }
      } catch (err) {
        // Fail silently in UI — guests should still see a warm confirmation;
        // the host can verify submissions in the Formspree dashboard.
        console.error('RSVP submit error:', err);
      } finally {
        form.hidden = true;
        successBlock.hidden = false;
        successBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  }

  /* ---------- 5. Gentle parallax on cover & farewell images ---------- */
  const parallaxImgs = document.querySelectorAll('.cover__image img, .farewell__image img');
  if (parallaxImgs.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const y = window.scrollY;
          parallaxImgs.forEach((img) => {
            const rect = img.parentElement.getBoundingClientRect();
            // Only apply while the section is near the viewport
            if (rect.bottom > -400 && rect.top < window.innerHeight + 400) {
              const offset = rect.top * 0.12;
              img.style.transform = `translateY(${offset}px) scale(1.08)`;
            }
          });
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

});
