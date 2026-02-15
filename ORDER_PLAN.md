# Plan: Complete Order Lifecycle Protocol (Flipkart/Amazon Style)

## Context
Build a production-grade order management system like Flipkart/Amazon with:
- Separate **payment status** and **order status**
- Auto-verify PhonePe payments in backend admin
- Admin-controlled order workflow
- Customer order cancellation
- **Admin-initiated** return/exchange (customer contacts support, admin opens window)
- Full return & exchange tracking visible to customer
- PhonePe auto-refund for online orders
- Bank account details collection for COD refunds

---

## Part A: New Database Models

### 1. Update Order model (backend schema — already in frontend)
```prisma
# Add to cactovea_backend/prisma/schema.prisma Order model:
paymentMethod String  @default("COD")  // COD, ONLINE
paymentId     String?                  // PhonePe merchantOrderId
```

### 2. New `ReturnRequest` model (add to BOTH schemas)
Covers both RETURN and EXCHANGE — `type` field distinguishes them.

```prisma
model ReturnRequest {
  id              String       @id @default(cuid())
  orderId         String
  order           Order        @relation(fields: [orderId], references: [id])
  customerId      String
  customer        Customer     @relation(fields: [customerId], references: [id])

  type            String       // "RETURN" or "EXCHANGE"
  status          String       @default("OPEN")
  // OPEN → PICKUP_SCHEDULED → PICKED_UP → RECEIVED → REFUNDED (for return)
  // OPEN → PICKUP_SCHEDULED → PICKED_UP → RECEIVED → NEW_SHIPPED → COMPLETED (for exchange)
  // At any point → CLOSED (admin closes/cancels)

  reason          String       // defective, damaged, wrong_item, not_as_described, size_issue, other
  description     String?      // Customer's complaint (admin fills from call)
  adminNote       String?      // Internal notes

  // Items being returned/exchanged
  items           ReturnItem[]

  // Exchange details (only for type = EXCHANGE)
  exchangeProductId   String?          // New product to send
  exchangeProduct     Product?         @relation(fields: [exchangeProductId], references: [id])
  exchangeVariantId   String?          // New variant (color/size)
  exchangeVariant     ProductVariant?  @relation(fields: [exchangeVariantId], references: [id])
  exchangeShipmentId  String?          // Tracking for new item shipped
  priceDifference     Decimal?         // +ve = customer pays, -ve = refund difference

  // Refund details (for RETURN, or partial refund on EXCHANGE)
  refundAmount    Decimal?     // Amount to refund
  refundMethod    String?      // "ORIGINAL" (PhonePe) or "BANK_TRANSFER" (for COD)
  refundId        String?      // PhonePe refund transaction ID
  refundStatus    String?      // PENDING, PROCESSING, COMPLETED, FAILED

  // Bank details (for COD refund — customer fills this)
  bankAccountName   String?
  bankAccountNumber String?
  bankIfscCode      String?
  bankName          String?

  // Pickup tracking
  pickupDate      DateTime?
  pickupAwb       String?      // Return shipment tracking number
  receivedDate    DateTime?

  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt
}

model ReturnItem {
  id              String        @id @default(cuid())
  returnRequestId String
  returnRequest   ReturnRequest @relation(fields: [returnRequestId], references: [id], onDelete: Cascade)
  orderItemId     String
  orderItem       OrderItem     @relation(fields: [orderItemId], references: [id])
  quantity        Int
  reason          String?       // Per-item reason (optional)
}
```

### 3. Add relations to existing models
- **Order**: add `returnRequests ReturnRequest[]`
- **Customer**: add `returnRequests ReturnRequest[]`
- **OrderItem**: add `returnItems ReturnItem[]`
- **Product**: add `exchangeRequests ReturnRequest[]` (for exchangeProductId relation)
- **ProductVariant**: add `exchangeRequests ReturnRequest[]` (for exchangeVariantId relation)

### 4. Run schema sync
```bash
# In cactovea_backend (schema owner)
npx prisma db push

# In cactovea_front (sync schema, generate client)
# Copy Return models to frontend schema.prisma
npx prisma generate
```

---

## Part B: Order Status Protocol

### Order Statuses (admin-managed)
```
PENDING → CONFIRMED → PROCESSING → READY_TO_SHIP → SHIPPED → DELIVERED
```
- From PENDING: → REJECTED (admin rejects order)
- Before SHIPPED: → CANCELLED (admin or customer cancels)
- After DELIVERED: admin can open return/exchange window

