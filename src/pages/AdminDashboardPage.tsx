import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Database,
  Edit3,
  Image as ImageIcon,
  Lock,
  LogOut,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  adminDeleteProduct,
  adminDeleteReview,
  adminSaveProduct,
  adminSavePromotion,
  adminSaveReview,
  adminSaveSettings,
  adminSeedInitialDatabase,
  adminUpdateOrderStatus,
  adminUpdateReservation,
  subscribeAdminOrders,
  subscribeAdminReservations,
  uploadProductImage,
} from '../lib/firestoreService';
import { formatPKR, formatTimestamp, getTodayDateISO } from '../lib/formatters';
import type {
  MenuCategory,
  OrderRecord,
  OrderStatus,
  Product,
  ReservationRecord,
  ReservationStatus,
  RestaurantSettings,
  ReviewItem,
} from '../types/hfc';

type AdminTab = 'overview' | 'orders' | 'reservations' | 'products' | 'content';

const ORDER_STATUSES: OrderStatus[] = [
  'Order received',
  'Confirmed',
  'Preparing',
  'Ready for pickup',
  'Out for delivery',
  'Completed',
  'Cancelled',
];

const RESERVATION_STATUSES: ReservationStatus[] = [
  'Pending',
  'Confirmed',
  'Rejected',
  'Cancelled',
  'Completed',
];

