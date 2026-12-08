import type { NextConfig } from "next";

const config: NextConfig = {
  output: process.env.NODE_ENV === "development" ? undefined : "export",
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { cpus: 2 },
};

export default config;
