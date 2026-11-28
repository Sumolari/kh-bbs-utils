import { hostname, networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const lanIpv4Addresses = Object.values(networkInterfaces())
  .flat()
  .filter((address) => address?.family === "IPv4" && !address.internal)
  .map((address) => address?.address as string);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  allowedDevOrigins: [...lanIpv4Addresses, hostname(), `${hostname()}.local`],
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
