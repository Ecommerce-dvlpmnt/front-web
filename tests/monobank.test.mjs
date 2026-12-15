import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { Script } from "node:vm"
import test from "node:test"
import ts from "typescript"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const nativeRequire = createRequire(import.meta.url)

function loadSource(fetch) {
  const cache = new Map()
  function load(name) {
    if (!name.startsWith("@/")) return nativeRequire(name)
    if (cache.has(name)) return cache.get(name).exports
    const filename = path.join(root, "src", `${name.slice(2)}.ts`)
    const code = ts.transpileModule(readFileSync(filename, "utf8"), {
      compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    }).outputText
    const loadedModule = { exports: {} }
    cache.set(name, loadedModule)
    const run = new Script(`(function(require,module,exports,process,fetch){${code}\n})`, { filename }).runInThisContext()
    run(load, loadedModule, loadedModule.exports, { env: { API_URL: "https://backend.example/api" } }, fetch)
    return loadedModule.exports
  }
  return load
}

test("Monobank proxies use the server API base and do not cache payment data", async () => {
  const calls = []
  const load = loadSource(async (url, init) => {
    calls.push({ url, init })
    return new Response(JSON.stringify({ pageUrl: "https://pay.monobank.ua/invoice" }), { headers: { "Content-Type": "application/json" } })
  })
  const route = load("@/app/api/payments/monobank/create/[publicId]/route")
  const response = await route.POST(new Request("https://shop.example"), { params: Promise.resolve({ publicId: "a/b" }) })
  assert.equal(response.status, 200)
  assert.equal(calls[0].url, "https://backend.example/api/payments/monobank/create/a%2Fb")
  assert.equal(calls[0].init.method, "POST")
  assert.equal(calls[0].init.cache, "no-store")
})

test("Monobank status and receipt routes keep no-store and serve a PDF attachment", async () => {
  const calls = []
  const load = loadSource(async (url, init) => {
    calls.push({ url, init })
    return new Response(url.endsWith("/pdf") ? "%PDF-test" : JSON.stringify({ paymentStatus: "Paid" }), {
      headers: { "Content-Type": url.endsWith("/pdf") ? "application/pdf" : "application/json" },
    })
  })
  const statusRoute = load("@/app/api/payments/monobank/order-status/[publicId]/route")
  const receiptRoute = load("@/app/api/payments/monobank/fiscal-checks/[invoiceId]/pdf/route")
  const status = await statusRoute.GET(new Request("https://shop.example"), { params: Promise.resolve({ publicId: "order-1" }) })
  const receipt = await receiptRoute.GET(new Request("https://shop.example"), { params: Promise.resolve({ invoiceId: "invoice-1" }) })
  assert.equal((await status.json()).paymentStatus, "Paid")
  assert.equal(receipt.headers.get("Content-Disposition"), "attachment; filename=receipt.pdf")
  assert.equal(receipt.headers.get("Content-Type"), "application/pdf")
  assert.equal(calls[0].url, "https://backend.example/api/payments/monobank/order-status/order-1")
  assert.equal(calls[1].url, "https://backend.example/api/payments/monobank/fiscal-checks/invoice-1/pdf")
  assert.ok(calls.every(call => call.init.cache === "no-store"))
})

test("invoice client accepts HTTPS links and rejects unsafe or missing page URLs", async () => {
  const ok = loadSource(async () => Response.json({ pageUrl: "https://pay.monobank.ua/invoice" }))("@/lib/api/monobank")
  assert.equal(await ok.createMonobankInvoice("public-id"), "https://pay.monobank.ua/invoice")
  const unsafe = loadSource(async () => Response.json({ pageUrl: "javascript:alert(1)" }))("@/lib/api/monobank")
  await assert.rejects(unsafe.createMonobankInvoice("public-id"), /некоректне посилання/)
})

test("card choice creates an Online order using the backend enum", async () => {
  let sentPaymentMethod
  const orders = loadSource(async (_url, init) => {
    sentPaymentMethod = JSON.parse(init.body).paymentMethod
    return Response.json({ publicId: "order-public-id", orderNumber: 105, totalPrice: 3450, createdAt: "2026-11-25T12:00:00Z" }, { status: 201 })
  })("@/lib/api/orders")
  await orders.createOrder({
    customerFirstName: "Іван", customerLastName: "Петренко", customerPhone: "+380501234567",
    customerEmail: "", customerComment: "", deliveryType: "Warehouse",
    deliveryCityRef: "city", deliveryCityName: "Київ", deliveryWarehouseRef: "branch",
    deliveryWarehouseName: "Відділення 1", paymentMethod: "Online",
    items: [{ productId: "e7d1219b-703d-4f4c-896a-bd22db28f5ad", quantity: 1 }],
  }, { analyticsItems: [] })
  assert.equal(sentPaymentMethod, "Online")
})