### Payment Status (derived — NO separate DB column)
| paymentMethod | paymentId exists? | Badge |
|---|---|---|
| ONLINE | Yes | "Paid" (green) |
| ONLINE | No | "Awaiting Payment" (orange) |
| COD | — | "Cash on Delivery" (amber) |

### Order Status Transition Rules

| Current Status | Admin Can Set | Customer Can Do |
|---|---|---|
| PENDING | CONFIRMED, REJECTED | Cancel order |
| CONFIRMED | PROCESSING, CANCELLED | Cancel order |
| PROCESSING | READY_TO_SHIP, CANCELLED | — |
| READY_TO_SHIP | SHIPPED | — |
| SHIPPED | DELIVERED | — |
| DELIVERED | (open return/exchange window) | Request return/exchange (if window open) |
| REJECTED | *(terminal)* | — |
| CANCELLED | *(terminal)* | — |

---

## Part C: Auto Payment Verification (Backend Admin)

### How it works
When admin opens order detail page, if `paymentMethod === "ONLINE"` and `paymentId` exists, the server component auto-calls PhonePe API to verify payment.

### Implementation
**New file: `cactovea_backend/src/lib/phonepe.ts`**
```
getAccessToken()       → OAuth token (cached 9 days)
checkPaymentStatus()   → GET /checkout/v2/order/{id}/status
initiateRefund()       → POST /payments/v2/refund
checkRefundStatus()    → GET /payments/v2/refund/{id}/status
```

**Backend .env** (add PhonePe credentials):
```
PHONEPE_CLIENT_ID=M23BVJRIMK3MF_2602132330
PHONEPE_CLIENT_SECRET=NTg0YzkzNDYtMGIxMS00Y2Q0LTg0MmEtODhjMjY2ZTU4Y2I4
PHONEPE_CLIENT_VERSION=1
PHONEPE_MERCHANT_ID=M23BVJRIMK3MF
PHONEPE_ENV=SANDBOX
```

### Display in admin order detail
```
+------------------------------------------+
| Payment Information                      |
|                                          |
| Method:      Online (PhonePe)            |
| Status:      [green] Payment Verified    |
| Txn ID:      ORDER_7ACSL9BB_17123456    |
| PhonePe ID:  OM240328202019864107        |
| Amount:      Rs.4,500                    |
| Paid at:     13 Feb 2026, 11:40 PM      |
| Mode:        UPI (user@paytm)           |
+------------------------------------------+
```
For COD:
```
+------------------------------------------+
| Payment Information                      |
|                                          |
| Method:      Cash on Delivery            |
| Status:      [amber] Collect on Delivery |
| Amount:      Rs.4,500                    |
+------------------------------------------+
```

---

## Part D: Return & Exchange Flow

### KEY PRINCIPLE: Customer does NOT self-initiate returns
Products are not auto-returnable. Customer contacts support → Admin opens return/exchange window on the order → Customer then sees the window and can proceed.

### Step-by-step Flow

#### Phase 1: Customer contacts support
- Customer has issue with delivered order
- Calls/emails customer support
- Support discusses issue and decides: RETURN or EXCHANGE

#### Phase 2: Admin opens window (Backend)
- Admin goes to order detail page
- Clicks "Open Return Window" or "Open Exchange Window"
- Fills:
  - Type: RETURN or EXCHANGE
  - Select items (checkboxes from order items)
  - Reason: defective / damaged / wrong_item / not_as_described / size_issue / other
  - Description (what customer reported)
  - Admin note (internal)
  - For EXCHANGE: select new product + variant to send
  - For RETURN: set refund amount
- Saves → Creates ReturnRequest with status OPEN
- Order now shows return/exchange badge

#### Phase 3: Customer sees window (Frontend)
- Customer opens order detail page
- Sees "Return/Exchange Request" card:
  - Type: Return or Exchange
  - Status: OPEN
  - Items being returned
  - Reason
  - For EXCHANGE: "You'll receive: [new product name + variant]"
  - For RETURN (COD order): Form to enter bank details (name, account number, IFSC, bank name)
  - For RETURN (online order): "Refund will be processed to original payment method"
- Customer fills bank details if COD → submits

#### Phase 4: Admin manages pickup (Backend)
- Admin schedules pickup (enters pickup date, AWB tracking number)
- Status: OPEN → PICKUP_SCHEDULED
- Customer sees: "Pickup scheduled for [date]"

#### Phase 5: Item picked up
- Admin marks picked up
- Status: PICKUP_SCHEDULED → PICKED_UP
- Customer sees: "Item picked up. Tracking: [AWB]"

