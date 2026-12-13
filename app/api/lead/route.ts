import { NextResponse } from "next/server";

// Sends every website lead (new-arrivals form and popup) to Telegram and a Google Sheet.
// Set these in Vercel → Project → Settings → Environment Variables (all optional):
//   TELEGRAM_BOT_TOKEN  token from @BotFather
//   TELEGRAM_CHAT_ID    your chat id (message @userinfobot to get it)
//   SHEET_WEBHOOK_URL   Web app URL of the Google Apps Script that appends rows

const recentByIp = new Map<string, number>();

const clean = (value: unknown, max = 200) => String(value ?? "").replace(/[<>]/g, "").trim().slice(0, max);

export async function POST(request: Request) {
	const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
	const now = Date.now();
	if (now - (recentByIp.get(ip) ?? 0) < 5000) {
		return NextResponse.json({ ok: false, error: "Please wait a moment and try again." }, { status: 429 });
	}
	recentByIp.set(ip, now);

	let body: Record<string, unknown>;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ ok: false }, { status: 400 });
	}

	const lead = {
		time: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
		source: clean(body.source, 40),
		name: clean(body.name, 80),
		phone: clean(body.phone, 20).replace(/[^\d+]/g, ""),
		city: clean(body.city, 60),
		occasion: clean(body.occasion, 40),
	};

	if (lead.phone.replace(/\D/g, "").length < 10) {
		return NextResponse.json({ ok: false, error: "A valid phone number is required." }, { status: 400 });
	}

	const digits = lead.phone.replace(/\D/g, "");
	const replyLink = `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
	const text = [
		`New lead: ${lead.source || "website"}`,
		lead.name && `Name: ${lead.name}`,
		`Phone: ${lead.phone}`,
		lead.city && `City: ${lead.city}`,
		lead.occasion && `Shopping for: ${lead.occasion}`,
		`Reply: ${replyLink}`,
	].filter(Boolean).join("\n");

	const telegram = await sendTelegram(text);
	let sheet = "not configured";
	if (process.env.SHEET_WEBHOOK_URL) {
		try {
			const response = await fetch(process.env.SHEET_WEBHOOK_URL.trim(), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(lead),
			});
			sheet = response.ok ? "saved" : `error ${response.status}`;
		} catch {
			sheet = "error: could not reach the sheet";
		}
	}
	if (telegram !== "sent") console.error(`[lead] telegram: ${telegram}`);

	return NextResponse.json({ ok: true, telegram, sheet });
}

async function sendTelegram(text: string) {
	const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
	const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
	if (!token || !chatId) return "not configured";
	try {
		const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ chat_id: chatId, text }),
		});
		const result = await response.json().catch(() => null) as { ok?: boolean; description?: string } | null;
		if (response.ok && result?.ok) return "sent";
		return `error: ${clean(result?.description || `HTTP ${response.status}`, 160)}`;
	} catch {
		return "error: could not reach Telegram";
	}
}

// Health check: says whether the live deployment can see its settings. Never returns the values.
export async function GET() {
	return NextResponse.json({
		telegramToken: Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim()),
		telegramChatId: Boolean(process.env.TELEGRAM_CHAT_ID?.trim()),
		sheet: Boolean(process.env.SHEET_WEBHOOK_URL?.trim()),
	});
}