test("IBAN is sent as Iban and COD remains CashOnDelivery", async () => {
  for (const paymentMethod of ["Iban", "CashOnDelivery"]) {
    let sent
    const orders = loadSource(async (_url, init) => {
      sent = JSON.parse(init.body)
      return Response.json({ publicId: "public", orderNumber: 7, totalPrice: 100, createdAt: new Date().toISOString() }, { status: 201 })
    })("@/lib/api/orders")
    await orders.createOrder({ customerFirstName: "Іван", customerLastName: "Петренко", customerPhone: "+380501234567", deliveryType: "Warehouse", deliveryCityRef: "city", deliveryCityName: "Київ", deliveryWarehouseRef: "branch", deliveryWarehouseName: "Відділення 1", paymentMethod, items: [{ productId: "e7d1219b-703d-4f4c-896a-bd22db28f5ad", quantity: 1 }] }, { analyticsItems: [] })
    assert.equal(sent.paymentMethod, paymentMethod)
  }
})

test("pending order expires after 24 hours and clearing another order is safe", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage")
  const values = new Map()
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) } })
  try {
    const pending = loadSource()("@/lib/checkout/pending-order")
    const order = { publicId: "abc", orderNumber: 5, totalPrice: 125, createdAt: new Date().toISOString() }
    pending.savePendingOrder(order)
    assert.deepEqual(pending.readPendingOrder(), order)
    pending.clearPendingOrder("other")
    assert.deepEqual(pending.readPendingOrder(), order)
    pending.clearPendingOrder("abc")
    assert.equal(pending.readPendingOrder(), null)
    pending.savePendingOrder({ ...order, createdAt: new Date(Date.now() - 86400001).toISOString() })
    assert.equal(pending.readPendingOrder(), null)
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original)
    else delete globalThis.localStorage
  }
})

test("cancel proxy preserves backend failure and uses uncached POST", async () => {
  let call
  const load = loadSource(async (url, init) => { call = { url, init }; return Response.json({ detail: "Already paid" }, { status: 409 }) })
  const response = await load("@/app/api/orders/by-public-id/[publicId]/cancel/route").POST(new Request("https://shop.test"), { params: Promise.resolve({ publicId: "a/b" }) })
  assert.equal(response.status, 409)
  assert.equal(call.url, "https://backend.example/api/orders/by-public-id/a%2Fb/cancel")
  assert.equal(call.init.method, "POST")
  assert.equal(call.init.cache, "no-store")
})

test("invoice navigation replaces checkout history before leaving for the bank", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "window")
  const calls = []
  Object.defineProperty(globalThis, "window", { configurable: true, value: { history: { state: { key: 1 }, replaceState: (...args) => calls.push(["history", ...args]) }, location: { assign: url => calls.push(["assign", url]) } } })
  try {
    loadSource()("@/lib/checkout/pending-order").redirectToInvoice("a/b", "https://pay.monobank.ua/test")
    assert.deepEqual(calls, [["history", { key: 1 }, "", "/payment-result?publicId=a%2Fb"], ["assign", "https://pay.monobank.ua/test"]])
  } finally {
    if (original) Object.defineProperty(globalThis, "window", original)
    else delete globalThis.window
  }
})

test("public order details validate the full response and reject another order", async () => {
  const order = { id: "id", publicId: "public", orderNumber: 7, customerFirstName: "Іван", customerLastName: "Петренко", customerFullName: "Іван Петренко", customerPhone: "+380501234567", customerEmail: null, customerComment: null, deliveryCityName: "Київ", deliveryWarehouseName: "Відділення 1", orderStatus: "New", paymentMethod: "Iban", paymentStatus: "Pending", totalPrice: 90, discountAmount: 10, createdAt: new Date().toISOString(), items: [{ productId: "p1", productName: "Декор", quantity: 1, unitPrice: 100, lineTotal: 100 }] }
  const orders = loadSource(async () => Response.json(order))("@/lib/api/orders")
  assert.deepEqual(await orders.getOrderByPublicId("public"), order)
  await assert.rejects(orders.getOrderByPublicId("other"), /інше замовлення/)
  const malformed = loadSource(async () => Response.json({ ...order, totalPrice: "90" }))("@/lib/api/orders")
  await assert.rejects(malformed.getOrderByPublicId("public"))
})

test("all payment methods survive the client payload and POST orders proxy unchanged", async () => {
  for (const paymentMethod of ["Iban", "Online", "CashOnDelivery"]) {
    const calls = []
    let load
    load = loadSource(async (url, init) => {
      calls.push({ url, method: init.method, body: JSON.parse(init.body) })
      if (url === "/api/orders") {
        return load("@/app/api/orders/route").POST(new Request("https://shop.example/api/orders", init))
      }
      return Response.json({ publicId: "public-id", orderNumber: 10, totalPrice: 150, createdAt: "2026-12-15T10:00:00Z" }, { status: 201 })
    })
    const orders = load("@/lib/api/orders")
    await orders.createOrder({
      customerFirstName: "Іван", customerLastName: "Петренко", customerPhone: "+380501234567",
      deliveryType: "Warehouse", deliveryCityRef: "city", deliveryCityName: "Київ",
      deliveryWarehouseRef: "branch", deliveryWarehouseName: "Відділення 1", paymentMethod,
      items: [{ productId: "e7d1219b-703d-4f4c-896a-bd22db28f5ad", quantity: 1 }],
    }, { analyticsItems: [] })
    assert.deepEqual(calls.map(call => [call.url, call.method, call.body.paymentMethod]), [
      ["/api/orders", "POST", paymentMethod],
      ["https://backend.example/api/orders", "POST", paymentMethod],
    ])
    assert.deepEqual(calls[0].body, calls[1].body)
  }
})
