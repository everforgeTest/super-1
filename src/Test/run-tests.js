const { runProductTests } = require("./TestCases/ProductTest");
const { runOrderTests } = require("./TestCases/OrderTest");

(async () => {
  try {
    await runProductTests();
    console.log("Product tests passed");
    await runOrderTests();
    console.log("Order tests passed");
  } catch (e) {
    console.error("Tests failed", e);
    process.exit(1);
  }
})();
