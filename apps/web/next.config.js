/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  transpilePackages: ["@paper-design/shaders-react"],
  allowedDevOrigins: [
    "localhost:3002",
    "demo.localhost:3002",
    "127.0.0.1:3002",
    "192.168.1.37:3002",
    "192.168.1.37",
    "192.168.1.48:3002",
    "192.168.1.48",
    "*.loca.lt",
  ],
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3002",
        "demo.localhost:3002",
        "127.0.0.1:3002",
        "192.168.1.37:3002",
        "192.168.1.48:3002",
        "voice.getaipilot.online",
        "demo.getaipilot.online",
      ],
    },
  },
};

export default nextConfig;
