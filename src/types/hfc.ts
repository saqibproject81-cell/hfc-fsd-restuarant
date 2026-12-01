export type MenuCategory =
  | 'Chicken Deals'
  | 'Fried Chicken'
  | 'Burgers'
  | 'Pizza'
  | 'Wings'
  | 'Nuggets'
  | 'Sides'
  | 'Drinks';

export interface ProductSizeOption {
  name: string;
  price: number;
}

export interface ProductAddonOption {
  name: string;
  price: number;
  priceBySize?: Record<string, number>;
}

export interface Product {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  basePrice: number;
  sizes?: ProductSizeOption[];
  crustOptions?: ProductAddonOption[];
  extraToppings?: ProductAddonOption[];
  imageUrl?: string;
  dealNumber?: number;
  isBestseller: boolean;
  isAvailable: boolean;
  needsAdminVerification?: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: MenuCategory;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  category: MenuCategory;
  imageUrl?: string;
  selectedSize?: string;
  selectedCrust?: string;
  selectedAddons: string[];
  unitPrice: number;
  quantity: number;
}

export type OrderStatus =
  | 'Order received'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for pickup'
  | 'Out for delivery'
  | 'Completed'
  | 'Cancelled';

export type OrderType = 'Pickup' | 'Delivery';

export interface OrderRecord {
  id?: string;
  orderNumber: string;
  userId?: string | null;
  customerName: string;
  phone: string;
  whatsapp: string;
  orderType: OrderType;
  deliveryAddress?: string;
  specialInstructions?: string;
  items: {
    productId: string;
    name: string;
    selectedSize?: string;
    selectedCrust?: string;
    selectedAddons?: string[];
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  totalPrice: number;
  paymentMethod: 'Cash on Delivery' | 'Cash at Pickup';
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderStatusPublic {
  orderNumber: string;
  status: OrderStatus;
  orderType: OrderType;
  itemCount: number;
  totalPrice: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ReservationStatus = 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled' | 'Completed';

export interface ReservationRecord {
  id?: string;
  bookingRef: string;
  slotKey: string;
  userId?: string | null;
  customerName: string;
  phone: string;
  whatsapp: string;
  email?: string;
  date: string;
  timeSlot: string;
  guests: number;
  seatingPreference?: string;
  specialRequests?: string;
  status: ReservationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReservationStatusPublic {
  bookingRef: string;
  date: string;
  timeSlot: string;
  guests: number;
  status: ReservationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReservationSlot {
  slotKey?: string;
  date: string;
  timeSlot: string;
  bookedGuests: number;
  reservationCount: number;
  updatedAt?: unknown;
}

export interface GalleryMediaItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
  isAuthenticPremisesNote?: string;
}

export interface RestaurantSettings {
  announcementText: string;
  promoAnnouncementText: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroDescription: string;
  promoBannerHeadline: string;
  promoBannerSubtext: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  instagramUrl: string;
  facebookUrl: string;
  openingHoursConfirmed: boolean;
  openingHoursLabel: string;
  deliveryFee: number;
  onlinePaymentEnabled: boolean;
  bookingEnabled: boolean;
  bookingCapacityPerSlot: number;
  bookingTimeSlots: string[];
  seatingOptions: string[];
  galleryItems: GalleryMediaItem[];
  updatedAt?: unknown;
}

export interface Promotion {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl?: string;
  isActive: boolean;
  updatedAt?: unknown;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  sourceLabel: string;
  rating: number;
  comment: string;
  isPlaceholder: boolean;
  isVisible: boolean;
  createdAt?: unknown;
}

export type AppRoute = 'home' | 'menu' | 'deals' | 'reserve' | 'checkout' | 'order-status' | 'admin';
