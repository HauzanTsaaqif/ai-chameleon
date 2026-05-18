import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request) {
  try {
    // Menerima JSON Base64 dari frontend
    const { pdfBase64 } = await request.json();

    if (!pdfBase64) {
      return NextResponse.json({ error: "File PDF tidak ditemukan" }, { status: 400 });
    }

    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1500,
      system: `Anda adalah HR Manager Senior dan pakar ATS (Applicant Tracking System). 
      Analisis CV ini dan berikan daftar kekurangan atau area yang perlu diperbaiki. 
      Tanggapan WAJIB berupa JSON array murni dengan struktur: 
      [{"title": "Judul Kekurangan", "description": "Saran perbaikan"}]`,
      messages: [
        {
          role: "user",
          content: [
            {
              // Menggunakan tipe "document" khusus untuk PDF
              type: "document",
              source: {
                type: "base64",
                media_type: "application/pdf",
                data: pdfBase64,
              }
            },
            {
              type: "text",
              text: "Tolong analisis CV ini."
            }
          ]
        },
        {
          role: "assistant",
          content: "[" 
        }
      ],
    });

    const rawAIResponse = response.content[0].text;
    
    let result;
    try {
      result = JSON.parse("[" + rawAIResponse);
    } catch (parseError) {
      console.error("Gagal parsing JSON:", parseError);
      return NextResponse.json({ error: "AI mengembalikan format yang tidak valid." }, { status: 500 });
    }

    return NextResponse.json({ improvements: result });

  } catch (error) {
    console.error("Error Internal Server:", error);
    return NextResponse.json({ error: error.message || "Gagal memproses file CV." }, { status: 500 });
  }
}