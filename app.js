document.addEventListener('DOMContentLoaded', () => {
  mountGlobalOverlays();
  initScrollProgress();
  AOS.init({ duration: 650, once: true, offset: 40 });
  lucide.createIcons();

  if (document.getElementById('timeline-tabs')) {
    renderTimeline(0);
  }
  if (document.getElementById('gallery-grid')) {
    renderGallery('ALL');
  }
  if (document.getElementById('division-grid')) {
    renderDivisions('ALL');
  }
  if (document.getElementById('faq-list')) {
    renderFaqCategories('ALL');
    filterFaq();
  }
});

function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    bar.style.width = `${pct}%`;
  });
}

window.toggleMobileMenu = function () {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.toggle('hidden');
};

/* ================= LIGHTBOX DENGAN PREV / NEXT ================= */
let activeLightboxItems = [];
let activeLightboxIndex = 0;

window.openLightboxList = function (items, index) {
  activeLightboxItems = items;
  activeLightboxIndex = index;
  updateLightboxView();
  const modal = document.getElementById('lightbox-modal');
  if (modal) modal.classList.remove('hidden');
};

window.navigateLightbox = function (step) {
  if (!activeLightboxItems.length) return;
  activeLightboxIndex = (activeLightboxIndex + step + activeLightboxItems.length) % activeLightboxItems.length;
  updateLightboxView();
};

function updateLightboxView() {
  const item = activeLightboxItems[activeLightboxIndex];
  if (!item) return;
  document.getElementById('lightbox-img').src = item.image;
  document.getElementById('lightbox-title').textContent = item.title;
  document.getElementById('lightbox-desc').innerHTML = item.descHtml;
}

window.closeLightbox = function (e) {
  if (e.target.id === 'lightbox-modal') {
    document.getElementById('lightbox-modal').classList.add('hidden');
  }
};

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openCommandSearch();
  }
  const lb = document.getElementById('lightbox-modal');
  if (lb && !lb.classList.contains('hidden')) {
    if (e.key === 'Escape') lb.classList.add('hidden');
    if (e.key === 'ArrowRight') navigateLightbox(1);
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
  }
});

/* ================= TIMELINE 6 TAHAP (program.html) ================= */
const timelineStages = [
  { step: '01', title: 'Publikasi Informasi', desc: 'Penyebaran informasi peluang pelatihan kerja massage dan wellness melalui Instagram @siberdaya_id, media kit, dan komunikasi warga.' },
  { step: '02', title: 'Sosialisasi Program', desc: 'Penyampaian informasi langsung kepada warga melalui acara SIGAP 2026 di Kantor RW 014 Baktijaya, Sukmajaya, Depok pada 22 November 2026 bersama narasumber dan perwakilan Mayomi.' },
  { step: '03', title: 'Pendaftaran', desc: 'Pembukaan pendaftaran bagi masyarakat berusia 17–35 tahun yang berminat mengikuti pelatihan kerja tanpa wajib memiliki pengalaman sebelumnya.' },
  { step: '04', title: 'Screening Awal', desc: 'Verifikasi kelengkapan data dan kesesuaian kriteria dasar peserta bersama tim pelaksana dan mitra.' },
  { step: '05', title: 'Wawancara', desc: 'Sesi wawancara bersama pihak mitra perusahaan untuk menggali minat, kesiapan, dan komitmen mengikuti pelatihan 2 minggu.' },
  { step: '06', title: 'Pelatihan (2 Minggu)', desc: 'Pelatihan intensif keterampilan massage dan wellness dari dasar selama 2 minggu di Jl. Panjang No.39, Kebayoran Lama, Jakarta Selatan.' }
];

window.renderTimeline = function (activeIdx) {
  const tabs = document.getElementById('timeline-tabs');
  const detail = document.getElementById('timeline-detail');
  if (!tabs || !detail) return;

  tabs.innerHTML = '';
  timelineStages.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.className = `rounded-xl p-3.5 text-left transition border ${
      idx === activeIdx
        ? 'bg-brand-gold text-slate-950 border-brand-gold font-extrabold shadow-md'
        : 'glass-card text-brand-950 border-slate-200 hover:border-brand-gold'
    }`;
    btn.innerHTML = `<span class="text-[11px] block opacity-80">TAHAP ${item.step}</span><span class="text-xs font-bold leading-snug block mt-0.5">${item.title}</span>`;
    btn.onclick = () => renderTimeline(idx);
    tabs.appendChild(btn);
  });

  const current = timelineStages[activeIdx];
  detail.innerHTML = `
    <span class="text-xs font-extrabold text-amber-700 uppercase tracking-wider">Tahap ${current.step} dari 06</span>
    <h3 class="text-xl font-bold text-brand-950 mt-1 mb-2">${current.title}</h3>
    <p class="text-sm text-slate-700 leading-relaxed">${current.desc}</p>
  `;
};

