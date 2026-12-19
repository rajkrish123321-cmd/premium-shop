import type { NextConfig } from "next";

const SITE_URL = "https://www.trendyjewellery.in";

const nextConfig: NextConfig = {
  // Product photos for newer stock are served from the supplier CDN.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/**" }],
  },
  // PhonePe only accepts payments that start on the approved address.
  // Send visitors who land on a *.vercel.app production address to the real site.
  async redirects() {
    if (process.env.VERCEL_ENV !== "production") return [];
    return [
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "(?<host>.+)\\.vercel\\.app" }],
        destination: `${SITE_URL}/:path`,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
