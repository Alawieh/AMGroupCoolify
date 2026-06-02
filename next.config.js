/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/shop-with-sidebar",
        destination: "/shop",
        permanent: true,
      },
      {
        source: "/shop-without-sidebar",
        destination: "/shop",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
