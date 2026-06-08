// app/pages/doc-generator/page.js
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';

function DocGeneratorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mainProcess, setMainProcess] = useState([]);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    // Try to get data from localStorage (set by read-images page)
    const savedData = localStorage.getItem('flowchartData');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setMainProcess(data.mainProcess || []);
        setSummary(data.summary || '');
        localStorage.removeItem('flowchartData'); // Clear after reading
      } catch (err) {
        console.error('Gagal parse data flowchart:', err);
      }
    }
  }, []);

  const handleGenerateDoc = async () => {
    if (mainProcess.length === 0) {
      setErrorMsg('Silakan jalankan Read Flowchart terlebih dahulu untuk mendapatkan data proses');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/generate-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mainProcess,
          summary,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Gagal generate dokumen');
      }

      // Download file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Flowchart_Documentation.docx');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);

      setSuccessMsg('Dokumen berhasil di-generate dan diunduh!');
    } catch (error) {
      console.error('Error generate doc:', error);
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/it2.jpeg')",
          }}
        ></div>

        <div className="absolute inset-0 z-0 backdrop-blur-[2px]"></div>

        <div className="bg-white z-10 rounded-2xl shadow-xl overflow-hidden border border-gray-100 max-w-2xl w-full">
          {/* Header */}
          <div className="bg-linear-to-r from-purple-600 to-pink-600 px-6 py-8 text-center">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Documentation Generator 📄
            </h1>
            <p className="mt-2 text-purple-100 text-sm sm:text-base">
              Generate dokumen teknis (.doc) dari flowchart yang sudah dianalisis
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Instructions Card */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-bold text-blue-900 mb-2">📋 Cara Penggunaan:</h3>
              <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
                <li>Buka halaman <span className="font-semibold">Read Flowchart</span> terlebih dahulu</li>
                <li>Unggah gambar flowchart dan tunggu hingga dianalisis</li>
                <li>Setelah mendapat hasil, klik tombol <span className="font-semibold">Generate Documentation</span></li>
                <li>Dokumen akan di-generate dan otomatis diunduh</li>
              </ol>
            </div>

            {/* Status Display */}
            {mainProcess.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-bold text-green-900 mb-2">✅ Data Flowchart Terdeteksi</h3>
                <p className="text-sm text-green-800 mb-2">
                  Proses: {mainProcess.length} langkah
                </p>
                <p className="text-sm text-green-700 italic">
                  `{summary.substring(0, 100)}{summary.length > 100 ? '...' : ''}`
                </p>
              </div>
            )}

            {mainProcess.length === 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-bold text-yellow-900 mb-2">⚠️ Data Belum Tersedia</h3>
                <p className="text-sm text-yellow-800">
                  Silakan jalankan <span className="font-semibold">Read Flowchart</span> terlebih dahulu untuk menganalisis flowchart
                </p>
              </div>
            )}

            {/* Error Message */}
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800">❌ {errorMsg}</p>
              </div>
            )}

            {/* Success Message */}
            {successMsg && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-800">✅ {successMsg}</p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleGenerateDoc}
                disabled={mainProcess.length === 0 || loading}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-lg transition-all duration-200 ${
                  loading || mainProcess.length === 0
                    ? 'bg-gray-300 cursor-not-allowed text-gray-600'
                    : 'bg-purple-600 hover:bg-purple-700 text-white hover:shadow-lg hover:-translate-y-0.5'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </span>
                ) : (
                  'Generate Documentation'
                )}
              </button>

              <button
                onClick={() => router.push('/pages/read-images')}
                className="py-3 px-4 rounded-xl font-bold text-lg bg-gray-600 hover:bg-gray-700 text-white transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
              >
                Back to Read Flowchart
              </button>
            </div>

            {/* Info Section */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-sm text-purple-800">
              <p className="font-semibold mb-2">📝 Apa yang akan di-generate:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Penjelasan teknis lengkap setiap langkah</li>
                <li>Tujuan dari setiap tahap proses</li>
                <li>Contoh use case implementasi di dunia nyata</li>
                <li>Keuntungan dan manfaat flowchart</li>
                <li>Kesimpulan dan rangkuman</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DocGenerator() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-white">Loading...</div>}>
      <DocGeneratorContent />
    </Suspense>
  );
}
