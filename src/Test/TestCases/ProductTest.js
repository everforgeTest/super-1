const HotPocket = require("hotpocket-js-client");
const { assertSuccessResponse } = require("../test-utils");

async function runProductTests() {
  const userKeyPair = await HotPocket.generateKeys();
  const client = await HotPocket.createClient(["wss://localhost:8081"], userKeyPair);
  if (!await client.connect()) throw new Error("HP connection failed");

  // Add product
  let payload = { service: "Product", Action: "AddProduct", data: { name: "Apple", price: 1.25, stock: 100 } };
  await client.submitContractInput(Buffer.from(JSON.stringify(payload)));

  // List products
  payload = { service: "Product", Action: "ListProducts" };
  const out = await client.submitContractReadRequest(Buffer.from(JSON.stringify(payload)));
  const res = JSON.parse(out.toString());
  assertSuccessResponse(res, "ListProducts should succeed");

  await client.close();
}

module.exports = { runProductTests };
