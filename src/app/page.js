// app/page.js
'use client';

import { useState } from 'react';

export default function Home() {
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
      
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mediaType: imageFile.type,
        }),
      });

      const data = await response.json();
      
      console.log("=== HASIL RESPONSE API ===");
      console.log(data);
      console.log("==========================");

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan');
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
            backgroundImage: "url('/food.jpg')"
          }}
        >
        </div>
      
        <div className="absolute inset-0 z-0 backdrop-blur-[2px]"></div>
        
        <div className="bg-white  z-10 rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          
          {/* Header Card dengan Gradient */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8 text-center">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Analisis Nutrisi AI 🥗
            </h1>
            <p className="mt-2 text-indigo-100 text-sm sm:text-base">
              Unggah foto makanan untuk mengetahui estimasi kalori dan nutrisinya
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Area Upload Gambar Modern */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 hover:border-indigo-400 transition-all duration-200">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  className="hidden" 
                  id="food-image-upload"
                />
                <label htmlFor="food-image-upload" className="cursor-pointer block">
                  {previewUrl ? (
                    <div className="relative rounded-lg overflow-hidden">
                      <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className="mx-auto max-h-64 object-cover w-full rounded-lg shadow-sm"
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
                      <p className="text-sm font-medium text-gray-700">Klik untuk memilih foto makanan</p>
                      <p className="text-xs text-gray-500 mt-1">Mendukung format JPG, PNG, dll.</p>
                    </div>
                  )}
                </label>
              </div>

              {/* Tombol Submit */}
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
                    Menganalisis Makanan...
                  </span>
                ) : 'Hitung Nutrisi'}
              </button>
            </form>

            {/* Pesan Error */}
            {errorMsg && (
              <div className="mt-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
                <span className="text-red-500 mt-0.5">⚠️</span>
                <p className="text-red-700 text-sm font-medium">{errorMsg}</p>
              </div>
            )}

            {/* Hasil Analisis yang Elegan */}
            {result && (
              <div className="mt-8 animate-fade-in-up">
                <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 text-center mb-6">
                    {result.food_name}
                  </h3>
                  
                  {/* Grid Statistik Nutrisi */}
                  <div className="grid grid-cols-3 gap-4 text-center mb-6">
                    <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                      <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Kalori</span>
                      <span className="block text-2xl font-black text-indigo-600">{result.calories}</span>
                      <span className="block text-xs text-gray-500">kcal</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                      <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Karbo</span>
                      <span className="block text-2xl font-black text-blue-500">{result.carbohydrates_g}</span>
                      <span className="block text-xs text-gray-500">g</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                      <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Lemak</span>
                      <span className="block text-2xl font-black text-rose-500">{result.fat_g}</span>
                      <span className="block text-xs text-gray-500">g</span>
                    </div>
                  </div>

                  {/* <button 
                    onClick={() => console.log("Siap dikirim ke Database:", result)}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white border-2 border-indigo-100 text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 hover:border-indigo-200 transition-colors"
                  >
                    <span>💾</span> Simpan ke Database
                  </button> */}
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
}