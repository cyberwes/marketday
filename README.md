# Aura&Co. — Full-Stack Architecture Guide

> Eduvos Market Day · Biomedical Wellness · Pre-Order System

---

## Files Delivered

| File | Purpose |
|---|---|
| `AuraCoApp.jsx` | Complete React frontend (single-file, no build tool needed with Vite/CRA) |
| `server.js` | Secure Node/Express backend — holds all secret keys |
| `.env.example` | Environment variable template |

---

## Architecture Overview

```
Browser (React)
    │
    │  POST /api/preorder  (customer info only — no card data)
    ▼
Express Backend (server.js)
    │
    ├── generateTicketRef()          ← EDU-BIOMED-XXXXXX (crypto-random)
    │
    ├── Shopify Admin GraphQL API    ← shpat_ token (SECRET — backend only)
    │     draftOrderCreate mutation
    │     → attaches ticketRef as customAttribute
    │     → returns invoiceUrl
    │
    └── SendGrid Email API           ← SG. token (SECRET — backend only)
          → sends ticketRef + invoiceUrl to customer
    │
    ▼
Response to React: { ticketRef, invoiceUrl, draftOrderId }
    │
    ▼
SuccessScreen shows ticket + "Complete Payment via Shopify →" link
    │
    ▼
Customer clicks link → Shopify's own secure checkout
(card details NEVER touch your frontend or backend)
```

---

## Global Contact Number

Change **one place** → updates everywhere:

**Backend / Email templates:**
```
OWNER_PHONE=+27 82 000 0000   # in .env
```

**React frontend:**
```
REACT_APP_OWNER_PHONE=+27 82 000 0000   # in .env.local
```

In `AuraCoApp.jsx`, the single source of truth is:
```js
const SITE_CONFIG = {
  ownerPhone: process.env.REACT_APP_OWNER_PHONE || "+27 82 000 0000",
  ...
};
```
This renders in the **hero pill**, the **footer**, and any other component that reads `SITE_CONFIG.ownerPhone`.

---

## Shopify Setup (Step-by-Step)

1. Shopify Admin → **Settings → Apps → Develop Apps → Create an app**
2. Under **Configuration**, enable Admin API scopes:
   - `write_draft_orders`
   - `read_draft_orders`
3. Install the app → copy the **Admin API access token** → paste into `.env` as `SHOPIFY_ADMIN_API_TOKEN`
4. Your products need Variant IDs. Find them at:
   `Products → [Product] → Variants → copy the ID from the URL`
   Update `PRODUCTS` array in `AuraCoApp.jsx`.

---

## Pre-Order Ticket Flow (User Journey)

```
User clicks "Pre-Order"
    ↓
PreOrderModal opens (animated slide-up)
    ↓
User fills: Full Name, Email, Phone
    ↓ (client-side validation)
Click "Reserve My Pre-Order →"
    ↓ (loading spinner, button disabled)
POST /api/preorder  →  backend
    ↓
Backend: generateTicketRef() → "EDU-BIOMED-K7M3PX"
    ↓
Backend: Shopify draftOrderCreate mutation
         customAttributes: [{ key: "ticket_reference", value: "EDU-BIOMED-K7M3PX" }]
         → invoiceUrl returned
    ↓
Backend: SendGrid email to customer
         Subject: "Your Aura&Co Pre-Order is Confirmed — EDU-BIOMED-K7M3PX"
         Body: item name, price, ticket ref, Shopify invoiceUrl CTA
    ↓
Response: { ticketRef, invoiceUrl }
    ↓
SuccessScreen renders in modal:
  - Ticket card (dark green, serif font)
  - "Complete Payment via Shopify →" button
    ↓
Customer clicks → Shopify checkout
  Payment completes inside Shopify's PCI-compliant environment
```

---

## Local Development

```bash
# Backend
cd backend/
npm install
cp .env.example .env   # fill in your keys
node server.js         # starts on :4000

# Frontend (CRA or Vite)
cd frontend/
npm install
cp .env.example .env.local   # fill in REACT_APP_ vars
npm start              # starts on :3000
```

Without a real Shopify token, the server returns a mock response in dev mode.
Without a SendGrid key, the email is printed to the console instead.

---

## Production Deployment Checklist

- [ ] Backend deployed to Railway / Render / Fly.io (with env vars set)
- [ ] `FRONTEND_URL` set to actual domain for CORS
- [ ] React app built with `npm run build` and deployed to Vercel / Netlify
- [ ] `.env` files never committed to git (add to `.gitignore`)
- [ ] Shopify Draft Order webhook configured to notify you of completions
- [ ] Custom domain email sender verified in SendGrid

---

*© 2025 Aura&Co. Biomedical Wellness — Made for Eduvos Market Day*
