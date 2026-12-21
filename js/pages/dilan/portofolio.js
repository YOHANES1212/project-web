/* ==========================================================================
   Halaman Portofolio Dilan  (js/pages/dilan/portofolio.js)

   Daftar isi
   1. Foto hero mengecil saat di-scroll
   2. Teks hero: efek mengetik + muncul bergantian
   3. Skills: hitung jumlah skill
   4. Kartu muncul saat di-scroll (.reveal)
   5. Slider project + popup detail

   Seluruh kode dibungkus fungsi yang langsung dijalankan (IIFE), jadi
   variabelnya tidak bocor ke global dan tidak bentrok dengan script
   anggota tim lain di halaman yang sama.
   ========================================================================== */

(() => {
  "use strict";

  /* ---------- Pengaturan ---------- */
  const PHOTO_SHRINK_DISTANCE = 500;  // jarak scroll (px) sampai foto selesai mengecil
  const TYPING_SPEED = 60;            // jeda antar huruf saat mengetik (ms)
  const AUTO_SLIDE_DELAY = 4000;      // jeda slide project otomatis (ms)

  // Hormati pengguna yang mematikan animasi di perangkatnya
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initHeroPhoto();
  initHeroText();
  initSkillCounts();
  initScrollReveal();
  initProjectSlider();


  /* ==========================================================================
     1. FOTO HERO
     ========================================================================== */
  function initHeroPhoto() {
    const photo = document.querySelector(".portfolio-photo");
    if (!photo || reduceMotion) return;

    function shrinkPhoto() {
      // progress: 0 di paling atas, 1 setelah scroll sejauh PHOTO_SHRINK_DISTANCE
      const progress = Math.min(window.scrollY / PHOTO_SHRINK_DISTANCE, 1);
      // Skala turun dari 1.1 ke 1. Tidak boleh di bawah 1 karena foto memenuhi
      // seluruh hero: kalau lebih kecil, tepi foto terlihat dan muncul celah kosong.
      photo.style.transform = `scale(${1.1 - progress * 0.1})`;
    }

    window.addEventListener("scroll", shrinkPhoto, { passive: true });
    shrinkPhoto();
  }


  /* ==========================================================================
     2. TEKS HERO
     Elemen [data-typing] diketik satu per satu, lalu elemen [.hero-reveal]
     muncul bergantian.
     ========================================================================== */
  function initHeroText() {
    const typingEls = [...document.querySelectorAll("[data-typing]")];

    // Ketik satu elemen; mengembalikan Promise yang selesai saat huruf terakhir muncul
    function typeText(el) {
      return new Promise((resolve) => {
        const text = el.textContent.trim();

        // Seluruh teks tetap ada di halaman: bagian yang sudah diketik terlihat,
        // sisanya transparan. Jadi tinggi dan baris teks tidak bergeser selama mengetik.
        el.setAttribute("aria-label", text);   // pembaca layar membaca teks utuh
        el.innerHTML =
          '<span class="typed-visible" aria-hidden="true"></span>' +
          '<span class="typed-rest" aria-hidden="true"></span>';
        const visible = el.querySelector(".typed-visible");
        const rest = el.querySelector(".typed-rest");
        rest.textContent = text;
        el.classList.add("is-ready", "is-typing");

        let typed = 0;
        const timer = setInterval(() => {
          typed++;
          visible.textContent = text.slice(0, typed);
          rest.textContent = text.slice(typed);

          if (typed >= text.length) {
            clearInterval(timer);
            // Selesai: kembalikan ke teks biasa dan hapus kursor
            el.textContent = text;
            el.removeAttribute("aria-label");
            el.classList.remove("is-typing");
            resolve();
          }
        }, TYPING_SPEED);
      });
    }

    // Ketik elemen secara berurutan (await menunggu elemen sebelumnya selesai)
    async function typeAll() {
      for (const el of typingEls) await typeText(el);
    }

    // Peran, info kuliah, bio, dan tombol muncul bergantian setelah mengetik selesai
    function revealRest() {
      document.querySelectorAll(".hero-reveal").forEach((el, i) => {
        el.style.setProperty("--d", i);   // urutan dipakai CSS untuk jeda antar elemen
        el.classList.add("is-in");
      });
    }

    if (reduceMotion) {
      // Tanpa animasi: langsung tampilkan semuanya
      typingEls.forEach((el) => el.classList.add("is-ready"));
      revealRest();
    } else {
      // Tunggu font siap supaya baris teks sudah final sebelum mengetik
      document.fonts.ready.then(typeAll).then(revealRest);
    }
  }


  /* ==========================================================================
     3. SKILLS
     ========================================================================== */
  function initSkillCounts() {
    document.querySelectorAll(".skill-group").forEach((group) => {
      const chips = group.querySelectorAll(".skill-chip");
      group.querySelector(".skill-count").textContent = `${chips.length} skills`;
      // Nomor urut chip dipakai CSS untuk jeda munculnya (satu per satu)
      chips.forEach((chip, i) => chip.style.setProperty("--i", i));
    });
  }


  /* ==========================================================================
     4. KARTU MUNCUL SAAT DI-SCROLL
     Elemen ber-class .reveal mendapat .is-visible begitu masuk layar.
     Kelas .reveal-ready dipasang di sini; tanpa JS, elemen tetap terlihat.
     ========================================================================== */
  function initScrollReveal() {
    if (!("IntersectionObserver" in window)) return;

    document.documentElement.classList.add("reveal-ready");

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);   // cukup sekali
      });
    }, { threshold: 0.2 });

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  }


  /* ==========================================================================
     5. SLIDER PROJECT + POPUP DETAIL
     ========================================================================== */
  function initProjectSlider() {
    const slider = document.querySelector(".project-slider");
    if (!slider) return;

    const track = slider.querySelector("[data-project-track]");
    const cards = [...track.querySelectorAll(".project-card")];
    const dotsBox = slider.querySelector("[data-project-dots]");
    const prevBtn = slider.querySelector(".project-arrow--prev");
    const nextBtn = slider.querySelector(".project-arrow--next");
    const modal = document.querySelector("[data-project-modal]");

    let current = 0;    // indeks kartu yang sedang di tengah
    let timer = null;   // id timer auto slide

    /* ----- Navigasi ----- */

    // Geser track supaya kartu ke-index berada tepat di tengah.
    // offsetLeft dihitung relatif ke track (track berposisi relative).
    function goTo(index, smooth = true) {
      const i = (index + cards.length) % cards.length;   // kembali ke awal bila lewat ujung
      const card = cards[i];
      const left = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
      track.scrollTo({ left, behavior: smooth && !reduceMotion ? "smooth" : "auto" });
    }

    // Tandai kartu yang paling dekat dengan titik tengah track.
    // Dipanggil dari event scroll, jadi swipe, panah, titik, dan auto slide
    // semuanya konsisten.
    function updateActive() {
      const center = track.scrollLeft + track.clientWidth / 2;
      let closest = 0;
      let minDistance = Infinity;

      cards.forEach((card, i) => {
        const distance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
        if (distance < minDistance) {
          minDistance = distance;
          closest = i;
        }
      });

      current = closest;
      cards.forEach((card, i) => card.classList.toggle("is-active", i === current));
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === current);
        dot.toggleAttribute("aria-current", i === current);
      });
    }

    // Satu titik navigasi untuk setiap kartu
    const dots = cards.map((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "project-dot";
      dot.setAttribute("aria-label", `Go to project ${i + 1}`);
      dot.addEventListener("click", () => { goTo(i); startAuto(); });
      dotsBox.appendChild(dot);
      return dot;
    });

    // Throttle dengan requestAnimationFrame: maksimal satu pembaruan per frame
    let ticking = false;
    track.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { updateActive(); ticking = false; });
    }, { passive: true });

    prevBtn.addEventListener("click", () => { goTo(current - 1); startAuto(); });
    nextBtn.addEventListener("click", () => { goTo(current + 1); startAuto(); });

    // Saat ukuran layar berubah, pusatkan lagi kartu yang aktif
    window.addEventListener("resize", () => goTo(current, false));

    /* ----- Auto slide ----- */

    // Pindah ke kartu berikutnya setiap AUTO_SLIDE_DELAY.
    // Tidak jalan bila animasi dimatikan, atau saat popup sedang terbuka.
    function startAuto() {
      stopAuto();
      if (reduceMotion || (modal && modal.open)) return;
      timer = setInterval(() => goTo(current + 1), AUTO_SLIDE_DELAY);
    }

    function stopAuto() {
      clearInterval(timer);
      timer = null;
    }

    // Berhenti saat pengguna sedang berinteraksi, lanjut setelah selesai
    slider.addEventListener("mouseenter", stopAuto);
    slider.addEventListener("mouseleave", startAuto);
    slider.addEventListener("focusin", stopAuto);
    slider.addEventListener("focusout", startAuto);
    slider.addEventListener("touchstart", stopAuto, { passive: true });
    slider.addEventListener("touchend", startAuto, { passive: true });

    // Berhenti saat tab tidak terlihat supaya tidak "loncat" saat kembali
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAuto(); else startAuto();
    });

    /* ----- Popup detail ----- */

    // Klik kartu: kalau bukan yang di tengah, pusatkan dulu; kalau sudah di tengah, buka popup
    track.addEventListener("click", (e) => {
      const card = e.target.closest(".project-card");
      if (!card) return;

      const index = cards.indexOf(card);
      if (index !== current) {
        goTo(index);
        startAuto();
      } else {
        openModal(card);
      }
    });

    // Isi popup dari kartu yang diklik, jadi data project cukup ditulis sekali di HTML
    function openModal(card) {
      if (!modal) return;

      modal.querySelector("[data-modal-title]").textContent = card.querySelector("h3").textContent;
      modal.querySelector("[data-modal-text]").textContent =
        card.dataset.details || card.querySelector("p").textContent;
      modal.querySelector("[data-modal-cover]").replaceChildren(
        card.querySelector(".project-cover").cloneNode(true)
      );
      modal.querySelector("[data-modal-tags]").replaceChildren(
        ...[...card.querySelectorAll(".project-tags li")].map((li) => li.cloneNode(true))
      );

      // Tombol link hanya tampil kalau kartu punya data-link
      const link = modal.querySelector("[data-modal-link]");
      if (card.dataset.link) {
        link.href = card.dataset.link;
        link.hidden = false;
      } else {
        link.removeAttribute("href");
        link.hidden = true;
      }

      stopAuto();
      modal.showModal();   // popup modal: backdrop, Esc, dan fokus keyboard ditangani browser
    }

    if (modal) {
      // Tombol X menutup popup
      modal.querySelector("[data-modal-close]").addEventListener("click", () => modal.close());

      // Klik area gelap (backdrop) juga menutup. Karena padding dialog 0,
      // target klik hanya berupa dialog itu sendiri bila mengenai backdrop.
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

      // Setelah ditutup (X, Esc, atau backdrop), auto slide lanjut lagi
      modal.addEventListener("close", startAuto);
    }

    updateActive();
    startAuto();
  }
})();