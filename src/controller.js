const ServiceTypes = require("./Constants/ServiceTypes");
const { ProductController } = require("./Controllers/Product.Controller");
const { OrderController } = require("./Controllers/Order.Controller");
const { UpgradeController } = require("./Controllers/Upgrade.Controller");

class Controller {
  async handleRequest(user, message, isReadOnly) {
    let result = {};
    if (message.service === ServiceTypes.UPGRADE || message.Service === ServiceTypes.UPGRADE) {
      message.userPubKey = user.pubKey;
      result = await new UpgradeController(message).handleRequest();
    } else if (message.service === ServiceTypes.PRODUCT || message.Service === ServiceTypes.PRODUCT) {
      result = await new ProductController(message).handleRequest();
    } else if (message.service === ServiceTypes.ORDER || message.Service === ServiceTypes.ORDER) {
      result = await new OrderController(message).handleRequest();
    } else {
      result = { error: { message: "Unknown service" } };
    }
    await user.send(result);
  }
}

module.exports = { Controller };
