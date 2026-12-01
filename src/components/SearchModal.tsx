import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/formatters';
import type { Product } from '../types/hfc';
import { ProductModal } from './ProductModal';
import { ResilientImage } from './ResilientImage';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, products, addToCart, navigate } = useStore();
  const [queryText, setQueryText] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const matches = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const available = products.filter((p) => p.isAvailable);
    if (!q) return available.slice(0, 8);
    return available
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      )
      .slice(0, 12);
  }, [products, queryText]);

  const handleQuickAdd = (product: Product) => {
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

  return (
    <>
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSearchOpen(false)}
              className="fixed inset-0 bg-black/70"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              className="relative z-10 w-full max-w-2xl bg-[#FFF8ED] rounded-2xl shadow-2xl border border-black/10 overflow-hidden"
            >
              <div className="flex items-center gap-3 px-5 py-4 bg-white border-b border-black/10">
                <Search className="w-5 h-5 text-[#D7192D] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="Search zinger, chicken tikka pizza, deals, hot wings..."
                  className="w-full bg-transparent text-base text-[#151515] placeholder:text-neutral-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2.5">
                {matches.length === 0 ? (
                  <p className="text-center py-8 text-sm text-neutral-500">
                    No menu items matched "{queryText}". Try searching for Zinger, Pizza, Wings, or Deal.
                  </p>
                ) : (
                  matches.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3.5 bg-white p-3 rounded-xl border border-black/10 hover:border-[#D7192D]/40 transition-colors"
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0">
                        <ResilientImage
                          src={item.imageUrl}
                          alt={item.name}
                          fallbackTitle={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-neutral-500">{item.category}</p>
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(item)}
                          className="text-left font-semibold text-sm text-[#151515] hover:text-[#D7192D] truncate block w-full cursor-pointer"
                        >
                          {item.name}
                        </button>
                        <p className="text-xs text-neutral-500 truncate">{item.description}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-bold text-sm tabular-nums text-[#151515]">
                          {item.sizes?.length ? `From ${formatPKR(item.sizes[0].price)}` : formatPKR(item.basePrice)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(item)}
                          aria-label={`Add ${item.name} to cart`}
                          className="px-3 py-2 rounded-lg bg-[#D7192D] hover:bg-[#850F19] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="px-5 py-3 bg-white border-t border-black/10 flex justify-between items-center text-xs">
                <span className="text-neutral-500">Showing {matches.length} items</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    navigate('menu', { category: 'All', search: queryText });
                  }}
                  className="font-bold text-[#D7192D] hover:underline cursor-pointer"
                >
                  Open in Full Menu →
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
};
