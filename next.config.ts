import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '100mb',
    },
  },
  turbopack: {
    root: process.cwd(),
  },
  // Increase body size limit for API routes
  serverExternalPackages: ['@aws-sdk/client-s3'],
};

export default nextConfig;