#### Phase 6: Item received at warehouse
- Admin marks received
- Status: PICKED_UP → RECEIVED
- For RETURN:
  - If online payment: PhonePe refund auto-initiated
  - If COD + bank details: Admin initiates bank transfer manually, marks refund as PROCESSING
  - Status → REFUNDED when complete
- For EXCHANGE:
  - Admin ships new product, enters exchange shipment tracking
  - Status → NEW_SHIPPED → COMPLETED when customer receives

### Return Status Flow
```
RETURN:   OPEN → PICKUP_SCHEDULED → PICKED_UP → RECEIVED → REFUNDED
EXCHANGE: OPEN → PICKUP_SCHEDULED → PICKED_UP → RECEIVED → NEW_SHIPPED → COMPLETED
Either:   → CLOSED (admin cancels at any point)
```

### Refund Status Flow (separate from return status)
```
PENDING → PROCESSING → COMPLETED
                    → FAILED (retry possible)
```

---

## Part E: Customer View (Frontend Order Detail)

### Delivered Order — No return window open
```
+----------------------------------------------+
| Order #7ACSL9BB                              |
| Status: [green] Delivered                    |
| Payment: [green] Paid                        |
|                                              |
| [Timeline: Placed → Confirmed → Shipped → Delivered]
|                                              |
| Items: [product list]                        |
| Price Details: [breakdown]                   |
| Payment: Online (PhonePe) | Txn: xxx        |
| Delivery Address: [address]                  |
|                                              |
| Need help? Contact us: 1300 671 931          |
+----------------------------------------------+
```
No return button visible. Customer must contact support.

### Delivered Order — Return window opened by admin
```
+----------------------------------------------+
| Order #7ACSL9BB                              |
| Status: [green] Delivered                    |
| Payment: [green] Paid                        |
|                                              |
| +------------------------------------------+|
| | RETURN REQUEST                  [OPEN]    ||
| |                                           ||
| | Type: Return                              ||
| | Reason: Product defective                 ||
| | Items: Signature Tote (Black) x1          ||
| | Refund: Rs.4,500 → Original payment      ||
| |                                           ||
| | Status Timeline:                          ||
| | [*] Request Open                          ||
| | [ ] Pickup Scheduled                      ||
| | [ ] Picked Up                             ||
| | [ ] Received                              ||
| | [ ] Refunded                              ||
| +------------------------------------------+|
+----------------------------------------------+
```

### Delivered Order — Exchange window opened
```
+----------------------------------------------+
| +------------------------------------------+|
| | EXCHANGE REQUEST               [OPEN]     ||
| |                                           ||
| | Returning: Signature Tote (Black) x1      ||
| | Receiving: Signature Tote (Brown) x1      ||
| | Reason: Wrong color received              ||
| | Price difference: Rs.0 (same price)       ||
| |                                           ||
| | Status Timeline:                          ||
| | [*] Request Open                          ||
| | [ ] Pickup Scheduled                      ||
| | [ ] Picked Up (old item)                  ||
| | [ ] Received at Warehouse                 ||
| | [ ] New Item Shipped                      ||
| | [ ] Completed                             ||
| +------------------------------------------+|
+----------------------------------------------+
```

### COD Return — Bank Details Form
When return is opened for a COD order and refundMethod is BANK_TRANSFER, customer sees:
```
+----------------------------------------------+
| BANK DETAILS FOR REFUND                      |
| (Required so we can transfer your refund)    |
|                                              |
| Account Holder Name: [_______________]       |
| Account Number:      [_______________]       |
| Confirm Account No:  [_______________]       |
| IFSC Code:           [_______________]       |
| Bank Name:           [_______________]       |
|                                              |
| [Save Bank Details]                          |
+----------------------------------------------+
```

### Refund Status Display
```
+----------------------------------------------+
| REFUND STATUS                                |
|                                              |
| Amount: Rs.4,500                             |
| Method: PhonePe (original payment)           |
| Status: [green] Completed                    |
| Refund ID: REFUND_7ACSL9BB_17234            |
| Processed on: 20 Feb 2026                    |
+----------------------------------------------+
```
OR for COD:
```
+----------------------------------------------+
| REFUND STATUS                                |
|                                              |
| Amount: Rs.4,500                             |
| Method: Bank Transfer                        |
| Status: [orange] Processing                  |
| Bank: HDFC Bank (****1234)                   |
| Expected by: 5-7 business days               |
+----------------------------------------------+
```

---

