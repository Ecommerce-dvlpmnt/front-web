import { NextResponse } from "next/server"

import { getProduct } from "@/lib/api/products"

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  try {
    const product = await getProduct(slug)
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 })
    return NextResponse.json({ sku: product.sku })
  } catch {
    return NextResponse.json({ error: "Product lookup failed" }, { status: 502 })
  }
}