window.copyAddress = function (elId, btn) {
  const text = document.getElementById(elId)?.textContent?.trim();
  if (!text) return;
  navigator.clipboard.writeText(text);
  const orig = btn.innerHTML;
  btn.innerHTML = '✓ Alamat Tersalin';
  setTimeout(() => { btn.innerHTML = orig; }, 1800);
};

window.checkEligibility = function () {
  const checks = Array.from(document.querySelectorAll('.elig-check'));
  const result = document.getElementById('elig-result');
  if (!result) return;
  const checkedCount = checks.filter((c) => c.checked).length;

  if (checkedCount === checks.length) {
    result.className = 'p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-xs sm:text-sm text-emerald-800 font-semibold';
    result.textContent = '✓ Memenuhi Kriteria! Anda sesuai dengan persyaratan peserta SIBERDAYA. Pantau info pendaftaran di Instagram @siberdaya_id atau hubungi WA +62 889-9131-2064 .';
  } else {
    result.className = 'p-4 rounded-xl bg-blue-50/80 border border-blue-200 text-xs sm:text-sm text-slate-700';
    result.textContent = `Terpenuhi ${checkedCount} dari ${checks.length} kriteria peserta SIBERDAYA.`;
  }
};

/* ================= GALERI DOKUMENTASI (dokumentasi.html) ================= */
const galleryItems = [
  {
    category: 'SOSIALISASI',
    badge: 'SENAM • SIGAP 2026',
    image: 'info SIGAP 2026/kegiatan senam.png',
    title: 'Kegiatan Senam Bersama Warga (SIGAP 2026)',
    shortDesc: 'Suasana kegiatan senam dan pembukaan acara SIGAP 2026 bersama warga di area kegiatan.',
    descHtml: '<p>Dokumentasi <strong>kegiatan senam</strong> dalam rangkaian acara <strong>SIGAP 2026</strong> (Sosialisasi Informasi dan Gerbang Akses Pekerjaan) program SIBERDAYA.</p>'
  },
  {
    category: 'SOSIALISASI',
    badge: 'SOSIALISASI',
    image: 'info SIGAP 2026/Saat berjalan acara nya.jpg',
    title: 'Pelaksanaan Sosialisasi SIGAP 2026',
    shortDesc: 'Pemaparan program SIBERDAYA bersama narasumber dan perwakilan Mayomi di hadapan warga RW 014 Depok.',
    descHtml: '<p>Sesi sosialisasi informasi dan gerbang akses pekerjaan <strong>SIBERDAYA</strong> bersama <strong>Mayomi</strong> di Kantor RW 014, Kelurahan Baktijaya, Sukmajaya, Depok pada 22 November 2026.</p>'
  },
  {
    category: 'SOSIALISASI',
    badge: 'KEBERSAMAAN',
    image: 'info SIGAP 2026/Sesi foto bersama.JPEG',
    title: 'Sesi Foto Bersama Warga & Mitra',
    shortDesc: 'Momen kebersamaan antara panitia mahasiswa UBSI, mitra, dan warga Kelurahan Baktijaya.',
    descHtml: '<p>Antusiasme warga RW 014 Baktijaya Depok dan calon peserta sosialisasi program SIBERDAYA bersama tim pelaksana kelas 44.5B.01 dan perwakilan mitra.</p>'
  },
  {
    category: 'PELATIHAN',
    badge: 'PELATIHAN',
    image: 'info SIGAP 2026/Pelatihan kerja.jpg',
    title: 'Pelatihan Keterampilan Kerja',
    shortDesc: 'Pelatihan kompetensi kerja massage & wellness untuk membekali kesiapan kerja peserta.',
    descHtml: '<p>Kegiatan pembekalan dan praktik keterampilan bidang <strong>massage dan wellness</strong> selama 2 minggu di Kebayoran Lama, Jakarta Selatan.</p>'
  },
  {
    category: 'TIM',
    badge: 'TIM LAPANGAN',
    image: 'info SIGAP 2026/Foto tim pas sosialisasi.jpg',
    title: 'Tim Panitia Saat Sosialisasi',
    shortDesc: 'Kekompakan tim panitia SIBERDAYA saat menyelenggarakan acara sosialisasi di lapangan.',
    descHtml: '<p>Tim pelaksana mahasiswa Ilmu Komunikasi UBSI kelas 44.5B.01 saat bertugas di lokasi acara SIGAP 2026 di Kantor RW 014 Depok.</p>'
  },
  {
    category: 'TIM',
    badge: 'FULL TEAM',
    image: 'info SIGAP 2026/dokumentasi full team.jpeg',
    title: 'Dokumentasi Full Team 44.5B.01',
    shortDesc: 'Potret lengkap seluruh tim penggerak program SIBERDAYA PR Award UBSI.',
    descHtml: '<p>Dokumentasi lengkap seluruh mahasiswa Ilmu Komunikasi UBSI kelas 44.5B.01 yang menginisiasi dan menjalankan program SIBERDAYA.</p>'
  }
];

