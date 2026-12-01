import React, { useMemo, useState } from 'react';
import { AlertCircle, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/formatters';
import type { Product } from '../types/hfc';
import { ResilientImage } from './ResilientImage';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  const { addToCart } = useStore();
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes && product.sizes.length > 0 ? product.sizes[0].name : '',
  );
  const [selectedCrust, setSelectedCrust] = useState<string>(
    product.crustOptions && product.crustOptions.length > 0 ? product.crustOptions[0].name : '',
  );
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  const unitPrice = useMemo(() => {
    let price = product.basePrice;
    if (product.sizes && product.sizes.length > 0) {
      const sizeObj = product.sizes.find((s) => s.name === selectedSize) || product.sizes[0];
      price = sizeObj.price;
    }
    if (product.crustOptions && selectedCrust) {
      const crustObj = product.crustOptions.find((c) => c.name === selectedCrust);
      if (crustObj) price += crustObj.price;
    }
    if (product.extraToppings) {
      selectedAddons.forEach((addonName) => {
        const addon = product.extraToppings?.find((t) => t.name === addonName);
        if (addon) {
          if (addon.priceBySize && selectedSize && addon.priceBySize[selectedSize] !== undefined) {
            price += addon.priceBySize[selectedSize];
          } else {
            price += addon.price;
          }
        }
      });
    }
    return price;
  }, [product, selectedSize, selectedCrust, selectedAddons]);

  const toggleAddon = (name: string) => {
    setSelectedAddons((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name],
    );
  };

  const handleAdd = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      category: product.category,
      imageUrl: product.imageUrl,
      selectedSize: selectedSize || undefined,
      selectedCrust: selectedCrust || undefined,
      selectedAddons,
      unitPrice,
      quantity,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="w-full max-w-xl bg-[#FFF8ED] rounded-2xl overflow-hidden shadow-2xl border border-black/10 max-h-[90vh] flex flex-col"
      >
        <div className="relative h-56 sm:h-64 bg-[#151515] shrink-0">
          <ResilientImage
            src={product.imageUrl}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product modal"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-[#D7192D] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#850F19]">
              {product.category}
              {product.dealNumber ? ` · Deal #${product.dealNumber}` : ''}
            </p>
            <h3 id="product-modal-title" className="font-display text-3xl font-bold text-[#151515] mt-1">
              {product.name}
            </h3>
            <p className="text-sm text-neutral-600 mt-2">{product.description}</p>
            {product.needsAdminVerification && (
              <div className="mt-3 flex items-start gap-2 text-xs text-amber-900 bg-amber-100/80 border border-amber-300 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  Listed directly from the reference menu price. Exact combo sub-items are flagged for administrator confirmation.
                </span>
              </div>
            )}
          </div>

          {product.sizes && product.sizes.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2.5">
                Select Size
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {product.sizes.map((size) => {
                  const active = selectedSize === size.name;
                  return (
                    <button
                      key={size.name}
                      type="button"
                      onClick={() => setSelectedSize(size.name)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#151515] text-white border-[#151515]'
                          : 'bg-white text-[#151515] border-black/15 hover:border-[#D7192D]'
                      }`}
                    >
                      <span className="block text-xs font-medium opacity-80">{size.name}</span>
                      <span className="block text-sm font-bold tabular-nums mt-0.5">
                        {formatPKR(size.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.extraToppings && product.extraToppings.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2.5">
                Extra Toppings (Optional)
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {product.extraToppings.map((addon) => {
                  const checked = selectedAddons.includes(addon.name);
                  const addonPrice =
                    addon.priceBySize && selectedSize && addon.priceBySize[selectedSize] !== undefined
                      ? addon.priceBySize[selectedSize]
                      : addon.price;
                  return (
                    <button
                      key={addon.name}
                      type="button"
                      onClick={() => toggleAddon(addon.name)}
                      className={`p-3 rounded-xl border flex items-center justify-between text-sm transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#850F19]/10 border-[#D7192D] text-[#850F19] font-semibold'
                          : 'bg-white border-black/15 text-[#151515] hover:border-black/30'
                      }`}
                    >
                      <span>{addon.name}</span>
                      <span className="tabular-nums font-bold">+{formatPKR(addonPrice)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between gap-4 border-t border-black/10">
            <div className="inline-flex items-center border border-black/15 rounded-xl bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-11 flex items-center justify-center hover:bg-black/5 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-bold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-10 h-11 flex items-center justify-center hover:bg-black/5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 py-3.5 px-6 rounded-xl bg-[#D7192D] hover:bg-[#850F19] text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add · {formatPKR(unitPrice * quantity)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
