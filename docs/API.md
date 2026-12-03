# API Reference

All routes validate input with Zod and enforce authorization server-side. Errors return
`{ "error": "Human readable message" }` with an appropriate HTTP status (401/403/404/409/422/429/500).

## Conventions

- Base URL: `/api`
- JSON request/response bodies unless noted.
- Authentication: Auth.js session cookie. Admin routes additionally require `role=ADMIN`.
- Money is stored and returned in paise (integer minor units).
- Rate limiting uses an in-memory sliding window keyed by client IP.

## Catalogue

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/products` | Public | Search/filter products (query, category, brand, price, sort) |
| GET | `/api/products/[slug]` | Public | Product detail payload |
| GET | `/api/search/suggestions` | Public | Typeahead suggestions |
| GET | `/api/compare` | Public | Products for the compare tray (`ids` query) |
| POST | `/api/products/[slug]/reviews` | Customer | Post a verified review after delivery |

## Cart, wishlist & account

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| GET/POST | `/api/wishlist` | Customer | Read/toggle wishlist |
| GET/POST | `/api/addresses` | Customer | List/create addresses |
| PATCH/DELETE | `/api/addresses/[id]` | Customer | Update/delete address, set default |
| PATCH | `/api/account/profile` | Customer | Update name and phone |
| PATCH | `/api/account/password` | Customer | Change password (current password required) |
| POST | `/api/notifications/read` | Customer | Mark all notifications read |

## Checkout & payments

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/checkout/preview` | Customer | Server-repriced totals, coupon validation, address summary |
| POST | `/api/checkout` | Customer | Create order + payment (transactional stock deduction) |
| POST | `/api/checkout/verify` | Customer | Verify Razorpay signature or mock payment; idempotent |
| PATCH | `/api/orders/[orderNumber]/cancel` | Customer | Cancel eligible order and restore stock |
| POST | `/api/orders/[orderNumber]/return` | Customer | Raise a return request |

## Assistant

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/assistant` | Public (rate-limited) | Aria concierge chat; rule-based when `AI_MODE=mock` |

Request: `{ "messages": [{ "role": "user" \| "assistant", "content": "..." }] }`  
Response: `{ "reply": string, "products": ProductCard[], "followUps": string[] }`

## Admin

All admin routes require an authenticated `ADMIN` session and return `403` otherwise.

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/admin/products` | Create product + images + variants |
| PATCH/DELETE | `/api/admin/products/[id]` | Update product; soft-archive (sets `ARCHIVED`) |
| PATCH | `/api/admin/orders/[orderNumber]/status` | Enforce status transitions; COD collection on delivery |
| PATCH | `/api/admin/returns/[id]` | Approve/reject/complete return; restock + refund on completion |
| POST | `/api/admin/coupons` | Create coupon |
| PATCH/DELETE | `/api/admin/coupons/[id]` | Toggle active / delete coupon |
| POST | `/api/admin/categories` | Create category |
| PATCH/DELETE | `/api/admin/categories/[id]` | Update/delete category (blocked while products assigned) |
| POST | `/api/admin/brands` | Create brand |
| PATCH/DELETE | `/api/admin/brands/[id]` | Update/delete brand (blocked while products assigned) |

## Order status transitions

`PENDING_PAYMENT → CONFIRMED | CANCELLED`  
`CONFIRMED → PROCESSING | SHIPPED | CANCELLED`  
`PROCESSING → SHIPPED | CANCELLED`  
`SHIPPED → OUT_FOR_DELIVERY | DELIVERED`  
`OUT_FOR_DELIVERY → DELIVERED`  
`DELIVERED → RETURNED`

Online orders cannot be confirmed until payment is `PAID`. Marking a COD order `DELIVERED`
records cash collection and flips the payment to `PAID`.