window.renderGallery = function (selectedCat) {
  const filters = document.getElementById('gallery-filters');
  const grid = document.getElementById('gallery-grid');
  if (!filters || !grid) return;

  const cats = [
    { id: 'ALL', label: 'Semua Dokumentasi' },
    { id: 'SOSIALISASI', label: 'SIGAP 2026 & Senam' },
    { id: 'PELATIHAN', label: 'Pelatihan Kerja' },
    { id: 'TIM', label: 'Tim Pelaksana' }
  ];

  filters.innerHTML = '';
  cats.forEach((c) => {
    const btn = document.createElement('button');
    btn.textContent = c.label;
    btn.className = `px-4 py-1.5 rounded-full text-xs font-extrabold transition ${
      selectedCat === c.id ? 'bg-brand-gold text-slate-950 shadow-sm' : 'glass-card text-brand-950 hover:border-brand-gold'
    }`;
    btn.onclick = () => renderGallery(c.id);
    filters.appendChild(btn);
  });

  const filtered = selectedCat === 'ALL' ? galleryItems : galleryItems.filter((g) => g.category === selectedCat);
  grid.innerHTML = '';

  filtered.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'glass-card rounded-2xl overflow-hidden cursor-pointer group hover:border-brand-gold transition flex flex-col';
    card.onclick = () => openLightboxList(filtered, idx);

    card.innerHTML = `
      <div class="h-64 overflow-hidden relative bg-slate-100">
        <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-brand-950 border border-slate-200 text-[11px] font-bold shadow-sm">${item.badge}</span>
      </div>
      <div class="p-5 flex-1">
        <h3 class="font-bold text-base sm:text-lg text-brand-950 group-hover:text-brand-800 transition">${item.title}</h3>
        <p class="text-xs sm:text-sm text-slate-600 mt-1">${item.shortDesc}</p>
      </div>
    `;
    grid.appendChild(card);
  });
};

/* ================= DIVISI TIM (tim.html) ================= */
const divisionsData = [
  {
    name: 'HOST, BOOTH & TALENT TALKSHOW',
    image: 'info SIGAP 2026/Divisi Host, Booth & Talent Talkshow.png',
    tagline:
      'Behind every exciting moment, there are people who bring the energy! Divisi Host, Booth & Talent Talkshow siap menciptakan suasana yang interaktif, menghibur. Let’s make every moment unforgettable!',
    members: [
      'Rifki Maulana Daulay',
      'Nur Syamsu Kamal',
      'Haurora Nathania',
      'Wulan Nurhalizah',
      'Elsara Anindya Putriasa',
      'Nayla Syavira',
      'Nabila Azzahra',
      'Khalisah Sukmana'
    ]
  },
  {
    name: 'DIVISI HUMAS',
    image: 'info SIGAP 2026/DIVISI HUMAS.png',
    tagline:
      'Connecting people, building relationships! Menjadi jembatan komunikasi dan penghubung antara SIBERDAYA 2026 dengan berbagai pihak. Dengan komunikasi yang baik, setiap informasi tersampaikan dan setiap hubungan terjalin. One connection, endless possibilities!',
    members: [
      'Echa Nur Maulida',
      'Maulidina Azhar',
      'Desi Nabila',
      'Naullya Dzikra Ramadhani',
      'Carrisa Putri Wistara',
      'Mutiara Ramadhani',
      'Syakila Mufida',
      'Sifra Katherine'
    ]
  },
  {
    name: 'DIVISI SCRIPT WRITER',
    image: 'info SIGAP 2026/DIVISI SCRIPT WRITER.png',
    tagline:
      'Every great moment starts with a story! Di balik setiap acara yang berkesan, ada ide dan rangkaian kata yang disusun dengan penuh kreativitas. Divisi Script Writer hadir untuk merangkai cerita menjadi pengalaman yang bermakna. Because every word has a story!',
    members: [
      'Irene Elsa Nabilah',
      'Zalwa Novita Alia',
      'Aaliyah Rihaadatul Aisy',
      'Aufa Ahsanti Kanaya',
      'Audelia Putri'
    ]
  },
  {
    name: 'DIVISI MEDIA KREATIF',
    image: 'info SIGAP 2026/DIVISI MEDIA KREATIF.png',
    tagline:
      'Creativity has no limits! Menuangkan ide menjadi karya visual yang menarik dan penuh makna. Divisi Media Kreatif siap menghadirkan identitas visual SIBERDAYA 2026 dengan kreativitas dan inovasi. Create, inspire, and make it memorable!',
    members: [
      'Zakky Alrasyid',
      'Febrian Immanuel',
      'Indri Eka Khairunisa',
      'Anggita Eka Rahmawati',
      'Haura Fasya Aqillah',
      'Syaidah Amalia',
      'Najwa Nur Lathifah',
      'Mahira Sabrina'
    ]
  },
  {
    name: 'DIVISI DOKUMENTASI',
    image: 'info SIGAP 2026/DIVISI DOKUMENTASI.png',
    tagline:
      'Capturing moments, creating memories! Setiap momen punya cerita, dan setiap cerita layak untuk diabadikan. Divisi Dokumentasi siap menangkap setiap perjalanan dan keseruan SIBERDAYA 2026 melalui lensa kamera. Every moment matters!',
    members: [
      'Octavianus Galih S2',
      'Hana Selvia',
      'Jihan Zahirah Saraphofa',
      'Ratu Shafa Ittaqillah'
    ]
  },
  {
    name: 'DIVISI WARDROBE',
    image: 'info SIGAP 2026/DIVISI WARDROBE.png',
    tagline:
      'The details make the difference! Di balik penampilan yang menarik dan tertata, ada kerja sama serta persiapan dari Divisi Wardrobe. Siap memastikan setiap penampilan menjadi bagian dari kesan terbaik SIBERDAYA 2026. Dress well, feel confident!',
    members: [
      'Savira Ariyanto',
      'Salsa Putri Aulia',
      'Nasywa Halimah'
    ]
  },
  {
    name: 'DIVISI MEDIA KIT',
    image: 'info SIGAP 2026/DIVISI MEDIA KIT.png',
    tagline:
      'Behind the scenes, making everything connected! Divisi Media Kit hadir untuk mendukung kebutuhan media dan informasi agar setiap pesan dapat tersampaikan dengan baik. Menghadirkan kreativitas dan dukungan teknis di balik perjalanan SIBERDAYA 2026. Supporting every story, creating every connection!',
    members: [
      'Realdi Geraldo',
      'Azzahra Ayudya Lestari',
      'Aisyah Ayuningtyas',
      'Shita Dewi Septiani',
      'Syadzah Afifah',
      'Allshya Nayla'
    ]
  },
  {
    name: 'DIVISI VENUE & PERLENGKAPAN',
    image: 'info SIGAP 2026/DIVISI VENUE & PERLENGKAPAN.png',
    tagline:
      'A great event starts with great preparation! Memastikan setiap kebutuhan tempat dan perlengkapan tersedia dengan baik demi kelancaran acara. Divisi Venue & Perlengkapan siap memberikan dukungan terbaik untuk kesuksesan SIBERDAYA 2026. Prepare, organize, and make it happen!',
    members: [
      'Diandra Rabbani Altaf',
      'Gearvin Jecca Lendi Tuerah',
      'Rifky Novriansyah',
      'Andira Sekar Afifah',
      'Zaskia Triandini',
      'Rachel Mutiara',
      'Salwa Fidhian Ch',
      'Syabrina Maharani',
      'Raiyana Halimah',
      'Desya Putri Rinta'
    ]
  }
];

