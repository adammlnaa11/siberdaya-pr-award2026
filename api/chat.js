const SYSTEM_PROMPT = `Kamu adalah Asisten Virtual Siba & Daya untuk program SIBERDAYA (Sinergi Beasiswa dan Pemberdayaan Karya), program PR Award mahasiswa Ilmu Komunikasi UBSI kelas 44.5B.01.

Fakta resmi:
- Program: SIBERDAYA ("Dari kesempatan menjadi kekuatan"), acara utama SIGAP 2026, IG: @siberdaya_id, WhatsApp: +62 889-9131-2064 .
- Mitra: PT Pietra Cendekia Teknologi dan Mayomi (bidang massage & wellness).
- Latar belakang & tujuan: Menjawab kebutuhan SDM industri, meluruskan pemahaman masyarakat soal profesi massage & refleksi, membuka akses pelatihan kerja, meningkatkan kesiapan kerja, dan memberdayakan masyarakat.
- 6 Rangkaian: (1) Publikasi informasi, (2) Sosialisasi program, (3) Pendaftaran, (4) Screening awal, (5) Wawancara, (6) Pelatihan keterampilan (2 minggu).
- Sosialisasi (SIGAP 2026): 22 November 2026 di Kantor RW 014, Jl. Kayumanis V Ujung, RT 05/RW 014, Kel. Baktijaya, Kec. Sukmajaya, Kota Depok (Area Lapangan Badminton).
- Pelatihan: 2 minggu di Jl. Panjang No.39, RT.6/RW.4, Kebayoran Lama, Jakarta Selatan.
- Kriteria peserta: Usia 17–35 tahun, minat bidang massage & refleksi, bersedia seleksi mitra & pelatihan 2 minggu, berkomitmen sampai selesai. Tidak wajib pengalaman kerja sebelumnya.
- Tim (Ilkom UBSI 44.5B.01): 8 divisi (54 penggerak tim) — Host, Booth & Talent Talkshow; Divisi Humas; Divisi Script Writer; Divisi Media Kreatif; Divisi Dokumentasi; Divisi Wardrobe; Divisi Media Kit; dan Divisi Venue & Perlengkapan.

Jawab dalam Bahasa Indonesia yang jelas, ringkas, dan akurat sesuai data di atas.`;

const CANDIDATE_MODELS = ['gemini-3.8-flash', 'gemini-2.5-flash'];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildLocalFallback(msg) {
  const q = msg.toLowerCase();
  if (q.includes('lokasi') || q.includes('mana') || q.includes('alamat') || q.includes('jadwal') || q.includes('tanggal') || q.includes('pelatihan')) {
    return (
      '**Lokasi & Jadwal SIBERDAYA:**\n' +
      '* **Sosialisasi (SIGAP 2026):** 22 November 2026 di Kantor RW 014, Jl. Kayumanis V Ujung, RT 05/RW 014, Kel. Baktijaya, Kec. Sukmajaya, Kota Depok.\n' +
      '* **Pelatihan Kerja:** Durasi **2 minggu** di Jl. Panjang No.39, RT.6/RW.4, Kebayoran Lama, Jakarta Selatan.\n' +
      '* **Kontak WA:** **+62 889-9131-2064 **'
    );
  }
  if (q.includes('syarat') || q.includes('kriteria') || q.includes('usia') || q.includes('umur') || q.includes('pengalaman')) {
    return (
      '**Kriteria Calon Peserta SIBERDAYA:**\n' +
      '* Usia **17–35 tahun**\n' +
      '* Minat bekerja di bidang **massage dan refleksi** (**tidak wajib** berpengalaman)\n' +
      '* Bersedia mengikuti seleksi mitra, pelatihan **2 minggu**, dan seluruh rangkaian program.'
    );
  }
  if (q.includes('divisi') || q.includes('tim') || q.includes('anggota') || q.includes('44.5b.01') || q.includes('penggerak')) {
    return (
      '**Tim Pelaksana SIBERDAYA (Ilkom UBSI 44.5B.01):**\n' +
      '8 divisi (**54 penggerak tim**): Host, Booth & Talent Talkshow; Humas; Script Writer; Media Kreatif; Dokumentasi; Wardrobe; Media Kit; dan Venue & Perlengkapan.'
    );
  }
  return (
    '**SIBERDAYA (Sinergi Beasiswa dan Pemberdayaan Karya)**\n' +
    'Tagline: *"Dari kesempatan menjadi kekuatan"* • Acara: **SIGAP 2026** • Mitra: **PT Pietra Cendekia Teknologi & Mayomi** • IG: **@siberdaya_id** • WA: **+62 889-9131-2064 **.'
  );
}

async function callGemini(modelName, apiKey, userMessage) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text: userMessage }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 450 }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return { ok: false, status: response.status, error: data?.error?.message || '' };
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) {
      return { ok: false, status: response.status, error: '' };
    }

    return { ok: true, reply };
  } catch (_) {
    return { ok: false, status: 0, error: '' };
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method tidak diizinkan.' });
  }

  const userMessage = (req.body?.message || '').trim();
  if (!userMessage) {
    return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(200).json({ reply: buildLocalFallback(userMessage) });
  }

  for (const model of CANDIDATE_MODELS) {
    const firstTry = await callGemini(model, apiKey, userMessage);
    if (firstTry.ok) {
      return res.status(200).json({ reply: firstTry.reply });
    }

    if (firstTry.status === 503 || firstTry.status === 429) {
      await sleep(200);
      const secondTry = await callGemini(model, apiKey, userMessage);
      if (secondTry.ok) {
        return res.status(200).json({ reply: secondTry.reply });
      }
    }
  }

  return res.status(200).json({ reply: buildLocalFallback(userMessage) });
};