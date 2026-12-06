import { useState, useCallback } from 'react';
import type { Product } from './data/products';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HeritageSection } from './components/HeritageSection';
import { CollectionSection } from './components/CollectionSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { GuideSection } from './components/GuideSection';
import { InquirySection } from './components/InquirySection';
import { FooterSection } from './components/FooterSection';
import { MobileQuickBar } from './components/MobileQuickBar';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleNavigate = useCallback((href: string) => {
    if (href === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleInquireFromModal = useCallback(() => {
    setSelectedProduct(null);
    setTimeout(() => {
      handleNavigate('#inquiry');
    }, 80);
  }, [handleNavigate]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#2C1A12]">
        <Navbar onNavigate={handleNavigate} />

        <main className="flex-1">
          <HeroSection onNavigate={handleNavigate} />
          <HeritageSection />
          <CollectionSection onSelectProduct={setSelectedProduct} />
          <GuideSection />
          <InquirySection />
        </main>

        <FooterSection />

        <MobileQuickBar onNavigate={handleNavigate} />

        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onInquire={handleInquireFromModal}
        />
      </div>
    </ErrorBoundary>
  );
}
