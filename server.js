/**
 * ============================================================
 * AURA & CO. — Secure Backend Server
 * Node.js / Express
 * ============================================================
 *
 * PURPOSE:
 *   This server is the ONLY process that holds the Shopify
 *   Admin API key. The frontend NEVER sees it.
 *
 * ENDPOINTS:
 *   POST /api/preorder   → creates Shopify Draft Order + sends email
 *
 * SETUP:
 *   1. npm install express cors dotenv @sendgrid/mail node-fetch
 *   2. Copy .env.example → .env and fill in your secrets
 *   3. node server.js
 * ============================================================
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

// ─── Lazy-loaded so the server starts without optional deps ──
let sgMail;
try { sgMail = require("@sendgrid/mail"); } catch (_) {}

const app = express();
app.use(express.json());

// CORS: only allow your frontend origin in production
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  methods: ["POST", "GET"],
}));

// ─────────────────────────────────────────────────────────────
// § CONFIG  (all values come from .env — never hard-code keys)
// ─────────────────────────────────────────────────────────────
const CONFIG = {
  shopifyStoreDomain: process.env.SHOPIFY_STORE_DOMAIN,   // e.g. auraandco.myshopify.com
  shopifyAdminToken:  process.env.SHOPIFY_ADMIN_API_TOKEN, // Admin API token (secret)
  sendgridApiKey:     process.env.SENDGRID_API_KEY,
  senderEmail:        process.env.SENDER_EMAIL || "orders@auraandco.co.za",
  ownerPhone:         process.env.OWNER_PHONE  || "+27 82 000 0000",
  port:               process.env.PORT          || 4000,
};

// ─────────────────────────────────────────────────────────────
// § UTILITY: Generate a unique Ticket Reference
//   Format: EDU-BIOMED-XXXXXX (uppercase alphanumeric, no O/0/I/1)
// ─────────────────────────────────────────────────────────────
function generateTicketRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const bytes = crypto.randomBytes(6);
  for (const b of bytes) suffix += chars[b % chars.length];
  return `EDU-BIOMED-${suffix}`;
}

// ─────────────────────────────────────────────────────────────
// § SHOPIFY: Create a Draft Order via Admin GraphQL API
//
//   GraphQL Mutation: draftOrderCreate
//   Docs: https://shopify.dev/api/admin-graphql/latest/mutations/draftOrderCreate
//
//   We attach the ticketRef as a customAttribute so the shop
//   owner can always trace back to a specific reservation.
// ─────────────────────────────────────────────────────────────
async function createShopifyDraftOrder({ product, customer, ticketRef }) {
  const endpoint = `https://${CONFIG.shopifyStoreDomain}/admin/api/2024-04/graphql.json`;

  // GraphQL mutation payload
  const mutation = `
    mutation draftOrderCreate($input: DraftOrderInput!) {
      draftOrderCreate(input: $input) {
        draftOrder {
          id
          invoiceUrl
          name
          createdAt
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const variables = {
    input: {
      // Line items — reference the Shopify Variant ID
      lineItems: [
        {
          variantId: product.shopifyVariantId,
          quantity: 1,
        },
      ],

      // Customer info (Shopify will match or create a customer record)
      shippingAddress: {
        firstName: customer.name.split(" ")[0] || customer.name,
        lastName:  customer.name.split(" ").slice(1).join(" ") || "",
        phone:     customer.phone,
      },
      email: customer.email,

      // Persistent metadata: ticket ref lives on the draft order forever
      customAttributes: [
        { key: "ticket_reference", value: ticketRef },
        { key: "order_source",     value: "Market Day Pre-Order" },
        { key: "eduvos_event",     value: "Eduvos Market Day 2025" },
      ],

      // Human-readable note for the shop owner's dashboard
      note: `Pre-Order via Market Day landing page.\nTicket Reference: ${ticketRef}\nCustomer Phone: ${customer.phone}`,

      // Tags help filter in Shopify admin
      tags: ["pre-order", "market-day", "eduvos"],
    },
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type":                  "application/json",
      "X-Shopify-Access-Token":        CONFIG.shopifyAdminToken,
    },
    body: JSON.stringify({ query: mutation, variables }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Shopify API HTTP error ${response.status}: ${text}`);
  }

  const json = await response.json();

  // Surface GraphQL-level user errors
  const userErrors = json?.data?.draftOrderCreate?.userErrors;
  if (userErrors && userErrors.length > 0) {
    throw new Error(`Shopify error: ${userErrors.map((e) => e.message).join(", ")}`);
  }

  const draftOrder = json?.data?.draftOrderCreate?.draftOrder;
  if (!draftOrder) throw new Error("No draft order returned by Shopify.");

  return draftOrder;
}

// ─────────────────────────────────────────────────────────────
// § EMAIL: Send confirmation to customer via SendGrid
//   Falls back to console.log in dev if SendGrid key is absent.
// ─────────────────────────────────────────────────────────────
async function sendConfirmationEmail({ customer, product, ticketRef, invoiceUrl }) {
  const emailBody = {
    to:   customer.email,
    from: CONFIG.senderEmail,
    subject: `Your Aura&Co Pre-Order is Confirmed — ${ticketRef}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Manrope', Arial, sans-serif; background: #fbf9f4; margin: 0; padding: 40px 20px; }
    .container { max-width: 520px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #1b3022, #061b0e); padding: 40px 36px; }
    .header h1 { font-family: Georgia, serif; font-size: 28px; color: #fbf9f4; font-weight: 400; margin: 8px 0 0; }
    .header .label { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #819986; }
    .body { padding: 36px; }
    .ticket-box { background: #1b3022; border-radius: 8px; padding: 20px 24px; margin: 24px 0; }
    .ticket-label { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: #819986; margin-bottom: 6px; }
    .ticket-ref { font-family: Georgia, serif; font-size: 24px; color: #fbf9f4; letter-spacing: 0.04em; }
    .product-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #eae8e3; font-size: 14px; }
    .cta-btn { display: block; background: #56642b; color: #fff; text-align: center; padding: 14px 24px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin: 28px 0 16px; }
    .footer { background: #f5f3ee; padding: 24px 36px; font-size: 11px; color: #737973; line-height: 1.6; }
  </style>
</head>
<body>
<div class="container">
  <div class="header">
    <div class="label">Eduvos Market Day Pre-Order</div>
    <h1>Aura&amp;Co.</h1>
  </div>
  <div class="body">
    <p style="font-size:16px;color:#1b1c19;margin-bottom:8px;">Hi <strong>${customer.name}</strong>,</p>
    <p style="font-size:14px;color:#434843;line-height:1.7;margin-bottom:24px;">
      Your pre-order reservation is confirmed. Here are your details:
    </p>

    <div class="ticket-box">
      <div class="ticket-label">Your Unique Ticket Reference</div>
      <div class="ticket-ref">${ticketRef}</div>
    </div>

    <div class="product-row">
      <span style="color:#434843;">Item Reserved</span>
      <strong style="color:#1b1c19;">${product.name}</strong>
    </div>
    <div class="product-row">
      <span style="color:#434843;">Price</span>
      <strong style="color:#1b3022;">R ${product.price}</strong>
    </div>

    <p style="font-size:13px;color:#737973;line-height:1.7;margin-top:20px;">
      To complete your order, click the button below. You'll be taken to Shopify's secure
      checkout — your card details are never seen or stored by us.
    </p>

    <a href="${invoiceUrl}" class="cta-btn">Complete Payment via Shopify →</a>

    <p style="font-size:12px;color:#c3c8c1;">
      Link not working? Copy and paste into your browser:<br>
      <span style="color:#56642b;word-break:break-all;">${invoiceUrl}</span>
    </p>
  </div>
  <div class="footer">
    Questions? Contact us at ${CONFIG.ownerPhone} or reply to this email.<br>
    &copy; 2025 Aura&amp;Co. Biomedical Wellness &mdash; Eduvos Market Day 2025
  </div>
</div>
</body>
</html>
    `,
  };

  if (sgMail && CONFIG.sendgridApiKey) {
    sgMail.setApiKey(CONFIG.sendgridApiKey);
    await sgMail.send(emailBody);
  } else {
    // Dev fallback — log to console
    console.log("\n📧 [DEV EMAIL PREVIEW]");
    console.log("  To:", emailBody.to);
    console.log("  Subject:", emailBody.subject);
    console.log("  Ticket Ref:", ticketRef);
    console.log("  Invoice URL:", invoiceUrl);
    console.log("  (Install & configure SendGrid to send real emails)\n");
  }
}

// ─────────────────────────────────────────────────────────────
// § ROUTE: POST /api/preorder
//
//   Request body:
//   {
//     productId, productName, productPrice, shopifyVariantId,
//     customer: { name, email, phone }
//   }
//
//   Response:
//   { ticketRef, invoiceUrl, draftOrderId }
// ─────────────────────────────────────────────────────────────
app.post("/api/preorder", async (req, res) => {
  try {
    const { productId, productName, productPrice, shopifyVariantId, customer } = req.body;

    // — Basic server-side validation —
    if (!customer?.name || !customer?.email || !customer?.phone) {
      return res.status(400).json({ message: "Customer name, email, and phone are required." });
    }
    if (!shopifyVariantId) {
      return res.status(400).json({ message: "Product variant ID is missing." });
    }

    // Step 1: Generate unique ticket reference
    const ticketRef = generateTicketRef();

    // Step 2: Create Shopify Draft Order (Admin API)
    const draftOrder = await createShopifyDraftOrder({
      product: { shopifyVariantId, name: productName, price: productPrice },
      customer,
      ticketRef,
    });

    const { id: draftOrderId, invoiceUrl } = draftOrder;

    // Step 3: Send confirmation email with ticket ref + invoice link
    await sendConfirmationEmail({
      customer,
      product: { name: productName, price: productPrice },
      ticketRef,
      invoiceUrl,
    });

    // Step 4: Return success payload to frontend
    return res.json({
      ticketRef,
      invoiceUrl,
      draftOrderId,
    });

  } catch (error) {
    console.error("[Pre-Order Error]", error);
    return res.status(500).json({ message: error.message || "Internal server error." });
  }
});

// ─── Health check ────────────────────────────────────────────
app.get("/api/health", (_, res) => res.json({ status: "ok", service: "Aura&Co. Backend" }));

// ─── Start server ─────────────────────────────────────────────
app.listen(CONFIG.port, () => {
  console.log(`\n🌿 Aura&Co. backend running on port ${CONFIG.port}`);
  console.log(`   Shopify store: ${CONFIG.shopifyStoreDomain || "(not set)"}`);
  console.log(`   SendGrid:      ${CONFIG.sendgridApiKey ? "configured" : "dev-mode (console only)"}\n`);
});