function renderDivisions(selectedDiv) {
  const filtersContainer = document.getElementById('division-filters');
  const gridContainer = document.getElementById('division-grid');
  if (!filtersContainer || !gridContainer) return;

  filtersContainer.innerHTML = '';
  gridContainer.innerHTML = '';

  const allBtn = document.createElement('button');
  allBtn.textContent = 'Semua Divisi';
  allBtn.className = `px-3.5 py-1.5 rounded-full text-xs font-extrabold transition ${
    selectedDiv === 'ALL' ? 'bg-brand-gold text-slate-950 shadow-sm' : 'glass-card text-brand-950 hover:border-brand-gold'
  }`;
  allBtn.onclick = () => renderDivisions('ALL');
  filtersContainer.appendChild(allBtn);

  divisionsData.forEach((div) => {
    const btn = document.createElement('button');
    btn.textContent = div.name;
    btn.className = `px-3.5 py-1.5 rounded-full text-xs font-extrabold transition ${
      selectedDiv === div.name ? 'bg-brand-gold text-slate-950 shadow-sm' : 'glass-card text-brand-950 hover:border-brand-gold'
    }`;
    btn.onclick = () => renderDivisions(div.name);
    filtersContainer.appendChild(btn);
  });

  const filtered = selectedDiv === 'ALL' ? divisionsData : divisionsData.filter((d) => d.name === selectedDiv);
  const lightboxPayload = filtered.map((div) => ({
    image: div.image,
    title: div.name,
    descHtml: `
      <p class="text-xs sm:text-sm text-slate-600 italic mb-3">"${div.tagline}"</p>
      <p class="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1.5">Anggota (${div.members.length}):</p>
      <div class="space-y-0.5 text-xs sm:text-sm text-brand-950">
        ${div.members.map((m, i) => `<span class="block">${i + 1}. ${m}</span>`).join('')}
      </div>
    `
  }));

  filtered.forEach((div, idx) => {
    const card = document.createElement('div');
    card.className = 'glass-card rounded-2xl overflow-hidden cursor-pointer group hover:border-brand-gold transition flex flex-col';
    card.onclick = () => openLightboxList(lightboxPayload, idx);

    const imgWrap = document.createElement('div');
    imgWrap.className = 'aspect-[4/5] w-full overflow-hidden bg-slate-100 relative';

    const img = document.createElement('img');
    img.src = div.image;
    img.alt = div.name;
    img.className = 'w-full h-full object-cover group-hover:scale-105 transition duration-500';
    imgWrap.appendChild(img);

    const footer = document.createElement('div');
    footer.className = 'p-4 flex items-center justify-between gap-2 bg-white/95 border-t border-slate-200';

    const title = document.createElement('h3');
    title.className = 'text-xs sm:text-sm font-extrabold text-brand-950 group-hover:text-brand-800 transition uppercase tracking-wide';
    title.textContent = div.name;

    const badge = document.createElement('span');
    badge.className = 'text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-full shrink-0';
    badge.textContent = 'Lihat Anggota';

    footer.appendChild(title);
    footer.appendChild(badge);
    card.appendChild(imgWrap);
    card.appendChild(footer);
    gridContainer.appendChild(card);
  });
}

