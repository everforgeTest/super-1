const { ProductService } = require("../Services/Domain.Services/Product.service");

class ProductController {
  constructor(message) {
    this.message = message;
    this.service = new ProductService(message);
  }
  async handleRequest() {
    const a = this.message.Action;
    if (a === "AddProduct") return this.service.addProduct();
    if (a === "GetProductById") return this.service.getProductById();
    if (a === "ListProducts") return this.service.listProducts();
    if (a === "UpdateProduct") return this.service.updateProduct();
    if (a === "DeleteProduct") return this.service.deleteProduct();
    return { error: { message: "Invalid action" } };
  }
}

module.exports = { ProductController };
