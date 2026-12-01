import React, { useEffect, useState } from 'react';
import { ArrowUp, Instagram, Facebook, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildGoogleMapsDirectionsUrl, buildWhatsAppUrl } from '../lib/formatters';
import { IMAGES } from '../data/seedMenu';

export const Footer: React.FC = () => {
  const { navigate, settings } = useStore();
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappLink = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Assalam-o-Alaikum HFC Faisalabad, I would like to place an order / inquire about a table.',
  );

  return (
    <>
      <footer className="bg-[#151515] text-[#FFF8ED] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center">
                <img
                  src={IMAGES.officialLogo}
                  alt="HFC — Halal Fried Chicks Faisalabad Gulberg"
                  referrerPolicy="no-referrer"
                  className="h-16 w-auto rounded-xl bg-white px-2 py-1 object-contain shrink-0 shadow-md"
                />
              </div>
              <p className="text-sm text-[#FFF8ED]/70 leading-relaxed max-w-sm">
                This is not just fast food. This is the HFC experience. Freshly prepared 100% halal fried chicken, crunchy zinger burgers, stone-baked pizzas, and family sharing deals in Faisalabad.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="HFC Faisalabad Instagram"
                  className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#D7192D] hover:border-[#D7192D] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="HFC Faisalabad Facebook"
                  className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#D7192D] hover:border-[#D7192D] transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Navigation */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-sm font-bold uppercase tracking-widest text-[#D6A64A] mb-4">
                Navigation
              </h3>
              <ul className="space-y-2.5 text-sm text-[#FFF8ED]/75">
                <li>
                  <button type="button" onClick={() => navigate('home')} className="hover:text-white cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('menu', { category: 'All' })} className="hover:text-white cursor-pointer">
                    Our Menu
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('deals', { category: 'Chicken Deals' })} className="hover:text-white cursor-pointer">
                    20 HFC Deals
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('reserve')} className="hover:text-white cursor-pointer">
                    Reserve a Table
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('order-status')} className="hover:text-white cursor-pointer">
                    Order & Booking Status
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('admin')} className="hover:text-white cursor-pointer text-white/50">
                    Admin Portal
                  </button>
                </li>
              </ul>
            </div>

            {/* Menu Categories */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-widest text-[#D6A64A] mb-4">
                Menu Categories
              </h3>
              <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#FFF8ED]/75">
                {(['Chicken Deals', 'Fried Chicken', 'Burgers', 'Pizza', 'Wings', 'Nuggets', 'Sides', 'Drinks'] as const).map(
                  (cat) => (
                    <li key={cat}>
                      <button
                        type="button"
                        onClick={() => navigate('menu', { category: cat })}
                        className="hover:text-white cursor-pointer text-left"
                      >
                        {cat}
                      </button>
                    </li>
                  ),
                )}
              </ul>
            </div>

            {/* Contact & Actions */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-widest text-[#D6A64A] mb-4">
                Visit & Order
              </h3>
              <p className="text-sm text-[#FFF8ED]/75 flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D7192D] shrink-0 mt-1" />
                <span>{settings.address}</span>
              </p>
              <p className="text-sm text-[#FFF8ED]/75 flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D7192D] shrink-0" />
                <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} className="hover:text-white tabular-nums">
                  {settings.phone}
                </a>
              </p>
              <div className="pt-2 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('menu', { category: 'All' })}
                  className="px-4 py-2.5 rounded-lg bg-[#D7192D] hover:bg-[#850F19] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Order Online
                </button>
                <button
                  type="button"
                  onClick={() => navigate('reserve')}
                  className="px-4 py-2.5 rounded-lg border border-white/25 hover:border-[#D6A64A] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Reserve Table
                </button>
                <a
                  href={buildGoogleMapsDirectionsUrl(settings.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#D6A64A]"
                >
                  Directions
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF8ED]/55">
            <p>© {new Date().getFullYear()} HFC — Halal Fried Chicks Faisalabad. All rights reserved.</p>
            <p>100% Halal · Freshly Prepared in Faisalabad</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp & Back-to-Top Controls */}
      <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-30 flex flex-col items-end gap-2.5">
        {showBackTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="w-11 h-11 rounded-full bg-[#151515] text-white border border-white/20 shadow-lg flex items-center justify-center hover:bg-[#850F19] transition-colors cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        )}
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp with HFC Faisalabad"
          className="h-12 px-4 rounded-full bg-[#1F8A4C] hover:bg-[#176b3a] text-white shadow-xl flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-transform hover:scale-105"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>
    </>
  );
};
