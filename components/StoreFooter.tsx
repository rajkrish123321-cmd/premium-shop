import Link from "next/link";

const INSTAGRAM_URL = "https://www.instagram.com/trendyjewellery777/";
const WHATSAPP_URL = "https://wa.me/919279566257";

export default function StoreFooter() {
	return <footer className="store-footer tj-footer">
		<div className="tj-footer-promise">
			<div><b>Free delivery</b><span>Across India</span></div>
			<div><b>14-day returns</b><span>Replacement or refund</span></div>
			<div><b>Secure payment</b><span>UPI, cards, net banking</span></div>
			<div><b>Real help</b><span>Chat with us on WhatsApp</span></div>
		</div>
		<div className="tj-footer-inner">
			<section className="tj-footer-brand">
				<Link className="tj-footer-logo" href="/">Trendy <em>Jewellery</em></Link>
				<p>Hand-finished oxidised, kundan and stone fashion jewellery from Chas, Bokaro. Delivered across India.</p>
				<div className="tj-footer-social">
					<a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="tj-footer-wa">
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.5-.6-2.7-1.2-4.4-3.9-4.6-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2Z" /></svg>
						WhatsApp us
					</a>
					<a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="tj-footer-ig">
						<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg>
						@trendyjewellery777
					</a>
				</div>
			</section>
			<nav className="tj-footer-col" aria-label="Shop">
				<h2>Shop</h2>
				<Link href="/#collection">All jewellery</Link>
				<Link href="/#style-finder">Style finder</Link>
				<Link href="/#join">New arrivals</Link>
				<Link href="/dashboard">My orders</Link>
			</nav>
			<section className="tj-footer-col" aria-labelledby="footer-contact">
				<h2 id="footer-contact">Contact</h2>
				<a href="tel:+919279566257">+91 92795 66257</a>
				<a href="mailto:trendyjewellery62@gmail.com">trendyjewellery62@gmail.com</a>
				<span>Chas, Bokaro, Jharkhand 827013</span>
			</section>
			<section className="tj-footer-col" aria-labelledby="footer-business-title">
				<h2 id="footer-business-title">Business</h2>
				<span>Owner: Krish Raj</span>
				<span>Udyam: UDAYM-JH-01-0066016</span>
				<Link href="/#returns">Returns &amp; care</Link>
			</section>
		</div>
		<details className="tj-footer-terms" id="terms-and-conditions">
			<summary>Terms &amp; conditions</summary>
			<p>Product details describe the design and finish of each fashion jewellery piece. A custom purchase certificate is included with the product; it is a purchase certificate, not an independent hallmark or gem-testing report.</p>
			<p>Returns are accepted within 14 days of delivery, with no questions asked. Contact us within that period to request a replacement or refund.</p>
		</details>
		<div className="tj-footer-bottom"><span>© {new Date().getFullYear()} Trendy Jewellery</span><span>Payments secured by PhonePe</span></div>
	</footer>;
}
