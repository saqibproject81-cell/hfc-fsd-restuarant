import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  IMAGES,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_PROMOTIONS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
} from '../data/seedMenu';
import type {
  CategoryItem,
  OrderRecord,
  OrderStatus,
  OrderStatusPublic,
  Product,
  Promotion,
  ReservationRecord,
  ReservationSlot,
  ReservationStatus,
  ReservationStatusPublic,
  RestaurantSettings,
  ReviewItem,
} from '../types/hfc';
import { auth, db, handleFirestoreError, OperationType, storage } from './firebase';
import { generateBookingRef, generateOrderNumber, makeSlotKey } from './formatters';

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
}

const DEFAULT_PRODUCT_IMAGE_BY_ID = new Map(
  INITIAL_PRODUCTS.map((p) => [p.id, p.imageUrl]),
);

// --- PUBLIC READ LISTENERS ---
export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'products';
  const q = query(collection(db, path), where('isAvailable', 'in', [true, false]));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(INITIAL_PRODUCTS);
        return;
      }
      const items = snapshot.docs
        .map((d) => {
          const data = d.data() as Product;
          const mappedDefault = DEFAULT_PRODUCT_IMAGE_BY_ID.get(d.id);
          const resolvedImageUrl =
            mappedDefault && (!data.imageUrl || data.imageUrl === IMAGES.chickenPizza)
              ? mappedDefault
              : data.imageUrl || mappedDefault;
          return { ...data, id: d.id, imageUrl: resolvedImageUrl };
        })
        .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
      onData(items);
    },
    (error) => {
      console.warn('Products snapshot error, keeping authoritative catalog:', error);
      onData(INITIAL_PRODUCTS);
      if (onError) onError(error);
    },
  );
}

export function subscribeCategories(onData: (categories: CategoryItem[]) => void): Unsubscribe {
  const path = 'categories';
  const q = query(collection(db, path), where('isActive', 'in', [true, false]));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(INITIAL_CATEGORIES);
        return;
      }
      const items = snapshot.docs
        .map((d) => ({ ...(d.data() as CategoryItem), id: d.id }))
        .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
      onData(items);
    },
    () => {
      onData(INITIAL_CATEGORIES);
    },
  );
}

export function subscribeSettings(onData: (settings: RestaurantSettings) => void): Unsubscribe {
  const refDoc = doc(db, 'restaurant_settings', 'main');
  return onSnapshot(
    refDoc,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(INITIAL_SETTINGS);
        return;
      }
      onData({ ...INITIAL_SETTINGS, ...(snapshot.data() as RestaurantSettings) });
    },
    () => {
      onData(INITIAL_SETTINGS);
    },
  );
}

export function subscribePromotions(onData: (promos: Promotion[]) => void): Unsubscribe {
  const q = query(collection(db, 'promotions'), where('isActive', 'in', [true, false]));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(INITIAL_PROMOTIONS);
        return;
      }
      onData(snapshot.docs.map((d) => ({ ...(d.data() as Promotion), id: d.id })));
    },
    () => {
      onData(INITIAL_PROMOTIONS);
    },
  );
}

export function subscribeReviews(onData: (reviews: ReviewItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'reviews'), where('isVisible', 'in', [true, false]));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(INITIAL_REVIEWS);
        return;
      }
      onData(snapshot.docs.map((d) => ({ ...(d.data() as ReviewItem), id: d.id })));
    },
    () => {
      onData(INITIAL_REVIEWS);
    },
  );
}

export function subscribeSlotsForDate(
  date: string,
  onData: (slots: Record<string, ReservationSlot>) => void,
): Unsubscribe {
  const q = query(collection(db, 'reservation_slots'), where('date', '==', date));
  return onSnapshot(
    q,
    (snapshot) => {
      const map: Record<string, ReservationSlot> = {};
      snapshot.docs.forEach((d) => {
        const data = d.data() as ReservationSlot;
        map[data.timeSlot] = { ...data, slotKey: d.id };
      });
      onData(map);
    },
    () => {
      onData({});
    },
  );
}

