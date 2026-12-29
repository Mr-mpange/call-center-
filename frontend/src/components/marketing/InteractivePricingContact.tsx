import React, { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { SectionWatermark } from "./SectionWatermark";

export type QuoteScope = {
  seats: string;
  numbers: string;
  orgMode: string;
  modules: string[];
};

export const DEFAULT_QUOTE_SCOPE: QuoteScope = {
  seats: "6–20 operators",
  numbers: "3–10 business numbers",
  orgMode: "Single organization",
  modules: ["Voice & IVR Routing", "Support Workspace & Tickets", "Reporting & Analytics"],
};

const SEAT_OPTIONS = [
  "1–5 operators",
  "6–20 operators",
  "21–50 operators",
  "50+ operators",
] as const;

const NUMBER_OPTIONS = [
  "1–2 business numbers",
  "3–10 business numbers",
  "10+ business numbers",
] as const;

const ORG_OPTIONS = ["Single organization", "Multi-tenant / Group"] as const;

const MODULE_OPTIONS = [
  {
    id: "Voice & IVR Routing",
    note: "Inbound/outbound calling, greetings, IVR menus, agent routing",
  },
  {
    id: "Support Workspace & Tickets",
    note: "Contacts, conversation history, ticket escalation, queues",
  },
  {
    id: "Reporting & Analytics",
    note: "Call activity, agent workloads, verified workspace records",
  },
  {
    id: "AI Emerging Preview (Kiswahili)",
    note: "Emerging capability — NileAGI API-tested; live AI call routing under verification",
  },
] as const;

/* --------------------------------------------------------------------------
   Illustrative package estimate.
   The repository contains NO approved plan rates (billing invoices are per-tenant
   usage records, and platform plan names carry no prices). Every figure below is
   an ILLUSTRATIVE placeholder in TZS, labelled as such in the UI, and lives in this
   single object so approved rates can be swapped in later.
   -------------------------------------------------------------------------- */
export const ILLUSTRATIVE_RATES = {
  currency: "TZS",
  illustrative: true,
  seats: {
    "1–5 operators": 120_000,
    "6–20 operators": 360_000,
    "21–50 operators": 780_000,
    "50+ operators": null,
  } as Record<string, number | null>,
  numbers: {
    "1–2 business numbers": 30_000,
    "3–10 business numbers": 90_000,
    "10+ business numbers": 180_000,
  } as Record<string, number | null>,
  structure: {
    "Single organization": 0,
    "Multi-tenant / Group": 250_000,
  } as Record<string, number | null>,
  modules: {
    "Voice & IVR Routing": 0,
    "Support Workspace & Tickets": 60_000,
    "Reporting & Analytics": 40_000,
    "AI Emerging Preview (Kiswahili)": 80_000,
  } as Record<string, number | null>,
  /** Annual billing shows 12 months at the price of this many months. */
  annualMonthsCharged: 10,
} as const;

export type PackageEstimate = {
  tier: string;
  custom: boolean;
  lines: { label: string; detail: string; amount: number | null }[];
  monthly: number | null;
  annual: number | null;
};

export function estimatePackage(scope: QuoteScope): PackageEstimate {
  const seatRate = ILLUSTRATIVE_RATES.seats[scope.seats] ?? null;
  const numberRate = ILLUSTRATIVE_RATES.numbers[scope.numbers] ?? null;
  const structureRate = ILLUSTRATIVE_RATES.structure[scope.orgMode] ?? null;
  const custom = scope.seats.startsWith("50+") || seatRate === null;
  const multi = scope.orgMode === "Multi-tenant / Group";

  let tier = "Starter Desk";
  if (custom) tier = "Custom Enterprise";
  else if (multi || scope.seats.startsWith("21")) tier = "Enterprise Multi-Tenant";
  else if (scope.seats.startsWith("6")) tier = "Growth Operations";

  const lines: PackageEstimate["lines"] = [
    { label: "Operator seats", detail: scope.seats, amount: seatRate },
    { label: "Business phone numbers", detail: scope.numbers, amount: numberRate },
    { label: "Workspace structure", detail: scope.orgMode, amount: structureRate },
    ...scope.modules.map((m) => ({
      label: "Module",
      detail: m,
      amount: ILLUSTRATIVE_RATES.modules[m] ?? 0,
    })),
  ];

  if (custom) return { tier, custom: true, lines, monthly: null, annual: null };

  const monthly = lines.reduce((sum, l) => sum + (l.amount ?? 0), 0);
  const annual = monthly * ILLUSTRATIVE_RATES.annualMonthsCharged;
  return { tier, custom: false, lines, monthly, annual };
}

export function formatTzs(amount: number): string {
  return `${ILLUSTRATIVE_RATES.currency} ${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatPackageSummary(scope: QuoteScope): string {
  const est = estimatePackage(scope);
  const amount =
    est.custom || est.monthly === null
      ? "Custom quote"
      : `${formatTzs(est.monthly)}/month illustrative estimate`;
  return `${est.tier} · ${amount} · ${formatQuoteScopeSummary(scope)}`;
}

export function formatQuoteScopeSummary(scope: QuoteScope): string {
  const mods = scope.modules.length > 0 ? scope.modules.join(", ") : "Core workspace";
  return `${scope.seats} · ${scope.numbers} · ${scope.orgMode} · Modules: ${mods}`;
}

export function InteractivePricingSection({
  scope,
  onChangeScope,
  onSendToContact,
}: {
  scope: QuoteScope;
  onChangeScope: (next: QuoteScope) => void;
  onSendToContact: () => void;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [motionReady, setMotionReady] = useState(false);
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const estimate = estimatePackage(scope);

  useEffect(() => {
    // Only hide content for the entrance reveal after hydration, so no-JS renders stay visible.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setMotionReady(true);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function toggleModule(mod: string) {
    const exists = scope.modules.includes(mod);
    const nextModules = exists ? scope.modules.filter((m) => m !== mod) : [...scope.modules, mod];
    onChangeScope({
      ...scope,
      modules: nextModules.length > 0 ? nextModules : [mod],
    });
  }

  function persistQuoteIntent() {
    try {
      window.sessionStorage.setItem(
        "mpange.marketing.quoteScope",
        JSON.stringify({
          ...scope,
          summary: formatQuoteScopeSummary(scope),
          packageSummary: formatPackageSummary(scope),
          packageTier: estimate.tier,
          billing,
          estimatedMonthly: estimate.monthly,
          estimatedAnnual: estimate.annual,
          estimateIllustrative: true,
          savedAt: new Date().toISOString(),
        }),
      );
    } catch {
      // ignore storage unavailability
    }
  }

  return (
    <section
      ref={sectionRef}
      id="pricing"
      aria-labelledby="pricing-heading"
      className={`mp-mkt-paper-section mp-mkt-reveal-section mp-mkt-watermark-host ${revealed ? "is-revealed" : ""}`}
    >
      <SectionWatermark word="Pricing" tone="light" />
      <div className="mp-mkt-container">
        <div className="mp-mkt-pricing-head">
          <div>
            <span className="mp-mkt-mono" style={{ color: "var(--mp-blue)" }}>
              05 / PRICING &amp; ROLLOUT SCOPE
            </span>
            <h2
              id="pricing-heading"
              className="mp-mkt-display-h2"
              style={{ marginTop: "0.75rem", color: "var(--mp-text-dark)" }}
            >
              Tailored to your{" "}
              <span className="mp-mkt-serif-italic" style={{ fontWeight: 400 }}>
                operations.
              </span>
            </h2>
          </div>

          <p className="mp-mkt-pricing-lead">
            Mpange Call Center does not publish fixed public plan rates. Configure your expected
            team size, phone numbers, and workspace modules below to request an accurate quote or
            walk through your setup directly with our team.
          </p>
        </div>

        <div className="mp-mkt-pricing-interactive-grid">
          {/* Left column: Interactive Scope Builder */}
          <div className="mp-mkt-scope-builder">
            <div className="mp-mkt-scope-group">
              <div className="mp-mkt-scope-label-row">
                <span className="mp-mkt-mono" style={{ color: "var(--mp-blue)" }}>
                  01 / OPERATOR SEATS
                </span>
                <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                  {scope.seats}
                </span>
              </div>
              <div className="mp-mkt-choice-row" role="group" aria-label="Operator seats">
                {SEAT_OPTIONS.map((opt) => {
                  const active = scope.seats === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChangeScope({ ...scope, seats: opt })}
                      className={`mp-mkt-choice-btn ${active ? "is-active" : ""}`}
                      aria-pressed={active}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mp-mkt-scope-group">
              <div className="mp-mkt-scope-label-row">
                <span className="mp-mkt-mono" style={{ color: "var(--mp-blue)" }}>
                  02 / BUSINESS PHONE NUMBERS
                </span>
                <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                  {scope.numbers}
                </span>
              </div>
              <div className="mp-mkt-choice-row" role="group" aria-label="Business phone numbers">
                {NUMBER_OPTIONS.map((opt) => {
                  const active = scope.numbers === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChangeScope({ ...scope, numbers: opt })}
                      className={`mp-mkt-choice-btn ${active ? "is-active" : ""}`}
                      aria-pressed={active}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mp-mkt-scope-group">
              <div className="mp-mkt-scope-label-row">
                <span className="mp-mkt-mono" style={{ color: "var(--mp-blue)" }}>
                  03 / WORKSPACE STRUCTURE
                </span>
                <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                  {scope.orgMode}
                </span>
              </div>
              <div className="mp-mkt-choice-row" role="group" aria-label="Workspace structure">
                {ORG_OPTIONS.map((opt) => {
                  const active = scope.orgMode === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChangeScope({ ...scope, orgMode: opt })}
                      className={`mp-mkt-choice-btn ${active ? "is-active" : ""}`}
                      aria-pressed={active}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mp-mkt-scope-group">
              <div className="mp-mkt-scope-label-row">
                <span className="mp-mkt-mono" style={{ color: "var(--mp-blue)" }}>
                  04 / CAPABILITY MODULES
                </span>
                <span className="mp-mkt-mono" style={{ color: "var(--mp-text-dark-muted)" }}>
                  {scope.modules.length} SELECTED
                </span>
              </div>
              <div className="mp-mkt-module-grid">
                {MODULE_OPTIONS.map((mod) => {
                  const active = scope.modules.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => toggleModule(mod.id)}
                      className={`mp-mkt-module-btn ${active ? "is-active" : ""}`}
                      aria-pressed={active}
                    >
                      <span className="mp-mkt-module-top">
                        <strong>{mod.id}</strong>
                        <span className="mp-mkt-module-check" aria-hidden="true">
                          {active ? "✓" : "+"}
                        </span>
                      </span>
                      <span className="mp-mkt-module-note">{mod.note}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: Live package card */}
          <aside className="mp-mkt-quote-summary" aria-live="polite">
            <div className="mp-mkt-quote-card mp-mkt-package-card">
              <div className="mp-mkt-quote-top">
                <div className="mp-mkt-package-top-row">
                  <span className="mp-mkt-mono" style={{ color: "var(--mp-blue-bright)" }}>
                    Your package
                  </span>
                  <div className="mp-mkt-billing-toggle" role="group" aria-label="Billing period">
                    <button
                      type="button"
                      className={billing === "monthly" ? "is-active" : ""}
                      aria-pressed={billing === "monthly"}
                      onClick={() => setBilling("monthly")}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      className={billing === "annual" ? "is-active" : ""}
                      aria-pressed={billing === "annual"}
                      onClick={() => setBilling("annual")}
                    >
                      Annual
                    </button>
                  </div>
                </div>
                <h3 className="mp-mkt-quote-title mp-mkt-package-tier" data-testid="package-tier">
                  {estimate.tier}
                </h3>

                <div className="mp-mkt-package-amount-block">
                  <span className="mp-mkt-mono mp-mkt-package-flag">
                    Estimated {billing} package · Illustrative
                  </span>
                  {estimate.custom || estimate.monthly === null ? (
                    <p className="mp-mkt-package-amount" data-testid="package-amount">
                      Custom quote
                    </p>
                  ) : (
                    <p className="mp-mkt-package-amount" data-testid="package-amount">
                      <span className="mp-mkt-package-currency">TZS</span>
                      {(billing === "monthly"
                        ? estimate.monthly
                        : (estimate.annual ?? 0)
                      ).toLocaleString("en-US")}
                      <span className="mp-mkt-package-period">
                        /{billing === "monthly" ? "month" : "year"}
                      </span>
                    </p>
                  )}
                  <p className="mp-mkt-package-note">
                    {estimate.custom
                      ? "Teams above 50 operators are scoped individually with our team."
                      : billing === "annual"
                        ? `12 months for the price of ${ILLUSTRATIVE_RATES.annualMonthsCharged} · ${formatTzs(estimate.monthly ?? 0)}/month`
                        : "Illustrative estimate — final approved pricing confirmed on onboarding."}
                  </p>
                  {!estimate.custom && billing === "annual" && (
                    <p className="mp-mkt-package-note">
                      Illustrative estimate — final approved pricing confirmed on onboarding.
                    </p>
                  )}
                </div>
              </div>

              <ul className="mp-mkt-package-lines" aria-label="Package breakdown">
                {estimate.lines.map((line, i) => (
                  <li key={`${line.label}-${line.detail}-${i}`}>
                    <span className="mp-mkt-package-line-text">
                      <span className="mp-mkt-package-line-label">{line.label}</span>
                      <span className="mp-mkt-package-line-detail">{line.detail}</span>
                    </span>
                    <span className="mp-mkt-package-line-amount">
                      {line.amount === null
                        ? "Custom"
                        : line.amount === 0
                          ? "Included"
                          : formatTzs(
                              billing === "annual"
                                ? line.amount * ILLUSTRATIVE_RATES.annualMonthsCharged
                                : line.amount,
                            )}
                    </span>
                  </li>
                ))}
                {!estimate.custom && estimate.monthly !== null && (
                  <li className="mp-mkt-package-total">
                    <span className="mp-mkt-package-line-text">
                      <span className="mp-mkt-package-line-label">
                        {billing === "annual" ? "Annual total" : "Monthly total"}
                      </span>
                    </span>
                    <span className="mp-mkt-package-line-amount">
                      {formatTzs(billing === "annual" ? (estimate.annual ?? 0) : estimate.monthly)}
                    </span>
                  </li>
                )}
              </ul>

              <div className="mp-mkt-quote-actions">
                <button
                  type="button"
                  onClick={() => {
                    persistQuoteIntent();
                    onSendToContact();
                  }}
                  className="mp-mkt-btn-accent"
                  style={{ width: "100%" }}
                >
                  <span>Send scope to Contact form</span>
                  <span aria-hidden="true">↓</span>
                </button>

                <Link
                  to="/register"
                  onClick={persistQuoteIntent}
                  className="mp-mkt-btn-outline-light"
                  style={{ width: "100%" }}
                >
                  <span>Book a demo directly</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   Ventra-inspired Dark Interactive Contact Section ("Let's begin.")
   Minimal bottom-bordered fields, live synced Quote Scope from Pricing,
   real validation, sessionStorage persistence, and direct /register handoff.
   ========================================================================== */

type ContactFormState = {
  name: string;
  email: string;
  company: string;
  inquiryType: string;
  message: string;
};

type SubmittedRecord = ContactFormState & {
  referenceId: string;
  scopeSummary: string;
  submittedAt: string;
};

export function InteractiveContactSection({
  scope,
  scopeSyncedCount,
}: {
  scope: QuoteScope;
  scopeSyncedCount: number;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [includeScope, setIncludeScope] = useState(false);
  const [form, setForm] = useState<ContactFormState>({
    name: "",
    email: "",
    company: "",
    inquiryType: "Book a live product demo",
    message: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedRecord | null>(null);
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    // Only hide content for the entrance reveal after hydration, so no-JS renders stay visible.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setMotionReady(true);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // When user clicks "Send scope to Contact form" in Pricing, sync scope into Contact
  useEffect(() => {
    if (scopeSyncedCount === 0) return;
    const summary = formatQuoteScopeSummary(scope);
    setIncludeScope(true);
    setSubmitted(null);
    setForm((prev) => ({
      ...prev,
      inquiryType: "Request a tailored quote",
      message: `Requested package: ${formatPackageSummary(scope)}.

Please share onboarding steps and a quote for our team.`,
    }));
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 450);
  }, [scope, scopeSyncedCount]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedCompany = form.company.trim();
    const trimmedMessage = form.message.trim();

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid work email address.");
      return;
    }
    if (trimmedCompany.length < 2) {
      setError("Please enter your company or organization name.");
      return;
    }
    if (trimmedMessage.length < 8) {
      setError("Please tell us briefly about your call center setup or goals.");
      return;
    }

    setError(null);
    setSubmitting(true);

    const record: SubmittedRecord = {
      name: trimmedName,
      email: trimmedEmail,
      company: trimmedCompany,
      inquiryType: form.inquiryType,
      message: trimmedMessage,
      referenceId: `MP-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      scopeSummary: includeScope ? formatPackageSummary(scope) : "Standard walkthrough",
      submittedAt: new Date().toISOString(),
    };

    try {
      window.sessionStorage.setItem("mpange.marketing.inquiry", JSON.stringify(record));
    } catch {
      // ignore storage unavailability
    }

    window.setTimeout(() => {
      setSubmitting(false);
      setSubmitted(record);
    }, 260);
  }

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="closing-heading"
      className={`mp-mkt-vc mp-mkt-watermark-host ${motionReady ? "mp-mkt-vc--motion" : ""} ${revealed ? "is-revealed" : ""}`}
    >
      <SectionWatermark word="Contact" tone="dark" />
      <div className="mp-mkt-vc-inner">
        <div className="mp-mkt-vc-reveal mp-mkt-vc-reveal--head" style={{ transitionDelay: "0ms" }}>
          <p className="mp-mkt-vc-eyebrow">Start the conversation</p>
        </div>

        <div
          className="mp-mkt-vc-reveal mp-mkt-vc-reveal--head"
          style={{ transitionDelay: "90ms" }}
        >
          <h2 id="closing-heading" className="mp-mkt-vc-h2">
            Let’s begin.
          </h2>
        </div>

        <div className="mp-mkt-vc-grid">
          {/* Left column — Ventra contact layout, Mpange content */}
          <div
            className="mp-mkt-vc-left mp-mkt-vc-reveal mp-mkt-vc-reveal--head"
            style={{ transitionDelay: "180ms" }}
          >
            <p className="mp-mkt-vc-lead">
              Tell us about your call center setup — or skip the form and book a demo to create your
              organization workspace directly.
            </p>

            {includeScope && (
              <div className="mp-mkt-vc-scope">
                <div className="mp-mkt-vc-scope-top">
                  <span className="mp-mkt-vc-eyebrow">Attached quote scope</span>
                  <button
                    type="button"
                    className="mp-mkt-vc-scope-remove"
                    onClick={() => setIncludeScope(false)}
                  >
                    Remove
                  </button>
                </div>
                <p>{formatPackageSummary(scope)}</p>
              </div>
            )}

            <div className="mp-mkt-vc-links">
              <Link to="/register" className="mp-mkt-vc-link-primary">
                Book a demo →
              </Link>
              <Link to="/login" className="mp-mkt-vc-link-secondary">
                Sign in to your existing workspace&nbsp;→
              </Link>
              <a href="#pricing" className="mp-mkt-vc-link-secondary">
                Build a quote scope in Pricing&nbsp;↑
              </a>
            </div>
          </div>

          {/* Right column — form */}
          <div className="mp-mkt-vc-right">
            {submitted ? (
              <div
                className="mp-mkt-vc-confirmed mp-mkt-vc-reveal mp-mkt-vc-reveal--field"
                role="status"
                aria-live="polite"
              >
                <p className="mp-mkt-vc-eyebrow">Inquiry prepared · Ref {submitted.referenceId}</p>
                <h3 className="mp-mkt-vc-confirmed-h3">
                  Ready for your Mpange walkthrough, {submitted.name}.
                </h3>
                <p className="mp-mkt-vc-confirmed-copy">
                  Your details for <strong>{submitted.company}</strong> are saved for this browser
                  session. Nothing has been sent to our team yet — continue to workspace
                  registration to book your demo or set up your organization.
                </p>

                <dl className="mp-mkt-vc-confirmed-dl">
                  <div>
                    <dt>Email</dt>
                    <dd>{submitted.email}</dd>
                  </div>
                  <div>
                    <dt>Request</dt>
                    <dd>{submitted.inquiryType}</dd>
                  </div>
                  <div>
                    <dt>Scope</dt>
                    <dd>{submitted.scopeSummary}</dd>
                  </div>
                </dl>

                <div className="mp-mkt-vc-confirmed-actions">
                  <Link to="/register" className="mp-mkt-vc-submit">
                    <span>Continue to workspace setup</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <button
                    type="button"
                    className="mp-mkt-vc-edit"
                    onClick={() => setSubmitted(null)}
                  >
                    Edit inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form className="mp-mkt-vc-form" onSubmit={handleSubmit} noValidate>
                <div
                  className="mp-mkt-vc-reveal mp-mkt-vc-reveal--field"
                  style={{ transitionDelay: "120ms" }}
                >
                  <label htmlFor="mp-contact-name" className="mp-mkt-sr-only">
                    Your name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="mp-contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => {
                      setError(null);
                      setForm({ ...form, name: e.target.value });
                    }}
                    className="mp-mkt-vc-input"
                  />
                </div>

                <div
                  className="mp-mkt-vc-reveal mp-mkt-vc-reveal--field"
                  style={{ transitionDelay: "180ms" }}
                >
                  <label htmlFor="mp-contact-email" className="mp-mkt-sr-only">
                    Work email
                  </label>
                  <input
                    id="mp-contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="Work email address"
                    value={form.email}
                    onChange={(e) => {
                      setError(null);
                      setForm({ ...form, email: e.target.value });
                    }}
                    className="mp-mkt-vc-input"
                  />
                </div>

                <div
                  className="mp-mkt-vc-reveal mp-mkt-vc-reveal--field"
                  style={{ transitionDelay: "240ms" }}
                >
                  <label htmlFor="mp-contact-company" className="mp-mkt-sr-only">
                    Company or organization name
                  </label>
                  <input
                    id="mp-contact-company"
                    name="company"
                    type="text"
                    required
                    autoComplete="organization"
                    placeholder="Company / Organization name"
                    value={form.company}
                    onChange={(e) => {
                      setError(null);
                      setForm({ ...form, company: e.target.value });
                    }}
                    className="mp-mkt-vc-input"
                  />
                </div>

                <div
                  className="mp-mkt-vc-reveal mp-mkt-vc-reveal--field"
                  style={{ transitionDelay: "300ms" }}
                >
                  <label htmlFor="mp-contact-type" className="mp-mkt-sr-only">
                    Inquiry type
                  </label>
                  <select
                    id="mp-contact-type"
                    name="inquiryType"
                    value={form.inquiryType}
                    onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}
                    className="mp-mkt-vc-input mp-mkt-vc-select"
                  >
                    <option value="Book a live product demo">Book a live product demo</option>
                    <option value="Request a tailored quote">Request a tailored quote</option>
                    <option value="Multi-tenant / Platform deployment">
                      Multi-tenant / Platform deployment
                    </option>
                    <option value="Business phone numbers & IVR setup">
                      Business phone numbers &amp; IVR setup
                    </option>
                  </select>
                </div>

                <div
                  className="mp-mkt-vc-reveal mp-mkt-vc-reveal--field"
                  style={{ transitionDelay: "360ms" }}
                >
                  <label htmlFor="mp-contact-message" className="mp-mkt-sr-only">
                    Tell us about your call center setup
                  </label>
                  <textarea
                    id="mp-contact-message"
                    name="message"
                    rows={4}
                    required
                    placeholder="Tell us about your call volume, team size, and support workflows"
                    value={form.message}
                    onChange={(e) => {
                      setError(null);
                      setForm({ ...form, message: e.target.value });
                    }}
                    className="mp-mkt-vc-input mp-mkt-vc-textarea"
                  />
                </div>

                {error && (
                  <p className="mp-mkt-vc-error" role="alert">
                    {error}
                  </p>
                )}

                <div
                  className="mp-mkt-vc-reveal mp-mkt-vc-reveal--field"
                  style={{ transitionDelay: "420ms" }}
                >
                  <button type="submit" disabled={submitting} className="mp-mkt-vc-submit">
                    <span>{submitting ? "Preparing request..." : "Request demo & quote"}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
