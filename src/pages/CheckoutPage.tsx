import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitOrder } from '../lib/firestoreService';
import { buildWhatsAppUrl, formatPKR } from '../lib/formatters';
import type { OrderRecord, OrderType } from '../types/hfc';
import { ResilientImage } from '../components/ResilientImage';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    settings,
    navigate,
    setLastOrderNumber,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [orderType, setOrderType] = useState<OrderType>('Delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const deliveryFee = orderType === 'Delivery' ? settings.deliveryFee : 0;
  const totalPrice = cartSubtotal + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (cart.length === 0) {
      setErrorMsg('Your cart is empty. Please add items before checking out.');
      return;
    }
    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (orderType === 'Delivery' && deliveryAddress.trim().length < 5) {
      setErrorMsg('Please enter your complete delivery address in Faisalabad.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await submitOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        whatsapp: (whatsapp.trim() || phone.trim()),
        orderType,
        deliveryAddress: orderType === 'Delivery' ? deliveryAddress.trim() : undefined,
        specialInstructions: specialInstructions.trim(),
        items: cart.map((c) => ({
          productId: c.productId,
          name: c.name,
          selectedSize: c.selectedSize,
          selectedCrust: c.selectedCrust,
          selectedAddons: c.selectedAddons,
          unitPrice: c.unitPrice,
          quantity: c.quantity,
          lineTotal: c.unitPrice * c.quantity,
        })),
        subtotal: cartSubtotal,
        deliveryFee,
        totalPrice,
      });

      setLastOrderNumber(order.orderNumber);
      setConfirmedOrder(order);
      clearCart();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not place order right now. Please try again or order via WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waSummary = `Assalam-o-Alaikum HFC Faisalabad! I just placed Order #${confirmedOrder.orderNumber} (${confirmedOrder.orderType}) for ${formatPKR(confirmedOrder.totalPrice)}. Name: ${confirmedOrder.customerName}, Phone: ${confirmedOrder.phone}.`;
    return (
      <main className="min-h-screen bg-[#FFF8ED] py-14 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-black/10 p-8 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19]">
            Order Received · Saved to Database
          </p>
          <h1 className="font-display text-4xl font-bold uppercase text-[#151515] mt-1">
            THANK YOU, {confirmedOrder.customerName}!
          </h1>
          <p className="text-sm text-neutral-600 mt-2">
            Your order has been logged with HFC Faisalabad. Keep your order number handy to track preparation status.
          </p>

          <div className="mt-6 bg-[#FFF8ED] rounded-xl p-5 border border-black/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block">
                Order Number
              </span>
              <span className="font-mono text-base font-bold text-[#D7192D]">
                {confirmedOrder.orderNumber}
              </span>
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block">
                Order Type
              </span>
              <span className="font-bold text-sm text-[#151515]">{confirmedOrder.orderType}</span>
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block">
                Payment
              </span>
              <span className="font-bold text-sm text-[#151515]">{confirmedOrder.paymentMethod}</span>
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block">
                Total Payable
              </span>
              <span className="font-bold text-base tabular-nums text-[#151515]">
                {formatPKR(confirmedOrder.totalPrice)}
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t border-black/10 pt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Order Summary ({confirmedOrder.itemCount} items)
            </p>
            {confirmedOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-neutral-800">
                  {item.quantity}x {item.name}
                  {item.selectedSize ? ` (${item.selectedSize})` : ''}
                </span>
                <span className="font-semibold tabular-nums">{formatPKR(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('order-status')}
              className="px-6 py-3.5 rounded-xl bg-[#D7192D] hover:bg-[#850F19] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Track Live Order Status</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildWhatsAppUrl(settings.whatsappNumber, waSummary)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-xl bg-[#1F8A4C] hover:bg-[#176b3a] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Confirm via WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-5 py-3.5 rounded-xl border border-black/15 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF8ED] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19]">
            Online Ordering
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-[#151515]">
            CART &amp; <span className="text-[#D7192D]">CHECKOUT</span>
          </h1>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-2xl border border-black/10 p-12 text-center max-w-xl mx-auto">
            <ShoppingBag className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <h2 className="font-display text-3xl font-bold uppercase text-[#151515]">
              Your Cart Is Empty
            </h2>
            <p className="text-sm text-neutral-600 mt-2 mb-6">
              Add crispy fried chicken, burgers, stone-baked pizzas, or one of our 20 HFC deals to begin checkout.
            </p>
            <button
              type="button"
              onClick={() => navigate('menu', { category: 'All' })}
              className="px-6 py-3.5 rounded-xl bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Browse HFC Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Cart Items */}
            <section className="lg:col-span-5 bg-white rounded-2xl border border-black/10 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <h2 className="font-display text-2xl font-bold uppercase text-[#151515]">
                  Order Items ({cart.reduce((s, c) => s + c.quantity, 0)})
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('menu', { category: 'All' })}
                  className="text-xs font-bold text-[#D7192D] hover:underline cursor-pointer"
                >
                  + Add More
                </button>
              </div>

              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.cartKey}
                    className="flex items-start gap-3 p-3 rounded-xl bg-[#FFF8ED] border border-black/5"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.name}
                        fallbackTitle={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <h3 className="font-semibold text-sm text-[#151515]">{item.name}</h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label={`Remove ${item.name}`}
                          className="text-neutral-400 hover:text-[#D7192D] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {(item.selectedSize || item.selectedAddons.length > 0) && (
                        <p className="text-xs text-neutral-500 mt-0.5">
                          {[item.selectedSize, ...item.selectedAddons].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-black/15 rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, -1)}
                            className="w-7 h-7 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, 1)}
                            className="w-7 h-7 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-bold text-sm tabular-nums">
                          {formatPKR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-black/10 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-semibold">{formatPKR(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>{orderType === 'Delivery' ? 'Delivery Charge' : 'Pickup Fee'}</span>
                  <span className="tabular-nums font-semibold">
                    {deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[#151515] pt-2 border-t border-black/10">
                  <span>Final Total</span>
                  <span className="tabular-nums text-[#D7192D]">{formatPKR(totalPrice)}</span>
                </div>
              </div>
            </section>

            {/* Right: Customer & Delivery Form */}
            <section className="lg:col-span-7 bg-white rounded-2xl border border-black/10 p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold uppercase text-[#151515] mb-5">
                Customer &amp; Delivery Details
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Order Type Toggle */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-2">
                    Order Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setOrderType('Delivery')}
                      className={`p-3.5 rounded-xl border flex items-center gap-3 text-left transition-colors cursor-pointer ${
                        orderType === 'Delivery'
                          ? 'bg-[#151515] text-white border-[#151515]'
                          : 'bg-[#FFF8ED] text-[#151515] border-black/15'
                      }`}
                    >
                      <Truck className="w-5 h-5 text-[#D6A64A]" />
                      <div>
                        <span className="block text-sm font-bold">Delivery</span>
                        <span className="block text-[11px] opacity-75">
                          Cash on Delivery ({formatPKR(settings.deliveryFee)})
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderType('Pickup')}
                      className={`p-3.5 rounded-xl border flex items-center gap-3 text-left transition-colors cursor-pointer ${
                        orderType === 'Pickup'
                          ? 'bg-[#151515] text-white border-[#151515]'
                          : 'bg-[#FFF8ED] text-[#151515] border-black/15'
                      }`}
                    >
                      <Store className="w-5 h-5 text-[#D6A64A]" />
                      <div>
                        <span className="block text-sm font-bold">Self Pickup</span>
                        <span className="block text-[11px] opacity-75">
                          Cash at Pickup · Gulberg Thana Rd
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="chk-name" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="chk-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Bilal Ahmed"
                      className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-phone" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="03XX-XXXXXXX"
                      className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="chk-wa" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    WhatsApp Number (for order updates)
                  </label>
                  <input
                    id="chk-wa"
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Same as phone if blank"
                    className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                  />
                </div>

                {orderType === 'Delivery' ? (
                  <div>
                    <label htmlFor="chk-addr" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                      Delivery Address in Faisalabad *
                    </label>
                    <textarea
                      id="chk-addr"
                      required
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="House / Street / Colony / Landmark in Faisalabad"
                      className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                    />
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#FFF8ED] border border-black/10 flex items-start gap-3 text-xs text-neutral-700">
                    <MapPin className="w-4 h-4 text-[#D7192D] shrink-0 mt-0.5" />
                    <span>
                      Pickup Location: <strong>{settings.address}</strong>
                    </span>
                  </div>
                )}

                <div>
                  <label htmlFor="chk-notes" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    id="chk-notes"
                    rows={2}
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Spice preference, sauce on side, gate note..."
                    className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#FFF8ED] border border-black/10 text-xs text-neutral-700 space-y-1">
                  <p className="font-bold text-[#151515]">
                    Payment Method: {orderType === 'Delivery' ? 'Cash on Delivery' : 'Cash at Pickup'}
                  </p>
                  <p>
                    {settings.onlinePaymentEnabled
                      ? 'Online payment gateway enabled.'
                      : 'Online card payments are not currently active; pay in cash upon delivery or counter pickup.'}
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-4 px-6 rounded-xl bg-[#D7192D] hover:bg-[#850F19] disabled:opacity-60 text-white font-bold text-sm uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    {submitting ? 'Submitting Order...' : `Place Order · ${formatPKR(totalPrice)}`}
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      `Assalam-o-Alaikum HFC Faisalabad! Order (${orderType}): ${cart
                        .map((i) => `${i.quantity}x ${i.name}${i.selectedSize ? ` (${i.selectedSize})` : ''}`)
                        .join(', ')}. Total: ${formatPKR(totalPrice)}. Name: ${customerName || 'Guest'}`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-4 px-5 rounded-xl bg-[#1F8A4C] hover:bg-[#176b3a] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Fallback</span>
                  </a>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </main>
  );
};
