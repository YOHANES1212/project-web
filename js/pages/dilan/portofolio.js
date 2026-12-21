/* ==========================================================================
   Halaman Portofolio Dilan  (js/pages/dilan/portofolio.js)

   Daftar isi
   1. Skills: hitung jumlah skill
   2. Slider project (auto slide) + popup detail

   Seluruh kode dibungkus fungsi yang langsung dijalankan (IIFE), jadi
   variabelnya tidak bocor ke global dan tidak bentrok dengan script
   anggota tim lain di halaman yang sama.
   ========================================================================== */

(() => {
  "use strict";

  /* ---------- Pengaturan ---------- */
  const AUTO_SLIDE_DELAY = 4000;      // jeda slide project otomatis (ms)

  initSkillCounts();
  initProjectSlider();


  /* ==========================================================================
     1. SKILLS
     ========================================================================== */
  function initSkillCounts() {
    document.querySelectorAll(".skill-group").forEach((group) => {
      const chips = group.querySelectorAll(".skill-chip");
      group.querySelector(".skill-count").textContent = `${chips.length} skills`;
    });
  }


  /* ==========================================================================
     2. SLIDER PROJECT + POPUP DETAIL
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
      track.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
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

    track.addEventListener("scroll", updateActive, { passive: true });

    prevBtn.addEventListener("click", () => { goTo(current - 1); startAuto(); });
    nextBtn.addEventListener("click", () => { goTo(current + 1); startAuto(); });

    // Saat ukuran layar berubah, pusatkan lagi kartu yang aktif
    window.addEventListener("resize", () => goTo(current, false));

    /* ----- Auto slide ----- */

    // Pindah ke kartu berikutnya setiap AUTO_SLIDE_DELAY.
    // Tidak jalan saat popup sedang terbuka.
    function startAuto() {
      stopAuto();
      if (modal && modal.open) return;
      timer = setInterval(() => goTo(current + 1), AUTO_SLIDE_DELAY);
    }

    function stopAuto() {
      clearInterval(timer);
      timer = null;
    }

    // Berhenti saat kursor di atas slider, lanjut saat kursor pergi
    slider.addEventListener("mouseenter", stopAuto);
    slider.addEventListener("mouseleave", startAuto);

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