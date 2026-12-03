import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }],
  },
  typescript: { ignoreBuildErrors: true },
  reactStrictMode: false,
};