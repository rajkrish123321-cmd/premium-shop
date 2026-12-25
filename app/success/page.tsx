"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

const GOOGLE_ADS_PURCHASE = "AW-18632835915/4OEOCP787cwdEMuG6rRF";

type Receipt = {
	orderId: string;
	customerName: string;
	customerEmail: string;
	createdAt: string;
	amount: number;
	items: Array<{ id: string; name: string; image: string; unitPrice: number; quantity: number; lineTotal: number }>;
	gstIncluded?: number;
	discount?: number;
	couponCode?: string | null;
};

function SuccessContent() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const [redirectIn, setRedirectIn] = useState<number | null>(null);
	const orderId = searchParams.get("order_id") || "";
	const [paymentStatus, setPaymentStatus] = useState<"checking" | "pending" | "paid" | "failed" | "error">("checking");
	const [receipt, setReceipt] = useState<Receipt | null>(null);
	const [receiptStatus, setReceiptStatus] = useState("");
	const [errorMessage, setErrorMessage] = useState("");

	useEffect(() => {
		if (!orderId) return;

		let active = true;
		let attempts = 0;
		let timer: ReturnType<typeof setTimeout>;
		const checkPayment = async () => {
			try {
				const response = await fetch(`/api/checkout/status?orderId=${encodeURIComponent(orderId)}`, { cache: "no-store" });
				const result = await response.json();
				if (!response.ok) throw new Error(result.error || "Unable to confirm payment yet.");
				if (!active) return;
				setPaymentStatus(result.paymentStatus);
				if (result.paymentStatus === "paid") {
					setReceipt(result.receipt);
					setReceiptStatus(result.receiptStatus);
					return;
				}
				setErrorMessage("");
			} catch (error) {
				if (!active) return;
				setPaymentStatus("error");
				setErrorMessage(error instanceof Error ? error.message : "Unable to confirm payment yet.");
			}

			attempts += 1;
			if (active && attempts < 60) timer = setTimeout(checkPayment, 2500);
		};

		void checkPayment();
		return () => {
			active = false;
			clearTimeout(timer);
		};
	}, [orderId]);

	// Paid: empty the bag so the customer doesn't pay twice for the same pieces.
	useEffect(() => {
		if (paymentStatus !== "paid") return;
		try {
			window.localStorage.removeItem("trendy-jewellery-cart-v1");
		} catch {
			/* storage unavailable: ignore */
		}
	}, [paymentStatus]);

	// After a confirmed payment: show the receipt, then return to the shop after a visible countdown the customer can stop.
	// Tell Google Ads about the sale once per order, so the ad campaign can learn who buys.
	useEffect(() => {
		if (paymentStatus !== "paid" || !receipt) return;
		const key = `gads-reported-${receipt.orderId}`;
		try { if (window.localStorage.getItem(key)) return; } catch { /* storage blocked: still report once per page view */ }
		const report = () => {
			const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
			if (!gtag) return false;
			gtag("event", "conversion", { send_to: GOOGLE_ADS_PURCHASE, value: receipt.amount, currency: "INR", transaction_id: receipt.orderId });
			try { window.localStorage.setItem(key, "1"); } catch { /* ignore */ }
			return true;
		};
		if (report()) return;
		const timer = window.setInterval(() => { if (report()) window.clearInterval(timer); }, 500);
		const stop = window.setTimeout(() => window.clearInterval(timer), 10000);
		return () => { window.clearInterval(timer); window.clearTimeout(stop); };
	}, [paymentStatus, receipt]);

	useEffect(() => {
		if (paymentStatus !== "paid" || !receipt) return;
		setRedirectIn(15);
	}, [paymentStatus, receipt]);
	useEffect(() => {
		if (redirectIn === null) return;
		if (redirectIn <= 0) {
			router.push("/");
			return;
		}
		const timer = setTimeout(() => setRedirectIn(value => (value === null ? null : value - 1)), 1000);
		return () => clearTimeout(timer);
	}, [redirectIn, router]);

	const visiblePaymentStatus = orderId ? paymentStatus : "error";
	const visibleErrorMessage = orderId ? errorMessage : "No order reference was provided. Check your order history or contact the store.";

	if (visiblePaymentStatus === "paid" && receipt) {
		const emailMessage = receiptStatus === "sent" || receiptStatus === "already_sent"
			? `A copy was sent to ${receipt.customerEmail}.`
			: receiptStatus === "sender_not_configured"
				? "Your payment is confirmed. Email receipts are not configured, so this on-page receipt is ready to print."
				: "Your payment is confirmed. Email delivery was not accepted, but this on-page receipt is ready to print.";
		return <main className="success-page"><motion.section className="success-card receipt-card" aria-live="polite" initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.45, ease: "easeOut" }}>
			<motion.div className="success-mark" aria-hidden="true" initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ duration: 0.4, ease: "backOut" }}>✓</motion.div>
			<p className="success-eyebrow">Payment successful</p>
			<h1>Thank you, {receipt.customerName}</h1>
			<p className="success-copy">Your order is confirmed. We&apos;ll pack it and share tracking details once it ships.</p>
			<div className="order-id-box"><span>Order ID</span><strong>{receipt.orderId}</strong></div>
			<div className="receipt-details"><div><span>Paid to</span><strong>Trendy Jewellery</strong></div><div><span>Date</span><strong>{new Date(receipt.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</strong></div><div><span>Payment</span><strong>PhonePe · Confirmed</strong></div></div>
			<div className="receipt-items"><h2>Order receipt</h2>{receipt.items.map(item => <div className="receipt-item" key={item.id}><Image src={item.image} alt={item.name} width={52} height={52} /><span>{item.name}<small>₹{item.unitPrice.toLocaleString("en-IN")} × {item.quantity}</small></span><strong>₹{item.lineTotal.toLocaleString("en-IN")}</strong></div>)}{(() => { const itemsTotal = receipt.items.reduce((sum, item) => sum + item.lineTotal, 0); const discount = receipt.discount || 0; const addedTax = receipt.amount - (itemsTotal - discount); return <div className="receipt-breakdown"><div><span>Items</span><span>₹{itemsTotal.toLocaleString("en-IN")}</span></div>{discount > 0 && <div className="receipt-discount"><span>Coupon {receipt.couponCode}</span><span>−₹{discount.toLocaleString("en-IN")}</span></div>}<div><span>Delivery</span><span>Free</span></div>{addedTax > 0 ? <div><span>GST (3%)</span><span>₹{addedTax.toLocaleString("en-IN")}</span></div> : receipt.gstIncluded ? <div><span>GST included in prices</span><span>₹{receipt.gstIncluded.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div> : null}</div>; })()}<div className="receipt-total"><span>Total paid</span><strong>₹{receipt.amount.toLocaleString("en-IN")}</strong></div></div>
			<p className={`receipt-status ${receiptStatus === "sent" || receiptStatus === "already_sent" ? "receipt-status-sent" : "receipt-status-pending"}`}>{emailMessage}</p>
			<div className="receipt-actions"><button className="success-button" type="button" onClick={() => { setRedirectIn(null); window.print(); }}>Print receipt</button><Link className="success-button success-button-light" href="/">Continue shopping</Link></div>
			{redirectIn !== null && <div className="success-countdown" role="status"><span>Taking you back to the shop in {redirectIn}s</span><button type="button" onClick={() => setRedirectIn(null)}>Stay here</button><div className="success-countdown-bar" aria-hidden="true"><i style={{ width: `${((15 - redirectIn) / 15) * 100}%` }} /></div></div>}
			<p className="redirect-copy">Questions? <a href="https://wa.me/919279566257" target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a> with your order ID.</p>
		</motion.section></main>;
	}

	const failed = visiblePaymentStatus === "failed";
	return <main className="success-page"><section className="success-card" aria-live="polite">
		<div className={`success-mark${failed ? " success-mark-failed" : ""}`} aria-hidden="true">{failed ? "!" : "…"}</div>
		<p className="success-eyebrow">{failed ? "Payment not completed" : visiblePaymentStatus === "checking" ? "Confirming payment" : "Payment processing"}</p>
		<h1>{failed ? "Your order is not paid" : visiblePaymentStatus === "checking" ? "Checking with PhonePe" : "Waiting for confirmation"}</h1>
		<p className="success-copy">{failed ? "PhonePe reports this payment did not complete. You can return to the store and try checkout again." : visibleErrorMessage || "We are checking the payment directly with PhonePe. Please keep this page open; your order will not be marked paid until confirmation arrives."}</p>
		{orderId && <div className="order-id-box"><span>Order ID</span><strong>{orderId}</strong></div>}
		{visiblePaymentStatus === "error" && <button className="success-button" type="button" onClick={() => window.location.reload()}>Check again</button>}
		{failed ? <Link className="success-button" href="/">Back to your bag</Link> : <Link className="success-button success-button-light" href="/">Return to store</Link>}<p className="redirect-copy">Need help? <a href="https://wa.me/919279566257" target="_blank" rel="noopener noreferrer">WhatsApp us</a>{orderId ? " with your order ID." : "."}</p>
	</section></main>;
}

export default function SuccessPage() {
	return <Suspense fallback={<main className="success-page"><section className="success-card"><p className="success-eyebrow">Confirming your order</p><h1>Please wait...</h1></section></main>}><SuccessContent /></Suspense>;
}
