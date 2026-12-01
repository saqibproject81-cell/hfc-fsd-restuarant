import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/formatters';
import { ResilientImage } from './ResilientImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    navigate,
    settings,
  } = useStore();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/60"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            aria-label="Shopping Cart"
            className="relative z-10 w-full max-w-md bg-[#FFF8ED] text-[#151515] h-full flex flex-col shadow-2xl border-l border-black/10"
          >
            <div className="px-6 py-5 bg-[#151515] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-[#D6A64A]" />
                <h2 className="font-display text-xl font-bold tracking-wide uppercase">
                  Your Order ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart"
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-neutral-300 mb-4" />
                  <p className="font-display text-2xl font-bold text-[#151515] mb-2">
                    Your Cart Is Empty
                  </p>
                  <p className="text-sm text-neutral-600 max-w-xs mb-6">
                    Explore our crispy fried chicken, zinger burgers, freshly baked pizzas, and 20 HFC deals.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('menu', { category: 'All' });
                    }}
                    className="px-6 py-3 rounded-lg bg-[#D7192D] text-white text-sm font-bold uppercase tracking-wider hover:bg-[#850F19] transition-colors cursor-pointer"
                  >
                    Browse Full Menu
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartKey}
                    className="bg-white rounded-xl p-4 border border-black/10 flex gap-3.5 items-start"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-neutral-100">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.name}
                        fallbackTitle={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-sm text-[#151515] leading-snug">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label={`Remove ${item.name}`}
                          className="text-neutral-400 hover:text-[#D7192D] transition-colors cursor-pointer p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {(item.selectedSize || item.selectedCrust || item.selectedAddons.length > 0) && (
                        <p className="text-xs text-neutral-500 mt-1">
                          {[item.selectedSize, item.selectedCrust, ...item.selectedAddons]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-black/15 rounded-lg bg-[#FFF8ED]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-bold text-sm tabular-nums text-[#151515]">
                          {formatPKR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 bg-white border-t border-black/10 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal</span>
                    <span className="font-semibold tabular-nums text-[#151515]">
                      {formatPKR(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-500 text-xs">
                    <span>Delivery Fee (if Delivery selected)</span>
                    <span className="tabular-nums">{formatPKR(settings.deliveryFee)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('checkout');
                    }}
                    className="w-full py-3.5 px-5 rounded-lg bg-[#D7192D] hover:bg-[#850F19] text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="w-full py-2 text-xs font-medium text-neutral-500 hover:text-[#D7192D] transition-colors cursor-pointer"
                  >
                    Clear Cart
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
