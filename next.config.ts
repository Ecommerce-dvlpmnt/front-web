import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["lenis"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "yalynka-roku.com.ua",
      },
      {
        protocol: "https",
        hostname: "**.yalynka-roku.com.ua",
      },
      {
        protocol: "http",
        hostname: "yalynka-roku.com.ua",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
