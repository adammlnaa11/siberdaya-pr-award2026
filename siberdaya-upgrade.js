/* =========================================================
   SIBERDAYA v2 UPGRADE SCRIPT
   1. Membaca aset sesuai nama file & kapitalisasi asli di "info SIGAP 2026/"
   2. Auto-replace Logo & Maskot ke logo_baru.jpeg & Sera.PNG
   3. Auto-render Galeri Poster & Media Kampanye (tanpa PDF)
   4. Fitur Tur Interaktif 10-60 Detik (Auto-play + Suara ID)
   ========================================================= */

(function () {
  const BASE_DIR = "info SIGAP 2026/";

  const ASSETS = {
    logo: encodeURI(BASE_DIR + "logo_baru.jpeg"),
    logoFallback: encodeURI(BASE_DIR + "logo.jpeg"),
    sera: encodeURI(BASE_DIR + "Sera.PNG"),
    seraFallback: encodeURI(BASE_DIR + "Maskot.png"),
    posters: [
      {
        tag: "Undangan Kegiatan",
        title: "Sosialisasi & Pelatihan SIGAP 2026",
        desc: "Pelaksanaan di Kantor RW 014 Baktijaya, Sukmajaya, Depok bersama mitra Mayomi.",
        img: encodeURI(BASE_DIR + "poster undangan V2.jpg"),
      },
      {
        tag: "Rekrutmen & Penyaluran",
        title: "Lowongan Therapist Massage Mayomi",
        desc: "Peluang karier langsung setelah lulus pelatihan untuk perempuan usia 18–35 tahun.",
        img: encodeURI(BASE_DIR + "Poster Loker V2.png"),
      },
      {
        tag: "Media Lapangan",
        title: "Spanduk Sosialisasi SIBERDAYA",
        desc: "Media publikasi utama kegiatan edukasi dan pemberdayaan masyarakat di lapangan.",
        img: encodeURI(BASE_DIR + "Spanduk Sosialisasi V2.png"),
      },
      {
        tag: "X-Banner Event",
        title: "X-Banner Sosialisasi Program",
        desc: "Informasi alur pendaftaran, syarat peserta, dan manfaat sertifikasi pelatihan.",
        img: encodeURI(BASE_DIR + "X-banner sosialisasi V2.png"),
      },
      {
        tag: "X-Banner Wilayah",
        title: "X-Banner Sosialisasi Kaliabang",
        desc: "Perluasan jangkauan informasi program pemberdayaan ke titik komunitas mitra.",
        img: encodeURI(BASE_DIR + "X banner kaliabang V2.jpg"),
      },
    ],
  };

  // 1. Ganti otomatis Logo & Maskot di seluruh halaman
  function swapBrandAssets() {
    document.querySelectorAll("img").forEach((img) => {
      const rawSrc = img.getAttribute("src") || "";
      const src = decodeURIComponent(rawSrc).toLowerCase();
      const alt = (img.getAttribute("alt") || "").toLowerCase();

      // Abaikan gambar di dalam galeri poster dan modal tur agar tidak tertimpa
      if (img.closest("#sd-poster-gallery") || img.closest("#sd-tour-modal")) return;

      if (
        src.includes("logo.jpeg") ||
        src.includes("logo dan taglinepr.jpeg") ||
        src.includes("logo-baru") ||
        (alt.includes("logo") && !src.includes("ig") && !src.includes("wa"))
      ) {
        img.onerror = function () {
          this.onerror = null;
          this.src = ASSETS.logoFallback;
        };
        img.src = ASSETS.logo;
        img.style.borderRadius = "10px";
        img.style.objectFit = "contain";
      }

      if (
        src.includes("maskot.png") ||
        src.includes("sera") ||
        alt.includes("maskot") ||
        alt.includes("siba") ||
        alt.includes("sera")
      ) {
        img.onerror = function () {
          this.onerror = null;
          this.src = ASSETS.seraFallback;
        };
        img.src = ASSETS.sera;
        img.alt = "Maskot Sera - SIBERDAYA";
        img.classList.add("sera-mascot-badge");
      }
    });

    // Perbarui favicon tab browser ke logo_baru.jpeg
    const favicon = document.querySelector("link[rel*='icon']");
    if (favicon) {
      favicon.href = ASSETS.logo;
    }
  }

  // 2. Render Galeri Poster di beranda, program, dan dokumentasi (hanya file gambar, tanpa PDF)
  function injectPosterGallery() {
    const path = window.location.pathname.toLowerCase();
    const isTargetPage =
      path.endsWith("/") ||
      path.endsWith("index.html") ||
      path.endsWith("dokumentasi.html") ||
      path.endsWith("program.html");

    if (!isTargetPage || document.getElementById("sd-poster-gallery")) return;

    const section = document.createElement("section");
    section.id = "sd-poster-gallery";
    section.className = "sd-poster-section";
    section.innerHTML = `
      <div class="sd-poster-header">
        <span class="sd-poster-pill">Media & Publikasi Kampanye</span>
        <h2 style="font-size:1.75rem;font-weight:800;color:#293823;margin:0 0 0.5rem;">
          Poster, Spanduk & Materi Sosialisasi
        </h2>
        <p style="color:#52614c;font-size:0.95rem;margin:0;">
          Klik pada poster untuk memperbesar detail publikasi program SIBERDAYA & Mayomi Family Massage & Wellness.
        </p>
      </div>
      <div class="sd-poster-grid">
        ${ASSETS.posters
          .map(
            (item) => `
          <article class="sd-poster-card" data-full="${item.img}">
            <img class="sd-poster-thumb" src="${item.img}" alt="${item.title}" loading="lazy" />
            <div class="sd-poster-body">
              <div>
                <div class="sd-poster-tag">${item.tag}</div>
                <h3 class="sd-poster-title">${item.title}</h3>
                <p class="sd-poster-desc">${item.desc}</p>
              </div>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;

    const footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(section, footer);
    } else {
      document.body.appendChild(section);
    }

    const lightbox = document.createElement("div");
    lightbox.className = "sd-lightbox";
    lightbox.innerHTML = `
      <button class="sd-lightbox-close" aria-label="Tutup">&times;</button>
      <img src="" alt="Preview Poster SIBERDAYA" />
    `;
    document.body.appendChild(lightbox);

    section.querySelectorAll(".sd-poster-card").forEach((card) => {
      card.addEventListener("click", () => {
        const imgEl = card.querySelector("img");
        lightbox.querySelector("img").src = imgEl ? imgEl.src : card.getAttribute("data-full");
        lightbox.classList.add("active");
      });
    });

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("sd-lightbox-close")) {
        lightbox.classList.remove("active");
      }
    });
  }

  // 3. Fitur Tur Interaktif 10 - 60 Detik
  const TOUR_SLIDES = [
    {
      badge: "01 • Apa Itu SIBERDAYA?",
      title: "Dari Pelatihan Gratis Menuju Kemandirian Ekonomi",
      text: "Halo! Aku Sera. SIBERDAYA adalah kampanye pemberdayaan yang menjembatani perempuan usia 18–35 tahun mendapatkan pelatihan terapis profesional gratis dan akses kerja nyata bersama Mayomi Family Massage & Wellness.",
      chips: ["Gratis 100%", "Perempuan 18–35 Thn", "Mitra Industri Mayomi"],
      link: "index.html",
      linkLabel: "Lihat Beranda",
    },
    {
      badge: "02 • Program SIGAP 2026",
      title: "Kurikulum Praktik, Sertifikasi & Penyaluran Kerja",
      text: "Peserta dibekali keterampilan teknik massage & wellness berstandar industri, etika pelayanan, hingga penempatan kerja di cabang Mayomi (Pasar Minggu, Kebayoran Lama, Bintaro, dan Gading Serpong).",
      chips: ["Lokasi: Cipulir, Kebayoran Lama", "Sertifikat Resmi", "Siap Kerja"],
      link: "program.html",
      linkLabel: "Buka Halaman Program",
    },
    {
      badge: "03 • Aksi & Media Kampanye",
      title: "Sosialisasi Lapangan & Dokumentasi Kegiatan",
      text: "Kampanye dijalankan secara terintegrasi melalui sosialisasi warga di Kantor RW 014 Baktijaya Depok, distribusi poster rekrutmen, spanduk lapangan, dan publikasi digital.",
      chips: ["RW 014 Baktijaya Depok", "Poster & X-Banner", "Dokumentasi Nyata"],
      link: "dokumentasi.html",
      linkLabel: "Lihat Dokumentasi & Poster",
    },
    {
      badge: "04 • Kolaborasi Tim & Ekosistem",
      title: "Digerakkan oleh 8 Divisi & 54 Anggota Panitia",
      text: "Seluruh strategi komunikasi, desain identitas visual, produksi konten, hubungan mitra, dan pengelolaan acara dirancang terstruktur oleh 8 divisi panitia PR Award 2026.",
      chips: ["8 Divisi Terintegrasi", "54 Mahasiswa", "PR Award 2026"],
      link: "tim.html",
      linkLabel: "Kenali Tim Kami",
    },
    {
      badge: "05 • Layanan Informasi & Konsultasi",
      title: "Tanya Jawab Instan via FAQ, AI Assistant & WhatsApp",
      text: "Calon peserta dan dewan juri dapat mengecek kelayakan syarat, menanyakan detail program lewat asisten AI Sera di website, atau terhubung langsung ke WhatsApp resmi SIBERDAYA.",
      chips: ["Cek Syarat Cepat", "AI Chatbot Sera", "WA: +62 889-9131-2064"],
      link: "faq.html",
      linkLabel: "Buka Halaman FAQ",
    },
  ];

  function initExpressTour() {
    if (document.getElementById("sd-tour-launcher")) return;

    const launcher = document.createElement("button");
    launcher.id = "sd-tour-launcher";
    launcher.className = "sd-tour-launcher";
    launcher.innerHTML = `<span class="sd-tour-pulse"></span><span>▶ Tur Web (10–60 Detik)</span>`;
    document.body.appendChild(launcher);

    const modal = document.createElement("div");
    modal.id = "sd-tour-modal";
    modal.className = "sd-tour-modal";
    modal.innerHTML = `
      <div class="sd-tour-box">
        <div class="sd-tour-top">
          <div class="sd-tour-bars" id="sd-tour-bars">
            ${TOUR_SLIDES.map(() => `<div class="sd-tour-bar"><div class="sd-tour-bar-fill"></div></div>`).join("")}
          </div>
          <div class="sd-tour-controls-top">
            <div class="sd-duration-group" title="Pilih total durasi tur">
              <button class="sd-dur-btn" data-sec="15">15 Detik</button>
              <button class="sd-dur-btn active" data-sec="30">30 Detik</button>
              <button class="sd-dur-btn" data-sec="60">60 Detik</button>
            </div>
            <div class="sd-tour-actions-top">
              <button class="sd-icon-btn" id="sd-voice-btn">🔇 Suara: Off</button>
              <button class="sd-icon-btn" id="sd-pause-btn">⏸ Jeda</button>
              <button class="sd-icon-btn" id="sd-close-tour">✕ Tutup</button>
            </div>
          </div>
        </div>

        <div class="sd-tour-body">
          <img class="sd-tour-sera" src="${ASSETS.sera}" alt="Maskot Sera"
            onerror="this.onerror=null;this.src='${ASSETS.seraFallback}';" />
          <div>
            <span class="sd-tour-badge" id="sd-slide-badge"></span>
            <h3 class="sd-tour-heading" id="sd-slide-title"></h3>
            <p class="sd-tour-text" id="sd-slide-text"></p>
            <div class="sd-tour-highlights" id="sd-slide-chips"></div>
            <a id="sd-slide-link" href="index.html" style="display:inline-block;font-size:0.84rem;font-weight:700;color:#455c3b;text-decoration:underline;"></a>
          </div>
        </div>

        <div class="sd-tour-bottom">
          <span id="sd-timer-label" style="font-size:0.8rem;font-weight:700;color:#293823;">Slide 1 / ${TOUR_SLIDES.length}</span>
          <div style="display:flex;gap:0.5rem;">
            <button class="sd-nav-btn" id="sd-prev-btn">← Sebelumnya</button>
            <button class="sd-nav-btn primary" id="sd-next-btn">Lanjut →</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    let currentIdx = 0;
    let totalSeconds = 30;
    let paused = false;
    let voiceOn = false;
    let elapsed = 0;
    let timer = null;

    const fills = modal.querySelectorAll(".sd-tour-bar-fill");
    const badgeEl = document.getElementById("sd-slide-badge");
    const titleEl = document.getElementById("sd-slide-title");
    const textEl = document.getElementById("sd-slide-text");
    const chipsEl = document.getElementById("sd-slide-chips");
    const linkEl = document.getElementById("sd-slide-link");
    const timerLabel = document.getElementById("sd-timer-label");
    const pauseBtn = document.getElementById("sd-pause-btn");
    const voiceBtn = document.getElementById("sd-voice-btn");

    function speakSlide(text) {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      if (!voiceOn) return;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "id-ID";
      utter.rate = totalSeconds <= 15 ? 1.25 : 1.05;
      window.speechSynthesis.speak(utter);
    }

    function renderSlide(idx) {
      currentIdx = idx;
      elapsed = 0;
      const slide = TOUR_SLIDES[currentIdx];
      badgeEl.textContent = slide.badge;
      titleEl.textContent = slide.title;
      textEl.textContent = slide.text;
      chipsEl.innerHTML = slide.chips.map((c) => `<span class="sd-tour-chip">✓ ${c}</span>`).join("");
      linkEl.href = slide.link;
      linkEl.textContent = `${slide.linkLabel} →`;

      fills.forEach((f, i) => {
        f.style.width = i < currentIdx ? "100%" : "0%";
      });

      const perSlide = Math.round(totalSeconds / TOUR_SLIDES.length);
      timerLabel.textContent = `Slide ${currentIdx + 1}/${TOUR_SLIDES.length} • ~${perSlide} dtk/slide`;
      speakSlide(`${slide.title}. ${slide.text}`);
    }

    function startTicker() {
      clearInterval(timer);
      timer = setInterval(() => {
        if (paused || !modal.classList.contains("active")) return;
        const slideDurationMs = (totalSeconds * 1000) / TOUR_SLIDES.length;
        elapsed += 100;
        const pct = Math.min(100, (elapsed / slideDurationMs) * 100);
        fills[currentIdx].style.width = `${pct}%`;

        if (elapsed >= slideDurationMs) {
          if (currentIdx < TOUR_SLIDES.length - 1) {
            renderSlide(currentIdx + 1);
          } else {
            paused = true;
            pauseBtn.textContent = "↻ Ulangi";
          }
        }
      }, 100);
    }

    launcher.addEventListener("click", () => {
      paused = false;
      pauseBtn.textContent = "⏸ Jeda";
      modal.classList.add("active");
      renderSlide(0);
      startTicker();
    });

    document.getElementById("sd-close-tour").addEventListener("click", () => {
      modal.classList.remove("active");
      clearInterval(timer);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    });

    pauseBtn.addEventListener("click", () => {
      if (currentIdx === TOUR_SLIDES.length - 1 && elapsed >= (totalSeconds * 1000) / TOUR_SLIDES.length) {
        paused = false;
        pauseBtn.textContent = "⏸ Jeda";
        renderSlide(0);
        return;
      }
      paused = !paused;
      pauseBtn.textContent = paused ? "▶ Lanjut" : "⏸ Jeda";
    });

    voiceBtn.addEventListener("click", () => {
      voiceOn = !voiceOn;
      voiceBtn.textContent = voiceOn ? "🔊 Suara: On" : "🔇 Suara: Off";
      if (voiceOn) {
        const s = TOUR_SLIDES[currentIdx];
        speakSlide(`${s.title}. ${s.text}`);
      } else if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    });

    document.getElementById("sd-prev-btn").addEventListener("click", () => {
      paused = false;
      pauseBtn.textContent = "⏸ Jeda";
      renderSlide(currentIdx > 0 ? currentIdx - 1 : 0);
    });

    document.getElementById("sd-next-btn").addEventListener("click", () => {
      paused = false;
      pauseBtn.textContent = "⏸ Jeda";
      if (currentIdx < TOUR_SLIDES.length - 1) {
        renderSlide(currentIdx + 1);
      } else {
        modal.classList.remove("active");
        clearInterval(timer);
      }
    });

    modal.querySelectorAll(".sd-dur-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        modal.querySelectorAll(".sd-dur-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        totalSeconds = parseInt(btn.getAttribute("data-sec"), 10);
        paused = false;
        pauseBtn.textContent = "⏸ Jeda";
        renderSlide(0);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    swapBrandAssets();
    injectPosterGallery();
    initExpressTour();
  });
})();