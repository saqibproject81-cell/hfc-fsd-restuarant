import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { SearchModal } from './components/SearchModal';
import { StoreProvider, useStore } from './context/StoreContext';
import { formatPKR } from './lib/formatters';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { OrderStatusPage } from './pages/OrderStatusPage';
import { ReservePage } from './pages/ReservePage';

const AppShell: React.FC = () => {
  const { route, cartCount, cartSubtotal, setIsCartOpen, navigate, toastMessage } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8ED] text-[#151515]">
      <Navbar />

      <div className="flex-1">
        {route === 'home' && <HomePage />}
        {(route === 'menu' || route === 'deals') && <MenuPage />}
        {route === 'reserve' && <ReservePage />}
        {route === 'checkout' && <CheckoutPage />}
        {route === 'order-status' && <OrderStatusPage />}
        {route === 'admin' && <AdminDashboardPage />}
      </div>

      <Footer />

      {/* Mobile Sticky Bottom Order Now Bar (Compact <= 56px, respects 15% mobile sticky cap) */}
      {route !== 'checkout' && route !== 'admin' && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-[#151515] border-t border-white/15 px-4 py-2.5 flex items-center justify-between gap-3">
          {cartCount > 0 ? (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="w-full h-11 rounded-lg bg-[#D7192D] text-white px-4 flex items-center justify-between text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                <span>View Order ({cartCount})</span>
              </span>
              <span className="tabular-nums">{formatPKR(cartSubtotal)}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('menu', { category: 'All' })}
              className="w-full h-11 rounded-lg bg-[#D7192D] text-white px-4 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Order Now</span>
            </button>
          )}
        </div>
      )}

      <CartDrawer />
      <SearchModal />

      {/* Accessible Non-Blocking Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 bg-[#151515] text-white border border-white/15 px-5 py-3 rounded-xl shadow-2xl text-xs font-semibold tracking-wide"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
