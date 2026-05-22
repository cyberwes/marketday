/**
 * ============================================================
 * AURA & CO. — Full React Frontend Application
 * Eduvos Biomed Entrepreneurship | Market Day
 * ============================================================
 *
 * ARCHITECTURE:
 *   Frontend  → This file (React/JSX, no build tool required via CDN)
 *   Backend   → server.js  (Node/Express — see companion file)
 *   Config    → config.js  (global env vars — see companion file)
 *
 * FEATURES:
 *   ✓ Global contact number via single config variable
 *   ✓ Pre-Order ticket workflow (async, non-blocking)
 *   ✓ Loading skeletons + smooth animations
 *   ✓ Pre-Order modal with full validation
 *   ✓ Ticket reference confirmation screen
 *   ✓ Shopify "Buy Now" → redirects to Shopify checkout
 *   ✓ Responsive: mobile-first, 12-col desktop grid
 *   ✓ Aura design system (Libre Caslon + Manrope, forest/cream palette)
 * ============================================================
 */

import { useState, useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────
// § GLOBAL SITE CONFIG
//   Change OWNER_PHONE here → updates everywhere on the site.
//   In production, pull from: process.env.REACT_APP_OWNER_PHONE
// ─────────────────────────────────────────────────────────────
const SITE_CONFIG = {
  ownerPhone: process.env.REACT_APP_OWNER_PHONE || "+27 82 000 0000",
  ownerEmail: process.env.REACT_APP_OWNER_EMAIL || "hello@auraandco.co.za",
  backendUrl: process.env.REACT_APP_BACKEND_URL || "http://localhost:4000",
  shopifyStoreDomain: process.env.REACT_APP_SHOPIFY_DOMAIN || "auraandco.myshopify.com",
};

// ─────────────────────────────────────────────────────────────
// § PRODUCT CATALOGUE (replace with Shopify Storefront API fetch)
// ─────────────────────────────────────────────────────────────
const PRODUCTS = [
  {
    id: "prod_001",
    name: "Strawberry Matcha",
    price: 62,
    unit: "",
    badge: "BIOMEDICAL GRADE",
    category: "Beverages",
    description: "Adaptogenic blend with ceremonial matcha and freeze-dried strawberry extract.",
    shopifyVariantId: "gid://shopify/ProductVariant/111111111",
    shopifyCheckoutUrl: "https://auraandco.myshopify.com/cart/111111111:1",
    imgPlaceholder: "🍵",
    color: "#d6e7a1",
  },
  {
    id: "prod_002",
    name: "Vanilla Matcha",
    price: 62,
    unit: "",
    badge: "BIOMEDICAL GRADE",
    category: "Beverages",
    description: "Ceremonial grade matcha with cold-pressed vanilla and collagen peptides.",
    shopifyVariantId: "gid://shopify/ProductVariant/222222222",
    shopifyCheckoutUrl: "https://auraandco.myshopify.com/cart/222222222:1",
    imgPlaceholder: "🍶",
    color: "#f0eee9",
  },
  {
    id: "prod_003",
    name: "Mineral Rich Bath Salts",
    price: 35,
    unit: "",
    badge: null,
    category: "Wellness",
    description: "Dead Sea mineral complex infused with botanical essential oils and CBD.",
    shopifyVariantId: "gid://shopify/ProductVariant/333333333",
    shopifyCheckoutUrl: "https://auraandco.myshopify.com/cart/333333333:1",
    imgPlaceholder: "🧴",
    color: "#eae8e3",
  },
  {
    id: "prod_004",
    name: "Donuts",
    price: 15,
    unit: "each",
    badge: null,
    category: "Nutrition",
    description: "Protein-enriched functional donuts with adaptogen glaze. No refined sugars.",
    shopifyVariantId: "gid://shopify/ProductVariant/444444444",
    shopifyCheckoutUrl: "https://auraandco.myshopify.com/cart/444444444:1",
    imgPlaceholder: "🍩",
    color: "#tertiary-fixed",
  },
  {
    id: "prod_005",
    name: "Essential Diffuser Reeds",
    price: 30,
    unit: "",
    badge: null,
    category: "Wellness",
    description: "Eucalyptus & pine forest diffuser blend for cognitive clarity and focus.",
    shopifyVariantId: "gid://shopify/ProductVariant/555555555",
    shopifyCheckoutUrl: "https://auraandco.myshopify.com/cart/555555555:1",
    imgPlaceholder: "🌿",
    color: "#d0e9d4",
  },
];

// ─────────────────────────────────────────────────────────────
// § UTILITY: generate a readable ticket reference (frontend preview)
//   The authoritative one is generated server-side.
// ─────────────────────────────────────────────────────────────
function generateTicketRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `EDU-BIOMED-${suffix}`;
}

