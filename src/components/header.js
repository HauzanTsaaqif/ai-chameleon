// src/components/Header.js
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();

  const navLinks = [
    { name: 'Nutrition AI', href: '/' },
    { name: 'CV Assistant', href: '/pages/cv-assistant' },
    { name: 'Size Estimator', href: '/pages/size-estimator' },
    { name: 'Generate Image', href: '/pages/generate-image' },
    { name: 'Read Flowchart', href: '/pages/read-images' },
    { name: 'Doc Generator', href: '/pages/doc-generator' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative w-17.5 h-17.5 transition-transform group-hover:scale-110">
              <Image 
                src="/icon_transparant.png" // Pastikan file ada di public/logo.png
                alt="Logo"
                fill
                className="object-contain w-100 h-100"
              />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-linear-to-r from-indigo-600 to-purple-600">
              AI Chameleon
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium transition-colors hover:text-indigo-600 ${
                    isActive ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Menu (Optional simple version) */}
          <div className="md:hidden text-gray-500 text-xs">
            AI Suite v1.0
          </div>
        </div>
      </div>
    </header>
  );
}