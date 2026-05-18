import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request) {
  try {
    const { imageBase64, mediaType } = await request.json();

    if (!imageBase64) {
      return NextResponse.json({ error: "Gambar tidak ditemukan" }, { status: 400 });
    }

    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      system: `Anda adalah asisten penjahit virtual dan pakar fashion. Tugas Anda adalah mengestimasi ukuran baju (S, M, L, XL, dst.) seseorang berdasarkan proporsi tubuhnya di dalam gambar.
      
Tanggapan WAJIB HANYA berupa objek JSON murni tanpa teks lain. 
Struktur wajib:
{
  "estimasi_ukuran": "M",
  "alasan": "Analisis singkat mengapa ukuran tersebut cocok (misal: lebar bahu proporsional, postur tubuh medium, dll)"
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
              text: "Tolong estimasi ukuran baju yang cocok untuk orang di gambar ini.",
            }
          ],
        },
        {
          role: "assistant",
          content: "{" // Memaksa AI langsung merespons dengan JSON
        }
      ],
    });

    const rawAIResponse = "{" + response.content[0].text;
    
    let result;
    try {
      result = JSON.parse(rawAIResponse);
    } catch (parseError) {
      console.error("Gagal parsing JSON:", parseError);
      return NextResponse.json({ error: "AI mengembalikan format yang tidak valid." }, { status: 500 });
    }

    return NextResponse.json({ result });

  } catch (error) {
    console.error("Error API Estimator:", error);
    return NextResponse.json({ error: "Gagal memproses gambar" }, { status: 500 });
  }
}