import type { NextConfig } from "next";

/** Origin of the Spring Boot API. Browser calls stay same-origin through the `/api` rewrite. */
const apiOrigin = (process.env.API_ORIGIN ?? "http://localhost:4245").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // The Docker image runs the self-contained server (`.next/standalone`); local `next start` keeps the default output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // The dev server may also be opened through the public domain behind the reverse proxy.
  allowedDevOrigins: ["txtms.tagoplus.co.kr"],
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The `/api` rewrite buffers request bodies up to this size and cuts the rest (default 10MB), which broke every
    // upload over 10MB with a 500. Same as the API's multipart request limit and the reverse proxy's LimitRequestBody,
    // so oversize files still reach the API and get its own message.
    proxyClientMaxBodySize: "30mb",
  },
  turbopack: {
    rules: {
      // Tailwind runs on the global stylesheet only. A `*.css` glob with `as: "*.css"` would turn
      // `*.module.css` into global CSS (empty class maps) and needlessly process node_modules CSS.
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }];
  },
};

export default nextConfig;
