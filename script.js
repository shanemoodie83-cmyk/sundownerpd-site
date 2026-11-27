(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Logo / #top: always return to the very top, even if the hash is already #top
  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      if (location.hash !== "#top") {
        history.pushState(null, "", "#top");
      }
    });
  });

  // Sticky header shadow, mobile nav
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  const setOpen = (open) => {
    header.classList.toggle("is-open", open);
    toggle?.setAttribute("aria-expanded", String(open));
    toggle?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle?.addEventListener("click", () => setOpen(!header.classList.contains("is-open")));
  nav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));

  // Scroll reveal
  const reveal = document.querySelectorAll("[data-reveal]");
  if (reduce) {
    reveal.forEach((el) => el.classList.add("is-in"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveal.forEach((el) => io.observe(el));
  } else {
    reveal.forEach((el) => el.classList.add("is-in"));
  }

  // Phone tilt
  if (!reduce) {
    document.querySelectorAll("[data-tilt]").forEach((stage) => {
      const phone = stage.querySelector(".phone");
      if (!phone) return;
      stage.addEventListener("mousemove", (e) => {
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        phone.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`;
      });
      stage.addEventListener("mouseleave", () => { phone.style.transform = ""; });
    });
  }

  // Feature tour
  const screens = {
    log: {
      type: "img",
      src: "/img/shots/standards-tags.webp",
      alt: "Sundowner PD activity form with two fictional professional standards tagged, including Understand how students learn.",
      caption: "A sample from the app, using fictional teacher data only."
    },
    snap: {
      type: "img",
      src: "/img/shots/snap-review.webp",
      alt: "Sundowner PD Snap PD review screen for a fictional certificate, with a drafted reflection to check before saving.",
      caption: "A sample from the app, using fictional teacher data only."
    },
    cycle: {
      type: "img",
      src: "/img/shots/home-progress.webp",
      alt: "Sundowner PD home screen for a fictional teacher, showing 105 of 100 example hours logged and a certificate expiry reminder.",
      caption: "A sample from the app, using fictional teacher data only."
    },
    pack: {
      type: "img",
      src: "/img/shots/pre-export-check.webp",
      alt: "Sundowner PD home list with a Create evidence pack button, using fictional teacher records.",
      caption: "A sample from the app, using fictional teacher data only. Further down the page, you can see a sample pack for Avery Chen."
    },
    care: {
      type: "img",
      src: "/img/shots/home-expiry.webp",
      alt: "Sundowner PD home screen with a certificate expiry reminder for a fictional teacher who is on track.",
      caption: "A sample from the app, using fictional teacher data only."
    }
  };

  const tabs = [...document.querySelectorAll(".tour-item")];
  const img = document.getElementById("tour-img");
  const placeholder = document.getElementById("tour-placeholder");
  const caption = document.getElementById("tour-caption");

  const show = (key, { focus = false } = {}) => {
    const data = screens[key];
    if (!data) return;
    tabs.forEach((t) => {
      const on = t.dataset.key === key;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      if (on && focus) t.focus();
    });
    if (data.type === "img") {
      placeholder.hidden = true;
      img.hidden = false;
      img.src = data.src;
      img.alt = data.alt || "";
      if (caption && data.caption) caption.textContent = data.caption;
    } else {
      img.hidden = true;
      img.alt = "";
      placeholder.hidden = false;
      placeholder.innerHTML = `<span class="needed">Screenshot coming soon</span><strong>${data.title}</strong><p>${data.body}</p>`;
      if (caption) caption.textContent = "Screenshot coming soon. It will use fictional data only.";
    }
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(tab.dataset.key));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        show(tabs[(i + 1) % tabs.length].dataset.key, { focus: true });
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        show(tabs[(i - 1 + tabs.length) % tabs.length].dataset.key, { focus: true });
      }
    });
  });

  // mailto links do nothing on some Windows PCs with no mail app set.
  document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
    if (link.closest(".cta-inner") && document.querySelector(".cta-mailto-help")) return;
    link.addEventListener("click", () => {
      window.setTimeout(() => {
        if (document.querySelector(".mailto-fallback")) return;
        const note = document.createElement("p");
        note.className = "mailto-fallback";
        note.setAttribute("role", "status");
        note.innerHTML = "If your email app doesn’t open, send a message to <a href=\"mailto:support@sundownerpd.com?subject=Founding%20teacher%20spot\">support@sundownerpd.com</a> with the subject “Founding teacher spot”.";
        link.insertAdjacentElement("afterend", note);
      }, 600);
    });
  });

  // Demo videos: play while on screen, unless reduced motion
  const videos = document.querySelectorAll(".demo-frame video");
  if (videos.length) {
    if (reduce) {
      videos.forEach((v) => { v.pause(); v.currentTime = 0; });
    } else if ("IntersectionObserver" in window) {
      const vio = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          const v = e.target;
          if (e.isIntersecting) v.play().catch(() => {});
          else v.pause();
        });
      }, { threshold: 0.35 });
      videos.forEach((v) => vio.observe(v));
    } else {
      videos.forEach((v) => v.play().catch(() => {}));
    }
  }

  // Animate ring when visible
  const card = document.querySelector(".ring-card");
  const count = document.getElementById("ring-count");
  const runRing = () => {
    if (!card) return;
    card.classList.add("is-on");
    if (!count) return;
    const target = 62;
    if (reduce) { count.textContent = String(target); return; }
    const start = performance.now();
    const dur = 1400;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      count.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (card) {
    if (reduce) runRing();
    else if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runRing();
          io.disconnect();
        }
      }, { threshold: 0.45 });
      io.observe(card);
    } else runRing();
  }
})();
