"use client";

import { FormEvent, startTransition, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { getPasswordChecks, getPasswordStrength, isPasswordValid } from "../../lib/password-strength";

const WHATSAPP_HELP = `https://wa.me/919279566257?text=${encodeURIComponent("Hi Trendy Jewellery, I need help with my account.")}`;

export function AuthExperience({ signUp }: { signUp: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [rememberedEmail, setRememberedEmail] = useState("");
  const checks = getPasswordChecks(password);

  useEffect(() => {
    let savedEmail = "";
    try {
      savedEmail = window.localStorage.getItem("premium-shop-email") || "";
    } catch {
      savedEmail = "";
    }
    startTransition(() => {
      setRememberedEmail(savedEmail);
      setEmail(savedEmail);
    });
  }, []);

  const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const formData = new FormData(event.currentTarget);
      const cleanEmail = String(formData.get("email") || "").trim().toLowerCase();
      const firstName = String(formData.get("firstName") || "").trim();
      const lastName = String(formData.get("lastName") || "").trim();
      if (signUp && (!firstName || !lastName)) throw new Error("Add your first name and surname to personalise your account.");
      if (signUp && !isPasswordValid(password)) throw new Error("Use at least 8 characters with a lowercase letter, uppercase letter, and number.");
      if (signUp) {
        const response = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: cleanEmail, password, name: `${firstName} ${lastName}` }) });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Registration failed.");
      }
      const result = await signIn("credentials", { email: cleanEmail, password, redirect: false });
      if (result?.error) throw new Error(signUp ? "Account created, but sign-in failed. Please try again." : "That email and password don't match. Try again or reset your password.");
      try {
        window.localStorage.setItem("premium-shop-email", cleanEmail);
      } catch {
        /* storage unavailable: ignore */
      }
      router.push("/dashboard");
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim().toLowerCase() }) });
      const result = await response.json().catch(() => ({}));
      if (response.status === 503) throw new Error("Email password reset isn't switched on yet. Message us on WhatsApp and we'll help you straight away.");
      if (!response.ok) throw new Error(result.error || "Couldn't send the reset email. Please try again.");
      setNotice(result.message || "If an account exists for that email, we've sent a reset link. Check your inbox and spam folder.");
    } catch (forgotError) {
      setError(forgotError instanceof Error ? forgotError.message : "Couldn't send the reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isReturning = Boolean(rememberedEmail && rememberedEmail === email.trim().toLowerCase());
  const strength = getPasswordStrength(password);
  const title = forgotMode ? "Reset your password" : signUp ? "Create your account" : isReturning ? "Welcome back" : "Log in";
  const intro = forgotMode
    ? "Enter your email and we'll send you a link to choose a new password."
    : signUp
      ? "Track every order, check out faster and get first look at new designs."
      : isReturning
        ? `Good to see you again, ${email.split("@")[0]}.`
        : "Log in to see your orders and check out faster.";

  return <main className="au">
    <aside className="au-media" aria-hidden="true">
      <Image src="/item3-alt.jpg" alt="" fill priority sizes="(max-width: 899px) 100vw, 50vw" />
      <div className="au-media-copy"><span className="au-logo">Trendy <em>Jewellery</em></span><p>Hand-finished oxidised, kundan and stone jewellery from Chas, Bokaro.</p></div>
    </aside>
    <section className="au-panel">
      <div className="au-top"><Link className="au-logo au-logo-dark" href="/">Trendy <em>Jewellery</em></Link><Link className="au-back" href="/">← Back to shop</Link></div>
      <div className="au-card">
        <h1>{title}</h1>
        <p className="au-intro">{intro}</p>
        {!forgotMode && <div className="au-tabs" role="tablist" aria-label="Account access"><Link role="tab" aria-selected={!signUp} className={!signUp ? "is-active" : ""} href="/login">Log in</Link><Link role="tab" aria-selected={signUp} className={signUp ? "is-active" : ""} href="/login?mode=signup">Create account</Link></div>}
        {forgotMode ? <form className="au-form" onSubmit={handleForgot}>
          <label className="au-field"><span>Email address</span><input name="email" type="email" inputMode="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" required /></label>
          <button className="au-submit" type="submit" disabled={loading}>{loading ? "Sending..." : "Send reset link"}</button>
          <button className="au-text-button" type="button" onClick={() => { setForgotMode(false); setError(""); setNotice(""); }}>Back to log in</button>
        </form> : <form className="au-form" onSubmit={handleAuth}>
          {signUp && <div className="au-row"><label className="au-field"><span>First name</span><input name="firstName" autoComplete="given-name" required /></label><label className="au-field"><span>Surname</span><input name="lastName" autoComplete="family-name" required /></label></div>}
          <label className="au-field"><span>Email address</span><input name="email" type="email" inputMode="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" required /></label>
          <label className="au-field"><span className="au-label-row">Password{!signUp && <button className="au-text-button" type="button" onClick={() => { setForgotMode(true); setError(""); setNotice(""); }}>Forgot password?</button>}</span><span className="au-password"><input name="password" type={showPassword ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} autoComplete={signUp ? "new-password" : "current-password"} minLength={8} required /><button type="button" className="au-show" aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? "Hide" : "Show"}</button></span></label>
          {signUp && <div className="au-strength"><div className={`au-meter au-meter-${strength}`}><span /></div><div className="au-checks"><span className={checks.length ? "is-ok" : ""}>8+ characters</span><span className={checks.lowercase ? "is-ok" : ""}>lowercase</span><span className={checks.uppercase ? "is-ok" : ""}>uppercase</span><span className={checks.number ? "is-ok" : ""}>number</span></div></div>}
          <button className="au-submit" type="submit" disabled={loading}>{loading ? "Please wait..." : signUp ? "Create account" : "Log in"}</button>
        </form>}
        {error && <p className="au-error" role="alert">{error}{error.includes("WhatsApp") && <> <a href={WHATSAPP_HELP} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></>}</p>}
        {notice && <p className="au-notice" role="status">{notice}</p>}
        <div className="au-guest"><strong>Just want to shop?</strong><span>You don&apos;t need an account. Add pieces to your bag and check out as a guest.</span><Link href="/#collection">Continue shopping</Link></div>
      </div>
    </section>
  </main>;
}
