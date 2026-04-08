const { OrderService } = require("../Services/Domain.Services/Order.service");

class OrderController {
  constructor(message) {
    this.message = message;
    this.service = new OrderService(message);
  }
  async handleRequest() {
    const a = this.message.Action;
    if (a === "CreateOrder") return this.service.createOrder();
    if (a === "GetOrderById") return this.service.getOrderById();
    if (a === "ListOrders") return this.service.listOrders();
    return { error: { message: "Invalid action" } };
  }
}

module.exports = { OrderController };
