import OpenAI from 'openai';
import { NextResponse } from 'next/server';



const unsupportedTerms = [
  /\bvideo\b/i,
  /\banimation\b/i,
  /\banimasi\b/i,
  /\bmotion\b/i,
  /\bgif\b/i,
  /\bmp4\b/i,
  /\bwebm\b/i,
  /\bshorts?\b/i,
  /\breel\b/i,
  /\bfilm\b/i,
  /\baudio\b/i,
  /\bsound\b/i,
  /\bmusic\b/i,
  /\b3d\b/i,
  /\binteractive\b/i,
  /\bwebsite\b/i,
  /\bhtml\b/i,
];

function hasUnsupportedRequest(prompt) {
  return unsupportedTerms.some((pattern) => pattern.test(prompt));
}

function normalizePrompt(prompt) {
  return prompt
    .trim()
    .replace(/\s+/g, ' ');
}

function createFallbackMetadata(prompt) {
  return {
    allowed: true,
    title: 'Generated Image',
    caption: prompt,
    style: 'OpenAI image generation',
    subject: prompt,
    scene: prompt,
    composition: 'Centered composition',
    promptSummary: prompt,
  };
}

export async function POST(request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: 'OPENAI_API_KEY belum diset.' }, { status: 500 });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const { prompt } = await request.json();
    const cleanPrompt = typeof prompt === 'string' ? normalizePrompt(prompt) : '';

    if (!cleanPrompt) {
      return NextResponse.json({ error: 'Deskripsi gambar tidak boleh kosong.' }, { status: 400 });
    }

    if (hasUnsupportedRequest(cleanPrompt)) {
      return NextResponse.json(
        { error: 'Model saat ini hanya untuk generate image statis, bukan video, animasi, atau media lainnya.' },
        { status: 422 },
      );
    }

    const response = await openai.images.generate({
      model: 'gpt-image-1',
      prompt: `Create a high-quality static image only. Subject: ${cleanPrompt}`,
      size: '1024x1024',
    });

    const imageBase64 = response.data?.[0]?.b64_json;

    if (!imageBase64) {
      return NextResponse.json({ error: 'OpenAI tidak mengembalikan data gambar.' }, { status: 500 });
    }

    return NextResponse.json({
      result: {
        ...createFallbackMetadata(cleanPrompt),
        imageBase64,
        mimeType: 'image/png',
      },
    });
  } catch (error) {
    console.error('Error API Generate Image:', error);
    return NextResponse.json({ error: 'Gagal membuat image dari deskripsi.' }, { status: 500 });
  }
}