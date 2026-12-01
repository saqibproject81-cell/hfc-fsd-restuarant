import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Package, Search, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { lookupPublicOrderStatus, lookupPublicReservationStatus } from '../lib/firestoreService';
import { formatPKR, formatReadableDate, formatTimestamp } from '../lib/formatters';
import type { OrderStatus, OrderStatusPublic, ReservationStatusPublic } from '../types/hfc';

const ORDER_STEPS: OrderStatus[] = [
  'Order received',
  'Confirmed',
  'Preparing',
  'Ready for pickup',
  'Completed',
];

export const OrderStatusPage: React.FC = () => {
  const { lastOrderNumber, lastBookingRef } = useStore();

  const [mode, setMode] = useState<'order' | 'booking'>(lastBookingRef && !lastOrderNumber ? 'booking' : 'order');
  const [refInput, setRefInput] = useState(
    lastBookingRef && !lastOrderNumber ? lastBookingRef : lastOrderNumber || '',
  );
  const [loading, setLoading] = useState(false);
  const [orderResult, setOrderResult] = useState<OrderStatusPublic | null>(null);
  const [bookingResult, setBookingResult] = useState<ReservationStatusPublic | null>(null);
  const [notFound, setNotFound] = useState(false);

  const runLookup = async (targetMode: 'order' | 'booking', code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setNotFound(false);
    setOrderResult(null);
    setBookingResult(null);
    try {
      if (targetMode === 'order') {
        const res = await lookupPublicOrderStatus(clean);
        if (!res) setNotFound(true);
        else setOrderResult(res);
      } else {
        const res = await lookupPublicReservationStatus(clean);
        if (!res) setNotFound(true);
        else setBookingResult(res);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (lastOrderNumber && mode === 'order') {
      runLookup('order', lastOrderNumber);
    } else if (lastBookingRef && mode === 'booking') {
      runLookup('booking', lastBookingRef);
    }
  }, [lastOrderNumber, lastBookingRef, mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(mode, refInput);
  };

  const activeStepIndex = orderResult
    ? orderResult.status === 'Out for delivery'
      ? 3
      : ORDER_STEPS.indexOf(orderResult.status)
    : -1;

  return (
    <main className="min-h-screen bg-[#FFF8ED] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19] mb-2">
            Real-Time Tracking
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-[#151515]">
            TRACK ORDER &amp; <span className="text-[#D7192D]">RESERVATION</span>
          </h1>
          <p className="text-sm text-neutral-600 mt-2">
            Enter your unique HFC Order Number or Table Booking Reference to check live status.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-black/10 p-6 sm:p-8 shadow-sm">
          <div className="flex gap-2 p-1 bg-[#FFF8ED] rounded-xl mb-5 border border-black/5">
            <button
              type="button"
              onClick={() => {
                setMode('order');
                setNotFound(false);
              }}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === 'order' ? 'bg-[#151515] text-white' : 'text-neutral-600 hover:text-[#151515]'
              }`}
            >
              Order Status
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('booking');
                setNotFound(false);
              }}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === 'booking' ? 'bg-[#151515] text-white' : 'text-neutral-600 hover:text-[#151515]'
              }`}
            >
              Reservation Status
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                placeholder={mode === 'order' ? 'e.g. HFC-4821AB' : 'e.g. HFC-TBL-3190XY'}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 font-mono text-sm uppercase focus:outline-none focus:border-[#D7192D]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#D7192D] hover:bg-[#850F19] text-white text-xs font-bold uppercase tracking-wider cursor-pointer shrink-0"
            >
              {loading ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          {notFound && (
            <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 text-center">
              No record found for &ldquo;{refInput.toUpperCase()}&rdquo;. Please verify the reference code.
            </div>
          )}

          {orderResult && (
            <div className="mt-8 pt-6 border-t border-black/10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-neutral-500 block">
                    Order Number
                  </span>
                  <span className="font-mono text-2xl font-bold text-[#151515]">
                    {orderResult.orderNumber}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs uppercase tracking-wider text-neutral-500 block">
                    Current Status
                  </span>
                  <span
                    className={`font-display text-xl font-bold uppercase ${
                      orderResult.status === 'Cancelled' ? 'text-[#D7192D]' : 'text-emerald-700'
                    }`}
                  >
                    {orderResult.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 bg-[#FFF8ED] rounded-xl p-4 text-sm">
                <div>
                  <span className="text-[11px] uppercase text-neutral-500 block">Type</span>
                  <span className="font-bold">{orderResult.orderType}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase text-neutral-500 block">Items</span>
                  <span className="font-bold tabular-nums">{orderResult.itemCount}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase text-neutral-500 block">Total</span>
                  <span className="font-bold tabular-nums">{formatPKR(orderResult.totalPrice)}</span>
                </div>
              </div>

              {orderResult.status === 'Cancelled' ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-sm text-red-800">
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>This order has been cancelled. Contact 0311-1000551 for assistance.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {ORDER_STEPS.map((step, idx) => {
                    const label =
                      idx === 3 && orderResult.orderType === 'Delivery'
                        ? 'Out for delivery'
                        : step;
                    const done = activeStepIndex >= idx;
                    return (
                      <div
                        key={step}
                        className={`flex items-center gap-3 p-3 rounded-xl border ${
                          done
                            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                            : 'bg-neutral-50 border-black/5 text-neutral-400'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <Package className="w-5 h-5 shrink-0" />
                        )}
                        <span className="text-sm font-semibold">{label}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <p className="text-xs text-neutral-500">
                Last updated: {formatTimestamp(orderResult.updatedAt)}
              </p>
            </div>
          )}

          {bookingResult && (
            <div className="mt-8 pt-6 border-t border-black/10 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-neutral-500 block">
                    Booking Reference
                  </span>
                  <span className="font-mono text-2xl font-bold text-[#151515]">
                    {bookingResult.bookingRef}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs uppercase tracking-wider text-neutral-500 block">
                    Reservation Status
                  </span>
                  <span
                    className={`font-display text-xl font-bold uppercase ${
                      bookingResult.status === 'Confirmed' || bookingResult.status === 'Completed'
                        ? 'text-emerald-700'
                        : bookingResult.status === 'Rejected' || bookingResult.status === 'Cancelled'
                        ? 'text-[#D7192D]'
                        : 'text-amber-700'
                    }`}
                  >
                    {bookingResult.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FFF8ED] rounded-xl p-4 text-sm">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-[#D7192D]" />
                  <div>
                    <span className="text-[11px] uppercase text-neutral-500 block">Date</span>
                    <span className="font-bold">{formatReadableDate(bookingResult.date)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#D7192D]" />
                  <div>
                    <span className="text-[11px] uppercase text-neutral-500 block">Time Slot</span>
                    <span className="font-bold tabular-nums">{bookingResult.timeSlot}</span>
                  </div>
                </div>
                <div>
                  <span className="text-[11px] uppercase text-neutral-500 block">Party Size</span>
                  <span className="font-bold tabular-nums">{bookingResult.guests} Guests</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
