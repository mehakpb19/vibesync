import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: false,
  experimental: {
    agentUpgrade: "security",
    agentFeedback: true,
    serverActions: {
      allowedOrigins: [
        "localhost:3333", // Local dev port mapping
        "my-custom-proxy.local", // Custom local domain
        "*.tunnel.example.com", // Dev tunnels if applicable
      ],
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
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
