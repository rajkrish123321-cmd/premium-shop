import { couponDiscount, findCoupon, type Coupon } from "@/lib/coupons";

// All prices are what the customer pays, GST included (no tax added at checkout).
// Each line carries its own GST rate so the receipt can show the GST inside it.
type Priced = { name: string; price: number; image: string; gstRate: number; maxQuantity: number };

const PRODUCTS: Record<string, Priced> = {
  "1": { name: "Akruti Oxidised Damini Maangtikka", price: 617, image: "/item1.jpg", gstRate: 0.03, maxQuantity: 30 },
  "2": { name: "Etnico Kundan Kamarband", price: 439, image: "/item2.jpg", gstRate: 0.03, maxQuantity: 30 },
  "3": { name: "Palak Art Austrian Stone Necklace", price: 1211, image: "/item3.jpg", gstRate: 0.03, maxQuantity: 30 },
  "4": { name: "Maharani Oxidised Stone Jhumki", price: 314, image: "/item4.jpg", gstRate: 0.03, maxQuantity: 30 },
  "5": { name: "Darshana Oxidised Dangler (Type A)", price: 79, image: "/item5.jpg", gstRate: 0.03, maxQuantity: 30 },
  "6": { name: "Darshana Oxidised Dangler (Type B)", price: 54, image: "/item6.jpg", gstRate: 0.03, maxQuantity: 30 },
  "7": { name: "Meenakari Jhumka Danglers - Orange", price: 249, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1318063F.jpg", gstRate: 0.03, maxQuantity: 30 },
  "8": { name: "Meenakari Jhumka Danglers - Maroon", price: 249, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1318062D.jpg", gstRate: 0.03, maxQuantity: 30 },
  "9": { name: "Meenakari Chandbali Danglers - Maroon", price: 249, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1318065D.jpg", gstRate: 0.03, maxQuantity: 30 },
  "10": { name: "Oxidised Teardrop Jhumki", price: 149, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/11451037OX_40382ea8-501a-45f8-a55a-f50a2b434aaa.jpg", gstRate: 0.03, maxQuantity: 30 },
  "11": { name: "Oxidised Floral Jhumki", price: 149, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/11451038OX_8496507e-aba1-4b6f-8078-b1c15d6b4fa4.jpg", gstRate: 0.03, maxQuantity: 30 },
  "12": { name: "Oxidised Peacock Jhumka Danglers", price: 149, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/11451016OX.jpg", gstRate: 0.03, maxQuantity: 30 },
  "13": { name: "Rainbow Stone Sparkle Danglers", price: 99, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/files/1320031RB_a384bdb3-0223-4d13-8b03-a326cebae411.jpg", gstRate: 0.03, maxQuantity: 30 },
  "14": { name: "White Stone Hoop Earrings", price: 99, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/K-1070W.jpg", gstRate: 0.03, maxQuantity: 30 },
  "15": { name: "Traditional Forming Necklace Set", price: 399, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/TxHfT3EAwS.jpg", gstRate: 0.03, maxQuantity: 30 },
  "16": { name: "Classic Forming Necklace Set", price: 299, image: "https://cdn.shopify.com/s/files/1/0106/2318/9056/products/1108128.jpg", gstRate: 0.03, maxQuantity: 30 },
};

// Optional gift add-ons. Dairy Milk is sold at its printed MRP (₹53 for 46 g), never above it.
export const GIFT_EXTRAS: Record<string, Priced> = {
  "gift-wrap": { name: "Gift wrap · box, ribbon & note card", price: 39, image: "/gift-wrap.png", gstRate: 0.18, maxQuantity: 1 },
  "dairy-milk": { name: "Cadbury Dairy Milk chocolate (46 g)", price: 53, image: "/gift-chocolate.png", gstRate: 0.05, maxQuantity: 1 },
};

const CATALOGUE: Record<string, Priced> = { ...PRODUCTS, ...GIFT_EXTRAS };
const paise = (value: number) => Math.round(value * 100) / 100;

export function getCartPricing(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const cart: Record<string, number> = {};
  const items: Array<{ id: string; name: string; image: string; unitPrice: number; quantity: number; lineTotal: number; gstRate: number; gst: number }> = [];
  let total = 0;
  let gst = 0;

  let coupon: Coupon | null = null;

  for (const [id, quantity] of Object.entries(value)) {
    // A coupon is saved with the order as "coupon:CODE": 1, so receipts show the same discount later.
    if (id.startsWith("coupon:")) {
      coupon = findCoupon(id.slice(7));
      if (!coupon || quantity !== 1) return null;
      cart[`coupon:${coupon.code}`] = 1;
      continue;
    }
    const product = CATALOGUE[id];
    if (!product || typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > product.maxQuantity) {
      return null;
    }
    cart[id] = quantity;
    const lineTotal = product.price * quantity;
    const lineGst = paise(lineTotal - lineTotal / (1 + product.gstRate));
    total += lineTotal;
    gst += lineGst;
    items.push({ id, name: product.name, image: product.image, unitPrice: product.price, quantity, lineTotal, gstRate: product.gstRate, gst: lineGst });
  }

  // Jewellery is required; chocolate only comes with gift wrap.
  if (!Object.keys(cart).some(id => PRODUCTS[id])) return null;
  if (cart["dairy-milk"] && !cart["gift-wrap"]) return null;

  // Jewellery first, gift extras last.
  items.sort((a, b) => Number(Boolean(GIFT_EXTRAS[a.id])) - Number(Boolean(GIFT_EXTRAS[b.id])));
  const itemsTotal = items.filter(item => PRODUCTS[item.id]).reduce((sum, item) => sum + item.lineTotal, 0);

  // Coupon: comes off jewellery only. GST is worked out again on the lower jewellery price.
  let discount = 0;
  if (coupon) {
    discount = couponDiscount(itemsTotal, coupon);
    for (const item of items) {
      if (!PRODUCTS[item.id]) continue;
      const share = (item.lineTotal / itemsTotal) * discount;
      gst -= share - share / (1 + item.gstRate);
    }
  }

  return { cart, items, subtotal: itemsTotal, discount, couponCode: coupon?.code ?? null, tax: paise(gst), total: total - discount };
}
