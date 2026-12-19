import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  webpack: (webpackConfig) => {
    webpackConfig.resolve.alias.canvas = false
    webpackConfig.resolve.alias.encoding = false
    return webpackConfig
  }
}

export default config
