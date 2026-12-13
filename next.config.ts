import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    domains: ["i.imgur.com", "images.unsplash.com", "www.google.com"],
  },
};

export default nextConfig;
