import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cejogmlghjrjkiddqdwv.supabase.co",
      },
      // Clerk profile pictures on the learner dashboard.
      { protocol: "https", hostname: "img.clerk.com" },
    ],
  },

  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.thedappled.com" }],
        destination: "https://thedappled.com/:path*",
        permanent: true,
      },
      // The single "Complexity & Big-O" lesson was split into DSA Foundations steps 1-4.
      {
        source: "/dsa/foundations/complexity",
        destination: "/dsa/foundations/algorithms",
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
