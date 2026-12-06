import { useState, useCallback } from 'react';
import { SiteProvider, useSite, type ManagedProduct } from './contexts/SiteContext';
import { CartProvider, useCart } from './contexts/CartContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HeritageSection } from './components/HeritageSection';
import { CollectionSection } from './components/CollectionSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { GuideSection } from './components/GuideSection';
import { InquirySection } from './components/InquirySection';
import { FooterSection } from './components/FooterSection';
import { MobileQuickBar } from './components/MobileQuickBar';
import { AdminMediaModal } from './components/AdminMediaModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { LegalPolicyModal } from './components/LegalPolicyModal';
import { ErrorBoundary } from './components/ErrorBoundary';

function AppContent() {
  const { managedProducts } = useSite();
  const { policyTab, setPolicyTab } = useCart();
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const selectedProduct: ManagedProduct | null = selectedProductId
    ? managedProducts.find((p) => p.id === selectedProductId) ?? null
    : null;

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
    setSelectedProductId(null);
    setTimeout(() => {
      handleNavigate('#inquiry');
    }, 80);
  }, [handleNavigate]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#2C1A12]">
      <Navbar onNavigate={handleNavigate} />

      <main className="flex-1">
        <HeroSection onNavigate={handleNavigate} />
        <HeritageSection />
        <CollectionSection onSelectProduct={(product) => setSelectedProductId(product.id)} />
        <GuideSection />
        <InquirySection />
      </main>

      <FooterSection />

      <MobileQuickBar onNavigate={handleNavigate} />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProductId(null)}
        onInquire={handleInquireFromModal}
      />

      <CartDrawer />
      <CheckoutModal />
      <LegalPolicyModal
        activeTab={policyTab}
        onChangeTab={setPolicyTab}
        onClose={() => setPolicyTab(null)}
      />
      <AdminMediaModal />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </SiteProvider>
    </ErrorBoundary>
  );
}
