import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@meritsort/core", "@meritsort/ai", "@meritsort/ui"]
};

export default nextConfig;
