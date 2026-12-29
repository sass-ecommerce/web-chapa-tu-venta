import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Evita que Next genere un AGENTS.md: las reglas del repo están en CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Su botón flotante tapa el menú de usuario o la barra de guardar.
  devIndicators: false,
  images: {
    // CloudFront de dev: las fotos de los datos de prueba.
    remotePatterns: [
      { protocol: "https", hostname: "d3lidyzkmz1nzy.cloudfront.net" },
    ],
  },
};

export default nextConfig;
