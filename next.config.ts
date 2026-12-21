import { hostname, networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const lanIpv4Addresses = Object.values(networkInterfaces())
  .flat()
  .filter((address) => address?.family === "IPv4" && !address.internal)
  .map((address) => address?.address as string);

const nextConfig: NextConfig = {
  // `next build` writes a static site to out/. No server runs the app.
  output: "export",
  // The image optimizer needs a server: `pnpm build` writes each width of each image instead.
  images: { loader: "custom", loaderFile: "./src/image-loader.ts" },
  reactCompiler: true,
  allowedDevOrigins: [...lanIpv4Addresses, hostname(), `${hostname()}.local`],
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
