import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload({
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: { unoptimized: true },
})