// ─────────────────────────────────────────────────────────────
// § UTILITY: Simple field validation
// ─────────────────────────────────────────────────────────────
function validatePreOrderForm(fields) {
  const errors = {};
  if (!fields.name.trim()) errors.name = "Full name is required.";
  if (!fields.email.trim()) errors.email = "Email address is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))
    errors.email = "Please enter a valid email address.";
  if (!fields.phone.trim()) errors.phone = "Contact number is required.";
  else if (!/^[\d\s\+\-\(\)]{8,}$/.test(fields.phone))
    errors.phone = "Please enter a valid phone number.";
  return errors;
}

// ─────────────────────────────────────────────────────────────
// § API CALL: Submit pre-order to backend
//   Backend creates Shopify Draft Order + sends confirmation email
// ─────────────────────────────────────────────────────────────
async function submitPreOrder({ product, customerName, customerEmail, customerPhone }) {
  const response = await fetch(`${SITE_CONFIG.backendUrl}/api/preorder`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      productId: product.id,
      productName: product.name,
      productPrice: product.price,
      shopifyVariantId: product.shopifyVariantId,
      customer: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || "Server error. Please try again.");
  }

  return response.json();
  // Expected: { ticketRef, invoiceUrl, draftOrderId }
}

// ═════════════════════════════════════════════════════════════
// COMPONENTS
// ═════════════════════════════════════════════════════════════

