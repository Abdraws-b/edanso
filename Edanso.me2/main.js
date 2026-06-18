document.addEventListener("DOMContentLoaded", () => {

  /* =========================================================================
     SYSTEM 1: INTERSECTION OBSERVER — SCROLL REVEAL ENGINE
     
     ========================================================================= */

  // 1a. Observer configuration
  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.1, // Lowered to 10% to ensure elements trigger reliably on smaller viewports
  };

  // 1b. Callback that dynamically maps each phase class to its visible counterpart
  const revealCallback = (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const target = entry.target;

        // Dynamically detect which phase class is on the element and add its corresponding visible class
        if (target.classList.contains("ed-h1-reveal-el")) {
          target.classList.add("ed-h1-visible");
        } else if (target.classList.contains("ed-h2-reveal-el")) {
          target.classList.add("ed-h2-visible");
        } else if (target.classList.contains("ed-h3-reveal-el")) {
          target.classList.add("ed-h3-visible");
        } else if (target.classList.contains("ed-h4-reveal-el")) {
          target.classList.add("ed-h4-visible"); // Triggers Phase 4 glass deck entries cleanly
        } else if (target.classList.contains("ed-h5-reveal-el")) {
          target.classList.add("ed-h5-visible");
        } else if (target.classList.contains("ed-h6-reveal-el")) {
          target.classList.add("ed-h6-visible"); // Unlocks the contact form cards cleanly on load
        } else if (target.classList.contains("ed-gallery-reveal-el")) {
          target.classList.add("ed-gallery-visible"); // Unlocks the staggered masonry item visibility states
        }

        // Stop observing once visible to optimise performance
        observer.unobserve(target);
      }
    });
  };

  // 1c. Initialise the global observer instance
  const edGlobalObserver = new IntersectionObserver(revealCallback, observerOptions);

  // 1d. Safely query elements present ONLY on the current active page
  const elementsToReveal = document.querySelectorAll(
    ".ed-h1-reveal-el, .ed-h2-reveal-el, .ed-h3-reveal-el, .ed-h4-reveal-el, .ed-h5-reveal-el, .ed-h6-reveal-el, .ed-gallery-reveal-el"
  );

  // 1e. Apply systematic staggered delay intervals to elements found on this page
  if (elementsToReveal.length > 0) {
    elementsToReveal.forEach((el, index) => {
      el.style.transitionDelay = `${index * 120}ms`;
      edGlobalObserver.observe(el);
    });
  }


  /* =========================================================================
     SYSTEM 2: MOBILE HAMBURGER NAVIGATION TOGGLE
     Controls the .ed-nav-toggle button and .ed-h1-nav-links mobile overlay
     across all pages (index, about, projects, contact).
     Toggles .active on the button (morphs 3 lines → X via CSS transforms)
     and .is-open on the nav links container (reveals full-screen glass overlay).
     Locks body scroll while menu is open; restores it on close.
     Closes on nav link click, Escape key, or outside-tap.
     ========================================================================= */

  const navToggle = document.querySelector(".ed-nav-toggle");
  const navLinks  = document.querySelector(".ed-h1-nav-links");

  if (navToggle && navLinks) {

    // Inject a dedicated close button inside the overlay (top-right corner)
    if (!navLinks.querySelector(".ed-nav-close-btn")) {
      const closeBtn = document.createElement("button");
      closeBtn.className = "ed-nav-close-btn";
      closeBtn.setAttribute("aria-label", "Close navigation menu");
      closeBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
             stroke-linecap="round" stroke-linejoin="round" width="20" height="20">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>`;
      navLinks.appendChild(closeBtn);
      closeBtn.addEventListener("click", () => toggleMobileMenu(true));
    }

    // Core open/close toggle function
    const toggleMobileMenu = (forceClose = false) => {
      const isOpen = navLinks.classList.contains("is-open");

      if (forceClose || isOpen) {
        // CLOSE STATE
        navToggle.classList.remove("active");
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      } else {
        // OPEN STATE
        navToggle.classList.add("active");
        navLinks.classList.add("is-open");
        navToggle.setAttribute("aria-expanded", "true");
        document.body.style.overflow = "hidden";
      }
    };

    // Toggle on hamburger button click
    navToggle.addEventListener("click", () => toggleMobileMenu());

    // Close menu when any nav link inside it is clicked
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => toggleMobileMenu(true));
    });

    // Close on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
        toggleMobileMenu(true);
      }
    });

    // Close on tap outside the overlay (tap on backdrop)
    navLinks.addEventListener("click", (event) => {
      if (event.target === navLinks) toggleMobileMenu(true);
    });
  }


  /* =========================================================================
     SYSTEM 3: MASONRY GALLERY MODAL ENGINE
     Handles the interactive glass pop-up modal on pages that include the
     .ed-gallery-item grid (index.html). Gracefully no-ops if no gallery exists.
     ========================================================================= */

  const galleryModal = document.getElementById("ed-gallery-modal");
  const modalTargetImg = document.getElementById("ed-modal-target-img");
  const modalCaption = document.getElementById("ed-modal-caption");
  const modalCloseBtn = document.querySelector(".ed-modal-close");
  const galleryItems = document.querySelectorAll(".ed-gallery-item");

  // Only initialise if gallery elements exist on this page
  if (galleryModal && modalTargetImg && modalCaption && modalCloseBtn && galleryItems.length > 0) {

    // Runtime hook: open interactive glass frame on gallery item click
    galleryItems.forEach((item) => {
      const itemImg = item.querySelector("img");

      item.addEventListener("click", () => {
        const highResSource = itemImg.getAttribute("data-full");
        const imageCaption = itemImg.getAttribute("alt");

        modalTargetImg.src = highResSource;
        modalCaption.textContent = imageCaption;

        galleryModal.classList.add("active");
        document.body.style.overflow = "hidden"; // Locks main scroll thread for clean interaction
      });
    });

    // Close interaction function
    const closeGalleryPortal = () => {
      galleryModal.classList.remove("active");
      document.body.style.overflow = ""; // Restores window viewport interaction
      setTimeout(() => {
        modalTargetImg.src = ""; // Clears memory buffer allocation safely after transition
      }, 500);
    };

    // Close on dedicated button click
    modalCloseBtn.addEventListener("click", closeGalleryPortal);

    // Safety net: close if user clicks on the dim blur backplane outside the frame
    galleryModal.addEventListener("click", (event) => {
      if (event.target === galleryModal) {
        closeGalleryPortal();
      }
    });

    // Accessibility: allow escape via Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && galleryModal.classList.contains("active")) {
        closeGalleryPortal();
      }
    });
  }


  /* =========================================================================
     SYSTEM 4: CONTACT FORM — VOICE SYNTHESIS PORTAL
     ========================================================================= */

  const contactForm = document.getElementById("ed-contact-form");
  const successModal = document.getElementById("ed-success-modal");
  const successCloseBtn = document.getElementById("ed-success-close");
  const voiceBar = document.getElementById("ed-voice-bar");

  if (contactForm && successModal) {

    // Voice synthesis utterance text — exact required string
    const VOICE_TEXT =
      "Thank you. Your strategic message manifest has been successfully transmitted to Dr. Edward Kwame Danso's portal.";

    // Utility: retrieve the best available English voice from the browser engine
    const getEnglishVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      // Priority 1: en-US voice
      const usVoice = voices.find(
        (v) => v.lang === "en-US" && !v.localService === false || v.lang === "en-US"
      );
      if (usVoice) return usVoice;
      // Priority 2: en-GB voice
      const gbVoice = voices.find((v) => v.lang === "en-GB");
      if (gbVoice) return gbVoice;
      // Fallback: any English voice available in the browser environment
      return voices.find((v) => v.lang.startsWith("en")) || null;
    };

    // Open success modal
    const openSuccessModal = () => {
      successModal.classList.add("is-active");
      document.body.style.overflow = "hidden"; // Prevent background scroll while modal is open
    };

    // Close success modal
    const closeSuccessModal = () => {
      successModal.classList.remove("is-active");
      document.body.style.overflow = ""; // Restore background scroll
      // Cancel any ongoing speech when modal is dismissed
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      if (voiceBar) {
        voiceBar.classList.remove("is-speaking");
      }
    };

    // Voice engine: fires the utterance with calibrated acoustic parameters
    const triggerVoiceSynthesis = () => {
      // Guard: Web Speech API not available in this browser environment
      if (!window.speechSynthesis) return;

      // Cancel any residual speech from a previous submission
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(VOICE_TEXT);

      // Acoustic parameter calibration
      utterance.pitch = 1.0;  // Premium neutral tone — natural, professional timbre
      utterance.rate = 0.95;  // Slightly measured pace — deliberate, authoritative delivery
      utterance.volume = 1.0; // Full volume output

      // Dynamic voice profile selection
      const assignVoiceAndSpeak = () => {
        const selectedVoice = getEnglishVoice();
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }

        // Activate waveform indicator when speech begins
        utterance.onstart = () => {
          if (voiceBar) voiceBar.classList.add("is-speaking");
        };

        // Deactivate waveform indicator when speech ends naturally
        utterance.onend = () => {
          if (voiceBar) voiceBar.classList.remove("is-speaking");
        };

        // Deactivate waveform indicator if an error occurs
        utterance.onerror = () => {
          if (voiceBar) voiceBar.classList.remove("is-speaking");
        };

        window.speechSynthesis.speak(utterance);
      };

      // Some browsers load voices asynchronously; handle both timing paths
      if (window.speechSynthesis.getVoices().length > 0) {
        // Voices already loaded — proceed immediately
        assignVoiceAndSpeak();
      } else {
        // Voices not yet populated — wait for the voiceschanged event
        window.speechSynthesis.addEventListener("voiceschanged", assignVoiceAndSpeak, { once: true });
      }
    };

    // Form submit event interception
    contactForm.addEventListener("submit", (event) => {
      // 1. Suppress default page reload
      event.preventDefault();

      // 2. Run native browser validation — only proceed if all required fields pass
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      // 3. Display glassmorphic success modal
      openSuccessModal();

      // 4. Fire voice synthesis engine simultaneously with modal display
      triggerVoiceSynthesis();

      // 5. Reset all form input fields safely
      contactForm.reset();
    });

    // Dismiss modal via "Acknowledged" button
    if (successCloseBtn) {
      successCloseBtn.addEventListener("click", closeSuccessModal);
    }

    // Dismiss modal via Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && successModal.classList.contains("is-active")) {
        closeSuccessModal();
      }
    });

    // Dismiss modal if user clicks on the backdrop dim layer (outside the card)
    successModal.addEventListener("click", (event) => {
      if (event.target === successModal) {
        closeSuccessModal();
      }
    });
  }

});




document.addEventListener("DOMContentLoaded", () => {
  const section  = document.querySelector(".ed-carousel-section");
  const track    = document.getElementById("ed-carousel-track-mesh");
  const cards    = document.querySelectorAll(".ed-carousel-card");
  const prevBtn  = document.getElementById("ed-carousel-prev-trigger");
  const nextBtn  = document.getElementById("ed-carousel-next-trigger");
  const controls = document.querySelector(".ed-carousel-controls");
  const header   = document.querySelector(".ed-carousel-center-header");
 
  if (!track || cards.length === 0 || !prevBtn || !nextBtn) return;
 
  const TOTAL       = cards.length;
  const ANGLE_INC   = 40;
  const AUTOPLAY_MS = 3800;
  const REDUCED     = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 
  let currentIndex  = Math.floor(TOTAL / 2);
  let autoplayTimer = null;
  let isRevealed    = false;
 
  /* Staggered reveal delays */
  if (header) header.style.setProperty("--reveal-delay", "0ms");
  if (controls) controls.style.setProperty("--reveal-delay", "200ms");
  cards.forEach((card, i) => {
    const delay = 100 + Math.abs(i - currentIndex) * 60;
    card.style.setProperty("--reveal-delay", `${delay}ms`);
  });
 
  /* Core update */
  const updateCarouselState = () => {
    cards.forEach((card, i) => {
      const rotation = (i - currentIndex) * ANGLE_INC;
      card.style.setProperty("--card-rotation", `${rotation}deg`);
      card.classList.remove("active-focus", "visible-neighbor", "near-neighbor");
      const dist = Math.abs(i - currentIndex);
      if (dist === 0) card.classList.add("active-focus");
      else if (dist === 1) card.classList.add("visible-neighbor");
      else if (dist === 2) card.classList.add("near-neighbor");
    });
    track.style.transform = `rotateY(${-currentIndex * ANGLE_INC}deg)`;
  };
 
  const goNext = () => { currentIndex = currentIndex < TOTAL - 1 ? currentIndex + 1 : 0; updateCarouselState(); };
  const goPrev = () => { currentIndex = currentIndex > 0 ? currentIndex - 1 : TOTAL - 1; updateCarouselState(); };
 
  const startAutoplay = () => {
    if (REDUCED || autoplayTimer !== null) return;
    autoplayTimer = setInterval(goNext, AUTOPLAY_MS);
  };
  const stopAutoplay = () => {
    if (autoplayTimer !== null) { clearInterval(autoplayTimer); autoplayTimer = null; }
  };
  const resetAutoplay = () => { stopAutoplay(); startAutoplay(); };
 
  prevBtn.addEventListener("click", () => { goPrev(); resetAutoplay(); });
  nextBtn.addEventListener("click", () => { goNext(); resetAutoplay(); });
 
  document.addEventListener("keydown", (e) => {
    if (!isRevealed) return;
    if (e.key === "ArrowLeft")  { goPrev(); resetAutoplay(); }
    if (e.key === "ArrowRight") { goNext(); resetAutoplay(); }
  });
 
  let touchStartX = 0;
  track.addEventListener("touchstart", (e) => { stopAutoplay(); touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend",   (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (delta > 48) goPrev(); else if (delta < -48) goNext();
    startAutoplay();
  }, { passive: true });
 
  cards.forEach((card) => {
    card.addEventListener("mouseenter", stopAutoplay);
    card.addEventListener("mouseleave", startAutoplay);
  });
 
  /* Clicking a non-active card jumps to it */
  cards.forEach((card, i) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".ed-carousel-overlay")) return;
      if (i !== currentIndex) { currentIndex = i; updateCarouselState(); resetAutoplay(); }
    });
  });
 
  /* Scroll reveal */
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !isRevealed) {
        isRevealed = true;
        if (header) header.classList.add("ed-carousel-visible");
        cards.forEach((card) => card.classList.add("ed-carousel-visible"));
        if (controls) controls.classList.add("ed-carousel-visible");
        updateCarouselState();
        startAutoplay();
        sectionObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
 
  if (section) sectionObserver.observe(section);
  else { updateCarouselState(); startAutoplay(); isRevealed = true; }
 
  /* Modal */
  const modal        = document.getElementById("ed-gallery-modal");
  const modalImg     = document.getElementById("ed-modal-target-img");
  const modalCaption = document.getElementById("ed-modal-caption");
  const modalClose   = document.getElementById("ed-modal-close");
 
  const openModal  = (src, cap) => {
    if (!modal) return;
    modalImg.src = src; modalCaption.textContent = cap;
    modal.classList.add("active"); document.body.style.overflow = "hidden";
  };
  const closeModal = () => { if (!modal) return; modal.classList.remove("active"); document.body.style.overflow = ""; };
 
  cards.forEach((card) => {
    const overlay   = card.querySelector(".ed-carousel-overlay");
    const imageNode = card.querySelector("img");
    if (overlay && imageNode) {
      overlay.addEventListener("click", (e) => {
        e.stopPropagation();
        openModal(imageNode.getAttribute("data-full") || imageNode.src, imageNode.getAttribute("alt") || "");
      });
    }
  });
 
  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("active")) closeModal();
  });
});