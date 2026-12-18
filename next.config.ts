import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Models are requested with a ?v=<content hash> (see src/lib/models.gen.ts),
        // so a rebuilt model gets a new URL and these can be cached forever.
        source: "/models/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
