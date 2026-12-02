import React, { Suspense, lazy, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  Facebook,
  Flame,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Star,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { IMAGES } from '../data/seedMenu';
import { useStore } from '../context/StoreContext';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  buildWhatsAppUrl,
  formatPKR,
} from '../lib/formatters';
import type { GalleryMediaItem, Product } from '../types/hfc';
import { ProductModal } from '../components/ProductModal';
import { ResilientImage } from '../components/ResilientImage';

const PizzaExperience3D = lazy(() =>
  import('../components/PizzaExperience3D').then((m) => ({ default: m.PizzaExperience3D })),
);

export const HomePage: React.FC = () => {
  const {
    products,
    categories,
    settings,
    promotions,
    reviews,
    navigate,
    addToCart,
  } = useStore();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [lightboxItem, setLightboxItem] = useState<GalleryMediaItem | null>(null);

  const bestsellers = useMemo(() => {
    return products.filter((p) => p.isAvailable && p.isBestseller).slice(0, 8);
  }, [products]);

  const activePromo = useMemo(
    () => promotions.find((p) => p.isActive) || promotions[0],
    [promotions],
  );

  const visibleReviews = useMemo(
    () => reviews.filter((r) => r.isVisible),
    [reviews],
  );

  const handleCardQuickAdd = (product: Product) => {
    if (product.sizes && product.sizes.length > 0) {
      setSelectedProduct(product);
      return;
    }
    addToCart({
      productId: product.id,
      name: product.name,
      category: product.category,
      imageUrl: product.imageUrl,
      selectedAddons: [],
      unitPrice: product.basePrice,
      quantity: 1,
    });
  };

  const heroHeadlineLines = settings.heroHeadline.split('\n');

  return (
    <main className="overflow-x-hidden">
      {/* 1. HERO SECTION (Full-Bleed Background Photography) */}
      <section className="relative bg-[#14090A] text-white overflow-hidden min-h-[600px] sm:min-h-[660px] lg:min-h-[730px] flex items-center">
        {/* Full-Bleed Gourmet Background Image */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <ResilientImage
            src={IMAGES.heroBackdrop}
            alt="Burgers, Stone-Baked Pizza, Golden Fries, and Crispy Halal Fried Chicken at HFC Faisalabad"
            loading="eager"
            className="w-full h-full object-cover object-[72%_58%] sm:object-[62%_55%] lg:object-center brightness-[1.04] saturate-[1.08]"
          />
          {/* Targeted Left & Top Contrast Scrims — Keeps Food Vivid & Glowing on Right/Lower Frame */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#14090A]/92 via-[#14090A]/62 via-45% to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#14090A]/55 via-transparent via-35% to-[#14090A]/55" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            {/* Hero Foreground Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="max-w-xl"
            >
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D6A64A] mb-3 drop-shadow-sm">
                {settings.heroEyebrow}
              </p>

              <p className="text-sm sm:text-base font-semibold tracking-wide text-[#FFF8ED] mb-4 drop-shadow-sm">
                Burgers <span className="text-[#D6A64A] mx-1.5" aria-hidden="true">•</span> Pizza{' '}
                <span className="text-[#D6A64A] mx-1.5" aria-hidden="true">•</span> Fries{' '}
                <span className="text-[#D6A64A] mx-1.5" aria-hidden="true">•</span> Fried Chicken
              </p>

              <h1 className="font-display text-5xl sm:text-6xl xl:text-7xl font-bold uppercase tracking-tight leading-[0.95] text-balance mb-5 drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]">
                {heroHeadlineLines.map((line, idx) => {
                  const isLast = idx === heroHeadlineLines.length - 1;
                  return (
                    <span
                      key={idx}
                      className={`block ${isLast ? 'text-[#D7192D]' : 'text-white'}`}
                    >
                      {line}
                    </span>
                  );
                })}
              </h1>

              <p className="text-base sm:text-lg text-[#FFF8ED]/95 leading-relaxed max-w-lg mb-8 drop-shadow-sm">
                {settings.heroDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mb-8">
                <button
                  type="button"
                  onClick={() => navigate('menu', { category: 'All' })}
                  className="px-7 py-4 rounded-xl bg-[#D7192D] hover:bg-[#850F19] text-white font-bold text-sm uppercase tracking-wider inline-flex items-center gap-2 shadow-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>ORDER NOW</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('deals', { category: 'Chicken Deals' })}
                  className="px-7 py-4 rounded-xl bg-[#151515]/80 hover:bg-[#151515]/95 backdrop-blur-md border border-white/25 text-white font-bold text-sm uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  EXPLORE OUR MENU
                </button>
                <button
                  type="button"
                  onClick={() => navigate('reserve')}
                  className="px-5 py-4 rounded-xl text-[#D6A64A] hover:text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 drop-shadow-sm"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Reserve a Table</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#FFF8ED]/85 border-t border-white/15 pt-5">
                <span>100% Halal Certified</span>
                <span aria-hidden="true">·</span>
                <span>Freshly Prepared Daily</span>
                <span aria-hidden="true">·</span>
                <span>Gulberg Thana Road, Faisalabad</span>
              </div>
            </motion.div>

            {/* Subtle Bottom-Right Quick Deal Action over Background */}
            <div className="hidden lg:flex flex-col items-end gap-3 text-right shrink-0">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#D6A64A] font-semibold drop-shadow-sm">
                Faisalabad Favorites
              </p>
              <button
                type="button"
                onClick={() => navigate('deals', { category: 'Chicken Deals' })}
                className="px-5 py-3 rounded-xl bg-[#151515]/80 hover:bg-[#D7192D] backdrop-blur-md border border-white/25 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>View All 20 HFC Deals</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Subtle Scroll Indicator */}
          <div className="hidden lg:flex justify-center mt-10">
            <a
              href="#explore-categories"
              aria-label="Scroll to explore menu"
              className="inline-flex flex-col items-center gap-1 text-[11px] uppercase tracking-[0.2em] text-[#FFF8ED]/70 hover:text-[#D6A64A] transition-colors"
            >
              <span>Scroll</span>
              <ChevronDown className="w-4 h-4 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE CATEGORIES */}
      <section id="explore-categories" className="py-16 sm:py-20 bg-[#FFF8ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19] mb-2">
                Curated Menu
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#151515]">
                EXPLORE OUR <span className="text-[#D7192D]">MENU</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('menu', { category: 'All' })}
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#850F19] hover:text-[#D7192D] cursor-pointer"
            >
              <span>View Full Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories
              .filter((c) => c.isActive)
              .map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate('menu', { category: cat.slug })}
                  className="group relative h-64 rounded-2xl overflow-hidden bg-[#151515] text-left shadow-sm border border-black/10 cursor-pointer"
                >
                  <ResilientImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    fallbackTitle={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 transition-colors duration-300 group-hover:from-[#850F19]/90 group-hover:via-[#D7192D]/35" />
                  <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white transition-transform duration-300 group-hover:-translate-y-0.5">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[#FFF8ED]/80 mt-1 line-clamp-2 max-w-xs">
                        {cat.description}
                      </p>
                    </div>
                    <span className="w-10 h-10 rounded-full bg-white/15 group-hover:bg-[#D7192D] text-white flex items-center justify-center shrink-0 transition-all duration-300 group-hover:translate-x-1">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              ))}
          </div>
        </div>
      </section>

      {/* 3. BEST SELLERS / CUSTOMER FAVORITES */}
      <section className="py-16 sm:py-20 bg-white border-y border-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19] mb-2">
                Faisalabad Favorites
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#151515] text-balance">
                MADE TO CRAVE. <span className="text-[#D7192D]">IMPOSSIBLE TO RESIST.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('menu', { category: 'All' })}
              className="px-5 py-2.5 rounded-lg bg-[#151515] hover:bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
            >
              Browse All Items
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellers.map((item) => {
              const displayPrice =
                item.sizes && item.sizes.length > 0 ? item.sizes[0].price : item.basePrice;
              return (
                <article
                  key={item.id}
                  className="group bg-[#FFF8ED] rounded-2xl overflow-hidden border border-black/10 flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(item)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#151515] cursor-pointer"
                  >
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.name}
                      fallbackTitle={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#850F19] mb-1.5">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Bestseller</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(item)}
                      className="text-left font-display text-xl font-bold text-[#151515] hover:text-[#D7192D] transition-colors cursor-pointer"
                    >
                      {item.name}
                    </button>
                    <p className="text-xs text-neutral-600 mt-1.5 line-clamp-2 flex-1">
                      {item.description}
                    </p>

                    <div className="mt-4 pt-3.5 border-t border-black/10 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-display text-xl font-bold tabular-nums text-[#151515]">
                          {formatPKR(displayPrice)}
                        </span>
                        {item.sizes && item.sizes.length > 0 && (
                          <span className="block text-[10px] text-neutral-500 uppercase tracking-wider">
                            Small starting
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCardQuickAdd(item)}
                        className="px-4 py-2.5 rounded-lg bg-[#D7192D] hover:bg-[#850F19] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{item.sizes?.length ? 'Select' : 'Add'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SPECIAL 3D INTERACTIVE PIZZA SECTION */}
      <Suspense
        fallback={
          <section className="bg-[#151515] text-white py-24 text-center">
            <p className="text-sm text-[#D6A64A] uppercase tracking-widest">
              Loading 3D Pizza Experience...
            </p>
          </section>
        }
      >
        <PizzaExperience3D />
      </Suspense>

      {/* 5. PROMOTIONAL BANNER */}
      <section className="bg-gradient-to-r from-[#850F19] via-[#A01220] to-[#151515] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D6A64A]">
                HFC Family Combos
              </p>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase leading-[0.98] text-balance">
                {activePromo?.title || settings.promoBannerHeadline}
              </h2>
              <p className="text-sm sm:text-base text-[#FFF8ED]/85 leading-relaxed max-w-xl">
                {activePromo?.subtitle || settings.promoBannerSubtext}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('deals', { category: 'Chicken Deals' })}
                  className="px-7 py-4 rounded-xl bg-white text-[#850F19] hover:bg-[#FFF8ED] font-bold text-sm uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{activePromo?.ctaLabel || 'EXPLORE FAMILY DEALS'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('reserve')}
                  className="px-6 py-4 rounded-xl border border-white/30 hover:border-[#D6A64A] text-white font-bold text-sm uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Book Family Table
                </button>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/15 aspect-[16/10]">
                <ResilientImage
                  src={activePromo?.imageUrl || IMAGES.familyBucket}
                  alt="HFC Family Fried Chicken Bucket Feast"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ABOUT HFC & WHY CHOOSE HFC */}
      <section id="about-hfc" className="py-16 sm:py-24 bg-[#FFF8ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-16">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-black/10 shadow-lg aspect-[4/3]">
                <ResilientImage
                  src={IMAGES.diningPrep}
                  alt="Fresh halal food preparation showcase"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19]">
                About HFC Faisalabad
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#151515] text-balance">
                GOOD FOOD. GREAT MOMENTS. <span className="text-[#D7192D]">THAT&apos;S HFC.</span>
              </h2>
              <p className="text-base text-neutral-700 leading-relaxed">
                At Halal Fried Chicks, we believe great food brings people together. From crispy fried chicken to delicious burgers and freshly prepared pizzas, our goal is to serve satisfying halal favorites for every occasion.
              </p>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Located at 306-A Gulberg Thana Road, near National Hospital, Jinnah Colony, Faisalabad, HFC welcomes families, students, and friends for dine-in, takeaway pickup, and home delivery.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('menu', { category: 'All' })}
                  className="px-6 py-3 rounded-xl bg-[#151515] hover:bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Explore Menu
                </button>
                <button
                  type="button"
                  onClick={() => navigate('reserve')}
                  className="px-6 py-3 rounded-xl border border-black/20 hover:border-[#D7192D] text-[#151515] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Reserve a Table
                </button>
              </div>
            </div>
          </div>

          {/* 4 Why Choose HFC Feature Blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: '100% Halal Food',
                desc: 'Strictly halal-sourced chicken and ingredients prepared with complete care and integrity.',
              },
              {
                icon: Flame,
                title: 'Freshly Prepared',
                desc: 'Fried golden to order and baked piping hot so every crunch and cheese pull arrives fresh.',
              },
              {
                icon: UtensilsCrossed,
                title: 'Delicious Variety',
                desc: 'Crispy chicken, Zinger & Zest burgers, 10 signature pizzas, wings, nuggets, and 20 value deals.',
              },
              {
                icon: Users,
                title: 'Made for Sharing',
                desc: 'Generous family buckets, group combos, and welcoming family dining on Gulberg Thana Road.',
              },
            ].map((block) => {
              const Icon = block.icon;
              return (
                <div
                  key={block.title}
                  className="bg-white rounded-2xl p-6 border border-black/10 hover:border-[#D7192D]/50 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#850F19]/10 text-[#D7192D] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase text-[#151515] mb-2">
                    {block.title}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{block.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. GALLERY + LIGHTBOX */}
      <section id="gallery-hfc" className="py-16 sm:py-20 bg-white border-t border-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19] mb-2">
                Food Showcase
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#151515]">
                THE HFC <span className="text-[#D7192D]">GALLERY</span>
              </h2>
            </div>
            <p className="text-xs text-neutral-500 max-w-sm">
              Click any dish or menu showcase card to inspect in full screen.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {settings.galleryItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#151515] border border-black/10 text-left cursor-pointer"
              >
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-85 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 inset-x-0 p-5">
                  <span className="text-[11px] uppercase tracking-widest text-[#D6A64A] font-semibold">
                    {item.category}
                  </span>
                  <h3 className="font-display text-xl font-bold text-white uppercase mt-0.5">
                    {item.title}
                  </h3>
                  {item.isAuthenticPremisesNote && (
                    <span className="text-[11px] text-white/70 block mt-0.5">
                      {item.isAuthenticPremisesNote}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS (Admin-Managed, Transparent Placeholder Support) */}
      <section className="py-16 sm:py-20 bg-[#FFF8ED] border-t border-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19] mb-2">
                Verified Guest Feedback
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#151515]">
                WHAT OUR <span className="text-[#D7192D]">GUESTS SAY</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="text-xs font-semibold text-neutral-600 hover:text-[#D7192D] underline cursor-pointer"
            >
              Manage Verified Reviews in Admin
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleReviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-2xl p-6 border border-black/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1 text-[#D6A64A]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    {rev.isPlaceholder && (
                      <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                        Admin Placeholder
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed mb-5">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-black/10">
                  <p className="font-semibold text-sm text-[#151515]">{rev.authorName}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{rev.sourceLabel}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. LOCATION & CONTACT */}
      <section id="contact-hfc" className="py-16 sm:py-20 bg-white border-t border-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19] mb-2">
                  Visit HFC Faisalabad
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#151515]">
                  FIND US IN <span className="text-[#D7192D]">FAISALABAD</span>
                </h2>
              </div>

              <div className="bg-[#FFF8ED] rounded-2xl p-6 border border-black/10 space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#D7192D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sm text-[#151515]">
                      HFC — Halal Fried Chicks Faisalabad
                    </p>
                    <p className="text-sm text-neutral-700 mt-0.5">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#D7192D] shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-neutral-500">Order & Inquiries</p>
                    <a
                      href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                      className="font-bold text-base tabular-nums text-[#151515] hover:text-[#D7192D]"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#D7192D] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-neutral-500">Opening Hours</p>
                    {settings.openingHoursConfirmed ? (
                      <p className="text-sm font-semibold text-[#151515] mt-0.5">
                        {settings.openingHoursLabel}
                      </p>
                    ) : (
                      <p className="text-xs text-neutral-600 mt-0.5">
                        Opening hours are confirmed by restaurant administration via the Admin Portal before public display. Call {settings.phone} for today&apos;s hours.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                  className="px-5 py-3 rounded-xl bg-[#D7192D] hover:bg-[#850F19] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Now</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    'Assalam-o-Alaikum HFC Faisalabad! I would like to place an order.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-[#1F8A4C] hover:bg-[#176b3a] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Us</span>
                </a>
                <a
                  href={buildGoogleMapsDirectionsUrl(settings.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-[#151515] hover:bg-[#850F19] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get Directions</span>
                </a>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 rounded-xl border border-black/15 hover:border-[#D7192D] text-[#151515] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <Instagram className="w-4 h-4" />
                  <span>Instagram</span>
                </a>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 rounded-xl border border-black/15 hover:border-[#D7192D] text-[#151515] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <Facebook className="w-4 h-4" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>

            {/* Map Embed / Google Maps Link Card */}
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-black/10 bg-[#151515] min-h-[340px] flex flex-col justify-between relative">
              <iframe
                title="HFC Halal Fried Chicks Faisalabad Location Map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  `HFC Halal Fried Chicks, ${settings.address}`,
                )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full min-h-[320px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="bg-[#151515] text-white px-5 py-3.5 flex items-center justify-between gap-3 border-t border-white/10">
                <span className="text-xs text-[#FFF8ED]/80 truncate">
                  306-A, Gulberg Thana Road, Jinnah Colony, Faisalabad
                </span>
                <a
                  href={buildGoogleMapsSearchUrl(settings.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#D6A64A] hover:underline shrink-0"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Viewer */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-[#151515] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
          >
            <div className="relative max-h-[75vh] overflow-hidden bg-black flex items-center justify-center">
              <ResilientImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="max-h-[75vh] w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-[#D7192D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-white">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#D6A64A] font-semibold">
                  {lightboxItem.category}
                </p>
                <h3 className="font-display text-2xl font-bold uppercase">{lightboxItem.title}</h3>
                <p className="text-xs text-[#FFF8ED]/75 mt-1">{lightboxItem.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLightboxItem(null);
                  navigate('menu', { category: 'All' });
                }}
                className="px-5 py-2.5 rounded-lg bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider shrink-0 cursor-pointer"
              >
                Order Now
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </main>
  );
};
