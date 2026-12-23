import React, { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CallJourneySection } from "./CallJourneySection";
import { MpangeBrandMark } from "./MpangeBrandMark";
import "./mpange-marketing.css";

const KINETIC_SERVICES = [
  "Voice & Call Management",
  "Customer Support Workspace",
  "AI-Powered Support",
  "Reporting & Analytics",
] as const;

const NAV_ITEMS = [
  { href: "#products", label: "Products" },
  { href: "#solutions", label: "Solutions" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#security", label: "Security" },
  { href: "#pricing", label: "Pricing" },
  { href: "#contact", label: "Contact" },
] as const;

type ProductSolution = {
  num: string;
  tag: string;
  title: string;
  badge?: string;
  summary: string;
  capabilities: string[];
  honestNote?: string;
};

const PRODUCT_SOLUTIONS: ProductSolution[] = [
  {
    num: "01",
    tag: "01 / VOICE & CALL MANAGEMENT",
    title: "Voice & call management",
    summary:
      "Handle incoming and outgoing customer calls on business phone numbers without maintaining traditional call center hardware.",
    capabilities: [
      "Inbound and outbound calling",
      "Business phone numbers and customized greetings",
      "Interactive voice response (IVR) menus",
      "Sequential or simultaneous routing to human agents",
      "Active call monitoring and historical call records",
      "Voicemail, callbacks, and customer follow-ups",
    ],
  },
  {
    num: "02",
    tag: "02 / CUSTOMER SUPPORT WORKSPACE",
    title: "Customer support workspace",
    summary:
      "Keep customer history, support tasks, and team coordination together so no enquiry slips through the cracks.",
    capabilities: [
      "Centralized customer contacts and conversation history",
      "Support ticket management and escalation",
      "Agent and team management",
      "Queue and campaign management",
      "Customer feedback and follow-up activities",
    ],
  },
  {
    num: "03",
    tag: "03 / AI-POWERED CUSTOMER SUPPORT",
    title: "AI-powered customer support",
    badge: "Emerging Capability",
    summary:
      "Built for East African languages and structured call wrap-up inside the Mpange workspace.",
    capabilities: [
      "Kiswahili speech recognition and text-to-speech integration",
      "Conversational AI responses",
      "Call transcription and automated summaries",
      "Reviewed follow-up tasks generated from customer conversations",
    ],
    honestNote:
      "Emerging capability — NileAGI backend integration has documented API-level tests; live AI telephone routing is still being verified and is not yet advertised as fully operational.",
  },
  {
    num: "04",
    tag: "04 / REPORTING & ANALYTICS",
    title: "Reporting & analytics",
    summary:
      "Give business managers a clear overview of call activity, customer interactions, agent workloads, and support performance using verified workspace records.",
    capabilities: [
      "Call activity and active queue visibility",
      "Customer interaction history by contact and channel",
      "Agent workload and handling overview",
      "Support ticket status and follow-up tracking",
    ],
  },
];

const WORKSPACE_ROLES = [
  {
    num: "01",
    role: "Operators",
    summary:
      "Handle customer conversations, view call information, record outcomes, and manage follow-ups from one browser workspace.",
  },
  {
    num: "02",
    role: "Organization administrators",
    summary:
      "Manage their company’s agents, business phone numbers, IVR configuration, support workflows, and operational reports.",
  },
  {
    num: "03",
    role: "Platform administrators",
    summary:
      "Manage multiple organizations, platform configuration, and tenant access from a central multi-tenant console.",
  },
] as const;

const INDUSTRY_SCENARIOS = [
  {
    num: "01",
    sector: "Healthcare",
    scenario: "Appointment enquiries, clinic information, and patient-support callbacks.",
  },
  {
    num: "02",
    sector: "Hospitality",
    scenario: "Booking enquiries, reservations, and guest support.",
  },
  {
    num: "03",
    sector: "Retail & e-commerce",
    scenario: "Order enquiries, product questions, and customer assistance.",
  },
  {
    num: "04",
    sector: "Logistics",
    scenario: "Delivery enquiries and shipment-related support.",
  },
  {
    num: "05",
    sector: "Financial services",
    scenario: "General service enquiries and support escalation.",
  },
  {
    num: "06",
    sector: "Professional services",
    scenario: "Client enquiries and appointment scheduling.",
  },
] as const;

const SECURITY_STEPS = [
  {
    num: "01",
    title: "Strict tenant separation",
    description:
      "Every business runs in its own isolated tenant workspace. Contacts, call logs, tickets, IVR rules, and credentials stay separated by organization.",
    diagram: "tenant",
  },
  {
    num: "02",
    title: "Encrypted credentials & media",
    description:
      "Telephony secrets are encrypted at rest with AES-256-GCM, and browser softphone voice sessions use WebRTC DTLS-SRTP media encryption.",
    diagram: "encrypt",
  },
  {
    num: "03",
    title: "Authenticated role-based access",
    description:
      "Authenticated Bearer sessions separate operator, organization administrator, and platform administrator scopes with protected API routes.",
    diagram: "rbac",
  },
  {
    num: "04",
    title: "Audit logs & data handling",
    description:
      "Administrative changes write to tenant audit trails; temporary greeting previews stay in memory and expire automatically.",
    diagram: "audit",
  },
] as const;

function SecurityDiagram({ kind }: { kind: (typeof SECURITY_STEPS)[number]["diagram"] }) {
  if (kind === "tenant") {
    return (
      <svg viewBox="0 0 180 120" width="160" height="106" fill="none" aria-hidden="true">
        <rect x="18" y="18" width="54" height="84" stroke="#070d19" strokeWidth="1.25" />
        <rect x="108" y="18" width="54" height="84" stroke="#070d19" strokeWidth="1.25" />
        <line
          x1="90"
          y1="10"
          x2="90"
          y2="110"
          stroke="#2563eb"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <rect x="30" y="34" width="30" height="6" fill="#070d19" />
        <rect x="30" y="48" width="22" height="4" fill="#475569" />
        <rect x="120" y="34" width="30" height="6" fill="#070d19" />
        <rect x="120" y="48" width="22" height="4" fill="#475569" />
      </svg>
    );
  }
  if (kind === "encrypt") {
    return (
      <svg viewBox="0 0 180 120" width="160" height="106" fill="none" aria-hidden="true">
        <circle cx="90" cy="60" r="36" stroke="#070d19" strokeWidth="1.25" />
        <circle cx="90" cy="60" r="20" stroke="#2563eb" strokeWidth="1.5" />
        <rect
          x="81"
          y="56"
          width="18"
          height="14"
          stroke="#070d19"
          strokeWidth="1.4"
          fill="#f2efe8"
        />
        <path d="M85 56V51a5 5 0 0 1 10 0v5" stroke="#070d19" strokeWidth="1.4" />
        <line x1="18" y1="60" x2="54" y2="60" stroke="#475569" strokeWidth="1" />
        <line x1="126" y1="60" x2="162" y2="60" stroke="#475569" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === "rbac") {
    return (
      <svg viewBox="0 0 180 120" width="160" height="106" fill="none" aria-hidden="true">
        <rect x="64" y="16" width="52" height="22" stroke="#2563eb" strokeWidth="1.5" />
        <line x1="90" y1="38" x2="90" y2="60" stroke="#070d19" strokeWidth="1.25" />
        <line x1="36" y1="60" x2="144" y2="60" stroke="#070d19" strokeWidth="1.25" />
        <line x1="36" y1="60" x2="36" y2="78" stroke="#070d19" strokeWidth="1.25" />
        <line x1="90" y1="60" x2="90" y2="78" stroke="#070d19" strokeWidth="1.25" />
        <line x1="144" y1="60" x2="144" y2="78" stroke="#070d19" strokeWidth="1.25" />
        <rect x="18" y="78" width="36" height="20" stroke="#070d19" strokeWidth="1.25" />
        <rect x="72" y="78" width="36" height="20" stroke="#070d19" strokeWidth="1.25" />
        <rect x="126" y="78" width="36" height="20" stroke="#070d19" strokeWidth="1.25" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 120" width="160" height="106" fill="none" aria-hidden="true">
      <line x1="28" y1="26" x2="152" y2="26" stroke="#070d19" strokeWidth="1.25" />
      <line x1="28" y1="50" x2="132" y2="50" stroke="#475569" strokeWidth="1.25" />
      <line x1="28" y1="74" x2="144" y2="74" stroke="#475569" strokeWidth="1.25" />
      <line x1="28" y1="98" x2="110" y2="98" stroke="#2563eb" strokeWidth="1.5" />
      <circle cx="152" cy="26" r="3.5" fill="#2563eb" />
      <circle cx="110" cy="98" r="3.5" fill="#2563eb" />
    </svg>
  );
}

export function MarketingHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navDark, setNavDark] = useState(false);
  const [heroPulseProgress, setHeroPulseProgress] = useState(0);
  const [closingPulseProgress, setClosingPulseProgress] = useState(0);
  const [kineticIndex, setKineticIndex] = useState(0);
  const heroRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const id = window.setInterval(() => {
      setKineticIndex((prev) => (prev + 1) % KINETIC_SERVICES.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY;
        const heroEl = heroRef.current;
        const productsEl = document.getElementById("products");
        const contactEl = closingRef.current;

        if (heroEl) {
          const heroHeight = Math.max(heroEl.offsetHeight, 500);
          setHeroPulseProgress(
            prefersReduced ? 0.55 : Math.min(1, Math.max(0, y / (heroHeight * 0.65))),
          );
        }

        const inDarkJourney =
          y > 420 && (!productsEl || productsEl.getBoundingClientRect().top > 65);
        const inDarkClosing = contactEl ? contactEl.getBoundingClientRect().top <= 65 : false;
        setNavDark(inDarkJourney || inDarkClosing);

        if (contactEl) {
          const rect = contactEl.getBoundingClientRect();
          const vh = window.innerHeight || 900;
          const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.85)));
          setClosingPulseProgress(prefersReduced ? 1 : p);
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <div className="mp-mkt-root">
      <a href="#main-content" className="mp-mkt-skip">
        Skip to main content
      </a>

      {/* FIXED 65PX ARCHITECTURAL TOP BAR */}
      <header className={`mp-mkt-nav${navDark ? " is-dark" : ""}`}>
        <div className="mp-mkt-container mp-mkt-nav-inner">
          <a href="#hero" className="mp-mkt-brand" aria-label="Mpange Call Center home">
            <MpangeBrandMark size={24} tone={navDark ? "light" : "dark"} />
            <span className="mp-mkt-brand-wordmark">MPANGE</span>
          </a>

          <nav className="mp-mkt-nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} className="mp-mkt-nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mp-mkt-nav-actions">
            <Link to="/login" className="mp-mkt-nav-link" style={{ opacity: 1 }}>
              Sign in
            </Link>
            <Link to="/register" className="mp-mkt-nav-cta">
              Book a demo →
            </Link>
            <button
              type="button"
              className="mp-mkt-menu-btn"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mp-mobile-drawer"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <line x1="5" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="19" y1="5" x2="5" y2="19" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              ) : (
                <svg width="26" height="18" viewBox="0 0 26 18" fill="none" aria-hidden="true">
                  <line x1="0" y1="5" x2="26" y2="5" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="6" y1="13" x2="26" y2="13" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      {menuOpen && (
        <div
          id="mp-mobile-drawer"
          className="mp-mkt-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="mp-mkt-drawer-top">
            <a
              href="#hero"
              className="mp-mkt-brand"
              onClick={() => setMenuOpen(false)}
              style={{ color: "var(--mp-text-light)" }}
            >
              <MpangeBrandMark size={24} tone="light" />
              <span className="mp-mkt-brand-wordmark">MPANGE</span>
            </a>
            <button
              type="button"
              className="mp-mkt-menu-btn"
              style={{ display: "inline-flex", color: "var(--mp-text-light)" }}
              aria-label="Close navigation menu"
              onClick={() => setMenuOpen(false)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <line x1="5" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="1.5" />
                <line x1="19" y1="5" x2="5" y2="19" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>

          <nav className="mp-mkt-drawer-nav" aria-label="Mobile menu links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mp-mkt-drawer-link"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div
            style={{
              marginTop: "2rem",
              display: "grid",
              gap: "0.75rem",
            }}
          >
            <Link to="/register" className="mp-mkt-btn-accent" onClick={() => setMenuOpen(false)}>
              <span>Book a demo</span>
              <span>→</span>
            </Link>
            <Link
              to="/login"
              className="mp-mkt-btn-outline-light"
              onClick={() => setMenuOpen(false)}
            >
              <span>Sign in</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      )}

      <main id="main-content">
        {/* 1. HERO — Full-Viewport Centered Layered Opening (Ventra Benchmark) */}
        <section
          ref={heroRef}
          id="hero"
          className="mp-mkt-hero mp-mkt-grain"
          aria-labelledby="hero-heading"
        >
          {/* Layer 1: Monumental ghost watermark with soft scroll parallax */}
          <div
            className="mp-mkt-hero-watermark"
            aria-hidden="true"
            style={{
              transform: `translateX(-50%) translateY(${Math.round(heroPulseProgress * 36)}px)`,
            }}
          >
            MPANGE
          </div>

          <div className="mp-mkt-container mp-mkt-hero-stage">
            {/* Layer 2 & 3: Central Headset Portrait + Electric-Blue Signal Moving Toward Agent */}
            <div className="mp-mkt-hero-centerpiece">
              <div className="mp-mkt-hero-signal-rail" aria-hidden="true">
                <div className="mp-mkt-hero-signal-rail-line">
                  <div
                    className="mp-mkt-hero-signal-pulse"
                    style={{
                      transform: `translateX(calc(${Math.round(heroPulseProgress * 100)}% * 3.4))`,
                    }}
                  />
                  <div className="mp-mkt-hero-signal-target" />
                </div>
              </div>

              <div className="mp-mkt-portrait-halo" aria-hidden="true" />

              <div
                className="mp-mkt-portrait-frame mp-mkt-ent-1"
                style={{
                  transform: `translateY(${Math.round(heroPulseProgress * -16)}px)`,
                }}
              >
                <img
                  src="/images/hero-specialist.jpg"
                  alt="Tanzanian customer support specialist wearing a professional headset in the Mpange Call Center studio"
                  className="mp-mkt-portrait-img"
                  width={864}
                  height={1152}
                  loading="eager"
                  decoding="async"
                />
                <span className="mp-mkt-pennant-wrap mp-mkt-pennant-topleft" aria-hidden="true">
                  <span className="mp-mkt-pennant mp-mkt-pennant-paper">
                    The signal finds its person
                  </span>
                </span>
                <span className="mp-mkt-pennant-wrap mp-mkt-pennant-right" aria-hidden="true">
                  <span className="mp-mkt-pennant mp-mkt-pennant-blue">DAR → LIVE DESK</span>
                </span>
                <span className="mp-mkt-pennant-wrap mp-mkt-pennant-bottom" aria-hidden="true">
                  <span className="mp-mkt-pennant mp-mkt-pennant-paper">
                    VOICE · IVR · WORKSPACE
                  </span>
                </span>
              </div>
            </div>

            {/* Layer 4: Monumental Full-Width Bottom Foreground Lockup */}
            <div className="mp-mkt-hero-bottom">
              <div>
                <div className="mp-mkt-kinetic-wrap mp-mkt-ent-1" aria-live="off">
                  <span key={kineticIndex} className="mp-mkt-kinetic-item">
                    {KINETIC_SERVICES[kineticIndex]}
                  </span>
                  <span className="mp-mkt-kinetic-static">
                    Voice · Support Workspace · AI · Reporting
                  </span>
                </div>

                <h1 id="hero-heading" className="mp-mkt-hero-title mp-mkt-ent-2">
                  Every customer conversation,{" "}
                  <span className="mp-mkt-hero-italic">one place.</span>
                </h1>
              </div>

              <div className="mp-mkt-hero-actions-col mp-mkt-ent-3">
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.93rem",
                    lineHeight: 1.5,
                    color: "var(--mp-text-light-muted)",
                    maxWidth: "38ch",
                  }}
                >
                  A multi-tenant contact center platform built for African businesses — manage
                  calls, support teams, customer history, and service operations from one workspace.
                </p>

                <div className="mp-mkt-hero-actions">
                  <Link to="/register" className="mp-mkt-btn-accent">
                    <span>Book a demo</span>
                    <span>→</span>
                  </Link>
                  <a href="#how-it-works" className="mp-mkt-btn-outline-light">
                    <span>See how it works</span>
                    <span>↓</span>
                  </a>
                </div>

                <div className="mp-mkt-signal-mobile" aria-hidden="true">
                  <div className="mp-mkt-signal-mobile-line">
                    <div
                      className="mp-mkt-hero-signal-pulse"
                      style={{
                        width: "84px",
                        transform: `translateX(calc(${Math.round(heroPulseProgress * 100)}% * 2.8))`,
                      }}
                    />
                    <div className="mp-mkt-hero-signal-target" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1B. QUIETER EDITORIAL BEAT — The Business Problem */}
        <section className="mp-mkt-quiet-beat mp-mkt-grain" aria-label="The business problem">
          <div className="mp-mkt-container">
            <div className="mp-mkt-beat-thread" aria-hidden="true" />
            <p className="mp-mkt-mono" style={{ color: "#93c5fd", marginBottom: "1rem" }}>
              The business problem
            </p>
            <p className="mp-mkt-beat-statement">
              Calls get missed. Support requests are forgotten. Customer context breaks apart.
            </p>
            <p className="mp-mkt-beat-sub">
              African businesses field customer enquiries across channels while managers struggle to
              see how their teams are performing. Mpange brings communication, customer history,
              support tasks, and team management into one multi-tenant workspace — without the
              complexity of maintaining traditional call center infrastructure.
            </p>
            <div className="mp-mkt-beat-thread-out" aria-hidden="true" />
          </div>
        </section>

        {/* 2. HOW IT WORKS — 5-Step Scroll-Driven Call Journey */}
        <CallJourneySection />

        {/* Atmospheric transition: Dark Ink -> Warm Paper */}
        <div className="mp-mkt-fade-to-paper" aria-hidden="true" />

        {/* 3. PRODUCTS + WORKSPACE ROLES (Warm Paper) */}
        <section id="products" aria-labelledby="products-heading" className="mp-mkt-paper-section">
          <div className="mp-mkt-container">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: "1.5rem",
                marginBottom: "clamp(2.5rem, 4.5vw, 3.75rem)",
              }}
            >
              <div>
                <span
                  className="mp-mkt-mono"
                  style={{ color: "var(--mp-accent)", display: "block", marginBottom: "0.75rem" }}
                >
                  Core Product Solutions
                </span>
                <h2 id="products-heading" className="mp-mkt-display-h2">
                  Built for real{" "}
                  <span className="mp-mkt-serif-italic" style={{ fontWeight: 400 }}>
                    customer operations.
                  </span>
                </h2>
              </div>
              <p
                style={{
                  margin: 0,
                  maxWidth: "46ch",
                  color: "var(--mp-text-dark-muted)",
                  fontSize: "0.975rem",
                }}
              >
                Four integrated product pillars inside one multi-tenant workspace — designed to give
                African businesses professional customer service from day one.
              </p>
            </div>

            <div className="mp-mkt-products-grid">
              {PRODUCT_SOLUTIONS.map((product) => (
                <article key={product.num} className="mp-mkt-product-cell">
                  <div>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.6rem",
                        marginBottom: "0.9rem",
                      }}
                    >
                      <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                        {product.tag}
                      </span>
                      {product.badge && (
                        <span className="mp-mkt-emerging-badge">{product.badge}</span>
                      )}
                    </div>
                    <h3 className="mp-mkt-service-big-title">{product.title}</h3>
                    <p
                      style={{
                        margin: "0 0 1.25rem",
                        color: "var(--mp-text-dark-muted)",
                        fontSize: "0.95rem",
                      }}
                    >
                      {product.summary}
                    </p>
                    <ul className="mp-mkt-asterisk-list">
                      {product.capabilities.map((item) => (
                        <li key={item}>
                          <span className="mp-mkt-asterisk-mark" aria-hidden="true">
                            *
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    {product.honestNote && (
                      <p className="mp-mkt-honest-note">{product.honestNote}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Workspace Roles + Operations Photography */}
            <div className="mp-mkt-roles-block">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr",
                  gap: "2.25rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    gap: "1.5rem",
                  }}
                >
                  <div>
                    <span
                      className="mp-mkt-mono"
                      style={{
                        color: "var(--mp-accent)",
                        display: "block",
                        marginBottom: "0.7rem",
                      }}
                    >
                      Workspace Roles
                    </span>
                    <h3
                      className="mp-mkt-display-h2"
                      style={{ fontSize: "clamp(1.85rem, 3.6vw, 3rem)" }}
                    >
                      Clear control for{" "}
                      <span className="mp-mkt-serif-italic" style={{ fontWeight: 400 }}>
                        every role.
                      </span>
                    </h3>
                  </div>
                  <p
                    style={{
                      margin: 0,
                      maxWidth: "44ch",
                      color: "var(--mp-text-dark-muted)",
                      fontSize: "0.95rem",
                    }}
                  >
                    Every person sees only the conversations, settings, and tenants that belong to
                    their role inside Mpange Call Center.
                  </p>
                </div>

                <div className="mp-mkt-roles-grid">
                  {WORKSPACE_ROLES.map((item) => (
                    <div key={item.num} className="mp-mkt-role-col">
                      <span
                        className="mp-mkt-mono"
                        style={{
                          color: "var(--mp-accent)",
                          display: "block",
                          marginBottom: "0.55rem",
                        }}
                      >
                        {item.num} / ROLE
                      </span>
                      <h4
                        style={{
                          margin: "0 0 0.6rem",
                          fontFamily: "var(--mp-font-display)",
                          fontSize: "1.25rem",
                          fontWeight: 900,
                          letterSpacing: "-0.02em",
                          color: "var(--mp-text-dark)",
                        }}
                      >
                        {item.role}
                      </h4>
                      <p
                        style={{
                          margin: 0,
                          color: "var(--mp-text-dark-muted)",
                          fontSize: "0.93rem",
                        }}
                      >
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>

                <figure className="mp-mkt-team-frame">
                  <img
                    src="/images/team-operations.jpg"
                    alt="Tanzanian customer support specialists collaborating at desks with headsets inside the Mpange Call Center workspace"
                    width={1408}
                    height={768}
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption
                    className="mp-mkt-mono"
                    style={{
                      padding: "0.75rem 1rem",
                      background: "var(--mp-paper-soft)",
                      color: "var(--mp-text-dark-muted)",
                      borderTop: "1px solid var(--mp-line-dark)",
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                    }}
                  >
                    <span>Dar es Salaam · Customer support workspace</span>
                    <span>Operators · Organization Admins · Platform Admins</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* 4. SOLUTIONS — 6 Target Industries (Explicitly Labeled Example Scenarios) */}
        <section
          id="solutions"
          aria-labelledby="solutions-heading"
          className="mp-mkt-paper-section"
          style={{ borderTop: "1px solid var(--mp-line-dark)" }}
        >
          <div className="mp-mkt-container">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: "1.5rem",
                marginBottom: "clamp(2.5rem, 4.5vw, 3.75rem)",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "0.75rem",
                    marginBottom: "0.85rem",
                  }}
                >
                  <span className="mp-mkt-boxed-tag" style={{ color: "var(--mp-accent)" }}>
                    Example Scenarios
                  </span>
                  <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                    Target industries · Illustrative use cases
                  </span>
                </div>
                <h2 id="solutions-heading" className="mp-mkt-display-h2">
                  How teams apply{" "}
                  <span className="mp-mkt-serif-italic" style={{ fontWeight: 400 }}>
                    Mpange across sectors.
                  </span>
                </h2>
              </div>
              <p
                style={{
                  margin: 0,
                  maxWidth: "46ch",
                  color: "var(--mp-text-dark-muted)",
                  fontSize: "0.95rem",
                }}
              >
                The scenarios below illustrate how organizations in six target sectors can structure
                greetings, routing, and support follow-ups — they are example scenarios, not claims
                of existing customers.
              </p>
            </div>

            <div className="mp-mkt-industries-grid">
              {INDUSTRY_SCENARIOS.map((item) => (
                <article key={item.num} className="mp-mkt-industry-cell">
                  <span className="mp-mkt-mono" style={{ color: "var(--mp-accent)" }}>
                    {item.num} / EXAMPLE SCENARIO
                  </span>
                  <h3 className="mp-mkt-industry-title">{item.sector}</h3>
                  <p
                    style={{
                      margin: 0,
                      color: "var(--mp-text-dark-muted)",
                      fontSize: "0.95rem",
                    }}
                  >
                    {item.scenario}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. SECURITY — 4-Column Staggered Technical Diagrams (Confirmed Repo Details Only) */}
        <section
          id="security"
          aria-labelledby="security-heading"
          className="mp-mkt-paper-section"
          style={{ borderTop: "1px solid var(--mp-line-dark)" }}
        >
          <div className="mp-mkt-container">
            <div style={{ marginBottom: "clamp(2.5rem, 4.5vw, 3.75rem)" }}>
              <span
                className="mp-mkt-mono"
                style={{ color: "var(--mp-accent)", display: "block", marginBottom: "0.75rem" }}
              >
                Security &amp; Architecture
              </span>
              <h2 id="security-heading" className="mp-mkt-display-h2">
                Engineered for{" "}
                <span className="mp-mkt-serif-italic" style={{ fontWeight: 400 }}>
                  multi-tenant isolation.
                </span>
              </h2>
              <p
                style={{
                  margin: "1rem 0 0",
                  maxWidth: "58ch",
                  color: "var(--mp-text-dark-muted)",
                  fontSize: "0.975rem",
                }}
              >
                Every safeguard below reflects confirmed implementation details inside the Mpange
                Call Center codebase — tenant separation, authenticated access, encrypted
                credentials and media, and audited data handling.
              </p>
            </div>

            <div className="mp-mkt-security-grid">
              {SECURITY_STEPS.map((item) => (
                <div key={item.num} className="mp-mkt-security-col">
                  <div className="mp-mkt-security-diagram">
                    <SecurityDiagram kind={item.diagram} />
                  </div>
                  <div className="mp-mkt-security-num">{item.num}</div>
                  <h3
                    style={{
                      margin: "0 0 0.65rem",
                      fontFamily: "var(--mp-font-display)",
                      fontSize: "1.2rem",
                      fontWeight: 900,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {item.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--mp-text-dark-muted)" }}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. PRICING — Architectural Ledger + Request a Quote */}
        <section
          id="pricing"
          aria-labelledby="pricing-heading"
          className="mp-mkt-paper-section"
          style={{ borderTop: "1px solid var(--mp-line-dark)" }}
        >
          <div className="mp-mkt-container">
            <div className="mp-mkt-pricing-grid">
              <div>
                <span
                  className="mp-mkt-mono"
                  style={{ color: "var(--mp-accent)", display: "block", marginBottom: "0.75rem" }}
                >
                  Pricing
                </span>
                <h2 id="pricing-heading" className="mp-mkt-display-h2">
                  Scoped to your{" "}
                  <span className="mp-mkt-serif-italic" style={{ fontWeight: 400 }}>
                    volume.
                  </span>
                </h2>
                <p
                  style={{
                    margin: "1rem 0 0",
                    maxWidth: "46ch",
                    color: "var(--mp-text-dark-muted)",
                    fontSize: "0.975rem",
                  }}
                >
                  Public plan rates are not published yet. Request a tailored quote based on your
                  business numbers, expected call and messaging traffic, and workspace seats.
                </p>
              </div>

              <div className="mp-mkt-pricing-box">
                <div className="mp-mkt-pricing-rows">
                  <div className="mp-mkt-pricing-row">
                    <div>
                      <div className="mp-mkt-mono" style={{ color: "var(--mp-accent)" }}>
                        01 / Voice
                      </div>
                      <div style={{ fontWeight: 700, marginTop: "0.2rem" }}>Call minutes</div>
                    </div>
                    <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                      Inbound &amp; outbound · Request a quote
                    </span>
                  </div>

                  <div className="mp-mkt-pricing-row">
                    <div>
                      <div className="mp-mkt-mono" style={{ color: "var(--mp-accent)" }}>
                        02 / Messaging
                      </div>
                      <div style={{ fontWeight: 700, marginTop: "0.2rem" }}>SMS &amp; WhatsApp</div>
                    </div>
                    <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                      Per message · Request a quote
                    </span>
                  </div>

                  <div className="mp-mkt-pricing-row">
                    <div>
                      <div className="mp-mkt-mono" style={{ color: "var(--mp-accent)" }}>
                        03 / Workspace
                      </div>
                      <div style={{ fontWeight: 700, marginTop: "0.2rem" }}>Agent seats</div>
                    </div>
                    <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                      Operators &amp; admins · Request a quote
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: "1.75rem",
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.75rem",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                    Custom tenant setup · No hidden infrastructure fees
                  </span>
                  <Link to="/register" className="mp-mkt-btn-accent">
                    <span>Request a quote</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Atmospheric transition: Warm Paper -> Dark Ink */}
        <div className="mp-mkt-fade-to-ink" aria-hidden="true" />

        {/* 7. CONTACT / CLOSING — Returning Electric-Blue Signal Convergence */}
        <section
          ref={closingRef}
          id="contact"
          aria-labelledby="closing-heading"
          className="mp-mkt-closing mp-mkt-grain"
        >
          <div className="mp-mkt-container">
            <div className="mp-mkt-closing-signal" aria-hidden="true">
              <div
                className="mp-mkt-closing-line"
                style={{
                  transform: `scaleX(${0.35 + closingPulseProgress * 0.65})`,
                }}
              />
              <div className="mp-mkt-closing-node" />
            </div>

            <div className="mp-mkt-closing-grid">
              <div>
                <span
                  className="mp-mkt-mono"
                  style={{ color: "#93c5fd", display: "block", marginBottom: "0.85rem" }}
                >
                  Contact · The signal finds its person
                </span>
                <h2
                  id="closing-heading"
                  className="mp-mkt-display-h2"
                  style={{ fontSize: "clamp(2.8rem, 6.8vw, 6.2rem)" }}
                >
                  Let’s connect your line.
                </h2>
                <p
                  className="mp-mkt-serif-italic"
                  style={{
                    margin: "1.25rem 0 0",
                    fontSize: "1.25rem",
                    color: "var(--mp-text-light-muted)",
                    maxWidth: "42ch",
                  }}
                >
                  Book a live demo with the Mpange team, discuss your business phone numbers and IVR
                  setup, or sign in to your organization’s existing workspace.
                </p>
                <div style={{ marginTop: "1.5rem" }}>
                  <Link
                    to="/login"
                    className="mp-mkt-nav-cta"
                    style={{ color: "var(--mp-text-light)" }}
                  >
                    Sign in to existing workspace →
                  </Link>
                </div>
              </div>

              <div>
                <div
                  style={{
                    borderTop: "1px solid var(--mp-line-light)",
                    paddingTop: "1.25rem",
                    marginBottom: "1.5rem",
                  }}
                >
                  <div
                    className="mp-mkt-mono"
                    style={{ color: "var(--mp-text-light-muted)", marginBottom: "0.5rem" }}
                  >
                    Speak with the Mpange team
                  </div>
                  <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--mp-text-light)" }}>
                    Request a workspace walkthrough covering inbound/outbound voice, IVR menus,
                    support tickets, role permissions, and a tailored quote for your organization.
                  </p>
                </div>
                <Link
                  to="/register"
                  className="mp-mkt-btn-accent"
                  style={{ width: "100%", justifyContent: "space-between", height: "54px" }}
                >
                  <span>Book a demo</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* DEEP INK FOOTER */}
      <footer className="mp-mkt-footer">
        <div className="mp-mkt-footer-watermark" aria-hidden="true">
          M
        </div>
        <div className="mp-mkt-container" style={{ position: "relative", zIndex: 1 }}>
          <div className="mp-mkt-footer-top">
            <a
              href="#hero"
              className="mp-mkt-brand"
              style={{ color: "var(--mp-text-light)" }}
              aria-label="Mpange Call Center top"
            >
              <MpangeBrandMark size={22} tone="light" />
            </a>

            <div className="mp-mkt-footer-links">
              {NAV_ITEMS.map((item) => (
                <a key={item.href} href={item.href} className="mp-mkt-footer-link">
                  {item.label}
                </a>
              ))}
              <Link to="/login" className="mp-mkt-footer-link">
                Sign in
              </Link>
              <Link to="/register" className="mp-mkt-footer-link">
                Book a demo
              </Link>
            </div>

            <span className="mp-mkt-mono" style={{ color: "var(--mp-text-light-muted)" }}>
              Dar es Salaam · East Africa
            </span>
          </div>

          <div className="mp-mkt-footer-bottom">
            <span className="mp-mkt-mono">© 2026 Mpange Technology Solution Ltd</span>
            <span className="mp-mkt-mono">Built by Mpange.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
