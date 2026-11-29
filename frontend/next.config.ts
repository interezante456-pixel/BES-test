import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  allowedDevOrigins: ['panel.oracon.com', 'panel.bes.com', 'localhost:3000', 'localhost:3500', 'localhost', '*.trycloudflare.com'],
  turbopack: {
    resolveAlias: {
      '../build/polyfills/polyfill-module': './src/lib/empty-polyfill.ts',
      'next/dist/build/polyfills/polyfill-module': './src/lib/empty-polyfill.ts',
      'next/dist/build/polyfills/polyfill-module.js': './src/lib/empty-polyfill.ts',
    },
  },
  experimental: {
    // Incrusta el CSS crítico en el HTML en producción para evitar round-trips bloqueantes
    inlineCss: true,
    optimizePackageImports: ['lucide-react', 'axios'],
  },
};

export default nextConfig;
