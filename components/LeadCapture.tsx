"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type LeadCaptureProps = { whatsappNumber: string };

const JOINED_KEY = "trendy-jewellery-joined-v1";
const POPUP_SEEN_KEY = "trendy-jewellery-popup-seen-v1";
const POPUP_DELAY_MS = 25000;

const readFlag = (storage: "local" | "session", key: string) => {
	try {
		return (storage === "local" ? window.localStorage : window.sessionStorage).getItem(key) === "1";
	} catch {
		return false;
	}
};

const writeFlag = (storage: "local" | "session", key: string) => {
	try {
		(storage === "local" ? window.localStorage : window.sessionStorage).setItem(key, "1");
	} catch {
		/* storage unavailable: ignore */
	}
};

const sendLead = async (lead: Record<string, string>) => {
	try {
		await fetch("/api/lead", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(lead),
		});
	} catch {
		/* the WhatsApp hand-off below still works without the API */
	}
};

function LeadForm({ source, whatsappNumber, onDone, compact = false }: { source: string; whatsappNumber: string; onDone?: () => void; compact?: boolean }) {
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [city, setCity] = useState("");
	const [occasion, setOccasion] = useState("Wedding");
	const [confirmLink, setConfirmLink] = useState("");

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const message = `Hi Trendy Jewellery, I'm ${name.trim()}${city.trim() ? ` from ${city.trim()}` : ""}. Please add me to your new-arrivals list${compact ? "" : ` (shopping for: ${occasion})`}.`;
		setConfirmLink(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`);
		writeFlag("local", JOINED_KEY);
		onDone?.();
		await sendLead({ source, name: name.trim(), phone: phone.trim(), city: city.trim(), occasion: compact ? "" : occasion });
	};

	if (confirmLink) {
		return <div className="lead-success" role="status">
			<strong>Thanks {name.trim() || "for joining"}!</strong>
			<span>Tap below to confirm on WhatsApp so we can message you new designs.</span>
			<a className="product-whatsapp" href={confirmLink} target="_blank" rel="noopener noreferrer">Confirm on WhatsApp</a>
		</div>;
	}

	return <form className="lead-form" onSubmit={submit}>
		<label>Your name<input className="form-input" value={name} onChange={event => setName(event.target.value)} required autoComplete="name" /></label>
		<label>WhatsApp number<input className="form-input" value={phone} onChange={event => setPhone(event.target.value)} required inputMode="tel" pattern="[0-9+ ]{10,15}" autoComplete="tel" placeholder="98765 43210" /></label>
		{!compact && <>
			<label>City<input className="form-input" value={city} onChange={event => setCity(event.target.value)} autoComplete="address-level2" /></label>
			<label>Shopping for<select className="form-input" value={occasion} onChange={event => setOccasion(event.target.value)}><option>Wedding</option><option>Festival</option><option>Everyday</option><option>Gift</option></select></label>
		</>}
		<button className="product-buy-button lead-submit" type="submit">{compact ? "Keep me posted" : "Join the list"}</button>
	</form>;
}

export default function LeadCapture({ whatsappNumber }: LeadCaptureProps) {
	const [popupOpen, setPopupOpen] = useState(false);
	const dialogRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		if (readFlag("local", JOINED_KEY) || readFlag("session", POPUP_SEEN_KEY)) return;
		const open = () => {
			if (readFlag("local", JOINED_KEY) || readFlag("session", POPUP_SEEN_KEY)) return;
			// Never interrupt someone who is viewing a product, checking out or has items in the bag.
			if (document.querySelector("dialog[open], .detail-backdrop, .mobile-checkout-drawer, .checkout-panel")) return;
			try {
				const bag = JSON.parse(window.localStorage.getItem("trendy-jewellery-cart-v1") || "{}") as Record<string, number>;
				if (Object.keys(bag).length) return;
			} catch {
				/* ignore unreadable bag */
			}
			writeFlag("session", POPUP_SEEN_KEY);
			setPopupOpen(true);
		};
		const timer = window.setTimeout(open, POPUP_DELAY_MS);
		const onLeave = (event: MouseEvent) => {
			if (!event.relatedTarget && event.clientY < 8) open();
		};
		document.addEventListener("mouseout", onLeave);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("mouseout", onLeave);
		};
	}, []);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		if (popupOpen && !dialog.open) dialog.showModal();
		if (!popupOpen && dialog.open) dialog.close();
	}, [popupOpen]);

	return <>
		<section className="lead-capture" id="join" aria-labelledby="lead-capture-title">
			<div>
				<p className="section-kicker">New arrivals</p>
				<h2 id="lead-capture-title">See new designs before anyone else.</h2>
				<p>Join our WhatsApp list for festive drops, wedding-season sets and restocks. One message per new collection, no spam. Reply STOP any time to leave.</p>
				<small>We only use your number to message you about Trendy Jewellery.</small>
			</div>
			<LeadForm source="newsletter" whatsappNumber={whatsappNumber} />
		</section>
		<dialog className="lead-popup" ref={dialogRef} onClose={() => setPopupOpen(false)} aria-labelledby="lead-popup-title">
			<div className="lead-popup-head">
				<h3 id="lead-popup-title">Get first look at new arrivals</h3>
				<p>Festive and wedding-season drops on WhatsApp, before they sell out.</p>
				<button type="button" className="lead-popup-close" aria-label="Close" onClick={() => setPopupOpen(false)}>×</button>
			</div>
			<LeadForm source="popup" whatsappNumber={whatsappNumber} compact />
		</dialog>
	</>;
}