// --- ONLINE ORDERING (ATOMIC BATCH) ---
export async function submitOrder(input: {
  customerName: string;
  phone: string;
  whatsapp: string;
  orderType: 'Pickup' | 'Delivery';
  deliveryAddress?: string;
  specialInstructions?: string;
  items: OrderRecord['items'];
  subtotal: number;
  deliveryFee: number;
  totalPrice: number;
}): Promise<OrderRecord> {
  const orderNumber = generateOrderNumber();
  const orderId = sanitizeId(`ord_${Date.now()}_${orderNumber}`);
  const itemCount = input.items.reduce((acc, item) => acc + item.quantity, 0);
  const nowTs = serverTimestamp();

  const payload: Record<string, unknown> = {
    orderNumber,
    userId: auth.currentUser?.emailVerified ? auth.currentUser.uid : null,
    customerName: input.customerName.trim().slice(0, 100),
    phone: input.phone.trim().slice(0, 25),
    whatsapp: input.whatsapp.trim().slice(0, 25),
    orderType: input.orderType,
    specialInstructions: (input.specialInstructions || '').trim().slice(0, 400),
    items: input.items.slice(0, 50),
    itemCount,
    subtotal: Number(input.subtotal),
    deliveryFee: Number(input.deliveryFee),
    totalPrice: Number(input.totalPrice),
    paymentMethod: input.orderType === 'Delivery' ? 'Cash on Delivery' : 'Cash at Pickup',
    status: 'Order received' as OrderStatus,
    createdAt: nowTs,
    updatedAt: nowTs,
  };

  if (input.orderType === 'Delivery') {
    payload.deliveryAddress = (input.deliveryAddress || '').trim().slice(0, 350);
  }

  const publicTrackerPayload = {
    orderNumber,
    status: 'Order received' as OrderStatus,
    orderType: input.orderType,
    itemCount,
    totalPrice: Number(input.totalPrice),
    createdAt: nowTs,
    updatedAt: nowTs,
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), payload);
    batch.set(doc(db, 'order_status_public', orderNumber), publicTrackerPayload);
    await batch.commit();
    return {
      ...(payload as unknown as OrderRecord),
      id: orderId,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function lookupPublicOrderStatus(orderNumber: string): Promise<OrderStatusPublic | null> {
  const cleanRef = sanitizeId(orderNumber.trim().toUpperCase());
  if (!cleanRef) return null;
  const path = `order_status_public/${cleanRef}`;
  try {
    const snap = await getDoc(doc(db, 'order_status_public', cleanRef));
    if (!snap.exists()) return null;
    return snap.data() as OrderStatusPublic;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// --- TABLE RESERVATIONS (CONCURRENCY-SAFE TRANSACTION) ---
export async function submitReservation(input: {
  customerName: string;
  phone: string;
  whatsapp: string;
  email?: string;
  date: string;
  timeSlot: string;
  guests: number;
  seatingPreference?: string;
  specialRequests?: string;
}): Promise<ReservationRecord> {
  const bookingRef = generateBookingRef();
  const reservationId = sanitizeId(`res_${Date.now()}_${bookingRef}`);
  const slotKey = makeSlotKey(input.date, input.timeSlot);
  const nowTs = serverTimestamp();

  try {
    await runTransaction(db, async (transaction) => {
      const settingsSnap = await transaction.get(doc(db, 'restaurant_settings', 'main'));
      const settingsData = settingsSnap.exists()
        ? (settingsSnap.data() as RestaurantSettings)
        : INITIAL_SETTINGS;

      if (!settingsData.bookingEnabled) {
        throw new Error('Table reservations are currently paused by the restaurant.');
      }

      const maxCapacity = settingsData.bookingCapacityPerSlot || 40;
      const slotDocRef = doc(db, 'reservation_slots', slotKey);
      const slotSnap = await transaction.get(slotDocRef);

      const currentBooked = slotSnap.exists() ? (slotSnap.data() as ReservationSlot).bookedGuests : 0;
      const currentCount = slotSnap.exists() ? (slotSnap.data() as ReservationSlot).reservationCount : 0;

      if (currentBooked + input.guests > maxCapacity) {
        const remaining = Math.max(0, maxCapacity - currentBooked);
        throw new Error(
          remaining === 0
            ? `The ${input.timeSlot} time slot on ${input.date} is fully booked. Please select another slot.`
            : `Only ${remaining} guest seat(s) remain for ${input.timeSlot} on ${input.date}.`,
        );
      }

      const reservationPayload: Record<string, unknown> = {
        bookingRef,
        slotKey,
        userId: auth.currentUser?.emailVerified ? auth.currentUser.uid : null,
        customerName: input.customerName.trim().slice(0, 100),
        phone: input.phone.trim().slice(0, 25),
        whatsapp: input.whatsapp.trim().slice(0, 25),
        email: (input.email || '').trim().slice(0, 160),
        date: input.date,
        timeSlot: input.timeSlot,
        guests: Number(input.guests),
        seatingPreference: (input.seatingPreference || 'No Preference').slice(0, 80),
        specialRequests: (input.specialRequests || '').trim().slice(0, 400),
        status: 'Pending' as ReservationStatus,
        createdAt: nowTs,
        updatedAt: nowTs,
      };

      const publicStatusPayload = {
        bookingRef,
        date: input.date,
        timeSlot: input.timeSlot,
        guests: Number(input.guests),
        status: 'Pending' as ReservationStatus,
        createdAt: nowTs,
        updatedAt: nowTs,
      };

      const slotPayload = {
        date: input.date,
        timeSlot: input.timeSlot,
        bookedGuests: currentBooked + Number(input.guests),
        reservationCount: currentCount + 1,
        updatedAt: nowTs,
      };

      transaction.set(doc(db, 'reservations', reservationId), reservationPayload);
      transaction.set(doc(db, 'reservation_status_public', bookingRef), publicStatusPayload);
      if (slotSnap.exists()) {
        transaction.update(slotDocRef, {
          bookedGuests: slotPayload.bookedGuests,
          reservationCount: slotPayload.reservationCount,
          updatedAt: nowTs,
        });
      } else {
        transaction.set(slotDocRef, slotPayload);
      }
    });

    return {
      id: reservationId,
      bookingRef,
      slotKey,
      customerName: input.customerName,
      phone: input.phone,
      whatsapp: input.whatsapp,
      email: input.email,
      date: input.date,
      timeSlot: input.timeSlot,
      guests: input.guests,
      seatingPreference: input.seatingPreference,
      specialRequests: input.specialRequests,
      status: 'Pending',
    };
  } catch (error) {
    if (error instanceof Error && (error.message.includes('fully booked') || error.message.includes('seat(s) remain') || error.message.includes('paused'))) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `reservations/${reservationId}`);
  }
}

export async function lookupPublicReservationStatus(
  bookingRef: string,
): Promise<ReservationStatusPublic | null> {
  const cleanRef = sanitizeId(bookingRef.trim().toUpperCase());
  if (!cleanRef) return null;
  const path = `reservation_status_public/${cleanRef}`;
  try {
    const snap = await getDoc(doc(db, 'reservation_status_public', cleanRef));
    if (!snap.exists()) return null;
    return snap.data() as ReservationStatusPublic;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// --- ADMIN DATA & MUTATIONS ---
export function subscribeAdminOrders(
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ ...(d.data() as OrderRecord), id: d.id })));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'orders');
    },
  );
}

