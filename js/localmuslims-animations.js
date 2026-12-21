/**
 * Local Muslims — Advanced Animations & Interactive Experience
 * Powered by Lenis, GSAP ScrollTrigger, and Physics-based Micro-Interactions
 */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* ==========================================================================
     1. LENIS SMOOTH SCROLLING ENGINE
     ========================================================================== */
  let lenisInstance = null;

  if (typeof Lenis !== "undefined") {
    try {
      lenisInstance = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        smoothTouch: false,
        wheelMultiplier: 1.05,
      });

      // Synchronize Lenis with GSAP ScrollTrigger
      if (typeof ScrollTrigger !== "undefined" && typeof gsap !== "undefined") {
        lenisInstance.on("scroll", ScrollTrigger.update);

        gsap.ticker.add((time) => {
          lenisInstance.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenisInstance.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }

      // Smooth scroll on anchor link clicks
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", function (e) {
          const targetId = this.getAttribute("href");
          if (targetId && targetId !== "#" && targetId.length > 1) {
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
              e.preventDefault();
              lenisInstance.scrollTo(targetEl, { offset: -70, duration: 1.2 });
            }
          }
        });
      });

      console.log("Lenis Smooth Scroll Initialized successfully!");
    } catch (err) {
      console.warn("Lenis init fallback:", err);
    }
  }

  /* ==========================================================================
     2. READING PROGRESS BAR
     ========================================================================== */
  const progressBar = document.getElementById("reading-progress");
  if (progressBar) {
    window.addEventListener(
      "scroll",
      () => {
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
        progressBar.style.width = scrolled + "%";
      },
      { passive: true }
    );
  }

  /* ==========================================================================
     3. GSAP HERO SECTION ENTRANCE TIMELINE
     ========================================================================== */
  if (typeof gsap !== "undefined") {
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

    // Hero subtitle badge
    if (document.querySelector(".banner-content .sub-title")) {
      heroTl.fromTo(
        ".banner-content .sub-title",
        { y: -30, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.8, delay: 0.2 }
      );
    }

    // Hero title
    if (document.querySelector(".banner-content .title")) {
      heroTl.fromTo(
        ".banner-content .title",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9 },
        "-=0.5"
      );
    }

    // Hero text
    if (document.querySelector(".banner-content .text")) {
      heroTl.fromTo(
        ".banner-content .text",
        { y: 25, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8 },
        "-=0.6"
      );
    }

    // Hero action buttons
    if (document.querySelector(".banner-content .btn-box")) {
      heroTl.fromTo(
        ".banner-content .btn-box a",
        { y: 25, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.15 },
        "-=0.5"
      );
    }

    // Hero badge pills
    if (document.querySelectorAll(".hero-badges-wrap .badge-pill").length) {
      heroTl.fromTo(
        ".hero-badges-wrap .badge-pill",
        { y: 20, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.1 },
        "-=0.4"
      );
    }

    // Continuous floating decorative elements
    const floatingLeaves = document.querySelectorAll(".banner-section .leaf, .about-section .shape");
    floatingLeaves.forEach((leaf, i) => {
      gsap.to(leaf, {
        y: -16,
        rotation: i % 2 === 0 ? 3 : -3,
        duration: 3.5 + i * 0.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });

    /* ==========================================================================
       4. HIGHWAY ROUTE DRAWING ANIMATION (GSAP ScrollTrigger)
       ========================================================================== */
    if (typeof ScrollTrigger !== "undefined") {
      const highwayCard = document.getElementById("highwayRouteCard");
      const highwayProgress = document.getElementById("highwayProgress");
      const routeNodes = document.querySelectorAll(".route-node-item");

      if (highwayCard && highwayProgress) {
        ScrollTrigger.create({
          trigger: highwayCard,
          start: "top 80%",
          onEnter: () => {
            highwayProgress.style.width = "100%";
            gsap.fromTo(
              routeNodes,
              { y: 20, opacity: 0, scale: 0.9 },
              { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.2, ease: "back.out(1.5)" }
            );
          },
        });
      }

      /* ==========================================================================
         5. SCROLLTRIGGER STAGGER ENTRANCES FOR KEY SECTIONS
         ========================================================================== */
      // Halal verification cards
      if (document.querySelectorAll(".causes-block").length) {
        gsap.from(".causes-block", {
          scrollTrigger: {
            trigger: ".our-causes",
            start: "top 75%",
          },
          y: 40,
          opacity: 0,
          duration: 0.8,
          stagger: 0.18,
          ease: "power2.out",
        });
      }

      // App feature cards
      if (document.querySelectorAll(".service-block").length) {
        gsap.from(".service-block", {
          scrollTrigger: {
            trigger: ".service-section",
            start: "top 75%",
          },
          y: 45,
          opacity: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power2.out",
        });
      }

      // Who it's for audience cards
      if (document.querySelectorAll(".team-block-two").length) {
        gsap.from(".team-block-two", {
          scrollTrigger: {
            trigger: ".team-section",
            start: "top 75%",
          },
          y: 40,
          opacity: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power2.out",
        });
      }

      // FAQs Accordion items
      if (document.querySelectorAll(".accordion-box3 .block").length) {
        gsap.from(".accordion-box3 .block", {
          scrollTrigger: {
            trigger: ".faqs-section-home1",
            start: "top 75%",
          },
          y: 25,
          opacity: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: "power2.out",
        });
      }
    }
  }

  /* ==========================================================================
     6. PHYSICS 3D PERSPECTIVE TILT ON CARD HOVER (Motion Style)
     ========================================================================== */
  const tiltCards = document.querySelectorAll(
    ".causes-block .inner-block, .service-block .inner-box, .event-block .inner-box, .team-block-two .inner-box, .why-pill-card, .why-gap-card"
  );

  tiltCards.forEach((card) => {
    card.style.transformStyle = "preserve-3d";
    card.style.transition = "transform 0.25s ease-out, box-shadow 0.25s ease-out";

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Subtle tilt angles (max +/- 4 deg)
      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)";
    });
  });

  /* ==========================================================================
     7. LIVE PRAYER TIME STATUS (DFW Time-aware Indicator)
     ========================================================================== */
  function updateLivePrayer() {
    const timeSec = document.querySelector(".time-section");
    if (!timeSec) return;

    // Check if live badge already exists
    let liveBadge = document.getElementById("dfwLivePrayerBadge");
    if (!liveBadge) {
      const titleBox = timeSec.querySelector(".sec-title");
      if (titleBox) {
        liveBadge = document.createElement("div");
        liveBadge.id = "dfwLivePrayerBadge";
        liveBadge.className = "prayer-live-badge";
        liveBadge.innerHTML = '<span class="live-pulse-dot"></span> <span id="dfwLiveStatusText">Live in DFW • Next: Dhuhr in 45m</span>';
        titleBox.parentNode.insertBefore(liveBadge, titleBox);
      }
    }

    // Get current time in America/Chicago
    try {
      const now = new Date();
      const dfwTimeStr = now.toLocaleTimeString("en-US", { timeZone: "America/Chicago", hour: "2-digit", minute: "2-digit", hour12: false });
      const [hour, minute] = dfwTimeStr.split(":").map(Number);
      const totalMinutes = hour * 60 + minute;

      // Approximate DFW prayer times in minutes from midnight
      // Fajr ~6:00 (360), Dhuhr ~12:30 (750), Asr ~15:45 (945), Maghrib ~17:35 (1055), Isha ~19:00 (1140)
      let nextPrayer = "Fajr";
      let diff = 360 - totalMinutes;

      if (totalMinutes < 360) {
        nextPrayer = "Fajr";
        diff = 360 - totalMinutes;
      } else if (totalMinutes < 750) {
        nextPrayer = "Dhuhr";
        diff = 750 - totalMinutes;
      } else if (totalMinutes < 945) {
        nextPrayer = "Asr";
        diff = 945 - totalMinutes;
      } else if (totalMinutes < 1055) {
        nextPrayer = "Maghrib";
        diff = 1055 - totalMinutes;
      } else if (totalMinutes < 1140) {
        nextPrayer = "Isha";
        diff = 1140 - totalMinutes;
      } else {
        nextPrayer = "Fajr";
        diff = 24 * 60 - totalMinutes + 360;
      }

      const diffHours = Math.floor(diff / 60);
      const diffMins = diff % 60;
      const timeRemaining = diffHours > 0 ? `${diffHours}h ${diffMins}m` : `${diffMins}m`;

      const statusText = document.getElementById("dfwLiveStatusText");
      if (statusText) {
        statusText.innerHTML = `Live in DFW • Next Iqamah: <strong>${nextPrayer}</strong> in ${timeRemaining}`;
      }
    } catch (e) {
      // Graceful fallback
    }
  }

  updateLivePrayer();
  setInterval(updateLivePrayer, 60000);
});
