// app/api/analyze/route.js
import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request) {
  try {
    const { imageBase64, mediaType } = await request.json();

    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300, // Dikurangi karena output JSON sangat pendek
      // System prompt adalah kunci utama untuk mendapatkan output terstruktur
      system: `Anda adalah API penganalisis nutrisi. Anda hanya boleh merespons dengan satu objek JSON yang valid. Jangan gunakan blok kode markdown (seperti \`\`\`json). Jangan berikan teks penjelasan apa pun. 
Struktur JSON wajib seperti ini:
{
  "food_name": "Nama makanan",
  "calories": angka_integer,
  "carbohydrates_g": angka_integer,
  "fat_g": angka_integer
}`,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: imageBase64,
              },
            },
            {
              type: "text",
              text: "Analisis gambar ini dan berikan estimasi nutrisinya sesuai format JSON yang diminta.",
            }
          ],
        },
        // Trik efisiensi token Anthropic: Memulai respons asisten dengan kurung kurawal
        // Ini memaksa model untuk langsung menulis JSON tanpa kata pengantar.
        {
          role: "assistant",
          content: "{"
        }
      ],
    });

    // Menyatukan kembali kurung kurawal pembuka dengan respons dari Claude
    const rawAiText = "{" + response.content[0].text;
    
    // Mem-parsing string JSON menjadi objek JavaScript
    const parsedData = JSON.parse(rawAiText);

    // Mengirim objek JSON rapi ke frontend
    return NextResponse.json({ result: parsedData });

  } catch (error) {
    console.error("Error AI/Parsing:", error);
    return NextResponse.json({ error: "Gagal memproses gambar atau format data tidak sesuai." }, { status: 500 });
  }
}