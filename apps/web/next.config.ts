import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@aishop/shared"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.rakuten.co.jp" },
      { protocol: "https", hostname: "**.yimg.jp" },
      { protocol: "https", hostname: "**.shopping.c.yimg.jp" }
    ]
  }
};

export default nextConfig;
