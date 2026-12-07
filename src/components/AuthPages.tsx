import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  readPendingProfile,
  retryProfile,
  saveProfile,
  sendPasswordReset,
  signIn,
  signOut,
  signUp,
  updatePassword,
  useAuth,
} from "../lib/auth";
import { UNIVERSITIES, type ProfileInput } from "../lib/db";
import { useUniversityNames } from "../lib/universities";
import { supabaseConfigured } from "../lib/supabase";
import { Link, navigate, paths } from "../router";
import { applyTheme, readTheme, type ThemeName } from "../theme";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

function Logo() {
  return (
    <svg className="auth-logo" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
      <path d="M3 7.5c3.8-1.4 7.8-1.2 11.6.8v17c-3.8-1.9-7.8-2.2-11.6-.8z" fill="currentColor" />
      <path d="M29 7.5c-3.8-1.4-7.8-1.2-11.6.8v17c3.8-1.9 7.8-2.2 11.6-.8z" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeName>(() => readTheme());
  const dark = theme === "dark";
  return (
    <button
      type="button"
      className="auth-theme"
      aria-label={dark ? "Switch to the light theme" : "Switch to the dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      onClick={() => {
        const next: ThemeName = dark ? "light" : "dark";
        applyTheme(next);
        setTheme(next);
      }}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
          </>
        ) : (
          <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
        )}
      </svg>
    </button>
  );
}

/** The left side of every sign-in page: a bright blue canvas with soft shapes, thin lines and dot grids. Decoration only. */
function BrandArt() {
  const dots = (x: number, y: number, cols: number, rows: number) =>
    Array.from({ length: cols * rows }, (_, i) => <circle key={`${x}-${y}-${i}`} cx={x + (i % cols) * 28} cy={y + Math.floor(i / cols) * 28} r="4" />);
  return (
    <svg className="auth-art" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <path d="M-60 -120 L420 360 Q520 460 620 360 L900 80" fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="190" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="-80" y="360" width="560" height="560" rx="150" transform="rotate(45 200 640)" fill="#fff" fillOpacity="0.08" />
      <circle cx="1000" cy="560" r="190" fill="#fff" fillOpacity="0.07" />
      <g fill="none" stroke="#fff" strokeOpacity="0.38" strokeWidth="1.6" strokeLinecap="round">
        <path d="M60 -20 C150 160 160 240 100 270 C40 300 -10 200 -40 160" />
        <path d="M140 -20 C230 200 230 420 200 640" />
        <path d="M290 -20 C250 220 250 420 270 600" />
        <path d="M340 540 C300 360 360 160 410 200 C450 230 420 360 470 470" />
        <path d="M-20 270 C120 420 160 560 150 760" />
      </g>
      <g fill="#fff" fillOpacity="0.55">
        {dots(660, 20, 4, 4)}
        {dots(740, 330, 4, 11)}
      </g>
    </svg>
  );
}

/**
 * Every sign-in, sign-up and account page: a bright decorative panel on the left (hidden on phones) and a white
 * form panel on the right with the logo on top, the fields, and a small footer.
 */
function AuthShell({ eyebrow, title, lede, wide, children }: { eyebrow?: string; title: string; lede?: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="auth-split">
      <aside className="auth-brand" aria-hidden="true">
        <BrandArt />
      </aside>
      <section className={wide ? "auth-main is-wide" : "auth-main"}>
        <div className="auth-topbar">
          <ThemeToggle />
        </div>
        <div className={wide ? "auth-box is-wide" : "auth-box"}>
          <Link to={paths.home()} className="auth-wordmark">
            <Logo />
            <span>Quick Revision</span>
          </Link>
          {eyebrow ? <p className="auth-eyebrow">{eyebrow}</p> : null}
          <h1 className="auth-title">{title}</h1>
          {lede ? <p className="auth-lede">{lede}</p> : null}
          {children}
        </div>
        <p className="auth-foot">© {new Date().getFullYear()} Quick Revision</p>
      </section>
    </main>
  );
}

function Field({
  label,
  hint,
  error,
  aside,
  full,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  /** Something on the right of the label, like "Forgot password?". */
  aside?: ReactNode;
  /** Spans both columns of a two-column form. */
  full?: boolean;
  children: (props: { "aria-invalid"?: boolean; "aria-describedby"?: string; id: string }) => ReactNode;
}) {
  const id = `f-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={full ? "field auth-field is-full" : "field auth-field"}>
      <div className="auth-label-row">
        <label className="field-label" htmlFor={id}>
          {label}
        </label>
        {aside}
      </div>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint ? (
        <span id={`${id}-hint`} className="auth-hint">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${id}-error`} className="auth-field-error">
          {error}
        </span>
      ) : null}
    </div>
  );
}

