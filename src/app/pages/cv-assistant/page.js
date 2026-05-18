// app/cv-assistant/page.js
'use client';

import { useState } from 'react';

export default function CVAssistant() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [improvements, setImprovements] = useState([]);
  const [openIndex, setOpenIndex] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setErrorMsg('');
  };

  const fileToBase64 = (fileObj) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(fileObj);
      reader.onload = () => {
        const base64String = reader.result.split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setImprovements([]);
    setErrorMsg('');

    try {
      const base64Data = await fileToBase64(file);
      
      const response = await fetch('/api/analyze-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pdfBase64: base64Data
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan dari server');
      }

      if (data.improvements) {
        setImprovements(data.improvements);
      }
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
            backgroundImage: "url('/cv.jpg')"
          }}
        >
        </div>
      
        <div className="absolute inset-0 z-0 backdrop-blur-[2px]"></div>
        
        <div className="bg-white  z-10 rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          {/* Header Card Gradient */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8 text-center">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              AI CV Assistant 📄
            </h1>
            <p className="mt-2 text-indigo-100 text-sm sm:text-base">
              Unggah file CV (PDF) Anda untuk mendapatkan analisis dan saran perbaikan dari sistem ATS
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Area Upload Modern */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-indigo-50/50 hover:border-indigo-400 transition-all duration-200">
                <input 
                  type="file" 
                  accept=".pdf" 
                  onChange={handleFileChange} 
                  className="hidden" 
                  id="cv-upload"
                />
                <label htmlFor="cv-upload" className="cursor-pointer block w-full h-full">
                  <div className="flex flex-col items-center justify-center">
                    <div className="h-16 w-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4 shadow-inner">
                      <svg className="mx-auto h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 9h1.5m1.5 0H15M9 13h6m-6 4h6" />
                      </svg>
                    </div>
                    <span className="text-gray-800 font-medium block mb-1">
                      {file ? file.name : "Klik untuk memilih file CV (PDF)"}
                    </span>
                    <span className="text-sm text-indigo-600 font-medium hover:text-indigo-700">
                      {file ? "Ganti File" : "Jelajahi File"}
                    </span>
                  </div>
                </label>
              </div>
              
              <button
                type="submit"
                disabled={!file || loading}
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
                    Sedang Menganalisis CV...
                  </span>
                ) : 'Analisis Sekarang'}
              </button>
            </form>

            {errorMsg && (
              <div className="mt-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
                <span className="text-red-500 mt-0.5">⚠️</span>
                <p className="text-red-700 text-sm font-medium">{errorMsg}</p>
              </div>
            )}
          </div>
        </div>

        {/* List Hasil (Accordion) Modern */}
        {improvements.length > 0 && (
          <div className="mt-8 space-y-4">
            <h2 className="text-xl font-bold text-gray-800 px-2">Saran Perbaikan:</h2>
            {improvements.map((item, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-200 hover:border-indigo-200 hover:shadow-md">
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full flex justify-between items-center p-5 text-left focus:outline-none bg-indigo-50/30 hover:bg-indigo-50/80 transition-colors"
                >
                  <span className="font-semibold text-gray-800 flex items-start gap-3">
                    <span className="text-indigo-600 font-black">{index + 1}.</span> 
                    {item.title}
                  </span>
                  <span className={`text-indigo-500 transform transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`}>
                    ▼
                  </span>
                </button>
                
                {openIndex === index && (
                  <div className="p-5 bg-white border-t border-gray-100 text-gray-600 leading-relaxed text-sm sm:text-base transition-all">
                    {item.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}