export function subscribeAdminReservations(
  onData: (reservations: ReservationRecord[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, 'reservations'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ ...(d.data() as ReservationRecord), id: d.id })));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'reservations');
    },
  );
}

export async function adminUpdateOrderStatus(
  orderId: string,
  orderNumber: string,
  status: OrderStatus,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const ts = serverTimestamp();
    batch.update(doc(db, 'orders', orderId), { status, updatedAt: ts });
    batch.update(doc(db, 'order_status_public', orderNumber), { status, updatedAt: ts });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function adminUpdateReservation(
  reservation: ReservationRecord,
  updates: {
    status: ReservationStatus;
    date?: string;
    timeSlot?: string;
  },
): Promise<void> {
  if (!reservation.id) throw new Error('Missing reservation ID');
  const nextDate = updates.date || reservation.date;
  const nextTime = updates.timeSlot || reservation.timeSlot;
  const nextSlotKey = makeSlotKey(nextDate, nextTime);
  const ts = serverTimestamp();

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'reservations', reservation.id), {
      status: updates.status,
      date: nextDate,
      timeSlot: nextTime,
      slotKey: nextSlotKey,
      updatedAt: ts,
    });
    batch.update(doc(db, 'reservation_status_public', reservation.bookingRef), {
      status: updates.status,
      date: nextDate,
      timeSlot: nextTime,
      updatedAt: ts,
    });

    // Release capacity if cancelling/rejecting from an active state
    const wasActive = reservation.status === 'Pending' || reservation.status === 'Confirmed';
    const becomesInactive = updates.status === 'Cancelled' || updates.status === 'Rejected';
    if (wasActive && becomesInactive) {
      const slotRef = doc(db, 'reservation_slots', reservation.slotKey);
      const slotSnap = await getDoc(slotRef);
      if (slotSnap.exists()) {
        const slotData = slotSnap.data() as ReservationSlot;
        batch.update(slotRef, {
          bookedGuests: Math.max(0, slotData.bookedGuests - reservation.guests),
          reservationCount: Math.max(0, slotData.reservationCount - 1),
          updatedAt: ts,
        });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reservations/${reservation.id}`);
  }
}

export async function adminSaveProduct(product: Product): Promise<void> {
  const cleanId = sanitizeId(product.id || `prod_${Date.now()}`);
  const payload: Record<string, unknown> = {
    id: cleanId,
    name: product.name.trim().slice(0, 120),
    category: product.category,
    description: product.description.trim().slice(0, 500),
    basePrice: Number(product.basePrice),
    isBestseller: Boolean(product.isBestseller),
    isAvailable: Boolean(product.isAvailable),
    needsAdminVerification: Boolean(product.needsAdminVerification),
    sortOrder: Number(product.sortOrder || 100),
    updatedAt: serverTimestamp(),
  };

  if (product.imageUrl) payload.imageUrl = product.imageUrl.trim().slice(0, 500);
  if (product.dealNumber) payload.dealNumber = Number(product.dealNumber);
  if (product.sizes && product.sizes.length > 0) payload.sizes = product.sizes.slice(0, 6);
  if (product.crustOptions && product.crustOptions.length > 0) payload.crustOptions = product.crustOptions.slice(0, 6);
  if (product.extraToppings && product.extraToppings.length > 0) payload.extraToppings = product.extraToppings.slice(0, 6);

  try {
    await setDoc(doc(db, 'products', cleanId), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${cleanId}`);
  }
}

