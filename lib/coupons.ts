// Store coupons. Shared by the shop page (to show the sale) and the server (which decides the price).
// The discount comes off jewellery only, never off gift wrap or chocolate.
export type Coupon = {
	code: string;
	percent: number;
	label: string;
	startsAt: string; // ISO time with India offset
	endsAt: string;
	endsLabel: string; // shown to customers
};

export const COUPONS: Coupon[] = [
	{
		code: "XMAS10",
		percent: 10,
		label: "Christmas sale",
		startsAt: "2026-12-24T00:00:00+05:30",
		endsAt: "2027-01-01T23:59:59+05:30",
		endsLabel: "1 January, 11:59 pm",
	},
];

export function findCoupon(code: unknown): Coupon | null {
	if (typeof code !== "string") return null;
	const wanted = code.trim().toUpperCase();
	return COUPONS.find(coupon => coupon.code === wanted) || null;
}

export function isCouponLive(coupon: Coupon, now = Date.now()) {
	return now >= Date.parse(coupon.startsAt) && now <= Date.parse(coupon.endsAt);
}

export function liveSale(now = Date.now()) {
	return COUPONS.find(coupon => isCouponLive(coupon, now)) || null;
}

// Whole rupees, rounded to the nearest rupee.
export function couponDiscount(jewelleryTotal: number, coupon: Coupon) {
	return Math.round((jewelleryTotal * coupon.percent) / 100);
}
