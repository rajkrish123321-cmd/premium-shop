"use client";

import { FormEvent, startTransition, useState } from "react";
import { useEffect } from "react";
import Link from "next/link";
import { isPasswordValid } from "@/lib/password-strength";

export default function ResetPasswordPage() {
	const [password, setPassword] = useState("");
	const [confirmation, setConfirmation] = useState("");
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [token, setToken] = useState("");

	useEffect(() => {
		startTransition(() => {
			setToken(new URLSearchParams(window.location.search).get("token") || "");
		});
	}, []);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setMessage("");
		if (!isPasswordValid(password)) return setError("Use at least 8 characters with a lowercase letter, uppercase letter, and number.");
		if (password !== confirmation) return setError("The passwords do not match.");

		if (!token) return setError("This reset link is missing or invalid.");
		setSaving(true);
		try {
			const response = await fetch("/api/auth/reset-password", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ token, password }),
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error || "Unable to reset the password.");
			setMessage("Your password has been updated. You can now sign in.");
			setPassword("");
			setConfirmation("");
		} catch (resetError) {
			setError(resetError instanceof Error ? resetError.message : "Unable to reset the password.");
		} finally {
			setSaving(false);
		}
	};

	return <main className="au au-single"><section className="au-panel">
		<div className="au-top"><Link className="au-logo au-logo-dark" href="/">Trendy <em>Jewellery</em></Link><Link className="au-back" href="/login">← Back to log in</Link></div>
		<div className="au-card">
			<h1>Choose a new password</h1>
			<p className="au-intro">Use at least 8 characters with a lowercase letter, an uppercase letter and a number.</p>
			{message ? <div className="au-done"><p className="au-notice" role="status">{message}</p><Link className="au-submit" href="/login">Log in</Link></div> : <form className="au-form" onSubmit={handleSubmit}>
				<label className="au-field"><span>New password</span><input type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="new-password" minLength={8} required /></label>
				<label className="au-field"><span>Confirm password</span><input type="password" value={confirmation} onChange={event => setConfirmation(event.target.value)} autoComplete="new-password" minLength={8} required /></label>
				<button className="au-submit" type="submit" disabled={saving}>{saving ? "Updating..." : "Update password"}</button>
			</form>}
			{error && <p className="au-error" role="alert">{error}</p>}
		</div>
	</section></main>;
}
