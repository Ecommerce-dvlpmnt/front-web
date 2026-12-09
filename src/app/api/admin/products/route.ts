import { revalidatePath, revalidateTag } from "next/cache"

import {
  createProduct,
  getAdminProductsPage,
} from "@/lib/api/admin/products"
import { isAdminProductSort } from "@/features/admin/products/product-sort"
import { apiErrorResponse } from "@/lib/api/admin/route-error"
import {
  productRequestSchema,
  toProductInput,
} from "@/features/admin/products/product-schema"

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams
    const onlyActive = params.get("onlyActive") === "true"
    const pageSizeValue = Number(params.get("pageSize"))
    const pageNumberValue = Number(params.get("pageNumber"))
    const sortBy = params.get("sortBy")

    return Response.json(
      await getAdminProductsPage({
        onlyActive,
        categoryId: params.get("categoryId") || undefined,
        supplierId: params.get("supplierId") || undefined,
        search: params.get("search") || undefined,
        sortBy: isAdminProductSort(sortBy) ? sortBy : undefined,
        pageSize:
          Number.isInteger(pageSizeValue) && pageSizeValue > 0
            ? pageSizeValue
            : undefined,
        pageNumber:
          Number.isInteger(pageNumberValue) && pageNumberValue > 0
            ? pageNumberValue
            : undefined,
      })
    )
  } catch (error) {
    return apiErrorResponse(error, "Не вдалося завантажити товари")
  }
}

export async function POST(request: Request) {
  try {
    const parsed = productRequestSchema.safeParse(await request.json())

    if (!parsed.success) {
      return Response.json(
        {
          title: "Validation failed",
          detail: "Перевірте заповнення форми товару",
          status: 400,
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const product = await createProduct(toProductInput(parsed.data))
    revalidatePath("/admin/products")
    // Expire every storefront catalog page together so they never mix.
    revalidateTag("products", { expire: 0 })

    return Response.json(product, { status: 201 })
  } catch (error) {
    return apiErrorResponse(error, "Не вдалося створити товар")
  }
}
