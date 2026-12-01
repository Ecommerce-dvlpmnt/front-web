import { proxyBackendRequest } from "@/lib/api/public-proxy"

export async function GET(_request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params
  return proxyBackendRequest(`referrals/validate/${encodeURIComponent(code)}`)
}
