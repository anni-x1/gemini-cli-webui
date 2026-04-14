/**
 * @file next.config.mjs
 * @description Next.js configuration with Socket.IO rewrite and package transpilation.
 * @module nextConfig
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@xterm/xterm', '@xterm/addon-fit'],
  rewrites: async () => [
    { source: '/socket.io/:path*', destination: 'http://localhost:4000/socket.io/:path*' }
  ]
};

export default nextConfig;