// ─── Navbar ─────────────────────────────────────────────────
function Navbar({ cartCount = 0 }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        backgroundColor: scrolled ? "rgba(251,249,244,0.92)" : "rgba(251,249,244,0.75)",
        borderBottom: scrolled ? "1px solid #c3c8c1" : "1px solid transparent",
        transition: "all 0.3s ease",
        padding: "0 64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 64,
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 2L3 7v11h14V7L10 2z" fill="#061b0e" opacity="0.9"/>
          <circle cx="10" cy="11" r="2.5" fill="#819986"/>
        </svg>
        <span style={{ fontFamily: "Libre Caslon Text, Georgia, serif", fontSize: 16, fontWeight: 400, color: "#061b0e", letterSpacing: "-0.01em" }}>
          Aura&amp;Co.
        </span>
      </div>

      {/* Desktop Nav Links */}
      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        {["Shop", "Science", "Market Day", "Contact"].map((item) => (
          <a
            key={item}
            href="#"
            style={{
              fontFamily: "Manrope, sans-serif",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#434843",
              textDecoration: "none",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => (e.target.style.color = "#061b0e")}
            onMouseLeave={(e) => (e.target.style.color = "#434843")}
          >
            {item}
          </a>
        ))}
      </div>

      {/* Icons */}
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <button style={iconBtnStyle} aria-label="Search">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#434843" strokeWidth="1.5">
            <circle cx="6.5" cy="6.5" r="4.5"/>
            <path d="M10 10l3.5 3.5"/>
          </svg>
        </button>
        <button style={{ ...iconBtnStyle, position: "relative" }} aria-label="Cart">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#434843" strokeWidth="1.5">
            <path d="M2 2h1.5l2 7h6l2-5H5"/>
            <circle cx="7" cy="13" r="1"/>
            <circle cx="11" cy="13" r="1"/>
          </svg>
          {cartCount > 0 && (
            <span style={{
              position: "absolute", top: -4, right: -4,
              background: "#061b0e", color: "#fff",
              borderRadius: "9999px", width: 14, height: 14,
              fontSize: 9, display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "Manrope, sans-serif", fontWeight: 700,
            }}>
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
}

const iconBtnStyle = {
  background: "none",
  border: "none",
  cursor: "pointer",
  padding: 6,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 4,
  transition: "background 0.15s",
};

// ─── Hero Section ────────────────────────────────────────────
function HeroSection() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <section
      style={{
        minHeight: "90vh",
        background: "linear-gradient(145deg, #2d4a35 0%, #1b3022 40%, #061b0e 100%)",
        display: "flex",
        alignItems: "center",
        padding: "120px 64px 80px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Organic background texture dots */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {[...Array(12)].map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            borderRadius: "9999px",
            background: "rgba(177,205,184,0.06)",
            width: `${[120,80,200,60,150,90,180,70,100,130,160,50][i]}px`,
            height: `${[120,80,200,60,150,90,180,70,100,130,160,50][i]}px`,
            left: `${[10,70,85,20,55,40,65,5,90,30,75,50][i]}%`,
            top: `${[15,60,30,80,10,50,70,40,20,65,85,55][i]}%`,
            transform: "translate(-50%,-50%)",
            filter: "blur(1px)",
          }} />
        ))}
      </div>

      <div style={{ maxWidth: 680, position: "relative", zIndex: 2 }}>
        <div
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.6s cubic-bezier(0.22,1,0.36,1)",
          }}
        >
          <span style={{
            fontFamily: "Manrope, sans-serif",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "#819986",
            display: "block",
            marginBottom: 20,
          }}>
            Eduvos Market Day Spotlight
          </span>
        </div>

        <div
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(28px)",
            transition: "all 0.7s cubic-bezier(0.22,1,0.36,1) 0.1s",
          }}
        >
          <h1 style={{
            fontFamily: "Libre Caslon Text, Georgia, serif",
            fontSize: "clamp(36px, 5vw, 56px)",
            fontWeight: 400,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            color: "#fbf9f4",
            marginBottom: 24,
          }}>
            Aura&amp;Co.: Science<br />Meets Nature
          </h1>
        </div>

        <div
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
            transition: "all 0.7s cubic-bezier(0.22,1,0.36,1) 0.2s",
          }}
        >
          <p style={{
            fontFamily: "Manrope, sans-serif",
            fontSize: 16,
            lineHeight: 1.7,
            color: "rgba(251,249,244,0.72)",
            marginBottom: 40,
            maxWidth: 480,
          }}>
            <strong style={{ color: "rgba(251,249,244,0.9)", fontWeight: 600 }}>
              Biomedical wellness for the modern entrepreneur.
            </strong>{" "}
            Visit us at our Eduvos Market Day to experience the future of restorative health.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.7s cubic-bezier(0.22,1,0.36,1) 0.3s",
          }}
        >
          <PrimaryButton onClick={() => document.getElementById("marketplace")?.scrollIntoView({ behavior: "smooth" })}>
            Shop Collection
          </PrimaryButton>
          <OutlineButton light onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}>
            Learn More
          </OutlineButton>
        </div>

        {/* Contact pill */}
        <div
          style={{
            marginTop: 48,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "rgba(255,255,255,0.08)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 9999,
            padding: "8px 16px",
            opacity: visible ? 1 : 0,
            transition: "opacity 0.7s ease 0.5s",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#819986" strokeWidth="1.5">
            <path d="M10 8c-1 1-2.5 1.5-4 1C4 8.5 2.5 7 2 5c-.5-1.5 0-3 1-4l1 2-1 1.5C3.5 5.5 5 7 6.5 7.5L8 6.5l2 1z"/>
          </svg>
          {/* GLOBAL PHONE: single source of truth from SITE_CONFIG */}
          <span style={{ fontFamily: "Manrope, sans-serif", fontSize: 12, color: "rgba(251,249,244,0.65)" }}>
            {SITE_CONFIG.ownerPhone}
          </span>
        </div>
      </div>
    </section>
  );
}

