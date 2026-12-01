import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MessageCircle, Users } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitReservation, subscribeSlotsForDate } from '../lib/firestoreService';
import {
  buildWhatsAppUrl,
  formatReadableDate,
  getNextAvailableDates,
} from '../lib/formatters';
import type { ReservationRecord, ReservationSlot } from '../types/hfc';

export const ReservePage: React.FC = () => {
  const { settings, navigate, setLastBookingRef } = useStore();

  const availableDates = useMemo(() => getNextAvailableDates(14), []);
  const [date, setDate] = useState<string>(availableDates[0]);
  const [timeSlot, setTimeSlot] = useState<string>(settings.bookingTimeSlots[0] || '19:30');
  const [guests, setGuests] = useState<number>(4);
  const [seatingPreference, setSeatingPreference] = useState<string>(
    settings.seatingOptions[0] || 'Family Dining Hall',
  );
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [slotsMap, setSlotsMap] = useState<Record<string, ReservationSlot>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<ReservationRecord | null>(null);

  useEffect(() => {
    const unsub = subscribeSlotsForDate(date, setSlotsMap);
    return () => unsub();
  }, [date]);

  const maxCap = settings.bookingCapacityPerSlot || 40;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (phone.trim().length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }

    const currentBooked = slotsMap[timeSlot]?.bookedGuests || 0;
    if (currentBooked + guests > maxCap) {
      setErrorMsg(
        `Not enough seats remaining for ${timeSlot} on ${formatReadableDate(date)}. Please choose another slot.`,
      );
      return;
    }

    setSubmitting(true);
    try {
      const booking = await submitReservation({
        customerName: customerName.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || phone.trim(),
        email: email.trim(),
        date,
        timeSlot,
        guests,
        seatingPreference,
        specialRequests: specialRequests.trim(),
      });
      setLastBookingRef(booking.bookingRef);
      setConfirmedBooking(booking);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to complete table reservation. Please try another time slot.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    const waText = `Assalam-o-Alaikum HFC Faisalabad! Table Reservation Request #${confirmedBooking.bookingRef}: ${confirmedBooking.guests} guests on ${confirmedBooking.date} at ${confirmedBooking.timeSlot} (${confirmedBooking.seatingPreference}). Name: ${confirmedBooking.customerName}, Phone: ${confirmedBooking.phone}.`;
    return (
      <main className="min-h-screen bg-[#FFF8ED] py-14 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-black/10 p-8 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19]">
            Reservation Saved · Status: Pending Confirmation
          </p>
          <h1 className="font-display text-4xl font-bold uppercase text-[#151515] mt-1">
            BOOKING REQUEST RECEIVED
          </h1>
          <p className="text-sm text-neutral-600 mt-2">
            Your table request has been saved to our reservation system and seats are held against slot capacity. An administrator will confirm your booking shortly.
          </p>

          <div className="mt-6 bg-[#FFF8ED] rounded-xl p-5 border border-black/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <span className="text-[11px] uppercase text-neutral-500 block">Reference</span>
              <span className="font-mono text-sm font-bold text-[#D7192D]">
                {confirmedBooking.bookingRef}
              </span>
            </div>
            <div>
              <span className="text-[11px] uppercase text-neutral-500 block">Date</span>
              <span className="font-bold text-sm">{formatReadableDate(confirmedBooking.date)}</span>
            </div>
            <div>
              <span className="text-[11px] uppercase text-neutral-500 block">Time Slot</span>
              <span className="font-bold text-sm tabular-nums">{confirmedBooking.timeSlot}</span>
            </div>
            <div>
              <span className="text-[11px] uppercase text-neutral-500 block">Guests</span>
              <span className="font-bold text-sm tabular-nums">{confirmedBooking.guests}</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-neutral-500">
            Note: Automated SMS/WhatsApp dispatch is not configured on this server. Use the WhatsApp confirmation link below if you wish to message our reception desk directly.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl(settings.whatsappNumber, waText)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-xl bg-[#1F8A4C] hover:bg-[#176b3a] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send WhatsApp Confirmation</span>
            </a>
            <button
              type="button"
              onClick={() => navigate('order-status')}
              className="px-6 py-3.5 rounded-xl bg-[#151515] hover:bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Check Booking Status
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF8ED] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19] mb-2">
            Dine-In · Gulberg Thana Road, Faisalabad
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-[#151515]">
            RESERVE A <span className="text-[#D7192D]">TABLE</span>
          </h1>
          <p className="text-sm text-neutral-600 mt-2 max-w-2xl">
            Live table availability synced directly with our reservation ledger. Select an available date and time slot to hold seats for your family or group.
          </p>
        </div>

        {!settings.bookingEnabled ? (
          <div className="bg-white rounded-2xl border border-black/10 p-8 text-center">
            <h2 className="font-display text-2xl font-bold uppercase text-[#151515]">
              Online Reservations Temporarily Paused
            </h2>
            <p className="text-sm text-neutral-600 mt-2 mb-5">
              Please call {settings.phone} or message us on WhatsApp to reserve your table directly.
            </p>
            <a
              href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
              className="px-6 py-3 rounded-xl bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider inline-block"
            >
              Call {settings.phone}
            </a>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-black/10 p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left: Date, Time Slot & Guest Capacity */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2.5">
                  <Calendar className="w-4 h-4 text-[#D7192D]" />
                  <span>1. Select Date</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {availableDates.slice(0, 9).map((d) => {
                    const active = d === date;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDate(d)}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#151515] text-white border-[#151515]'
                            : 'bg-[#FFF8ED]/60 text-[#151515] border-black/15 hover:border-[#D7192D]'
                        }`}
                      >
                        <span className="font-bold block">{formatReadableDate(d).split(',')[0]}</span>
                        <span className="opacity-75">{formatReadableDate(d).split(',')[1]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="res-guests" className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2">
                  <Users className="w-4 h-4 text-[#D7192D]" />
                  <span>2. Number of Guests</span>
                </label>
                <div className="flex items-center gap-2">
                  {[2, 4, 6, 8, 10, 12].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setGuests(count)}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${
                        guests === count
                          ? 'bg-[#D7192D] text-white border-[#D7192D]'
                          : 'bg-[#FFF8ED]/60 text-[#151515] border-black/15'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                  <input
                    id="res-guests"
                    type="number"
                    min={1}
                    max={20}
                    value={guests}
                    onChange={(e) => setGuests(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    className="w-16 px-2.5 py-2 rounded-lg border border-black/15 text-xs font-bold tabular-nums text-center"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2.5">
                  <Clock className="w-4 h-4 text-[#D7192D]" />
                  <span>3. Available Time Slots</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {settings.bookingTimeSlots.map((slot) => {
                    const booked = slotsMap[slot]?.bookedGuests || 0;
                    const remaining = Math.max(0, maxCap - booked);
                    const fits = remaining >= guests;
                    const active = timeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={!fits}
                        onClick={() => setTimeSlot(slot)}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          !fits
                            ? 'bg-neutral-100 text-neutral-400 border-black/5 cursor-not-allowed'
                            : active
                            ? 'bg-[#D7192D] text-white border-[#D7192D] cursor-pointer'
                            : 'bg-[#FFF8ED]/60 text-[#151515] border-black/15 hover:border-[#D7192D] cursor-pointer'
                        }`}
                      >
                        <span className="block font-bold text-sm tabular-nums">{slot}</span>
                        <span className="block text-[11px] opacity-80 tabular-nums">
                          {fits ? `${remaining} seats left` : 'Full'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Guest Details */}
            <div className="lg:col-span-6 space-y-4 lg:border-l lg:border-black/10 lg:pl-8">
              <div>
                <label htmlFor="res-name" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="res-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="res-phone" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                  />
                </div>
                <div>
                  <label htmlFor="res-wa" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    WhatsApp Number
                  </label>
                  <input
                    id="res-wa"
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Same as phone if blank"
                    className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="res-email" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                  />
                </div>
                <div>
                  <label htmlFor="res-seat" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Seating Preference
                  </label>
                  <select
                    id="res-seat"
                    value={seatingPreference}
                    onChange={(e) => setSeatingPreference(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                  >
                    {settings.seatingOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="res-req" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Special Requests (Optional)
                </label>
                <textarea
                  id="res-req"
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Family birthday setup, high chair, quiet corner..."
                  className="w-full px-4 py-3 rounded-xl border border-black/15 bg-[#FFF8ED]/50 text-sm focus:outline-none focus:border-[#D7192D]"
                />
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-6 rounded-xl bg-[#D7192D] hover:bg-[#850F19] disabled:opacity-60 text-white font-bold text-sm uppercase tracking-wider cursor-pointer transition-colors"
              >
                {submitting ? 'Confirming Availability...' : `Request Table for ${guests} Guests`}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
};