/** A password box with a Show / Hide button. */
function PasswordInput({
  value,
  onChange,
  autoComplete,
  placeholder,
  fieldProps,
}: {
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  fieldProps: { "aria-invalid"?: boolean; "aria-describedby"?: string; id: string };
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="auth-pass">
      <input
        {...fieldProps}
        className="auth-input"
        type={shown ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
      <button type="button" className="auth-pass-toggle" aria-pressed={shown} aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown((v) => !v)}>
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
}

function FormMessage({ error, success }: { error?: string | null; success?: string | null }) {
  if (error) {
    return (
      <p className="auth-error" role="alert">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p className="auth-success" role="status">
        {success}
      </p>
    );
  }
  return null;
}

/** Shown on the sign-in page when the two env variables are missing, instead of crashing. */
function NotConfigured() {
  return (
    <div className="auth-error" role="alert">
      <p>
        <strong>Sign-in isn't set up yet.</strong> The site needs two settings: <code>VITE_SUPABASE_URL</code> and{" "}
        <code>VITE_SUPABASE_ANON_KEY</code>.
      </p>
      <p>
        Put them in <code>.env.local</code> (see <code>.env.example</code>) or in the Vercel project settings, then restart or redeploy.
      </p>
    </div>
  );
}

/* --------------------------------------------------------------------- sign in */

export function SignInPage({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  if (!supabaseConfigured) {
    return (
      <AuthShell title="Sign in">
        <NotConfigured />
      </AuthShell>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSent(null);
    if (!EMAIL.test(email.trim())) return setError("Please enter a valid email address.");
    if (forgot) {
      setBusy(true);
      const result = await sendPasswordReset(email);
      setBusy(false);
      if (result.ok) setSent(`If ${email.trim()} has an account, a reset link is on its way. Check your inbox (and spam).`);
      else setError(result.error);
      return;
    }
    if (!password) return setError("Please enter your password.");
    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);
    // On success the app redirects to the page the student wanted.
    if (!result.ok) setError(result.error);
  }

  return (
    <AuthShell
      title={forgot ? "Reset your password" : "Welcome back"}
      lede={forgot ? "Enter your email and we'll send you a link to choose a new password." : "Sign in to continue your revision."}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field label="Email">
          {(props) => (
            <input
              {...props}
              className="auth-input"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          )}
        </Field>
        {forgot ? null : (
          <Field label="Password">
            {(props) => <PasswordInput fieldProps={props} autoComplete="current-password" placeholder="Your password" value={password} onChange={setPassword} />}
          </Field>
        )}
        <FormMessage error={error} success={sent} />
        <div className={forgot ? "auth-actions is-single" : "auth-actions"}>
          {forgot ? null : (
            <button
              type="button"
              className="auth-forgot"
              onClick={() => {
                setForgot(true);
                setError(null);
                setSent(null);
              }}
            >
              Forgot password?
            </button>
          )}
          <button type="submit" className="button button-primary auth-submit" disabled={busy}>
            {busy ? (forgot ? "Sending…" : "Signing in…") : forgot ? "Send reset link" : "Sign in"}
          </button>
        </div>
      </form>
      <p className="auth-switch">
        {forgot ? (
          <button
            type="button"
            className="auth-link"
            onClick={() => {
              setForgot(false);
              setError(null);
              setSent(null);
            }}
          >
            ← Back to sign in
          </button>
        ) : (
          <>
            New to Quick Revision?{" "}
            <Link to={paths.signup(next)} className="auth-link">
              Create an account
            </Link>
          </>
        )}
      </p>
    </AuthShell>
  );
}

/* ----------------------------------------------------------- profile fields */

type ProfileErrors = Partial<Record<keyof ProfileInput | "password", string>>;

function validateProfile(input: ProfileInput): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!input.full_name.trim()) errors.full_name = "Please enter your full name.";
  if (!EMAIL.test(input.email.trim())) errors.email = "Please enter a valid email address.";
  if (!input.roll_no.trim()) errors.roll_no = "Please enter your NIAT ID.";
  if (!input.university) errors.university = "Please choose your university.";
  if (!/^(19|20)\d{2}$/.test(input.batch.trim())) errors.batch = "Enter your batch year, e.g. 2025.";
  return errors;
}

