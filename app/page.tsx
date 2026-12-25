/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

import UPICheckoutButton from "@/components/UPICheckoutButton";
import { findCoupon, isCouponLive, liveSale, couponDiscount, type Coupon } from "@/lib/coupons";
import StyleFinder from "@/components/StyleFinder";
import LeadCapture from "@/components/LeadCapture";
import SmartToast, { type ToastData } from "@/components/SmartToast";

type ProductSpecification = { label: string; value: string };
type Product = {
	id: number;
	name: string;
	category: string;
	finish: string;
	price: number;
	image: string;
	editorialImage: string;
	desc: string;
	use: string;
	wear: string;
	quality: string;
	specifications?: ProductSpecification[];
};

const PRODUCTS: Product[] = [
	{ id: 1, name: "Akruti Oxidised Damini Maangtikka", category: "Maang Tikka", finish: "Oxidised", price: 617, image: "/item1.jpg", editorialImage: "/item1-alt.jpg", desc: "A traditional oxidised-finish damini maang tikka that brings graceful detail to festive and wedding hairstyles.", use: "Style along the hair parting with a saree, lehenga or other traditional outfit.", wear: "Occasional wear · weddings, Navratri and celebrations.", quality: "Decorative damini design with an oxidised-plated finish." },
	{ id: 2, name: "Etnico Kundan Kamarband", category: "Waist Chains", finish: "Kundan", price: 439, image: "/item2.jpg", editorialImage: "/item2-alt.jpg", desc: "A Kundan waist chain with pearl drops for wedding and festive looks.", use: "Wear around the waist over a saree, lehenga or bridal outfit; adjust the hook and chain for a comfortable fit.", wear: "Ideal for weddings, festive celebrations, grand functions and bridal wear.", quality: "Traditional royal Kundan work with intricate floral and geometric motifs.", specifications: [{ label: "Design", value: "Traditional royal Kundan work with intricate floral and geometric motifs." }, { label: "Material", value: "High-quality alloy base with premium gold-tone plating." }, { label: "Embellishments", value: "Sparkling Kundan stones with faux pearl and bead drops." }, { label: "Closure", value: "Adjustable hook and chain for a comfortable fit." }, { label: "Occasion", value: "Weddings, festive celebrations, grand functions and bridal wear." }] },
	{ id: 3, name: "Palak Art Austrian Stone Necklace", category: "Necklaces", finish: "Stone", price: 1211, image: "/item3.jpg", editorialImage: "/item3-alt.jpg", desc: "A statement necklace with Austrian-style stones, pearls and bead accents.", use: "Wear at the neckline to finish festive outfits, party looks and special-occasion styles.", wear: "Occasional wear · parties, ceremonies and celebrations.", quality: "Austrian-style stones with pearl and bead accents." },
	{ id: 4, name: "Maharani Oxidised Stone Jhumki", category: "Jhumki Earrings", finish: "Oxidised", price: 314, image: "/item4.jpg", editorialImage: "/item4-alt.jpg", desc: "Oxidised-look jhumkis with pota stones and pearl drops.", use: "Pair with ethnic outfits; fasten gently through the ear piercing.", wear: "Occasional wear · festive days and evening events.", quality: "Oxidised-look jhumki with pota stones and pearl drops." },
	{ id: 5, name: "Darshana Oxidised Dangler (Type A)", category: "Dangler Earrings", finish: "Oxidised", price: 79, image: "/item5.jpg", editorialImage: "/item5-alt.jpg", desc: "Classic oxidised-finish danglers for everyday and traditional looks.", use: "Add a statement finish to everyday outfits, kurtas or traditional occasionwear.", wear: "Regular or occasional wear · style to suit your day.", quality: "Classic dangler shape with an oxidised-plated finish." },
	{ id: 6, name: "Darshana Oxidised Dangler (Type B)", category: "Dangler Earrings", finish: "Oxidised", price: 54, image: "/item6.jpg", editorialImage: "/item6-alt.jpg", desc: "Lightweight oxidised-look danglers for easy daily styling.", use: "A lightweight pair for everyday outfits and easy styling.", wear: "Regular wear · suitable for daily outings.", quality: "Lightweight design with an oxidised-plated finish." },
	{ id: 7, name: "Meenakari Jhumka Danglers - Orange", category: "Dangler Earrings", finish: "Meenakari", price: 249, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1318063F.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1318063F.jpg", desc: "Gold-tone meenakari danglers in orange with a mini jhumka drop and matte enamel work.", use: "Pair with a colourful kurti, lehenga or saree.", wear: "Festive wear · haldi, mehendi, pujas and festivals.", quality: "Lightweight zinc-alloy fashion jewellery with a gold-tone meenakari finish." },
	{ id: 8, name: "Meenakari Jhumka Danglers - Maroon", category: "Dangler Earrings", finish: "Meenakari", price: 249, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1318062D.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1318062D.jpg", desc: "Gold-tone meenakari danglers in rich maroon with a jhumka drop.", use: "Wear with ethnic outfits in red, maroon, cream or gold tones.", wear: "Festive wear · weddings and festivals.", quality: "Lightweight zinc-alloy fashion jewellery with a gold-tone meenakari finish." },
	{ id: 9, name: "Meenakari Chandbali Danglers - Maroon", category: "Dangler Earrings", finish: "Meenakari", price: 249, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1318065D.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1318065D.jpg", desc: "Chandbali-style gold-tone danglers with maroon meenakari, stone detail and a jhumka drop.", use: "Style with a saree or lehenga and open or tied-back hair.", wear: "Occasional wear · weddings, pujas and celebrations.", quality: "Lightweight zinc-alloy fashion jewellery with a gold-tone meenakari finish." },
	{ id: 10, name: "Oxidised Teardrop Jhumki", category: "Jhumki Earrings", finish: "Oxidised", price: 149, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/11451037OX_40382ea8-501a-45f8-a55a-f50a2b434aaa.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/11451037OX_40382ea8-501a-45f8-a55a-f50a2b434aaa.jpg", desc: "Oxidised teardrop jhumkis with ghungroo drops for an easy boho-ethnic look.", use: "Pair with kurtis, cotton sarees or indo-western outfits.", wear: "Regular wear · college, office and outings.", quality: "Lightweight zinc-alloy design with an oxidised-plated finish." },
	{ id: 11, name: "Oxidised Floral Jhumki", category: "Jhumki Earrings", finish: "Oxidised", price: 149, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/11451038OX_8496507e-aba1-4b6f-8078-b1c15d6b4fa4.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/11451038OX_8496507e-aba1-4b6f-8078-b1c15d6b4fa4.jpg", desc: "Oxidised floral-top jhumkis with tiny bead drops.", use: "An easy everyday pair for ethnic and fusion outfits.", wear: "Regular wear · daily outings and office.", quality: "Lightweight design with an oxidised-plated finish." },
	{ id: 12, name: "Oxidised Peacock Jhumka Danglers", category: "Dangler Earrings", finish: "Oxidised", price: 149, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/11451016OX.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/11451016OX.jpg", desc: "Statement oxidised peacock danglers with several mini jhumka drops.", use: "Style with a chaniya choli, lehenga or festive kurta.", wear: "Festive wear · Navratri, garba and celebrations.", quality: "Zinc-alloy design with an oxidised-plated finish." },
	{ id: 13, name: "Rainbow Stone Sparkle Danglers", category: "Dangler Earrings", finish: "Stone", price: 99, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/files/1320031RB_a384bdb3-0223-4d13-8b03-a326cebae411.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/files/1320031RB_a384bdb3-0223-4d13-8b03-a326cebae411.jpg", desc: "Gold-tone sunflower danglers with rainbow-coloured sparkle stones.", use: "A bright pair for parties, festivals or gifting.", wear: "Regular and party wear.", quality: "Lightweight alloy fashion jewellery with coloured stones." },
	{ id: 14, name: "White Stone Hoop Earrings", category: "Hoop Earrings", finish: "Stone", price: 99, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/K-1070W.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/K-1070W.jpg", desc: "Silver-tone hoops set with white sparkle stones.", use: "A minimal pair for western outfits, office or college.", wear: "Regular wear · everyday styling.", quality: "Alloy fashion jewellery with white stones." },
	{ id: 15, name: "Traditional Forming Necklace Set", category: "Necklaces", finish: "Gold-tone", price: 399, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/TxHfT3EAwS.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/TxHfT3EAwS.jpg", desc: "A high-polish gold-tone forming-style necklace with matching drop earrings.", use: "Pair with a silk saree or lehenga for a traditional look.", wear: "Occasional wear · weddings, festivals and pujas.", quality: "Brass/zinc-alloy fashion jewellery with a gold-tone finish. Includes earrings." },
	{ id: 16, name: "Classic Forming Necklace Set", category: "Necklaces", finish: "Gold-tone", price: 299, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1108128.jpg", editorialImage: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1108128.jpg", desc: "A gold-tone forming-style necklace with tassel drops and matching earrings.", use: "Style with traditional outfits for weddings and festive days.", wear: "Occasional wear · weddings and festivals.", quality: "Brass/zinc-alloy fashion jewellery with a gold-tone finish. Includes earrings." },
];

const PRODUCT_CATEGORIES = ["All pieces", "Maang Tikka", "Earrings", "Necklaces", "Waist Chains"];
const CATEGORY_TILES = [
	{ label: "Maang Tikka", image: "/item1.jpg" },
	{ label: "Earrings", image: "/item4.jpg" },
	{ label: "Necklaces", image: "/item3.jpg" },
	{ label: "Waist Chains", image: "/item2.jpg" },
];
const PRICE_OPTIONS = [
	{ label: "Any price", max: 1200 },
	{ label: "Under ₹100", max: 100 },
	{ label: "Under ₹350", max: 350 },
	{ label: "Under ₹700", max: 700 },
];
const OUR_PICK_IDS = [4, 1, 3];
// "Complete the look": a piece that pairs well with each product (shown, never added automatically).
const PAIRS_WITH: Record<number, number> = { 1: 4, 2: 1, 3: 4, 4: 3, 5: 6, 6: 5, 7: 10, 8: 11, 9: 15, 10: 7, 11: 8, 12: 10, 13: 14, 14: 13, 15: 9, 16: 7 };
const PRODUCT_FINISHES = ["All finishes", "Oxidised", "Kundan", "Stone", "Meenakari", "Gold-tone"];
const detailPhotos = (product: Product) => Array.from(new Set([product.image, product.editorialImage].filter(Boolean)));
const STOCK_LIMIT = 30;
const CART_STORAGE_KEY = "trendy-jewellery-cart-v1";
const WHATSAPP_NUMBER = "919279566257";
const GIFT_WRAP_PRICE = 39;
const SAVED_DETAILS_KEY = "trendy-jewellery-delivery-v1";
const GIFT_CHOCOLATE_PRICE = 53;
const ORGANIZATION_DATA = {
	"@context": "https://schema.org",
	"@type": "Organization",
	name: "Trendy Jewellery",
	url: "https://www.trendyjewellery.in",
	logo: "https://www.trendyjewellery.in/logo.jpg",
	sameAs: ["https://www.instagram.com/trendyjewellery777/"],
	contactPoint: { "@type": "ContactPoint", telephone: "+91-92795-66257", contactType: "customer service", areaServed: "IN" },
};
const PRODUCT_STRUCTURED_DATA = {
	"@context": "https://schema.org",
	"@type": "ItemList",
	itemListElement: PRODUCTS.map((product, index) => ({
		"@type": "ListItem",
		position: index + 1,
		item: {
			"@type": "Product",
			name: product.name,
			description: product.desc,
			image: `https://www.trendyjewellery.in${product.image}`,
			category: product.category,
			brand: { "@type": "Brand", name: "Trendy Jewellery" },
			offers: {
				"@type": "Offer",
				price: product.price,
				priceCurrency: "INR",
				availability: "https://schema.org/InStock",
				url: "https://www.trendyjewellery.in/#collection",
			},
		},
	})),
};
const PRODUCT_BLUR_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

const readStoredCart = () => {
	if (typeof window === "undefined") return {} as { [id: number]: number };
	try {
		const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
		if (!savedCart) return {} as { [id: number]: number };
		const parsed = JSON.parse(savedCart) as Record<string, number>;
		return Object.fromEntries(
			Object.entries(parsed)
				.filter(([key, value]) => Number.isFinite(Number(key)) && Number.isFinite(Number(value)) && Number(value) > 0)
				.map(([key, value]) => [Number(key), Math.min(STOCK_LIMIT, Number(value))]),
		) as { [id: number]: number };
	} catch {
		return {} as { [id: number]: number };
	}
};

const cartSubscribers = new Set<() => void>();
const subscribeToCart = (listener: () => void) => {
	cartSubscribers.add(listener);
	window.addEventListener("storage", listener);
	return () => {
		cartSubscribers.delete(listener);
		window.removeEventListener("storage", listener);
	};
};
const getCartSnapshot = () => JSON.stringify(readStoredCart());
const getServerCartSnapshot = () => "{}";

// Smooth scroll with a safety net: some phone browsers (and in-app browsers
// like Instagram's) skip smooth scrolling, so jump there if it hasn't moved.
const glideTo = (top: number) => {
	const target = Math.max(0, Math.round(top));
	window.scrollTo({ top: target, behavior: "smooth" });
	window.setTimeout(() => {
		if (Math.abs(window.scrollY - target) > 40) window.scrollTo(0, target);
	}, 700);
};
const glideToElement = (element: Element | null, offset = 76) => {
	if (!element) return;
	glideTo(element.getBoundingClientRect().top + window.scrollY - offset);
};

export default function StorePage() {
	const { data: session } = useSession();
	const cartSnapshot = useSyncExternalStore(subscribeToCart, getCartSnapshot, getServerCartSnapshot);
	const cart = JSON.parse(cartSnapshot) as { [id: number]: number };
	const setCart: React.Dispatch<React.SetStateAction<{ [id: number]: number }>> = update => {
		const currentCart = readStoredCart();
		const nextCart = typeof update === "function" ? update(currentCart) : update;
		window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
		cartSubscribers.forEach(listener => listener());
	};
	const [showErrors, setShowErrors] = useState(false);
	const [touched, setTouched] = useState<Record<string, boolean>>({});
	const [pinPlace, setPinPlace] = useState("");
	const [phone, setPhone] = useState("");
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [altPhone, setAltPhone] = useState("");
	const [address, setAddress] = useState("");
	const [landmark, setLandmark] = useState("");
	const [pincode, setPincode] = useState("");
	const [toast, setToast] = useState<ToastData | null>(null);
	const [activeCategory, setActiveCategory] = useState("All pieces");
	const [activeFinish, setActiveFinish] = useState("All finishes");
	const [maxPrice, setMaxPrice] = useState(1200);
	const [sortBy, setSortBy] = useState("featured");
	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [detailImageZoomed, setDetailImageZoomed] = useState(false);
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
	const [galleryIndex, setGalleryIndex] = useState(0);
	const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
	const galleryRef = useRef<HTMLDivElement>(null);
	const touchStartX = useRef<number | null>(null);
	const [mobileCheckoutOpen, setMobileCheckoutOpen] = useState(false);
	const [giftWrap, setGiftWrap] = useState(false);
	const [giftChocolate, setGiftChocolate] = useState(false);
	const [giftNote, setGiftNote] = useState("");
	const [ckStep, setCkStep] = useState<0 | 1 | 2>(0);
	const [showAltPhone, setShowAltPhone] = useState(false);
	// Christmas sale: checked in the browser so the banner switches off by itself when the sale ends.
	const [sale, setSale] = useState<Coupon | null>(null);
	const [couponInput, setCouponInput] = useState("");
	const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
	const [couponError, setCouponError] = useState("");
	useEffect(() => { setSale(liveSale()); }, []);
	const applyCoupon = (code: string) => {
		const found = findCoupon(code);
		if (!code.trim()) { setCouponError("Enter a coupon code"); return; }
		if (!found) { setCouponError("That code isn't valid"); return; }
		if (!isCouponLive(found)) { setCouponError("This offer has ended"); return; }
		setAppliedCoupon(found);
		setCouponInput(found.code);
		setCouponError("");
	};
	const removeCoupon = () => { setAppliedCoupon(null); setCouponInput(""); setCouponError(""); };
	useEffect(() => { if (mobileCheckoutOpen) setCkStep(0); }, [mobileCheckoutOpen]);
	// Bring back the delivery details a customer used last time on this device.
	useEffect(() => {
		try {
			const saved = JSON.parse(window.localStorage.getItem(SAVED_DETAILS_KEY) || "null");
			if (saved && typeof saved === "object") {
				if (typeof saved.name === "string") setName(saved.name);
				if (typeof saved.phone === "string") setPhone(saved.phone);
				if (typeof saved.email === "string") setEmail(saved.email);
				if (typeof saved.address === "string") setAddress(saved.address);
				if (typeof saved.pincode === "string") setPincode(saved.pincode);
				if (typeof saved.landmark === "string") setLandmark(saved.landmark);
			}
		} catch { /* nothing saved */ }
	}, []);
	const displayName = session?.user?.name?.trim() || session?.user?.email?.split("@")[0] || "Guest";
	const initials = displayName.split(/\s+/).map(part => part[0]).join("").slice(0, 2).toUpperCase();
	const categoryFor = (product: Product) => product.category.includes("Earrings") ? "Earrings" : product.category === "Necklaces" ? "Necklaces" : product.category === "Maang Tikka" ? "Maang Tikka" : "Waist Chains";
	const visibleProducts = PRODUCTS.filter(product =>
		(activeCategory === "All pieces" || categoryFor(product) === activeCategory) &&
		(activeFinish === "All finishes" || product.finish === activeFinish) &&
		product.price <= maxPrice,
	).sort((a, b) => sortBy === "price-low" ? a.price - b.price : sortBy === "price-high" ? b.price - a.price : 0);
	const resetFilters = () => {
		setActiveCategory("All pieces");
		setActiveFinish("All finishes");
		setMaxPrice(1200);
		setSortBy("featured");
	};
	const shopBy = (update: { category?: string; finish?: string; max?: number }) => {
		setActiveCategory(update.category || "All pieces");
		setActiveFinish(update.finish || "All finishes");
		setMaxPrice(update.max || 1200);
		glideToElement(document.getElementById("collection"));
	};

	useEffect(() => {
		const revealObserver = new IntersectionObserver(entries => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					entry.target.classList.add("is-visible");
					revealObserver.unobserve(entry.target);
				}
			});
		}, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
		document.querySelectorAll("[data-reveal]").forEach(element => revealObserver.observe(element));
		return () => revealObserver.disconnect();
	}, [activeCategory, activeFinish, maxPrice, sortBy]);

	useEffect(() => {
		if (!selectedProduct) return;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape" && !document.querySelector(".tj-lightbox")) setSelectedProduct(null);
		};
		window.addEventListener("keydown", closeOnEscape);
		return () => {
			window.removeEventListener("keydown", closeOnEscape);
			document.body.style.overflow = previousOverflow;
		};
	}, [selectedProduct]);

	useEffect(() => {
		setLightboxIndex(null);
		setGalleryIndex(0);
		setDetailImageZoomed(false);
	}, [selectedProduct]);

	useEffect(() => {
		if (lightboxIndex === null || !selectedProduct) return;
		const count = detailPhotos(selectedProduct).length;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.stopImmediatePropagation();
				setLightboxIndex(null);
			} else if ((event.key === "ArrowRight" || event.key === "ArrowLeft") && count > 1) {
				const step = event.key === "ArrowRight" ? 1 : count - 1;
				setDetailImageZoomed(false);
				setLightboxIndex(index => index === null ? index : (index + step) % count);
			}
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [lightboxIndex, selectedProduct]);

	useEffect(() => {
		if (!mobileCheckoutOpen) return;
		const { body, documentElement } = document;
		const previous = { bodyOverflow: body.style.overflow, htmlOverflow: documentElement.style.overflow };
		body.style.overflow = "hidden";
		documentElement.style.overflow = "hidden";
		const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileCheckoutOpen(false); };
		window.addEventListener("keydown", closeOnEscape);
		return () => {
			body.style.overflow = previous.bodyOverflow;
			documentElement.style.overflow = previous.htmlOverflow;
			window.removeEventListener("keydown", closeOnEscape);
		};
	}, [mobileCheckoutOpen]);

	const router = useRouter();
	const [activeNav, setActiveNav] = useState<"home" | "shop">("home");
	const [accountLoading, setAccountLoading] = useState(false);
	const [bagBump, setBagBump] = useState(0);
	const lastCount = useRef(0);

	// Which bottom-nav tab is current: "Shop" once the collection fills the screen, otherwise "Home".
	useEffect(() => {
		const collection = document.getElementById("collection");
		if (!collection) return;
		const update = () => {
			const rect = collection.getBoundingClientRect();
			setActiveNav(rect.top < window.innerHeight * 0.45 && rect.bottom > window.innerHeight * 0.3 ? "shop" : "home");
		};
		update();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update);
		return () => {
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, []);

	const tapFeedback = () => {
		try {
			navigator.vibrate?.(8);
		} catch {
			/* vibration not supported */
		}
	};
	const goHome = () => {
		tapFeedback();
		setActiveNav("home");
		glideTo(0);
	};
	const goShop = () => {
		tapFeedback();
		setActiveNav("shop");
		glideToElement(document.getElementById("collection"));
	};
	const goBag = () => {
		tapFeedback();
		if (cartItemCount === 0) {
			showPrompt("Your bag is empty", "Pick a piece you love — it\u2019ll wait here for you.");
			glideToElement(document.getElementById("collection"));
			return;
		}
		scrollToPayment();
	};
	const goAccount = () => {
		tapFeedback();
		setAccountLoading(true);
		router.push(session ? "/dashboard" : "/login");
	};

	// Show the town for a valid pincode (India Post). Best effort: silently skipped if unavailable.
	useEffect(() => {
		if (!/^[1-9]\d{5}$/.test(pincode)) {
			setPinPlace("");
			return;
		}
		const controller = new AbortController();
		const timer = window.setTimeout(() => controller.abort(), 4000);
		fetch(`https://api.postalpincode.in/pincode/${pincode}`, { signal: controller.signal })
			.then(response => response.json())
			.then((result: Array<{ Status?: string; PostOffice?: Array<{ District?: string; State?: string }> }>) => {
				const office = result?.[0]?.Status === "Success" ? result[0].PostOffice?.[0] : undefined;
				setPinPlace(office?.District && office?.State ? `${office.District}, ${office.State}` : "");
			})
			.catch(() => setPinPlace(""))
			.finally(() => window.clearTimeout(timer));
		return () => {
			controller.abort();
			window.clearTimeout(timer);
		};
	}, [pincode]);

	const showPrompt = (title: string, text: string, tone: ToastData["tone"] = "info") => {
		setToast({ id: Date.now(), title, text, tone });
	};
	const dismissPrompt = React.useCallback(() => setToast(null), []);
	const showCartFeedback = (id: number, message: string, restoreQuantity = 0) => {
		const product = PRODUCTS.find(item => item.id === id);
		const name = product?.name || "This piece";
		const base = { id: Date.now(), text: name, image: product?.image };
		if (message === "Removed from cart") setToast({ ...base, title: "Removed from bag", tone: "removed", action: restoreQuantity > 0 ? { label: "Undo", onClick: () => setCart(prev => ({ ...prev, [id]: restoreQuantity })) } : undefined });
		else if (message === "Stock limit reached") setToast({ ...base, title: "That\u2019s all we have", text: `Only ${STOCK_LIMIT} of this piece per order.`, tone: "info" });
		else setToast({ ...base, title: message === "Added to cart" ? "Added to your bag" : "Bag updated", tone: "done" });
	};

	const updateQuantity = (id: number, delta: number) => setCart(prev => {
		const currentQuantity = prev[id] || 0;
		const updated = currentQuantity + delta;
		if (updated <= 0) {
			const copy = { ...prev };
			delete copy[id];
			if (Object.values(copy).reduce((count, quantity) => count + quantity, 0) === 0) setMobileCheckoutOpen(false);
			if (currentQuantity > 0) {
				showCartFeedback(id, "Removed from cart", currentQuantity);
			}
			return copy;
		}
		const nextQuantity = Math.min(STOCK_LIMIT, updated);
		if (delta > 0) {
			showCartFeedback(id, nextQuantity > currentQuantity ? "Added to cart" : "Cart updated");
		}
		return { ...prev, [id]: nextQuantity };
	});
	const addToCart = (id: number) => {
		setCart(prev => {
			const currentQuantity = prev[id] || 0;
			if (currentQuantity >= STOCK_LIMIT) {
				showCartFeedback(id, "Stock limit reached");
				return prev;
			}
			const nextQuantity = Math.min(STOCK_LIMIT, currentQuantity + 1);
			showCartFeedback(id, "Added to cart");
			return { ...prev, [id]: nextQuantity };
		});
	};
	const buyProductNow = (id: number) => {
		addToCart(id);
		setMobileCheckoutOpen(true);
	};
	const clearCart = () => {
		setCart({});
		setMobileCheckoutOpen(false);
		showPrompt("Bag cleared", "Start fresh whenever you like.", "done");
	};
	const cartItemCount = Object.values(cart).reduce((totalCount, quantity) => totalCount + quantity, 0);
	useEffect(() => { if (cartItemCount === 0) setCkStep(0); }, [cartItemCount]); // eslint-disable-line react-hooks/exhaustive-deps
	// Wake the payment server as soon as checkout is in sight, so "Pay" opens PhonePe quickly.
	const lastWarm = useRef(0);
	useEffect(() => {
		if (cartItemCount === 0) return;
		const warm = () => {
			if (Date.now() - lastWarm.current < 4 * 60 * 1000) return;
			lastWarm.current = Date.now();
			fetch("/api/checkout", { cache: "no-store" }).catch(() => { lastWarm.current = 0; });
		};
		warm();
		const interval = window.setInterval(warm, 4 * 60 * 1000 + 1000);
		return () => window.clearInterval(interval);
	}, [cartItemCount > 0, mobileCheckoutOpen]); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (cartItemCount > lastCount.current) setBagBump(value => value + 1);
		lastCount.current = cartItemCount;
	}, [cartItemCount]);
	const scrollToPayment = () => {
		if (cartItemCount > 0 && window.matchMedia("(max-width: 699px)").matches) {
			setMobileCheckoutOpen(true);
			return;
		}
		const checkout = document.querySelector(".checkout-panel");
		if (checkout) glideToElement(checkout);
		else showPrompt("Your bag is empty", "Add a piece to begin checkout.");
	};
	const subtotal = Object.entries(cart).reduce((acc, [id, qty]) => {
		const product = PRODUCTS.find(p => p.id === Number(id));
		return acc + (product ? product.price * qty : 0);
	}, 0);
	// Prices already include GST. Gift extras are optional; chocolate only comes with gift wrap.
	const giftWrapCost = giftWrap ? GIFT_WRAP_PRICE : 0;
	const giftChocolateCost = giftWrap && giftChocolate ? GIFT_CHOCOLATE_PRICE : 0;
	// Coupon comes off jewellery only; the server works out the same amount before payment.
	const couponOff = appliedCoupon && isCouponLive(appliedCoupon) && subtotal > 0 ? couponDiscount(subtotal, appliedCoupon) : 0;
	const jewelleryPaid = subtotal - couponOff;
	const total = jewelleryPaid + giftWrapCost + giftChocolateCost;
	const gstIncluded = Math.round((jewelleryPaid - jewelleryPaid / 1.03 + giftWrapCost - giftWrapCost / 1.18 + giftChocolateCost - giftChocolateCost / 1.05) * 100) / 100;
	const phoneDigits = phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
	const fieldErrors: Record<string, string> = {};
	if (name.trim().length < 2) fieldErrors.name = "Enter your full name";
	if (!/^[6-9]\d{9}$/.test(phoneDigits)) fieldErrors.phone = "Enter a 10-digit mobile number";
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) fieldErrors.email = "Enter an email like name@gmail.com";
	if (address.trim().length < 10) fieldErrors.address = "Add house no., street, area and city";
	if (!/^[1-9]\d{5}$/.test(pincode)) fieldErrors.pincode = "Enter your 6-digit pincode";
	const detailsDone = Object.keys(fieldErrors).length === 0;
	const fieldState = (key: string, filled: boolean) => {
		const shown = showErrors || touched[key];
		if (fieldErrors[key] && shown) return "is-invalid";
		if (!fieldErrors[key] && filled) return "is-valid";
		return "";
	};
	const touch = (key: string) => setTouched(previous => (previous[key] ? previous : { ...previous, [key]: true }));
	const missingCount = Object.keys(fieldErrors).length;

	const createPendingPhonePeOrder = async (): Promise<{ orderId: string; paymentUrl: string } | null> => {
		if (!Object.keys(cart).length) {
			showPrompt("Your bag is empty", "Add a piece to begin checkout.");
			return null;
		}
		if (Object.keys(fieldErrors).length) {
			setShowErrors(true);
			dismissPrompt();
			// Bring the first field that needs attention into view and put the cursor in it.
			window.setTimeout(() => {
				const form = Array.from(document.querySelectorAll<HTMLElement>(".shipping-fields")).find(element => element.offsetParent !== null);
				const first = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
				if (first) {
					first.scrollIntoView({ behavior: "smooth", block: "center" });
					first.focus({ preventScroll: true });
				}
			}, 60);
			try {
				navigator.vibrate?.([10, 40, 10]);
			} catch {
				/* vibration not supported */
			}
			return null;
		}
		dismissPrompt();
		try {
			const response = await fetch("/api/checkout", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					cart: { ...cart, ...(giftWrap ? { "gift-wrap": 1 } : {}), ...(giftWrap && giftChocolate ? { "dairy-milk": 1 } : {}) },
					giftNote: giftWrap ? giftNote : "",
					coupon: couponOff > 0 && appliedCoupon ? appliedCoupon.code : "",
					name,
					email,
					phone,
					address: `${address}${landmark ? `, ${landmark}` : ""}`,
					pincode,
					userId: session?.user?.id || null,
				}),
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error || "Could not create pending order");
			if (!result.orderId || typeof result.paymentUrl !== "string" || !result.paymentUrl.startsWith("https://")) {
				throw new Error("The payment request could not be prepared. Please try again.");
			}
			return { orderId: String(result.orderId), paymentUrl: result.paymentUrl };
		} catch (error) {
			throw new Error(error instanceof Error ? error.message : "Unable to start payment.");
		}
	};
	// Checkout in three short steps: Bag → Delivery → Pay. One clear button at the bottom of each step.
	const goToStep = (step: 0 | 1 | 2) => {
		setCkStep(step);
		window.setTimeout(() => {
			const scroller = document.querySelector<HTMLElement>(".mobile-checkout-drawer");
			if (scroller && scroller.offsetParent !== null) scroller.scrollTo({ top: 0, behavior: "smooth" });
			else document.getElementById("checkout")?.scrollIntoView({ behavior: "smooth", block: "start" });
		}, 30);
	};
	const continueToPay = () => {
		if (!detailsDone) {
			setShowErrors(true);
			window.setTimeout(() => {
				const form = Array.from(document.querySelectorAll<HTMLElement>(".shipping-fields")).find(element => element.offsetParent !== null);
				const first = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
				if (first) { first.scrollIntoView({ behavior: "smooth", block: "center" }); first.focus({ preventScroll: true }); }
			}, 60);
			try { navigator.vibrate?.([10, 40, 10]); } catch { /* not supported */ }
			return;
		}
		try { window.localStorage.setItem(SAVED_DETAILS_KEY, JSON.stringify({ name, phone, email, address, pincode, landmark })); } catch { /* storage blocked */ }
		goToStep(2);
	};
	const textField = (fieldId: string, key: string, label: string, value: string, set: (value: string) => void, props: Record<string, unknown> = {}, hint?: string) => {
		const state = fieldState(key, value.trim().length > 0);
		return <div className={`ck-field ${state}`} key={key}>
			<label htmlFor={fieldId}>{label}{hint && <em> {hint}</em>}</label>
			<div className="ck-input"><input id={fieldId} value={value} onChange={event => set(event.target.value)} onBlur={() => touch(key)} aria-invalid={state === "is-invalid"} aria-describedby={`${fieldId}-msg`} required {...props} />{state === "is-valid" && <span className="ck-tick" aria-hidden="true">✓</span>}</div>
			{state === "is-invalid" ? <small className="ck-msg" id={`${fieldId}-msg`}>{fieldErrors[key]}</small> : key === "pincode" && pinPlace ? <small className="ck-place" id={`${fieldId}-msg`}>📍 {pinPlace}</small> : null}
		</div>;
	};
	const renderCheckoutPanel = (id?: string) => {
		const pre = id || "sheet";
		const steps = ["Bag", "Delivery", "Pay"];
		const giftTotal = (giftWrap ? GIFT_WRAP_PRICE : 0) + (giftWrap && giftChocolate ? GIFT_CHOCOLATE_PRICE : 0);
		return <aside className="checkout-panel ck ck-v2" id={id}>
		<ol className="ck-steps" aria-label="Checkout steps">
			{steps.map((label, index) => <li key={label} className={index < ckStep ? "is-done" : index === ckStep ? "is-current" : ""}>
				<button type="button" disabled={index > ckStep} onClick={() => index < ckStep && goToStep(index as 0 | 1 | 2)} aria-current={index === ckStep ? "step" : undefined}><span>{index < ckStep ? "✓" : index + 1}</span>{label}</button>
			</li>)}
		</ol>

		{ckStep === 0 && <div className="ck-stage" key="bag">
			<section className="ck-block" aria-labelledby={`${pre}-bag`}>
				<div className="ck-block-head"><h3 id={`${pre}-bag`}>Your bag <small>{cartItemCount} item{cartItemCount === 1 ? "" : "s"}</small></h3></div>
				<div className="ck-items">{Object.entries(cart).map(([itemId, qty]) => { const item = PRODUCTS.find(product => product.id === Number(itemId)); if (!item) return null; return <div className="ck-item" key={itemId}>
					<img src={item.image} alt="" />
					<div className="ck-item-info">
						<strong>{item.name}</strong>
						<span>₹{item.price.toLocaleString("en-IN")} each</span>
						<div className="ck-qty"><button type="button" aria-label={qty === 1 ? `Remove ${item.name}` : `Remove one ${item.name}`} onClick={() => updateQuantity(item.id, -1)}>{qty === 1 ? "🗑" : "−"}</button><b aria-live="polite">{qty}</b><button type="button" aria-label={`Add one ${item.name}`} onClick={() => addToCart(item.id)} disabled={qty >= STOCK_LIMIT}>+</button></div>
					</div>
					<strong className="ck-line">₹{(item.price * qty).toLocaleString("en-IN")}</strong>
				</div>; })}</div>
				{(() => { const ids = Object.keys(cart).map(Number); const suggestion = ids.map(itemId => PAIRS_WITH[itemId]).find(pairId => pairId && !cart[pairId]); const pair = PRODUCTS.find(item => item.id === suggestion); if (!pair) return null; return <div className="ck-suggest"><img src={pair.image} alt="" /><div><small>Pairs well with your bag</small><strong>{pair.name}</strong></div><button type="button" onClick={() => addToCart(pair.id)}>+ Add ₹{pair.price.toLocaleString("en-IN")}</button></div>; })()}
			</section>
			<section className={`ck-block ck-gift${giftWrap ? " is-on" : ""}`} aria-labelledby={`${pre}-gift`}>
				<label className="ck-gift-main">
					<span className="ck-gift-art" aria-hidden="true"><img src="/gift-wrap.png" alt="" width={56} height={56} /></span>
					<span className="ck-gift-copy"><strong id={`${pre}-gift`}>Make it a gift</strong><small>Gift box, satin ribbon and a handwritten card · ₹{GIFT_WRAP_PRICE}</small></span>
					<input type="checkbox" className="ck-switch" checked={giftWrap} onChange={event => { setGiftWrap(event.target.checked); if (!event.target.checked) setGiftChocolate(false); }} />
				</label>
				{giftWrap && <div className="ck-gift-more">
					<label className="ck-gift-choc">
						<input type="checkbox" checked={giftChocolate} onChange={event => setGiftChocolate(event.target.checked)} />
						<img src="/gift-chocolate.png" alt="" width={40} height={40} />
						<span><strong>Add a Dairy Milk (46 g)</strong><small>Tucked inside the box · ₹{GIFT_CHOCOLATE_PRICE}</small></span>
					</label>
					<label className="ck-gift-note">Message for the card <em>optional</em>
						<textarea value={giftNote} maxLength={150} rows={2} onChange={event => setGiftNote(event.target.value)} placeholder="Happy birthday, Didi! ✨" />
						<small>{150 - giftNote.length} characters left · we never put the price inside</small>
					</label>
				</div>}
			</section>
			<section className={`ck-block ck-coupon${couponOff > 0 ? " is-on" : ""}`} aria-labelledby={`${pre}-coupon`}>
				<h3 id={`${pre}-coupon`}>Coupon</h3>
				{couponOff > 0 && appliedCoupon ? <div className="ck-coupon-applied">
					<span><b>{appliedCoupon.code}</b> applied · {appliedCoupon.percent}% off jewellery</span>
					<strong>−₹{couponOff.toLocaleString("en-IN")}</strong>
					<button type="button" className="ck-link" onClick={removeCoupon}>Remove</button>
				</div> : <>
					<form className="ck-coupon-form" onSubmit={event => { event.preventDefault(); applyCoupon(couponInput); }}>
						<input value={couponInput} onChange={event => { setCouponInput(event.target.value.toUpperCase()); setCouponError(""); }} placeholder="Enter coupon code" aria-label="Coupon code" autoCapitalize="characters" autoComplete="off" aria-invalid={couponError ? true : undefined} />
						<button type="submit">Apply</button>
					</form>
					{couponError && <p className="ck-coupon-error" role="alert">{couponError}</p>}
					{sale && !couponError && <button type="button" className="ck-coupon-chip" onClick={() => applyCoupon(sale.code)}>🎄 Tap to apply <b>{sale.code}</b> · {sale.percent}% off till {sale.endsLabel}</button>}
				</>}
			</section>
			<ul className="ck-perks"><li>🚚 Free delivery</li><li>↩ 14-day returns</li><li>🔒 Secure payment</li></ul>
		</div>}

		{ckStep === 1 && <div className="ck-stage" key="delivery">
			<section className="ck-block shipping-fields" aria-labelledby={`${pre}-details`}>
				<h3 id={`${pre}-details`}>Where should we deliver?</h3>
				<p className="ck-sub">Takes about 30 seconds. We&apos;ll remember it for next time.</p>
				{showErrors && missingCount > 0 && <p className="ck-form-alert" role="alert">Almost there: {missingCount === 1 ? "1 detail needs" : `${missingCount} details need`} a quick fix below.</p>}
				{textField(`${pre}-phone`, "phone", "Mobile number", phone, value => setPhone(value.replace(/[^\d+ ]/g, "").slice(0, 14)), { type: "tel", inputMode: "numeric", autoComplete: "tel", placeholder: "10-digit mobile", enterKeyHint: "next" }, "for delivery updates")}
				{textField(`${pre}-pincode`, "pincode", "Pincode", pincode, value => setPincode(value.replace(/\D/g, "").slice(0, 6)), { inputMode: "numeric", autoComplete: "postal-code", placeholder: "e.g. 827013", enterKeyHint: "next" }, "we'll fill your city")}
				{textField(`${pre}-name`, "name", "Full name", name, value => setName(value), { autoComplete: "name", placeholder: "Name on the parcel", enterKeyHint: "next" })}
				{(() => { const fieldId = `${pre}-address`; const state = fieldState("address", address.trim().length > 0); return <div className={`ck-field ${state}`}>
					<label htmlFor={fieldId}>House no., street & area</label>
					<div className="ck-input"><textarea id={fieldId} value={address} onChange={event => setAddress(event.target.value)} onBlur={() => touch("address")} autoComplete="street-address" placeholder={pinPlace ? `House no., street, area, ${pinPlace.split(",")[0]}` : "House no., street, area, city"} rows={2} aria-invalid={state === "is-invalid"} aria-describedby={`${fieldId}-msg`} required />{state === "is-valid" && <span className="ck-tick" aria-hidden="true">✓</span>}</div>
					{state === "is-invalid" && <small className="ck-msg" id={`${fieldId}-msg`}>{fieldErrors.address}</small>}
				</div>; })()}
				<div className="ck-field"><label htmlFor={`${pre}-landmark`}>Landmark <em>optional</em></label><div className="ck-input"><input id={`${pre}-landmark`} value={landmark} onChange={event => setLandmark(event.target.value)} placeholder="Near temple, school…" /></div></div>
				{textField(`${pre}-email`, "email", "Email", email, value => setEmail(value.trim()), { type: "email", inputMode: "email", autoComplete: "email", placeholder: "name@gmail.com", enterKeyHint: "done" }, "for your receipt")}
				{showAltPhone ? <div className="ck-field"><label htmlFor={`${pre}-alt`}>Alternate mobile <em>optional</em></label><div className="ck-input"><input id={`${pre}-alt`} type="tel" inputMode="numeric" value={altPhone} onChange={event => setAltPhone(event.target.value)} /></div></div>
					: <button type="button" className="ck-link ck-add-alt" onClick={() => setShowAltPhone(true)}>+ Add an alternate mobile number</button>}
			</section>
		</div>}

		{ckStep === 2 && <div className="ck-stage" key="pay">
			<section className="ck-block ck-review">
				<div className="ck-review-row">
					<div><small>Deliver to</small><strong>{name}</strong><span>{address}{landmark ? `, near ${landmark}` : ""}</span><span>{pinPlace ? `${pinPlace} · ` : ""}{pincode}</span><span>📞 {phone}</span></div>
					<button type="button" className="ck-link" onClick={() => goToStep(1)}>Change</button>
				</div>
				<div className="ck-review-row">
					<div><small>Your order</small><div className="ck-thumbs">{Object.entries(cart).map(([itemId, qty]) => { const item = PRODUCTS.find(product => product.id === Number(itemId)); return item ? <span key={itemId}><img src={item.image} alt={item.name} />{qty > 1 && <b>×{qty}</b>}</span> : null; })}{giftWrap && <span><img src="/gift-wrap.png" alt="Gift wrap" /></span>}</div></div>
					<button type="button" className="ck-link" onClick={() => goToStep(0)}>Edit</button>
				</div>
			</section>
			<section className="ck-block" aria-labelledby={`${pre}-pay`}>
				<h3 id={`${pre}-pay`}>Price details</h3>
				<div className="ck-summary">
					<p><span>Items ({cartItemCount})</span><span>₹{subtotal.toLocaleString("en-IN")}</span></p>
					{couponOff > 0 && appliedCoupon && <p className="ck-discount"><span>Coupon {appliedCoupon.code}</span><span>−₹{couponOff.toLocaleString("en-IN")}</span></p>}
					{giftWrap && <p><span>Gift wrap</span><span>₹{GIFT_WRAP_PRICE}</span></p>}
					{giftWrap && giftChocolate && <p><span>Dairy Milk (46 g)</span><span>₹{GIFT_CHOCOLATE_PRICE}</span></p>}
					<p><span>Delivery</span><span className="ck-free">Free</span></p>
					<p className="ck-total"><span>Total</span><strong>₹{total.toLocaleString("en-IN")}</strong></p>
					<p className="ck-gst-note"><span>Includes GST of ₹{gstIncluded.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></p>
				</div>
			</section>
			<p className="ck-trust"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>You&apos;ll pay on PhonePe with UPI, card, net banking or wallet. We confirm your order by email right after.</p>
		</div>}

		<p className="ck-help"><a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Trendy Jewellery, I need help with my order.")}`} target="_blank" rel="noopener noreferrer">Need help? Message us</a></p>
		<div className="ck-footer">
			{ckStep < 2 && <div className="ck-footer-total"><small>{ckStep === 0 ? "Total" : "To pay"}</small><strong>₹{total.toLocaleString("en-IN")}</strong>{couponOff > 0 ? <em className="ck-saved">You save ₹{couponOff.toLocaleString("en-IN")}</em> : giftTotal > 0 && <em>incl. gift</em>}</div>}
			{ckStep === 0 && <button type="button" className="ck-next" onClick={() => goToStep(detailsDone ? 2 : 1)}>{detailsDone ? "Review & pay" : "Continue"} <span aria-hidden="true">→</span></button>}
			{ckStep === 1 && <button type="button" className="ck-next" onClick={continueToPay}>{detailsDone ? "Continue to payment" : "Continue"} <span aria-hidden="true">→</span></button>}
			{ckStep === 2 && <div className="ck-footer-pay"><UPICheckoutButton amount={total} onPaymentInitiated={createPendingPhonePeOrder} /></div>}
		</div>
	</aside>;
	};

	const productCard = (product: Product) => {
		const quantity = cart[product.id] || 0;
		const openDetail = () => { setDetailImageZoomed(false); setSelectedProduct(product); };
		return <motion.article key={product.id} className="tj-card" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.45, ease: "easeOut" }}>
			<button className="tj-card-media" type="button" aria-label={`View details for ${product.name}`} onClick={openDetail}>
				<Image className="tj-card-img" src={product.image} alt={product.name} fill sizes="(max-width: 699px) 50vw, (max-width: 1100px) 33vw, 25vw" placeholder="blur" blurDataURL={PRODUCT_BLUR_DATA_URL} />
				<Image className="tj-card-img tj-card-img-alt" src={product.editorialImage} alt="" fill sizes="(max-width: 699px) 50vw, (max-width: 1100px) 33vw, 25vw" placeholder="blur" blurDataURL={PRODUCT_BLUR_DATA_URL} />
				{OUR_PICK_IDS.includes(product.id) && <span className="tj-badge">Our pick</span>}
			</button>
			<div className="tj-card-body">
				<span className="tj-card-cat">{product.finish} · {product.category}</span>
				<h3><button type="button" onClick={openDetail}>{product.name}</button></h3>
				<p className="tj-price">₹{product.price.toLocaleString("en-IN")} <span className="tj-price-note">incl. GST · free delivery</span></p>
				<div className="tj-card-actions">
					<button className="tj-btn tj-btn-dark" type="button" onClick={() => addToCart(product.id)} disabled={quantity >= STOCK_LIMIT}>{quantity ? `In bag · ${quantity}` : "Add to bag"}</button>
				</div>
			</div>
		</motion.article>;
	};

	return <><div className="storefront tj" id="top">
		<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PRODUCT_STRUCTURED_DATA) }} />
		<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_DATA) }} />
		{sale && <button type="button" className="tj-sale-bar" onClick={() => { applyCoupon(sale.code); showPrompt(`${sale.code} applied`, `${sale.percent}% off all jewellery at checkout, till ${sale.endsLabel}.`, "done"); }}>
			<span aria-hidden="true">🎄</span> <b>{sale.label}:</b> {sale.percent}% off all jewellery with code <span className="tj-sale-code">{sale.code}</span> <em>Tap to apply · till {sale.endsLabel}</em>
		</button>}
		<div className="tj-announce">Free delivery across India <span aria-hidden="true">·</span> 14-day easy returns<em className="tj-announce-extra"><span aria-hidden="true">·</span> Secure PhonePe payments</em></div>
		<header className="tj-header">
			<a className="tj-logo" href="#top" aria-label="Trendy Jewellery home"><img className="tj-logo-mark" src="/logo-mark.png" alt="" width={34} height={34} />Trendy<span>Jewellery</span></a>
			<nav className="tj-nav" aria-label="Store sections"><a href="#collection">Shop all</a><button type="button" onClick={() => shopBy({ category: "Earrings" })}>Earrings</button><button type="button" onClick={() => shopBy({ category: "Necklaces" })}>Necklaces</button><button type="button" onClick={() => shopBy({ category: "Maang Tikka" })}>Maang Tikka</button><a href="#style-finder">Style finder</a></nav>
			<div className="tj-header-actions">
				<Link className="tj-account" href={session ? "/dashboard" : "/login"} aria-label={session ? `Account: ${displayName}` : "Log in or sign up"}><span className="tj-avatar">{session ? initials : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>}</span><span className="tj-account-label">{session ? displayName : "Log in"}</span></Link>
				<button className="tj-bag" type="button" aria-label={`${cartItemCount} items in bag. Review bag and checkout.`} onClick={scrollToPayment}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>{cartItemCount > 0 && <b key={bagBump} className="tj-bump">{cartItemCount}</b>}</button>
			</div>
		</header>

		<section className="tj-hero">
			<div className="tj-hero-media"><Image src="/item1-alt.jpg" alt="Woman wearing an oxidised maang tikka and choker with a red silk saree" fill priority sizes="(max-width: 899px) 100vw, 55vw" /></div>
			<div className="tj-hero-copy">
				<p className="tj-eyebrow">The wedding &amp; festive edit</p>
				<h1>Heirloom looks, everyday prices.</h1>
				<p>Hand-finished oxidised, kundan and stone jewellery from Chas, Bokaro. From ₹54 including GST, delivered free anywhere in India.</p>
				<div className="tj-hero-actions"><a className="tj-btn tj-btn-dark tj-btn-lg" href="#collection">Shop the collection</a><a className="tj-btn tj-btn-light tj-btn-lg" href="#style-finder">Find my style</a></div>
			</div>
		</section>

		<section className="tj-section tj-cats" aria-labelledby="cats-title">
			<h2 id="cats-title" className="tj-h2">Shop by category</h2>
			<div className="tj-cat-row">{CATEGORY_TILES.map(tile => <button key={tile.label} type="button" className="tj-cat" onClick={() => shopBy({ category: tile.label })}><span className="tj-cat-img"><Image src={tile.image} alt="" fill sizes="120px" /></span><span>{tile.label}</span></button>)}</div>
		</section>

		<section className="tj-promise" aria-label="Our promise">
			<div><b>14-day returns</b><span>Replacement or refund, no questions asked</span></div>
			<div><b>Secure payments</b><span>Pay safely with PhonePe and UPI</span></div>
			<div><b>All-India delivery</b><span>Ships from Chas, Jharkhand</span></div>
			<div><b>Purchase certificate</b><span>Included with every order</span></div>
		</section>

		<main className={`tj-shop${cartItemCount ? " has-cart" : ""}`}>
			<div className="tj-catalog" id="collection">
				<div className="tj-shop-head">
					<div><p className="tj-eyebrow">The collection</p><h2 className="tj-h2">Find your finishing touch</h2></div>
					<span className="tj-count">{visibleProducts.length} {visibleProducts.length === 1 ? "piece" : "pieces"}</span>
				</div>
				<div className="tj-toolbar">
					<div className="tj-chips" role="group" aria-label="Filter by category">{PRODUCT_CATEGORIES.map(category => <button key={category} type="button" className="tj-chip" aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>{category === "All pieces" ? "All" : category}</button>)}</div>
					<div className="tj-selects">
						<label><span className="tj-sr">Finish</span><select value={activeFinish} onChange={event => setActiveFinish(event.target.value)}>{PRODUCT_FINISHES.map(finish => <option key={finish} value={finish}>{finish === "All finishes" ? "All finishes" : finish}</option>)}</select></label>
						<label><span className="tj-sr">Price</span><select value={maxPrice} onChange={event => setMaxPrice(Number(event.target.value))}>{PRICE_OPTIONS.map(option => <option key={option.label} value={option.max}>{option.label}</option>)}</select></label>
						<label><span className="tj-sr">Sort</span><select value={sortBy} onChange={event => setSortBy(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
					</div>
				</div>
				<div className="tj-grid">{visibleProducts.map(productCard)}</div>
				{visibleProducts.length === 0 && <div className="tj-empty"><p>No pieces match these filters yet.</p><button className="tj-btn tj-btn-light" type="button" onClick={resetFilters}>Clear filters</button></div>}
			</div>
			{cartItemCount > 0 && renderCheckoutPanel("checkout")}
		</main>

		<section className="tj-section tj-edits" aria-labelledby="edits-title">
			<h2 id="edits-title" className="tj-h2">Shop the edit</h2>
			<div className="tj-edit-grid">
				<button type="button" className="tj-edit tj-edit-tall" onClick={() => shopBy({ category: "Necklaces" })}><Image src="/item3-alt.jpg" alt="Woman wearing a layered pearl necklace with an emerald silk saree" fill sizes="(max-width: 699px) 100vw, 50vw" /><span><small>Statement</small>Necklaces for the big day</span></button>
				<button type="button" className="tj-edit" onClick={() => shopBy({ finish: "Oxidised" })}><Image src="/item4-alt.jpg" alt="Oxidised jhumkis with turquoise stones" fill sizes="(max-width: 699px) 100vw, 25vw" /><span><small>Oxidised</small>The silver-tone edit</span></button>
				<button type="button" className="tj-edit" onClick={() => shopBy({ max: 350 })}><Image src="/item5-alt.jpg" alt="Oxidised dangler earrings" fill sizes="(max-width: 699px) 100vw, 25vw" /><span><small>Gifting</small>Under ₹350</span></button>
				<button type="button" className="tj-edit tj-edit-wide" onClick={() => shopBy({ finish: "Kundan" })}><Image src="/item2-alt.jpg" alt="Kundan waist chain worn over an ivory saree" fill sizes="(max-width: 699px) 100vw, 50vw" /><span><small>Kundan</small>Bridal waist chains</span></button>
			</div>
		</section>

		<section className="tj-section tj-motion" aria-labelledby="motion-title">
			<div className="tj-motion-frame">
				<video src="/reels/jhumka-edit.mp4" poster="/reels/jhumka-edit.jpg" autoPlay muted loop playsInline preload="metadata" aria-label="A woman in a pink kurta showing oxidised jhumkas in warm window light" />
			</div>
			<div className="tj-motion-copy">
				<p className="tj-kicker">In motion</p>
				<h2 id="motion-title" className="tj-h2">The oxidised jhumka edit</h2>
				<p>Silver-tone jhumkas that catch the light every time you turn. Pair them with a bright kurta for festive days, or a plain white one for every day.</p>
				<button type="button" className="tj-btn tj-btn-dark tj-btn-lg" onClick={() => shopBy({ finish: "Oxidised" })}>Shop oxidised pieces</button>
			</div>
		</section>

		<div className="tj-section tj-narrow">
			<StyleFinder products={PRODUCTS} onAdd={addToCart} />
		</div>

		<section className="tj-section tj-story" aria-labelledby="story-title">
			<div className="tj-story-media"><Image src="/item4.jpg" alt="Maharani oxidised stone jhumkis on a gold stand" fill sizes="(max-width: 899px) 100vw, 45vw" /></div>
			<div>
				<p className="tj-eyebrow">Our story</p>
				<h2 id="story-title" className="tj-h2">Small shop. Big on detail.</h2>
				<p>Trendy Jewellery is a Udyam-registered business in Chas, Bokaro. We pick oxidised, kundan and stone designs for weddings, festivals and everyday wear, and keep prices honest: fashion jewellery that looks special without the fine-jewellery price.</p>
				<ul className="tj-facts"><li><b>₹54</b><span>Starting price, GST incl.</span></li><li><b>14 days</b><span>Easy returns</span></li><li><b>All India</b><span>Delivery</span></li></ul>
			</div>
		</section>

		<div className="tj-section tj-narrow"><LeadCapture /></div>

		<section className="tj-section tj-policies" id="returns" aria-labelledby="customer-policies-title">
			<h2 id="customer-policies-title" className="tj-h2">Your purchase, thoughtfully covered</h2>
			<div className="tj-policy-grid">
				<article><h3>Custom purchase certificate</h3><p>A certificate identifying your purchased piece is included in the parcel. It confirms your purchase; it is not a hallmark or gem-testing report.</p></article>
				<article><h3>14-day return, replacement or refund</h3><p>No questions asked. Contact us within 14 days of delivery to request a return and choose a replacement or refund.</p></article>
				<article><h3>Simple jewellery care</h3><p>Keep pieces away from water, perfume and cosmetics. Wipe gently after wear and store separately in a dry place.</p></article>
			</div>
		</section>

		<section className="tj-insta">
			<p className="tj-eyebrow">Follow along</p>
			<h2 className="tj-h2">See every piece styled on Instagram</h2>
			<a className="tj-btn tj-btn-dark" href="https://www.instagram.com/trendyjewellery777/" target="_blank" rel="noopener noreferrer">@trendyjewellery777</a>
		</section>

		{cartItemCount === 0 && <a className="tj-help" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Trendy Jewellery, I have a question.")}`} target="_blank" rel="noopener noreferrer" aria-label="Need help? Message us"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z" /><path d="M8.5 9.5h7M8.5 12.5h4.5" /></svg></a>}

		{cartItemCount > 0 && !mobileCheckoutOpen && <button className="quick-checkout-shortcut" type="button" onClick={() => setMobileCheckoutOpen(true)}><span>{cartItemCount} item{cartItemCount === 1 ? "" : "s"} · ₹{total.toLocaleString("en-IN")}</span><strong>Checkout</strong></button>}
		{selectedProduct && <div className="detail-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedProduct(null); }}><section className="product-detail-sheet tj-detail" role="dialog" aria-modal="true" aria-labelledby="detail-title">
			<button className="detail-close" type="button" aria-label="Close product details" onClick={() => setSelectedProduct(null)}>×</button>
			<div className="tj-gallery" aria-label="Product photos" ref={galleryRef} onScroll={event => { const el = event.currentTarget; if (el.clientWidth) setGalleryIndex(Math.round(el.scrollLeft / el.clientWidth)); }}>
				{detailPhotos(selectedProduct).map((src, index) => <button key={`${index}-${src}`} type="button" className="tj-gallery-slide" aria-label={`View photo ${index + 1} full screen`} onClick={() => { setDetailImageZoomed(false); setZoomOrigin("50% 50%"); setLightboxIndex(index); }}><img src={src} alt={index === 0 ? selectedProduct.name : `${selectedProduct.name}, styled`} /><span className="tj-gallery-expand" aria-hidden="true">⤢</span></button>)}
			</div>
			{detailPhotos(selectedProduct).length > 1 && <div className="tj-gallery-thumbs" aria-label="Choose a photo">{detailPhotos(selectedProduct).map((src, index) => <button key={`thumb-${index}`} type="button" className={index === galleryIndex ? "is-active" : ""} aria-label={`Show photo ${index + 1}`} onClick={() => { const el = galleryRef.current; if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" }); setGalleryIndex(index); }}><img src={src} alt="" /></button>)}</div>}
			<p className="tj-gallery-hint">Tap the photo to see it full screen</p>
			<div className="detail-content">
				<span className="tj-card-cat">{selectedProduct.finish} · {selectedProduct.category}</span>
				<h2 id="detail-title">{selectedProduct.name}</h2>
				<p className="tj-price tj-price-lg">₹{selectedProduct.price.toLocaleString("en-IN")}</p>
				<ul className="tj-perks"><li>Price includes GST</li><li>Free delivery across India</li><li>14-day easy returns</li><li>Pay by UPI, card or net banking</li></ul>
				<p className="detail-description">{selectedProduct.desc}</p>
				<div className="tj-detail-actions">
					<button className="tj-btn tj-btn-dark tj-btn-lg" type="button" onClick={() => addToCart(selectedProduct.id)} disabled={(cart[selectedProduct.id] || 0) >= STOCK_LIMIT}>Add to bag</button>
					<button className="tj-btn tj-btn-light tj-btn-lg" type="button" onClick={() => { setSelectedProduct(null); buyProductNow(selectedProduct.id); }} disabled={(cart[selectedProduct.id] || 0) >= STOCK_LIMIT}>Buy now</button>
				</div>
				<p className="tj-detail-help">Questions about this piece? <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Trendy Jewellery, I have a question about ${selectedProduct.name}.`)}`} target="_blank" rel="noopener noreferrer">Ask us</a></p>
				{(() => { const pair = PRODUCTS.find(item => item.id === PAIRS_WITH[selectedProduct.id]); if (!pair) return null; const inBag = (cart[pair.id] || 0) > 0; return <div className="tj-pair"><img src={pair.image} alt="" /><div><small>Complete the look</small><strong>{pair.name}</strong><span>₹{pair.price.toLocaleString("en-IN")}</span></div><button type="button" className="tj-btn tj-btn-light" onClick={() => addToCart(pair.id)} disabled={inBag}>{inBag ? "In bag" : "Add"}</button></div>; })()}
				<div className="product-details">{selectedProduct.specifications ? selectedProduct.specifications.map(specification => <p key={specification.label}><strong>{specification.label}</strong>{specification.value}</p>) : <><p><strong>How to wear</strong>{selectedProduct.use}</p><p><strong>Wear</strong>{selectedProduct.wear}</p><p><strong>Finish &amp; detail</strong>{selectedProduct.quality}</p></>}<p><strong>Care</strong>Keep away from water, perfume and cosmetics. Wipe gently after wear and store separately in a dry place.</p><p><strong>Returns</strong>14-day return, replacement or refund.</p></div>
			</div>
		</section>
		{lightboxIndex !== null && (() => {
			const photos = detailPhotos(selectedProduct);
			const current = Math.min(lightboxIndex, photos.length - 1);
			const go = (step: number) => { setDetailImageZoomed(false); setZoomOrigin("50% 50%"); setLightboxIndex((current + step + photos.length) % photos.length); };
			const originFrom = (element: HTMLElement, x: number, y: number) => { const rect = element.getBoundingClientRect(); return `${Math.round(((x - rect.left) / rect.width) * 100)}% ${Math.round(((y - rect.top) / rect.height) * 100)}%`; };
			return <div className="tj-lightbox" role="dialog" aria-modal="true" aria-label={`${selectedProduct.name} photos`} onMouseDown={event => event.stopPropagation()} onClick={event => { if (event.target === event.currentTarget) setLightboxIndex(null); }} onTouchStart={event => { touchStartX.current = event.touches.length === 1 ? event.touches[0].clientX : null; }} onTouchEnd={event => { const start = touchStartX.current; touchStartX.current = null; if (start === null || detailImageZoomed || photos.length < 2) return; const dx = event.changedTouches[0].clientX - start; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }}>
				<div className="tj-lightbox-top"><span className="tj-lightbox-count">{current + 1} / {photos.length}</span><button type="button" className="tj-lightbox-close" aria-label="Close photo" onClick={() => setLightboxIndex(null)}>×</button></div>
				<button type="button" className={`tj-lightbox-stage${detailImageZoomed ? " is-zoomed" : ""}`} aria-label={detailImageZoomed ? "Zoom out" : "Zoom in"} onClick={event => { setZoomOrigin(originFrom(event.currentTarget, event.clientX, event.clientY)); setDetailImageZoomed(value => !value); }} onMouseMove={event => { if (detailImageZoomed) setZoomOrigin(originFrom(event.currentTarget, event.clientX, event.clientY)); }}><img src={photos[current]} alt={selectedProduct.name} style={{ transformOrigin: zoomOrigin }} draggable={false} /></button>
				{photos.length > 1 && <><button type="button" className="tj-lightbox-nav is-prev" aria-label="Previous photo" onClick={() => go(-1)}>‹</button><button type="button" className="tj-lightbox-nav is-next" aria-label="Next photo" onClick={() => go(1)}>›</button></>}
				<div className="tj-lightbox-foot">
					<p className="tj-lightbox-name">{selectedProduct.name}<span>₹{selectedProduct.price.toLocaleString("en-IN")}</span></p>
					{photos.length > 1 && <div className="tj-lightbox-thumbs">{photos.map((src, index) => <button key={`lb-${index}`} type="button" className={index === current ? "is-active" : ""} aria-label={`Show photo ${index + 1}`} onClick={() => { setDetailImageZoomed(false); setLightboxIndex(index); }}><img src={src} alt="" /></button>)}</div>}
					<p className="tj-lightbox-hint">{detailImageZoomed ? "Tap again to zoom out" : "Tap the photo to zoom in"}</p>
				</div>
			</div>;
		})()}
		</div>}
		<nav className="mobile-bottom-nav tj-bottom-nav" aria-label="Primary navigation">
			<button type="button" className={activeNav === "home" && !mobileCheckoutOpen ? "is-active" : ""} aria-current={activeNav === "home" && !mobileCheckoutOpen ? "page" : undefined} onClick={goHome}><span className="tj-nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z" /></svg></span>Home</button>
			<button type="button" className={activeNav === "shop" && !mobileCheckoutOpen ? "is-active" : ""} aria-current={activeNav === "shop" && !mobileCheckoutOpen ? "page" : undefined} onClick={goShop}><span className="tj-nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg></span>Shop</button>
			<button type="button" className={mobileCheckoutOpen ? "is-active" : ""} onClick={goBag} aria-label={`Bag, ${cartItemCount} item${cartItemCount === 1 ? "" : "s"}`}><span className="tj-nav-icon mobile-cart-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>{cartItemCount > 0 && <b key={bagBump} className="tj-bump">{cartItemCount}</b>}</span>Bag</button>
			<button type="button" className={accountLoading ? "is-loading" : ""} onClick={goAccount} aria-busy={accountLoading}><span className="tj-nav-icon">{accountLoading ? <span className="tj-spinner" aria-hidden="true" /> : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>}</span>{session ? "Account" : "Log in"}</button>
		</nav>
		<SmartToast toast={toast} onClose={dismissPrompt} />
	</div>
	{mobileCheckoutOpen && cartItemCount > 0 && <div className="ck-sheet-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setMobileCheckoutOpen(false); }}>
		<div className="mobile-checkout-drawer" role="dialog" aria-modal="true" aria-labelledby="ck-sheet-title">
			<div className="ck-sheet-header"><h2 id="ck-sheet-title">Checkout</h2><button type="button" className="ck-close" aria-label="Close checkout" onClick={() => setMobileCheckoutOpen(false)}>×</button></div>
			{renderCheckoutPanel()}
		</div>
	</div>}
	</>;
}