const CATEGORIES: MenuCategory[] = [
  'Chicken Deals',
  'Fried Chicken',
  'Burgers',
  'Pizza',
  'Wings',
  'Nuggets',
  'Sides',
  'Drinks',
];

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    isAdmin,
    authLoading,
    signInWithGoogle,
    signOutUser,
    products,
    settings,
    promotions,
    reviews,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [seeding, setSeeding] = useState(false);

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderDateFilter, setOrderDateFilter] = useState('');
  const [resDateFilter, setResDateFilter] = useState('');

  // Product Editor Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Settings Draft State
  const [draftSettings, setDraftSettings] = useState<RestaurantSettings>(settings);
  const [slotsText, setSlotsText] = useState(settings.bookingTimeSlots.join(', '));
  const [savingSettings, setSavingSettings] = useState(false);

  // Review Draft State
  const [newReview, setNewReview] = useState<ReviewItem>({
    id: '',
    authorName: '',
    sourceLabel: 'Verified Google Review',
    rating: 5,
    comment: '',
    isPlaceholder: false,
    isVisible: true,
  });

  useEffect(() => {
    setDraftSettings(settings);
    setSlotsText(settings.bookingTimeSlots.join(', '));
  }, [settings]);

  useEffect(() => {
    if (!isAdmin) return;
    const unsubOrders = subscribeAdminOrders(setOrders);
    const unsubRes = subscribeAdminReservations(setReservations);
    return () => {
      unsubOrders();
      unsubRes();
    };
  }, [isAdmin]);

  const todayIso = getTodayDateISO();

  const kpis = useMemo(() => {
    const todaysOrders = orders.filter((o) => {
      const ts = o.createdAt as { toDate?: () => Date } | undefined;
      if (!ts?.toDate) return false;
      return ts.toDate().toISOString().slice(0, 10) === todayIso;
    });
    const pendingOrders = orders.filter(
      (o) => o.status !== 'Completed' && o.status !== 'Cancelled',
    );
    const todaysReservations = reservations.filter((r) => r.date === todayIso);
    return {
      totalOrders: orders.length,
      todaysOrders: todaysOrders.length,
      pendingOrders: pendingOrders.length,
      totalReservations: reservations.length,
      todaysReservations: todaysReservations.length,
    };
  }, [orders, reservations, todayIso]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderDateFilter) {
        const ts = o.createdAt as { toDate?: () => Date } | undefined;
        const iso = ts?.toDate ? ts.toDate().toISOString().slice(0, 10) : '';
        if (iso !== orderDateFilter) return false;
      }
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderDateFilter]);

  const filteredReservations = useMemo(() => {
    return reservations.filter((r) => (!resDateFilter ? true : r.date === resDateFilter));
  }, [reservations, resDateFilter]);

  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#FFF8ED] flex items-center justify-center p-6">
        <p className="text-sm font-semibold text-neutral-600">Checking administrator session...</p>
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="min-h-screen bg-[#FFF8ED] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-black/10 p-8 shadow-sm text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#850F19]/10 text-[#D7192D] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#850F19]">
            Protected Route
          </p>
          <h1 className="font-display text-3xl font-bold uppercase text-[#151515] mt-1">
            HFC ADMIN PORTAL
          </h1>
          <p className="text-sm text-neutral-600 mt-2 mb-6">
            {user
              ? `Signed in as ${user.email}, which does not currently hold administrator privileges.`
              : 'Sign in with your authorized HFC Google Administrator account to manage orders, reservations, menu prices, and site content.'}
          </p>

          {user ? (
            <button
              type="button"
              onClick={signOutUser}
              className="w-full py-3.5 px-5 rounded-xl bg-[#151515] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full py-3.5 px-5 rounded-xl bg-[#D7192D] hover:bg-[#850F19] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Sign In with Google
            </button>
          )}
        </div>
      </main>
    );
  }

  const handleSeedDatabase = async () => {
    setSeeding(true);
    try {
      const res = await adminSeedInitialDatabase();
      showToast(`Synced ${res.productsCount} menu items & HFC settings to Firestore`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to sync menu');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    await adminSaveProduct(editingProduct);
    showToast(`${editingProduct.name} saved`);
    setEditingProduct(null);
  };

  const handleImageUpload = async (file: File) => {
    if (!editingProduct) return;
    setUploadingImage(true);
    try {
      const url = await uploadProductImage(file, editingProduct.id || 'item');
      setEditingProduct({ ...editingProduct, imageUrl: url });
      showToast('Image uploaded to Firebase Storage');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const parsedSlots = slotsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await adminSaveSettings({
        ...draftSettings,
        bookingTimeSlots: parsedSlots.length > 0 ? parsedSlots : ['19:30'],
      });
      if (promotions[0]) {
        await adminSavePromotion({
          ...promotions[0],
          title: draftSettings.promoBannerHeadline,
          subtitle: draftSettings.promoBannerSubtext,
          isActive: true,
        });
      }
      showToast('Restaurant settings & content saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.authorName.trim() || !newReview.comment.trim()) return;
    await adminSaveReview({
      ...newReview,
      id: `rev_${Date.now()}`,
    });
    setNewReview({
      id: '',
      authorName: '',
      sourceLabel: 'Verified Google Review',
      rating: 5,
      comment: '',
      isPlaceholder: false,
      isVisible: true,
    });
    showToast('Review added');
  };

  return (
    <main className="min-h-screen bg-[#FFF8ED] pb-20">
      {/* Admin Top Header */}
      <section className="bg-[#151515] text-white py-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A64A]">
              Admin Dashboard · {user.email}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase mt-1">
              HFC FAISALABAD CONTROL CENTER
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSeedDatabase}
              disabled={seeding}
              className="px-4 py-2.5 rounded-xl bg-[#D6A64A] text-[#151515] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? 'Syncing...' : 'Sync Default HFC Menu'}</span>
            </button>
            <button
              type="button"
              onClick={signOutUser}
              className="px-4 py-2.5 rounded-xl border border-white/20 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-black/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 overflow-x-auto py-3">
          {[
            { id: 'overview', label: 'Overview', icon: Package },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
            { id: 'reservations', label: `Reservations (${reservations.length})`, icon: Calendar },
            { id: 'products', label: `Menu (${products.length})`, icon: Edit3 },
            { id: 'content', label: 'Content, Hours & Reviews', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D7192D] text-white'
                    : 'bg-[#FFF8ED] text-[#151515] hover:bg-black/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: 'Total Orders', value: kpis.totalOrders },
                { label: "Today's Orders", value: kpis.todaysOrders },
                { label: 'Active Pending Orders', value: kpis.pendingOrders },
                { label: 'Total Reservations', value: kpis.totalReservations },
                { label: "Today's Reservations", value: kpis.todaysReservations },
              ].map((stat) => (
                <div key={stat.label} className="bg-white rounded-2xl p-5 border border-black/10">
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 block">
                    {stat.label}
                  </span>
                  <span className="font-display text-4xl font-bold tabular-nums text-[#151515] mt-2 block">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-black/10">
                <h2 className="font-display text-2xl font-bold uppercase mb-4">Recent Orders</h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-neutral-500">No orders placed yet.</p>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 6).map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FFF8ED] text-sm"
                      >
                        <div>
                          <span className="font-mono font-bold text-[#D7192D]">{o.orderNumber}</span>
                          <span className="block text-xs text-neutral-600">
                            {o.customerName} · {o.orderType}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold tabular-nums block">{formatPKR(o.totalPrice)}</span>
                          <span className="text-xs text-neutral-500">{o.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-6 border border-black/10">
                <h2 className="font-display text-2xl font-bold uppercase mb-4">
                  Recent Reservations
                </h2>
                {reservations.length === 0 ? (
                  <p className="text-sm text-neutral-500">No table reservations yet.</p>
                ) : (
                  <div className="space-y-3">
                    {reservations.slice(0, 6).map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FFF8ED] text-sm"
                      >
                        <div>
                          <span className="font-mono font-bold text-[#151515]">{r.bookingRef}</span>
                          <span className="block text-xs text-neutral-600">
                            {r.customerName} · {r.guests} Guests · {r.date} {r.timeSlot}
                          </span>
                        </div>
                        <span className="text-xs font-bold uppercase text-[#850F19]">{r.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-black/10 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order #, name, phone..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-black/15 text-sm"
                />
              </div>
              <input
                type="date"
                value={orderDateFilter}
                onChange={(e) => setOrderDateFilter(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-black/15 text-sm"
              />
            </div>

            {filteredOrders.length === 0 ? (
              <p className="text-sm text-neutral-500 py-8 text-center">No matching orders found.</p>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((o) => (
                  <div key={o.id} className="p-4 rounded-xl bg-[#FFF8ED] border border-black/10 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="font-mono font-bold text-base text-[#D7192D]">
                          {o.orderNumber}
                        </span>
                        <span className="text-xs text-neutral-500 ml-3">
                          {formatTimestamp(o.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold tabular-nums text-base">
                          {formatPKR(o.totalPrice)}
                        </span>
                        <select
                          value={o.status}
                          onChange={async (e) => {
                            if (!o.id) return;
                            await adminUpdateOrderStatus(
                              o.id,
                              o.orderNumber,
                              e.target.value as OrderStatus,
                            );
                            showToast(`Order ${o.orderNumber} updated to ${e.target.value}`);
                          }}
                          className="px-3 py-2 rounded-lg bg-white border border-black/20 text-xs font-bold"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="text-xs text-neutral-700 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <strong>Customer:</strong> {o.customerName} ({o.phone})
                      </div>
                      <div>
                        <strong>WhatsApp:</strong> {o.whatsapp}
                      </div>
                      <div>
                        <strong>Type:</strong> {o.orderType} ({o.paymentMethod})
                      </div>
                      {o.deliveryAddress && (
                        <div className="sm:col-span-3">
                          <strong>Address:</strong> {o.deliveryAddress}
                        </div>
                      )}
                      {o.specialInstructions && (
                        <div className="sm:col-span-3">
                          <strong>Notes:</strong> {o.specialInstructions}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-black/10 pt-2 text-xs text-neutral-600 flex flex-wrap gap-3">
                      {o.items.map((item, idx) => (
                        <span key={idx} className="bg-white px-2.5 py-1 rounded border border-black/10">
                          {item.quantity}x {item.name}
                          {item.selectedSize ? ` (${item.selectedSize})` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: RESERVATIONS */}
        {activeTab === 'reservations' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-black/10 p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase">Table Reservations</h2>
                <p className="text-xs text-neutral-500">
                  Slot capacity: {settings.bookingCapacityPerSlot} guests per slot. Rejecting or cancelling automatically releases capacity.
                </p>
              </div>
              <input
                type="date"
                value={resDateFilter}
                onChange={(e) => setResDateFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-black/15 text-sm"
              />
            </div>

            {filteredReservations.length === 0 ? (
              <div className="bg-white rounded-2xl border border-black/10 p-8 text-center text-sm text-neutral-500">
                No reservations found.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReservations.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white rounded-2xl border border-black/10 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-[#D7192D]">{r.bookingRef}</span>
                        <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-[#FFF8ED] border border-black/10">
                          {r.status}
                        </span>
                      </div>
                      <p className="font-bold text-sm text-[#151515]">
                        {r.customerName} · {r.guests} Guests · {r.date} at {r.timeSlot}
                      </p>
                      <p className="text-xs text-neutral-600">
                        Phone: {r.phone} · WhatsApp: {r.whatsapp}
                        {r.email ? ` · ${r.email}` : ''} · Seating: {r.seatingPreference || 'Standard'}
                      </p>
                      {r.specialRequests && (
                        <p className="text-xs text-neutral-500">Request: {r.specialRequests}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {RESERVATION_STATUSES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={async () => {
                            await adminUpdateReservation(r, { status: st });
                            showToast(`Booking ${r.bookingRef} marked ${st}`);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                            r.status === st
                              ? 'bg-[#151515] text-white border-[#151515]'
                              : 'bg-[#FFF8ED] text-[#151515] border-black/10 hover:border-[#D7192D]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                      <select
                        value={r.timeSlot}
                        aria-label="Reschedule time slot"
                        onChange={async (e) => {
                          await adminUpdateReservation(r, {
                            status: r.status,
                            timeSlot: e.target.value,
                          });
                          showToast(`Rescheduled ${r.bookingRef} to ${e.target.value}`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-black/15 text-xs font-semibold"
                      >
                        {settings.bookingTimeSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold uppercase">Menu Management</h2>
              <button
                type="button"
                onClick={() =>
                  setEditingProduct({
                    id: `item_${Date.now()}`,
                    name: '',
                    category: 'Fried Chicken',
                    description: '',
                    basePrice: 500,
                    isBestseller: false,
                    isAvailable: true,
                    needsAdminVerification: false,
                    sortOrder: products.length + 1,
                  })
                }
                className="px-4 py-2.5 rounded-xl bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl border border-black/10 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-neutral-500 mb-1">
                      <span>{p.category}</span>
                      <span>{p.isAvailable ? 'Available' : 'Hidden'}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#151515]">{p.name}</h3>
                    <p className="text-xs text-neutral-600 mt-1 line-clamp-2">{p.description}</p>
                    {p.needsAdminVerification && (
                      <p className="text-[11px] text-amber-800 mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Needs verification</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-black/10 flex items-center justify-between">
                    <span className="font-bold tabular-nums">{formatPKR(p.basePrice)}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(p)}
                        className="px-3 py-1.5 rounded-lg border border-black/15 text-xs font-semibold hover:border-[#D7192D] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteProduct(p.id);
                          showToast(`${p.name} deleted`);
                        }}
                        aria-label={`Delete ${p.name}`}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-[#D7192D] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: CONTENT, SETTINGS, HOURS, GALLERY & REVIEWS */}
        {activeTab === 'content' && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveSettings}
              className="bg-white rounded-2xl border border-black/10 p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-black/10 pb-4">
                <h2 className="font-display text-2xl font-bold uppercase">
                  Website Content, Hours &amp; Booking Config
                </h2>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2.5 rounded-xl bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {savingSettings ? 'Saving...' : 'Save Settings'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Announcement Bar</label>
                  <input
                    type="text"
                    value={draftSettings.announcementText}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, announcementText: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Promo Bar Note</label>
                  <input
                    type="text"
                    value={draftSettings.promoAnnouncementText}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, promoAnnouncementText: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Hero Headline</label>
                  <textarea
                    rows={3}
                    value={draftSettings.heroHeadline}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, heroHeadline: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Hero Description</label>
                  <textarea
                    rows={3}
                    value={draftSettings.heroDescription}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, heroDescription: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Promo Banner Headline</label>
                  <input
                    type="text"
                    value={draftSettings.promoBannerHeadline}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, promoBannerHeadline: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Delivery Fee (PKR)</label>
                  <input
                    type="number"
                    value={draftSettings.deliveryFee}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, deliveryFee: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Phone</label>
                  <input
                    type="text"
                    value={draftSettings.phone}
                    onChange={(e) => setDraftSettings({ ...draftSettings, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">WhatsApp (+92...)</label>
                  <input
                    type="text"
                    value={draftSettings.whatsappNumber}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase mb-1">Address</label>
                  <input
                    type="text"
                    value={draftSettings.address}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, address: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Opening Hours Text</label>
                  <input
                    type="text"
                    value={draftSettings.openingHoursLabel}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, openingHoursLabel: e.target.value })
                    }
                    placeholder="e.g. Daily 12:00 PM – 1:00 AM"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>
                <div className="flex items-center gap-3 pt-5">
                  <input
                    id="hours-confirmed"
                    type="checkbox"
                    checked={draftSettings.openingHoursConfirmed}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        openingHoursConfirmed: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-[#D7192D]"
                  />
                  <label htmlFor="hours-confirmed" className="text-sm font-semibold">
                    Confirm &amp; Publish Opening Hours on Public Site
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Booking Capacity Per Slot
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={draftSettings.bookingCapacityPerSlot}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        bookingCapacityPerSlot: Number(e.target.value) || 40,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Booking Time Slots (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={slotsText}
                    onChange={(e) => setSlotsText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm font-mono"
                  />
                </div>
              </div>
            </form>

            {/* Admin-Managed Reviews */}
            <div className="bg-white rounded-2xl border border-black/10 p-6 sm:p-8 space-y-6">
              <h2 className="font-display text-2xl font-bold uppercase">
                Verified Customer Reviews Manager
              </h2>
              <form onSubmit={handleAddReview} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={newReview.authorName}
                  onChange={(e) => setNewReview({ ...newReview, authorName: e.target.value })}
                  placeholder="Customer Name"
                  className="px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                />
                <input
                  type="text"
                  value={newReview.sourceLabel}
                  onChange={(e) => setNewReview({ ...newReview, sourceLabel: e.target.value })}
                  placeholder="Source (e.g. Google Review)"
                  className="px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                />
                <select
                  value={newReview.rating}
                  onChange={(e) => setNewReview({ ...newReview, rating: Number(e.target.value) })}
                  className="px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#D7192D] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Add Verified Review
                </button>
                <textarea
                  rows={2}
                  required
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  placeholder="Exact verified review text..."
                  className="sm:col-span-4 px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                />
              </form>

              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-xl bg-[#FFF8ED] border border-black/10 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{rev.authorName}</span>
                        <span className="text-xs text-neutral-500">· {rev.sourceLabel}</span>
                        <span className="inline-flex items-center gap-0.5 text-[#D6A64A] text-xs font-bold">
                          <Star className="w-3.5 h-3.5 fill-current" /> {rev.rating}
                        </span>
                        {rev.isPlaceholder && (
                          <span className="text-[11px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                            Placeholder
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-700 mt-1">{rev.comment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => adminDeleteReview(rev.id)}
                      className="p-1.5 text-neutral-400 hover:text-[#D7192D] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Editor Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-lg bg-white rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display text-2xl font-bold uppercase">
              {editingProduct.name ? `Edit ${editingProduct.name}` : 'New Menu Item'}
            </h3>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={editingProduct.name}
                onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Category</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      category: e.target.value as MenuCategory,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Base Price (PKR)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.basePrice}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      basePrice: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">Description</label>
              <textarea
                rows={2}
                value={editingProduct.description}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, description: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Product Image URL or Upload
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingProduct.imageUrl || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                  }
                  placeholder="/src/assets/images/..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-black/15 text-xs"
                />
                <label className="px-3 py-2 rounded-xl bg-[#FFF8ED] border border-black/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f);
                    }}
                  />
                </label>
              </div>
              {editingProduct.imageUrl && (
                <div className="mt-2 flex items-center gap-2 text-xs text-neutral-500">
                  <ImageIcon className="w-4 h-4" />
                  <span className="truncate">{editingProduct.imageUrl}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.isAvailable}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, isAvailable: e.target.checked })
                  }
                />
                <span>Available</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.isBestseller}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, isBestseller: e.target.checked })
                  }
                />
                <span>Bestseller</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.needsAdminVerification)}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      needsAdminVerification: e.target.checked,
                    })
                  }
                />
                <span>Needs Verification</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-black/10">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2.5 rounded-xl border border-black/15 text-xs font-bold uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#D7192D] text-white text-xs font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Item</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};
