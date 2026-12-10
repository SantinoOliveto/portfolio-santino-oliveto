import type { NextConfig } from "next";

// GitHub Pages sirve en /<repo>: NEXT_PUBLIC_BASE_PATH=/<repo> npm run build
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
  // Dev desde el celu por la red local (http://<IP de la compu>:3000). Toda la subred por si el router cambia la IP.
  allowedDevOrigins: ["192.168.0.*"],
  // cacheComponents/partialPrefetching quedan apagados: Next 16.5 no los soporta con output "export".
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