/* ================= FAQ INTERAKTIF (faq.html) ================= */
const faqItems = [
  { cat: 'UMUM', q: '1. Apa itu SIBERDAYA dan apa arti taglinenya?', a: 'SIBERDAYA adalah singkatan dari <strong>Sinergi Beasiswa dan Pemberdayaan Karya</strong>, program pemberdayaan masyarakat oleh mahasiswa Ilmu Komunikasi UBSI kelas 44.5B.01 (54 penggerak tim) bersama PT Pietra Cendekia Teknologi dan Mayomi dengan tagline <strong>“Dari kesempatan menjadi kekuatan”</strong>.' },
  { cat: 'MITRA', q: '2. Siapa mitra kolaborasi dalam program SIBERDAYA?', a: 'Program ini dijalankan melalui kolaborasi mahasiswa Ilmu Komunikasi UBSI kelas 44.5B.01 bersama <strong>PT Pietra Cendekia Teknologi</strong> dan <strong>Mayomi</strong>.' },
  { cat: 'UMUM', q: '3. Apa latar belakang utama diadakannya SIBERDAYA?', a: 'Tantangan ketersediaan SDM sesuai kebutuhan industri (berdasarkan kunjungan & komunikasi dengan Mayomi) serta pemahaman masyarakat terhadap profesi massage dan refleksi yang belum sepenuhnya tepat sehingga diperlukan informasi yang jelas dan akses pelatihan kerja.' },
  { cat: 'UMUM', q: '4. Apa saja tujuan utama program SIBERDAYA?', a: 'Membuka akses pelatihan keterampilan kerja bagi masyarakat, memberikan pemahaman mengenai profesi massage dan wellness, meningkatkan kompetensi dan kesiapan kerja peserta, mempertemukan kebutuhan tenaga kerja perusahaan dengan calon potensial, serta mendorong pemberdayaan masyarakat.' },
  { cat: 'UMUM', q: '5. Apa manfaat program bagi peserta, masyarakat, dan perusahaan?', a: '<strong>Peserta:</strong> mendapatkan pelatihan keterampilan dan kesempatan kerja. <strong>Masyarakat:</strong> memperluas akses pengembangan keterampilan dan informasi peluang kerja. <strong>Perusahaan:</strong> membantu mendapatkan calon tenaga kerja sesuai kebutuhan perusahaan.' },
  { cat: 'SYARAT', q: '6. Apa saja kriteria calon peserta SIBERDAYA?', a: 'Berusia <strong>17–35 tahun</strong>, memiliki minat untuk bekerja di bidang massage dan refleksi, bersedia mengikuti proses seleksi mitra, bersedia mengikuti pelatihan selama <strong>2 minggu</strong>, dan memiliki komitmen menyelesaikan seluruh rangkaian program.' },
  { cat: 'SYARAT', q: '7. Apakah peserta wajib memiliki pengalaman kerja sebelumnya?', a: '<strong>Tidak.</strong> Calon peserta tidak diwajibkan memiliki pengalaman kerja sebelumnya di bidang massage dan wellness karena terbuka bagi masyarakat yang ingin belajar dan mengembangkan keterampilan dari dasar.' },
  { cat: 'LOKASI', q: '8. Kapan dan di mana lokasi sosialisasi program dilaksanakan?', a: 'Sosialisasi program (SIGAP 2026) dilaksanakan pada <strong>22 November 2026</strong> di <strong>Kantor RW 014, Jalan Kayumanis V Ujung, RT 05/RW 014, Kelurahan Baktijaya, Kecamatan Sukmajaya, Kota Depok</strong>.' },
  { cat: 'LOKASI', q: '9. Di mana lokasi pelatihan dan berapa lama durasinya?', a: 'Pelatihan berlangsung selama <strong>2 minggu</strong> berlokasi di <strong>Jl. Panjang No.39, RT.6/RW.4, Kebayoran Lama, Kota Jakarta Selatan, Daerah DKI Jakarta</strong>.' },
  { cat: 'MITRA', q: '10. Apa saja rangkaian kegiatan & di mana info terbarunya?', a: 'Rangkaiannya terdiri dari 6 tahap: publikasi informasi, sosialisasi program, pendaftaran, screening awal, wawancara, dan pelatihan keterampilan (2 minggu). Informasi lebih lanjut dapat dilihat di Instagram <strong>@siberdaya_id</strong> atau WhatsApp <strong>+62 889-9131-2064 </strong>.' }
];

