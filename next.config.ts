import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/dashboard", destination: "/admin", permanent: false },
      { source: "/dashboard/orders", destination: "/admin/orders", permanent: false },
      { source: "/dashboard/products", destination: "/admin/catalog", permanent: false },
      { source: "/dashboard/categories", destination: "/admin/catalog/categories", permanent: false },
    ];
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
