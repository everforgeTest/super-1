const Tables = require("../../Constants/Tables");
const settings = require("../../settings.json").settings;
const { SqliteDatabase } = require("../Common.Services/dbHandler").default;

class ProductService {
  constructor(message) {
    this.message = message;
    this.dbPath = settings.dbPath;
    this.dbContext = new SqliteDatabase(this.dbPath);
  }

  async addProduct() {
    const resObj = {};
    try {
      const d = this.message.data || {};
      if (!d.name || d.price === undefined) throw new Error("Missing fields");
      this.dbContext.open();
      const product = {
        Name: d.name,
        Price: d.price,
        Stock: d.stock !== undefined ? d.stock : 0,
        CreatedOn: new Date().toISOString(),
        LastUpdatedOn: new Date().toISOString()
      };
      const r = await this.dbContext.insertValue(Tables.PRODUCT, product);
      resObj.success = { id: r.lastId };
    } catch (e) { resObj.error = { message: e.message }; } finally { this.dbContext.close(); }
    return resObj;
  }

  async getProductById() {
    const resObj = {};
    try {
      this.dbContext.open();
      const id = this.message.data && this.message.data.id;
      const row = await this.dbContext.findById(Tables.PRODUCT, id);
      if (!row) resObj.error = { message: "Not found" };
      else resObj.success = row;
    } catch (e) { resObj.error = { message: e.message }; } finally { this.dbContext.close(); }
    return resObj;
  }

  async listProducts() {
    const resObj = {};
    try {
      this.dbContext.open();
      const rows = await this.dbContext.runSelectQuery(`SELECT * FROM ${Tables.PRODUCT}`);
      resObj.success = rows;
    } catch (e) { resObj.error = { message: e.message }; } finally { this.dbContext.close(); }
    return resObj;
  }

  async updateProduct() {
    const resObj = {};
    try {
      const d = this.message.data || {};
      if (!d.id) throw new Error("Missing id");
      this.dbContext.open();
      const fields = {};
      if (d.name !== undefined) fields.Name = d.name;
      if (d.price !== undefined) fields.Price = d.price;
      if (d.stock !== undefined) fields.Stock = d.stock;
      fields.LastUpdatedOn = new Date().toISOString();
      const r = await this.dbContext.updateValue(Tables.PRODUCT, fields, { Id: d.id });
      resObj.success = { changes: r.changes };
    } catch (e) { resObj.error = { message: e.message }; } finally { this.dbContext.close(); }
    return resObj;
  }

  async deleteProduct() {
    const resObj = {};
    try {
      const d = this.message.data || {};
      if (!d.id) throw new Error("Missing id");
      this.dbContext.open();
      const r = await this.dbContext.deleteValues(Tables.PRODUCT, { Id: d.id });
      resObj.success = { changes: r.changes };
    } catch (e) { resObj.error = { message: e.message }; } finally { this.dbContext.close(); }
    return resObj;
  }
}

module.exports = { ProductService };
