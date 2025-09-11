/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@thecueroom/ui", "@thecueroom/utils", "@thecueroom/schemas", "@thecueroom/config"],
  images: {
    domains: ["images.unsplash.com", "pixabay.com"],
  },
  experimental: {
    serverComponentsExternalPackages: ["postgres"],
  },
};

module.exports = nextConfig;