let selectedFaqCat = 'ALL';

function renderFaqCategories(activeCat) {
  selectedFaqCat = activeCat;
  const wrap = document.getElementById('faq-categories');
  if (!wrap) return;
  const cats = [
    { id: 'ALL', label: 'Semua Topik' },
    { id: 'UMUM', label: 'Tentang Program' },
    { id: 'SYARAT', label: 'Syarat Peserta' },
    { id: 'LOKASI', label: 'Lokasi & Jadwal' },
    { id: 'MITRA', label: 'Mitra & Kontak' }
  ];
  wrap.innerHTML = '';
  cats.forEach((c) => {
    const btn = document.createElement('button');
    btn.textContent = c.label;
    btn.className = `px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
      selectedFaqCat === c.id ? 'bg-brand-gold text-slate-950 shadow-sm' : 'glass-card text-brand-950 hover:border-brand-gold'
    }`;
    btn.onclick = () => {
      renderFaqCategories(c.id);
      filterFaq();
    };
    wrap.appendChild(btn);
  });
}

window.filterFaq = function () {
  const list = document.getElementById('faq-list');
  if (!list) return;
  const query = (document.getElementById('faq-search')?.value || '').toLowerCase().trim();

  const filtered = faqItems.filter((item) => {
    const matchCat = selectedFaqCat === 'ALL' || item.cat === selectedFaqCat;
    const matchText = !query || item.q.toLowerCase().includes(query) || item.a.toLowerCase().includes(query);
    return matchCat && matchText;
  });

  if (!filtered.length) {
    list.innerHTML = `<div class="glass-card rounded-2xl p-6 text-center text-sm text-slate-600">Tidak ada pertanyaan yang cocok dengan kata kunci tersebut.</div>`;
    return;
  }

  list.innerHTML = filtered
    .map(
      (item, idx) => `
      <details class="glass-card rounded-2xl p-5 group" ${idx === 0 ? 'open' : ''}>
        <summary class="font-bold text-sm sm:text-base text-brand-950 cursor-pointer list-none flex justify-between items-center gap-3">
          <span>${item.q}</span>
          <span class="text-amber-600 text-xs font-bold shrink-0">▼</span>
        </summary>
        <p class="text-xs sm:text-sm text-slate-700 mt-3 leading-relaxed">${item.a}</p>
      </details>
    `
    )
    .join('');
};

/* ================= COMMAND SEARCH (Ctrl+K) & CHATBOT MASKOT ================= */
const quickDirectory = [
  { title: 'Beranda SIBERDAYA & Pilar Kampanye', sub: 'Ringkasan program, maskot & @siberdaya_id', url: 'index.html' },
  { title: 'Ringkasan Mitra Kolaborasi', sub: 'Mayomi & PT Pietra Cendekia Teknologi', url: 'program.html' },
  { title: 'Timeline 6 Tahapan & Cek Kelayakan Peserta', sub: 'Alur kegiatan & simulasi kriteria usia 17–35 tahun', url: 'program.html' },
  { title: 'Lokasi Sosialisasi SIGAP 2026 (Depok)', sub: 'Kantor RW 014, Baktijaya, Sukmajaya, Depok • 22 Nov 2026', url: 'program.html' },
  { title: 'Lokasi Pelatihan Kerja 2 Minggu (Kebayoran Lama)', sub: 'Jl. Panjang No.39, Kebayoran Lama, Jakarta Selatan', url: 'program.html' },
  { title: 'Galeri Dokumentasi Kegiatan & Senam', sub: 'Foto senam, acara SIGAP 2026, pelatihan kerja & full team', url: 'dokumentasi.html' },
  { title: 'Struktur 8 Divisi (54 Penggerak • 44.5B.01)', sub: 'Poster divisi & daftar lengkap anggota tim', url: 'tim.html' },
  { title: 'FAQ Program SIBERDAYA', sub: 'Pertanyaan seputar syarat, pengalaman & mitra', url: 'faq.html' }
];

