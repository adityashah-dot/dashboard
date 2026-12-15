/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["playwright-core"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" }
    ]
  }
};

export default nextConfig;
