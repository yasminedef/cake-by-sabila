/* =========================================================
   SABILA CAKE DESIGN — script.js
   ========================================================= */

/* ---------- ⚙️ CONFIGURATION CLIENT ---------- */
/* ⚠️ REMPLACER par le vrai numéro WhatsApp au format international
   sans espace ni + ni ponctuation. Ex : 213XXXXXXXXX (Algérie) */
const WHATSAPP_NUMBER = "213562488483"; // ← À REMPLACER

/* Message pré-rempli pour tous les boutons WhatsApp simples */
const WHATSAPP_DEFAULT_MESSAGE =
  "Bonjour Sabila Cake Design ! Je souhaite obtenir des informations pour commander un gâteau personnalisé. Pourriez-vous m'aider à discuter de mon projet ?";

/* Liens sociaux (vérifier avec la cliente) */
const INSTAGRAM_URL = "https://www.instagram.com/cake.by.sabila?utm_source=ig_web_button_share_sheet&srtk=ZDNlZDc0MzIxNw==";
const TIKTOK_URL = "https://www.tiktok.com/@cake.by.sabila";
/* ========================================================= */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. LIENS WHATSAPP ---------- */
  function buildWhatsAppURL(message) {
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  }

  function initWhatsAppLinks() {
    document.querySelectorAll(".whatsapp-link").forEach((el) => {
      el.setAttribute("href", buildWhatsAppURL(WHATSAPP_DEFAULT_MESSAGE));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });
  }

  /* ---------- 2. ANNÉE DYNAMIQUE ---------- */
  function initYear() {
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- 3. MENU MOBILE ---------- */
  function initMobileNav() {
    const hamburger = document.getElementById("hamburger");
    const nav = document.getElementById("mainNav");
    const overlay = document.getElementById("navOverlay");
    if (!hamburger || !nav || !overlay) return;

    const open = () => {
      nav.classList.add("open");
      overlay.classList.add("active");
      hamburger.classList.add("active");
      hamburger.setAttribute("aria-expanded", "true");
      hamburger.setAttribute("aria-label", "Fermer le menu");
      document.body.classList.add("nav-open");
    };

    const close = () => {
      nav.classList.remove("open");
      overlay.classList.remove("active");
      hamburger.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
      hamburger.setAttribute("aria-label", "Ouvrir le menu");
      document.body.classList.remove("nav-open");
    };

    hamburger.addEventListener("click", () => {
      nav.classList.contains("open") ? close() : open();
    });

    overlay.addEventListener("click", close);

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", close);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) close();
    });
  }

  /* ---------- 4. HEADER SCROLL ---------- */
  function initHeaderScroll() {
    const header = document.getElementById("siteHeader");
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 10);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 5. ANIMATIONS REVEAL ---------- */
  function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    elements.forEach((el) => observer.observe(el));
  }

  /* ---------- 6. FILTRES GALERIE ---------- */
  function initGalleryFilters() {
    const filterBtns = document.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(".gallery-item");
    if (!filterBtns.length || !items.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;

        filterBtns.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");

               items.forEach((item) => {
          const show = filter === "all" || item.dataset.category === filter;
          item.classList.toggle("hidden", !show);
        });
      });
    });
  }

  /* ---------- 7. ACCORDÉON MENU ---------- */
  function initMenuAccordion() {
    const toggles = document.querySelectorAll(".menu-toggle");
    if (!toggles.length) return;

    toggles.forEach((toggle) => {
      const panel = toggle.nextElementSibling;
      if (!panel) return;

      toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";

        // Fermer tous les autres (accordéon exclusif) — commenter pour multi-ouverture
        toggles.forEach((other) => {
          if (other !== toggle) {
            other.setAttribute("aria-expanded", "false");
            const otherPanel = other.nextElementSibling;
            if (otherPanel) otherPanel.style.maxHeight = null;
          }
        });

        if (isOpen) {
          toggle.setAttribute("aria-expanded", "false");
          panel.style.maxHeight = null;
        } else {
          toggle.setAttribute("aria-expanded", "true");
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      });
    });

    // Recalculer la hauteur si la fenêtre change (responsive)
    window.addEventListener("resize", () => {
      toggles.forEach((toggle) => {
        if (toggle.getAttribute("aria-expanded") === "true") {
          const panel = toggle.nextElementSibling;
          if (panel) panel.style.maxHeight = panel.scrollHeight + "px";
        }
      });
    });
  }

  /* ---------- 8. LIGHTBOX GALERIE ---------- */
  function initLightbox() {
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const closeBtn = document.getElementById("lightboxClose");
    const prevBtn = document.getElementById("lightboxPrev");
    const nextBtn = document.getElementById("lightboxNext");
        const items = Array.from(
      document.querySelectorAll(
        ".gallery-item img, .inside-img img, .mini-item img"
      )
    );

    if (!lightbox || !lightboxImg || !items.length) return;

    let currentIndex = 0;
    let lastFocused = null;

    const open = (index) => {
      currentIndex = index;
      const img = items[currentIndex];
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("nav-open");
      lastFocused = document.activeElement;
      closeBtn.focus();
    };

    const close = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("nav-open");
      if (lastFocused) lastFocused.focus();
    };

    const show = (index) => {
      currentIndex = (index + items.length) % items.length;
      const img = items[currentIndex];
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
    };

       items.forEach((img, i) => {
      const clickable = img.closest(".gallery-item, .inside-img, .mini-item");
      if (!clickable) return;
      clickable.addEventListener("click", () => open(i));
      clickable.setAttribute("tabindex", "0");
      clickable.setAttribute("role", "button");
      clickable.setAttribute("aria-label", `Agrandir l'image : ${img.alt}`);
      clickable.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(i);
        }
      });
    });
    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => show(currentIndex - 1));
    nextBtn.addEventListener("click", () => show(currentIndex + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(currentIndex - 1);
      if (e.key === "ArrowRight") show(currentIndex + 1);
    });
  }

  /* ---------- 9. FORMULAIRE COMMANDE WHATSAPP ---------- */
  function initOrderForm() {
    const form = document.getElementById("orderForm");
    if (!form) return;
    const fields = {
      nom: form.querySelector("#f-nom"),
      type: form.querySelector("#f-type"),
      date: form.querySelector("#f-date"),
      parts: form.querySelector("#f-parts"),
      details: form.querySelector("#f-details"),
    };

    const showError = (field, msg) => {
      const row = field.closest(".form-row");
      if (!row) return;
      row.classList.add("invalid");
      const errEl = row.querySelector(".form-error");
      if (errEl) errEl.textContent = msg;
    };

    const clearError = (field) => {
      const row = field.closest(".form-row");
      if (!row) return;
      row.classList.remove("invalid");
      const errEl = row.querySelector(".form-error");
      if (errEl) errEl.textContent = "";
    };

    // Nettoyage en direct
    Object.values(fields).forEach((field) => {
      if (!field) return;
      field.addEventListener("input", () => clearError(field));
      field.addEventListener("change", () => clearError(field));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      // Nom requis
      if (!fields.nom.value.trim()) {
        showError(fields.nom, "Merci d'indiquer votre nom.");
        valid = false;
      }

      // Type requis
      if (!fields.type.value) {
        showError(fields.type, "Merci de choisir un type de création.");
        valid = false;
      }

      // Date : si fournie, doit être aujourd'hui ou future
      if (fields.date.value) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const chosen = new Date(fields.date.value);
        if (chosen < today) {
          showError(fields.date, "La date doit être aujourd'hui ou dans le futur.");
          valid = false;
        }
      }

      // Parts : si fournie, doit être > 0
      if (fields.parts.value) {
        const n = parseInt(fields.parts.value, 10);
        if (isNaN(n) || n < 1) {
          showError(fields.parts, "Indiquez un nombre de parts valide (≥ 1).");
          valid = false;
        }
      }

      if (!valid) {
        const firstInvalid = form.querySelector(".form-row.invalid input, .form-row.invalid select");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Construction du message WhatsApp
      const lines = [
        "Bonjour Sabila Cake Design !",
        "",
        "Je souhaite passer une commande :",
        "",
        `• Nom : ${fields.nom.value.trim()}`,
        `• Type de création : ${fields.type.value}`,
      ];

      if (fields.date.value) {
        const d = new Date(fields.date.value);
        const formatted = d.toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        });
        lines.push(`• Date souhaitée : ${formatted}`);
      }
           if (fields.parts.value) lines.push(`• Nombre de parts : ${fields.parts.value}`);
      
      if (fields.details.value.trim()) {
        lines.push("", "Détails de la commande :", fields.details.value.trim());
      }

      lines.push("", "Merci d'avance'");

      const url = buildWhatsAppURL(lines.join("\n"));
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  /* ---------- 10. LIENS SOCIAUX ---------- */
  function initSocialLinks() {
    document.querySelectorAll('a[href*="instagram.com"]').forEach((el) => {
      el.href = INSTAGRAM_URL;
    });
    const tiktokLinks = document.querySelectorAll('a[aria-label*="TikTok"]');
    tiktokLinks.forEach((el) => {
      if (TIKTOK_URL && TIKTOK_URL !== "#") {
        el.href = TIKTOK_URL;
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else {
        el.setAttribute("href", "#");
        el.addEventListener("click", (e) => {
          e.preventDefault();
          alert("Le lien TikTok sera ajouté prochainement.");
        });
      }
    });
  }

  /* ---------- 11. SCROLL FLUIDE POUR ANCRES ---------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const header = document.getElementById("siteHeader");
        const offset = header ? header.offsetHeight + 12 : 0;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({
          top,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      });
    });
  }

  /* ---------- 12. INITIALISATION ---------- */
  function init() {
    initWhatsAppLinks();
    initYear();
    initMobileNav();
    initHeaderScroll();
    initReveal();
    initGalleryFilters();
    initMenuAccordion();
    initLightbox();
    initOrderForm();
    initSocialLinks();
    initSmoothScroll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();