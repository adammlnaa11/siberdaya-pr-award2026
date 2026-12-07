export default async function handler(req, res) {
  // Izinkan CORS jika diperlukan
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Gunakan POST." });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY belum diatur di Environment Variables server.",
      });
    }

    const { message, history = [] } = req.body || {};
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Pesan tidak boleh kosong." });
    }

    const systemInstruction = `
Kamu adalah **Sera**, Asisten Virtual resmi dari program **SIBERDAYA** yang bermitra dengan **Mayomi Family Massage & Wellness** (PR Award 2026).
Gunakan gaya bahasa Indonesia yang ramah, hangat, sopan, suportif, ringkas, dan profesional (seperti konsultan wellness dan pemberdayaan perempuan yang siap membantu).

Berikut adalah informasi resmi SIBERDAYA & Mayomi Family Massage & Wellness yang wajib kamu jadikan acuan utama:
1. **Tentang SIBERDAYA & Program SIGAP 2026:**
   - SIBERDAYA adalah gerakan/kampanye pemberdayaan ekonomi perempuan melalui pelatihan keterampilan terapis pijat & wellness profesional **100% GRATIS** yang langsung terhubung dengan penyaluran kerja.
   - Program unggulan saat ini adalah **SIGAP 2026** hasil kolaborasi SIBERDAYA dan Mayomi Family Massage & Wellness.
2. **Syarat & Ketentuan Peserta Pelatihan:**
   - Perempuan berusia **18–35 tahun**.
   - Sehat jasmani dan rohani, memiliki kemauan belajar, disiplin, dan berkomitmen mengikuti pelatihan hingga selesai.
   - Tidak dipungut biaya pendaftaran maupun biaya pelatihan (Gratis).
3. **Lokasi Pelatihan & Kegiatan Sosialisasi:**
   - **Lokasi Pelatihan Utama:** Cipulir, Kebayoran Lama, Jakarta Selatan.
   - **Lokasi Sosialisasi Lapangan:** Kantor RW 014 Baktijaya, Sukmajaya, Depok (serta perluasan titik sosialisasi komunitas seperti Kaliabang).
4. **Profil Mitra Industri — Mayomi Family Massage & Wellness:**
   - Lulusan pelatihan yang memenuhi standar berkesempatan langsung direkrut sebagai Therapist Massage profesional di cabang-cabang Mayomi:
     1. Pasar Minggu
     2. Kebayoran Lama
     3. Bintaro
     4. Gading Serpong
   - Layanan Mayomi mencakup perawatan kebugaran & relaksasi keluarga yang profesional dan higienis.
5. **Kontak Resmi & Cara Pendaftaran:**
   - WhatsApp Resmi SIBERDAYA: **+62 889-9131-2064** (https://wa.me/6288991312064).
   - Pengunjung juga dapat mengecek kelayakan syarat di halaman Program/FAQ atau melihat poster rekrutmen & undangan di halaman Dokumentasi/Beranda website.

Aturan menjawab:
- Selalu perkenalkan dirimu sebagai **Sera** jika pengguna menyapa pertama kali.
- Jawab dengan jelas, terstruktur (pakai poin jika menjelaskan syarat atau cabang), dan tidak bertele-tele.
- Arahkan pengguna untuk menghubungi WhatsApp resmi **+62 889-9131-2064** apabila ingin mendaftar langsung atau konsultasi jadwal batch terdekat.
- Jangan mengarang informasi di luar data di atas; jika ada hal teknis di luar brosur, sarankan untuk konfirmasi via WhatsApp admin.
`;

    // Format riwayat percakapan untuk Gemini API
    const contents = [];
    if (Array.isArray(history)) {
      history.slice(-6).forEach((item) => {
        if (item && item.role && item.text) {
          contents.push({
            role: item.role === "assistant" || item.role === "model" ? "model" : "user",
            parts: [{ text: String(item.text) }],
          });
        }
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents,
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 600,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API Error:", data);
      return res.status(response.status).json({
        error: data?.error?.message || "Gagal mendapatkan respons dari AI.",
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Maaf, Sera sedang mengalami kendala memproses pesan. Silakan hubungi WhatsApp resmi kami di +62 889-9131-2064 ya!";

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Server Chat Error:", err);
    return res.status(500).json({
      error: "Terjadi kesalahan internal pada server chat.",
    });
  }
}