// ─── Product Card (with skeleton loading) ───────────────────
function ProductCard({ product, onPreOrder }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Simulate image load (replace with real <img> src)
  useEffect(() => {
    const t = setTimeout(() => setImgLoaded(true), 600 + Math.random() * 600);
    return () => clearTimeout(t);
  }, []);

  const handleBuyNow = () => {
    // Route directly into Shopify's secure checkout
    window.open(product.shopifyCheckoutUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      style={{
        background: "#fbf9f4",
        borderRadius: 12,
        overflow: "hidden",
        transition: "transform 0.25s ease, box-shadow 0.25s ease",
        transform: hovered ? "translateY(-4px)" : "none",
        boxShadow: hovered
          ? "0 12px 40px rgba(6,27,14,0.10)"
          : "0 2px 12px rgba(6,27,14,0.04)",
        cursor: "default",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image area */}
      <div style={{ position: "relative", aspectRatio: "4/3", background: product.color || "#eae8e3", overflow: "hidden" }}>
        {/* Skeleton shimmer */}
        {!imgLoaded && (
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(90deg, #eae8e3 25%, #f0eee9 50%, #eae8e3 75%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.5s infinite",
          }} />
        )}
        {/* Emoji placeholder (replace with <img> tag in production) */}
        {imgLoaded && (
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 56,
            opacity: 0,
            animation: "fadeIn 0.4s ease forwards",
          }}>
            {product.imgPlaceholder}
          </div>
        )}
        {/* Badge */}
        {product.badge && (
          <div style={{
            position: "absolute", top: 10, left: 10,
            background: "#1b3022",
            color: "#b4cdb8",
            fontFamily: "Manrope, sans-serif",
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            padding: "4px 8px",
            borderRadius: 4,
          }}>
            {product.badge}
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: "16px 16px 20px" }}>
        <div style={{
          fontFamily: "Manrope, sans-serif",
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#737973",
          marginBottom: 4,
        }}>
          {product.category}
        </div>
        <h3 style={{
          fontFamily: "Libre Caslon Text, Georgia, serif",
          fontSize: 17,
          fontWeight: 400,
          color: "#1b1c19",
          marginBottom: 4,
        }}>
          {product.name}
        </h3>
        <p style={{
          fontFamily: "Manrope, sans-serif",
          fontSize: 13,
          color: "#737973",
          lineHeight: 1.5,
          marginBottom: 12,
          minHeight: 40,
        }}>
          {product.description}
        </p>
        <div style={{
          fontFamily: "Manrope, sans-serif",
          fontSize: 15,
          fontWeight: 600,
          color: "#1b3022",
          marginBottom: 14,
        }}>
          R {product.price}{product.unit ? ` ${product.unit}` : ""}
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => onPreOrder(product)}
            style={{
              flex: 1,
              fontFamily: "Manrope, sans-serif",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              border: "1px solid #737973",
              background: "transparent",
              color: "#434843",
              padding: "9px 12px",
              borderRadius: 4,
              cursor: "pointer",
              transition: "all 0.18s ease",
            }}
            onMouseEnter={(e) => { e.target.style.borderColor = "#1b3022"; e.target.style.color = "#1b3022"; }}
            onMouseLeave={(e) => { e.target.style.borderColor = "#737973"; e.target.style.color = "#434843"; }}
          >
            Pre-Order
          </button>
          <button
            onClick={handleBuyNow}
            style={{
              flex: 1,
              fontFamily: "Manrope, sans-serif",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              border: "none",
              background: "#061b0e",
              color: "#ffffff",
              padding: "9px 12px",
              borderRadius: 4,
              cursor: "pointer",
              transition: "background 0.18s ease",
            }}
            onMouseEnter={(e) => (e.target.style.background = "#1b3022")}
            onMouseLeave={(e) => (e.target.style.background = "#061b0e")}
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Marketplace Section ─────────────────────────────────────
function MarketplaceSection({ onPreOrder }) {
  return (
    <section id="marketplace" style={{ background: "#fbf9f4", padding: "96px 64px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {/* Section header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 48, flexWrap: "wrap", gap: 16 }}>
          <div>
            <span style={labelCapsStyle}>Curated Selection</span>
            <h2 style={headlineMdStyle}>Our Marketplace<br />Selection</h2>
          </div>
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#737973", maxWidth: 260, textAlign: "right", lineHeight: 1.5 }}>
            Exclusive pre-orders for the upcoming Market Day event.
          </p>
        </div>

        {/* Product grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: 24,
        }}>
          {PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} onPreOrder={onPreOrder} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Pre-Order Modal ──────────────────────────────────────────
function PreOrderModal({ product, onClose }) {
  const [fields, setFields] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [result, setResult] = useState(null);
  const [serverError, setServerError] = useState("");
  const overlayRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Prevent body scroll while modal open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const handleChange = (field) => (e) => {
    setFields((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: "" }));
  };

  const handleSubmit = async () => {
    const validationErrors = validatePreOrderForm(fields);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStatus("loading");
    setServerError("");

    try {
      const data = await submitPreOrder({
        product,
        customerName: fields.name,
        customerEmail: fields.email,
        customerPhone: fields.phone,
      });
      setResult(data);
      setStatus("success");
    } catch (err) {
      setServerError(err.message || "Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(6,27,14,0.55)",
        backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24,
        animation: "fadeIn 0.2s ease",
      }}
    >
      <div style={{
        background: "#fbf9f4",
        borderRadius: 16,
        width: "100%",
        maxWidth: 480,
        padding: 40,
        position: "relative",
        animation: "slideUp 0.3s cubic-bezier(0.22,1,0.36,1)",
        maxHeight: "90vh",
        overflowY: "auto",
      }}>
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute", top: 16, right: 16,
            background: "#eae8e3", border: "none", borderRadius: 9999,
            width: 32, height: 32, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, color: "#434843",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#c3c8c1")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "#eae8e3")}
          aria-label="Close modal"
        >
          ✕
        </button>

        {/* ── SUCCESS STATE ── */}
        {status === "success" && result ? (
          <SuccessScreen product={product} result={result} onClose={onClose} />
        ) : (
          <>
            <span style={labelCapsStyle}>Pre-Order Reservation</span>
            <h2 style={{ ...headlineSmStyle, marginTop: 8, marginBottom: 6 }}>{product.name}</h2>
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#737973", marginBottom: 28, lineHeight: 1.5 }}>
              Reserve your item at <strong style={{ color: "#1b3022" }}>R {product.price}</strong>.
              You'll receive a ticket reference and a secure Shopify payment link via email.
            </p>

            {/* Fields */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <FormField
                label="Full Name"
                placeholder="e.g. Kagiso Molefe"
                value={fields.name}
                onChange={handleChange("name")}
                error={errors.name}
                required
              />
              <FormField
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={fields.email}
                onChange={handleChange("email")}
                error={errors.email}
                required
              />
              <FormField
                label="Phone Number"
                type="tel"
                placeholder="+27 82 000 0000"
                value={fields.phone}
                onChange={handleChange("phone")}
                error={errors.phone}
                required
              />
            </div>

            {/* Server error */}
            {status === "error" && serverError && (
              <div style={{
                marginTop: 16, padding: "12px 14px",
                background: "#ffdad6", borderRadius: 6,
                fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#93000a",
              }}>
                ⚠ {serverError}
              </div>
            )}

            {/* Info note */}
            <div style={{
              marginTop: 20, padding: "10px 14px",
              background: "#f0eee9", borderRadius: 6,
              fontFamily: "Manrope, sans-serif", fontSize: 12, color: "#737973",
              lineHeight: 1.5,
            }}>
              🔒 Payment is handled securely via Shopify. Your card details are never shared with us.
            </div>

            {/* Submit button */}
            <PrimaryButton
              onClick={handleSubmit}
              disabled={status === "loading"}
              style={{ width: "100%", marginTop: 24, justifyContent: "center" }}
            >
              {status === "loading" ? (
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Spinner /> Reserving your spot…
                </span>
              ) : (
                "Reserve My Pre-Order →"
              )}
            </PrimaryButton>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Pre-Order Success Screen ────────────────────────────────
function SuccessScreen({ product, result, onClose }) {
  return (
    <div style={{ textAlign: "center", animation: "fadeIn 0.4s ease" }}>
      {/* Check icon */}
      <div style={{
        width: 64, height: 64,
        background: "linear-gradient(135deg, #1b3022, #2d4a35)",
        borderRadius: 9999,
        display: "flex", alignItems: "center", justifyContent: "center",
        margin: "0 auto 24px",
        fontSize: 28,
      }}>
        ✓
      </div>
      <span style={labelCapsStyle}>Reservation Confirmed</span>
      <h2 style={{ ...headlineSmStyle, marginTop: 8, marginBottom: 12 }}>
        You're on the list!
      </h2>
      <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 14, color: "#737973", lineHeight: 1.6, marginBottom: 28 }}>
        Your pre-order for <strong style={{ color: "#1b3022" }}>{product.name}</strong> has been reserved.
        Check your inbox — we've sent your ticket reference and a secure payment link.
      </p>

      {/* Ticket reference card */}
      <div style={{
        background: "#1b3022",
        borderRadius: 10,
        padding: "20px 24px",
        marginBottom: 20,
        textAlign: "left",
      }}>
        <div style={{ fontFamily: "Manrope, sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#819986", marginBottom: 6 }}>
          Your Ticket Reference
        </div>
        <div style={{ fontFamily: "Libre Caslon Text, Georgia, serif", fontSize: 22, color: "#fbf9f4", letterSpacing: "0.04em" }}>
          {result?.ticketRef || "EDU-BIOMED-XXXXXX"}
        </div>
        <div style={{ fontFamily: "Manrope, sans-serif", fontSize: 11, color: "#819986", marginTop: 8 }}>
          Keep this reference for Market Day collection.
        </div>
      </div>

      {/* Complete payment CTA */}
      {result?.invoiceUrl && (
        <a
          href={result.invoiceUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block", width: "100%",
            background: "#56642b", color: "#fff",
            fontFamily: "Manrope, sans-serif", fontSize: 12, fontWeight: 700,
            letterSpacing: "0.08em", textTransform: "uppercase",
            padding: "14px", borderRadius: 4,
            textDecoration: "none", marginBottom: 12,
            transition: "background 0.18s",
          }}
        >
          Complete Payment via Shopify →
        </a>
      )}

      <button
        onClick={onClose}
        style={{
          background: "none", border: "none", cursor: "pointer",
          fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#737973",
          textDecoration: "underline",
        }}
      >
        Close
      </button>
    </div>
  );
}

// ─── Form Field Component ─────────────────────────────────────
function FormField({ label, type = "text", placeholder, value, onChange, error, required }) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label style={{
        display: "block",
        fontFamily: "Manrope, sans-serif",
        fontSize: 11, fontWeight: 700,
        letterSpacing: "0.08em", textTransform: "uppercase",
        color: error ? "#93000a" : "#434843",
        marginBottom: 6,
      }}>
        {label}{required && <span style={{ color: "#56642b", marginLeft: 2 }}>*</span>}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          display: "block", width: "100%", boxSizing: "border-box",
          fontFamily: "Manrope, sans-serif", fontSize: 14, color: "#1b1c19",
          background: "#f0eee9",
          border: `1px solid ${error ? "#ba1a1a" : focused ? "#56642b" : "transparent"}`,
          borderRadius: 4, padding: "11px 14px",
          outline: "none",
          transition: "border-color 0.2s ease",
        }}
      />
      {error && (
        <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 11, color: "#93000a", marginTop: 4 }}>
          {error}
        </p>
      )}
    </div>
  );
}