export async function adminDeleteProduct(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function adminSaveSettings(settings: RestaurantSettings): Promise<void> {
  const payload: Record<string, unknown> = {
    ...settings,
    announcementText: settings.announcementText.slice(0, 180),
    promoAnnouncementText: (settings.promoAnnouncementText || '').slice(0, 180),
    heroEyebrow: (settings.heroEyebrow || '').slice(0, 120),
    heroHeadline: settings.heroHeadline.slice(0, 160),
    heroDescription: (settings.heroDescription || '').slice(0, 400),
    promoBannerHeadline: (settings.promoBannerHeadline || '').slice(0, 160),
    promoBannerSubtext: (settings.promoBannerSubtext || '').slice(0, 300),
    phone: settings.phone.slice(0, 30),
    whatsappNumber: settings.whatsappNumber.slice(0, 30),
    address: settings.address.slice(0, 250),
    instagramUrl: (settings.instagramUrl || '').slice(0, 250),
    facebookUrl: (settings.facebookUrl || '').slice(0, 250),
    openingHoursLabel: (settings.openingHoursLabel || '').slice(0, 200),
    deliveryFee: Number(settings.deliveryFee),
    bookingCapacityPerSlot: Number(settings.bookingCapacityPerSlot),
    bookingTimeSlots: settings.bookingTimeSlots.slice(0, 24),
    seatingOptions: (settings.seatingOptions || []).slice(0, 10),
    galleryItems: (settings.galleryItems || []).slice(0, 24),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'restaurant_settings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'restaurant_settings/main');
  }
}

export async function adminSavePromotion(promo: Promotion): Promise<void> {
  const cleanId = sanitizeId(promo.id || `promo_${Date.now()}`);
  try {
    await setDoc(doc(db, 'promotions', cleanId), {
      id: cleanId,
      title: promo.title.slice(0, 120),
      subtitle: promo.subtitle.slice(0, 240),
      ctaLabel: promo.ctaLabel.slice(0, 60),
      imageUrl: (promo.imageUrl || '').slice(0, 500),
      isActive: Boolean(promo.isActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `promotions/${cleanId}`);
  }
}

export async function adminSaveReview(review: ReviewItem): Promise<void> {
  const cleanId = sanitizeId(review.id || `rev_${Date.now()}`);
  try {
    const existing = await getDoc(doc(db, 'reviews', cleanId));
    if (existing.exists()) {
      await updateDoc(doc(db, 'reviews', cleanId), {
        authorName: review.authorName.slice(0, 80),
        sourceLabel: review.sourceLabel.slice(0, 80),
        rating: Number(review.rating),
        comment: review.comment.slice(0, 500),
        isPlaceholder: Boolean(review.isPlaceholder),
        isVisible: Boolean(review.isVisible),
      });
    } else {
      await setDoc(doc(db, 'reviews', cleanId), {
        id: cleanId,
        authorName: review.authorName.slice(0, 80),
        sourceLabel: review.sourceLabel.slice(0, 80),
        rating: Number(review.rating),
        comment: review.comment.slice(0, 500),
        isPlaceholder: Boolean(review.isPlaceholder),
        isVisible: Boolean(review.isVisible),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reviews/${cleanId}`);
  }
}

export async function adminDeleteReview(reviewId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
}

export async function uploadProductImage(file: File, productId: string): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `products/${sanitizeId(productId)}_${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function adminSeedInitialDatabase(): Promise<{ productsCount: number }> {
  try {
    const batch = writeBatch(db);
    const ts = serverTimestamp();

    for (const cat of INITIAL_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), cat, { merge: true });
    }

    for (const prod of INITIAL_PRODUCTS) {
      const payload: Record<string, unknown> = {
        ...prod,
        updatedAt: ts,
      };
      batch.set(doc(db, 'products', prod.id), payload, { merge: true });
    }

    batch.set(
      doc(db, 'restaurant_settings', 'main'),
      {
        ...INITIAL_SETTINGS,
        updatedAt: ts,
      },
      { merge: true },
    );

    for (const promo of INITIAL_PROMOTIONS) {
      batch.set(doc(db, 'promotions', promo.id), { ...promo, updatedAt: ts }, { merge: true });
    }

    for (const rev of INITIAL_REVIEWS) {
      const existingSnap = await getDoc(doc(db, 'reviews', rev.id));
      if (!existingSnap.exists()) {
        batch.set(doc(db, 'reviews', rev.id), { ...rev, createdAt: ts });
      }
    }

    await batch.commit();
    return { productsCount: INITIAL_PRODUCTS.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_database');
  }
}

export async function ensureUserProfileOnSignIn(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'User',
        role: 'customer',
        createdAt: serverTimestamp(),
      });
    }
    const isBootstrappedEmail = user.email === 'saqibproject81@gmail.com';
    if (isBootstrappedEmail) return true;
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return user.email === 'saqibproject81@gmail.com';
  }
}

export async function checkFirestoreHasProducts(): Promise<boolean> {
  try {
    const snap = await getDocs(query(collection(db, 'products'), where('isAvailable', 'in', [true, false])));
    return !snap.empty;
  } catch {
    return false;
  }
}
