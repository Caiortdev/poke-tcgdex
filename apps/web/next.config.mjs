/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  experimental: {
    typedRoutes: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.poketcg.com.br" },
      { protocol: "http", hostname: "localhost" },
      { protocol: "https", hostname: "images.pokemontcg.io" },
      { protocol: "https", hostname: "raw.githubusercontent.com" },
      { protocol: "https", hostname: "assets.tcgdex.net" },
    ],
  },
  transpilePackages: ["@poke-tcg/db", "@poke-tcg/types", "@poke-tcg/queue"],
};

export default nextConfig;
