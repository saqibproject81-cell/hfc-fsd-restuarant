import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, Plus, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { IMAGES } from '../data/seedMenu';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/formatters';
import type { MenuCategory, Product } from '../types/hfc';
import { ProductModal } from '../components/ProductModal';
import { ResilientImage } from '../components/ResilientImage';

const MENU_TABS: (MenuCategory | 'All')[] = [
  'All',
  'Chicken Deals',
  'Fried Chicken',
  'Burgers',
  'Pizza',
  'Wings',
  'Nuggets',
  'Sides',
  'Drinks',
];

export const MenuPage: React.FC = () => {
  const {
    products,
    menuFilterCategory,
    setMenuFilterCategory,
    menuSearchQuery,
    setMenuSearchQuery,
    cart,
    addToCart,
    setIsCartOpen,
  } = useStore();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showBoardModal, setShowBoardModal] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = menuSearchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.isAvailable) return false;
      if (menuFilterCategory !== 'All' && p.category !== menuFilterCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.dealNumber && `deal ${p.dealNumber}`.includes(q))
      );
    });
  }, [products, menuFilterCategory, menuSearchQuery]);

  const getCartQuantity = (productId: string) =>
    cart.filter((c) => c.productId === productId).reduce((acc, c) => acc + c.quantity, 0);

  const handleQuickAdd = (product: Product) => {
    if ((product.sizes && product.sizes.length > 0) || (product.extraToppings && product.extraToppings.length > 0)) {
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

  return (
    <main className="min-h-screen bg-[#FFF8ED] pb-24">
      {/* Header Banner */}
      <section className="bg-[#151515] text-white py-12 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A64A] mb-2">
              HFC — Halal Fried Chicks Faisalabad
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight">
              {menuFilterCategory === 'Chicken Deals' ? '20 SIGNATURE HFC DEALS' : 'COMPLETE DIGITAL MENU'}
            </h1>
            <p className="text-sm text-[#FFF8ED]/75 mt-2 max-w-2xl">
              Browse all 20 HFC deals, 10 pizza varieties with Small, Medium, and Large sizes, crispy fried chicken, Zinger & Zest burgers, hot wings, nuggets, and cold drinks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBoardModal(true)}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-semibold uppercase tracking-wider text-[#D6A64A] shrink-0 cursor-pointer"
          >
            View Classic Menu Board
          </button>
        </div>
      </section>

      {/* Sticky Filter & Search Toolbar */}
      <section className="sticky top-[96px] z-20 bg-[#FFF8ED]/95 border-b border-black/10 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={menuSearchQuery}
                onChange={(e) => setMenuSearchQuery(e.target.value)}
                placeholder="Search deals, pizza, zinger, wings, nuggets..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-black/15 text-sm text-[#151515] placeholder:text-neutral-400 focus:outline-none focus:border-[#D7192D]"
              />
              {menuSearchQuery && (
                <button
                  type="button"
                  onClick={() => setMenuSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#151515] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-neutral-600">
              <span className="tabular-nums font-medium">
                {filteredProducts.length} items shown
              </span>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="px-4 py-2 rounded-lg bg-[#151515] text-white font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#D6A64A]" />
                  <span>View Cart ({cart.reduce((s, c) => s + c.quantity, 0)})</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {MENU_TABS.map((tab) => {
              const active = menuFilterCategory === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMenuFilterCategory(tab)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D7192D] text-white'
                      : 'bg-white text-[#151515] border border-black/10 hover:border-[#D7192D]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Menu Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-black/10 p-12 text-center">
            <SlidersHorizontal className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <h2 className="font-display text-2xl font-bold uppercase text-[#151515]">
              No Menu Items Found
            </h2>
            <p className="text-sm text-neutral-600 mt-1 mb-5">
              Try clearing your search or selecting &ldquo;All&rdquo; categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setMenuFilterCategory('All');
                setMenuSearchQuery('');
              }}
              className="px-5 py-2.5 rounded-lg bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((item) => {
              const inCartQty = getCartQuantity(item.id);
              const hasSizes = Boolean(item.sizes && item.sizes.length > 0);
              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl overflow-hidden border border-black/10 flex flex-col hover:shadow-md transition-shadow"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(item)}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#151515] text-left cursor-pointer group"
                  >
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.name}
                      fallbackTitle={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {item.dealNumber && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#151515]/90 text-[#D6A64A] font-mono text-xs font-bold">
                        DEAL #{item.dealNumber}
                      </span>
                    )}
                  </button>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#850F19] mb-1">
                      <span>{item.category}</span>
                      {item.isBestseller && <span>Customer Favorite</span>}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProduct(item)}
                      className="text-left font-display text-xl font-bold text-[#151515] hover:text-[#D7192D] transition-colors cursor-pointer"
                    >
                      {item.name}
                    </button>

                    <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed flex-1">
                      {item.description}
                    </p>

                    {item.needsAdminVerification && (
                      <p className="mt-2.5 text-[11px] text-amber-800 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Details flagged for admin verification</span>
                      </p>
                    )}

                    {/* Size breakdown for Pizza */}
                    {hasSizes && item.sizes && (
                      <div className="mt-3 grid grid-cols-3 gap-1.5 text-center bg-[#FFF8ED] p-2 rounded-lg border border-black/5">
                        {item.sizes.map((s) => (
                          <div key={s.name}>
                            <span className="block text-[10px] uppercase text-neutral-500 font-semibold">
                              {s.name}
                            </span>
                            <span className="block text-xs font-bold tabular-nums text-[#151515]">
                              {formatPKR(s.price)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 pt-3.5 border-t border-black/10 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-display text-2xl font-bold tabular-nums text-[#151515]">
                          {hasSizes && item.sizes
                            ? formatPKR(item.sizes[0].price)
                            : formatPKR(item.basePrice)}
                        </span>
                        {hasSizes && (
                          <span className="text-[11px] text-neutral-500 ml-1">onward</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(item)}
                          className="px-3 py-2 rounded-lg border border-black/15 text-xs font-semibold text-[#151515] hover:border-[#151515] cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(item)}
                          className="px-4 py-2 rounded-lg bg-[#D7192D] hover:bg-[#850F19] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {inCartQty > 0 ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Add ({inCartQty})</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>{hasSizes ? 'Choose' : 'Add'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}

      {showBoardModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setShowBoardModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full bg-[#151515] rounded-2xl overflow-hidden border border-white/15"
          >
            <div className="px-5 py-3.5 flex items-center justify-between text-white border-b border-white/10">
              <span className="font-display text-lg font-bold uppercase tracking-wide">
                Original HFC Reference Menu Board
              </span>
              <button
                type="button"
                onClick={() => setShowBoardModal(false)}
                aria-label="Close menu board"
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-black flex justify-center max-h-[80vh] overflow-auto">
              <ResilientImage
                src={IMAGES.originalMenuBoard}
                alt="Original HFC Halal Fried Chicks Faisalabad menu board"
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
