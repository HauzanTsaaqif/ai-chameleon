// app/pages/read-images/page.js
'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ReadImages() {
  const router = useRouter();
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result.split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      setErrorMsg('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) return;

    setLoading(true);
    setResult(null);
    setErrorMsg('');

    try {
      const base64Data = await fileToBase64(imageFile);
      
      const response = await fetch('/api/read-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mediaType: imageFile.type,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan dari server');
      }

      setResult(data.result);
    } catch (error) {
      console.error("Error di frontend:", error);
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDocumentation = () => {
    if (result) {
      // Save data to localStorage for doc-generator page
      localStorage.setItem('flowchartData', JSON.stringify(result));
      router.push('/pages/doc-generator');
    }
  };

  return (
    
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ 
            backgroundImage: "url('/it2.jpeg')"
          }}
        >
        </div>
      
        <div className="absolute inset-0 z-0 backdrop-blur-[2px]"></div>
        
        <div className="bg-white  z-10 rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          
          {/* Header Card Gradient */}
          <div className="bg-linear-to-r from-blue-600 to-cyan-600 px-6 py-8 text-center">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Flowchart Reader 📊
            </h1>
            <p className="mt-2 text-blue-100 text-sm sm:text-base">
              Unggah gambar flowchart untuk mendapatkan alur utama dalam bentuk list
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Image Upload Area Modern */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 hover:border-blue-400 transition-all duration-200">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  className="hidden" 
                  id="flowchart-upload"
                />
                <label htmlFor="flowchart-upload" className="cursor-pointer block">
                  {previewUrl ? (
                    <div className="relative rounded-lg overflow-hidden">
                      <Image
                        src={previewUrl} 
                        alt="Preview"
                        width={600}
                        height={600}
                        unoptimized
                        className="mx-auto max-h-72 object-contain w-full rounded-lg shadow-sm bg-gray-50"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
                        <span className="text-white font-medium bg-black/50 px-4 py-2 rounded-full">Ganti Gambar</span>
                      </div>
                    </div>
                  ) : (
                    <div className="py-10">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <p className="text-sm font-medium text-gray-700">Klik untuk memilih gambar flowchart</p>
                      <p className="text-xs text-gray-500 mt-1">Pastikan flowchart terlihat jelas dan lengkap</p>
                    </div>
                  )}
                </label>
              </div>

              <button 
                type="submit" 
                disabled={!imageFile || loading}
                className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-lg transition-all duration-200 ${
                  loading 
                    ? 'bg-blue-300 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Menganalisis Flowchart...
                  </span>
                ) : 'Analisis Flowchart'}
              </button>
            </form>

            {errorMsg && (
              <div className="mt-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
                <span className="text-red-500 mt-0.5">⚠️</span>
                <p className="text-red-700 text-sm font-medium">{errorMsg}</p>
              </div>
            )}

            {/* Menampilkan Hasil Alur Flowchart */}
            {result && (
              <div className="mt-8 bg-blue-50/50 border border-blue-100 rounded-2xl p-6 transition-all duration-300">
                <div className="mb-6 pb-6 border-b border-blue-100">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">Alur Utama Flowchart:</h3>
                  <p className="text-sm text-gray-600">{result.summary}</p>
                </div>
                
                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                  <h4 className="flex items-center gap-2 text-sm font-bold text-blue-900 uppercase tracking-wider mb-4">
                    <span>📋</span> Daftar Proses
                  </h4>
                  <ol className="space-y-3">
                    {result.mainProcess && Array.isArray(result.mainProcess) ? (
                      result.mainProcess.map((step, index) => (
                        <li key={index} className="flex gap-3">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold shrink-0">
                            {index + 1}
                          </span>
                          <span className="text-gray-700 leading-relaxed text-sm sm:text-base">
                            {step}
                          </span>
                        </li>
                      ))
                    ) : (
                      <li className="text-gray-700 text-sm">Tidak ada proses yang terdeteksi</li>
                    )}
                  </ol>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={handleGenerateDocumentation}
                    className="flex-1 py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
                  >
                    📄 Generate Documentation
                  </button>
                  <button
                    onClick={() => {
                      setResult(null);
                      setImageFile(null);
                      setPreviewUrl(null);
                    }}
                    className="flex-1 py-3 px-4 rounded-xl bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold transition-all duration-200"
                  >
                    🔄 Analyze New Flowchart
                  </button>
                </div>
              </div>
            )}
              
              {result && (
                <div className="mt-6 flex gap-3">
                  <button 
                    onClick={() => router.push(`/pages/doc-generator?data=${encodeURIComponent(JSON.stringify(result))}`)}
                    className="flex-1 py-3 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-lg transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
                  >
                    📄 Generate Documentation
                  </button>
                </div>
              )}            
            
          </div>
        </div>
      </div>
    </div>
  );
}
