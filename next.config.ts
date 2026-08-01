import type { NextConfig } from "next";

const allowedDevOrigins = ["192.168.31.67"];

const nextConfig: NextConfig = {
  allowedDevOrigins,
};

export default nextConfig;

// Enable calling `getCloudflareContext()` in `next dev`.
// See https://opennext.js.org/cloudflare/bindings#local-access-to-bindings.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
