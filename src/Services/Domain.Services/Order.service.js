const Tables = require("../../Constants/Tables");
const settings = require("../../settings.json").settings;
const { SqliteDatabase } = require("../Common.Services/dbHandler").default;

class OrderService {
  constructor(message) {
    this.message = message;
    this.dbPath = settings.dbPath;
    this.dbContext = new SqliteDatabase(this.dbPath);
  }

  async createOrder() {
    const resObj = {};
    try {
      const d = this.message.data || {};
      const items = d.items || [];
      if (!items.length) throw new Error("Order requires items");
      this.dbContext.open();
      const now = new Date().toISOString();
      const orderRow = { CreatedOn: now, LastUpdatedOn: now, Total: 0 };
      const oins = await this.dbContext.insertValue(Tables.ORDER, orderRow);
      const orderId = oins.lastId;
      let total = 0;
      for (const it of items) {
        // Get product price
        const prow = await this.dbContext.findById(Tables.PRODUCT, it.productId);
        if (!prow) throw new Error(`Product ${it.productId} not found`);
        const qty = it.quantity || 1;
        const price = prow.Price * qty;
        total += price;
        await this.dbContext.insertValue(Tables.ORDERITEM, { OrderId: orderId, ProductId: it.productId, Quantity: qty, UnitPrice: prow.Price });
        // Decrease stock
        const newStock = (prow.Stock || 0) - qty;
        if (newStock < 0) throw new Error(`Insufficient stock for product ${it.productId}`);
        await this.dbContext.updateValue(Tables.PRODUCT, { Stock: newStock, LastUpdatedOn: now }, { Id: it.productId });
      }
      await this.dbContext.updateValue(Tables.ORDER, { Total: total, LastUpdatedOn: now }, { Id: orderId });
      resObj.success = { id: orderId, total };
    } catch (e) { resObj.error = { message: e.message }; } finally { this.dbContext.close(); }
    return resObj;
  }

  async getOrderById() {
    const resObj = {};
    try {
      const id = this.message.data && this.message.data.id;
      this.dbContext.open();
      const order = await this.dbContext.findById(Tables.ORDER, id);
      if (!order) return { error: { message: "Not found" } };
      const items = await this.dbContext.runSelectQuery(`SELECT * FROM ${Tables.ORDERITEM} WHERE OrderId = ?`, [id]);
      resObj.success = { order, items };
    } catch (e) { resObj.error = { message: e.message }; } finally { this.dbContext.close(); }
    return resObj;
  }

  async listOrders() {
    const resObj = {};
    try {
      this.dbContext.open();
      const rows = await this.dbContext.runSelectQuery(`SELECT * FROM ${Tables.ORDER}`);
      resObj.success = rows;
    } catch (e) { resObj.error = { message: e.message }; } finally { this.dbContext.close(); }
    return resObj;
  }
}

module.exports = { OrderService };
