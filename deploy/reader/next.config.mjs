import { resolve } from 'node:path'

export default {
  output: 'standalone',
  outputFileTracingRoot: resolve(import.meta.dirname, '../..'),
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false, cpus: 2 },
  images: { unoptimized: true },
}
