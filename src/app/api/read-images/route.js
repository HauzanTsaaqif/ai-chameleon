import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY_READ_IMAGES,
});

export async function POST(request) {
  try {
    const { imageBase64, mediaType } = await request.json();

    if (!imageBase64) {
      return NextResponse.json({ error: "Gambar tidak ditemukan" }, { status: 400 });
    }

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 500,
      system: `Anda adalah analis flowchart profesional. Tugas Anda adalah:
1. Menentukan apakah gambar yang diunggah adalah flowchart atau bukan
2. Jika BUKAN flowchart, tolak dengan pesan yang jelas
3. Jika ADALAH flowchart, ekstrak alur utama dan kembalikan dalam format JSON

PENTING: Respons WAJIB berupa JSON valid yang dimulai dengan tanda { dan berakhir dengan tanda }. Tidak ada teks tambahan sebelum atau sesudah JSON.

Format JSON wajib untuk flowchart valid:
{
  "isFlowchart": true,
  "mainProcess": [
    "Langkah 1: Deskripsi singkat",
    "Langkah 2: Deskripsi singkat",
    "Langkah 3: Deskripsi singkat"
  ],
  "summary": "Ringkasan singkat alur flowchart"
}

Format JSON untuk bukan flowchart:
{
  "isFlowchart": false,
  "message": "Gambar ini bukan flowchart. Mohon unggah gambar flowchart yang valid."
}

Analisis dengan cermat dan hanya ekstrak alur utama/proses utama dari flowchart. Respons langsung sebagai JSON tanpa preamble.`,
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
              text: "Analisis gambar ini dan respons langsung sebagai JSON. Jika flowchart, ekstrak alur utamanya dalam mainProcess array. Jika bukan flowchart, set isFlowchart ke false dan berikan pesan penolakan.",
            }
          ],
        }
      ],
    });

    let rawAIResponse = response.content[0].text.trim();
    
    // Coba ekstrak JSON jika ada teks tambahan
    if (!rawAIResponse.startsWith('{')) {
      const jsonMatch = rawAIResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        rawAIResponse = jsonMatch[0];
      }
    }
    
    let result;
    try {
      result = JSON.parse(rawAIResponse);
    } catch (parseError) {
      console.error("Gagal parsing JSON:", parseError);
      console.error("Raw response:", rawAIResponse);
      console.error("Response length:", rawAIResponse.length);
      return NextResponse.json({ error: "AI mengembalikan format yang tidak valid." }, { status: 500 });
    }

    if (!result.isFlowchart) {
      return NextResponse.json({ error: result.message || "Gambar ini bukan flowchart." }, { status: 422 });
    }

    return NextResponse.json({ result });

  } catch (error) {
    console.error("Error API Read Images:", error);
    return NextResponse.json({ error: "Gagal menganalisis gambar flowchart" }, { status: 500 });
  }
}