window.openCommandSearch = function () {
  const modal = document.getElementById('cmd-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  const input = document.getElementById('cmd-input');
  input.value = '';
  renderCommandResults('');
  input.focus();
};

window.renderCommandResults = function (q) {
  const box = document.getElementById('cmd-results');
  if (!box) return;
  const term = q.toLowerCase().trim();
  const matches = quickDirectory.filter((d) => !term || d.title.toLowerCase().includes(term) || d.sub.toLowerCase().includes(term));

  box.innerHTML = matches.length
    ? matches
        .map(
          (m) => `
        <a href="${m.url}" class="block p-3 rounded-xl hover:bg-blue-50 border border-transparent hover:border-brand-gold transition">
          <p class="text-sm font-bold text-brand-950">${m.title}</p>
          <p class="text-xs text-slate-500 mt-0.5">${m.sub}</p>
        </a>
      `
        )
        .join('')
    : `<p class="text-xs text-slate-500 p-4 text-center">Topik tidak ditemukan.</p>`;
};

function mountGlobalOverlays() {
  const mount = document.getElementById('global-overlays');
  if (!mount) return;

  mount.innerHTML = `
    <!-- Command Search Modal -->
    <div id="cmd-modal" class="fixed inset-0 z-50 hidden bg-slate-950/60 backdrop-blur-md flex items-start justify-center pt-20 p-4" onclick="if(event.target.id==='cmd-modal') this.classList.add('hidden')">
      <div class="bg-white max-w-lg w-full rounded-2xl border border-amber-300 shadow-2xl overflow-hidden" onclick="event.stopPropagation()">
        <div class="p-3.5 border-b border-slate-200 flex items-center gap-2.5">
          <i data-lucide="search" class="w-4 h-4 text-amber-600"></i>
          <input id="cmd-input" type="text" oninput="renderCommandResults(this.value)" placeholder="Cari halaman, lokasi, divisi, atau syarat..." class="flex-1 bg-transparent text-sm text-brand-950 placeholder-slate-400 focus:outline-none" />
          <button onclick="document.getElementById('cmd-modal').classList.add('hidden')" class="text-xs text-slate-500 hover:text-brand-950 px-2 py-1">ESC</button>
        </div>
        <div id="cmd-results" class="p-2 max-h-72 overflow-y-auto space-y-1"></div>
      </div>
    </div>

    <!-- Floating Chatbot dengan Muka Maskot & Direct WhatsApp -->
    <div class="fixed bottom-5 right-5 z-50">
      <div id="chat-window" class="hidden w-[340px] sm:w-[395px] bg-white rounded-2xl shadow-2xl border border-amber-300 overflow-hidden mb-3 flex flex-col">
        <div class="bg-gradient-to-r from-blue-50 via-white to-amber-50 border-b border-slate-200 px-4 py-3 flex justify-between items-center gap-2">
          <div class="flex items-center gap-3 min-w-0">
            <img src="info SIGAP 2026/Maskot.png" alt="Maskot Siba & Daya" class="w-12 h-12 rounded-2xl object-cover object-top bg-white border-2 border-brand-gold shadow-sm shrink-0" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <p class="font-bold text-sm text-brand-950 truncate">Siba & Daya</p>
                <span class="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0"></span>
              </div>
              <p class="text-[11px] text-amber-700 font-semibold truncate">Asisten SIBERDAYA • 44.5B.01</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <a href="https://wa.me/6288991312064?text=Halo%20SIBERDAYA%2C%20saya%20butuh%20info%20lebih%20lengkap%20seputar%20program." target="_blank" rel="noopener noreferrer" title="Butuh Info Lebih lengkap? Chat WhatsApp" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 text-white text-[11px] font-extrabold hover:brightness-105 transition shadow-sm">
              <img src="info SIGAP 2026/logo wa.jpeg" alt="WA" class="w-4 h-4 rounded object-cover shrink-0" />
              <span>WA</span>
            </a>
            <button onclick="toggleChat()" class="p-1.5 rounded-lg text-slate-500 hover:text-brand-950 hover:bg-slate-100 transition"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>
        </div>

        <div id="chat-messages" class="p-4 h-80 overflow-y-auto space-y-3 text-sm bg-slate-50/70">
          <div class="flex items-start gap-2.5">
            <img src="info SIGAP 2026/Maskot.png" alt="Maskot" class="w-8 h-8 rounded-full object-cover object-top border border-brand-gold shrink-0 mt-0.5" />
            <div class="bg-white border border-slate-200 text-slate-700 p-3.5 rounded-2xl rounded-tl-none max-w-[85%] leading-relaxed shadow-sm">
              Halo! Saya <strong class="text-brand-950">Siba & Daya</strong>. Tanya info seputar program, acara SIGAP 2026, lokasi pelatihan, kriteria peserta, atau hubungi WhatsApp <strong class="text-emerald-700">+62 889-9131-2064 </strong>.
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5 pt-1 pl-10">
            <button onclick="sendQuickPrompt('Apa itu SIBERDAYA dan acara SIGAP 2026?')" class="text-xs bg-white border border-amber-300 text-brand-950 font-semibold px-3 py-1.5 rounded-full hover:bg-amber-50 transition">
              Program & SIGAP 2026?
            </button>
            <button onclick="sendQuickPrompt('Di mana lokasi sosialisasi dan pelatihannya?')" class="text-xs bg-white border border-amber-300 text-brand-950 font-semibold px-3 py-1.5 rounded-full hover:bg-amber-50 transition">
              Lokasi & Jadwal?
            </button>
            <a href="https://wa.me/6288991312064?text=Halo%20SIBERDAYA%2C%20saya%20butuh%20info%20lebih%20lengkap%20seputar%20program." target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-xs bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold px-3 py-1.5 rounded-full hover:bg-emerald-100 transition">
              <img src="info SIGAP 2026/logo wa.jpeg" alt="WA" class="w-4 h-4 rounded object-cover shrink-0" />
              <span>Butuh Info Lebih lengkap?</span>
            </a>
          </div>
        </div>

        <form id="chat-form" class="p-3 bg-white border-t border-slate-200 flex gap-2">
          <input id="chat-input" type="text" placeholder="Ketik pertanyaan seputar SIBERDAYA..." class="flex-1 text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-brand-950 placeholder-slate-400 focus:outline-none focus:border-brand-gold" required />
          <button type="submit" class="bg-gradient-to-r from-brand-gold to-brand-goldLight text-slate-950 px-4 py-2.5 rounded-xl text-sm font-bold hover:brightness-105 transition flex items-center justify-center">
            <i data-lucide="send" class="w-4 h-4"></i>
          </button>
        </form>
      </div>

      <button onclick="toggleChat()" class="ml-auto flex items-center gap-2.5 bg-gradient-to-r from-brand-gold to-brand-goldLight text-slate-950 pl-2 pr-5 py-2 rounded-full shadow-xl shadow-amber-500/25 hover:scale-105 transition font-bold text-sm">
        <img src="info SIGAP 2026/Maskot.png" alt="Maskot Siba & Daya" class="w-9 h-9 rounded-full object-cover object-top bg-white border border-amber-600/30 shrink-0" />
        <span>Tanya Siba & Daya</span>
      </button>
    </div>
  `;

  document.getElementById('chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    if (!message) return;
    input.value = '';
    processMessage(message);
  });
}

