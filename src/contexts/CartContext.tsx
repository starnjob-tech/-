import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useSite, type ManagedProduct } from './SiteContext';
import type { LegalPolicyTab } from '../components/LegalPolicyModal';

export interface StoredCartItem {
  productId: string;
  quantity: number;
}

export interface DetailedCartItem {
  product: ManagedProduct;
  quantity: number;
  unitPriceKRW: number;
  lineTotalKRW: number;
}

interface CartContextValue {
  items: DetailedCartItem[];
  totalQuantity: number;
  subtotalKRW: number;
  shippingFeeKRW: number;
  freeShippingThresholdKRW: number;
  totalKRW: number;
  addToCart: (productId: string, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  policyTab: LegalPolicyTab | null;
  setPolicyTab: (tab: LegalPolicyTab | null) => void;
}

const CART_STORAGE_KEY = 'pavedossi_cart_v1';
const SHIPPING_FEE_KRW = 3500;
const FREE_SHIPPING_THRESHOLD_KRW = 50000;

const CartContext = createContext<CartContextValue | null>(null);

function loadStoredCart(): StoredCartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is StoredCartItem =>
          Boolean(entry) &&
          typeof entry.productId === 'string' &&
          typeof entry.quantity === 'number' &&
          Number.isFinite(entry.quantity) &&
          entry.quantity >= 1
      )
      .map((entry) => ({
        productId: entry.productId,
        quantity: Math.min(99, Math.round(entry.quantity)),
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { managedProducts } = useSite();
  const [storedItems, setStoredItems] = useState<StoredCartItem[]>(() => loadStoredCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [policyTab, setPolicyTab] = useState<LegalPolicyTab | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(storedItems));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [storedItems]);

  const addToCart = useCallback((productId: string, quantity = 1) => {
    const safeAdd = Math.max(1, Math.min(99, Math.round(quantity)));
    setStoredItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(99, item.quantity + safeAdd) }
            : item
        );
      }
      return [...prev, { productId, quantity: safeAdd }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const clamped = Math.round(quantity);
    if (clamped <= 0) {
      setStoredItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setStoredItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(99, clamped) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setStoredItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setStoredItems([]);
  }, []);

  const items = useMemo<DetailedCartItem[]>(() => {
    return storedItems
      .map((entry) => {
        const product = managedProducts.find((p) => p.id === entry.productId);
        if (!product) return null;
        const unitPriceKRW =
          typeof product.priceKRW === 'number' && product.priceKRW > 0 ? product.priceKRW : 0;
        return {
          product,
          quantity: entry.quantity,
          unitPriceKRW,
          lineTotalKRW: unitPriceKRW * entry.quantity,
        };
      })
      .filter((item): item is DetailedCartItem => item !== null);
  }, [storedItems, managedProducts]);

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalKRW = useMemo(
    () => items.reduce((sum, item) => sum + item.lineTotalKRW, 0),
    [items]
  );

  const shippingFeeKRW =
    subtotalKRW <= 0 || subtotalKRW >= FREE_SHIPPING_THRESHOLD_KRW ? 0 : SHIPPING_FEE_KRW;

  const totalKRW = subtotalKRW + shippingFeeKRW;

  return (
    <CartContext.Provider
      value={{
        items,
        totalQuantity,
        subtotalKRW,
        shippingFeeKRW,
        freeShippingThresholdKRW: FREE_SHIPPING_THRESHOLD_KRW,
        totalKRW,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartOpen,
        setCartOpen,
        checkoutOpen,
        setCheckoutOpen,
        policyTab,
        setPolicyTab,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
