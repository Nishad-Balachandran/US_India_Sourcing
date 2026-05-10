import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  basePath: "/huhu",
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
