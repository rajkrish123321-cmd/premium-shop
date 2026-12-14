"use client";

import React, { useEffect, useState } from "react";

type UPICheckoutButtonProps = {
  amount: number;
  onPaymentInitiated: () => Promise<{ orderId: string; paymentUrl: string } | null>;
};

export default function UPICheckoutButton({ amount, onPaymentInitiated }: UPICheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [paymentRequest, setPaymentRequest] = useState<{ orderId: string; paymentUrl: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  // If the customer comes back from PhonePe with the Back button, reset the screen.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => { if (event.persisted) { setLoading(false); setPaymentRequest(null); } };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handlePayment = async () => {
    setErrorMessage("");
    setLoading(true);
    try {
      const request = await onPaymentInitiated();
      if (request) {
        setPaymentRequest(request);
        window.location.assign(request.paymentUrl);
        return; // keep the "opening PhonePe" screen up until the browser leaves
      }
      setLoading(false);
    } catch (error) {
      console.error("Payment initiation failed:", error);
      setErrorMessage(error instanceof Error ? error.message : "Unable to prepare payment. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="phonepe-checkout">
      {loading && <div className="pay-handoff" role="status" aria-live="assertive">
        <div className="pay-handoff-card">
          <span className="pay-handoff-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg></span>
          <strong>{paymentRequest ? "Opening PhonePe…" : "Securing your order…"}</strong>
          <span>₹{amount.toLocaleString("en-IN")} · encrypted payment</span>
          <ol className="pay-handoff-steps"><li className="is-done">Details</li><li className={paymentRequest ? "is-done" : "is-active"}>Order saved</li><li className={paymentRequest ? "is-active" : ""}>PhonePe</li></ol>
          <small>Please don&apos;t close this page</small>
        </div>
      </div>}
      {!paymentRequest ? (
        <button type="button" className="upi-checkout-button" onClick={handlePayment} disabled={loading || !amount} aria-busy={loading}>
          {loading && <span className="checkout-spinner" aria-hidden="true" />}
          {loading ? "Preparing secure payment..." : `Pay securely with PhonePe · ₹${amount.toLocaleString("en-IN")}`}
        </button>
      ) : (
        <div className="upi-payment-ready" role="status">
          <p>Opening PhonePe checkout for order #{paymentRequest.orderId}.</p>
          <a className="upi-checkout-button" href={paymentRequest.paymentUrl}>Continue to PhonePe</a>
        </div>
      )}
      {errorMessage && <p className="payment-error" role="alert">{errorMessage}</p>}
    </div>
  );
}
