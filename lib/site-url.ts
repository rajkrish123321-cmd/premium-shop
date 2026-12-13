// The one web address PhonePe approved for this merchant account.
// Every payment return link, email link and reset link must use it — PhonePe
// stops payments when a checkout starts from any other address (e.g. *.vercel.app).
export const SITE_URL = "https://www.trendyjewellery.in";

export function siteUrl(request?: Request) {
	if (request) {
		const origin = new URL(request.url).origin;
		if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
	}
	return SITE_URL;
}
