import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { apiPost } from "@/lib/api";
import { landingPathForRole } from "@/lib/navigation";
import { MpangeBrandMark } from "@/components/marketing/MpangeBrandMark";
import "./marketing/mpange-auth.css";

export type AuthMode = "signin" | "register";

type SavedScope = {
  source: "pricing" | "contact";
  summary: string;
  name?: string | undefined;
  email?: string | undefined;
  company?: string | undefined;
};

function readSavedScope(): SavedScope | null {
  try {
    const inquiryRaw = window.sessionStorage.getItem("mpange.marketing.inquiry");
    if (inquiryRaw) {
      const inquiry = JSON.parse(inquiryRaw) as {
        name?: string | undefined;
        email?: string | undefined;
        company?: string | undefined;
        scopeSummary?: string;
      };
      if (inquiry && (inquiry.email || inquiry.company)) {
        return {
          source: "contact",
          summary: inquiry.scopeSummary || "Demo request prepared in Contact",
          name: inquiry.name,
          email: inquiry.email,
          company: inquiry.company,
        };
      }
    }
    const scopeRaw = window.sessionStorage.getItem("mpange.marketing.quoteScope");
    if (scopeRaw) {
      const scope = JSON.parse(scopeRaw) as { summary?: string; packageSummary?: string };
      const summary = scope?.packageSummary || scope?.summary;
      if (summary) return { source: "pricing", summary };
    }
  } catch {
    // ignore unreadable or unavailable storage
  }
  return null;
}

