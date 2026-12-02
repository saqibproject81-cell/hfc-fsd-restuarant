import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/seedMenu';

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    settings,
    cartCount,
    setIsCartOpen,
    setIsSearchOpen,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Home', action: () => navigate('home') },
    { label: 'Our Menu', action: () => navigate('menu', { category: 'All' }) },
    { label: 'Deals', action: () => navigate('deals', { category: 'Chicken Deals' }) },
    { label: 'Reserve', action: () => navigate('reserve') },
    { label: 'About Us', action: () => navigate('home', { sectionId: 'about-hfc' }) },
    { label: 'Gallery', action: () => navigate('home', { sectionId: 'gallery-hfc' }) },
    { label: 'Contact', action: () => navigate('home', { sectionId: 'contact-hfc' }) },
  ];

  const isTransparentTop = route === 'home' && !scrolled && !mobileMenuOpen;

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Slim Announcement Bar */}
      <div className="bg-[#850F19] text-[#FFF8ED] text-[11px] sm:text-xs font-medium tracking-wider px-4 h-8 flex items-center justify-center sm:justify-between border-b border-white/10">
        <span className="truncate uppercase tracking-[0.14em] font-semibold">
          {settings.announcementText}
        </span>
        {settings.promoAnnouncementText && (
          <span className="hidden md:inline-block text-[#D6A64A] truncate pl-4">
            {settings.promoAnnouncementText}
          </span>
        )}
      </div>

      {/* Main Sticky Navigation Bar */}
      <div
        className={`transition-colors duration-200 border-b ${
          isTransparentTop
            ? 'bg-[#151515]/95 border-white/10 text-white'
            : 'bg-[#151515] border-white/10 text-white shadow-md'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Official Brand Logo & Title */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A64A] rounded-lg"
            aria-label="HFC Halal Fried Chicks Faisalabad Home"
          >
            <img
              src={IMAGES.officialLogo}
              alt="HFC — Halal Fried Chicks Faisalabad Gulberg"
              referrerPolicy="no-referrer"
              className="h-11 w-auto rounded-lg bg-white px-1.5 py-0.5 object-contain shrink-0 shadow-sm"
            />
            <span className="flex flex-col text-left leading-none">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-wider uppercase text-white leading-none">
                HFC
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6A64A] mt-0.5 leading-none">
                Halal Fried Chicks
              </span>
            </span>
          </button>

          {/* Zone 2: Single-line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#FFF8ED]/85">
            {navItems.map((item) => {
              const isActive =
                (item.label === 'Home' && route === 'home') ||
                (item.label === 'Our Menu' && route === 'menu') ||
                (item.label === 'Deals' && route === 'deals') ||
                (item.label === 'Reserve' && route === 'reserve');
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#D7192D] text-white font-semibold'
                      : 'border-transparent hover:text-white hover:border-[#D6A64A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search, Cart Counter, Order Online CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search menu"
              className="w-10 h-10 rounded-lg flex items-center justify-center text-[#FFF8ED]/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative w-10 h-10 rounded-lg flex items-center justify-center text-[#FFF8ED]/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-[#D7192D] text-white text-[11px] font-bold tabular-nums flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('menu', { category: 'All' })}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#D7192D] hover:bg-[#850F19] text-white text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Order Online
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-[#151515] text-white border-b border-white/10 px-4 py-5 shadow-2xl"
          >
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    item.action();
                  }}
                  className="text-left px-3 py-3 rounded-lg text-base font-medium text-[#FFF8ED] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('order-status');
                }}
                className="text-left px-3 py-3 rounded-lg text-base font-medium text-[#D6A64A] hover:bg-white/10 transition-colors cursor-pointer"
              >
                Track Order & Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('admin');
                }}
                className="text-left px-3 py-3 rounded-lg text-sm font-medium text-white/65 hover:bg-white/10 transition-colors cursor-pointer"
              >
                Admin Dashboard
              </button>
            </nav>
            <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('menu', { category: 'All' });
                }}
                className="py-3 px-4 rounded-lg bg-[#D7192D] text-white text-sm font-bold uppercase tracking-wider cursor-pointer"
              >
                Order Online
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('reserve');
                }}
                className="py-3 px-4 rounded-lg border border-white/25 text-white text-sm font-semibold uppercase tracking-wider cursor-pointer"
              >
                Reserve Table
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
