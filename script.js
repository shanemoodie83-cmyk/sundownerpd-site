(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
      src: "/img/phone-evidence-list.png",
      alt: "Sundowner PD list of two fictional professional learning records, with hours, dates, and an evidence pack button.",
      caption: "Fictional demo records from an earlier build. A current screenshot will replace this shortly."
    },
    snap: {
      type: "placeholder",
      title: "Snap PD",
      body: "A screenshot is coming soon: a fictional certificate, the drafted reflection, and the review screen before save."
    },
    cycle: {
      type: "placeholder",
      title: "Your cycle",
      body: "A screenshot is coming soon: Home, with the progress ring and a calm behind-pace note, using fictional data only."
    },
    pack: {
      type: "placeholder",
      title: "Evidence pack",
      body: "A screenshot of the export screen is coming soon. Further down the page, you can already see a sample pack for a fictional teacher, Avery Chen."
    },
    care: {
      type: "placeholder",
      title: "Stay ahead",
      body: "A screenshot is coming soon: a certificate expiry reminder and a careful-counting warning, using fictional data only."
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