export function AuthPage({ initialMode = "signin" }: { initialMode?: AuthMode } = {}) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState<{ password?: boolean; confirm?: boolean }>({});
  const [message, setMessage] = useState("");
  const [messageKind, setMessageKind] = useState<"error" | "success" | "info">("info");
  const [submitting, setSubmitting] = useState(false);
  const [savedScope, setSavedScope] = useState<SavedScope | null>(null);
  const navigate = useNavigate();
  const isRegister = mode === "register";

  // Surface a saved Pricing/Contact scope on the registration view only.
  useEffect(() => {
    if (initialMode !== "register") return;
    const saved = readSavedScope();
    if (!saved) return;
    setSavedScope(saved);
    if (saved.name) setName((current) => (current ? current : (saved.name ?? "")));
    if (saved.email) setEmail((current) => (current ? current : (saved.email ?? "")));
  }, [initialMode]);

  function switchMode(next: AuthMode) {
    setMode(next);
    setMessage("");
    setVisible({});
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isRegister && password !== confirm) {
      setMessage("Your passwords do not match.");
      setMessageKind("error");
      return;
    }
    setSubmitting(true);
    try {
      const response = await apiPost<{ token: string; user: unknown }>(
        isRegister ? "auth/register" : "auth/login",
        { name, email, password },
      );
      window.localStorage.setItem("mpange.auth.token", response.token);
      window.localStorage.setItem("mpange.auth.user", JSON.stringify(response.user));
      window.dispatchEvent(new Event("mpange:auth-ready"));
      setMessage(
        isRegister
          ? "Account created. Opening your workspace…"
          : "Signed in. Opening your workspace…",
      );
      setMessageKind("success");
      const role =
        typeof response.user === "object" && response.user !== null && "role" in response.user
          ? String((response.user as { role?: unknown }).role ?? "")
          : "";
      await navigate({ to: landingPathForRole(role) });
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Unable to connect to the backend.");
      setMessageKind("error");
    } finally {
      setSubmitting(false);
    }
  }

  function togglePassword(field: "password" | "confirm") {
    setVisible((current) => ({ ...current, [field]: !current[field] }));
  }

  const showScope = isRegister && initialMode === "register" && savedScope !== null;

  return (
    <main className={`mp-auth-root${isRegister ? " is-register" : ""}`}>
      <aside className="mp-auth-aside" aria-label="Mpange Call Center">
        <div className="mp-auth-aside-grid" aria-hidden="true" />
        <Link to="/" className="mp-auth-brand" aria-label="Mpange Call Center home">
          <MpangeBrandMark size={38} tone="light" />
          <span className="mp-auth-brand-name">
            Mpange<small>CALL CENTER</small>
          </span>
        </Link>

        <div className="mp-auth-aside-body mp-auth-rise">
          <span className="mp-auth-mono">
            {isRegister ? "Start your workspace" : "Operator workspace"}
          </span>
          <h2 className="mp-auth-aside-title">
            Every customer conversation, <em>one place.</em>
          </h2>
          <p className="mp-auth-aside-copy">
            {isRegister
              ? "Set up your organization workspace to manage calls, customer history, and follow-ups from one place."
              : "Sign in to handle conversations, record outcomes, and keep every follow-up on track."}
          </p>
          <ol className="mp-auth-steps">
            <li>
              <span>01</span>
              <span>Incoming calls greeted and routed through your IVR</span>
            </li>
            <li>
              <span>02</span>
              <span>Agents work from one customer history and ticket queue</span>
            </li>
            <li>
              <span>03</span>
              <span>Every outcome recorded for follow-up and reporting</span>
            </li>
          </ol>
        </div>

        <div className="mp-auth-aside-foot mp-auth-mono">
          <span>© 2026 Mpange Call Center</span>
          <span>Built for African businesses</span>
        </div>
      </aside>

      <section className="mp-auth-main" aria-label="Account access form">
        <div className="mp-auth-topbar">
          <Link to="/" className="mp-auth-mobile-brand" aria-label="Mpange Call Center home">
            <MpangeBrandMark size={30} tone="dark" />
            <span className="mp-auth-brand-name">
              Mpange<small>CALL CENTER</small>
            </span>
          </Link>
          <Link to="/" className="mp-auth-back mp-auth-mono" style={{ marginLeft: "auto" }}>
            ← Back to home
          </Link>
        </div>

        <div className="mp-auth-form-wrap mp-auth-rise mp-auth-rise--late">
          <span className="mp-auth-mono mp-auth-eyebrow">
            {isRegister ? "Create account" : "Account access"}
          </span>
          <h1 className="mp-auth-title">
            {isRegister ? (
              <>
                Create your <em>account.</em>
              </>
            ) : (
              <>
                Welcome <em>back.</em>
              </>
            )}
          </h1>
          <p className="mp-auth-subtitle">
            {isRegister
              ? "Join the Mpange workspace and make every customer interaction count."
              : "Sign in to your account to continue supporting every conversation."}
          </p>

          <div className="mp-auth-tabs" role="tablist" aria-label="Account access">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              onClick={() => switchMode("signin")}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => switchMode("register")}
            >
              Register
            </button>
          </div>

          {showScope && savedScope && (
            <div className="mp-auth-scope" role="note">
              <div className="mp-auth-scope-top">
                <span className="mp-auth-mono">
                  {savedScope.source === "contact"
                    ? "Your contact request"
                    : "Your quote scope from Pricing"}
                  {savedScope.company ? ` · ${savedScope.company}` : ""}
                </span>
                <button
                  type="button"
                  className="mp-auth-scope-remove"
                  onClick={() => setSavedScope(null)}
                >
                  Remove
                </button>
              </div>
              <p>{savedScope.summary}</p>
            </div>
          )}

          <form onSubmit={submit} className="mp-auth-form">
            {isRegister && (
              <div className="mp-auth-field">
                <label htmlFor="auth-name">Full name</label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mp-auth-input"
                />
              </div>
            )}
            <div className="mp-auth-field">
              <label htmlFor="auth-email">Email address</label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mp-auth-input"
              />
            </div>
            <div className="mp-auth-field">
              <label htmlFor="auth-password">Password</label>
              <div className="mp-auth-relative">
                <input
                  id="auth-password"
                  name="password"
                  type={visible.password ? "text" : "password"}
                  minLength={8}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mp-auth-input"
                />
                <button
                  className="mp-auth-show"
                  type="button"
                  onClick={() => togglePassword("password")}
                  aria-label={visible.password ? "Hide password" : "Show password"}
                >
                  {visible.password ? <EyeOff size={15} /> : <Eye size={15} />}
                  <span>{visible.password ? "Hide" : "Show"}</span>
                </button>
              </div>
            </div>
            {isRegister && (
              <div className="mp-auth-field">
                <label htmlFor="auth-confirm">Confirm password</label>
                <div className="mp-auth-relative">
                  <input
                    id="auth-confirm"
                    name="confirm"
                    type={visible.confirm ? "text" : "password"}
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Confirm your password"
                    required
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    className="mp-auth-input"
                  />
                  <button
                    className="mp-auth-show"
                    type="button"
                    onClick={() => togglePassword("confirm")}
                    aria-label={visible.confirm ? "Hide confirm password" : "Show confirm password"}
                  >
                    {visible.confirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    <span>{visible.confirm ? "Hide" : "Show"}</span>
                  </button>
                </div>
              </div>
            )}
            {!isRegister && (
              <div className="mp-auth-line">
                <label>
                  <input type="checkbox" defaultChecked /> Remember me
                </label>
                <button
                  className="mp-auth-link"
                  type="button"
                  onClick={() => {
                    setMessage(
                      "Password recovery is unavailable because no authentication service is connected.",
                    );
                    setMessageKind("info");
                  }}
                >
                  Forgot password?
                </button>
              </div>
            )}
            <button className="mp-auth-submit" type="submit" disabled={submitting}>
              <span>
                {submitting
                  ? isRegister
                    ? "Creating account…"
                    : "Signing in…"
                  : isRegister
                    ? "Create Mpange account"
                    : "Sign in to Mpange"}
              </span>
              <ArrowRight size={16} aria-hidden="true" className="mp-auth-arrow" />
            </button>
            <div
              className={`mp-auth-message${
                message
                  ? messageKind === "error"
                    ? " is-error"
                    : messageKind === "success"
                      ? " is-success"
                      : ""
                  : ""
              }`}
              role="status"
              aria-live="polite"
            >
              {message}
            </div>
          </form>

          <div className="mp-auth-foot">
            <span>{isRegister ? "Already have an account?" : "New to Mpange?"}</span>
            <Link to={isRegister ? "/login" : "/register"} className="mp-auth-switch-link">
              {isRegister ? "Sign in instead →" : "Create an account →"}
            </Link>
          </div>
        </div>

        <footer className="mp-auth-bottom mp-auth-mono">
          © 2026 Mpange Call Center · Designed for better conversations
        </footer>
      </section>
    </main>
  );
}
