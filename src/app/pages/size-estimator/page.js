// app/size-estimator/page.js
'use client';

import { useState } from 'react';

export default function SizeEstimator() {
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
      
      const response = await fetch('/api/size-estimator', {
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

  return (
    
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ 
            backgroundImage: "url('/clothing.jpg')"
          }}
        >
        </div>
      
        <div className="absolute inset-0 z-0 backdrop-blur-[2px]"></div>
        
        <div className="bg-white  z-10 rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          
          {/* Header Card Gradient */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8 text-center">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              AI Size Estimator 👕
            </h1>
            <p className="mt-2 text-indigo-100 text-sm sm:text-base">
              Unggah foto seluruh badan untuk mendapatkan estimasi ukuran baju yang ideal
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Image Upload Area Modern */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 hover:border-indigo-400 transition-all duration-200">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  className="hidden" 
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer block">
                  {previewUrl ? (
                    <div className="relative rounded-lg overflow-hidden">
                      <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className="mx-auto max-h-72 object-contain w-full rounded-lg shadow-sm bg-gray-50"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
                        <span className="text-white font-medium bg-black/50 px-4 py-2 rounded-full">Ganti Foto</span>
                      </div>
                    </div>
                  ) : (
                    <div className="py-10">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <p className="text-sm font-medium text-gray-700">Klik untuk memilih foto seluruh badan</p>
                      <p className="text-xs text-gray-500 mt-1">Pastikan postur tubuh terlihat jelas</p>
                    </div>
                  )}
                </label>
              </div>

              <button 
                type="submit" 
                disabled={!imageFile || loading}
                className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-lg transition-all duration-200 ${
                  loading 
                    ? 'bg-indigo-300 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-0.5'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Menganalisis Postur...
                  </span>
                ) : 'Cek Ukuran Baju'}
              </button>
            </form>

            {errorMsg && (
              <div className="mt-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
                <span className="text-red-500 mt-0.5">⚠️</span>
                <p className="text-red-700 text-sm font-medium">{errorMsg}</p>
              </div>
            )}

            {/* Menampilkan Hasil Elegan */}
            {result && (
              <div className="mt-8 bg-indigo-50/50 border border-indigo-100 rounded-2xl p-6 transition-all duration-300">
                <div className="flex items-center justify-between mb-6 pb-6 border-b border-indigo-100">
                  <h3 className="text-lg font-bold text-gray-800">Rekomendasi Ukuran:</h3>
                  <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 drop-shadow-sm">
                    {result.estimasi_ukuran}
                  </span>
                </div>
                
                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                  <h4 className="flex items-center gap-2 text-sm font-bold text-indigo-900 uppercase tracking-wider mb-3">
                    <span>💡</span> Analisis AI
                  </h4>
                  <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                    {result.alasan}
                  </p>
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
}