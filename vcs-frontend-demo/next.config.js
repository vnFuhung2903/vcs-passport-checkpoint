/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  env: {
    AUTH_API_URL: process.env.AUTH_API_URL || 'http://auth.localhost',
    CONTAINER_API_URL: process.env.CONTAINER_API_URL || 'http://container.localhost',
    USER_API_URL: process.env.USER_API_URL || 'http://user.localhost',
    REPORT_API_URL: process.env.REPORT_API_URL || 'http://report.localhost',
  }
}

module.exports = nextConfig
