import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { PRODUCTS, type Product } from '../data/products';
import { auth } from '../lib/firebase';
import { checkIsAdmin, ensureUserProfile } from '../services/inquiryService';
import {
  fetchSiteConfig,
  getDefaultSiteConfig,
  type SiteConfigData,
} from '../services/siteConfigService';
import type { MediaType } from '../utils/media';

export interface ManagedProduct extends Product {
  mediaType?: MediaType;
  mediaAssetId?: string;
  showPrice?: boolean;
}

export type AdminPanelTab = 'hero' | 'products';

interface SiteContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  siteConfig: SiteConfigData;
  managedProducts: ManagedProduct[];
  configLoaded: boolean;
  refreshSiteConfig: () => Promise<void>;
  adminPanelOpen: boolean;
  setAdminPanelOpen: (open: boolean) => void;
  adminPanelTab: AdminPanelTab;
  setAdminPanelTab: (tab: AdminPanelTab) => void;
  openAdminPanel: (tab?: AdminPanelTab) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() => getDefaultSiteConfig());
  const [configLoaded, setConfigLoaded] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [adminPanelTab, setAdminPanelTab] = useState<AdminPanelTab>('hero');

  const openAdminPanel = useCallback((tab: AdminPanelTab = 'hero') => {
    setAdminPanelTab(tab);
    setAdminPanelOpen(true);
  }, []);

  const refreshSiteConfig = useCallback(async () => {
    try {
      const cfg = await fetchSiteConfig();
      setSiteConfig(cfg);
    } catch {
      // Keep fallback defaults gracefully if config fetch fails
    } finally {
      setConfigLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshSiteConfig();
  }, [refreshSiteConfig]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        const adminStatus = await checkIsAdmin(currentUser);
        setIsAdmin(adminStatus);
        void ensureUserProfile(currentUser).catch(() => {
          // Non-fatal profile sync ignore
        });
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const managedProducts = useMemo<ManagedProduct[]>(() => {
    return PRODUCTS.map((product) => {
      const override = siteConfig.productOverrides[product.id];
      if (!override) return product;
      const effectivePrice =
        typeof override.priceKRW === 'number'
          ? override.priceKRW
          : override.priceKRW === null
          ? undefined
          : product.priceKRW;
      return {
        ...product,
        name: override.name || product.name,
        shortDescription: override.shortDescription || product.shortDescription,
        priceKRW: effectivePrice,
        showPrice:
          typeof override.showPrice === 'boolean'
            ? override.showPrice
            : product.showPrice ?? (typeof effectivePrice === 'number' && effectivePrice > 0),
        imageUrl: override.mediaUrl || product.imageUrl,
        mediaType: override.mediaType || 'image',
        mediaAssetId: override.mediaAssetId,
        visualVariant: override.mediaUrl ? 'photo' : product.visualVariant,
      };
    });
  }, [siteConfig]);

  return (
    <SiteContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        siteConfig,
        managedProducts,
        configLoaded,
        refreshSiteConfig,
        adminPanelOpen,
        setAdminPanelOpen,
        adminPanelTab,
        setAdminPanelTab,
        openAdminPanel,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
