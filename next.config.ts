import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  // Las fotos las redimensiona el CDN de Unsplash; no pasan por el servidor de Next.
  images: { loader: "custom", loaderFile: "./src/lib/unsplash-loader.ts" },
};

export default nextConfig;
