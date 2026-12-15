import { proxyBackendRequest } from "@/lib/api/public-proxy"
export async function POST(_request: Request, { params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params
  return proxyBackendRequest(`orders/by-public-id/${encodeURIComponent(publicId)}/cancel`, { method: "POST" })
}
