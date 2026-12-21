import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Klasik dinamik render (her istek veritabanından okunur). Trafik düşükken en basit, öngörülebilir model.
  cacheComponents: false,
  serverExternalPackages: ["bcryptjs"],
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
