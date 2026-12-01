# Security Specification — HFC Halal Fried Chicks Faisalabad

## 1. Data Invariants

1. **Public Catalog Isolation**: `products`, `categories`, `restaurant_settings`, `promotions`, and `reviews` are publicly readable so visitors can browse the menu, but only verified admins (`isAdmin()`) may create, update, or delete them.
2. **PII Isolation (Split Collection)**: Customer orders (`orders`) and reservations (`reservations`) contain PII (`customerName`, `phone`, `whatsapp`, `deliveryAddress`, `email`). Public `get` and `list` access on `orders` and `reservations` is strictly forbidden; only `isAdmin()` or the verified owner (`resource.data.userId == request.auth.uid`) may read them.
3. **Zero-PII Status Lookups**: Public tracking uses `order_status_public/{orderNumber}` and `reservation_status_public/{bookingRef}` which exclude all customer contact fields, disallow `list` queries (`allow list: if false`), and require exact valid document IDs on `get`.
4. **Atomic Booking & Capacity Guard**: Creating a reservation requires atomically creating `reservation_status_public/{bookingRef}` and updating/creating `reservation_slots/{slotKey}` (`existsAfter`). `reservation_slots` strictly enforces `bookedGuests <= maxSlotCapacity` (`restaurant_settings/main.bookingCapacityPerSlot`, fallback 40) inside security rules so overbooking cannot occur even if client checks are bypassed.
5. **No Self-Assigned Admin Privilege**: Users creating `/users/{userId}` are restricted to `role == 'customer'`, and `/admins/{adminUid}` can only be written by an existing verified admin (`saqibproject81@gmail.com` with `email_verified == true` or existing `/admins/{uid}`).
6. **Immutable Audit Timestamps & Creator Ownership**: `createdAt` and `updatedAt` are validated against `request.time`, and `userId` / `createdAt` cannot be modified on updates.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unverified Admin Email Spoof**: Signed-in user with `email == 'saqibproject81@gmail.com'` and `email_verified: false` attempting `POST /products/p1` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin Role**: Authenticated customer creating `/users/{uid}` with `{ uid, email, role: 'admin', createdAt }` -> `PERMISSION_DENIED`.
3. **Ghost Field Shadow Update**: Admin updating `/products/p1` or guest creating `/orders/o1` with unexpected field `isPaidOverride: true` -> `PERMISSION_DENIED`.
4. **Cross-User PII Read on Orders**: Signed-in customer A attempting `get(/orders/orderOwnedByB)` or `list(/orders)` -> `PERMISSION_DENIED`.
5. **Guest Enumerating Reservations**: Unauthenticated visitor attempting `list(/reservations)` or `list(/order_status_public)` -> `PERMISSION_DENIED`.
6. **Order Status Shortcutting on Create**: Guest creating `/orders/o1` with `status: 'Completed'` instead of `'Order received'` -> `PERMISSION_DENIED`.
7. **Orphaned Order Without Public Tracker**: Guest creating `/orders/o1` without atomically creating `/order_status_public/{orderNumber}` -> `PERMISSION_DENIED`.
8. **Over-Capacity Table Booking**: Guest trying to increment `reservation_slots/{slotKey}` with `bookedGuests: 999` exceeding `bookingCapacityPerSlot` -> `PERMISSION_DENIED`.
9. **ID Poisoning / Resource Exhaustion**: Writing `/orders/<1500_char_invalid_id>` or injecting a 50KB `specialInstructions` string -> `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Creating `/orders/o1` with backdated `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
11. **Guest Mutating Reservation Status**: Unauthenticated or non-admin user attempting `update(/reservations/r1, { status: 'Confirmed' })` -> `PERMISSION_DENIED`.
12. **Unbounded Items Array**: Guest creating `/orders/o1` with 100 items exceeding `items.size() <= 50` or malformed first item -> `PERMISSION_DENIED`.