function ProfileFields({
  value,
  onChange,
  errors,
  emailLocked,
}: {
  value: ProfileInput;
  onChange: (value: ProfileInput) => void;
  errors: ProfileErrors;
  emailLocked?: boolean;
}) {
  const update = (key: keyof ProfileInput) => (event: { target: { value: string } }) => onChange({ ...value, [key]: event.target.value });
  const universities = useUniversityNames();
  // The list loads from the database: if the default isn't in it, pick the first one that is.
  useEffect(() => {
    if (universities.length && !universities.includes(value.university)) onChange({ ...value, university: universities[0] });
  }, [universities, value, onChange]);
  return (
    <>
      <Field label="Full name" error={errors.full_name}>
        {(props) => <input {...props} className="auth-input" autoComplete="name" placeholder="e.g. Priya Sharma" value={value.full_name} onChange={update("full_name")} maxLength={120} required />}
      </Field>
      <Field label="Email" error={errors.email} hint={emailLocked ? "The email you signed in with." : undefined}>
        {(props) => (
          <input
            {...props}
            className="auth-input"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={value.email}
            onChange={update("email")}
            readOnly={emailLocked}
            required
          />
        )}
      </Field>
      <Field label="NIAT ID" error={errors.roll_no}>
        {(props) => <input {...props} className="auth-input" autoComplete="off" placeholder="Your NIAT ID" value={value.roll_no} onChange={update("roll_no")} maxLength={40} required />}
      </Field>
      <Field label="University" error={errors.university}>
        {(props) => (
          <select {...props} className="auth-input" value={value.university} onChange={update("university")} required>
            {universities.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Batch" error={errors.batch}>
        {(props) => (
          <input
            {...props}
            className="auth-input"
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 2025"
            value={value.batch}
            onChange={(event) => onChange({ ...value, batch: event.target.value.replace(/\D/g, "").slice(0, 4) })}
            maxLength={4}
            required
          />
        )}
      </Field>
    </>
  );
}

const emptyProfile = (): ProfileInput => ({ full_name: "", email: "", roll_no: "", university: UNIVERSITIES[0], batch: "", section: "" });

/* --------------------------------------------------------------------- sign up */

export function SignUpPage({ next }: { next: string }) {
  const [value, setValue] = useState<ProfileInput>(emptyProfile);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmFor, setConfirmFor] = useState<string | null>(null);

  if (!supabaseConfigured) {
    return (
      <AuthShell title="Create your account">
        <NotConfigured />
      </AuthShell>
    );
  }

  if (confirmFor) {
    return (
      <AuthShell eyebrow="Almost done" title="Check your email">
        <p className="auth-success" role="status">
          We sent a confirmation link to <strong>{confirmFor}</strong>. Open it, then sign in. Your profile is saved the first time you sign in.
        </p>
        <p className="actions">
          <Link to={paths.signin(next)} className="button button-primary">
            Go to sign in
          </Link>
        </p>
      </AuthShell>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const found = validateProfile(value);
    if (password.length < MIN_PASSWORD) found.password = `Use at least ${MIN_PASSWORD} characters.`;
    setErrors(found);
    if (Object.keys(found).length) {
      setError("Please fix the highlighted fields.");
      return;
    }
    setBusy(true);
    const result = await signUp(value, password);
    setBusy(false);
    if (!result.ok) setError(result.error);
    else if (result.needsConfirm) setConfirmFor(value.email.trim().toLowerCase());
    // Otherwise the student is signed in: the app saves the profile and opens the page they wanted.
  }

  return (
    <AuthShell wide title="Create your account">
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="auth-grid">
          <ProfileFields value={value} onChange={setValue} errors={errors} />
          <Field label="Password" error={errors.password}>
            {(props) => <PasswordInput fieldProps={props} autoComplete="new-password" placeholder={`Min. ${MIN_PASSWORD} characters`} value={password} onChange={setPassword} />}
          </Field>
        </div>
        <FormMessage error={error} />
        <button type="submit" className="button button-primary auth-submit" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account?{" "}
        <Link to={paths.signin(next)} className="auth-link">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

/* ------------------------------------------------------- one-time profile form */

/** Shown once when a signed-in student has no profile row yet. */
export function ProfilePage() {
  const auth = useAuth();
  const [value, setValue] = useState<ProfileInput>(() => {
    const pending = readPendingProfile();
    const email = auth.user?.email ?? "";
    const base = pending && pending.email.toLowerCase() === email.toLowerCase() ? pending : emptyProfile();
    const metaName = (auth.user?.user_metadata?.full_name as string | undefined) ?? "";
    return { ...base, email, full_name: base.full_name || metaName };
  });
  const [errors, setErrors] = useState<ProfileErrors>(() =>
    auth.profileError && /NIAT ID/.test(auth.profileError) ? { roll_no: "Check your NIAT ID." } : {},
  );
  const [error, setError] = useState<string | null>(auth.profileError);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const found = validateProfile(value);
    setErrors(found);
    if (Object.keys(found).length) {
      setError("Please fix the highlighted fields.");
      return;
    }
    setBusy(true);
    const result = await saveProfile(value);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      if (/NIAT ID/.test(result.error)) setErrors({ roll_no: "Check your NIAT ID." });
    }
  }

  return (
    <AuthShell wide eyebrow="One last step" title="Complete your profile" lede="We need a few details before you start. You only do this once.">
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="auth-grid">
          <ProfileFields value={value} onChange={setValue} errors={errors} emailLocked />
        </div>
        <FormMessage error={error} />
        <button type="submit" className="button button-primary auth-submit" disabled={busy}>
          {busy ? "Saving…" : "Save and continue"}
        </button>
      </form>
      <p className="auth-switch">
        Not you?{" "}
        <button type="button" className="auth-link" onClick={() => void signOut()}>
          Sign out
        </button>
      </p>
    </AuthShell>
  );
}

/** The profile couldn't be loaded (usually no internet). */
export function ProfileErrorPage() {
  const auth = useAuth();
  return (
    <AuthShell title="We couldn't load your account">
      <FormMessage error={auth.profileError ?? "Something went wrong."} />
      <p className="actions">
        <button type="button" className="button button-primary" onClick={() => void retryProfile()}>
          Try again
        </button>
        <button type="button" className="button" onClick={() => void signOut()}>
          Sign out
        </button>
      </p>
    </AuthShell>
  );
}

/* ------------------------------------------------------------- reset password */

export function ResetPasswordPage() {
  const auth = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (!supabaseConfigured) {
    return (
      <AuthShell title="Choose a new password">
        <NotConfigured />
      </AuthShell>
    );
  }
  if (auth.status === "loading") {
    return (
      <AuthShell title="Choose a new password">
        <p className="muted">Checking your link…</p>
      </AuthShell>
    );
  }
  if (!auth.user) {
    return (
      <AuthShell title="This link has expired">
        <p className="auth-lede">Reset links work once and expire after a while. Ask for a new one from the sign-in page.</p>
        <p className="actions">
          <Link to={paths.signin()} className="button button-primary">
            Go to sign in
          </Link>
        </p>
      </AuthShell>
    );
  }
  if (done) {
    return (
      <AuthShell title="Password changed">
        <p className="auth-success" role="status">
          Your new password is saved.
        </p>
        <p className="actions">
          <button type="button" className="button button-primary" onClick={() => navigate(paths.home())}>
            Continue
          </button>
        </p>
      </AuthShell>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters.`);
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    const result = await updatePassword(password);
    setBusy(false);
    if (result.ok) setDone(true);
    else setError(result.error);
  }

  return (
    <AuthShell title="Choose a new password" lede={auth.user.email ? `For ${auth.user.email}` : undefined}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field label="New password">
          {(props) => <PasswordInput fieldProps={props} autoComplete="new-password" placeholder={`Min. ${MIN_PASSWORD} characters`} value={password} onChange={setPassword} />}
        </Field>
        <Field label="Confirm new password">
          {(props) => <PasswordInput fieldProps={props} autoComplete="new-password" placeholder="Type it again" value={confirm} onChange={setConfirm} />}
        </Field>
        <FormMessage error={error} />
        <button type="submit" className="button button-primary auth-submit" disabled={busy}>
          {busy ? "Saving…" : "Save new password"}
        </button>
      </form>
    </AuthShell>
  );
}

export function LoadingPage({ text = "Loading…" }: { text?: string }) {
  return (
    <main id="main" tabIndex={-1} className="auth-loading-page" aria-busy="true">
      <span className="auth-spinner" aria-hidden="true" />
      <p className="muted">{text}</p>
    </main>
  );
}
