import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Klasik dinamik render (her istek veritabanından okunur). Trafik düşükken en basit, öngörülebilir model.
  cacheComponents: false,
  // Admin görsel yüklemesi 8 MB'a kadar izinli; varsayılan sunucu işlemi sınırı 1 MB'tır.
  experimental: { serverActions: { bodySizeLimit: "9mb" } },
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
