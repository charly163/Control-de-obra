import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  images: {
    domains: ['localhost'],
    unoptimized: true,
  },
  // Deshabilitar source maps en desarrollo
  productionBrowserSourceMaps: false,
  // Optimizaciones de rendimiento
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['@radix-ui']
  },
  // Paquetes externos para componentes del servidor
  serverExternalPackages: ['@supabase/supabase-js'],
  // Configuración para manejar el contexto en el servidor
  webpack: (config, { isServer, dev }) => {
    // Solo en desarrollo
    if (dev) {
      // Deshabilitar algunas características de desarrollo que pueden causar lentitud
      config.watchOptions = {
        ...config.watchOptions,
        poll: false,
        ignored: ['**/node_modules', '**/.next']
      };
    }

    if (!isServer) {
      // Configuraciones específicas para el cliente
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

export default nextConfig;
