# Database Design

> **Status:** finalized in Stage 3. This document is the contract for the Prisma schema.

## Conventions

- Table names are singular models with plural mappings (e.g. `User` → `users`).
- Primary keys are CUID strings.
- Money is stored in **minor units** (`Int`) — INR paise.
- All timestamps are UTC (`DateTime`).
- Soft deletion is used for products (`deletedAt`) to preserve order history.
- Every foreign key is indexed; compound unique constraints protect business invariants.

## Core entities

| Entity | Purpose | Key relationships |
| --- | --- | --- |
| `User` | Customers, admins, sellers | addresses, orders, reviews, cart, wishlist |
| `Account` / `Session` | Auth.js persistence | user |
| `Address` | Saved shipping/billing addresses | user, orders |
| `Category` | Nested catalogue taxonomy | parent, children, products |
| `Brand` | Product brands | products |
| `Product` | Sellable item | category, brand, images, variants, reviews |
| `ProductImage` | Ordered gallery images | product |
| `ProductVariant` | Size/colour SKU with stock | product, cart items, order items |
| `InventoryLog` | Stock audit trail | variant, order |
| `Cart` / `CartItem` | Persistent server cart | user, variant |
| `WishlistItem` | Saved products with price alerts | user, product |
| `Order` / `OrderItem` | Purchases with price snapshots | user, address, payment, events |
| `OrderEvent` | Tracking timeline | order |
| `Payment` | Provider transaction records | order |
| `Coupon` / `CouponRedemption` | Discount rules and usage | orders, users |
| `Review` / `ReviewImage` | Verified-buyer reviews | product, user, order |
| `ReturnRequest` | Returns/refunds workflow | order, items |
| `Notification` | In-app notifications | user |
| `LoyaltyTransaction` | Points ledger | user, order |
| `RecentlyViewed` | Personalization signal | user, product |
| `FlashSale` | Time-boxed discounts | products |
| `ProductBundle` | Complementary product offers | products |

## Integrity rules

1. `OrderItem` stores immutable snapshots of name, variant label and unit price.
2. Stock deduction is conditional (`stock >= quantity`) inside a transaction.
3. `Payment.providerPaymentId` is unique to guarantee idempotency.
4. A coupon redemption is unique per `(couponId, userId, orderId)`.
5. Reviews require a delivered order item for the same product.
6. Deleting a user anonymizes personal data but retains financial records.
