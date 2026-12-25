import { siteUrl } from "@/lib/site-url";
import { NextResponse } from "next/server";

import { createPendingOrder, pingDatabase } from "@/lib/neon";
import { createPhonePePayment, getPhonePeAccessToken } from "@/lib/phonepe";
import { findCoupon, isCouponLive } from "@/lib/coupons";
import { getCartPricing } from "@/lib/store-pricing";

// Warm-up: the shop calls this as soon as someone opens checkout, so by the time
// they tap Pay the server, database and PhonePe login are already awake.
export async function GET() {
  const started = Date.now();
  const timed = async (work: () => Promise<unknown>) => {
    const t = Date.now();
    try { await work(); return Date.now() - t; } catch { return -1; }
  };
  const [databaseMs, phonePeMs] = await Promise.all([timed(pingDatabase), timed(getPhonePeAccessToken)]);
  return NextResponse.json({ ok: true, databaseMs, phonePeMs, totalMs: Date.now() - started }, { headers: { "Cache-Control": "no-store" } });
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const address = typeof body?.address === "string" ? body.address.trim() : "";
    const pincode = typeof body?.pincode === "string" ? body.pincode.trim() : "";
    const cart = body?.cart ?? {};
    const giftNote = typeof body?.giftNote === "string" ? body.giftNote.replace(/\s+/g, " ").trim().slice(0, 150) : "";
    const submittedUserId = typeof body?.userId === "string" ? body.userId.trim() : "";
    const userId = submittedUserId || null;

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || !address || !/^\d{6}$/.test(pincode)) {
      return NextResponse.json({ error: "Complete shipping details are required for checkout." }, { status: 400 });
    }

    if (userId && !UUID_PATTERN.test(userId)) {
      return NextResponse.json({ error: "The signed-in customer reference is invalid. Please sign in again." }, { status: 400 });
    }

    // Coupon is checked here, at the time of ordering. The price is always worked out on the server.
    const couponInput = typeof body?.coupon === "string" ? body.coupon.trim() : "";
    const coupon = couponInput ? findCoupon(couponInput) : null;
    if (couponInput && (!coupon || !isCouponLive(coupon))) {
      return NextResponse.json({ error: "This coupon code isn't valid right now. Remove it to continue." }, { status: 400 });
    }
    const pricedCart = cart && typeof cart === "object" && !Array.isArray(cart)
      ? Object.fromEntries(Object.entries(cart).filter(([id]) => !id.startsWith("coupon:")))
      : cart;
    const pricing = getCartPricing(coupon ? { ...pricedCart, [`coupon:${coupon.code}`]: 1 } : pricedCart);
    if (!pricing) {
      return NextResponse.json({ error: "Your cart contains invalid items or quantities." }, { status: 400 });
    }

    const [pendingOrder, accessToken] = await Promise.all([
      createPendingOrder({
        userId,
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        shippingAddress: giftNote && pricing.cart["gift-wrap"] ? `${address}\n\nGift note for the card: ${giftNote}` : address,
        pincode,
        cartItems: pricing.cart,
        totalAmount: pricing.total,
      }),
      getPhonePeAccessToken(),
    ]);

    if (!pendingOrder?.id) {
      return NextResponse.json({ error: "Unable to create a pending order for payment." }, { status: 500 });
    }

    const baseUrl = siteUrl(request);
    const redirectUrl = new URL("/checkout/callback", baseUrl);
    redirectUrl.searchParams.set("orderId", pendingOrder.id);
    const paymentUrl = await createPhonePePayment({
			orderId: pendingOrder.id,
			amount: pricing.total,
			redirectUrl: redirectUrl.toString(),
      accessToken,
		});

    return NextResponse.json({
      ok: true,
      orderId: pendingOrder.id,
      paymentStatus: pendingOrder.payment_status,
      amount: pricing.total,
      paymentUrl,
    });
  } catch (error) {
    console.error("Checkout API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

