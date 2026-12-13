import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: "https://www.trendyjewellery.in/", changeFrequency: "weekly", priority: 1 },
		{ url: "https://www.trendyjewellery.in/login", changeFrequency: "yearly", priority: 0.2 },
	];
}
