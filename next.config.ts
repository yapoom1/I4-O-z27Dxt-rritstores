import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  reactCompiler: true,
  experimental: {
    inlineCss: true,
  },

  // Allow subdomain-based dev access (tenant resolution via *.gubera.com)
  allowedDevOrigins: [
    "test-store-2652.gubera.com",
    "*.gubera.com",
    "yapoom.in",
    "*.yapoom.in",
    "yapoom.localhost",
    "*.yapoom.localhost"
  ],

  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },
  compress: true,

  // ── Image Optimization ────────────────────────────────────────────
  images: {
    // Serve AVIF first (smallest), then WebP as fallback
    formats: ["image/avif", "image/webp"],
    // Match breakpoints to the actual responsive sizes used in the app
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 420],
    // Cache optimized images for 1 year in the CDN
    minimumCacheTTL: 31536000,
    // Allow SVG for the logo if needed
    dangerouslyAllowSVG: false,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "8vdilxn310qjn52w.public.blob.vercel-storage.com",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8000",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
      },
    ],
  },

  async headers() {
    return [
      // ── Long-lived cache for public images ──────────────────────────
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // ── Security + default headers for all routes ───────────────────
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https: http://127.0.0.1:8000 http://localhost:8000 https://gubera-2-0-backend-fastapi-graphql.vercel.app https://i4-o-z27-dxt.vercel.app; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' ws: http://127.0.0.1:8000 http://localhost:8000 https://gubera-2-0-backend-fastapi-graphql.vercel.app https://i4-o-z27-dxt.vercel.app https://api.razorpay.com https://lumberjack.razorpay.com; frame-src https://api.razorpay.com https://checkout.razorpay.com; frame-ancestors 'none';",
          },
        ],
      },
    ];
  },

};

export default nextConfig;
