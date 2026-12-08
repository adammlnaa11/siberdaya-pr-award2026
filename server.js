const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

// Endpoint Chatbot Sera
app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const { message = "" } = req.body || {};

    if (!apiKey) {
      return res.json({
        reply:
          "Halo! Aku Sera 🌿 Pelatihan terapis SIGAP 2026 x Mayomi ini 100% gratis untuk perempuan usia 18–35 tahun (lokasi pelatihan Cipulir). Untuk pendaftaran langsung hubungi WhatsApp +62 889-9131-2064 ya!",
      });
    }

    const systemPrompt =
      "Kamu adalah Sera, asisten virtual ramah dari SIBERDAYA x Mayomi Family Massage & Wellness (PR Award 2026). Jawab singkat, hangat, Bahasa Indonesia. Info resmi: Pelatihan terapis massage & wellness 100% gratis untuk perempuan usia 18-35 tahun. Lokasi pelatihan: Cipulir, Kebayoran Lama. Cabang penempatan Mayomi: Pasar Minggu, Kebayoran Lama, Bintaro, Gading Serpong. Sosialisasi lapangan: RW 014 Baktijaya Depok. Kontak pendaftaran WhatsApp: +62 889-9131-2064.";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: message }] }],
        }),
      }
    );

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Untuk info pendaftaran langsung hubungi WhatsApp resmi kami di +62 889-9131-2064 ya 🌿";

    res.json({ reply });
  } catch (err) {
    res.json({
      reply:
        "Halo! Untuk info jadwal & pendaftaran SIGAP 2026 x Mayomi, silakan langsung chat WhatsApp resmi kami di +62 889-9131-2064 🌿",
    });
  }
});

// Semua rute mengarah ke index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SIBERDAYA running on port ${PORT}`);
});