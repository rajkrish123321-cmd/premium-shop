"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

type Order = {
	id: string | number;
	createdAt: string;
	totalAmount: number;
	status: string | null;
};

export default function DashboardPage() {
	const router = useRouter();
	const { data: session, status } = useSession();
	const [orders, setOrders] = useState<Order[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		if (status === "loading") return;
		if (!session) {
			router.push("/login");
			return;
		}

		const fetchOrders = async () => {
			try {
				const response = await fetch("/api/orders");
				const data = await response.json();
				if (!response.ok) throw new Error(data.error || "Order history request failed.");
				setOrders(data.orders || []);
			} catch (dashboardError) {
				console.error(dashboardError);
				setError(dashboardError instanceof Error ? dashboardError.message : "Unable to load your orders.");
			} finally {
				setLoading(false);
			}
		};

		fetchOrders();
	}, [router, session, status]);

	const handleLogout = async () => {
		await signOut({ callbackUrl: "/login" });
	};

	if (loading || status === "loading") return <main className="db"><p className="db-loading">Loading your account...</p></main>;

	const displayName = session?.user?.name?.trim() || session?.user?.email?.split("@")[0] || "there";
	const firstName = displayName.split(/\s+/)[0];
	const initials = displayName.split(/\s+/).map(part => part[0]).join("").slice(0, 2).toUpperCase();
	const statusLabel = (value: string) => ({ paid: "Paid", delivered: "Delivered", shipped: "Shipped", pending: "Awaiting payment", failed: "Payment failed", refunded: "Refunded", processing: "Processing" } as Record<string, string>)[value] || value.charAt(0).toUpperCase() + value.slice(1);
	return <main className="db">
		<header className="db-top"><Link className="au-logo au-logo-dark" href="/">Trendy <em>Jewellery</em></Link><Link className="au-back" href="/">← Back to shop</Link></header>
		<section className="db-shell">
			<div className="db-hello">
				<span className="db-avatar" aria-hidden="true">{initials}</span>
				<div><h1>Hello, {firstName}</h1><p>{session?.user?.email}</p></div>
				<button className="db-logout" type="button" onClick={handleLogout}>Log out</button>
			</div>
			<div className="db-head"><h2>Your orders</h2><Link className="db-shop" href="/#collection">Shop more</Link></div>
			{error ? <p className="au-error" role="alert">{error}</p> : orders.length === 0 ? <div className="db-empty"><h3>No orders yet</h3><p>When you buy something, it will show here with its payment status.</p><Link className="au-submit" href="/#collection">Explore the collection</Link></div> : <div className="db-orders">{orders.map(order => { const status = (order.status || "processing").toLowerCase(); const tone = status === "paid" || status === "delivered" || status === "shipped" ? "ok" : status === "failed" ? "bad" : "wait"; return <article className="db-order" key={String(order.id)}>
				<div><h3>Order #{order.id}</h3><p>{new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p></div>
				<div className="db-order-right"><strong>₹{Number(order.totalAmount).toLocaleString("en-IN")}</strong><span className={`db-status db-status-${tone}`}>{statusLabel(status)}</span></div>
			</article>; })}</div>}
			<p className="db-help">Questions about an order? <a href="https://wa.me/919279566257?text=Hi%20Trendy%20Jewellery%2C%20I%20have%20a%20question%20about%20my%20order." target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a></p>
		</section>
	</main>;
}
