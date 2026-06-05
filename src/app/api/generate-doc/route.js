import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY_READ_IMAGES,
});

export async function POST(request) {
  try {
    const { mainProcess, summary } = await request.json();

    if (!mainProcess || mainProcess.length === 0) {
      return NextResponse.json({ error: "Tidak ada data proses untuk di-generate" }, { status: 400 });
    }

    // Generate detailed explanation using Claude
    const prompt = `Anda adalah dokumentasi engineer profesional. Berdasarkan flowchart berikut, buatkan penjelasan teknis lengkap dengan use case yang relevan.

Proses utama:
${mainProcess.map((p, i) => `${i + 1}. ${p}`).join('\n')}

Ringkasan flowchart: ${summary}

Berikan response dalam format JSON dengan struktur berikut (JANGAN ada teks tambahan, hanya JSON):
{
  "judul": "Judul dokumen teknis yang deskriptif",
  "pendahuluan": "Penjelasan singkat tentang tujuan flowchart ini (2-3 baris)",
  "detailProses": [
    {
      "langkah": "Langkah 1: ...",
      "penjelasan": "Penjelasan teknis detail tentang langkah ini (2-3 baris)",
      "tujuan": "Tujuan dari langkah ini"
    },
    {
      "langkah": "Langkah 2: ...",
      "penjelasan": "...",
      "tujuan": "..."
    }
  ],
  "useCases": [
    "Use case 1: Deskripsi detail tentang bagaimana flowchart ini digunakan dalam skenario nyata",
    "Use case 2: ...",
    "Use case 3: ..."
  ],
  "keuntungan": [
    "Keuntungan 1",
    "Keuntungan 2",
    "Keuntungan 3"
  ],
  "kesimpulan": "Ringkasan dampak dan pentingnya flowchart ini (2-3 baris)"
}`;

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4000,
      messages: [
        {
          role: "user",
          content: prompt,
        }
      ],
    });

    let rawResponse = response.content[0].text.trim();
    
    // Remove markdown code blocks if present
    if (rawResponse.startsWith('```json')) {
      rawResponse = rawResponse.replace(/^```json\s*/, '').replace(/```\s*$/, '');
    } else if (rawResponse.startsWith('```')) {
      rawResponse = rawResponse.replace(/^```\s*/, '').replace(/```\s*$/, '');
    }
    
    rawResponse = rawResponse.trim();
    
    // Extract JSON if there's still extra text
    if (!rawResponse.startsWith('{')) {
      const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        rawResponse = jsonMatch[0];
      }
    }

    let documentation;
    try {
      documentation = JSON.parse(rawResponse);
    } catch (parseError) {
      console.error("Gagal parsing dokumentasi JSON:", parseError);
      console.error("Response substring:", rawResponse.substring(0, 300));
      return NextResponse.json({ error: "Gagal generate dokumentasi" }, { status: 500 });
    }

    // Build Word document
    const sections = [];

    // Title
    sections.push(
      new Paragraph({
        text: documentation.judul || "Dokumentasi Flowchart",
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
      })
    );

    // Introduction
    sections.push(
      new Paragraph({
        text: "Pendahuluan",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
        bold: true,
      }),
      new Paragraph({
        text: documentation.pendahuluan,
        spacing: { after: 400 },
      })
    );

    // Detail Proses
    sections.push(
      new Paragraph({
        text: "Detail Proses",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
        bold: true,
      })
    );

    if (Array.isArray(documentation.detailProses)) {
      documentation.detailProses.forEach((detail, index) => {
        sections.push(
          new Paragraph({
            text: detail.langkah || `Langkah ${index + 1}`,
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 100, after: 100 },
          }),
          new Paragraph({
            text: `Penjelasan: ${detail.penjelasan || 'Tidak tersedia'}`,
            spacing: { after: 100 },
            indent: { firstLine: 720 },
          }),
          new Paragraph({
            text: `Tujuan: ${detail.tujuan || 'Tidak tersedia'}`,
            spacing: { after: 300 },
            indent: { firstLine: 720 },
          })
        );
      });
    }

    // Use Cases
    sections.push(
      new Paragraph({
        text: "Use Case",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
        bold: true,
      })
    );

    if (Array.isArray(documentation.useCases)) {
      documentation.useCases.forEach((useCase, index) => {
        sections.push(
          new Paragraph({
            text: useCase || `Use Case ${index + 1}`,
            spacing: { after: 150 },
            bullet: { level: 0 },
          })
        );
      });
    }

    // Keuntungan
    sections.push(
      new Paragraph({
        text: "Keuntungan",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
        bold: true,
      })
    );

    if (Array.isArray(documentation.keuntungan)) {
      documentation.keuntungan.forEach((keuntungan, index) => {
        sections.push(
          new Paragraph({
            text: keuntungan || `Keuntungan ${index + 1}`,
            spacing: { after: 150 },
            bullet: { level: 0 },
          })
        );
      });
    }

    // Kesimpulan
    sections.push(
      new Paragraph({
        text: "Kesimpulan",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
        bold: true,
      }),
      new Paragraph({
        text: documentation.kesimpulan,
        spacing: { after: 400 },
      })
    );

    const doc = new Document({
      sections: [{
        children: sections,
      }],
    });

    const buffer = await Packer.toBuffer(doc);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Disposition': 'attachment; filename="Flowchart_Documentation.docx"',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      },
    });
  } catch (error) {
    console.error("Error generate doc:", error);
    return NextResponse.json({ error: "Gagal generate dokumen" }, { status: 500 });
  }
}
