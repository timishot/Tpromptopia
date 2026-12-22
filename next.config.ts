import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  redirects: async () => [
    { source: "/create-prompt", destination: "/write", permanent: true },
    { source: "/update-prompt", destination: "/me", permanent: true },
    { source: "/profile", destination: "/me", permanent: true },
    { source: "/profile/:id", destination: "/by/:id", permanent: true },
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

export default config;
