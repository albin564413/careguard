import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@prisma/client", "bcryptjs", "jsonwebtoken", "expo-server-sdk"],
};

export default nextConfig;
