# Mystoryova Invoice Manager

## Current State
The backend `Invoice` type in `main.mo` is outdated — it only contains the original fields from the initial build and is missing every field added in phases 2-10. The frontend correctly builds invoice objects with all new fields (currency, shipping, billTo/shipTo addresses, orderId, variant, edition, gstEnabled, invoiceDate), but the backend rejects the call because Candid type checking is strict. This causes the "failed to save invoice" error on every create/update.

The frontend workaround encodes extra fields (billTo, shipTo, invoiceDate, orderId, currency, gstEnabled) into the `paymentId` string field as JSON. So the backend type itself doesn't need new fields for those — they're tunneled through `paymentId`.

The `Item` type is also missing `variant` and `edition`, but the frontend already encodes those into the item `name` field as JSON. So the backend Item type is fine as-is.

The real problem: the `Invoice` type is missing `shippingAmount` (currently hacked into `cgst`) and the backend Map is not `persistent var`, so data is lost on upgrade.

## Requested Changes (Diff)

### Add
- Nothing new — existing frontend already works; backend just needs to match what the frontend sends

### Modify
- `main.mo`: Fix the `Invoice` type to exactly match what the frontend sends:
  - Keep all existing fields: id, invoiceNumber, createdAt, customerName, customerEmail, customerPhone, items, discountType, discountValue, discountAmount, gstRate, isInterState, subtotal, taxableAmount, cgst, sgst, igst, grandTotal, paymentStatus, paymentMethod, paymentId
  - The frontend currently uses `cgst` to store `shippingAmount` (a float hack) — keep this as-is to avoid breaking changes
  - Make `invoices` a `stable var` so data survives upgrades
  - Ensure `Map.add()` is replaced with `Map.put()` if needed (verify correct API)

### Remove
- Nothing

## Implementation Plan
1. Regenerate backend with stable storage and correct Map API
2. Keep Invoice type identical to current backend.d.ts (no new fields needed — frontend uses encoding tricks)
3. Fix stable persistence: use `stable var` for `nextId` and make invoices survive upgrades
4. Ensure all Map operations use the correct API method
