const HotPocket = require("hotpocket-js-client");
const { assertSuccessResponse } = require("../test-utils");

async function runOrderTests() {
  const userKeyPair = await HotPocket.generateKeys();
  const client = await HotPocket.createClient(["wss://localhost:8081"], userKeyPair);
  if (!await client.connect()) throw new Error("HP connection failed");

  // Ensure product exists
  let payload = { service: "Product", Action: "AddProduct", data: { name: "Milk", price: 2.5, stock: 10 } };
  await client.submitContractInput(Buffer.from(JSON.stringify(payload)));

  // List products and get one id
  payload = { service: "Product", Action: "ListProducts" };
  let out = await client.submitContractReadRequest(Buffer.from(JSON.stringify(payload)));
  let res = JSON.parse(out.toString());
  const pid = res.success[res.success.length - 1].Id;

  // Create order
  payload = { service: "Order", Action: "CreateOrder", data: { items: [{ productId: pid, quantity: 2 }] } };
  await client.submitContractInput(Buffer.from(JSON.stringify(payload)));

  // List orders
  payload = { service: "Order", Action: "ListOrders" };
  out = await client.submitContractReadRequest(Buffer.from(JSON.stringify(payload)));
  res = JSON.parse(out.toString());
  assertSuccessResponse(res, "ListOrders should succeed");

  await client.close();
}

module.exports = { runOrderTests };