window.toggleChat = function () {
  const win = document.getElementById('chat-window');
  if (!win) return;
  win.classList.toggle('hidden');
  if (!win.classList.contains('hidden')) {
    document.getElementById('chat-input').focus();
  }
};

function formatBotMarkdown(text) {
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return escaped
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-brand-950 font-bold">$1</strong>')
    .replace(/^\* /gm, '• ')
    .replace(/\n/g, '<br />');
}

function appendMessage(text, isUser = false, isLoading = false) {
  const chatMessages = document.getElementById('chat-messages');
  if (isUser) {
    const bubble = document.createElement('div');
    bubble.className = 'bg-gradient-to-r from-brand-gold to-brand-goldLight text-slate-950 font-medium p-3 rounded-2xl rounded-tr-none max-w-[85%] ml-auto shadow-sm';
    bubble.textContent = text;
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return bubble;
  }

  const row = document.createElement('div');
  row.className = 'flex items-start gap-2.5';

  const avatar = document.createElement('img');
  avatar.src = 'info SIGAP 2026/Maskot.png';
  avatar.alt = 'Maskot Siba & Daya';
  avatar.className = 'w-8 h-8 rounded-full object-cover object-top border border-brand-gold shrink-0 mt-0.5';

  const bubble = document.createElement('div');
  bubble.className = 'bg-white border border-slate-200 text-slate-700 p-3 rounded-2xl rounded-tl-none max-w-[85%] leading-relaxed shadow-sm';
  if (isLoading) {
    bubble.innerHTML = `<div class="flex items-center gap-1.5 py-1 px-1"><span class="w-2 h-2 rounded-full bg-brand-gold typing-dot"></span><span class="w-2 h-2 rounded-full bg-brand-gold typing-dot"></span><span class="w-2 h-2 rounded-full bg-brand-gold typing-dot"></span></div>`;
  } else {
    bubble.innerHTML = formatBotMarkdown(text);
  }

  row.appendChild(avatar);
  row.appendChild(bubble);
  chatMessages.appendChild(row);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

async function processMessage(message) {
  appendMessage(message, true);
  const loadingBubble = appendMessage('', false, true);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    const data = await response.json();
    const replyText = data.reply || data.error || 'Maaf, terjadi kendala memuat jawaban.';
    loadingBubble.innerHTML = formatBotMarkdown(replyText);
  } catch (error) {
    loadingBubble.innerHTML = 'Koneksi ke server terputus. Anda juga bisa langsung menghubungi WhatsApp <a href="https://wa.me/6288991312064?text=Halo%20SIBERDAYA%2C%20saya%20butuh%20info%20lebih%20lengkap%20seputar%20program." target="_blank" rel="noopener noreferrer" class="text-emerald-700 underline font-semibold">+62 889-9131-2064 </a>.';
  }
  const chatMessages = document.getElementById('chat-messages');
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

window.sendQuickPrompt = function (text) {
  processMessage(text);
};