## Part F: Admin View (Backend Order Detail)

### New sections on order detail page:

#### 1. Payment Info Card (auto-verify for online)
Shows payment method, PhonePe verification status, transaction details.

#### 2. Two Badges in Header
- Order Status badge (PENDING/CONFIRMED/PROCESSING/etc.)
- Payment badge (Paid/COD/Awaiting Payment)

#### 3. Smart Status Dropdown
Only shows valid next statuses based on current status + transition rules.

#### 4. Open Return/Exchange Button
Visible when order status = DELIVERED and no active return exists.
- "Open Return Window" button
- "Open Exchange Window" button
- Opens form to select items, reason, set refund amount, pick exchange product

#### 5. Return/Exchange Management Section
When return request exists, shows:
- Current status with all details
- Customer's bank details (for COD)
- Action buttons based on current return status:
  - OPEN → "Schedule Pickup" (enter date + AWB)
  - PICKUP_SCHEDULED → "Mark Picked Up"
  - PICKED_UP → "Mark Received"
  - RECEIVED (return) → "Process Refund" (auto for online, manual for COD)
  - RECEIVED (exchange) → "Ship New Item" (enter tracking)
  - NEW_SHIPPED → "Mark Completed"
  - Any → "Close Request" (cancel/close)
- Refund status and PhonePe refund details

---

## Part G: Changes by File

### Backend Files (cactovea_backend)

| File | Change |
|------|--------|
| `prisma/schema.prisma` | Add `paymentMethod`, `paymentId` to Order; add ReturnRequest + ReturnItem models + relations |
| `src/lib/phonepe.ts` | **NEW** — PhonePe utility: auth, payment check, refund, refund status |
| `src/app/dashboard/orders/[id]/page.tsx` | Payment card (auto-verify), two badges, smart status dropdown, open return/exchange button, return management section |
| `src/app/dashboard/orders/page.tsx` | Payment column badge, new order status colors/filters |
| `src/app/dashboard/orders/actions.ts` | New order statuses, transition validation, return/exchange actions (open, schedule pickup, mark stages, process refund, close) |
| `src/app/api/orders/[id]/route.ts` | New statuses, transition validation in PATCH |
| `.env` | Add PhonePe credentials |

### Frontend Files (cactovea_front)

| File | Change |
|------|--------|
| `prisma/schema.prisma` | Add ReturnRequest + ReturnItem models + relations |
| `app/api/checkout/route.ts` | Both COD & ONLINE orders start as status "PENDING" |
| `app/api/phonepe/callback/route.ts` | Success: only update paymentId (status stays PENDING). Failure: CANCELLED |
| `app/api/account/orders/[id]/route.ts` | Add PATCH: customer cancel (PENDING/CONFIRMED), submit bank details for return |
| `app/account/page.tsx` | New status colors, payment badge in order list, return/exchange badge |
| `app/account/orders/[id]/page.tsx` | New statuses + timeline, cancel button, return/exchange tracking card, bank details form, refund status display |

---

## Part H: Verification Checklist

### Order Flow
1. COD order placed → status PENDING, payment badge "Cash on Delivery"
2. Online order placed → status PENDING, PhonePe redirect → payment badge "Paid", status stays PENDING
3. Failed payment → order CANCELLED
4. Admin opens order → PhonePe payment auto-verified and shown
5. Admin: PENDING → CONFIRMED → PROCESSING → READY_TO_SHIP → SHIPPED → DELIVERED
6. Customer cancels PENDING order → CANCELLED
7. Admin rejects PENDING order → REJECTED

### Return Flow
8. Customer calls support about delivered order issue
9. Admin opens return window: selects items, reason, sets refund Rs.4,500
10. Customer sees return card on order detail page
11. COD customer enters bank details
12. Admin schedules pickup → customer sees "Pickup scheduled"
13. Admin marks picked up → received
14. Online order: PhonePe refund auto-initiated → customer sees "Refund Processing" → "Refund Completed"
15. COD order: Admin transfers manually → marks completed → customer sees "Refund Completed"

### Exchange Flow
16. Admin opens exchange window: old item (Black Tote), new item (Brown Tote)
17. Customer sees exchange card with both items
18. Pickup → Picked Up → Received → New Item Shipped → Completed
19. Customer tracks each stage on their order page

### Edge Cases
20. Admin closes return/exchange request → customer sees "Request Closed" with admin note
21. PhonePe refund fails → admin sees error, can retry
22. Customer tries cancel on PROCESSING order → button not shown
23. No return button visible unless admin opens window