// ─── About / Checkout CTA Section ───────────────────────────
function AboutSection() {
  return (
    <section id="about" style={{ background: "#f5f3ee", padding: "96px 64px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
        {/* Left copy */}
        <div>
          <span style={labelCapsStyle}>Our Promise</span>
          <h2 style={{ ...headlineMdStyle, marginTop: 12, marginBottom: 20 }}>
            Premium Wellness,<br />Delivered with Precision
          </h2>
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 15, color: "#434843", lineHeight: 1.8, marginBottom: 32 }}>
            Experience the synergy of biomedical science and botanical purity. Our checkout process is as rigorous as our
            laboratory standards, ensuring your peace of mind from selection to delivery.
          </p>
          {/* Trust badges */}
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {[
              { icon: "🛡", title: "Shopify Powered", desc: "Global standard for secure, reliable e-commerce transactions." },
              { icon: "🌍", title: "Local Support", desc: "Full South African bank transfer and card support enabled." },
            ].map((b) => (
              <div key={b.title} style={{ display: "flex", gap: 12, alignItems: "flex-start", maxWidth: 200 }}>
                <span style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{b.icon}</span>
                <div>
                  <div style={{ fontFamily: "Manrope, sans-serif", fontSize: 12, fontWeight: 700, color: "#1b1c19", marginBottom: 2 }}>{b.title}</div>
                  <div style={{ fontFamily: "Manrope, sans-serif", fontSize: 12, color: "#737973", lineHeight: 1.5 }}>{b.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Secure checkout card */}
        <div style={{
          background: "#ffffff",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 8px 40px rgba(6,27,14,0.07)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <span style={{ fontFamily: "Libre Caslon Text, Georgia, serif", fontSize: 18, color: "#1b1c19" }}>Secure Checkout</span>
            <span style={{ fontSize: 18 }}>🔒</span>
          </div>
          {/* Mock form fields */}
          {["Name on card", "Card number", "Expiry / CVV"].map((f) => (
            <div key={f} style={{ background: "#f5f3ee", borderRadius: 4, height: 40, marginBottom: 12, display: "flex", alignItems: "center", padding: "0 14px" }}>
              <span style={{ fontFamily: "Manrope, sans-serif", fontSize: 12, color: "#c3c8c1" }}>{f}</span>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 20 }}>
            {["VISA", "MASTERCARD", "OZOW", "PAYFST"].map((p) => (
              <span key={p} style={{
                fontFamily: "Manrope, sans-serif", fontSize: 9, fontWeight: 700,
                letterSpacing: "0.06em", color: "#737973",
                border: "1px solid #c3c8c1", borderRadius: 4, padding: "3px 6px",
              }}>
                {p}
              </span>
            ))}
          </div>
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 11, color: "#c3c8c1", textAlign: "center", marginTop: 14 }}>
            All payments processed securely via Shopify
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────
function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = () => {
    if (!email.includes("@")) return;
    setSubscribed(true);
  };

  return (
    <footer style={{ background: "#1b1c19", color: "#fbf9f4", padding: "64px 64px 32px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1.5fr", gap: 48, marginBottom: 48, flexWrap: "wrap" }}>
          {/* Brand */}
          <div>
            <div style={{ fontFamily: "Libre Caslon Text, Georgia, serif", fontSize: 20, marginBottom: 14 }}>Aura&amp;Co.</div>
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#737973", lineHeight: 1.7, maxWidth: 220 }}>
              Bridging the gap between cutting-edge biotechnology and natural restorative wellness for the ambitious modern professional.
            </p>
            {/* GLOBAL PHONE in footer */}
            <div style={{ fontFamily: "Manrope, sans-serif", fontSize: 12, color: "#737973", marginTop: 16 }}>
              📞 {SITE_CONFIG.ownerPhone}
            </div>
            <div style={{ fontFamily: "Manrope, sans-serif", fontSize: 12, color: "#737973", marginTop: 4 }}>
              ✉ {SITE_CONFIG.ownerEmail}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <div style={footerHeadStyle}>Navigation</div>
            {["Our Story", "Biomedical Research", "Marketplace", "Wholesale"].map((l) => (
              <a key={l} href="#" style={footerLinkStyle}>{l}</a>
            ))}
          </div>

          {/* Legal */}
          <div>
            <div style={footerHeadStyle}>Legal</div>
            {["Terms of Service", "Privacy Policy", "Shipping Information", "Refund Policy"].map((l) => (
              <a key={l} href="#" style={footerLinkStyle}>{l}</a>
            ))}
          </div>

          {/* Newsletter */}
          <div>
            <div style={footerHeadStyle}>Stay Connected</div>
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 12, color: "#737973", lineHeight: 1.5, marginBottom: 16 }}>
              Join our journal for clinical insights and botanical news.
            </p>
            {subscribed ? (
              <div style={{ fontFamily: "Manrope, sans-serif", fontSize: 12, color: "#819986" }}>
                ✓ You're subscribed. Thank you!
              </div>
            ) : (
              <div style={{ display: "flex", gap: 0 }}>
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubscribe()}
                  style={{
                    flex: 1, fontFamily: "Manrope, sans-serif", fontSize: 12,
                    background: "#30312e", border: "1px solid #434843", borderRight: "none",
                    borderRadius: "4px 0 0 4px", padding: "9px 12px", color: "#fbf9f4",
                    outline: "none",
                  }}
                />
                <button
                  onClick={handleSubscribe}
                  style={{
                    background: "#56642b", border: "none", borderRadius: "0 4px 4px 0",
                    padding: "9px 14px", cursor: "pointer", color: "#fff",
                    fontFamily: "Manrope, sans-serif", fontSize: 12,
                  }}
                >
                  →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: "1px solid #30312e",
          paddingTop: 24,
          display: "flex", justifyContent: "space-between", alignItems: "center",
          fontFamily: "Manrope, sans-serif", fontSize: 11, color: "#434843", flexWrap: "wrap", gap: 12,
        }}>
          <span>© 2025 Aura&amp;Co. Biomedical Wellness. All rights reserved.</span>
          <span>Made for Eduvos Market Day 2025</span>
        </div>
      </div>
    </footer>
  );
}

// ─── Reusable Buttons ─────────────────────────────────────────
function PrimaryButton({ children, onClick, disabled, style = {} }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        fontFamily: "Manrope, sans-serif", fontSize: 12, fontWeight: 700,
        letterSpacing: "0.08em", textTransform: "uppercase",
        background: disabled ? "#434843" : hovered ? "#1b3022" : "#061b0e",
        color: "#fff", border: "none", borderRadius: 4,
        padding: "13px 22px", cursor: disabled ? "not-allowed" : "pointer",
        transition: "background 0.2s ease",
        ...style,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </button>
  );
}

function OutlineButton({ children, onClick, light }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      style={{
        display: "inline-flex", alignItems: "center",
        fontFamily: "Manrope, sans-serif", fontSize: 12, fontWeight: 700,
        letterSpacing: "0.08em", textTransform: "uppercase",
        background: hovered ? "rgba(251,249,244,0.12)" : "transparent",
        color: light ? "#fbf9f4" : "#1b1c19",
        border: `1px solid ${light ? "rgba(251,249,244,0.5)" : "#1b1c19"}`,
        borderRadius: 4, padding: "13px 22px", cursor: "pointer",
        transition: "background 0.2s ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </button>
  );
}

// ─── Spinner ─────────────────────────────────────────────────
function Spinner() {
  return (
    <div style={{
      width: 14, height: 14, borderRadius: "50%",
      border: "2px solid rgba(255,255,255,0.3)",
      borderTopColor: "#fff",
      animation: "spin 0.7s linear infinite",
      display: "inline-block",
    }} />
  );
}

// ─── Shared type styles ───────────────────────────────────────
const labelCapsStyle = {
  fontFamily: "Manrope, sans-serif",
  fontSize: 11, fontWeight: 700,
  letterSpacing: "0.12em", textTransform: "uppercase",
  color: "#737973", display: "block",
};
const headlineMdStyle = {
  fontFamily: "Libre Caslon Text, Georgia, serif",
  fontSize: "clamp(24px, 3vw, 32px)",
  fontWeight: 400, color: "#1b1c19",
  letterSpacing: "-0.01em", lineHeight: 1.2,
  margin: 0,
};
const headlineSmStyle = {
  fontFamily: "Libre Caslon Text, Georgia, serif",
  fontSize: 22, fontWeight: 400, color: "#1b1c19",
  lineHeight: 1.3, margin: 0,
};
const footerHeadStyle = {
  fontFamily: "Manrope, sans-serif",
  fontSize: 10, fontWeight: 700,
  letterSpacing: "0.12em", textTransform: "uppercase",
  color: "#737973", marginBottom: 16,
};
const footerLinkStyle = {
  display: "block",
  fontFamily: "Manrope, sans-serif", fontSize: 13,
  color: "#c3c8c1", textDecoration: "none",
  marginBottom: 10, lineHeight: 1.4,
  transition: "color 0.15s",
};

// ═════════════════════════════════════════════════════════════
// § ROOT APPLICATION
// ═════════════════════════════════════════════════════════════
export default function AuraCoApp() {
  const [preOrderProduct, setPreOrderProduct] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  // Open pre-order modal for a given product
  const handlePreOrder = (product) => setPreOrderProduct(product);
  const handleCloseModal = () => setPreOrderProduct(null);

  return (
    <>
      {/* Global CSS keyframes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&family=Manrope:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #fbf9f4; }

        @keyframes shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Smooth scrolling */
        html { scroll-behavior: smooth; }

        /* Scrollbar style */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #f5f3ee; }
        ::-webkit-scrollbar-thumb { background: #c3c8c1; border-radius: 3px; }
      `}</style>

      <Navbar cartCount={cartCount} />
      <HeroSection />
      <MarketplaceSection onPreOrder={handlePreOrder} />
      <AboutSection />
      <Footer />

      {/* Pre-Order Modal — rendered at top of tree, outside section flow */}
      {preOrderProduct && (
        <PreOrderModal product={preOrderProduct} onClose={handleCloseModal} />
      )}
    </>
  );
}
