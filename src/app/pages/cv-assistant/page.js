'use client';

import { useState } from 'react';

export default function CVAssistant() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [improvements, setImprovements] = useState([]);
  const [openIndex, setOpenIndex] = useState(0); // Buka index 0 secara default agar user langsung melihat
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setErrorMsg('');
    }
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
    setOpenIndex(0); // Reset ke index 0 setiap kali analisis baru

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
    <div className="min-h-screen bg-[#FAFAFA] text-gray-900 font-sans selection:bg-gray-200 selection:text-gray-900 pb-20">
      <div className="max-w-3xl mx-auto px-6 py-16 sm:py-20">
        {/* Header Section */}
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl mb-2 shadow-sm border border-gray-100">
            <svg className="w-8 h-8 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            AI CV Assistant
          </h1>
          <p className="text-base md:text-lg text-gray-500 max-w-xl mx-auto">
            Unggah CV Anda dan biarkan AI menganalisis serta memberikan rekomendasi perbaikan untuk memperbesar peluang karir Anda.
          </p>
        </div>

        {/* Upload Card */}
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 sm:p-10 mb-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="relative group">
              <input 
                type="file" 
                accept=".pdf" 
                onChange={handleFileChange} 
                className="hidden" 
                id="cv-upload"
              />
              <label 
                htmlFor="cv-upload" 
                className={`flex flex-col items-center justify-center w-full h-56 sm:h-64 border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300 ease-out
                  ${file ? 'border-gray-900 bg-gray-50/50' : 'border-gray-200 bg-gray-50/50 hover:bg-gray-50 hover:border-gray-300'}
                `}
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center">
                  {file ? (
                    <>
                      <div className="p-4 bg-white rounded-2xl shadow-sm mb-4 border border-gray-100 text-gray-900">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                      </div>
                      <p className="mb-2 text-sm md:text-base text-gray-800 font-medium truncate max-w-[200px] sm:max-w-xs">{file.name}</p>
                      <p className="text-xs text-gray-500 font-medium hover:text-gray-900 transition-colors">Klik untuk mengganti file</p>
                    </>
                  ) : (
                    <>
                      <div className="p-4 bg-white rounded-2xl shadow-sm mb-4 border border-gray-100 text-gray-400 group-hover:scale-105 transition-transform duration-300 ease-out">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                      </div>
                      <p className="mb-2 text-sm md:text-base text-gray-600"><span className="font-semibold text-gray-900">Klik untuk unggah</span> atau seret PDF ke sini</p>
                      <p className="text-xs text-gray-400">Hanya menerima format file PDF</p>
                    </>
                  )}
                </div>
              </label>
            </div>
            
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={!file || loading}
                className={`relative w-full sm:w-auto sm:min-w-[240px] flex items-center justify-center py-4 px-8 rounded-2xl font-medium text-base transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2
                  ${(!file || loading) 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/20 active:scale-[0.98]'
                  }`}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Menganalisis...
                  </>
                ) : (
                  'Analisis CV Sekarang'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div className="flex items-start sm:items-center p-4 mb-8 text-red-800 bg-red-50/80 rounded-2xl border border-red-100">
            <svg className="flex-shrink-0 w-5 h-5 mr-3 mt-0.5 sm:mt-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <span className="font-medium text-sm leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {/* Results Section */}
        {improvements.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center space-x-3 mb-6 px-2">
              <div className="h-6 w-1.5 bg-gray-900 rounded-full"></div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">Rekomendasi Perbaikan</h2>
            </div>
            
            <div className="space-y-4">
              {improvements.map((item, index) => (
                <div 
                  key={index} 
                  className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden
                    ${openIndex === index ? 'border-gray-300 shadow-md shadow-gray-200/40' : 'border-gray-100 shadow-sm hover:border-gray-200 hover:shadow-md'}
                  `}
                >
                  <button
                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                    className="w-full flex items-center justify-between p-5 sm:p-6 text-left focus:outline-none group"
                  >
                    <div className="flex items-start sm:items-center space-x-4">
                      <div className={`flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition-colors mt-0.5 sm:mt-0
                        ${openIndex === index ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'}
                      `}>
                        {index + 1}
                      </div>
                      <span className={`font-semibold text-base sm:text-lg transition-colors pr-4 leading-snug
                        ${openIndex === index ? 'text-gray-900' : 'text-gray-700 group-hover:text-gray-900'}
                      `}>
                        {item.title}
                      </span>
                    </div>
                    <div className={`flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300
                      ${openIndex === index ? 'bg-gray-100 text-gray-900 rotate-180' : 'text-gray-400 group-hover:bg-gray-100'}
                    `}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </button>
                  
                  <div 
                    className={`transition-all duration-300 ease-in-out
                      ${openIndex === index ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}
                    `}
                  >
                    <div className="p-5 sm:p-6 pt-0 text-gray-600 leading-relaxed border-t border-gray-50 bg-white">
                      <p className="text-[15px] sm:text-base whitespace-pre-wrap mt-4">{item.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}