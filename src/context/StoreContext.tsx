import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_PROMOTIONS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
} from '../data/seedMenu';
import { auth, googleProvider, testFirestoreConnection } from '../lib/firebase';
import {
  ensureUserProfileOnSignIn,
  subscribeCategories,
  subscribeProducts,
  subscribePromotions,
  subscribeReviews,
  subscribeSettings,
} from '../lib/firestoreService';
import type {
  AppRoute,
  CartItem,
  CategoryItem,
  MenuCategory,
  Product,
  Promotion,
  RestaurantSettings,
  ReviewItem,
} from '../types/hfc';

interface StoreContextValue {
  route: AppRoute;
  menuFilterCategory: MenuCategory | 'All';
  menuSearchQuery: string;
  navigate: (to: AppRoute, options?: { category?: MenuCategory | 'All'; search?: string; sectionId?: string }) => void;
  setMenuFilterCategory: (cat: MenuCategory | 'All') => void;
  setMenuSearchQuery: (q: string) => void;
  products: Product[];
  categories: CategoryItem[];
  settings: RestaurantSettings;
  promotions: Promotion[];
  reviews: ReviewItem[];
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'cartKey'>) => void;
  updateCartQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  lastOrderNumber: string | null;
  setLastOrderNumber: (num: string | null) => void;
  lastBookingRef: string | null;
  setLastBookingRef: (ref: string | null) => void;
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'hfc_faisalabad_cart_v1';

function parseRouteFromLocation(): AppRoute {
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/admin')) return 'admin';
  if (path.startsWith('/menu')) return 'menu';
  if (path.startsWith('/deals')) return 'deals';
  if (path.startsWith('/reserve')) return 'reserve';
  if (path.startsWith('/checkout')) return 'checkout';
  if (path.startsWith('/order-status')) return 'order-status';
  return 'home';
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromLocation());
  const [menuFilterCategory, setMenuFilterCategory] = useState<MenuCategory | 'All'>(() =>
    parseRouteFromLocation() === 'deals' ? 'Chicken Deals' : 'All',
  );
  const [menuSearchQuery, setMenuSearchQuery] = useState('');

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [settings, setSettings] = useState<RestaurantSettings>(INITIAL_SETTINGS);
  const [promotions, setPromotions] = useState<Promotion[]>(INITIAL_PROMOTIONS);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [lastOrderNumber, setLastOrderNumber] = useState<string | null>(null);
  const [lastBookingRef, setLastBookingRef] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    testFirestoreConnection();
    const unsubProducts = subscribeProducts(setProducts);
    const unsubCategories = subscribeCategories(setCategories);
    const unsubSettings = subscribeSettings(setSettings);
    const unsubPromos = subscribePromotions(setPromotions);
    const unsubReviews = subscribeReviews(setReviews);

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        const adminFlag = await ensureUserProfileOnSignIn();
        setIsAdmin(adminFlag);
      } else {
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });

    const onPopState = () => {
      const next = parseRouteFromLocation();
      setRoute(next);
      if (next === 'deals') setMenuFilterCategory('Chicken Deals');
    };
    window.addEventListener('popstate', onPopState);

    return () => {
      unsubProducts();
      unsubCategories();
      unsubSettings();
      unsubPromos();
      unsubReviews();
      unsubAuth();
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const navigate = useCallback(
    (
      to: AppRoute,
      options?: { category?: MenuCategory | 'All'; search?: string; sectionId?: string },
    ) => {
      const targetPath = to === 'home' ? '/' : `/${to}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      setRoute(to);

      if (to === 'deals') {
        setMenuFilterCategory('Chicken Deals');
      } else if (options?.category) {
        setMenuFilterCategory(options.category);
      }

      if (options?.search !== undefined) {
        setMenuSearchQuery(options.search);
      }

      if (options?.sectionId) {
        window.setTimeout(() => {
          const el = document.getElementById(options.sectionId!);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [],
  );

  const addToCart = useCallback(
    (item: Omit<CartItem, 'cartKey'>) => {
      const key = `${item.productId}__${item.selectedSize || 'std'}__${item.selectedCrust || 'std'}__${[...item.selectedAddons].sort().join(',')}`;
      setCart((prev) => {
        const existing = prev.find((c) => c.cartKey === key);
        if (existing) {
          return prev.map((c) =>
            c.cartKey === key ? { ...c, quantity: c.quantity + item.quantity } : c,
          );
        }
        return [...prev, { ...item, cartKey: key }];
      });
      showToast(`${item.name} added to your order`);
    },
    [showToast],
  );

  const updateCartQuantity = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart],
  );

  const value: StoreContextValue = {
    route,
    menuFilterCategory,
    menuSearchQuery,
    navigate,
    setMenuFilterCategory,
    setMenuSearchQuery,
    products,
    categories,
    settings,
    promotions,
    reviews,
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    lastOrderNumber,
    setLastOrderNumber,
    lastBookingRef,
    setLastBookingRef,
    user,
    isAdmin,
    authLoading,
    signInWithGoogle,
    signOutUser,
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
