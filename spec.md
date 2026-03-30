# Mystoryova Invoice Manager

## Current State
- Invoice form with customer details, addresses (Bill To/Ship To), items (name, qty, rate), discount, shipping, and payment fields.
- Items stored as `{name, quantity, pricePerUnit}` in backend.
- Extra form data (billTo, shipTo, date, paymentId) encoded as JSON in the `paymentId` field.
- View/print page renders invoice with all fields.

## Requested Changes (Diff)

### Add
- **Order ID field**: Manual text input on invoice form (separate from Invoice No.). Displayed on view/PDF page alongside Invoice No.
- **Item Variant field**: Free-text field per line item (e.g. "Red XL"), shown below item name in PDF.
- **Item Edition field**: Free-text field per line item (e.g. "Limited Edition"), shown below item name in PDF.

### Modify
- `encodePaymentId` / `decodePaymentId`: Include `orderId` in the JSON blob.
- `LineItem` type: Add `variant` and `edition` string fields.
- Item save logic: Encode `variant` and `edition` into item `name` as JSON when non-empty.
- Item load logic: Decode JSON-encoded item name to extract `name`, `variant`, `edition`.
- Invoice Details section: Add Order ID input field.
- Items table: Add Variant and Edition input rows under each item.
- View page header: Show Order ID below Invoice No. if present.
- View page items table: Show variant/edition below item name if present.

### Remove
- Nothing removed.

## Implementation Plan
1. Update `InvoiceFormPage.tsx`: add `orderId` to FormData, LineItem, encode/decode functions, form UI.
2. Update `InvoiceViewPage.tsx`: add `orderId` decode, display in header; decode item name JSON; show variant/edition in table.
